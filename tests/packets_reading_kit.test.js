// Exercise the extracted kit and the web planner without contacting a server.
import { describe, it, expect } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { TextDecoder, TextEncoder } from 'node:util';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const zip = require('../packets_zip.js');
const { buildKit, PLANNER_SCRIPTS } = require('../dev-tools/build_packets_reading_kit.cjs');

describe('Web planner on-demand tools', () => {
  function openWebPlanner(hash = '') {
    const read = file => readFileSync(file, 'utf8');
    const w = new JSDOM(read('packets-reading-plan.html'), {
      url: 'https://packets.example.test/packets-reading-plan.html' + hash, runScripts: 'outside-only'
    }).window;
    const d = w.document;
    const requested = [], downloads = [];
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    w.confirm = () => true;
    w.URL.createObjectURL = () => 'blob:local';
    w.URL.revokeObjectURL = () => {};
    w.HTMLAnchorElement.prototype.click = function () { downloads.push(this.download); };
    const append = d.head.appendChild.bind(d.head);
    d.head.appendChild = node => {
      if (node.tagName !== 'SCRIPT') return append(node);
      const file = node.getAttribute('src');
      requested.push(file);
      if (PLANNER_SCRIPTS.includes(file)) {
        w.eval(read(file));
        node.onload();
      } else node.onerror();
      return node;
    };
    for (const script of d.querySelectorAll('script[src]')) w.eval(read(script.getAttribute('src')));
    return { w, d, requested, downloads, settle: () => new Promise(resolve => w.setTimeout(resolve, 0)) };
  }

  function selectFile(w, id) {
    let finish;
    const text = new Promise(resolve => { finish = resolve; });
    const picker = w.document.getElementById(id);
    const file = { name: 'local.json', size: 1000, text: () => text };
    Object.defineProperty(picker, 'files', { configurable: true, value: [file] });
    picker.dispatchEvent(new w.Event('change', { bubbles: true }));
    return finish;
  }

  function backup(w, group) {
    const study = w.AlloReadingPlan.emptyStudy();
    w.AlloReadingPlan.addGroup(study, {
      group, codes: 'K7', start: '2026-11-02', due: '2026-11-09',
      language: 'en', week: 1, band: 'ms', set: 1,
      levels: { word: 'bridge', sentence: 'builder', meaning: 'advanced' },
      reasons: { word: 'review', sentence: 'work', meaning: 'challenge' }
    });
    return JSON.stringify(study);
  }

  it('opens the last teacher backup selected even when the previous read completes first', async () => {
    const { w, d, settle } = openWebPlanner();
    try {
      const first = selectFile(w, 'rp-open-file');
      const last = selectFile(w, 'rp-open-file');
      first(backup(w, 'RIVER7'));
      last(backup(w, 'LAKE8'));
      await settle();
      expect(d.getElementById('rp-error').textContent).toBe('');
      expect(d.getElementById('rp-switch').textContent).toContain('LAKE8');
      expect(d.getElementById('rp-switch').textContent).not.toContain('RIVER7');
    } finally { w.close(); }
  });

  it('keeps an uncreated group draft when a teacher declines to replace it', async () => {
    const { w, d, settle } = openWebPlanner();
    try {
      let asked = false;
      w.confirm = () => { asked = true; return false; };
      const finish = selectFile(w, 'rp-open-file');
      d.getElementById('rp-group').value = 'LAKE8';
      d.getElementById('rp-codes').value = 'K2 K3';
      finish(backup(w, 'RIVER7'));
      await settle();
      expect(asked).toBe(true);
      expect(d.getElementById('rp-group').value).toBe('LAKE8');
      expect(d.getElementById('rp-codes').value).toBe('K2 K3');
      expect(d.getElementById('rp-build').hidden).toBe(false);
    } finally { w.close(); }
  });

  it.each(['rp-source', 'rp-open-file'])('ignores a late %s error after clearing the workspace', async id => {
    const { w, d, settle } = openWebPlanner();
    try {
      const finish = selectFile(w, id);
      await settle();
      d.getElementById('rp-clear').click();
      finish(JSON.stringify({ kind: 'alloflow-reading-pause/1' }));
      await settle();
      expect(d.getElementById('rp-status').textContent).toContain('Workspace cleared');
      expect(d.getElementById('rp-error').textContent).toBe('');
    } finally { w.close(); }
  });

  it.each(['rp-a', 'rp-b', 'rp-zip', 'rp-practice'])('allows only one pending %s download and permits a retry', async id => {
    const { w, d, settle, downloads } = openWebPlanner();
    try {
      if (id === 'rp-zip' || id === 'rp-practice') {
        d.getElementById('rp-demo').click();
        d.getElementById('rp-create').click();
      }
      const target = d.getElementById(id);
      target.click();
      target.click();
      await settle();
      expect(d.getElementById('rp-error').textContent).toBe('');
      expect(downloads).toHaveLength(1);
      target.click();
      await settle();
      expect(downloads).toHaveLength(2);
    } finally { w.close(); }
  });

  it.each(['language', 'voice', 'clear'])('cancels a pending starter on a %s change', async change => {
    const { w, d, downloads, settle } = openWebPlanner();
    try {
      const start = d.getElementById('rp-a');
      start.click();
      if (change === 'clear') d.getElementById('rp-clear').click();
      if (change === 'language') d.getElementById('rp-lang').value = 'es';
      if (change === 'voice') d.getElementById('rp-device-voice').click();
      await settle();
      expect(downloads).toEqual([]);
      expect(start.disabled).toBe(false);
      start.click();
      await settle();
      expect(downloads).toEqual(['Reading-starter-A.html']);
    } finally { w.close(); }
  });

  it.each([
    ['#guided=11&lesson=affixes&skill=pu_prefix_re', true],
    ['#guided=11&lesson=affixes&skill=pu_prefix_re&student=Example', false],
    ['', false]
  ])('loads the lesson on demand only for a valid link (%s)', async (hash, valid) => {
    const { w, d, requested, settle } = openWebPlanner(hash);
    try {
      await settle();
      const panel = d.getElementById('rp-next-lesson');
      expect(d.getElementById('rp-error').textContent).toBe('');
      expect(panel.hidden).toBe(!valid);
      if (valid) {
        expect(d.activeElement).toBe(panel.querySelector('h3'));
        expect(panel.textContent).toContain('Step 11');
        expect(requested).toContain('packets_pathway_engine.js');
        expect(requested).not.toContain('word_sounds_take_home_loader.js');
      } else expect(requested).toEqual([]);
    } finally { w.close(); }
  });

  it('can download practice first, before building a weekly ZIP', async () => {
    const { w, d, requested, downloads, settle } = openWebPlanner();
    try {
      d.getElementById('rp-demo').click();
      d.getElementById('rp-create').click();
      await settle();
      expect(requested).not.toContain('packet_playlist_builder.js');
      d.getElementById('rp-practice').click();
      await settle();
      expect(d.getElementById('rp-error').textContent).toBe('');
      expect(downloads).toEqual(['RIVER7-practice.html']);
      d.getElementById('rp-zip').click();
      await settle();
      expect(downloads).toEqual(['RIVER7-practice.html', 'Reading-RIVER7-week-1.zip']);
      expect(requested.filter(f => f === 'packet_playlist_builder.js')).toHaveLength(1);
    } finally { w.close(); }
  });

  it.each(['rp-zip', 'rp-practice'])('cancels %s if the teacher clears the plan during loading', async id => {
    const { w, d, downloads, settle } = openWebPlanner();
    try {
      d.getElementById('rp-demo').click();
      d.getElementById('rp-create').click();
      d.getElementById(id).click();
      d.getElementById('rp-clear').click();
      await settle();
      expect(downloads).toEqual([]);
      expect(d.getElementById('rp-status').textContent).toContain('Workspace cleared');
      expect(d.getElementById('rp-error').textContent).toBe('');
    } finally { w.close(); }
  });
});

function openKit(hash = '') {
  const files = new Map(zip.readZip(buildKit()).map(entry => [entry.name, Buffer.from(entry.bytes).toString('utf8')]));
  const { window: w } = new JSDOM(files.get('Start here.html'), {
    runScripts: 'outside-only', url: 'file:///pilot/Start%20here.html' + hash
  });
  const d = w.document, one = s => d.querySelector(s);
  const printed = [], saved = [], calls = [];
  w.fetch = (...args) => { calls.push(args); throw new Error('Network disabled'); };
  w.TextEncoder = TextEncoder;
  w.TextDecoder = TextDecoder;
  w.confirm = () => true;
  w.print = () => printed.push(one('#rp-print').textContent);
  w.Blob = class { constructor(parts) { this.parts = parts; } };
  w.URL.createObjectURL = blob => { saved.push(blob.parts); return 'blob:local'; };
  w.URL.revokeObjectURL = () => {};
  w.HTMLAnchorElement.prototype.click = () => {};
  for (const script of d.scripts) {
    const name = script.getAttribute('src');
    expect(name).toMatch(/^program\/[a-z0-9_.-]+\.js$/);
    expect(files.has(name)).toBe(true);
    w.eval(files.get(name));
  }
  function change(selector, value) {
    one(selector).value = value;
    one(selector).dispatchEvent(new w.Event('change', { bubbles: true }));
  }
  function click(selector) {
    one(selector).click();
    expect(one('#rp-error').textContent).toBe('');
  }
  return { w, one, printed, saved, calls, files, change, click };
}

describe('Extracted school reading kit', () => {
  it('opens only an approved lesson, offers a later example, and changes one draft target on request', () => {
    const { w, one, change, click, printed, calls } = openKit('#guided=11&lesson=affixes&skill=pu_prefix_re');
    try {
      const panel = one('#rp-next-lesson');
      expect(panel.hidden).toBe(false);
      expect(w.document.activeElement).toBe(panel.querySelector('h3'));
      expect(one('#rp-level-word').value).toBe('');
      change('#rp-level-sentence', 'advanced');
      change('#rp-why-sentence', 'challenge');
      change('#rp-level-word', 'bridge');
      change('#rp-why-word', 'work');
      change('#rp-group', 'HILLS');
      change('#rp-codes', 'N1 N2');
      change('#rp-start', '2026-11-02');
      click('#rp-use-guided-target');
      expect(one('#rp-level-word').value).toBe('builder');
      expect(one('#rp-why-word').value).toBe('review');
      expect(one('#rp-level-sentence').value).toBe('advanced');
      expect(one('#rp-why-sentence').value).toBe('challenge');
      expect(one('#rp-level-meaning').value).toBe('');
      expect(one('#rp-set').value).toBe('1');
      expect(one('#rp-codes').value).toBe('N1 N2');
      click('#rp-print-guided-lesson');
      expect(printed.at(-1)).toContain('2026-11-09');
      expect(printed.at(-1)).toContain('replant');
      expect(printed.at(-1)).toContain('refillable');
      expect(printed.at(-1)).not.toContain('N1 N2');
      expect(one('#rp-print').textContent).toBe('');
      click('#rp-undo-guided-target');
      expect(one('#rp-level-word').value).toBe('bridge');
      expect(one('#rp-why-word').value).toBe('work');
      click('#rp-hide-guided-lesson');
      expect(panel.hidden).toBe(true);
      expect(calls).toHaveLength(0);
    } finally { w.close(); }
    const invalid = openKit('#guided=11&lesson=affixes&skill=__proto__&student=UNTRUSTED');
    try {
      expect(invalid.one('#rp-next-lesson').hidden).toBe(true);
      expect(invalid.one('#rp-level-word').value).toBe('');
      expect(invalid.one('body').textContent).not.toContain('UNTRUSTED');
    } finally { invalid.w.close(); }
  }, 20000);

  it('shows complete unscored writing, rates with conditions and a curriculum match beyond the first six attempts', async () => {
    const { w, one, change, click, printed, saved, calls } = openKit();
    const engine = require('../packets_pathway_engine.js');
    const profile = engine.createProfile({ learnerCode: 'Pine29', startStep: 11, schoolMode: true });
    const text = 'A <b>detail</b> stays as text.\n  ' + 'w'.repeat(340) + ' ending.';
    engine.recordEvidenceWrite(profile, { step: 11, id: 'note1', prompt: 'Explain your idea.', text, support: 'read_aloud' });
    engine.recordOralReadingCheck(profile, { step: 11, wordsRead: 6, errors: 6, seconds: 60 });
    engine.recordOralReadingCheck(profile, { step: 11, wordsRead: 10, errors: 1 });
    engine.recordOralReadingCheck(profile, { step: 11, wordsRead: 25, errors: 1, seconds: 30, use: 'reread' });
    const result = engine.buildTakeHomeResult(profile);
    for (let i = 0; i < 7; ++i) result.items.push({
      activity: 'pathway_step', id: 'practice' + i, itemId: i === 6 ? 'pu11_morph_1' : 'practice' + i,
      target: i === 6 ? 'step_11:pu_prefix_re' : 'step_11:unmatched', done: true, correct: false, attempts: 1,
      prompt: 'Example ' + i, responses: ['RESPONSE' + i], supports: { clue_requested: 1 }
    });
    result.items.push({ activity: 'pathway_oral_wcpm', word: 'Older record', wcpm: 97 });
    const body = JSON.stringify(result);
    try {
      change('#rp-codes', 'Frost81');
      const input = one('#rp-source');
      Object.defineProperty(input, 'files', { value: [{ name: 'sample.json', text: async () => body, size: body.length }] });
      input.dispatchEvent(new w.Event('change'));
      await new Promise(resolve => w.setTimeout(resolve, 0));
      expect(one('#rp-error').textContent).toBe('');
      const host = one('#rp-source-note');
      expect(host.textContent).toContain(text);
      expect(host.querySelector('.rp-response b')).toBeNull();
      expect(host.textContent).toContain('Read aloud');
      expect(host.textContent).toContain('0 words correct per minute');
      expect(host.textContent).toContain('No rate');
      expect(host.textContent).toContain('Practice only · 48 words correct per minute');
      expect(host.textContent).not.toContain('97 words correct');
      expect(host.textContent).not.toContain('RESPONSE6');
      Array.from(host.querySelectorAll('button')).find(b => b.textContent.startsWith('Show more')).click();
      expect(host.textContent).toContain('RESPONSE6');
      expect(host.textContent).toContain('A clue came before');
      Array.from(host.querySelectorAll('[data-rp-match]')).at(-1).click();
      expect(one('#rp-next-lesson').hidden).toBe(false);
      expect(one('#rp-level-word').value).toBe('');
      expect(one('#rp-codes').value).toBe('Frost81');
      click('#rp-print-guided-lesson');
      expect(printed.at(-1)).not.toMatch(/RESPONSE6|Pine29|ending\./);
      click('#rp-clear-source');
      expect(host.textContent).toBe('');
      expect(one('#rp-next-lesson').hidden).toBe(true);
      expect(saved).toHaveLength(0);
      expect(calls).toHaveLength(0);
    } finally { w.close(); }
  }, 20000);

  it('keeps plan actions local, validates required fields and redirects private pause files', async () => {
    const { w, one, calls, click } = openKit();
    try {
      expect(one('form, [type="submit"]')).toBeNull();
      click('#rp-create');
      expect(one('#rp-build').hidden).toBe(false);
      expect(one('#rp-group').validity.valueMissing).toBe(true);
      const body = JSON.stringify({ kind: 'alloflow-reading-pause/1', work: { name: 'KEEP_PRIVATE' } });
      Object.defineProperty(one('#rp-source'), 'files', { value: [{ name: 'renamed.json', text: async () => body, size: body.length }] });
      one('#rp-source').dispatchEvent(new w.Event('change'));
      await new Promise(resolve => w.setTimeout(resolve, 0));
      expect(one('#rp-error').textContent).toContain('private pause file');
      expect(one('body').textContent).not.toContain('KEEP_PRIVATE');
      click('#rp-demo');
      const enter = el => el.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
      expect(enter(one('#rp-codes'))).toBe(true);
      expect(one('#rp-build').hidden).toBe(false);
      expect(enter(one('#rp-group'))).toBe(false);
      expect(one('#rp-teach').hidden).toBe(false);
      expect(one('#rp-codes').value).toBe('');
      expect(one('#rp-level-word').value).toBe('');
      expect(calls).toHaveLength(0);
    } finally { w.close(); }
  }, 20000);

  it('boots locally and prints separate staff, learner and unscored transfer materials', () => {
    const { w, files, one, calls, click, change, printed, saved } = openKit();
    try {
      expect(files.get('School-guide.html')).toContain('Review one reader over time');
      expect(files.get('Scoring-notes.html')).toContain('hs-reading-placement-v2-A');
      expect(files.get('License.txt')).toContain('GNU AFFERO GENERAL PUBLIC LICENSE');
      click('[data-panel=pilot]');
      click('#rp-staff-print');
      expect(printed.at(-1)).toContain('Staff rehearsal');
      click('#rp-starting-print');
      expect(printed.at(-1)).toContain('Independent judgment 1');
      expect(printed.at(-1)).toContain('Independent judgment 2');
      expect(printed.at(-1)).toContain('Compare the starting points');
      expect(one('#rp-print').textContent).toBe('');
      click('#rp-decision-print');
      expect(printed.at(-1)).toContain('One-class pilot decision');
      expect(printed.at(-1)).toContain('Review with the school');
      expect(one('#rp-print').textContent).toBe('');
      click('[data-panel=build]');
      click('#rp-demo');
      click('#rp-create');
      click('#rp-teacher-copy');
      expect(printed.at(-1)).toContain('nutmeg');
      click('#rp-paper-copy');
      expect(printed.at(-1)).not.toMatch(/insect|nutmeg|teacher key|K2|K7|K9/i);
      for (const id of w.AlloReadingLessons.transferIds) {
        const sample = w.AlloReadingLessons.transferCheck(id);
        change('#rp-transfer', id);
        click('#rp-transfer-staff');
        expect(printed.at(-1)).toContain(sample.key);
        click('#rp-transfer-strip');
        expect(printed.at(-1)).toContain(sample.read || sample.edit);
        click('#rp-transfer-text');
        expect(printed.at(-1)).toContain(sample.text);
        for (const sheet of printed.slice(-2)) {
          expect(sheet).not.toMatch(/RIVER7|K2|K7|K9/);
          expect(sheet).not.toContain(sample.key);
          expect(sheet).not.toContain(sample.question);
        }
        expect(one('#rp-print').textContent).toBe('');
      }
      click('#rp-learner');
      expect(saved.at(-1)[0]).not.toMatch(/insect|nutmeg|K2|K7|K9/);
      change('#rp-guided-code', 'K7');
      change('#rp-guided-step', '3');
      click('#rp-guided-save');
      const packet = new JSDOM(saved.at(-1)[0]);
      const payload = JSON.parse(packet.window.document.querySelector('#pw-data').textContent);
      expect(payload).toMatchObject({ learnerCode: 'K7', schoolMode: true, windowSteps: [3] });
      expect(packet.window.document.querySelector('#pw-pause')).toBeTruthy();
      packet.window.close();
      expect(calls).toHaveLength(0);
    } finally { w.close(); }
  }, 20000);

  it('keeps a small-group lesson and the initial observation through a teacher file round trip', async () => {
    const { w, one, calls, click, change, printed, saved } = openKit();
    try {
      click('#rp-demo'); click('#rp-create');
      click('[data-panel=returns]'); click('#rp-for-K7');
      one('#rp-answer-word').value = 'A fictional response';
      change('#rp-help-word', 'none'); change('#rp-rate-word', 'developing'); change('#rp-focus-word', 'join');
      click('#rp-record'); click('[data-panel=groups]');
      const row = Array.from(w.document.querySelectorAll('#rp-groups tbody tr')).find(tr => tr.textContent.includes('Could not blend the parts'));
      row.querySelector('button').click();
      click('#rp-lesson-who-0'); change('#rp-lesson-method', 'model');
      expect(one('form, [type="submit"]')).toBeNull();
      one('#rp-lesson-minutes').value = '0';
      click('#rp-lesson-record');
      expect(one('#rp-lesson-minutes').validity.rangeUnderflow).toBe(true);
      one('#rp-lesson-minutes').value = '5';
      click('#rp-lesson-record');
      expect(one('#rp-groups').textContent).toContain('Follow up after teaching');
      click('#rp-save');
      const encoded = saved.at(-1)[0];
      expect(JSON.parse(encoded).plans[0].lessons[0]).toMatchObject({ minutes: 5, codes: ['K7'] });
      click('#rp-clear');
      expect(one('#rp-groups').textContent).toBe('');
      Object.defineProperty(one('#rp-open-file'), 'files', { value: [{ text: async () => encoded, size: encoded.length }] });
      one('#rp-open-file').dispatchEvent(new w.Event('change'));
      await new Promise(resolve => w.setTimeout(resolve, 0));
      click('[data-panel=pilot]');
      expect(one('#rp-pilot').textContent).toContain('1 lesson · 5 minutes · 1 attendance');
      expect(one('#rp-pilot').textContent).toContain('1 week with recorded instruction');
      expect(one('#rp-pilot').textContent).toContain('0 unfinished applications · 2 missing applications · 0 absences');
      click('#rp-pilot-history'); change('#rp-history-code', 'K7'); click('#rp-history-print');
      expect(printed.at(-1)).toContain('Could not blend the parts');
      expect(printed.at(-1)).toContain('Modeled the skill');
      expect(printed.at(-1)).not.toMatch(/K2|K9|A fictional response/);
      expect(calls).toHaveLength(0);
    } finally { w.close(); }
  }, 20000);
});


describe('Blank audio kit download', () => {
  it('starts only on request, checks each file and discards canceled or incomplete copies', async () => {
    const { audioDownload, recordingFiles, EDITION } = require('../dev-tools/build_packets_reading_kit.cjs');
    const { readFileSync } = require('node:fs');
    const { createHash } = require('node:crypto');
    const read = name => readFileSync(name, 'utf8');
    const shell = '<!doctype html><html lang="en" data-reading-kit><body>Blank planner</body></html>';
    const blank = zip.create();
    blank.add('Start here.html', shell);
    blank.add('program/launcher.js', '// placeholder');
    const name = 'packets-reading-pilot-test.zip';
    const base = Buffer.concat(blank.finish());
    const contents = new Map([[name, base]]);
    const digest = b => createHash('sha256').update(b).digest('hex');
    const files = recordingFiles();
    const entries = files.map(path => {
      const data = Buffer.from('// Test recording file ' + path);
      contents.set(path, data);
      return { path, bytes: data.length, sha256: digest(data) };
    });
    const config = { file: name, version: EDITION, bytes: base.length,
      integrity: 'sha256-' + Buffer.from(digest(base), 'hex').toString('base64'), audio: audioDownload(entries, base.length) };
    expect(() => audioDownload(entries.slice(1), base.length)).toThrow(/Incomplete recording/);
    expect(files.length).toBe(37);
    const script = read('packets-reading-download.js').replace('var kit = null;', 'var kit = ' + JSON.stringify(config) + ';');
    const origin = 'https://reading.example.test/';
    const { window: w } = new JSDOM(read('packets-pathway.html'), { runScripts: 'outside-only',
      url: origin + 'packets-pathway.html#pw-teacher-kit' });
    const d = w.document;
    const id = s => d.getElementById('pw-kit-' + s);
    const turn = () => new Promise(resolve => setTimeout(resolve, 0));
    try {
      const calls = [], saved = [], released = [];
      let corrupt = false;
      w.TextEncoder = TextEncoder;
      w.TextDecoder = TextDecoder;
      w.Blob = class {
        constructor(parts) { this.data = Buffer.concat(parts.map(p => Buffer.from(p))); this.size = this.data.length; }
      };
      w.URL.createObjectURL = blob => { saved.push(blob.data); return 'blob:approved'; };
      w.URL.revokeObjectURL = url => { released.push(url); };
      w.fetch = async (file, opts) => {
        const data = contents.get(file);
        calls.push({ file, opts });
        return { ok: true, arrayBuffer: async () => new w.Uint8Array(corrupt && file === files[1] ? data.subarray(1) : data).buffer };
      };
      w.eval(read('packets_zip.js'));
      w.eval(read('packets-reading-download.js'));
      expect(d.getElementById('pw-teacher-kit').hidden).toBe(true);
      w.eval(script);
      w.eval(script);
      expect(d.getElementById('pw-teacher-kit').hidden).toBe(false);
      expect(d.activeElement).toBe(id('heading'));
      expect(calls).toHaveLength(0);
      const example = d.createElement('p');
      example.textContent = 'FICTIONAL-STUDENT-DO-NOT-COPY';
      d.body.appendChild(example);
      id('build').click();
      id('cancel').click();
      await turn();
      expect(calls[0].opts.signal.aborted).toBe(true);
      expect(id('status').textContent).toMatch(/canceled/i);
      expect(saved).toHaveLength(0);
      corrupt = true;
      id('build').click();
      await turn();
      expect(id('status').textContent).toMatch(/try again/i);
      expect(saved).toHaveLength(0);
      corrupt = false;
      calls.length = 0;
      id('build').click();
      id('build').click();
      await turn();
      expect(calls.map(row => row.file)).toEqual([name, ...files]);
      for (const { file, opts } of calls) {
        expect(opts.credentials).toBe('omit');
        expect(opts.mode).toBe('same-origin');
        expect(opts.redirect).toBe('error');
        expect(opts.referrerPolicy).toBe('no-referrer');
        expect(opts.integrity).toBe('sha256-' + Buffer.from(digest(contents.get(file)), 'hex').toString('base64'));
      }
      expect(saved).toHaveLength(1);
      expect(saved[0].length).toBe(config.audio.bytes);
      expect(saved[0].includes(Buffer.from(example.textContent))).toBe(false);
      const rows = zip.readZip(saved[0]);
      expect(rows.every(r => r.crcOk)).toBe(true);
      expect(rows.map(row => row.name)).toEqual(['Start here.html', 'program/launcher.js', ...files.map(f => 'program/' + f)]);
      expect(Buffer.from(rows[0].bytes).toString()).toContain('data-reading-kit data-reading-audio');
      expect(id('save').download).toBe('Packets-Reading-Audio-v' + EDITION + '.zip');
      expect(id('save').hidden).toBe(false);
      w.dispatchEvent(new w.Event('pagehide'));
      expect(released).toEqual(['blob:approved']);
      expect(id('save').hasAttribute('href')).toBe(false);
      expect(id('build').disabled).toBe(false);
    } finally { w.close(); }
  });
});
