import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const require = createRequire(import.meta.url);
const { buildBatchReviewIndex: build } = require('../desktop/mcp/remediation_batch_index.cjs');
const { publicFolder } = require('../desktop/mcp/remediation_website_kit.cjs');
const sha = data => createHash('sha256').update(data).digest('hex');
const html = (lang, text) => '<!doctype html><html lang="' + lang + '"><title>Board update</title><main><h1>Board update</h1><p>' + text + '</p></main></html>';
const doc = 'remediated_documents/board/', locale = 'multilingual/board/';
const source = doc + '03_ACCESSIBLE_WEB_VERSION.html', es = locale + 'accessible_es.html';
const esVoice = locale + 'audio_es_natural.mp3', esVtt = locale + 'audio_es_natural.vtt';
const fr = locale + 'accessible_fr.html', frVoice = locale + 'audio_fr.mp3';
const pdf = doc + '02_ACCESSIBLE_TAGGED_PDF_UA2.pdf';
const checked = JSON.stringify({ semanticAuditComplete: true, pdfUa: { status: 'passed', passedChecks: 30, failedChecks: 0 } });
let tmp, root, out;
function put(rel, bytes) {
  const file = path.join(root, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, bytes);
  return file;
}
const read = file => fs.readFileSync(file, 'utf8');
const data = () => JSON.parse(read(path.join(out, 'REVIEW_CHANGES.json')));
const item = rel => data().items.find(r => r.path === rel);
const catalog = () => JSON.parse(read(path.join(out, 'ADD_TO_WEBSITE.html')).match(/id="inventory" type="application\/json">([^<]*)<\/script>/)[1]).catalog;
const published = () => catalog().flatMap(doc => doc.files.map(f => f.path));
function hub(opts = {}) {
  return build({ dirPath: root, outputDir: out, includeWebsiteKit: true, ...opts });
}
function acknowledge(...paths) { return hub({ reviewedVersions: paths.map(p => item(p).token) }); }
function receipt(rel, target) {
  put(rel + '.translation.json', JSON.stringify({
    schema: 'alloflow.translation.v1', sourceFile: path.basename(source), sourceSha256: sha(read(path.join(root, source))),
    outputFile: path.basename(rel), outputSha256: sha(read(path.join(root, rel))), targetLanguage: target,
  }));
}
beforeEach(() => {
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'allo-versions-'));
  root = path.join(tmp, 'source'); out = path.join(tmp, 'hub');
  put(source, html('en', 'Monday')); put(pdf, '%PDF-1.7\nfixture\n%%EOF');
  put(doc + 'board-remediation-report.json', checked);
  put(es, html('es', 'Lunes')); put(fr, html('fr', 'Lundi'));
  put(esVoice, 'es voice'); put(esVtt, 'WEBVTT\n'); put(frVoice, 'fr voice');
});
afterEach(() => {
  if (tmp && path.dirname(tmp) === path.resolve(os.tmpdir()) && path.basename(tmp).startsWith('allo-versions-')) {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

describe('version checks and website handoff', () => {
  it('distinguishes a first observation from an actual source match and protects exact confirmations', () => {
    const result = hub();
    expect(result.brokenLinks).toEqual([]);
    expect(result.freshness.counts).toMatchObject({ current: 1, unknown: 3, blocked: 3, stale: 0 });
    expect(published()).toEqual([source]);
    expect(item(es).rebuild).toBe('translate_accessible_html');
    expect(item(esVoice).rebuild).toBeNull();
    const token = item(es).token;
    hub();
    expect(item(es).status).toBe('unknown');
    expect(() => acknowledge(esVoice)).toThrow(/unavailable/);
    put(es, html('es', 'Martes'));
    expect(() => hub({ reviewedVersions: [token] })).toThrow(/changed/);
    expect(() => hub({ rebuildVersion: token })).toThrow(/out of date/);
    hub();
    expect(item(es).status).toBe('changed');
    expect(item(esVoice).status).toBe('stale');
    expect(item(fr).status).toBe('unknown');
    expect(fs.existsSync(path.join(root, 'REVIEW_CHANGES.json'))).toBe(false);
  });

  it('propagates an alt-only change to every descendant while keeping unrelated languages eligible', () => {
    receipt(es, 'es'); receipt(fr, 'fr');
    hub(); acknowledge(esVoice, frVoice, pdf); acknowledge(esVtt);
    expect(data().counts.current).toBe(7);
    expect(published()).toHaveLength(7);
    put(es, html('es', 'Lunes<img alt="Calendario de mayo">'));
    hub(); hub();
    expect(item(es).status).toBe('changed');
    expect(item(esVoice).status).toBe('stale');
    expect(item(esVtt).status).toBe('stale');
    expect(item(frVoice).status).toBe('current');
    expect(published().sort()).toEqual([source, pdf, fr, frVoice].sort());
    acknowledge(es);
    expect(item(esVoice).status).toBe('stale');
    const selected = hub({ rebuildVersion: item(esVoice).token }).selected;
    expect(selected).toMatchObject({ tool: 'document_narrate_start', lang: 'es', variant: 'natural', sha256: sha(read(path.join(root, es))) });
    expect(selected.source).toBe(path.join(fs.realpathSync(root), es));
    acknowledge(esVoice); acknowledge(esVtt);
    put(source, html('en', 'Monday<img alt="May calendar">'));
    hub();
    expect(item(source).status).toBe('changed');
    expect(data().items.filter(i => i.status === 'stale')).toHaveLength(6);
    expect(published()).toEqual([]);
    acknowledge(source);
    expect(item(es).rebuild).toBe('translate_accessible_html');
    expect(item(esVoice).rebuild).toBeNull();
  });

  it('tracks changed audio, missing files and new edit siblings without adopting private drafts', () => {
    hub(); acknowledge(es); acknowledge(esVoice); acknowledge(esVtt);
    put(esVoice, 'new recording'); hub();
    expect(item(esVoice).status).toBe('changed');
    expect(item(esVtt).status).toBe('stale');
    expect(item(es).status).toBe('current');
    fs.unlinkSync(path.join(root, esVoice)); hub();
    expect(item(esVoice).status).toBe('missing');
    expect(item(esVtt).status).toBe('unknown');
    put(source.replace('.html', '-edited-2.html'), html('en', 'Tuesday'));
    hub();
    expect(item(source).edits).toHaveLength(1);
    expect(item(source).status).toBe('changed');
    expect(published()).toEqual([]);
  });

  it('uses a matching local narration receipt and treats old spoken text hashes as a different kind of evidence', () => {
    receipt(es, 'es');
    const asset = locale + 'accessible_es-natural-audio.mp3';
    put(asset, 'connector audio');
    put(locale + 'accessible_es-natural-narration.json', JSON.stringify({
      status: 'completed', sourceSha256: sha(read(path.join(root, es))),
      artifacts: [{ path: asset, sha256: sha('connector audio') }],
    }));
    put(locale + 'audio_es.tts_manifest.json', JSON.stringify({
      schema: 'alloflow.tts_provenance.v1', sourceFile: 'accessible_es.html', sourceTextSha256: sha('Board update Lunes'),
      audioFiles: { naturalMp3: path.basename(esVoice) },
    }));
    hub();
    expect(item(asset).status).toBe('current');
    expect(item(esVoice).status).toBe('unknown');
    expect(item(esVoice).reason).toContain('spoken-text');
    expect(published()).toContain(asset);
    expect(published()).not.toContain(esVoice);
  });

  it('compares existing TTS prose on first scan, with a language-specific mismatch and no implied sign-off', () => {
    const copy = '<main><nav>Skip</nav><section data-allo-karaoke="1">Listen</section>' +
      '<h1>Board update</h1><p>Lunes &amp; martes &rarr;</p><img alt="Calendario"></main>';
    put(es, '<html lang="es">' + copy + '</html>'); receipt(es, 'es');
    function v1(text) {
      put(locale + 'audio_es.tts_manifest.json', JSON.stringify({
        schema: 'alloflow.tts_provenance.v1', sourceFile: 'accessible_es.html', language: 'es', sourceTextSha256: sha(text),
        audioFiles: { naturalMp3: path.basename(esVoice), naturalVtt: path.basename(esVtt) },
      }));
    }
    v1('Lunes');
    expect(hub().freshness.recordedTextMismatches).toBe(2);
    expect(item(esVoice)).toMatchObject({ status: 'stale', spokenTextMatches: false, canConfirm: true });
    expect(item(esVtt)).toMatchObject({ status: 'stale', canConfirm: false });
    const stale = item(esVoice).token;
    v1('Board update Lunes & martes &rarr;');
    expect(() => hub({ reviewedVersions: [stale] })).toThrow(/changed/);
    hub();
    expect(item(esVoice)).toMatchObject({ status: 'unknown', spokenTextMatches: true });
    acknowledge(esVoice); acknowledge(esVtt);
    put(es, read(path.join(root, es)).replace('Calendario','Calendario académico')); hub();
    expect(item(esVoice)).toMatchObject({ status: 'stale', spokenTextMatches: true });
    expect(item(esVtt).status).toBe('stale');
  });

  it('requires new evidence if a previously matching generation receipt is removed or changes', () => {
    receipt(es, 'es'); receipt(fr, 'fr'); hub();
    expect(item(es).status).toBe('current');
    const saved = JSON.parse(read(path.join(root, es + '.translation.json')));
    put(es + '.translation.json', JSON.stringify({ ...saved, sourceSha256: sha('old') }));
    fs.unlinkSync(path.join(root, fr + '.translation.json'));
    hub();
    expect(item(es).status).toBe('stale');
    expect(item(fr).status).toBe('unknown');
    expect(item(es).href).toBe('../source/' + es);
    expect(item(es).sourceHref).toBe('../source/' + source);
    expect(published()).toEqual([source]);
    acknowledge(es); hub();
    expect(item(es).status).toBe('current');
  });

  it('detects leftover PDF tags even if the web images are already fixed', () => {
    const foreign = locale + 'tagged_pdf_ua2_es.pdf';
    const labels = '%PDF-1.7\n/Alt (Draft alt text awaiting human review)\n%%EOF';
    receipt(es, 'es');
    put(foreign, labels); hub();
    expect(item(foreign).status).toBe('draft');
    expect(item(foreign).rebuild).toBe('export_alt_format');
    expect(published()).toContain(es);
    put(pdf, labels);
    const result = hub();
    expect(result.documents[0].draftPdfLabels).toBe(1);
    expect(item(pdf).status).toBe('draft');
    expect(item(pdf).canConfirm).toBe(false);
    expect(published()).toEqual([]);
    expect(read(result.startHerePath)).toContain('draft PDF image description');
  });

  it('checks all language and source files for draft wording even with a clean report', () => {
    const draft = '<img alt="Draft visual 1 from source page 3 — human review required">';
    put(es, html('es', draft)); receipt(es, 'es'); hub();
    expect(item(es).status).toBe('draft');
    expect(published()).toEqual([source]);
    expect(() => acknowledge(es)).toThrow(/unavailable/);
    put(source, html('en', '<figure><img alt=""><figcaption>Draft alt text awaiting human review</figcaption></figure>'));
    const result = hub();
    expect(result.documents[0].imageReview.captions).toBe(1);
    expect(result.websiteKit.heldDocuments).toBe(1);
    expect(read(result.startHerePath)).toContain('draft figure caption');
    expect(read(result.websiteKit.editorPath)).not.toContain('draft alt text awaiting human review');
    expect(published()).toEqual([]);
  });

  it('checks e-book chapters, plain caption files and uncontracted BRF before trusting old comparison records', () => {
    const { zipFileMap } = require('../desktop/mcp/zip_writer.cjs');
    const ebook = doc + '07_ACCESSIBLE_EPUB3_MATHML.epub', braille = doc + '09_BRAILLE_DRAFT.brf';
    const content = '<figure><img alt=""><figcaption>Draft alt text awaiting human review</figcaption></figure>';
    put(ebook, zipFileMap({ mimetype: 'application/epub+zip', 'OEBPS/content.xhtml': content }, 'mimetype'));
    put(braille, ',RECOVERED ,VISUALS FROM ,SOURCE ,,PDF\n"<,DRAFT - ,HUMAN ,ALT-,TEXT ,REVIEW\n,REQUIRED">');
    put(esVtt, 'WEBVTT\n\n00:00:00.000 --> 00:00:02.000\nDraft alt text awaiting human review');
    hub();
    for (const rel of [ebook, braille, esVtt]) {
      expect(item(rel).status).toBe('draft');
      expect(item(rel).canConfirm).toBe(false);
    }
    expect(item(ebook).imageReview.captions).toBe(1);
    expect(item(braille).rebuild).toBe('export_alt_format');
    put(ebook, 'unsupported legacy e-book'); hub();
    expect(item(ebook)).toMatchObject({ status: 'unknown', canConfirm: false });
    expect(item(ebook).reason).toContain('archive limits');
    expect(published()).not.toContain(ebook);
  });

  it('does not expose draft, bilingual, original, reviewer or unrelated files', () => {
    put(doc + '09_BRAILLE_DRAFT.brf', 'draft');
    put(doc + '01_ORIGINAL_file.pdf', 'original');
    put(doc + 'board-review-copy.html', 'private notes');
    put(locale + 'accessible_ar.html', '<html lang="ar"><div data-allo-bilingual-review="1">Private</div></html>');
    put(locale + 'accessible_pt.html', html('de','Morgen'));
    put('multilingual/board-extra/accessible_zh.html', html('zh','文本'));
    put('multilingual/board/report.pdf', 'private');
    hub({ title: '</script><img src=x onerror=alert(1)>', websiteBaseUrl: 'https://example.org/info/' });
    acknowledge(...data().items.filter(r => r.canConfirm).map(r => r.path));
    expect(published().sort()).toEqual([source, pdf, es, fr].sort());
    const editor = read(path.join(out, 'ADD_TO_WEBSITE.html'));
    expect(editor).not.toContain(tmp);
    expect(editor).not.toMatch(/private notes|01_ORIGINAL|09_BRAILLE|accessible_zh|accessible_ar|accessible_pt|<\/script><img/);
    expect(read(path.join(out,'00_START_HERE.html'))).toContain('ADD_TO_WEBSITE.html#doc-');
  });

  it('does not silently reset a damaged baseline or overwrite an unrelated editor', () => {
    hub();
    const state = path.join(out, 'REVIEW_CHANGES.json');
    fs.writeFileSync(state, '{"no":"schema"}');
    expect(() => hub()).toThrow(/invalid or belongs/);
    expect(read(state)).toBe('{"no":"schema"}');
    fs.unlinkSync(state);
    const editor = path.join(out, 'ADD_TO_WEBSITE.html');
    fs.writeFileSync(editor, 'handwritten');
    expect(() => hub()).toThrow(/not a generated editor/);
    expect(read(editor)).toBe('handwritten');
  });

  it('associates native flat files and bundled files while holding arbitrary raw HTML', () => {
    put('notice-accessible.html', html('en', 'Meeting'));
    put('notice-tagged.pdf', 'pdf');
    put('notice-remediation-report.json', checked);
    put('notice-accessible-accessible-audio.wav', 'voice');
    put('meeting.html', html('fr', 'Bonjour'));
    put('meeting_UA2.pdf', 'pdf');
    put('meeting_bundle_manifest.json', JSON.stringify({
      schema: 'alloflow.accessible_bundle.v1', artifacts: { html: { sha256: sha(html('fr','Bonjour')) } },
    }));
    put('secret.html', html('en', 'private'));
    put('secret_UA2.pdf', 'fixture');
    put('secret-remediation-report.json', checked);
    const results = hub();
    const get = id => results.documents.find(d => d.id === id);
    expect(get('meeting').picked.webHtml).toBe('meeting.html');
    expect(get('meeting').lang).toBe('fr');
    expect(get('secret').picked.webHtml).toBeNull();
    expect(item('notice-accessible-accessible-audio.wav').source).toBe('notice-accessible.html');
    expect(published()).not.toContain('secret.html');
    put('meeting.html', html('fr', 'Bonsoir'));
    const newOut = path.join(tmp, 'fresh-hub');
    hub({ outputDir: newOut });
    const newScan = JSON.parse(read(path.join(newOut, 'REVIEW_CHANGES.json')));
    expect(newScan.items.find(i => i.path === 'meeting.html').status).toBe('changed');
  });

  it('links pre-manifest reading copies only for private checks and keeps folded layouts separate', () => {
    const dir = 'docs/appeal/', page = dir + 'appeal.html', clip = dir + 'appeal_audio_excerpt.mp3';
    const folded = dir + 'appeal_TRIFOLD.html', print = dir + 'appeal_TRIFOLD_UA2.pdf';
    put(page, html('en', '<img alt="Draft alt text pending human review">'));
    put(dir + 'appeal_UA2.pdf', 'pdf');
    put(dir + '04_HUMAN_REVIEW_COPY_UNSIGNED.html', 'review');
    put(dir + '05_ACCESSIBILITY_CHECK_REPORT.html', 'report');
    put(dir + 'appeal-remediation-report.json', checked);
    put(folded, html('en', 'Fold this page'));
    put(print, 'folded PDF');
    put(clip, 'short excerpt');
    hub();
    expect(item(page)).toBeUndefined(); // The companion group is incomplete.
    put(dir + 'appeal.brf', 'Braille');
    const legacy = hub().documents.find(d => d.id === 'appeal');
    expect(legacy.picked.webHtml).toBeNull();
    expect(legacy.picked.taggedPdf).toBe('appeal_UA2.pdf');
    expect(legacy.needsReview).toBe(true);
    expect(item(page)).toMatchObject({ status: 'draft', canConfirm: false });
    expect(item(clip).source).toBe(page);
    expect(item(print).source).toBe(folded);
    expect(item(folded).source).toBe(page);
    put(page, html('en', 'Revised source'));
    hub();
    acknowledge(page);
    expect(item(clip).rebuild).toBeNull();
    expect(item(print).rebuild).toBeNull();
    expect(published().some(name => name.startsWith(dir))).toBe(false);
    put(page, html('en', 'Hours changed'));
    hub();
    expect(item(clip).status).toBe('stale');
    expect(item(print).status).toBe('stale');
  });

  it('recognizes a private bundle with both embossed and e-book editions when the old report is missing', () => {
    const dir = 'docs/notice/';
    put(dir + 'notice.html', html('en', '<img alt="Image description pending">'));
    for (const suffix of ['notice_UA2.pdf', 'notice.brf', 'notice.epub', '04_HUMAN_REVIEW_COPY_UNSIGNED.html']) {
      put(dir + suffix, 'fixture');
    }
    hub();
    expect(item(dir + 'notice.html')).toMatchObject({ status: 'draft', canConfirm: false });
    expect(item(dir + 'notice.brf').source).toBe(dir + 'notice.html');
    expect(published().some(name => name.startsWith(dir))).toBe(false);
  });

  it('tracks private bilingual sources and sign-off edits without offering them or their audio for public export', () => {
    const bilingual = '<section data-allo-bilingual-review="1">Private reviewer details</section>';
    put(es, html('es', bilingual + 'Lunes'));
    hub();
    expect(item(es)).toMatchObject({ status: 'draft', canConfirm: false });
    expect(item(esVoice)).toMatchObject({ status: 'blocked', source: es });
    expect(read(path.join(out, 'ADD_TO_WEBSITE.html'))).not.toContain('accessible_es.html');
    put(es, html('es', bilingual + 'Martes'));
    hub();
    expect(item(esVoice).status).toBe('stale');
    expect(item(esVtt).status).toBe('stale');
    expect(item(esVoice).rebuild).toBeNull();
    put(locale + 'board_es_BILINGUAL_REVIEWED.html', html('es', 'Private signed copy'));
    hub();
    expect(item(es).edits).toEqual([locale + 'board_es_BILINGUAL_REVIEWED.html']);
    expect(item(es).rebuild).toBeNull();
    expect(read(path.join(out, 'ADD_TO_WEBSITE.html'))).not.toContain('BILINGUAL_REVIEWED');
  });

  it('retirements clear a missing reminder only while the selected file is still absent', () => {
    hub();
    fs.unlinkSync(path.join(root, esVoice)); hub();
    const token = item(esVoice).token;
    expect(item(esVoice)).toMatchObject({ status: 'missing', canConfirm: true });
    put(esVoice, 'new audio');
    expect(() => hub({ reviewedVersions: [token] })).toThrow(/changed/);
    expect(read(path.join(root, esVoice))).toBe('new audio');
    fs.unlinkSync(path.join(root, esVoice)); hub();
    acknowledge(esVoice);
    expect(item(esVoice)).toBeUndefined();
    expect(item(esVtt).status).toBe('unknown');
  });

  it('accepts a new translation receipt with a human-readable target language', () => {
    const custom = doc + 'board-spanish.html';
    put(custom, html('es', 'Lunes')); receipt(custom, 'Spanish'); hub();
    expect(item(custom)).toMatchObject({ status: 'current', language: 'es', source });
    expect(published()).toContain(custom);
  });

  it('keeps earlier narration and translation linked after finalization selects the reviewed HTML', () => {
    const native = 'notice-accessible.html', next = 'notice-reviewed-accessible.html';
    const voice = 'notice-accessible-natural-audio.mp3', target = 'notice-spanish.html';
    put(native, html('en', 'Monday')); put(voice, 'notice voice'); put(target, html('es', 'Lunes'));
    put(target + '.translation.json', JSON.stringify({
      schema: 'alloflow.translation.v1', sourceFile: native, sourceSha256: sha(html('en', 'Monday')),
      outputFile: target, outputSha256: sha(html('es', 'Lunes')), targetLanguage: 'Spanish',
    }));
    hub(); acknowledge(voice);
    expect(item(target).status).toBe('current');
    put(next, html('en', 'Tuesday'));
    hub();
    expect(item(voice)).toMatchObject({ status: 'stale', source: next, rebuild: 'document_narrate_start' });
    expect(item(target)).toMatchObject({ status: 'stale', source: next, rebuild: 'translate_accessible_html' });
    expect(item(native).status).toBe('missing');
  });

  it('tracks chained corrections and numbered finalized siblings of a packaged file', () => {
    put(doc + '01_ORIGINAL_notice.pdf', '%PDF-1.7');
    hub();
    const corrected = source.replace('.html','-edited-2-corrected.html');
    put(corrected, html('en', 'Tuesday'));
    const finalized = doc + '01_ORIGINAL_notice-reviewed-accessible-2.html';
    put(finalized, html('en', 'Wednesday')); hub();
    expect(item(source).edits.sort()).toEqual([corrected, finalized].sort());
    expect(item(es).status).toBe('stale');
    expect(published()).toEqual([]);
  });

  it('checks package hashes and aliases without following linked paths', () => {
    put('SHA256SUMS.txt', sha('old source') + '  ' + source + '\n');
    put('docs/board/03_ACCESSIBLE_WEB_VERSION.html', html('en', 'Another school'));
    const result = hub();
    expect(result.documents).toHaveLength(2);
    expect(item(source).status).toBe('changed');
    expect(item(es)).toBeUndefined();
    expect(result.websiteKit.candidateFiles).toBe(0);
  });

  it('accepts HTTPS roots with valid subpaths and rejects unsafe or misleading roots', () => {
    expect(publicFolder('https://example.org/a')).toBe('https://example.org/a/');
    for (const invalid of ['javascript:alert(1)', 'http://example.org', 'https://e.invalid/%2e%2e/', 'https://user@example.org/', 'https://e.invalid/?key=1', 'file:///private']) {
      expect(() => publicFolder(invalid)).toThrow();
    }
  });
});
