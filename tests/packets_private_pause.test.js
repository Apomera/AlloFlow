// Fictional students, local files and real Web Crypto. No browser profile or network.
import { afterEach, describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import { webcrypto } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { JSDOM, VirtualConsole } from 'jsdom';

const require = createRequire(import.meta.url);
require('../word_sounds_take_home_loader.js');
const loader = globalThis.AlloWordSoundsTakeHome;
const verifier = require('../packets_verify_core.js');
const qr = require('../packets_qr_crypto.js');
const plan = require('../packets_reading_plan.js');
const guided = require('../packet_pathway_builder.js');
const pages = [];
afterEach(() => {
  for (const page of pages.splice(0)) {
    page.w.close();
    expect(page.errors).toEqual([]);
    expect(page.storage).toEqual([]);
  }
});

function student(html, { crypto = true } = {}) {
  const errors = [], storage = [], downloads = [], urls = new Map();
  const virtualConsole = new VirtualConsole().on('jsdomError', e => errors.push(e.message));
  const state = { errors, storage, downloads };
  const { window: w } = new JSDOM(html, {
    url: 'https://school.invalid/practice.html', runScripts: 'dangerously', virtualConsole,
    beforeParse(win) {
      if (crypto) Object.defineProperty(win, 'crypto', { value: webcrypto });
      win.TextEncoder = TextEncoder;
      win.TextDecoder = TextDecoder;
      for (const name of ['localStorage', 'sessionStorage', 'indexedDB']) {
        Object.defineProperty(win, name, { get() { storage.push(name); throw Error('No shared storage'); } });
      }
      win.Blob = class {
        constructor(parts) { this.body = parts.join(''); this.size = Buffer.byteLength(this.body); }
      };
      win.URL.createObjectURL = blob => { const url = 'blob:lesson-' + urls.size; urls.set(url, blob); return url; };
      win.URL.revokeObjectURL = url => urls.delete(url);
      win.HTMLAnchorElement.prototype.click = function () {
        if (state.blocked) throw Error('Download blocked');
        downloads.push({ ...urls.get(this.href), name: this.download });
      };
      win.FileReader = class { readAsText(file) { this.result = file.body; this.onload(); } };
    }
  });
  const q = s => w.document.querySelector(s);
  const all = s => [...w.document.querySelectorAll(s)];
  const click = s => q(s).click();
  const type = (s, text) => { q(s).value = text; q(s).dispatchEvent(new w.Event('input', { bubbles: true })); };
  const pick = (s, file) => {
    const n = q(s);
    Object.defineProperty(n, 'files', { configurable: true, value: [file] });
    n.dispatchEvent(new w.Event('change', { bubbles: true }));
  };
  const start = (name = 'LAKE7') => {
    type('#learner-name', name);
    all('button').find(b => b.textContent === 'Start').click();
  };
  const clear = () => { click('[data-reading-clear]'); click('[data-reading-confirm]'); };
  const resume = (file, code = 'LAKE7') => { type('#learner-name', code); pick('[data-reading-resume]', file); };
  const pause = () => { click('[data-reading-pause]'); return downloads.at(-1); };
  const verify = file => pick('[data-pause-verify]', file);
  const password = text => {
    if (!q('[data-pause-protect]').checked) click('[data-pause-protect]');
    type('[data-pause-password]', text);
    type('[data-pause-repeat]', text);
  };
  const unlock = (key, recovery = false) => {
    if (q('[data-pause-use-code]').checked !== recovery) click('[data-pause-use-code]');
    type('[data-pause-secret]', key);
    click('[data-pause-unlock]');
  };
  const page = Object.assign(state, { w, q, all, click, type, start, clear, resume, pause, verify, password, unlock });
  pages.push(page);
  return page;
}

async function launcher(html) {
  const errors = [];
  const { window: w } = new JSDOM(readFileSync('packets-open.html', 'utf8'), {
    url: 'https://school.invalid/packets-open.html', runScripts: 'outside-only',
    virtualConsole: new VirtualConsole().on('jsdomError', e => errors.push(e.message))
  });
  pages.push({ w, storage: [], errors });
  Object.assign(w, { TextEncoder, TextDecoder });
  Object.defineProperty(w, 'crypto', { value: webcrypto });
  const q = selector => w.document.querySelector(selector);
  for (const el of w.document.querySelectorAll('script[src]')) w.eval(readFileSync(el.getAttribute('src'), 'utf8'));
  q('#progress-opt-in').click();
  const remembered = JSON.stringify(w.localStorage);
  const input = q('#file');
  Object.defineProperty(input, 'files', { configurable: true, value: [new w.File([html], 'task.html')] });
  input.dispatchEvent(new w.Event('change', { bubbles: true }));
  await waitFor(() => !q('#found').hidden || !q('#problem').hidden);
  function start() {
    q('#start').click();
    const frame = q('#run-host iframe');
    expect(frame.getAttribute('sandbox')).toBe('allow-scripts allow-downloads');
    return frame;
  }
  return { q, w, start, remembered };
}

function sample() {
  const study = plan.emptyStudy();
  const group = plan.addGroup(study, {
    group: 'LAKE', codes: 'LAKE7', start: '2025-12-10', due: '2025-12-17', week: 3, language: 'es', band: 'ms', set: 1,
    levels: { word: 'bridge', sentence: 'builder', meaning: 'advanced' },
    reasons: { word: 'work', sentence: 'work', meaning: 'sample' }
  });
  return { study, group, html: plan.studentHtml(group, 'apply') };
}

function packet(activity, stationMode = false, qrPublicKey = '') {
  const kind = activity.startsWith('comp') ? 'comprehension' : activity.startsWith('gram') ? 'grammar' : 'morphology';
  const builder = require('../packet_' + kind + '_builder.js');
  const lesson = builder.buildLesson({
    mode: 'practice', includeModel: false,
    passageId: 'comp_hs_urban_canopy', includeReflect: true, includeOrganizer: true,
    unitId: activity === 'gram_spot' ? undefined : 'gram_s2_z2_compound_complex', formats: [activity],
    setId: 'morph_z2_prefixes', activities: [activity]
  });
  const block = lesson.blocks.find(b => b.activity === activity);
  lesson.blocks = [{ ...block, items: [block.items[0]] }];
  return builder.buildHtml({ loader, lesson, stationMode, qrPublicKey, adaptiveScaffold: false });
}
const fileOf = data => ({ body: JSON.stringify(data), name: 'Reading-pause-example.json', size: Buffer.byteLength(JSON.stringify(data)) });
const waitFor = async test => {
  for (let n = 0; n < 300; n++) {
    if (test()) return;
    await new Promise(resolve => setTimeout(resolve, 20));
  }
  throw Error('Expected file operation to complete');
};
const text = '  Las raíces, نباتات 🌱\n and some spaces  ';
const status = '[data-reading-handoff] > [role=status]';
const writing = 'textarea.cp-textarea';
const secret = 'fictional private stones';

describe.each([false, true])('private reading drafts in station mode %s', station => {
  it.each(['comp_reflect', 'comp_organizer', 'gram_spot', 'gram_paragraph_edit', 'morph_build'])('restores %s without a try or an extra clue', async activity => {
    const { html } = packet(activity, station);
    const p = student(html);
    const { q, all, click } = p;
    p.start();
    let expected;
    if (activity === 'comp_reflect') {
      p.type(writing, text);
      click('[data-cp-cite-sent]');
      expected = q(writing).value;
      expect(expected.startsWith(text)).toBe(true);
      expect(expected.length).toBeGreaterThan(text.length);
    } else if (activity === 'comp_organizer') {
      click('[data-org-chip]');
      click('[data-org-slot]');
      expected = q('.cp-org-slot-val').textContent;
    } else if (activity === 'gram_spot') {
      click('[data-gram-tok="1"]');
      click('[data-gram-fix="0"]');
    } else if (activity === 'gram_paragraph_edit') {
      click('[data-pe-seg="1"]');
      click('[data-pe-choice="0-1"]');
    } else {
      all('[data-morph-tile]')[1].click();
      all('[data-morph-tile]')[0].click();
      expected = q('[data-morph-slot]').textContent;
    }
    const saved = p.pause(), data = JSON.parse(saved.body);
    expect(data.kind).toBe('alloflow-reading-pause/2');
    expect(data.draft.activity).toBe(activity);
    expect(data.work.items[0]).toMatchObject({ attempts: 0, responses: [], done: false });
    p.verify(saved);
    expect(q(status).textContent).toContain('Verified');
    expect(p.w.dispatchEvent(new p.w.Event('beforeunload', { cancelable: true }))).toBe(true);
    p.clear();
    expect(q('#learner-name').value).toBe('');
    expect(q('main').textContent).not.toContain('Las raíces');
    p.resume(saved, 'OTHER');
    expect(q('[data-reading-pause]')).toBeNull();
    p.resume(fileOf({ ...data, draft: { ...data.draft, itemId: 'some-other-step' } }));
    expect(q('[data-reading-pause]')).toBeNull();
    p.resume(fileOf({ ...data, draft: { ...data.draft, value: [999999] } }));
    expect(q('[data-reading-pause]')).toBeNull();
    p.resume(saved);
    if (activity === 'comp_reflect') {
      expect(q(writing).value).toBe(expected);
      p.type(writing, text);
    } else if (activity === 'comp_organizer') {
      expect(q('.cp-org-slot-val').textContent).toBe(expected);
      expect(all('[data-org-slot].is-filled')).toHaveLength(1);
      click('[data-org-chip]');
      all('[data-org-slot]')[1].click();
      expect(q('[data-org-slot]').classList.contains('is-filled')).toBe(false);
    } else if (activity === 'gram_spot') {
      expect(q('[data-gram-tok="1"]').getAttribute('aria-pressed')).toBe('true');
      expect(q('[data-gram-fix="0"]').getAttribute('aria-pressed')).toBe('true');
      expect(q('[data-gram-fix].is-right')).toBeNull();
      click('[data-gram-fix="1"]');
    } else if (activity === 'gram_paragraph_edit') {
      expect(q('[data-pe-seg="1"]').getAttribute('aria-pressed')).toBe('true');
      expect(q('[data-pe-choice="0-1"]').getAttribute('aria-pressed')).toBe('true');
      expect(q('.gr-pe-slots .is-right, .gr-pe-slots .is-wrong')).toBeNull();
      click('[data-pe-choice="0-0"]');
    } else {
      expect(q('[data-morph-slot]').textContent).toBe(expected);
      all('[data-morph-tile]')[1].click();
      all('[data-morph-tile]')[1].click();
      expect(q('[data-morph-slot]').textContent).not.toBe(expected);
    }
    const latest = p.pause(), updated = JSON.parse(latest.body);
    expect(updated.draft.value).not.toEqual(data.draft.value);
    expect(updated.work.items[0]).toMatchObject({ attempts: 0, responses: [], supports: data.work.items[0].supports });
    p.verify(saved);
    expect(q(status).textContent).toContain('older');
    p.verify(latest);
    expect(q(status).textContent).toContain('Verified');
    expect((await verifier.verifyPacket(html)).result).toBe('closed');
    if (activity === 'comp_reflect') {
      click('[data-comp-reflect-save]');
      const submitted = JSON.parse(p.pause().body);
      expect(submitted.draft).toBeUndefined();
      expect(submitted.work.items[0]).toMatchObject({ responses: [text], attempts: 1, done: true });
    }
    if (activity === 'morph_build') {
      click('[data-morph-submit]');
      expect(JSON.parse(p.pause().body).work.items[0].attempts).toBe(1);
    }
  }, 20000);

  it('requires a password or the separately kept code and clears each secret at handoff', async () => {
    const { html } = packet('comp_reflect', station);
    const p = student(html);
    p.start();
    p.type(writing, text);
    p.password(secret);
    p.pause();
    await waitFor(() => p.downloads.length);
    const copy = p.downloads[0], code = p.q('[data-pause-recovery]').textContent;
    expect(code).toMatch(/^[\dA-F-]{39}$/);
    for (const part of ['Las raíces', secret, 'LAKE7', code]) expect(copy.body).not.toContain(part);
    expect(p.q('[data-pause-password]').value).toBe('');
    p.verify(copy);
    p.unlock('incorrect example');
    await waitFor(() => !p.q('[data-pause-unlock]').disabled);
    expect(p.q(status).textContent).toContain('Could not open');
    expect(p.q(writing).value).toBe(text);
    p.unlock(secret);
    await waitFor(() => p.q(status).textContent.includes('Verified'));
    p.clear();
    expect(p.q('main').textContent).not.toContain(code);
    p.resume(copy);
    expect(p.q(writing)).toBeNull();
    p.unlock('LAKE7');
    await waitFor(() => !p.q('[data-pause-unlock]').disabled);
    expect(p.q(writing)).toBeNull();
    p.unlock(code, true);
    await waitFor(() => p.q(writing));
    expect(p.q(writing).value).toBe(text);
    expect(p.q('[data-pause-protect]').checked).toBe(true);
    p.w.dispatchEvent(new p.w.PageTransitionEvent('pageshow', { persisted: true }));
    expect(p.q('#learner-name').value).toBe('');
    expect(p.q('[data-pause-secret]')).toBeNull();
    p.start('NEXT');
    expect(p.q(writing).value).toBe('');
    expect(p.q('[data-pause-protect]').checked).toBe(false);
  }, 30000);
});

it('keeps the last good copy and live edits when a download fails, protection is unavailable or a file is too large', () => {
  const { html } = packet('comp_reflect');
  const p = student(html, { crypto: false });
  p.start();
  p.type(writing, text);
  const good = p.pause();
  p.verify(good);
  p.type(writing, text + 'second version');
  expect(p.q(status).textContent).toContain('Unsaved');
  p.blocked = true;
  p.pause();
  expect(p.q(status).textContent).toContain('still open');
  expect(p.w.dispatchEvent(new p.w.Event('beforeunload', { cancelable: true }))).toBe(false);
  p.blocked = false;
  p.password(secret);
  p.pause();
  expect(p.q(status).textContent).toContain('cannot protect');
  expect(p.q(writing).value).toBe(text + 'second version');
  expect(p.downloads).toHaveLength(1);
  p.clear();
  p.resume({ ...good, size: 2097153 });
  expect(p.q(writing)).toBeNull();
  p.resume({ ...good, body: good.body.slice(0, -9) });
  expect(p.q(writing)).toBeNull();
  p.resume(good);
  expect(p.q(writing).value).toBe(text);
  const old = JSON.parse(good.body);
  old.kind = 'alloflow-reading-pause/1';
  delete old.draft;
  p.clear();
  p.resume(fileOf(old));
  expect(p.q(writing).value).toBe('');
});

it('keeps the 15 completed QR returns while a different student pauses and reopens a draft', () => {
  const { publicKey } = qr.generateKeyPair('Fictional room');
  const { html } = packet('comp_reflect', true, publicKey);
  const p = student(html);
  for (let i = 0; i < 15; i++) {
    p.start('FINISHED' + i);
    p.type(writing, 'Submitted ' + i);
    p.click('[data-comp-reflect-save]');
    p.all('button').find(b => b.textContent === 'See my results').click();
    expect(p.q('[data-station-status]').getAttribute('data-station-status')).toBe('queued');
    p.click('[data-station-next]');
  }
  const count = () => p.q('[data-station-deck-open]').textContent;
  expect(count()).toContain('15');
  p.start();
  p.type(writing, text);
  const copy = p.pause();
  expect(copy.body).not.toContain('FINISHED');
  p.clear();
  expect(count()).toContain('15');
  p.resume(copy);
  expect(p.q(writing).value).toBe(text);
  p.clear();
  expect(count()).toContain('15');
}, 30000);

describe('independent offline openers', () => {
  it('supports the original marker plus the new version without using the score preference for drafts', async () => {
    const { html } = packet('comp_reflect', true);
    const { manifest } = verifier.readParts(html);
    // Version one launchers require this exact pair before suppressing prior browser work.
    expect(manifest.stores).toMatchObject([{ where: 'tab memory' }]);
    expect(manifest.saves.map(s => s.format)).toEqual(expect.arrayContaining(['alloflow-reading-pause/1', 'alloflow-reading-pause/2']));
    const p = await launcher(html);
    expect(p.q('#reading-score-option').hidden).toBe(false);
    p.q('#reading-score').click();
    const frame = p.start();
    const bridge = JSON.parse(frame.srcdoc.match(/id="packet-store-snapshot">([^<]*)<\/script>/)[1]);
    expect(bridge).toMatchObject({ items: {}, readingTurn: true, keepReadingScore: true });
    p.w.dispatchEvent(new p.w.MessageEvent('message', {
      source: frame.contentWindow, origin: 'null',
      data: { kind: 'alloflow-packet-store', key: 'alloflow-take-home:fictional:1', value: JSON.stringify({ draft: text }) }
    }));
    expect(JSON.stringify(p.w.localStorage)).toBe(p.remembered);
    p.w.dispatchEvent(new p.w.PageTransitionEvent('pagehide', { persisted: true }));
    expect(p.q('#run-host iframe')).toBeNull();
    const copy = student(html);
    copy.start();
    copy.type(writing, 'This paper mentions alloflow-take-home-result.');
    const json = copy.pause().body;
    expect(verifier.readParts(json).kind).toBe('reading_pause');
    expect(verifier.verifyPacket(json).kind).toBe('reading_pause');
    const wrong = await launcher(json);
    expect(wrong.q('#problem-line').textContent).toContain('private reading pause');
    expect(wrong.q('#problem-more').hidden).toBe(true);
  }, 15000);

  it('runs Your turn locally and distinguishes a deliberately shared partial sample from a private pause', async () => {
    const { group, study, html } = sample();
    expect(verifier.readParts(html).kind).toBe('your_turn');
    expect(verifier.verifyPacket(html).kind).toBe('your_turn');
    const p = await launcher(html);
    expect(p.q('#keep-on-device').hidden).toBe(true);
    expect(p.q('#reading-score-option').hidden).toBe(true);
    const frame = p.start();
    expect(frame.srcdoc.includes('packet-store-snapshot')).toBe(false);
    const s = student(frame.srcdoc);
    s.type('#code', 'LAKE7');
    s.type('#word-response', 'a fictional answer');
    s.click('#partial');
    const partial = s.downloads.at(-1);
    expect(verifier.readParts(partial.body).kind).toBe('reading_partial');
    expect(plan.register(study, JSON.parse(partial.body)).status).toBe('partial');
    expect(plan.opsSummary(study).received).toBe(0);
    expect(group.attempts).toHaveLength(1);
    s.click('#clear');
    s.click('#replace-no');
    expect(s.q('#word-response').value).toBe('a fictional answer');
    s.click('#clear');
    s.click('#replace-yes');
    await waitFor(() => !s.q('#code').value);
    s.type('#code', 'LAKE7');
    s.type('#word-response', 'second answer');
    const pick = s.q('#resume');
    Object.defineProperty(pick, 'files', { value: [{ size: partial.size, text: async () => partial.body }] });
    pick.dispatchEvent(new s.w.Event('change'));
    await waitFor(() => !s.q('#replace-choice').hidden);
    s.click('#replace-no');
    expect(s.q('#word-response').value).toBe('second answer');
    pick.dispatchEvent(new s.w.Event('change'));
    await waitFor(() => !s.q('#replace-choice').hidden);
    s.click('#replace-yes');
    await waitFor(() => s.q('#word-response').value === 'a fictional answer');
    p.q('#run-close').click();
    p.q('#run-close').click();
    expect(p.q('#found').hidden).toBe(true);
    expect(JSON.stringify(p.w.localStorage)).toBe(p.remembered);
    const wrong = await launcher(partial.body);
    expect(wrong.q('#problem-line').textContent).toContain('does not count as complete');
  }, 15000);

  it('locks a Guided Reading Continue copy offline and checks the same book page, help and pending Story Check after a private recovery', async () => {
    const html = guided.buildOfflineWindowHtml({ currentStep: 4, radius: 0, learnerCode: 'LM_PRIVATE_77', schoolMode: true });
    expect(verifier.verifyPacket(html).result).toBe('closed');
    const original = student(html);
    original.click('[data-pw-help]');
    original.click('#pw-story');
    const story = JSON.parse(original.q('#pw-data').textContent).storyForms[4][0];
    const first = story.questions[0];
    original.click(first.kind === 'evidence_click' ? '[data-evidence-sentence="' + first.evidenceIndex + '"]' : '[data-pw-choice="' + first.answer + '"]');
    original.click('#pw-book');
    const nextButton = original.all('#pw-stage button').find(b => /Next/.test(b.textContent));
    if (nextButton) nextButton.click();
    const page = original.q('#pw-stage').textContent;
    original.click('#pw-pause');
    const plain = original.downloads[0];
    expect(verifier.readParts(plain.body).kind).toBe('guided_continue');
    original.verify(plain);
    expect(original.q('#pw-private-status').textContent).toContain('Verified');
    original.click('#pw-big');
    expect(original.q('#pw-private-status').textContent).toContain('Unsaved');
    original.password(secret);
    original.click('#pw-pause');
    await waitFor(() => original.downloads.length === 2);
    const locked = original.downloads[1], code = original.q('[data-pause-recovery]').textContent;
    expect(locked.name).not.toContain('LM_PRIVATE_77');
    expect(code.length).toBe(39);
    for (const value of [secret, code, 'LM_PRIVATE_77']) expect(locked.body.includes(value)).toBe(false);
    original.verify(plain);
    expect(original.q('#pw-private-status').textContent).toContain('older');
    original.verify(locked);
    original.unlock(secret);
    await waitFor(() => original.q('#pw-private-status').textContent.includes('Verified'));
    original.click('#pw-end');
    original.click('#pw-end-confirm');
    expect(original.w.document.body.textContent).not.toContain(code);
    expect(original.q('#pw-stage')).toBeNull();
    const host = await launcher(locked.body);
    const resumed = student(host.start().srcdoc);
    expect(resumed.q('#pw-work').hidden).toBe(true);
    expect(resumed.q('#pw-stage').textContent).toBe('');
    resumed.unlock('wrong example');
    await waitFor(() => !resumed.q('[data-pause-unlock]').disabled);
    expect(resumed.q('#pw-work').hidden).toBe(true);
    resumed.unlock(code, true);
    await waitFor(() => !resumed.q('#pw-work').hidden);
    expect(resumed.q('#pw-stage').textContent).toBe(page);
    expect(resumed.q('#pw-big').getAttribute('aria-pressed')).toBe('true');
    resumed.click('#pw-story');
    expect(resumed.q('#pw-stage').textContent).toContain('Question 2');
    resumed.click('#pw-story');
    expect(resumed.q('[data-pw-help]')).toBeNull();
    resumed.click('#pw-json');
    const submitted = JSON.parse(resumed.downloads.at(-1).body);
    expect(submitted.items).toHaveLength(1);
    expect(submitted.learner).toBe('LM_PRIVATE_77');
    expect(JSON.stringify(submitted)).not.toContain(code);
    resumed.w.dispatchEvent(new resumed.w.PageTransitionEvent('pageshow', { persisted: true }));
    expect(resumed.q('#pw-work')).toBeNull();
    const fresh = student(html);
    expect(fresh.q('#pw-json').disabled).toBe(true);
    expect(fresh.q('[data-pause-recovery]').textContent).toBe('');
  }, 60000);

  it('opens only recognized Guided Reading and Continue players and drops private files after a turn', async () => {
    const html = guided.buildOfflineWindowHtml({ currentStep: 4, radius: 0, learnerCode: 'LAKE7', schoolMode: true });
    expect(verifier.readParts(html).kind).toBe('guided');
    const page = await launcher(html);
    const s = student(page.start().srcdoc);
    s.click('#pw-book');
    s.click('#pw-pause');
    const copy = s.downloads.at(-1);
    expect(verifier.readParts(copy.body).kind).toBe('guided_continue');
    expect(verifier.verifyPacket(copy.body).kind).toBe('guided_continue');
    const resume = await launcher(copy.body);
    expect(resume.q('#keep-on-device').disabled).toBe(true);
    expect(resume.q('#found').textContent).not.toContain('LAKE7');
    const frame = resume.start();
    const next = student(frame.srcdoc);
    expect(next.q('#pw-save-status').textContent).toContain('Continuing your work');
    resume.w.dispatchEvent(new resume.w.PopStateEvent('popstate'));
    expect(resume.q('#run-host iframe')).toBeNull();
    expect(resume.q('#found').hidden).toBe(true);
    expect(JSON.stringify(resume.w.localStorage)).toBe(resume.remembered);
    for (const invalid of [copy.body.slice(0, -50), html.replace('function pathwaySession()', 'function otherPlayer()'),
      html.replace('alloflow-pathway-window/1', 'alloflow-pathway-window/9'),
      sample().html.replace('function learnerRuntime()', 'function anotherActivity()')]) {
      expect(verifier.readParts(invalid).ok).toBe(false);
    }
  }, 20000);
});
