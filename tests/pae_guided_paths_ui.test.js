import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import axe from 'axe-core';

const require = createRequire(import.meta.url);
const { JSDOM } = require('jsdom');
const root = resolve(import.meta.dirname, '..');

const modulePath = resolve(root, 'dev-tools/pae-study/study_v4_guided_paths.js');
const moduleSrc = readFileSync(modulePath, 'utf8');
const GuidedPaths = require(modulePath);

const loadJson = (rel) => JSON.parse(readFileSync(resolve(root, 'dev-tools/pae-study', rel), 'utf8'));
const pathsData = loadJson('guided_learning_paths.json');
const realPaeData = {
  prelitPhonics: loadJson('preliterate_phonics.json'),
  phrasebook: loadJson('phrasebook_12lang.json'),
  esolRoleplays: loadJson('esol_roleplays.json'),
  casasDocs: loadJson('casas_authentic_docs.json'),
  diglitSandboxes: loadJson('diglit_sandboxes.json'),
  diglit: loadJson('digital_literacy.json'),
  nmrc: loadJson('nmrc_interview.json'),
  civics: loadJson('civics.json'),
  uscisPrep: loadJson('uscis_english_n400.json'),
  workforceSpecials: loadJson('workforce_specials.json'),
  diagnosticTvm: loadJson('diagnostic_and_tvm.json'),
  i18n: loadJson('ui_i18n.json'),
};

const validTvmIds = new Set(realPaeData.diagnosticTvm.tvmCatalog.units.map((u) => u.unitId));

const activeDoms = [];
const cleanups = [];

function createTestHost(html = '<!doctype html><html lang="en"><head><title>PAE Guided Paths Test</title></head><body><main><h1>My study dashboard</h1><div id="mount"></div></main></body></html>') {
  const dom = new JSDOM(html, { url: 'http://localhost/pae-library.html' });
  activeDoms.push(dom);
  const { window: win } = dom;
  const mount = win.document.getElementById('mount');
  return { dom, win, doc: win.document, mount };
}

async function expectZeroAxeViolations(win, targetEl) {
  const hostDoc = globalThis.document;
  const srcDoc = win.document;
  const prevLang = hostDoc.documentElement.getAttribute('lang');
  const prevDir = hostDoc.documentElement.getAttribute('dir');
  const prevTitle = hostDoc.title;
  const prevChildren = Array.from(hostDoc.body.childNodes);

  try {
    hostDoc.documentElement.setAttribute('lang', srcDoc.documentElement.getAttribute('lang') || 'en');
    const dir = srcDoc.documentElement.getAttribute('dir');
    if (dir) hostDoc.documentElement.setAttribute('dir', dir);
    else hostDoc.documentElement.removeAttribute('dir');
    hostDoc.title = srcDoc.title || 'PAE Guided Paths';
    hostDoc.body.replaceChildren();
    const sourceNode = targetEl === srcDoc.documentElement ? srcDoc.body : targetEl;
    for (const child of Array.from(sourceNode.childNodes)) {
      hostDoc.body.append(hostDoc.importNode(child, true));
    }
    const result = await axe.run(hostDoc.documentElement, {
      rules: {
        'color-contrast': { enabled: false },
      },
    });
    expect(result.violations).toEqual([]);
  } finally {
    hostDoc.body.replaceChildren(...prevChildren);
    if (prevLang) hostDoc.documentElement.setAttribute('lang', prevLang);
    else hostDoc.documentElement.removeAttribute('lang');
    if (prevDir) hostDoc.documentElement.setAttribute('dir', prevDir);
    else hostDoc.documentElement.removeAttribute('dir');
    hostDoc.title = prevTitle;
  }
}

afterEach(() => {
  for (const fn of cleanups.splice(0)) {
    try { fn(); } catch (_) {}
  }
  for (const dom of activeDoms.splice(0)) {
    dom.window.close();
  }
  vi.restoreAllMocks();
});

describe('PAE Guided 3-Path Stepper — Strict CSP, Offline & Static Scan Contracts', () => {
  it('enforces zero innerHTML, zero inline styles, zero eval/Function/anonymous function(, zero storage, zero network, and zero literal style/script tags', () => {
    expect(/\binnerHTML\b|\bouterHTML\b|\binsertAdjacentHTML\b|document\.write\s*\(/i.test(moduleSrc)).toBe(false);
    expect(/\.style\s*\.|\bsetAttribute\s*\(\s*['"]style['"]/i.test(moduleSrc)).toBe(false);
    expect(/\beval\s*\(|\bFunction\s*\(|new\s+Function/.test(moduleSrc)).toBe(false);
    expect(/\bfunction\s*\(/.test(moduleSrc)).toBe(false);
    expect(/https?:\/\/|www\./i.test(moduleSrc)).toBe(false);
    expect(/SpeechRecognition|localStorage|sessionStorage|indexedDB|document\.cookie|XMLHttpRequest|WebSocket|sendBeacon|\bfetch\s*\(/i.test(moduleSrc)).toBe(false);
    expect(/<(?:style|script)\b|<\/(?:style|script)/i.test(moduleSrc)).toBe(false);
  });

  it('attaches window.PaeGuidedPaths cleanly in a browser/JSDOM script context', () => {
    const dom = new JSDOM('<!doctype html><html lang="en"><body></body></html>', {
      url: 'http://localhost/pae-library.html',
      runScripts: 'dangerously',
    });
    activeDoms.push(dom);
    dom.window.eval(moduleSrc);
    expect(dom.window.PaeGuidedPaths).toBeTruthy();
    expect(typeof dom.window.PaeGuidedPaths.mountGuidedPaths).toBe('function');
    expect(typeof dom.window.PaeGuidedPaths.buildGuidedProgressSlipHtml).toBe('function');
    expect(typeof dom.window.PaeGuidedPaths.resolveGuidedI18n).toBe('function');
    expect(typeof dom.window.PaeGuidedPaths.getAudioUrlsForItem).toBe('function');
  });
});

describe('PAE Guided 3-Path Daily Learner Stepper — Full Interactive Flow', () => {
  it('keeps focus through choices and navigation, announces the current step and follows RTL day order', () => {
    const { doc, win, mount } = createTestHost();
    const outside = doc.createElement('button');
    doc.body.prepend(outside);
    outside.focus();
    const ctrl = GuidedPaths.mountGuidedPaths(mount, {
      pathsData, paeData: realPaeData, lang: 'en', nativeLang: 'fr', playAudio: vi.fn(),
    });
    cleanups.push(() => ctrl.destroy());
    const one = (selector, index = 0) => mount.querySelectorAll('.pae-gp-' + selector)[index];
    const activate = (selector, index) => {
      const button = one(selector, index);
      button.focus();
      button.click();
    };
    const description = () => doc.getElementById(doc.activeElement.getAttribute('aria-describedby'));

    expect(doc.activeElement).toBe(outside);
    for (const idx of [1, 0]) {
      activate('path-card', idx);
      expect(doc.activeElement).toBe(one('path-card.is-selected'));
    }
    const language = one('select');
    language.focus();
    language.value = 'ar';
    language.dispatchEvent(new win.Event('change'));
    expect(doc.activeElement).toBe(one('select'));
    expect(one('select').value).toBe('ar');

    outside.focus();
    ctrl.setLanguage('ar');
    expect(doc.activeElement).toBe(outside);
    one('day-btn').focus();
    for (const [key, index] of [['ArrowLeft', 1], ['ArrowRight', 0]]) {
      doc.activeElement.dispatchEvent(new win.KeyboardEvent('keydown', { key, bubbles: true }));
      expect(doc.activeElement).toBe(one('day-btn', index));
    }
    ctrl.setLanguage('en');
    activate('day-btn');
    expect(doc.activeElement).toBe(one('runner-title'));
    activate('step-dot', 2);
    expect(doc.activeElement).toBe(one('step-title'));
    expect(description().getAttribute('data-gp-step-number')).toBe('3');

    const status = one('quiz-feedback');
    expect(status.getAttribute('role')).toBe('status');
    const answers = [one('choice-btn'), one('choice-btn', 1)];
    for (const [index, button] of answers.entries()) {
      activate('choice-btn', index);
      expect(doc.activeElement).toBe(button);
      expect(button.getAttribute('aria-pressed')).toBe('true');
      expect(answers[1 - index].getAttribute('aria-pressed')).toBe('false');
      expect(one('quiz-feedback')).toBe(status);
      expect(status.textContent.trim().length).toBeGreaterThan(0);
    }

    for (const [action, step] of [['back-btn', 2], ['next-btn', 3], ['next-btn', 4]]) {
      activate(action);
      expect(doc.activeElement).toBe(one('step-title'));
      expect(description().getAttribute('data-gp-step-number')).toBe(String(step));
    }
    activate('complete-btn');
    expect(doc.activeElement).toBe(one('runner-title'));
    expect(description().textContent).toContain(pathsData.i18n.en.strings.lessonComplete);
  });

  it('keeps English lesson text left to right and preserves localized controls and examples', () => {
    const { mount } = createTestHost();
    const ctrl = GuidedPaths.mountGuidedPaths(mount, { pathsData, paeData: realPaeData, lang: 'ar' });
    cleanups.push(() => ctrl.destroy());
    const check = (selector, lang, dir) => {
      const nodes = mount.querySelectorAll(selector);
      expect(nodes.length).toBeGreaterThan(0);
      for (const el of nodes) {
        expect(el.closest('[lang]').lang).toBe(lang);
        expect(el.closest('[dir]').dir).toBe(dir);
      }
    };
    for (const code of ['ar', 'fa', 'ps', 'fr']) {
      ctrl.setLanguage(code);
      const dir = code === 'fr' ? 'ltr' : 'rtl';
      check('.pae-gp-runner-title, .pae-gp-listen-en, .pae-gp-next-btn, .pae-gp-step-badge', code, dir);
      check('.pae-gp-item-gloss', code, dir);
      check('.pae-gp-runner-title bdi, .pae-gp-item-title, .pae-gp-item-sentence, .pae-gp-step-title, .pae-gp-step-prompt', 'en', 'ltr');
    }
    ctrl.setLanguage('ar');
    mount.querySelectorAll('.pae-gp-step-dot')[2].click();
    mount.querySelector('.pae-gp-choice-btn').click();
    check('.pae-gp-quiz-prompt, .pae-gp-choice-btn, .pae-gp-quiz-feedback', 'en', 'ltr');
    check('.pae-gp-listen-en, .pae-gp-back-btn', 'ar', 'rtl');
  });

  it('mounts with real guided_learning_paths.json + PAE data, walks Path A Lesson 1 Steps 1→4 → Complete Lesson ✓, verifies real audio URLs, practice unit references, and Lesson 2 advance', async () => {
    const { win, doc, mount } = createTestHost();
    const playAudio = vi.fn();
    const onJumpToTab = vi.fn();
    const onBrowseAllTabs = vi.fn();
    const onCompleteLesson = vi.fn();

    const ctrl = GuidedPaths.mountGuidedPaths(mount, {
      pathsData,
      paeData: realPaeData,
      lang: 'en',
      nativeLang: 'fr',
      playAudio,
      onJumpToTab,
      onBrowseAllTabs,
      onCompleteLesson,
    });
    cleanups.push(() => ctrl.destroy());

    // 1. 3-Path Selector Strip + Browse All 8 Studio Tabs
    const pathButtons = mount.querySelectorAll('.pae-gp-path-card');
    expect(pathButtons).toHaveLength(3);
    expect(Array.from(pathButtons).map((b) => b.getAttribute('data-gp-path-id'))).toEqual([
      'newcomer-starter',
      'work-portland-life',
      'citizenship-driving',
    ]);
    expect(pathButtons[0].getAttribute('aria-pressed')).toBe('true');

    const ctaBtn = mount.querySelector('[data-gp-action="start-continue"]');
    expect(ctaBtn).not.toBeNull();
    expect(ctaBtn.textContent).toContain('Start Lesson 1');
    expect(ctaBtn.textContent).toContain('15 min');

    const browseBtn = mount.querySelector('[data-gp-action="browse-all-tabs"]');
    expect(browseBtn).not.toBeNull();
    browseBtn.click();
    expect(onBrowseAllTabs).toHaveBeenCalledTimes(1);

    // 2. 12-Lesson Progress Rail (Day 1..12) + keyboard ArrowRight focus
    const dayBtns = mount.querySelectorAll('.pae-gp-day-btn');
    expect(dayBtns).toHaveLength(12);
    expect(dayBtns[0].getAttribute('data-lesson-state')).toBe('current');
    expect(dayBtns[0].getAttribute('aria-current')).toBe('step');
    expect(dayBtns[1].getAttribute('data-lesson-state')).toBe('upcoming');

    dayBtns[0].focus();
    dayBtns[0].dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(doc.activeElement).toBe(dayBtns[1]);

    // 3. Step 1 of 4 (prelit_learn): sight words + survival signs with English AND native pae_prelit_audio/ URLs
    expect(mount.querySelector('.pae-gp-step-badge').textContent).toBe('Step 1 of 4');
    const step1EnBtn = mount.querySelector('.pae-gp-sight-card .pae-gp-listen-en');
    const step1NatBtn = mount.querySelector('.pae-gp-sight-card .pae-gp-listen-native');
    const step1SignNatBtn = mount.querySelector('.pae-gp-sign-card .pae-gp-listen-native');
    expect(step1EnBtn).not.toBeNull();
    expect(step1NatBtn).not.toBeNull();
    expect(step1SignNatBtn).not.toBeNull();

    step1EnBtn.click();
    step1NatBtn.click();
    step1SignNatBtn.click();

    const enAudioUrl = playAudio.mock.calls[0][0];
    const sightNatUrl = playAudio.mock.calls[1][0];
    const signNatUrl = playAudio.mock.calls[2][0];
    expect(enAudioUrl).toMatch(/^\.\/pae_audio\/prelit-sight-\d+\.mp3$/);
    expect(sightNatUrl).toMatch(/^\.\/pae_prelit_audio\/fr\/prelit-sight-\d+\.mp3$/);
    expect(signNatUrl).toMatch(/^\.\/pae_prelit_audio\/fr\/prelit-sign-\d+\.mp3$/);
    expect(existsSync(resolve(root, enAudioUrl.slice(2)))).toBe(true);
    expect(existsSync(resolve(root, sightNatUrl.slice(2)))).toBe(true);
    expect(existsSync(resolve(root, signNatUrl.slice(2)))).toBe(true);

    // 0 axe-core violations on Step 1
    await expectZeroAxeViolations(win, doc.documentElement);

    // 4. Step 2 of 4 (phrasebook): English + native pae_multilingual_audio/ URLs
    mount.querySelector('[data-gp-action="next-step"]').click();
    expect(mount.querySelector('.pae-gp-step-badge').textContent).toBe('Step 2 of 4');

    const phraseEnBtn = mount.querySelector('.pae-gp-phrase-card .pae-gp-listen-en');
    const phraseNatBtn = mount.querySelector('.pae-gp-phrase-card .pae-gp-listen-native');
    expect(phraseEnBtn).not.toBeNull();
    expect(phraseNatBtn).not.toBeNull();

    playAudio.mockClear();
    phraseEnBtn.click();
    phraseNatBtn.click();

    const pbEnUrl = playAudio.mock.calls[0][0];
    const pbNatUrl = playAudio.mock.calls[1][0];
    expect(pbEnUrl).toMatch(/^\.\/pae_multilingual_audio\/en\/pb-[a-z0-9-]+\.mp3$/);
    expect(pbNatUrl).toMatch(/^\.\/pae_multilingual_audio\/fr\/pb-[a-z0-9-]+\.mp3$/);
    expect(existsSync(resolve(root, pbEnUrl.slice(2)))).toBe(true);
    expect(existsSync(resolve(root, pbNatUrl.slice(2)))).toBe(true);

    // 5. Step 3 of 4 (practice_drill): interactive audio drill + Open Full Activity callback
    mount.querySelector('[data-gp-action="next-step"]').click();
    expect(mount.querySelector('.pae-gp-step-badge').textContent).toBe('Step 3 of 4');

    const firstChoice = mount.querySelector('.pae-gp-choice-btn');
    expect(firstChoice).not.toBeNull();
    firstChoice.click();
    expect(mount.querySelector('.pae-gp-quiz-feedback').textContent.length).toBeGreaterThan(0);

    const openActivityBtn = mount.querySelector('[data-gp-action="open-activity"]');
    expect(openActivityBtn).not.toBeNull();
    openActivityBtn.click();
    expect(onJumpToTab).toHaveBeenCalledWith(
      'tab-esol',
      expect.objectContaining({
        pathId: 'newcomer-starter',
        lessonId: 'ns-day-01',
        lessonNumber: 1,
        stepNumber: 3,
        tvmUnitId: 'tvm-prelit-phonics',
      })
    );

    // 6. Step 4 of 4 (quick_check) + Back/Next + Complete Lesson ✓
    mount.querySelector('[data-gp-action="next-step"]').click();
    expect(mount.querySelector('.pae-gp-step-badge').textContent).toBe('Step 4 of 4');

    // Back returns to Step 3, Next returns to Step 4
    mount.querySelector('[data-gp-action="back-step"]').click();
    expect(mount.querySelector('.pae-gp-step-badge').textContent).toBe('Step 3 of 4');
    mount.querySelector('[data-gp-action="next-step"]').click();
    expect(mount.querySelector('.pae-gp-step-badge').textContent).toBe('Step 4 of 4');

    const completeBtn = mount.querySelector('[data-gp-action="complete-lesson"]');
    expect(completeBtn).not.toBeNull();
    completeBtn.click();

    // Use the stable curriculum ID for assignment cross-references only.
    expect(onCompleteLesson).toHaveBeenCalledTimes(1);
    const completionPayload = onCompleteLesson.mock.calls[0][0];
    expect(completionPayload).toMatchObject({
      pathId: 'newcomer-starter',
      lessonId: 'ns-day-01',
      lessonNumber: 1,
      tvmUnitId: 'tvm-prelit-phonics',
    });
    expect(validTvmIds.has(completionPayload.tvmUnitId)).toBe(true);
    for (const key of ['tvmProxyHours', 'verified', 'minutesLogged', 'maineStarsCode']) {
      expect(completionPayload).not.toHaveProperty(key);
    }

    // Verify Lesson 1 marked Completed ✓ and pointer advanced to Lesson 2 Step 1
    const updatedDays = mount.querySelectorAll('.pae-gp-day-btn');
    expect(updatedDays[0].getAttribute('data-lesson-state')).toBe('completed');
    expect(updatedDays[0].textContent).toContain('✓');
    expect(updatedDays[1].getAttribute('data-lesson-state')).toBe('current');
    expect(updatedDays[1].getAttribute('aria-current')).toBe('step');

    const state = ctrl.getState();
    expect(state.activeLessonIndex).toBe(1);
    expect(state.activeStepIndex).toBe(0);
    expect(state.completedLessonIds).toEqual(['ns-day-01']);
    expect(state.completedTvmUnitIds).toEqual(['tvm-prelit-phonics']);
    expect(mount.querySelector('[data-gp-action="start-continue"]').textContent).toContain('Continue Lesson 2');
  }, 20000);

  it('reads older single-step copies, ignores invalid positions and resets only the path being advanced', () => {
    const { mount } = createTestHost();
    const ctrl = GuidedPaths.mountGuidedPaths(mount, {
      pathsData, paeData: realPaeData, lang: 'ar', nativeLang: 'pt',
      savedProgress: {
        activePathId: 'work-portland-life', activeStepIndex: 2,
        lessonIndexByPath: { 'work-portland-life': 4, 'citizenship-driving': 99 },
        stepIndexByPath: { 'newcomer-starter': '3', 'citizenship-driving': 1, unknown: 2 }
      }
    });
    cleanups.push(() => ctrl.destroy());
    expect(ctrl.getState().stepIndexByPath).toEqual({
      'newcomer-starter': 0, 'work-portland-life': 2, 'citizenship-driving': 0
    });
    ctrl.selectPath('newcomer-starter');
    mount.querySelector('[data-gp-action="next-step"]').click();
    ctrl.selectPath('work-portland-life');
    expect(ctrl.getState()).toMatchObject({ activeLessonIndex: 4, activeStepIndex: 2 });
    mount.querySelector('[data-gp-action="next-step"]').click();
    mount.querySelector('[data-gp-action="complete-lesson"]').click();
    expect(ctrl.getState()).toMatchObject({ activeLessonIndex: 5, activeStepIndex: 0 });
    ctrl.selectPath('newcomer-starter');
    expect(ctrl.getState().activeStepIndex).toBe(1);
    ctrl.selectPath('newcomer-starter', 1);
    expect(ctrl.getState().activeStepIndex).toBe(0);
    ctrl.reset('en');
    expect(ctrl.getState()).toMatchObject({ lang: 'en', glossLang: 'pt', completedLessonIds: [] });
    expect(Object.values(ctrl.getState().stepIndexByPath)).toEqual([0, 0, 0]);
  });

  it('supports selectPath deep-linking across Path 2 (Work & Portland Life) and Path 3 (Citizenship & Maine Driving) with 0 axe violations', async () => {
    const { win, doc, mount } = createTestHost();
    const playAudio = vi.fn();
    const onJumpToTab = vi.fn();

    const ctrl = GuidedPaths.mountGuidedPaths(mount, {
      pathsData,
      paeData: realPaeData,
      lang: 'en',
      playAudio,
      onJumpToTab,
    });
    cleanups.push(() => ctrl.destroy());

    // Path 2 Day 1: Roleplay -> CASAS Doc -> DigLit -> NMRC
    expect(ctrl.selectPath('work-portland-life', 0)).toBe(true);
    expect(mount.querySelector('.pae-gp-roleplay-card')).not.toBeNull();
    mount.querySelector('[data-gp-action="next-step"]').click();
    expect(mount.querySelector('.pae-gp-casas-card')).not.toBeNull();
    await expectZeroAxeViolations(win, doc.documentElement);

    mount.querySelector('[data-gp-action="next-step"]').click();
    expect(mount.querySelector('.pae-gp-diglit-card')).not.toBeNull();
    expect(mount.querySelector('.pae-gp-sandbox-card')).not.toBeNull();

    mount.querySelector('[data-gp-action="next-step"]').click();
    expect(mount.querySelector('.pae-gp-nmrc-card')).not.toBeNull();

    // Path 3 Day 1: Civics -> USCIS Read/Write -> N-400 -> Maine Road Signs
    expect(ctrl.selectPath('citizenship-driving', 0)).toBe(true);
    expect(mount.querySelectorAll('.pae-gp-civics-card').length).toBeGreaterThanOrEqual(8);

    mount.querySelector('[data-gp-action="next-step"]').click();
    expect(mount.querySelector('.pae-gp-uscis-read-card')).not.toBeNull();
    expect(mount.querySelector('.pae-gp-uscis-write-card')).not.toBeNull();

    mount.querySelector('[data-gp-action="next-step"]').click();
    expect(mount.querySelector('.pae-gp-n400-card')).not.toBeNull();

    mount.querySelector('[data-gp-action="next-step"]').click();
    expect(mount.querySelector('.pae-gp-roadsign-card')).not.toBeNull();
    mount.querySelector('[data-gp-action="open-activity"]').click();
    expect(onJumpToTab).toHaveBeenCalledWith(
      'tab-career',
      expect.objectContaining({ pathId: 'citizenship-driving' })
    );
    await expectZeroAxeViolations(win, doc.documentElement);
  }, 20000);

  it('switches cleanly to Arabic RTL (dir="rtl"), localizes all 16 PAE languages, plays Arabic MP3 URLs, and wipes all state on Next Student reset()', async () => {
    const { win, doc, mount } = createTestHost();
    const playAudio = vi.fn();

    const ctrl = GuidedPaths.mountGuidedPaths(mount, {
      pathsData,
      paeData: realPaeData,
      lang: 'en',
      playAudio,
    });
    cleanups.push(() => ctrl.destroy());

    // Switch to Arabic -> RTL
    ctrl.setLanguage('ar');
    expect(ctrl.element.getAttribute('dir')).toBe('rtl');
    expect(ctrl.element.getAttribute('lang')).toBe('ar');
    expect(ctrl.getState().dir).toBe('rtl');
    expect(mount.textContent).toContain(pathsData.i18n.ar.strings.sectionTitle);

    // Arabic native gloss button uses pae_prelit_audio/ar/...
    const arNatBtn = mount.querySelector('.pae-gp-sight-card .pae-gp-listen-native');
    expect(arNatBtn).not.toBeNull();
    arNatBtn.click();
    expect(playAudio.mock.calls[0][0]).toMatch(/^\.\/pae_prelit_audio\/ar\/prelit-sight-\d+\.mp3$/);
    expect(playAudio.mock.calls[0][2]).toBe('ar');

    // 0 axe-core violations in Arabic RTL mode
    await expectZeroAxeViolations(win, doc.documentElement);

    // Spot-check all 16 languages render cleanly with correct dir (ar/ps/fa RTL)
    for (const code of pathsData.order) {
      ctrl.setLanguage(code);
      expect(ctrl.element.getAttribute('dir')).toBe(['ar', 'ps', 'fa'].includes(code) ? 'rtl' : 'ltr');
      expect(ctrl.element.getAttribute('lang')).toBe(code);
      expect(mount.textContent).toContain(pathsData.i18n[code].strings.sectionTitle);
    }

    // Complete a lesson, then run Next Student reset() -> wipes in-memory state cleanly
    ctrl.setLanguage('en');
    ctrl.selectPath('work-portland-life', 2);
    mount.querySelector('[data-gp-action="next-step"]').click();
    mount.querySelector('[data-gp-action="next-step"]').click();
    mount.querySelector('[data-gp-action="next-step"]').click();
    mount.querySelector('[data-gp-action="complete-lesson"]').click();
    expect(ctrl.getState().completedLessonIds).toHaveLength(1);

    ctrl.reset();
    const wiped = ctrl.getState();
    expect(wiped.activePathId).toBe('newcomer-starter');
    expect(wiped.activeLessonIndex).toBe(0);
    expect(wiped.activeStepIndex).toBe(0);
    expect(wiped.completedLessonIds).toEqual([]);
    expect(wiped.completedTvmUnitIds).toEqual([]);
    expect(mount.querySelectorAll('[data-lesson-state="completed"]')).toHaveLength(0);
    expect(mount.querySelector('.pae-gp-day-btn').getAttribute('data-lesson-state')).toBe('current');
  }, 20000);
});

describe('PAE Guided Personal Progress Slip (Zero-Script 1-Page Printable HTML)', () => {
  it('generates zero-script, strictly 1-page printable HTML across all 16 languages including Arabic, Pashto, and Dari/Farsi RTL with completed lessons, an optional Learning Lab visit, and 0 axe violations', async () => {
    const sampleState = {
      activePathId: 'newcomer-starter',
      completedLessonIds: ['ns-day-01', 'ns-day-02'],
      completedTvmUnitIds: ['tvm-prelit-phonics', 'tvm-esol-workforce'],
    };

    expect(pathsData.order).toHaveLength(16);
    for (const code of pathsData.order) {
      const html = GuidedPaths.buildGuidedProgressSlipHtml(sampleState, pathsData, code, realPaeData);
      const expectedDir = ['ar', 'ps', 'fa'].includes(code) ? 'rtl' : 'ltr';

      expect(html).toContain('<html lang="' + code + '" dir="' + expectedDir + '">');
      expect(html).toContain("script-src 'none'");
      expect(html).toContain("connect-src 'none'");
      expect(/<script\b/i.test(html)).toBe(false);
      expect(/\sstyle="/i.test(html)).toBe(false);
      expect(/https?:\/\//i.test(html)).toBe(false);
      expect(html).toContain('14 Locust St');
      const fragment = JSDOM.fragment(html);
      const body = fragment.textContent;
      expect(body).toContain(pathsData.i18n[code].strings.practiceOnly);
      expect(body).toContain(pathsData.i18n[code].strings.intakeSignOff);
      expect(body).toContain('2 / 12');
      expect(Array.from(fragment.querySelectorAll('tbody tr'), row => row.cells[1].textContent)).toEqual(
        pathsData.paths[0].lessons.slice(0, 2).map(lesson => lesson.title.replace(/^Day \d+: /, ''))
      );
      expect(body).not.toMatch(/tvm-|TVM|proxy hours|signature|MaineSTARS|WIOA/i);
      expect(html).toContain('@page{size:letter portrait;margin:10mm}');
    }

    // Full axe-core WCAG 2.1 AA audit on English LTR and Arabic RTL printable slips
    for (const lang of ['en', 'ar']) {
      const html = GuidedPaths.buildGuidedProgressSlipHtml(sampleState, pathsData, lang, realPaeData);
      const dom = new JSDOM(html, { url: 'http://localhost/progress-slip.html' });
      activeDoms.push(dom);
      await expectZeroAxeViolations(dom.window, dom.window.document.documentElement);
    }
  }, 20000);
});
