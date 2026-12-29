'use strict';

// Private, local provenance for a review hub. Matching bytes do not confer a
// human sign-off. The first scan of an older folder is never an approval.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { checkedFile, readMetadata, safeJsonReviver, formats } = require('./remediation_website_kit.cjs');

const SCHEMA = 'alloflow.showcase_freshness.v1';
const REPORT = 'REVIEW_CHANGES.html';
const RECORD = 'REVIEW_CHANGES.json';
const MARKER = '<!-- AlloFlow private change review v1 -->';
const HASH = /^[0-9a-f]{64}$/;
const digest = value => crypto.createHash('sha256').update(JSON.stringify(value)).digest('hex');
const directory = file => path.posix.dirname(file);
const sameFolder = (a, b) => directory(a) === directory(b);
const leaf = file => path.posix.basename(file);
const normalize = name => name.replace(/\\/g, '/');
const label = file => formats[file.format] + (file.variant && ['captions', 'readalong'].includes(file.format) ? ' · ' + file.variant : '');

function previousReport(target, scope) {
  const file = path.join(target, RECORD), page = path.join(target, REPORT);
  for (const p of [file, page]) {
    const st = fs.lstatSync(p, { throwIfNoEntry: false });
    if (st && (st.isSymbolicLink() || !st.isFile() || st.nlink !== 1 || st.size > 64 * 1024 * 1024)) {
      throw new Error('Unsafe change report. Use a separate output_dir.');
    }
  }
  if (fs.existsSync(page) && !fs.readFileSync(page, 'utf8').startsWith(MARKER + '\n')) {
    throw new Error(REPORT + ' belongs to another file. Use a separate output_dir.');
  }
  if (!fs.existsSync(file)) return null;
  let saved;
  try { saved = JSON.parse(fs.readFileSync(file, 'utf8'), safeJsonReviver); } catch { /* refuse to reset history */ }
  if (saved?.schema !== SCHEMA || saved.scope !== scope || !Array.isArray(saved.items) || !Array.isArray(saved.history)) {
    throw new Error('The saved freshness record is invalid or belongs to a different batch. Keep it and choose a separate output_dir.');
  }
  return saved;
}

function replaceReport(target, text) {
  if (Buffer.byteLength(text) > 64 * 1024 * 1024) throw new Error('Change list is too large. Use smaller batches.');
  if (!fs.existsSync(target)) return fs.writeFileSync(target, text, { flag: 'wx', mode: 0o600 });
  const tmp = target + '.' + crypto.randomUUID() + '.tmp';
  fs.writeFileSync(tmp, text, { flag: 'wx', mode: 0o600 });
  try { fs.renameSync(tmp, target); } finally { if (fs.existsSync(tmp)) fs.unlinkSync(tmp); }
}

function packageHashes(root) {
  const file = checkedFile(root, 'SHA256SUMS.txt'), sums = new Map();
  if (file && fs.statSync(file).size <= 32 * 1024 * 1024) {
    for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
      const match = /^([a-f0-9]{64}) [ *](.+)$/i.exec(line);
      // Only look up discovered paths. Never open paths from the inventory.
      if (match) sums.set(normalize(match[2]).replace(/^\.\//, ''), match[1].toLowerCase());
    }
  }
  return sums;
}

const V1_ENTITIES = new Set((
  'amp lt gt quot apos nbsp mdash ndash rsquo lsquo rdquo ldquo laquo raquo times middot bull hellip copy reg trade deg ' +
  'plusmn sect frac12 frac14 frac34 euro pound eacute egrave ecirc euml agrave acirc aacute ccedil icirc iuml iacute ' +
  'ocirc oacute oelig ugrave ucirc uuml uacute ntilde Eacute Egrave Agrave Ccedil OElig'
).split(' '));

// v1 TTS receipts describe the words in the reading area, not all HTML,
// visual alternatives, voice settings or the recording bytes. Reproduce
// that scope for a one-way mismatch warning on an older batch.
function spokenTextSha256(html) {
  if (Buffer.byteLength(html) > 8 * 1024 * 1024) return null;
  // Preserve entities such as &rarr; that the original v1 decoder left literal.
  const source = html.replace(/&([a-zA-Z0-9]+);/g, (full, name) => V1_ENTITIES.has(name) ? full : '&amp;' + name + ';');
  const tree = require('parse5').parse(source);
  let main, body;
  const stack = [tree];
  while (stack.length) {
    const node = stack.pop();
    if (node.tagName === 'main') { main = node; break; }
    if (node.tagName === 'body') body = node;
    const children = node.childNodes || [];
    for (let i = children.length - 1; i >= 0; i--) stack.push(children[i]);
  }
  stack.length = 0;
  stack.push(main || body || tree);
  const words = [];
  while (stack.length) {
    const node = stack.pop();
    if (/^(?:script|style|nav)$/.test(node.tagName)) continue;
    if (node.tagName === 'section' || node.tagName === 'div') {
      if (node.attrs.some(a => (a.name === 'data-allo-karaoke' && a.value === '1') ||
          (node.tagName === 'div' && a.name === 'class' && a.value.includes('allo-translation-draft-banner')))) continue;
    }
    if (node.nodeName === '#text') words.push(node.value);
    const children = node.childNodes || [];
    for (let i = children.length - 1; i >= 0; i--) stack.push(children[i]);
  }
  return crypto.createHash('sha256').update(words.join(' ').replace(/\s+/g, ' ').trim()).digest('hex');
}

// A legacy spoken-text fingerprint is not a digest of the entire HTML.
// Use an explicit source/output pair only when both hashes are available.
function generationEvidence(file, input, get, readingHash) {
  if (!input || !input.sha256 || !file.sha256) return null;
  const output = leaf(file.path), source = leaf(input.path);
  const sibling = name => get(path.posix.join(directory(file.path), name));
  const pair = (inputSha, outputSha, kind) => {
    if (!HASH.test(inputSha || '') || !HASH.test(outputSha || '')) return null;
    return { kind, inputMatch: inputSha === input.sha256, outputMatch: outputSha === file.sha256 };
  };
  if (file.format === 'web') {
    const meta = get(file.path + '.translation.json');
    const firstPass = source.replace(/-reviewed-accessible\.html$/i, '-accessible.html');
    if (meta?.schema === 'alloflow.translation.v1' && (meta.sourceFile === source || meta.sourceFile === firstPass) && meta.outputFile === output) {
      return pair(meta.sourceSha256, meta.outputSha256, 'translation');
    }
  }
  if (file.format === 'pdf') {
    const report = sibling(source.replace(/-accessible\.html$/i, '-remediation-report.json'));
    if (report && report.pdfUa?.status === 'passed') {
      const p = pair(report.sourceHtmlSha256 || report.contentCoverage?.htmlSha256, report.pdfUa?.inputSha256 || report.pdfUa?.sha256, 'PDF report');
      if (p) return p;
    }
  }
  const bundle = sibling(source.replace(/\.html$/i, '_bundle_manifest.json'));
  if (bundle?.schema === 'alloflow.accessible_bundle.v1') {
    const artifact = Object.values(bundle.artifacts || {}).find(a => a && typeof a.path === 'string' && leaf(normalize(a.path)) === output);
    if (artifact && !artifact.reviewRequired) {
      const p = pair(bundle.artifacts?.html?.sha256 || bundle.sourceHtmlSha256, artifact.sha256, 'bundle');
      if (p) return p;
    }
  }
  if (/^(?:audio|natural|described|readalong|captions)$/.test(file.format)) {
    const stem = source.replace(/\.html$/i, '');
    if (file.variant) {
      const audio = sibling(stem + '-' + file.variant + '-narration.json');
      const artifact = Array.isArray(audio?.artifacts) && audio.artifacts.find(a => a && typeof a.path === 'string' && leaf(normalize(a.path)) === output);
      if (audio?.status === 'completed' && artifact && !audio.reviewRequired) {
        const p = pair(audio.sourceSha256, artifact.sha256, 'narration');
        if (p) return p;
      }
    }
    const meta = sibling('audio_' + file.lang.code.toLowerCase() + '.tts_manifest.json');
    if (meta?.schema === 'alloflow.tts_provenance.v1' && meta.sourceFile === source &&
      (!meta.language || String(meta.language).toLowerCase() === file.lang.code.toLowerCase()) &&
      Object.values(meta.audioFiles || {}).includes(output) && HASH.test(meta.sourceTextSha256 || '')) {
      const computed = readingHash(input);
      return { kind: 'spoken text only', recordedText: meta.sourceTextSha256,
        proseMatch: computed ? computed === meta.sourceTextSha256 : null };
    }
  }
  return null;
}

function dependencies(row, file) {
  if (file.primary) return [];
  const available = row.files, base = available.find(other => other.primary);
  if (!base) return [null];
  if (file.upstream) return [available.find(other => other.path === file.upstream)];
  const inLanguage = available.filter(other => other.format === 'web' && !other.primary && sameFolder(other.path, file.path));
  if (file.format === 'web') {
    const mirror = inLanguage.filter(other => other.lang.code === row.lang);
    if (file.lang.code !== row.lang && mirror.length) return [mirror.length === 1 ? mirror[0] : null];
    return [base];
  }
  const candidates = inLanguage.filter(other => other.lang.code === file.lang.code);
  const mainOutput = sameFolder(file.path, base.path) && file.lang.code === row.lang &&
    !/^(?:audio|tagged_pdf_ua[12]|ebook|braille|large_print|transcript|accessible_form|word|markdown|text)_[a-z]{2,3}(?:[._-])/i.test(leaf(file.path));
  const parent = mainOutput ? base : candidates.length === 1 ? candidates[0] : null;
  const inputs = [parent];
  if (file.format === 'captions') {
    const stem = file.path.replace(/\.vtt$/i, '');
    const audio = available.filter(other => ['audio', 'described', 'natural'].includes(other.format) && other.path.replace(/\.[^.]+$/, '') === stem);
    inputs.push(audio.length === 1 ? audio[0] : null);
  }
  return inputs;
}

function regeneration(file, input) {
  if (!input || !input.sha256 || input.freshness !== 'current') return null;
  // A full-document narration cannot reproduce a selected audio excerpt.
  if (/_audio_excerpt\./i.test(leaf(file.path))) return null;
  if (file.format === 'web' && file.lang.code !== input.lang.code) return 'translate_accessible_html';
  if (['audio', 'described', 'natural', 'readalong'].includes(file.format)) return 'document_narrate_start';
  if (['large', 'epub', 'braille', 'pdf'].includes(file.format)) return 'export_alt_format';
  return null;
}

// Evaluate a dependency graph for each document, including language-specific
// HTML -> voice track -> timed captions. Keep the last accepted comparison
// until the exact new combination is acknowledged. Repeated scans are inert.
function checkVersions({ dirPath, outputDir, versions, reviewedVersions = [], rebuildVersion }) {
  const root = fs.realpathSync(dirPath), target = fs.realpathSync(outputDir);
  const scope = digest([SCHEMA, root]);
  const previous = previousReport(target, scope);
  const history = new Map((previous?.history || []).map(b => [b.id, b]));
  const sums = packageHashes(root);
  const cache = new Map();
  function get(name) {
    if (!name.endsWith('.json')) return null;
    if (!cache.has(name)) cache.set(name, readMetadata(root, name));
    return cache.get(name);
  }
  function readingHash(input) {
    if (!Object.hasOwn(input, 'spokenHash')) {
      const file = checkedFile(root, input.path);
      const data = file && fs.statSync(file).size <= 8 * 1024 * 1024 && fs.readFileSync(file);
      input.spokenHash = data && crypto.createHash('sha256').update(data).digest('hex') === input.sha256
        ? spokenTextSha256(data.toString('utf8')) : null;
    }
    return input.spokenHash;
  }
  if (!Array.isArray(reviewedVersions) || reviewedVersions.length > 500 || reviewedVersions.some(t => typeof t !== 'string' || !HASH.test(t))) {
    throw new Error('reviewed_versions must be a list of at most 500 exact review tokens.');
  }
  if (rebuildVersion !== undefined && (typeof rebuildVersion !== 'string' || !HASH.test(rebuildVersion) || reviewedVersions.length)) {
    throw new Error('Use one rebuild_version token in a separate request after review.');
  }
  const confirmed = new Set(reviewedVersions), observed = new Set(), items = [];
  const eligible = new Set((previous?.items || []).filter(item => item.canConfirm).map(item => item.token));
  if (reviewedVersions.some(token => !eligible.has(token))) throw new Error('Review the latest change list first. One or more review tokens are unavailable.');
  let selected;
  for (const doc of versions) {
    const visiting = new Set();
    function visit(file) {
      if (file.freshness) return;
      if (visiting.has(file)) throw new Error('Ambiguous version references. Separate documents into unique folders.');
      visiting.add(file);
      const inputs = dependencies(doc, file);
      for (const input of inputs) if (input) visit(input);
      const checks = new Map();
      for (const parent of inputs.filter(Boolean)) {
        const { path, source, sha256, bytes } = parent;
        checks.set(path, { path, source, sha256, bytes });
        for (const dep of parent.checks || []) checks.set(dep.path, dep);
      }
      file.checks = [...checks.values()];
      visiting.delete(file);
      const input = inputs[0];
      const parent = digest(inputs.map(f => f ? [f.path, f.lineage] : null));
      const revisions = digest(file.edits || []);
      file.lineage = digest([parent, file.path, file.sha256, revisions]);
      const id = digest([doc.key, file.path]);
      const old = history.get(id);
      observed.add(id);
      const receipt = generationEvidence(file, input, get, readingHash);
      const token = digest([scope, id, file.lineage, receipt]);
      const bound = receipt?.inputMatch === true && receipt.outputMatch;
      const baseline = { id, doc: doc.key, path: file.path, parent, revisions, sha256: file.sha256,
        ...(receipt?.recordedText ? { recordedText: receipt.recordedText } : {}) };
      const prior = old?.checked && old.parent === parent && old.revisions === revisions && old.sha256 === file.sha256 &&
        (!old.fromReceipt || bound) && old.recordedText === receipt?.recordedText;
      let fromReceipt = false;
      const changed = (sums.has(file.path) && sums.get(file.path) !== file.sha256) ||
        (file.manifestSha256 && file.manifestSha256 !== file.sha256);
      let status = 'current', why = file.primary ? 'Source for this batch.' : 'Matches the recorded versions.';
      let canConfirm = false;
      const moved = old && old.parent !== parent;
      const changedOutput = old && old.sha256 !== file.sha256;
      const newEdit = file.edits?.length && (!old || old.revisions !== revisions || !old.checked);
      if (!file.sha256) {
        status = 'unknown'; why = 'File exceeds the local comparison limit. Inspect separately.';
      } else if (file.inspectionIssue) {
        status = 'unknown'; why = file.inspectionIssue;
      } else if (file.imageReview) {
        status = 'draft'; why = file.imageReview.message;
      } else if (file.layoutReview) {
        status = 'draft'; why = file.layoutReview.message;
      } else if (file.privateReview) {
        status = moved ? 'stale' : 'draft';
        why = (moved ? 'The source has changed. ' : '') + (file.primary
          ? 'The title or controls indicate a draft or review copy. Confirm the intended source and supply a clean reading version.'
          : 'Private or unsigned review copy. Check the translation and supply a separate reader copy without reviewer details or editing controls.');
      } else if (inputs.some(f => !f)) {
        status = 'unknown'; why = 'No unique source or matching audio file. Check the folder and language.';
      } else if (receipt?.proseMatch === false && !prior) {
        status = 'stale';
        canConfirm = inputs.every(f => f.freshness === 'current');
        why = 'The reading text differs from the legacy TTS record. Check headings, wording and encoding against the track and captions.' +
          (canConfirm ? '' : ' Review upstream files first.');
      } else if (inputs.some(f => f.freshness !== 'current')) {
        status = moved || inputs.some(f => ['changed', 'stale'].includes(f.freshness)) ? 'stale' : 'blocked';
        why = 'Review the source version first. ' + inputs.filter(f => f.freshness !== 'current').map(f => f.path).join(', ');
      } else if (prior) {
        fromReceipt = Boolean(old.fromReceipt);
        why = fromReceipt ? 'Still matches the ' + receipt.kind + ' hashes.' : 'Matches the previously checked source and file.';
      } else if (newEdit) {
        status = 'changed'; canConfirm = true;
        why = 'A separate edit exists. Finalize it or verify that the listed file is still the intended version.';
      } else if (bound && (!moved || changedOutput || old?.inputSha !== input.sha256)) {
        fromReceipt = true;
        why = 'Matches the ' + receipt.kind + ' source and output hashes.';
      } else if (moved || receipt?.inputMatch === false) {
        status = 'stale'; canConfirm = true;
        why = 'An upstream version changed. Regenerate or compare this copy against the updated source.';
      } else if (changedOutput || changed || receipt?.outputMatch === false || (old && old.revisions !== revisions)) {
        status = 'changed'; canConfirm = true;
        why = 'The file differs from its recorded copy. Check the edit and review its dependent formats.';
      } else if (file.inferredSource) {
        status = 'unknown'; canConfirm = true;
        why = 'Older bundle without a verified manifest. Check that this reading copy is the correct source. It stays private.';
      } else if (!file.primary) {
        status = 'unknown'; canConfirm = true;
        why = receipt?.kind === 'spoken text only' ? 'Older audio has a spoken-text fingerprint only. Compare the recording with this language version.'
          : 'No verified source and output pair. Compare the existing copy or generate a new one.';
      }
      if (canConfirm && confirmed.delete(token)) {
        status = 'current'; canConfirm = false;
        why = 'Source and file comparison acknowledged for these exact bytes.';
      }
      file.freshness = status;
      if (!old || status === 'current') {
        history.set(id, { ...baseline, inputSha: input?.sha256 || null, checked: status === 'current', fromReceipt });
      }
      const tool = !file.primary && (!file.restricted || file.format === 'braille') && !newEdit && status !== 'current' && status !== 'blocked'
        ? regeneration(file, input) : null;
      const item = {
        doc: doc.key, title: doc.title, path: file.path, language: file.lang.code, format: label(file),
        source: input?.path || '', href: file.source, sourceHref: input?.source, dependencies: inputs.filter(Boolean).map(f => f.path),
        ...(file.edits ? { edits: file.edits.map(e => e.path) } : {}),
        status, reason: why, token, canConfirm, rebuild: tool,
        ...(receipt?.recordedText ? { spokenTextMatches: receipt.proseMatch } : {}),
        ...(file.imageReview ? { imageReview: file.imageReview } : {}),
        ...(file.layoutReview ? { layoutReview: file.layoutReview } : {}),
      };
      items.push(item);
      if (token === rebuildVersion && tool && previous?.items.some(i => i.token === token && i.rebuild === tool)) {
        selected = { tool, source: path.join(root, input.path), sha256: input.sha256,
          format: file.format, lang: file.lang.code, variant: file.variant, ext: file.ext, token };
      }
    }
    for (const file of doc.files) visit(file);
    cache.clear();
  }
  if (rebuildVersion && !selected) throw new Error('Rebuild unavailable or out of date. Check REVIEW_CHANGES.html and review upstream versions first.');
  for (const [id, old] of history) {
    if (observed.has(id)) continue;
    const token = digest([scope, 'missing', id, old]);
    if (confirmed.delete(token)) {
      history.delete(id);
      continue;
    }
    items.push({
      doc: old.doc, title: 'Previously tracked file', path: old.path, language: '', format: 'Missing',
      source: '', dependencies: [], status: 'missing',
      reason: 'No longer discovered. Check for a renamed, moved or removed copy. Acknowledging removes this reminder only.',
      token, canConfirm: true, rebuild: null,
    });
  }
  if (confirmed.size) throw new Error('A file changed during review. Rescan and check the new versions. No comparison was recorded.');
  const counts = { current: 0, stale: 0, changed: 0, draft: 0, blocked: 0, unknown: 0, missing: 0 };
  for (const item of items) counts[item.status]++;
  const queue = items.filter(item => item.status !== 'current');
  const summary = {
    reportPath: path.join(target, REPORT), recordPath: path.join(target, RECORD), counts,
    fileCount: items.length, reviewCount: queue.length, documentCount: new Set(queue.map(i => i.doc)).size,
    recordedTextMismatches: queue.filter(i => i.spokenTextMatches === false).length,
    canRegenerate: queue.filter(i => i.rebuild).length, comparisonsRecorded: new Set(reviewedVersions).size,
  };
  if (!rebuildVersion) {
    const state = { schema: SCHEMA, scope, checkedAt: new Date().toISOString(), counts, items, history: Array.from(history.values()) };
    const page = renderChanges(queue, summary);
    const data = JSON.stringify(state, null, 2);
    if (Buffer.byteLength(page) > 64 * 1024 * 1024 || Buffer.byteLength(data) > 64 * 1024 * 1024) throw new Error('Use smaller review batches.');
    replaceReport(summary.recordPath, data);
    replaceReport(summary.reportPath, page);
  }
  return { summary, selected, items };
}

function renderChanges(queue, summary) {
  const data = JSON.stringify({ queue, counts: summary.counts }).replace(/[<>&\u2028\u2029]/g, c => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));
  const template = fs.readFileSync(path.join(__dirname, 'remediation_freshness.html'), 'utf8');
  return MARKER + '\n' + template.replace('@@REVIEW_QUEUE@@', () => data);
}

module.exports = { checkVersions, REPORT, RECORD };
