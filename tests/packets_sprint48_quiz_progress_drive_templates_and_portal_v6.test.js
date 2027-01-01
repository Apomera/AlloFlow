import { describe, it, expect, afterEach } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { JSDOM } from 'jsdom';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');

describe('Sprint 48 — Student Quiz Progress/Reset/#learner Pre-Fill, Drive Hub Templates/JSON Drafts & Domain Portal v6', () => {
  const openWindows = [];
  afterEach(() => {
    while (openWindows.length) {
      try { openWindows.pop().close(); } catch (_) {}
    }
  });

  it('pre-fills #learner= code name, tracks live progress, resets via Start over, and keeps HEADLINE.closed with 0 warnings', () => {
    const QuizExport = require(path.join(ROOT, 'packets_quiz_export.js'));
    const VerifyCore = require(path.join(ROOT, 'packets_verify_core.js'));
    const tpl = QuizExport.STARTER_TEMPLATES[0];

    const html = QuizExport.buildOfflineStudentQuizHtml(tpl.title, tpl.text, { verifyCore: VerifyCore });
    const rep = VerifyCore.verifyPacket(html);
    expect(rep.headline).toBe(VerifyCore.HEADLINE.closed);
    expect(rep.script.verdict).toBe('agree');
    expect(rep.counts.notExpected).toBe(0);
    expect(rep.counts.look).toBe(0);

    const dom = new JSDOM(html, { url: 'https://packets.school.test/quiz.html#learner=BlueFox', runScripts: 'dangerously' });
    openWindows.push(dom.window);
    const doc = dom.window.document;

    expect(doc.getElementById('q-learner').value).toBe('BlueFox');
    expect(doc.getElementById('q-progress').textContent).toBe('Answered 0 of 4');
    expect(doc.getElementById('q-progress-bar').value).toBe(0);

    // Answer Q1 (MC) and Q4 (short answer)
    const q0Radio = doc.querySelector('input[name="q_0"][value="kite"]');
    q0Radio.checked = true;
    q0Radio.dispatchEvent(new dom.window.Event('change'));
    expect(doc.getElementById('q-progress').textContent).toBe('Answered 1 of 4');
    expect(doc.getElementById('q-progress-bar').value).toBe(1);

    const textIn = doc.querySelector('textarea.q-text');
    textIn.value = 'top';
    textIn.dispatchEvent(new dom.window.Event('input'));
    expect(doc.getElementById('q-progress').textContent).toBe('Answered 2 of 4');

    // Check answers -> Save button enables -> Start over clears state cleanly
    doc.getElementById('q-check').click();
    expect(doc.getElementById('q-save').disabled).toBe(false);

    doc.getElementById('q-reset').click();
    expect(q0Radio.checked).toBe(false);
    expect(textIn.value).toBe('');
    expect(doc.getElementById('q-save').disabled).toBe(true);
    expect(doc.getElementById('q-progress').textContent).toBe('Answered 0 of 4');
    expect(doc.getElementById('q-status').textContent).toContain('start over');
  });

  it('wires K-8 Starter Templates and reusable JSON Draft save/load inside packets-drive.html', async () => {
    const dom = new JSDOM(read('packets-drive.html'), { url: 'https://packets.school.test/packets-drive.html', runScripts: 'outside-only' });
    openWindows.push(dom.window);
    const downloads = [];
    const blobs = [];
    dom.window.URL.createObjectURL = (blob) => {
      blobs.push(blob);
      downloads.push({ size: blob ? blob.size : 0, type: blob ? blob.type : '' });
      return 'blob:drv-draft-' + downloads.length;
    };
    dom.window.URL.revokeObjectURL = () => {};

    const ctx = dom.getInternalVMContext();
    for (const s of [
      'packets-page.js', 'packets_verify_core.js', 'packets_station_bilingual.js',
      'packets_zip.js', 'packets_docx.js', 'packets_quiz_export.js', 'packets_drive_deliver.js'
    ]) {
      vm.runInContext(read(s), ctx, { filename: s });
    }

    const doc = dom.window.document;
    const tplSel = doc.getElementById('form-template');
    expect(tplSel.options.length).toBeGreaterThanOrEqual(5);
    tplSel.value = 'g36_morphology';
    tplSel.dispatchEvent(new dom.window.Event('change'));

    expect(doc.getElementById('form-title').value).toBe('Grades 3–6 Morphology & Vocabulary Check');
    expect(doc.getElementById('form-items').value).toContain('rebuild');
    expect(doc.getElementById('form-parse-hint').textContent).toContain('4 questions ready');

    // Save draft JSON
    doc.getElementById('form-home-lang').value = 'es';
    doc.getElementById('form-shuffle').checked = true;
    doc.getElementById('form-save-json').click();
    expect(downloads).toHaveLength(1);
    expect(downloads[0].type).toBe('application/json;charset=utf-8');

    const savedText = await blobs[0].text();
    // Clear fields and reload draft JSON via #form-json-file
    doc.getElementById('form-title').value = '';
    doc.getElementById('form-items').value = '';
    doc.getElementById('form-home-lang').value = '';
    doc.getElementById('form-shuffle').checked = false;

    const jsonInput = doc.getElementById('form-json-file');
    Object.defineProperty(jsonInput, 'files', {
      configurable: true,
      value: [{ name: 'morph-draft.json', text: async () => savedText }]
    });
    jsonInput.dispatchEvent(new dom.window.Event('change'));
    await new Promise((r) => setTimeout(r, 15));

    expect(doc.getElementById('form-title').value).toBe('Grades 3–6 Morphology & Vocabulary Check');
    expect(doc.getElementById('form-home-lang').value).toBe('es');
    expect(doc.getElementById('form-shuffle').checked).toBe(true);
    expect(doc.getElementById('drive-form-status').textContent).toContain('Loaded draft');
  });

  it('maintains Domain Portal v6 parity and runs live pack filter, search, and formula-safe turn-in checklist CSV in Teacher Console', async () => {
    const modBuilder = require(path.join(ROOT, 'dev-tools', 'build_domain_portal_module.cjs'));
    const portalSource = require(path.join(ROOT, 'packets_domain_portal_source.js'));

    expect(read('packets_domain_portal_source.js')).toBe(modBuilder.buildSourceModuleText());
    expect(portalSource.version).toBe(6);
    expect(portalSource.indexHtml).toContain('sandbox="allow-scripts"');
    expect(portalSource.indexHtml).not.toContain('allow-same-origin');

    // Render templated Index.html for Teacher Console testing
    const rendered = portalSource.indexHtml
      .replace(/<\?=\s*schoolDomain\s*\?>/g, 'oakridge.k12.org')
      .replace(/<\?=\s*initialPackId\s*\?>/g, '')
      .replace(/<\?=\s*initialSecret\s*\?>/g, '');

    const dom = new JSDOM(rendered, { url: 'https://script.google.com/a/macros/oakridge.k12.org/s/AKfycbTEST/exec', runScripts: 'outside-only' });
    openWindows.push(dom.window);

    const savedBlobs = [];
    dom.window.URL.createObjectURL = (blob) => { savedBlobs.push(blob); return 'blob:portal-' + savedBlobs.length; };
    dom.window.URL.revokeObjectURL = () => {};

    const samplePacks = [
      { packId: 'PK-1', title: 'Unit 4 Fractions Check', closed: false, submissions: 2, studentUrl: 'https://script.google.com/a/macros/oakridge.k12.org/s/AKfycbTEST/exec?id=PK-1&k=sec1' },
      { packId: 'PK-2', title: 'Short Vowels Practice', closed: false, submissions: 0, studentUrl: 'https://script.google.com/a/macros/oakridge.k12.org/s/AKfycbTEST/exec?id=PK-2&k=sec2' },
      { packId: 'PK-3', title: 'Old Archive Block', closed: true, submissions: 1, studentUrl: '' }
    ];
    const sampleSubs = [
      { fileName: 'submission-PK-1-a.csv', ext: 'csv', codeName: '=BlueFox', updatedIso: '2026-12-13T18:00:00Z' },
      { fileName: 'submission-PK-1-b.json', ext: 'json', codeName: 'RedPanda', updatedIso: '2026-12-13T18:05:00Z' }
    ];

    function makeRunner() {
      let okCb = null;
      let errCb = null;
      const api = {
        withSuccessHandler(fn) { okCb = fn; return api; },
        withFailureHandler(fn) { errCb = fn; return api; },
        getTeacherPortalStatus() { if (okCb) okCb({ ok: true, isOwner: true, domain: 'oakridge.k12.org' }); },
        listPortalPacks() { if (okCb) okCb({ ok: true, packs: samplePacks }); },
        listPortalSubmissions(packId) {
          if (okCb) okCb({ ok: true, packId, submissions: packId === 'PK-1' ? sampleSubs : [] });
        }
      };
      return api;
    }
    dom.window.google = { script: { get run() { return makeRunner(); } } };

    const scriptMatch = /<script>([\s\S]*?)<\/script>/.exec(rendered);
    vm.runInContext(scriptMatch[1], dom.getInternalVMContext(), { filename: 'Index.html' });

    const doc = dom.window.document;
    expect(doc.getElementById('teacher-panel').hidden).toBe(false);
    expect(doc.querySelectorAll('#t-packs > li.pack-item').length).toBe(3);
    expect(doc.getElementById('t-filter-count').textContent).toBe('Showing 3 of 3');

    // Filter Open only -> 2; Closed only -> 1; Search 'fractions' -> 1
    const filterSel = doc.getElementById('t-filter');
    filterSel.value = 'open';
    filterSel.dispatchEvent(new dom.window.Event('change'));
    expect(doc.querySelectorAll('#t-packs > li.pack-item').length).toBe(2);
    expect(doc.getElementById('t-filter-count').textContent).toBe('Showing 2 of 3');

    filterSel.value = 'closed';
    filterSel.dispatchEvent(new dom.window.Event('change'));
    expect(doc.querySelectorAll('#t-packs > li.pack-item').length).toBe(1);

    filterSel.value = 'all';
    filterSel.dispatchEvent(new dom.window.Event('change'));
    const searchIn = doc.getElementById('t-search');
    searchIn.value = 'fractions';
    searchIn.dispatchEvent(new dom.window.Event('input'));
    expect(doc.querySelectorAll('#t-packs > li.pack-item').length).toBe(1);

    // Open 'Who turned in?' and export Turn-in checklist CSV (formula-safe, zero emails)
    const whoBtn = Array.from(doc.querySelectorAll('#t-packs button')).find((b) => b.textContent === 'Who turned in?');
    expect(whoBtn).toBeTruthy();
    whoBtn.click();

    const chips = Array.from(doc.querySelectorAll('#t-packs .code-chip')).map((c) => c.textContent);
    expect(chips).toEqual(['=BlueFox (CSV)', 'RedPanda (JSON)']);

    const csvBtn = doc.querySelector('#t-packs .turnin-csv-btn');
    expect(csvBtn).toBeTruthy();
    csvBtn.click();
    expect(savedBlobs).toHaveLength(1);
    const csvText = await savedBlobs[0].text();
    expect(csvText).toContain('"pack_title","pack_id","code_name","format","submitted_iso","file_name"');
    expect(csvText).toContain('"\'=BlueFox"');
    expect(csvText).toContain('"RedPanda"');
    expect(csvText).not.toContain('@');
  });
});
