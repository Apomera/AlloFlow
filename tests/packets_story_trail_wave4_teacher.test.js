import { describe, it, expect, vi } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const ROOT = process.cwd();
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const reader = createRequire(import.meta.url)('../packets_results_reader.js');

function storyTrailJson(overrides = {}) {
  return JSON.stringify({
    kind: 'alloflow-take-home-result',
    schemaVersion: 3,
    player: 'alloflow-story-trail/1',
    packet: { id: 'story-trail-phonics-401', version: 'seed-401', engine: 'alloflow-packet/1', form: '', mode: 'practice' },
    lessonId: 'story-trail-phonics-401',
    revision: 'seed-401',
    lessonTitle: 'Digraphs (sh, ch, th)',
    learner: 'RiverFox',
    startedAt: '2026-12-29T10:00:00.000Z',
    finishedAt: '2026-12-29T10:03:00.000Z',
    durationMs: 180000,
    sessionId: 'st-wave4-1',
    ...overrides,
  });
}

function mountTeacherPage(opts = {}) {
  const url = opts.url || 'http://127.0.0.1/packets-story-trail.html';
  const dom = new JSDOM(read('packets-story-trail.html'), { url, runScripts: 'outside-only' });
  const { window } = dom;
  const downloads = [];
  window.URL.createObjectURL = (blob) => {
    downloads._lastBlob = blob;
    return 'blob:mock-' + downloads.length;
  };
  window.URL.revokeObjectURL = () => {};
  window.HTMLAnchorElement.prototype.click = function () {
    downloads.push({ filename: this.download, href: this.href });
  };
  if (opts.handoff) window.AlloPacketHandoff = opts.handoff;
  if (opts.voices) window.AlloPacketStoryTrailVoices = opts.voices;
  window.eval(read('packets_mailbox_lite_turnin.js'));
  window.eval(read('packets_di_example_builder.js'));
  window.eval(read('packets_story_trail.js'));
  window.eval(read('qrcode.js'));
  window.eval(read('packets-story-trail.js'));
  window.document.dispatchEvent(new window.Event('DOMContentLoaded'));
  return { dom, window, doc: window.document, downloads };
}

function mountResultsPage() {
  const dom = new JSDOM(read('packets-results.html'), {
    url: 'http://127.0.0.1/packets-results.html',
    runScripts: 'outside-only',
  });
  const { window } = dom;
  window.URL.createObjectURL = () => 'blob:mock';
  window.URL.revokeObjectURL = () => {};
  window.eval(read('packets-page.js'));
  window.eval(read('packets_handoff.js'));
  window.eval(read('packets_station_bilingual.js'));
  window.eval(read('packets_results_reader.js'));
  window.eval(read('packets_math_instruction.js'));
  window.eval(read('packets_results_math_ui.js'));
  window.eval(read('packets_followup.js'));
  window.eval(read('packets_studio_helpers.js'));
  window.eval(read('packets_at_report.js'));
  window.eval(read('packets_iep_family.js'));
  window.eval(read('packets_plaafp.js'));
  window.eval(read('packets-results.js'));
  window.document.dispatchEvent(new window.Event('DOMContentLoaded'));
  return { dom, window, doc: window.document };
}

describe('Story Trail Wave 4 — Teacher Workflow & Differentiation', () => {
  it('builds a zero-PII Story Trail reteach draft from missed/supported items and consumes it via #import-draft', async () => {
    const res1 = await reader.read(storyTrailJson({
      learner: 'PrivateStudentAlpha',
      sessionId: 'st-reteach-1',
      items: [
        { n: 1, itemId: 'p1', activity: 'blending', word: 'ship', target: 'ship', responses: ['chip', 'ship'], attempts: 2, firstTry: false, correct: true, done: true, ms: 4200, supports: {}, scored: true },
        { n: 2, itemId: 'p2', activity: 'orthography', word: 'thin', target: 'thin', responses: ['fin'], attempts: 2, firstTry: false, correct: false, done: true, ms: 5100, supports: { hint: 1 }, scored: true },
        { n: 3, itemId: 'p3', activity: 'blending', word: 'chat', target: 'chat', responses: ['chat'], attempts: 1, firstTry: true, correct: true, done: true, ms: 2100, supports: { hint: 1 }, scored: true },
        { n: 4, itemId: 'p4', activity: 'blending', word: 'shop', target: 'shop', responses: ['shop'], attempts: 1, firstTry: true, correct: true, done: true, ms: 1900, supports: {}, scored: true },
        { n: 5, itemId: 'p5', activity: 'blending', word: 'practiceonly', target: 'practiceonly', responses: ['wrong'], attempts: 2, firstTry: false, correct: false, done: true, ms: 1000, supports: {}, scored: false, practice: true },
      ],
    }), { name: 'r1.json' });

    const draft = reader.buildStoryTrailReteachDraft(res1.sessions);
    expect(draft).not.toBeNull();
    expect(draft.kind).toBe('story_trail');
    expect(draft.subject).toBe('phonics');
    expect(draft.title).toContain('Reteach:');
    expect(draft.title).not.toContain('PrivateStudentAlpha');
    expect(draft.source).toBe('results-reteach');
    expect(draft.classicMechanics).toBe(true);
    expect(draft.defaultUdl).toEqual({ readAloud: true, slowAudio: true, audioRate: 0.8 });
    // Prioritized: missed ('thin', 'ship') before helped ('chat'); excludes independent ('shop') and practice ('practiceonly')
    expect(draft.words[0]).toBe('thin');
    expect(draft.words).toContain('ship');
    expect(draft.words).toContain('chat');
    expect(draft.words).not.toContain('shop');
    expect(draft.words).not.toContain('practiceonly');

    // Clean 100% first-try independent session returns null
    const cleanRes = await reader.read(storyTrailJson({
      sessionId: 'st-reteach-clean',
      items: [
        { n: 1, itemId: 'c1', activity: 'blending', word: 'shop', target: 'shop', responses: ['shop'], attempts: 1, firstTry: true, correct: true, done: true, ms: 1800, supports: {}, scored: true },
      ],
    }), { name: 'clean.json' });
    expect(reader.buildStoryTrailReteachDraft(cleanRes.sessions)).toBeNull();

    // Story Trail page consumes the reteach draft via #import-draft
    const { doc, window } = mountTeacherPage({
      url: 'http://127.0.0.1/packets-story-trail.html#import-draft',
      handoff: {
        takeDraft: () => Promise.resolve(draft),
      },
    });
    await new Promise((r) => setTimeout(r, 20));
    expect(doc.getElementById('st-subject').value).toBe('phonics');
    expect(doc.getElementById('st-title').value).toBe(draft.title);
    expect(doc.getElementById('st-words').value).toBe(draft.words.join(', '));
    expect(doc.getElementById('st-classic-mechanics').checked).toBe(true);
    expect(doc.getElementById('st-default-rate').value).toBe('0.8');
    expect(doc.getElementById('st-teacher-status').textContent).toContain(draft.title);
    expect(doc.getElementById('st-export-summary').textContent).toContain('0.8× pace');
    expect(doc.getElementById('st-export-summary').textContent).toContain('Read aloud');
    const savedUdl = JSON.parse(window.localStorage.getItem('alloflow-story-trail-udl/1') || '{}');
    expect(savedUdl.readAloud).toBe(true);
    expect(savedUdl.audioRate).toBe(0.8);
  });

  it('renders Reteach in Story Trail action in Results Reader for group & learner views and invokes AlloPacketHandoff.redirectDraft', async () => {
    const { doc, window } = mountResultsPage();
    const redirectSpy = vi.fn(() => Promise.resolve({ ok: true }));
    window.AlloPacketHandoff.redirectDraft = redirectSpy;

    const payload1 = storyTrailJson({
      learner: 'CedarOwl',
      sessionId: 'st-ui-reteach-1',
      items: [
        { n: 1, itemId: 'm1', activity: 'blending', word: 'shell', target: 'shell', responses: ['sell'], attempts: 2, firstTry: false, correct: false, done: true, ms: 4800, supports: {}, scored: true },
        { n: 2, itemId: 'm2', activity: 'orthography', word: 'chin', target: 'chin', responses: ['shin', 'chin'], attempts: 2, firstTry: false, correct: true, done: true, ms: 3900, supports: {}, scored: true },
      ],
    });
    const payload2 = storyTrailJson({
      learner: 'MapleFox',
      sessionId: 'st-ui-reteach-2',
      items: [
        { n: 1, itemId: 'm3', activity: 'blending', word: 'shell', target: 'shell', responses: ['sell'], attempts: 2, firstTry: false, correct: false, done: true, ms: 4500, supports: {}, scored: true },
        { n: 2, itemId: 'm4', activity: 'orthography', word: 'thin', target: 'thin', responses: ['fin'], attempts: 2, firstTry: false, correct: false, done: true, ms: 4100, supports: {}, scored: true },
      ],
    });
    const enc = new TextEncoder();
    const fileInput = doc.getElementById('files');
    const mockFiles = [
      { name: 'cedar.json', size: payload1.length, _bytes: enc.encode(payload1) },
      { name: 'maple.json', size: payload2.length, _bytes: enc.encode(payload2) },
    ];
    Object.defineProperty(fileInput, 'files', { value: mockFiles, configurable: true });
    fileInput.dispatchEvent(new window.Event('change'));
    await new Promise((r) => setTimeout(r, 120));
    const showBtn = doc.getElementById('show-results');
    if (showBtn && !showBtn.hidden) showBtn.click();
    await new Promise((r) => setTimeout(r, 40));

    const groupBtn = doc.querySelector('[data-st-reteach="1"][data-st-reteach-scope="group"]');
    expect(groupBtn).not.toBeNull();
    expect(groupBtn.textContent).toContain('Reteach in Story Trail');
    groupBtn.click();
    await new Promise((r) => setTimeout(r, 20));
    expect(redirectSpy).toHaveBeenCalledTimes(1);
    const [calledDraft, calledTarget, calledNewTab] = redirectSpy.mock.calls[0];
    expect(calledTarget).toBe('packets-story-trail.html');
    expect(calledNewTab).toBe(true);
    expect(calledDraft.kind).toBe('story_trail');
    expect(calledDraft.words[0]).toBe('shell');
    expect(calledDraft.words).toContain('thin');
    expect(calledDraft.words).toContain('chin');
    expect(calledDraft.defaultUdl).toEqual({ readAloud: true, slowAudio: true, audioRate: 0.8 });

    // Switch to individual learner view and verify learner-scoped Reteach button
    const learnerRadio = doc.querySelector('input[name="view"][value="learner"]');
    expect(learnerRadio).not.toBeNull();
    learnerRadio.checked = true;
    learnerRadio.dispatchEvent(new window.Event('change'));
    await new Promise((r) => setTimeout(r, 30));
    const learnerBtn = doc.querySelector('[data-st-reteach="1"][data-st-reteach-scope="learner"]');
    expect(learnerBtn).not.toBeNull();
    learnerBtn.click();
    await new Promise((r) => setTimeout(r, 20));
    expect(redirectSpy).toHaveBeenCalledTimes(2);
    expect(redirectSpy.mock.calls[1][0].title).not.toContain('CedarOwl');
    expect(redirectSpy.mock.calls[1][0].title).not.toContain('MapleFox');
  });

  it('displays live Pre-Export Readiness Preflight warnings for >14-letter words, custom passages, and unrecorded custom words', () => {
    const { doc, window } = mountTeacherPage();
    const preflight = doc.getElementById('st-preflight-note');
    expect(preflight).not.toBeNull();
    expect(preflight.getAttribute('role')).toBe('status');

    // Clean standard preset (cvc) has Kokoro audio, <=14 letters, no custom passage -> hidden
    doc.querySelector('[data-st-preset="cvc"]').click();
    expect(preflight.hidden).toBe(true);

    // (a) >14-letter word + (c) unrecorded custom word
    const wordsEl = doc.getElementById('st-words');
    wordsEl.value = 'counterrevolutionary, zylophonk, cat';
    wordsEl.dispatchEvent(new window.Event('input'));
    expect(preflight.hidden).toBe(false);
    expect(preflight.textContent).toContain('14×14');
    expect(preflight.textContent).toContain('counterrevolutionary');
    expect(preflight.textContent).toContain('Offline voice check');
    expect(preflight.textContent).toContain('zylophonk');

    // (b) Custom reading passage warning
    doc.getElementById('st-custom-title').value = 'Creek Walk';
    doc.getElementById('st-custom-text').value = 'A small frog sat on a flat stone. Clear water rushed past.';
    doc.getElementById('st-custom-text').dispatchEvent(new window.Event('input'));
    expect(preflight.textContent).toContain('Custom reading passages are omitted from short Station Links and QR codes');

    // Clearing custom passage and switching back to clean preset hides preflight again
    doc.getElementById('st-clear-custom-passage').click();
    doc.querySelector('[data-st-preset="cvc"]').click();
    expect(preflight.hidden).toBe(true);
  });

  it('downloads 3 differentiated offline HTML files (Supported / Core / Stretch) from #st-export-trio', () => {
    const { doc, window, downloads } = mountTeacherPage();
    const api = window.AlloPacketStoryTrail;
    const capturedConfigs = [];
    api.voiceClipsReady = () => true;
    api.buildStandaloneStoryTrailHtml = (cfg) => {
      capturedConfigs.push(cfg);
      return '<!doctype html><title>' + cfg.title + '</title>';
    };

    doc.querySelector('[data-st-preset="digraphs"]').click();
    const trioBtn = doc.getElementById('st-export-trio');
    expect(trioBtn).not.toBeNull();
    trioBtn.click();

    expect(capturedConfigs).toHaveLength(3);
    expect(downloads).toHaveLength(3);
    expect(downloads[0].filename).toContain('-supported-');
    expect(downloads[1].filename).toContain('-core-');
    expect(downloads[2].filename).toContain('-stretch-');

    const [supCfg, coreCfg, strCfg] = capturedConfigs;
    // Supported tier
    expect(supCfg.title).toContain('(Supported)');
    expect(supCfg.classicMechanics).toBe(true);
    expect(supCfg.defaultUdl.readAloud).toBe(true);
    expect(supCfg.defaultUdl.slowAudio).toBe(true);
    expect(supCfg.defaultUdl.audioRate).toBe(0.8);

    // Core tier
    expect(coreCfg.title).toContain('(Core)');

    // Stretch tier: bridge -> lighthouse, classicMechanics off, enriched phonics transfer words
    expect(strCfg.title).toContain('(Stretch)');
    expect(strCfg.stop1).toBe('bridge');
    expect(strCfg.stop3).toBe('lighthouse');
    expect(strCfg.classicMechanics).toBe(false);
    const coreWords = api.lessonItems('phonics', coreCfg.words);
    const stretchWords = api.lessonItems('phonics', strCfg.words);
    expect(stretchWords.length).toBeGreaterThan(coreWords.length);
  });

  it('exposes searchable Fractions & Clocks presets (59 total) that apply equivalent-fractions and clock-half-hours skills', () => {
    const { doc, window } = mountTeacherPage();
    const allPresetBtns = doc.querySelectorAll('[data-st-preset]');
    expect(allPresetBtns).toHaveLength(59);

    const searchEl = doc.getElementById('st-find-preset');
    const fractionsBtn = doc.querySelector('[data-st-preset="fractions"]');
    const clocksBtn = doc.querySelector('[data-st-preset="clocks"]');
    expect(fractionsBtn).not.toBeNull();
    expect(clocksBtn).not.toBeNull();

    // Search "fraction"
    searchEl.value = 'fraction';
    searchEl.dispatchEvent(new window.Event('input'));
    expect(fractionsBtn.hidden).toBe(false);
    fractionsBtn.click();
    expect(doc.getElementById('st-subject').value).toBe('math');
    expect(doc.getElementById('st-words').value).toBe('1/2, 2/3, 3/4, 1/4, 3/8, 5/6');
    expect(doc.getElementById('st-export-summary').textContent).toContain('fraction models');

    // Search "clock"
    searchEl.value = 'clock';
    searchEl.dispatchEvent(new window.Event('input'));
    expect(clocksBtn.hidden).toBe(false);
    clocksBtn.click();
    expect(doc.getElementById('st-subject').value).toBe('math');
    expect(doc.getElementById('st-words').value).toBe('2:00, 6:30, 9:00, 12:00, 4:30, 7:30');
    expect(doc.getElementById('st-export-summary').textContent).toContain('clock times');
  });
});
