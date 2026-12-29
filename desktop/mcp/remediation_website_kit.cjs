'use strict';

// Build the private handoff from known review-hub outputs. File contents, local
// absolute paths, reviewer records and reports never go into the editor.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { getLanguageInfo, PPS_MAJOR_LANGUAGES } = require('./multilingual_translation_kit.cjs');
const { imageReview, layoutReview, pdfImageReview, ebookImageReview, textImageReview } = require('./remediation_image_review.cjs');

const PAGE = 'ADD_TO_WEBSITE.html';
const MARKER = '<!-- AlloFlow website kit editor v1 -->';
const MAX_COPY = 128 * 1024 * 1024;
const MAX_ASSETS = 25000;
const SKIP = /(?:^|[-_. ])(?:draft|unsigned|held|original|review[-_ ](?:required|copy|changes)|before[-_ ]after|report|validation|signoff|bilingual[-_ ]reviewed)(?=[-_. ]|$)/i;
const formats = {
  web: 'Read online', pdf: 'PDF', large: 'Large print', braille: 'Braille',
  epub: 'E-book', readalong: 'Read along', audio: 'Audio', natural: 'Natural voice', described: 'Audio · accessible track',
  captions: 'Captions', transcript: 'Transcript', word: 'Editable document',
  markdown: 'Markdown', form: 'Online form', daisy: 'DAISY', text: 'Plain text', trifold: 'Trifold',
};
const pickedFormats = {
  webHtml: 'web', taggedPdf: 'pdf', largePrintHtml: 'large', epubFile: 'epub',
  docxFile: 'word', brfFile: 'braille', audioFile: 'audio', markdownFile: 'markdown',
};
const translationTypes = {
  accessible: 'web', tagged_pdf_ua2: 'pdf', tagged_pdf_ua1: 'pdf', audio: 'audio',
  ebook: 'epub', braille: 'braille', large_print: 'large', transcript: 'transcript',
  accessible_form: 'form', word: 'word', markdown: 'markdown', daisy: 'daisy', text: 'text',
};
const extensions = {
  web: ['html'], pdf: ['pdf'], large: ['pdf', 'html'], braille: ['brf'], epub: ['epub'],
  audio: ['mp3', 'wav', 'm4a', 'ogg'], natural: ['mp3', 'wav'], described: ['mp3', 'wav'],
  captions: ['vtt'], readalong: ['html', 'epub'], transcript: ['txt', 'html'], word: ['docx', 'odt'], markdown: ['md'],
  form: ['html'], daisy: ['zip'], text: ['txt'], trifold: ['html', 'pdf'],
};

function safePart(s) {
  return typeof s === 'string' && s !== '' && s.length <= 240 && !s.startsWith('.') &&
    !/[\x00-\x1f\x7f<>:"/\\|?*%#\u202a-\u202e\u2066-\u2069]|[. ]$/.test(s) &&
    !/^(?:con|prn|aux|nul|clock\$|com[0-9¹²³]|lpt[0-9¹²³])(?:[ .]|$)/i.test(s) &&
    s.normalize('NFC') === s;
}

function checkedFile(root, relative, directory = false) {
  const parts = relative.split('/');
  if (parts.length > 24 || !parts.every(safePart) || Buffer.byteLength(relative) > 960) return null;
  let file = root;
  for (const [idx, name] of parts.entries()) {
    file = path.join(file, name);
    const st = fs.lstatSync(file, { throwIfNoEntry: false });
    if (!st || st.isSymbolicLink()) return null;
    if (directory || idx < parts.length - 1) {
      if (!st.isDirectory()) return null;
    } else if (!st.isFile() || st.nlink !== 1 || !st.size) return null;
  }
  const check = path.relative(root, fs.realpathSync(file));
  if (!check || check === '..' || check.startsWith('..' + path.sep) || path.isAbsolute(check)) return null;
  return file;
}

function language(code) {
  if (typeof code !== 'string' || !/^[a-z]{2,3}(?:-[a-z0-9]{2,8}){0,3}$/i.test(code)) return null;
  // Keep regional distinctions, including those with the same endonym.
  let lang;
  try { lang = Intl.getCanonicalLocales(code)[0]; } catch (_) { return null; }
  const info = getLanguageInfo(lang);
  let name = info.nativeName;
  if (lang.includes('-') || name.toLowerCase() === lang.toLowerCase()) {
    try { name = new Intl.DisplayNames([lang], { type: 'language' }).of(lang) || name; } catch (_) {}
  }
  return { code: lang, name, dir: info.dir };
}

function publicFolder(raw) {
  if (raw == null) return '';
  if (typeof raw !== 'string' || raw.length > 2048 || !/^https:\/\/[^/]/i.test(raw) ||
      /[\x00-\x20\x7f\\?#@]|(?:^|\/)\.{1,2}(?:\/|$)|%(?:2e|2f|5c|25)/i.test(raw)) {
    throw new Error('website_base_url must be an HTTPS folder without credentials, query, or fragment.');
  }
  let url;
  try { url = new URL(raw); } catch (_) { throw new Error('Invalid website_base_url.'); }
  if (!url.hostname || url.username || url.password) throw new Error('Invalid website_base_url.');
  if (!url.pathname.endsWith('/')) url.pathname += '/';
  return url.href;
}

// Only known AlloFlow output names in this document's own folder qualify.
// Never enumerate generic PDFs, source Office documents, reports or review copies.
function getAdjacentFormat(name, id, nested) {
  const n = name.toLowerCase(), stem = id.toLowerCase();
  if (n.startsWith(stem)) {
    const suffix = n.slice(stem.length);
    if (suffix === '.html') return null;
    if (/^[-_]large[-_]print\.(?:html|pdf)$/.test(suffix)) return 'large';
    if (/^[-_]ua[12]\.pdf$/.test(suffix)) return 'pdf';
    if (/^[-_](?:web[-_]|fillable[-_]|interactive[-_])?form\.html$/.test(suffix)) return 'form';
    if (/^[-_]transcript\.(?:txt|html)$/.test(suffix)) return 'transcript';
    if (/^[-_]daisy(?:3)?\.zip$/.test(suffix)) return 'daisy';
    if (/^(?:[-_](?:audio(?:_excerpt)?|narration|accessible))?\.(?:mp3|wav|m4a|ogg)$/.test(suffix)) return 'audio';
    if (/^(?:[-_](?:audio(?:_excerpt)?|narration|accessible))?\.vtt$/.test(suffix)) return 'captions';
    if (/^[-_]accessible\.(?:docx|odt)$/.test(suffix)) return 'word';
    if (/^[-_](?:accessible|plain[-_]text)\.txt$/.test(suffix)) return 'text';
    if (/^[-_]accessible\.md$/.test(suffix)) return 'markdown';
  }
  if (nested && /^(?:\d+_)?large_print(?:_\d+pt)?\.(?:pdf|html)$/.test(n)) return 'large';
  if (nested && /^(?:\d+_)?(?:interactive|fillable|accessible)_form\.html$/.test(n)) return 'form';
  return null;
}

function translation(name) {
  const hit = name.match(/^(accessible_form|accessible|tagged_pdf_ua[12]|audio|ebook|braille|large_print|transcript|word|markdown|daisy|text)_([a-z]{2,3}(?:-[a-z0-9]{2,8}){0,3})(?:_(accessible|natural))?\.([a-z0-9]+)$/i);
  if (!hit) return null;
  const kind = hit[1].toLowerCase(), style = (hit[3] || '').toLowerCase();
  if (kind !== 'audio' && style) return null;
  let format = translationTypes[kind];
  if (kind === 'audio') {
    if (hit[4].toLowerCase() === 'vtt') format = 'captions';
    else if (style) format = style === 'natural' ? 'natural' : 'described';
  }
  if (!extensions[format].includes(hit[4].toLowerCase())) return null;
  return { format, code: hit[2], style };
}

function inspect(file, format, lang, knownPdfLabels) {
  const stat = fs.statSync(file);
  const html = /\.html$/i.test(file);
  if (html && stat.size > 32 * 1024 * 1024) return null;
  let blocked = null, layout = null, inspectionIssue, privateReview = false, privacyHold = false, formHold = false;
  const hash = crypto.createHash('sha256');
  if (html) {
    const data = fs.readFileSync(file);
    const source = data.toString('utf8');
    const risk = require('./remediation_delivery_qa.cjs').contentRisk(source);
    privacyHold = risk.privacy;
    formHold = risk.form;
    blocked = imageReview(source);
    layout = layoutReview(source);
    // Include private review files in the dependency graph. Their bytes can
    // change and invalidate audio. Never offer them to the website selector.
    privateReview = /data-allo-(?:bilingual-(?:review|signed)|translation-note)|allo-bilingual-attestation|data-allo-bi-editable|<title\b[^>]*>[^<]*(?:unsigned|draft|review copy)/i.test(source);
    const tag = source.match(/<html\b[^>]*>/i)?.[0] || '';
    const declared = tag.match(/\slang\s*=\s*["']?([a-z0-9-]+)/i)?.[1];
    if (declared && language(declared)?.code.split('-')[0] !== lang.code.split('-')[0]) {
      inspectionIssue = 'The declared language differs from the file name. Check language and document identity.';
    }
    hash.update(data);
  } else if (stat.size <= MAX_COPY && /\.(?:epub|docx|odt|brf|vtt|txt|md)$/i.test(file)) {
    const data = fs.readFileSync(file);
    try {
      if (/\.(?:epub|docx|odt)$/i.test(file)) {
        const type = path.extname(file).slice(1).toLowerCase();
        const qa = require('./remediation_delivery_qa.cjs');
        const review = (xml, kind) => {
          if (!privacyHold && qa.contentRisk(xml, kind).privacy) privacyHold = true;
        };
        const files = require('./remediation_delivery_files.cjs');
        if (type === 'epub') {
          // Chapter text may still be inspectable when the package lacks a
          // spine. Keep detected drafts and holds even on an incomplete book.
          const { members, text } = files.readArchive(data);
          for (const part of members.keys()) {
            if (/\.(?:xhtml?|html?)$/i.test(part)) review(text(part), 'xhtml');
            if (/\.(?:opf|ncx|svg)$/i.test(part)) review(text(part), 'xml');
          }
          blocked = ebookImageReview(data);
          if (!blocked && !members.has('META-INF/container.xml')) inspectionIssue = 'Check this e-book package before sharing.';
        } else {
          files.inspectOfficeOrBook(data, type, (key, severity) => {
            if (severity !== 'review' || key === 'tracked-edits') inspectionIssue = 'Check this document and its revisions before sharing.';
          }, review);
        }
      }
      else if (data.length <= 16 * 1024 * 1024) {
        const text = data.toString('utf8');
        blocked = textImageReview(text, format === 'braille');
        privacyHold = require('./remediation_delivery_qa.cjs').contentRisk(text, path.extname(file).slice(1).toLowerCase()).privacy;
      }
      else inspectionIssue = 'Text exceeds the local image review limit. Review separately.';
    } catch {
      inspectionIssue = 'Cannot check this file within the archive limits. Rebuild or inspect the original separately.';
    }
    hash.update(data);
  } else if (stat.size <= MAX_COPY) {
    if (/\.pdf$/i.test(file)) {
      const count = knownPdfLabels ?? require('./remediation_batch_index.cjs').inspectPdfQuick(file).draftPdfLabels;
      blocked = pdfImageReview(count);
    }
    const fd = fs.openSync(file, 'r');
    try {
      const buf = Buffer.allocUnsafe(65536);
      let n;
      while ((n = fs.readSync(fd, buf, 0, buf.length, null)) > 0) hash.update(buf.subarray(0, n));
    } finally { fs.closeSync(fd); }
  }
  return { imageReview: blocked, ...(layout ? { layoutReview: layout } : {}), inspectionIssue, privateReview, ...(privacyHold ? { privacyHold } : {}), ...(formHold ? { formHold } : {}), bytes: stat.size, sha256: stat.size <= MAX_COPY ? hash.digest('hex') : null };
}

function discoverVersions(dirPath, outputDir, documents) {
  const root = fs.realpathSync(dirPath);
  const catalog = [];
  const cache = new Map(), languages = new Map(), slugs = new Map();
  for (const doc of documents) {
    const id = String(doc.id).toLowerCase();
    slugs.set(id, (slugs.get(id) || 0) + 1);
  }
  let assets = 0;
  function filenames(folder) {
    if (!cache.has(folder)) {
      const resolved = folder ? checkedFile(root, folder, true) : root;
      cache.set(folder, resolved ? fs.readdirSync(resolved, { withFileTypes: true })
        .filter(item => item.isFile() && safePart(item.name)).map(item => item.name).sort() : []);
    }
    return cache.get(folder);
  }
  for (const doc of documents) {
    const dir = path.resolve(outputDir, doc.relBase || '');
    const folder = path.relative(path.resolve(dirPath), dir).split(path.sep).join('/');
    const id = String(doc.id), title = String(doc.title || id).slice(0, 320);
    const key = 'doc-' + crypto.createHash('sha256').update(folder + '\0' + id).digest('hex').slice(0, 16);
    const row = { key, title, folder, id, lang: language(doc.lang || 'en')?.code || 'und', files: [], withheld: 0 };
    catalog.push(row);
    // Do not clear the hub's review status or treat an automated pass as publication permission.
    row.hold = Boolean(doc.needsReview || doc.picked?.heldPdf || doc.privacyWithheld || doc.privacyHold || doc.hold);
    if (doc.privacyWithheld || doc.privacyHold) row.privacyHold = true;
    if (folder && !checkedFile(root, folder, true)) { row.hold = true; continue; }
    const seen = new Set();
    // Timing manifests and SRT sidecars stay private. If a related one
    // raises an access warning, hold all copies from the same source.
    function reviewSidecar(parent, name) {
      const rel = parent ? parent + '/' + name : name;
      const file = checkedFile(root, rel);
      if (!file) { row.hold = true; return; }
      try {
        if (fs.statSync(file).size > 16 * 1024 * 1024) { row.hold = true; return; }
        const value = fs.readFileSync(file, 'utf8');
        if (require('./remediation_delivery_qa.cjs').contentRisk(value, path.extname(name).slice(1).toLowerCase()).privacy) {
          row.hold = row.privacyHold = true;
        }
      } catch { row.hold = true; }
    }
    function add(parent, name, format, locale, variant = '', primary = false, upstream = '') {
      if (!name || !format || !safePart(name)) return;
      const rel = parent ? parent + '/' + name : name;
      if (seen.has(rel)) return;
      const ext = name.split('.').pop().toLowerCase();
      if (!extensions[format].includes(ext)) { row.withheld++; return; }
      const inferredSource = primary && name === doc.picked?.reviewSourceHtml;
      const restricted = inferredSource || format === 'trifold' || SKIP.test(name) ||
        (format === 'word' && !/(?:^|[-_])(?:accessible|word|export|remediated)(?:[-_.]|$)/i.test(name));
      if (!languages.has(locale)) languages.set(locale, language(locale));
      const lang = languages.get(locale), file = checkedFile(root, rel);
      const known = parent === folder && name === doc.picked?.taggedPdf ? doc.draftPdfLabels : undefined;
      const info = file && lang ? inspect(file, format, lang, known) : null;
      if (!info) { row.withheld++; return; }
      seen.add(rel);
      if (++assets > MAX_ASSETS) throw new Error('Too many website files. Build smaller batches of at most ' + MAX_ASSETS + ' formats.');
      const source = path.relative(outputDir, path.join(dirPath, rel));
      row.files.push({
        path: rel, source: path.isAbsolute(source) ? '' : source.split(path.sep).map(encodeURIComponent).join('/'),
        lang, format, ext, variant, primary, upstream, restricted, inferredSource,
        ...(primary && doc.picked?.bundleHtmlSha256 ? { manifestSha256: doc.picked.bundleHtmlSha256 } : {}), ...info,
      });
    }
    // Include withheld formats in the private review queue only.
    const primary = doc.picked?.webHtml || doc.picked?.reviewSourceHtml;
    if (doc.picked?.reviewSourceHtml && !doc.picked.webHtml) {
      row.hold = true;
      add(folder, primary, 'web', row.lang, '', true);
    }
    // A finalized edit can replace notice-accessible.html as the active
    // source without renaming notice-accessible-natural-audio.mp3 or its
    // translations. Keep those outputs attached to the reviewed source.
    const predecessor = primary && /-reviewed-accessible\.html$/i.test(primary)
      ? primary.replace(/-reviewed-accessible\.html$/i, '-accessible.html') : null;
    for (const [field, format] of Object.entries(pickedFormats)) {
      if (['audioFile','epubFile'].includes(field) && /(?:^audio_[a-z]|-(?:natural|accessible)-(?:audio|readalong)\.)/i.test(doc.picked?.[field] || '')) continue;
      add(folder, doc.picked?.[field], format, row.lang, '', field === 'webHtml');
    }
    const names = filenames(folder);
    // Folded editions have a distinct layout. Keep them on the manual list.
    if (folder && primary && names.includes(id + '_TRIFOLD.html')) {
      const folded = id + '_TRIFOLD.html';
      add(folder, folded, 'trifold', row.lang);
      if (names.includes(id + '_TRIFOLD_UA2.pdf')) {
        add(folder, id + '_TRIFOLD_UA2.pdf', 'trifold', row.lang, '', false, folder + '/' + folded);
      }
    }
    for (const name of names) {
      const format = getAdjacentFormat(name, id, !!folder);
      if (format && format !== 'web') add(folder, name, format, row.lang);
    }
    // Match exported translations by unique source ID. A translation written
    // with an arbitrary filename needs a connector receipt naming this source.
    if (safePart(id) && slugs.get(id.toLowerCase()) === 1) {
      const variants = ['multilingual/' + id, 'multilingual_emerging_pilot/' + id];
      if (folder) variants.unshift(folder);
      for (const variant of variants) {
        for (const name of filenames(variant)) {
          if (/^audio_[a-z]{2,3}(?:-[a-z0-9]{2,8}){0,3}(?:_(accessible|natural))?\.(?:tts_manifest\.json|srt)$/i.test(name)) {
            reviewSidecar(variant, name);
            continue;
          }
          const match = translation(name);
          if (match) add(variant, name, match.format, match.code, match.style);
        }
      }
    }
    if (primary) {
      for (const name of names.filter(n => /\.html\.translation\.json$/i.test(n))) {
        const receipt = readMetadata(root, folder ? folder + '/' + name : name);
        if (receipt?.schema !== 'alloflow.translation.v1' || (receipt.sourceFile !== primary && (!predecessor || receipt.sourceFile !== predecessor)) ||
          receipt.outputFile !== name.slice(0, -'.translation.json'.length) || !receipt.targetLanguage) continue;
        // Receipt contents are untrusted. Only known HTML files inside this
        // folder are considered and the source/output hashes are checked later.
        const code = String(receipt.targetLanguage).trim().toLowerCase();
        const known = PPS_MAJOR_LANGUAGES.find(l => l.name.toLowerCase() === code || l.nativeName.toLowerCase() === code);
        const lang = language(known?.code || code);
        if (lang) add(folder, receipt.outputFile, 'web', lang.code);
      }
    }
    // The connector writes <input stem>-<mode>-audio.mp3 and read-alongs.
    // Use the exact HTML stem so two languages cannot claim each other's audio.
    const htmlVersions = row.files.filter(f => f.format === 'web');
    for (const entry of htmlVersions) {
      const parent = entry.path.slice(0, entry.path.lastIndexOf('/') + 1).replace(/\/$/, '');
      const stem = path.posix.basename(entry.path, '.html');
      const oldStem = entry.primary && predecessor ? path.posix.basename(predecessor, '.html') : '';
      const reviewedStem = entry.primary && doc.picked?.originalPdf
        ? path.posix.basename(doc.picked.originalPdf, '.pdf') + '-reviewed-accessible' : '';
      for (const name of filenames(parent)) {
        const signed = !entry.primary && name.toLowerCase() === (id + '_' + entry.lang.code + '_BILINGUAL_REVIEWED.html').toLowerCase();
        const oldTrack = oldStem && name.startsWith(oldStem + '-');
        const nextReview = reviewedStem && name !== primary &&
          (name === reviewedStem + '.html' || (name.startsWith(reviewedStem) && /^-\d+\.html$/i.test(name.slice(reviewedStem.length))));
        if (!signed && !nextReview && !oldTrack && !name.startsWith(stem + '-')) continue;
        const part = name.slice(oldTrack ? oldStem.length : stem.length);
        if (/^-(?:accessible|natural)-audio(?:-\d+)?\.(?:tts_manifest\.json|srt)$/i.test(part)) {
          reviewSidecar(parent, name);
          continue;
        }
        const match = /^-(accessible|natural)-(audio(?:-\d+)?\.(?:wav|mp3|vtt)|readalong(?:-\d+)?\.(?:html|epub))$/i.exec(part);
        if (match) {
          const style = match[1].toLowerCase();
          add(parent, name, /\.vtt$/i.test(match[2]) ? 'captions' : /^readalong/i.test(match[2]) ? 'readalong' : style === 'natural' ? 'natural' : 'described',
            entry.lang.code, style, false, entry.path);
        }
        if (signed || nextReview || (!oldTrack && /^(?:-(?:edited|corrected|alt|contrast)(?:-\d+)?)+\.html$/i.test(part))) {
          const rel = parent ? parent + '/' + name : name;
          const draft = checkedFile(root, rel);
          if (draft && fs.statSync(draft).size <= MAX_COPY) {
            entry.edits ||= [];
            entry.edits.push({ path: rel, sha256: crypto.createHash('sha256').update(fs.readFileSync(draft)).digest('hex') });
          }
        }
      }
    }
    if (row.files.some(f => f.privacyHold)) {
      row.hold = true;
      row.privacyHold = true;
    }
    const priority = Object.keys(formats);
    row.files.sort((a, b) => Number(b.lang.code === row.lang) - Number(a.lang.code === row.lang) ||
      a.lang.name.localeCompare(b.lang.name, 'en') || priority.indexOf(a.format) - priority.indexOf(b.format));
  }
  return catalog;
}

function safeJsonReviver(key, value) {
  return key === '__proto__' || key === 'prototype' || key === 'constructor' ? undefined : value;
}

function readMetadata(root, relative) {
  const file = checkedFile(root, relative);
  if (!file || fs.statSync(file).size > 8 * 1024 * 1024) return null;
  try { return JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, ''), safeJsonReviver); } catch { return null; }
}

// This is a local selection aid. It cannot confer release approval.
function privateEditorCatalog(versions) {
  let assets = 0, withheld = 0;
  const catalog = versions.map(row => {
    const out = { key: row.key, title: row.title, lang: row.lang, files: [], withheld: row.withheld || 0 };
    if (row.privacyHold || row.privacyWithheld || row.files.some(f => f.privacyHold)) {
      out.hold = true;
      out.title = 'Restricted document for staff review';
    }
    const primary = row.files.find(f => f.primary);
    if (row.hold || !primary || primary.restricted || primary.privateReview || primary.formHold || primary.inspectionIssue || primary.imageReview || primary.layoutReview || primary.freshness !== 'current') out.hold = true;
    for (const f of row.files) {
      if (out.hold || f.restricted || f.privateReview || f.inspectionIssue || f.formHold || f.imageReview || f.layoutReview || f.freshness !== 'current') { out.withheld++; continue; }
      // Whitelist only the fields needed by the private editor.
      const { path, source, lang, format, ext, variant, bytes, sha256 } = f;
      out.files.push({ path, source, lang, format, ext, variant, bytes, sha256, checks: f.checks });
      assets++;
    }
    withheld += out.withheld;
    return out;
  });
  return { catalog, assets, withheld };
}

function buildWebsiteKit({ outputDir, versions, title, baseURL }) {
  const url = publicFolder(baseURL);
  const editorPath = path.join(outputDir, PAGE);
  const existing = fs.lstatSync(editorPath, { throwIfNoEntry: false });
  if (existing && (!existing.isFile() || existing.nlink !== 1 ||
      !fs.readFileSync(editorPath, 'utf8').startsWith(MARKER + '\n'))) {
    throw new Error(PAGE + ' is not a generated editor. Choose a separate output_dir to preserve it.');
  }
  const { catalog, assets, withheld } = privateEditorCatalog(versions);
  const template = fs.readFileSync(path.join(__dirname, 'remediation_website_kit.html'), 'utf8');
  const data = JSON.stringify({ title, baseURL: url, catalog, labels: formats, maxBytes: MAX_COPY })
    .replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
  const page = MARKER + '\n' + template.replace('@@ALLOFLOW_CATALOG@@', () => data);
  if (!existing) {
    fs.writeFileSync(editorPath, page, { flag: 'wx', mode: 0o600 });
  } else {
    const tmp = editorPath + '.' + crypto.randomUUID() + '.tmp';
    fs.writeFileSync(tmp, page, { flag: 'wx', mode: 0o600 });
    try { fs.renameSync(tmp, editorPath); } finally { if (fs.existsSync(tmp)) fs.unlinkSync(tmp); }
  }
  return {
    editorPath, documentCount: catalog.length, candidateFiles: assets, withheldFiles: withheld,
    heldDocuments: catalog.filter(doc => doc.hold).length,
    availableDocuments: catalog.filter(doc => doc.files.length).length,
    languageCount: new Set(catalog.flatMap(doc => doc.files.map(f => f.lang.code))).size,
    requiresOwnerApproval: true, published: false, publicationApproved: false,
    documentKeys: catalog.map(doc => doc.key),
  };
}

module.exports = { privateEditorCatalog, buildWebsiteKit, discoverVersions, readMetadata, checkedFile, safeJsonReviver, publicFolder, formats, PAGE };
