import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { JSDOM } from 'jsdom';

const ROOT = path.resolve(__dirname, '..');

async function waitForUi(predicate, timeoutMs = 1500) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    if (predicate()) return;
    await new Promise((r) => setTimeout(r, 20));
  }
}

function loadTypingToolInVm(extraWindow = {}) {
  const code = fs.readFileSync(path.join(ROOT, 'stem_lab', 'stem_tool_typingpractice.js'), 'utf8');
  const localMap = new Map();
  const sessionMap = new Map();
  const makeStorage = (map) => ({
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
  });
  const localStorage = makeStorage(localMap);
  const sessionStorage = makeStorage(sessionMap);
  const replacedUrls = [];
  const win = Object.assign({
    localStorage,
    sessionStorage,
    location: { pathname: '/packets-typing.html', search: '', hash: '' },
    history: { replaceState: (_s, _t, u) => replacedUrls.push(u) },
    addEventListener: () => {},
    removeEventListener: () => {},
    URL,
    URLSearchParams,
    console,
  }, extraWindow);
  const sandbox = {
    window: win,
    self: win,
    globalThis: win,
    document: {
      head: { appendChild: () => {} },
      body: { children: [] },
      getElementById: () => null,
      createElement: () => ({ id: '', textContent: '', style: {}, setAttribute: () => {} }),
    },
    localStorage,
    sessionStorage,
    URL,
    URLSearchParams,
    console,
    setTimeout,
    clearTimeout,
  };
  vm.runInNewContext(code, sandbox, { filename: 'stem_tool_typingpractice.js' });
  return { win, localStorage, sessionStorage, replacedUrls, sync: win.AlloTypingPracticeHubSync };
}

describe('Standalone zero-AI Typing Practice pathway and core improvements', () => {
  it('ships packets-typing.html with strict zero-AI CSP, local React UMD, and IT proof drawer', () => {
    const html = fs.readFileSync(path.join(ROOT, 'packets-typing.html'), 'utf8');
    const dom = new JSDOM(html);
    const doc = dom.window.document;

    const csp = doc.querySelector('meta[http-equiv="Content-Security-Policy"]')?.getAttribute('content') || '';
    expect(csp).toContain("default-src 'none'");
    expect(csp).toContain("script-src 'self'");
    expect(csp).not.toMatch(/generativelanguage|googleapis|firebase|alloflow-cdn|unsafe-eval/);

    const scripts = [...doc.querySelectorAll('script[src]')].map((s) => s.getAttribute('src'));
    expect(scripts).toEqual([
      'packets-page.js',
      'vendor/react.production.min.js',
      'vendor/react-dom.production.min.js',
      'stem_lab/stem_tool_typingpractice.js',
      'packets-typing.js',
    ]);
    for (const rel of scripts) {
      expect(fs.existsSync(path.join(ROOT, rel)), `missing script ${rel}`).toBe(true);
    }
    expect(fs.existsSync(path.join(ROOT, 'packets_qr_crypto.js')), 'missing lazy script packets_qr_crypto.js').toBe(true);
    const typingHostSrc = fs.readFileSync(path.join(ROOT, 'packets-typing.js'), 'utf8');
    expect(typingHostSrc).toContain('function ensureQrCrypto(');
    expect(typingHostSrc).toContain("'packets_qr_crypto.js'");
    expect(html).not.toContain('ai_backend_module.js');
    expect(doc.querySelector('details.proof')?.textContent).toContain('runs without AI');
  });

  it('boots stem_tool_typingpractice.js end-to-end inside packets-typing.html with AI hard-disabled', async () => {
    const html = fs.readFileSync(path.join(ROOT, 'packets-typing.html'), 'utf8');
    const dom = new JSDOM(html, {
      url: 'https://school.example.org/packets-typing.html#student=CedarFox&zen=1&preset=dyslexia&layout=azerty-fr&ruler=1',
      runScripts: 'outside-only',
    });
    const { window } = dom;
    window.matchMedia = () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} });
    const scriptOrder = [
      'packets-page.js',
      'vendor/react.production.min.js',
      'vendor/react-dom.production.min.js',
      'stem_lab/stem_tool_typingpractice.js',
      'packets-typing.js',
    ];
    for (const rel of scriptOrder) {
      window.eval(fs.readFileSync(path.join(ROOT, rel), 'utf8'));
    }
    await waitForUi(() => (window.document.getElementById('typing-app-root')?.textContent || '').includes('Focus view is on'));

    expect(window.ALLOFLOW_MANAGED_AI_POLICY.aiDisabled).toBe(true);
    expect(window.document.getElementById('tp-host-learner-pill').textContent).toContain('CedarFox');
    expect(window.document.getElementById('tp-host-zen-btn').getAttribute('aria-pressed')).toBe('true');

    const rootText = window.document.getElementById('typing-app-root').textContent;
    expect(rootText).toContain('Focus view is on');
    expect(rootText).toContain('Typing Practice');
    expect(rootText).not.toContain('AI-generated passage');

    // Expand from Focus view to full drill library and verify Curated Passages replaces AI card
    const expandBtn = [...window.document.querySelectorAll('button')].find((b) => /Show all drills/i.test(b.textContent));
    expect(expandBtn).toBeTruthy();
    expandBtn.click();
    await waitForUi(() => (window.document.getElementById('typing-app-root')?.textContent || '').includes('Curated Passages'));

    const expandedText = window.document.getElementById('typing-app-root').textContent;
    expect(expandedText).toContain('Curated Passages');
    expect(expandedText).not.toContain('✨ AI');
    // AZERTY layout home-row diagram renders Q (not A) as first home-row key
    const homeSvg = window.document.querySelector('svg[aria-label*="French AZERTY"]');
    expect(homeSvg).toBeTruthy();
    const keyTexts = [...homeSvg.querySelectorAll('text')].map((n) => n.textContent);
    expect(keyTexts).toContain('Q');
    expect(keyTexts).toContain('M');

    // Open Curated Passages and verify AI prompt form is hidden and direct Practice buttons exist
    const curatedBtn = [...window.document.querySelectorAll('button')].find((b) => /Curated Passages/.test(b.textContent));
    expect(curatedBtn).toBeTruthy();
    curatedBtn.click();
    await waitForUi(() => (window.document.getElementById('typing-app-root')?.textContent || '').includes('Everyday Life & Work'));

    const passagesRoot = window.document.getElementById('typing-app-root');
    expect(passagesRoot.querySelector('[data-tp-ai-passage-form]')).toBeNull();
    expect(passagesRoot.textContent).toContain('Everyday Life & Work');
    expect(passagesRoot.textContent).toContain('Español Cotidiano');
    expect(passagesRoot.textContent).toContain('Français Quotidien');
    expect(passagesRoot.textContent).toContain('Deutsch im Alltag');
    const practiceBtns = [...passagesRoot.querySelectorAll('button')].filter((b) => b.textContent === 'Practice');
    expect(practiceBtns.length).toBeGreaterThanOrEqual(50);
  });

  it('persists District Hub sync config across reloads in sessionStorage and clears on reset', () => {
    const first = loadTypingToolInVm();
    first.win.location.hash = '#student=MapleOwl&hub=https%3A%2F%2Fscript.google.com%2Fmacros%2Fs%2Fdemo%2Fexec&syncToken=st_reload_1&classId=cls_5b';
    const cfg = first.sync.bootstrapFromEnvironment();
    expect(cfg).toMatchObject({ studentCode: 'MapleOwl', token: 'st_reload_1', classId: 'cls_5b' });
    expect(first.sessionStorage.getItem('alloflow-typing-sync-session/1')).toContain('st_reload_1');

    // Simulate reload: hash is now scrubbed, sessionStorage retains the active session config
    const second = loadTypingToolInVm({ sessionStorage: first.sessionStorage, localStorage: first.localStorage });
    expect(second.sync.isConfigured()).toBe(true);
    expect(second.sync.bootstrapFromEnvironment()).toMatchObject({ studentCode: 'MapleOwl', token: 'st_reload_1' });

    second.sync.reset();
    expect(second.sync.isConfigured()).toBe(false);
    expect(first.sessionStorage.getItem('alloflow-typing-sync-session/1')).toBeNull();
  });

  it('tracks per-key hesitation latency and identifies slow keys while discounting motor acceptDelayMs', () => {
    const { sync } = loadTypingToolInVm();
    const target = 'asdfghjkl asdfghjkl asdfghjkl asdfghjkl asdfghjkl asdfghjkl';
    const chars = Array.from(target);
    const times = [];
    let t = 0;
    for (let i = 0; i < chars.length; i++) {
      if (i > 0) {
        // Make 'g' and 'h' deliberately slow (900ms), all other keys steady (180ms)
        t += (chars[i] === 'g' || chars[i] === 'h') ? 900 : 180;
      }
      times.push(t);
    }
    const stats = sync.updateKeyStats(null, {
      targetChars: chars,
      typedLength: chars.length,
      mistakes: [],
      keystrokeTimes: times,
      motorAcceptDelayMs: 0,
      now: Date.now(),
    });
    expect(stats.keys.g.ewmaMs).toBeGreaterThanOrEqual(850);
    expect(stats.keys.a.ewmaMs).toBeLessThanOrEqual(220);

    const slow = sync.slowKeys(stats, Date.now(), null, { limit: 3 });
    expect(slow.map((s) => s.key)).toEqual(['g', 'h']);

    // Verify Slow Keys (acceptDelayMs = 300) is subtracted so motor delay is not misread as hesitation
    const motorStats = sync.updateKeyStats(null, {
      targetChars: chars,
      typedLength: chars.length,
      mistakes: [],
      keystrokeTimes: chars.map((_, i) => i * 450),
      motorAcceptDelayMs: 300,
      now: Date.now(),
    });
    expect(motorStats.keys.a.ewmaMs).toBeLessThanOrEqual(180);
  });

  it('routes District Progress Console, Packets Front Porch, without-ai.html, and _redirects to packets-typing.html', () => {
    const consoleJs = fs.readFileSync(path.join(ROOT, 'packets-district-console.js'), 'utf8');
    expect(consoleJs).toContain("var tRel = 'packets-typing.html#student='");
    expect(consoleJs).not.toContain("var tRel = 'app/?tool=typingPractice#student='");

    const packetsHtml = fs.readFileSync(path.join(ROOT, 'packets.html'), 'utf8');
    expect(packetsHtml).toContain('href="packets-typing.html#zen=1"');
    expect(packetsHtml).toContain('href="packets-typing.html"');

    const withoutAi = fs.readFileSync(path.join(ROOT, 'without-ai.html'), 'utf8');
    expect(withoutAi).toContain('href="packets-typing.html"');

    const toolPage = fs.readFileSync(path.join(ROOT, 'tool-typing-practice.html'), 'utf8');
    expect(toolPage).toContain('href="packets-typing.html"');

    const redirects = fs.readFileSync(path.join(ROOT, '_redirects'), 'utf8');
    expect(redirects).toMatch(/^\/typing \/packets-typing\.html 302$/m);
  });

  it('ships local Lexend and Atkinson Hyperlegible fonts and exposes 36 coherent Connected-Prose benchmark forms', () => {
    expect(fs.existsSync(path.join(ROOT, 'vendor', 'fonts', 'Lexend-latin.woff2'))).toBe(true);
    expect(fs.existsSync(path.join(ROOT, 'vendor', 'fonts', 'AtkinsonHyperlegible-latin.woff2'))).toBe(true);
    const css = fs.readFileSync(path.join(ROOT, 'packets-typing.css'), 'utf8');
    expect(css).toContain('font-family: "Lexend"');
    expect(css).toContain('font-family: "Atkinson Hyperlegible"');

    const { sync } = loadTypingToolInVm();
    const bands = ['K', '1', '2-3', '4-5', '6-8', '9-12'];
    for (const band of bands) {
      const seen = new Set();
      let lastId = null;
      for (let i = 0; i < 6; i++) {
        const form = sync.nextProbeForm(band, lastId, 'prose');
        expect(form.formStyle).toBe('prose');
        expect(form.band).toBe(band);
        expect(seen.has(form.id)).toBe(false);
        expect(sync.probeFormById(form.id)?.text).toBe(form.text);
        seen.add(form.id);
        lastId = form.id;
      }
      expect(seen.size).toBe(6);
      // Classic word-list forms remain intact when style is omitted
      const classic = sync.nextProbeForm(band, null);
      expect(classic.formStyle).toBe('word-list');
    }
  });

  it('feeds slow keys into adaptive Focused Practice when error rate is already low', () => {
    const { sync } = loadTypingToolInVm();
    const target = 'asdfghjkl asdfghjkl asdfghjkl asdfghjkl asdfghjkl asdfghjkl';
    const chars = Array.from(target);
    const times = [];
    let t = 0;
    for (let i = 0; i < chars.length; i++) {
      if (i > 0) t += (chars[i] === 'g' || chars[i] === 'h') ? 950 : 170;
      times.push(t);
    }
    const now = Date.now();
    const stats = sync.updateKeyStats(null, {
      targetChars: chars,
      typedLength: chars.length,
      mistakes: [],
      keystrokeTimes: times,
      motorAcceptDelayMs: 0,
      now,
    });
    const plan = sync.buildAdaptivePractice(stats, 'asdfghjkl'.split(''), 7, 'standard', now);
    expect(plan.reason).toBe('slow-keys');
    expect(plan.focusKeys).toEqual(expect.arrayContaining(['g', 'h']));
    expect(plan.text.length).toBeGreaterThan(20);
  });

  it('generates zero-AI student links in Teacher Quick-Link Builder and supports Dictation Mode in standalone boot', async () => {
    const html = fs.readFileSync(path.join(ROOT, 'packets-typing.html'), 'utf8');
    const dom = new JSDOM(html, {
      url: 'https://school.example.org/packets-typing.html#student=RiverJay&dictation=1&probeStyle=prose&font=atkinson',
      runScripts: 'outside-only',
    });
    const { window } = dom;
    window.matchMedia = () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} });
    for (const rel of [
      'packets-page.js',
      'vendor/react.production.min.js',
      'vendor/react-dom.production.min.js',
      'stem_lab/stem_tool_typingpractice.js',
      'packets-typing.js',
    ]) {
      window.eval(fs.readFileSync(path.join(ROOT, rel), 'utf8'));
    }
    await waitForUi(() => !!window.document.querySelector('[data-tp-timed-test-bar="true"]'));

    // Verify Teacher Quick-Link Builder is visible when not in Zen mode and constructs expected hash
    const builder = window.document.getElementById('tp-teacher-link-builder');
    expect(builder.hidden).toBe(false);
    window.document.getElementById('tp-b-student').value = 'PineWren';
    window.document.getElementById('tp-b-preset').value = 'dyslexia';
    window.document.getElementById('tp-b-custom').value = 'photosynthesis sunlight chlorophyll';
    window.document.getElementById('tp-b-dictation').checked = true;
    window.document.getElementById('tp-b-student').dispatchEvent(new window.Event('input'));
    const generatedUrl = window.document.getElementById('tp-b-url').value;
    expect(generatedUrl).toContain('packets-typing.html#');
    expect(generatedUrl).toContain('student=PineWren');
    expect(generatedUrl).toContain('preset=dyslexia');
    expect(generatedUrl).toContain('probeStyle=prose');
    expect(generatedUrl).toContain('dictation=1');
    expect(generatedUrl).toContain('custom=photosynthesis');

    // Verify stored launch overrides applied dictation, prose benchmark style, and Atkinson font
    const saved = JSON.parse(window.localStorage.getItem('alloflow-packets-typing-state/1::riverjay'));
    expect(saved.probeStyle).toBe('prose');
    expect(saved.accommodations.dictationMode).toBe(true);
    expect(saved.accommodations.readableFont).toBe('atkinson');
  });

  it('wires Accessible Typing Practice progress banner into packets-my-progress.html and packets-my-progress.js', () => {
    const html = fs.readFileSync(path.join(ROOT, 'packets-my-progress.html'), 'utf8');
    expect(html).toContain('id="typing-pathway-banner"');
    expect(html).toContain('href="packets-typing.html#zen=1"');
    const js = fs.readFileSync(path.join(ROOT, 'packets-my-progress.js'), 'utf8');
    expect(js).toContain('function readLocalTypingSummary(');
    expect(js).toContain('function renderTypingPathwayBanner(');
  });

  it('renders offline scannable QR code in Teacher Quick-Link Builder, Shortcut Practice Lab, and Vocab-to-Typing bridge', async () => {
    const html = fs.readFileSync(path.join(ROOT, 'packets-typing.html'), 'utf8');
    const dom = new JSDOM(html, {
      url: 'https://school.example.org/packets-typing.html',
      runScripts: 'outside-only',
    });
    const { window } = dom;
    window.matchMedia = () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} });
    for (const rel of [
      'packets-page.js',
      'packets_qr_crypto.js',
      'vendor/react.production.min.js',
      'vendor/react-dom.production.min.js',
      'stem_lab/stem_tool_typingpractice.js',
      'packets-typing.js',
    ]) {
      window.eval(fs.readFileSync(path.join(ROOT, rel), 'utf8'));
    }
    await waitForUi(() => [...window.document.querySelectorAll('button')].some((b) => /Shortcuts/.test(b.textContent)));

    // Toggle scannable QR code in Teacher Quick-Link Builder (generated 100% locally via packets_qr_crypto.js)
    const qrBtn = window.document.getElementById('tp-b-qr-btn');
    expect(qrBtn).toBeTruthy();
    qrBtn.click();
    const qrImg = window.document.querySelector('#tp-b-qr-host img');
    expect(qrImg).toBeTruthy();
    expect(qrImg.src).toMatch(/^data:image\/png;base64,/);

    // Open Shortcuts view and verify the interactive Everyday Shortcut Practice lab responds to Enter
    const shortcutsBtn = [...window.document.querySelectorAll('button')].find((b) => /Shortcuts/.test(b.textContent));
    expect(shortcutsBtn).toBeTruthy();
    shortcutsBtn.click();
    await waitForUi(() => !!window.document.getElementById('tp-shortcut-practice-pad'));

    const pad = window.document.getElementById('tp-shortcut-practice-pad');
    expect(pad).toBeTruthy();
    pad.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    await waitForUi(() => (window.document.getElementById('typing-app-root')?.textContent || '').includes('Everyday Shortcut Practice (1 / 12)'));
    expect(window.document.getElementById('typing-app-root').textContent).toContain('Everyday Shortcut Practice (1 / 12)');

    // Verify 1-click Vocab-to-Typing bridge in packets-vocab.html / packets-vocab.js
    const vocabHtml = fs.readFileSync(path.join(ROOT, 'packets-vocab.html'), 'utf8');
    expect(vocabHtml).toContain('id="open-typing-practice"');
    const vocabJs = fs.readFileSync(path.join(ROOT, 'packets-vocab.js'), 'utf8');
    expect(vocabJs).toContain("var tpLink = $('open-typing-practice');");
    expect(vocabJs).toContain('packets-typing.html#custom=');
  });

  it('generates native French, German, and Spanish curriculum words strictly within allowed keys', () => {
    const { sync } = loadTypingToolInVm();
    expect(sync.drillLanguageFor('azerty-fr')).toBe('fr');
    expect(sync.drillLanguageFor('qwertz-de')).toBe('de');
    expect(sync.drillLanguageFor('qwerty-us')).toBe('en');
    expect(sync.drillLanguageFor('qwerty-us', 'es')).toBe('es');

    const fullFr = 'abcdefghijklmnopqrstuvwxyzéèàçù'.split('');
    const frText = sync.generateLessonText({ allowedKeys: fullFr, focusKeys: ['é', 'ç'], layoutId: 'azerty-fr', seed: 11, length: 'long', punctuation: false });
    expect(frText.length).toBeGreaterThan(60);
    expect(/\b(école|français|garçon|leçon|café|été|maison|soleil|classe|livre)\b/.test(frText)).toBe(true);
    for (const ch of Array.from(frText)) expect(ch === ' ' || fullFr.includes(ch)).toBe(true);

    const fullDe = 'abcdefghijklmnopqrstuvwxyzäöüß'.split('');
    const deText = sync.generateLessonText({ allowedKeys: fullDe, focusKeys: ['ü', 'ß'], layoutId: 'qwertz-de', seed: 12, length: 'long', punctuation: false });
    expect(deText.length).toBeGreaterThan(60);
    expect(/\b(schule|straße|bücher|schüler|groß|weiß|für|tür|haus|klasse)\b/.test(deText)).toBe(true);
    for (const ch of Array.from(deText)) expect(ch === ' ' || fullDe.includes(ch)).toBe(true);

    const fullEs = 'abcdefghijklmnopqrstuvwxyz'.split('');
    const esText = sync.generateLessonText({ allowedKeys: fullEs, focusKeys: ['l', 's'], layoutId: 'qwerty-us', lang: 'es', seed: 13, length: 'long', punctuation: false });
    expect(esText.length).toBeGreaterThan(60);
    const esWords = new Set(sync.wordsFor(Object.fromEntries(fullEs.map((k) => [k, true])), 'es').map((e) => e.w));
    const esTokens = esText.split(' ').filter(Boolean);
    expect(esTokens.length).toBeGreaterThan(8);
    expect(esTokens.every((t) => esWords.has(t))).toBe(true);
    for (const ch of Array.from(esText)) expect(ch === ' ' || fullEs.includes(ch)).toBe(true);
  });

  it('exports Teacher Results JSON and CSV with slowest keys, parses them in packets_results_reader.js, and wires Phonics/Morphology bridges', () => {
    const { sync } = loadTypingToolInVm();
    const payload = sync.buildPacketsResultsPayload({
      studentName: 'CedarFox',
      keyboardLayout: 'azerty-fr',
      drillLanguage: 'auto',
      masteryLevel: 2,
      keyStats: {
        keys: {
          g: { attempts: 12, errors: 0, ewmaErrRate: 0, ewmaMs: 920, latencySamples: 10, lastSeen: Date.now() },
          a: { attempts: 20, errors: 0, ewmaErrRate: 0, ewmaMs: 180, latencySamples: 18, lastSeen: Date.now() },
          s: { attempts: 20, errors: 0, ewmaErrRate: 0, ewmaMs: 190, latencySamples: 16, lastSeen: Date.now() },
          d: { attempts: 20, errors: 0, ewmaErrRate: 0, ewmaMs: 175, latencySamples: 16, lastSeen: Date.now() },
        },
        bigrams: {},
      },
      sessions: [
        { date: '2026-12-28T10:00:00.000Z', drillId: 'home-row', drillName: 'Home Row', wpm: 24, accuracy: 96, durationSec: 60, errors: 2, charCount: 120, metricComparable: true },
        { date: '2026-12-28T10:10:00.000Z', drillId: 'top-row', drillName: 'Top Row', wpm: 29, accuracy: 98, durationSec: 60, errors: 1, charCount: 145, metricComparable: true },
      ],
    });
    expect(payload.kind).toBe('alloflow-typing-practice-result');
    expect(payload.learner).toBe('CedarFox');
    expect(payload.tierLabel).toBe('Bottom Row');
    expect(payload.slowestKeys.map((k) => k.key)).toContain('g');

    // Verify packets_results_reader.js ingests both Typing Practice JSON and CSV (with slowest_keys)
    const readerCode = fs.readFileSync(path.join(ROOT, 'packets_results_reader.js'), 'utf8');
    const readerBox = { window: {}, self: {}, console, Date, Math, Object, Array, String, Number, Boolean, RegExp, JSON, parseInt, parseFloat, isFinite, isNaN, encodeURIComponent, decodeURIComponent };
    readerBox.window = readerBox;
    readerBox.self = readerBox;
    vm.runInNewContext(readerCode, readerBox, { filename: 'packets_results_reader.js' });
    const reader = readerBox.AlloPacketResults;

    const jsonRes = reader.readJson(payload);
    expect(jsonRes.ok).toBe(true);
    expect(jsonRes.sessions).toHaveLength(2);
    expect(jsonRes.sessions[1].learner).toBe('CedarFox');
    expect(jsonRes.sessions[1].typingMetrics.wpm).toBe(29);
    expect(jsonRes.sessions[1].typingMetrics.tierLabel).toBe('Bottom Row');
    expect(jsonRes.sessions[1].typingMetrics.slowestKeys[0].key).toBe('g');

    const csvText = 'date,drill_id,drill_name,wpm,accuracy_pct,duration_sec,errors,chars_typed,student,slowest_keys\n'
      + '2026-12-28T10:15:00Z,home-row,Home Row,31,97,60,1,155,RiverJay,h:880ms|g:760ms\n';
    const csvRes = reader.readCsv(csvText);
    expect(csvRes.ok).toBe(true);
    expect(csvRes.sessions[0].learner).toBe('RiverJay');
    expect(csvRes.sessions[0].typingMetrics.slowestKeys).toEqual([
      { key: 'h', medianMs: 880 },
      { key: 'g', medianMs: 760 },
    ]);

    // Verify packets-results.js renders Typing Practice Rollup & learner summary
    const resultsJs = fs.readFileSync(path.join(ROOT, 'packets-results.js'), 'utf8');
    expect(resultsJs).toContain('function drawGroupTypingSummary(');
    expect(resultsJs).toContain('group-typing-summary');
    expect(resultsJs).toContain('learner-typing-summary');

    // Verify Phonics (packets-make) and Morphology (packets-morphology) 1-click typing bridges
    for (const base of ['packets-make', 'packets-morphology']) {
      expect(fs.readFileSync(path.join(ROOT, base + '.html'), 'utf8')).toContain('id="open-typing-practice"');
      expect(fs.readFileSync(path.join(ROOT, base + '.js'), 'utf8')).toContain("var tpLink = $('open-typing-practice');");
    }
  });

  it('tracks bigram transition latency into slowBigrams/adaptive focus, supports readAhead voice, Turn-in button, and batch class QR sheets', async () => {
    const { sync } = loadTypingToolInVm();
    const text = 'the he an er in the he an er in the he an er in the he an er in the he an er in';
    const chars = Array.from(text);
    const times = [];
    let t = 0;
    for (let i = 0; i < chars.length; i++) {
      if (i > 0) {
        const isTh = chars[i - 1] === 't' && chars[i] === 'h';
        t += isTh ? 860 : 160;
      }
      times.push(t);
    }
    const now = Date.now();
    const stats = sync.updateKeyStats(null, {
      targetChars: chars,
      typedLength: chars.length,
      mistakes: [],
      keystrokeTimes: times,
      motorAcceptDelayMs: 0,
      now,
    });
    const slowBgs = sync.slowBigrams(stats, now, 'theanri'.split(''), { limit: 3 });
    expect(slowBgs.length).toBeGreaterThan(0);
    expect(slowBgs[0].bigram).toBe('th');
    expect(slowBgs[0].ewmaMs).toBeGreaterThanOrEqual(700);
    const adaptive = sync.buildAdaptivePractice(stats, 'theanri'.split(''), 19, 'standard', now);
    expect(adaptive.focusBigrams).toContain('th');

    // Boot standalone page with readAhead=1, drillLang=es, and a prior completed session so Turn-in button activates
    const html = fs.readFileSync(path.join(ROOT, 'packets-typing.html'), 'utf8');
    const dom = new JSDOM(html, {
      url: 'https://school.example.org/packets-typing.html#student=SkyHawk&readAhead=1&drillLang=es',
      runScripts: 'outside-only',
    });
    const { window } = dom;
    window.matchMedia = () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} });
    window.localStorage.setItem('alloflow-packets-typing-state/1::skyhawk', JSON.stringify({
      studentName: 'SkyHawk',
      sessions: [{ date: '2026-12-28T10:00:00Z', drillId: 'home-row', drillName: 'Home Row', wpm: 28, accuracy: 97, durationSec: 60, errors: 1, charCount: 140 }],
    }));
    for (const rel of [
      'packets-page.js',
      'packets_qr_crypto.js',
      'vendor/react.production.min.js',
      'vendor/react-dom.production.min.js',
      'stem_lab/stem_tool_typingpractice.js',
      'packets-typing.js',
    ]) {
      window.eval(fs.readFileSync(path.join(ROOT, rel), 'utf8'));
    }
    await waitForUi(() => !!window.document.querySelector('[data-tp-timed-test-bar="true"]'));

    const saved = JSON.parse(window.localStorage.getItem('alloflow-packets-typing-state/1::skyhawk'));
    expect(saved.accommodations.readAheadSpeech).toBe(true);
    expect(saved.drillLanguage).toBe('es');
    const turninBtn = window.document.getElementById('tp-host-turnin-btn');
    expect(turninBtn.hidden).toBe(false);
    expect(turninBtn.textContent).toBe('Turn in (1)');

    // Batch class QR launch sheet deduplicates numbered rosters and generates scannable PNG QR cards per student
    const roster = window.document.getElementById('tp-b-roster');
    const printClassBtn = window.document.getElementById('tp-b-print-class');
    expect(printClassBtn.disabled).toBe(true);
    roster.value = '1. BlueFox\n2. CedarJay\n3. MapleOwl\nBlueFox';
    roster.dispatchEvent(new window.Event('input'));
    expect(printClassBtn.disabled).toBe(false);
    const parsedCodes = window.AlloPacketsTypingHost.parseBatchRoster(roster.value);
    expect(parsedCodes).toEqual(['BlueFox', 'CedarJay', 'MapleOwl']);
    const sheetHtml = window.AlloPacketsTypingHost.buildBatchClassQrSheetHtml(parsedCodes, { preset: 'dyslexia', layout: 'azerty-fr' });
    expect(sheetHtml).toContain('Class Launch Cards (3)');
    expect((sheetHtml.match(/data:image\/png;base64,/g) || []).length).toBe(3);
    expect(sheetHtml).toContain('student=BlueFox');
    expect(sheetHtml).toContain('student=CedarJay');
    expect(sheetHtml).toContain('student=MapleOwl');
  });

  it('delivers K-12 district parity: 1/3/5-min Timed Typing Tests, 2-hand SVG finger guide, curriculum progress bar, star rating, and printable Achievement Certificate', async () => {
    const { sync } = loadTypingToolInVm();
    // 1. Star rating (accuracy-first, always >= 1 star)
    expect(sync.starRating({ accuracy: 98, wpm: 25 }, { masteryWpm: 20 }).stars).toBe(5);
    expect(sync.starRating({ accuracy: 95, wpm: 12 }, { masteryWpm: 20 }).stars).toBe(4);
    expect(sync.starRating({ accuracy: 60, wpm: 8 }, { masteryWpm: 20 }).stars).toBe(1);

    // 2. Timed test connected-prose generators (1 / 3 / 5 min)
    const t1 = sync.buildTimedTestText('4-5', 60, 1);
    const t3 = sync.buildTimedTestText('6-8', 180, 2);
    const t5 = sync.buildTimedTestText('9-12', 300, 3);
    expect(t1.length).toBeGreaterThanOrEqual(600);
    expect(t3.length).toBeGreaterThanOrEqual(1450);
    expect(t5.length).toBeGreaterThanOrEqual(2350);

    // 3. Printable Achievement Certificate (escaped & self-contained)
    const certHtml = sync.buildCertificateHtml({
      studentName: 'BlueFox <script>',
      masteryLevel: 4,
      lessonsDone: { 'lesson-fj': { accuracy: 98 }, 'lesson-dk': { accuracy: 96 } },
      sessions: [
        { date: '2026-12-28T10:00:00Z', wpm: 34, accuracy: 97, metricComparable: true },
        { date: '2026-12-28T10:05:00Z', wpm: 38, accuracy: 96, metricComparable: true },
      ],
    });
    expect(certHtml).toContain('Certificate of Keyboarding Achievement');
    expect(certHtml).toContain('BlueFox &lt;script&gt;');
    expect(certHtml).toContain('38 WPM');
    expect(certHtml).toContain('97%');
    expect(certHtml).toContain('2 / 24');

    // 4. Live UI verification inside standalone packets-typing.html
    const html = fs.readFileSync(path.join(ROOT, 'packets-typing.html'), 'utf8');
    const dom = new JSDOM(html, {
      url: 'https://school.example.org/packets-typing.html#student=PineWren',
      runScripts: 'outside-only',
    });
    const { window } = dom;
    window.matchMedia = () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} });
    for (const rel of [
      'packets-page.js',
      'packets_qr_crypto.js',
      'vendor/react.production.min.js',
      'vendor/react-dom.production.min.js',
      'stem_lab/stem_tool_typingpractice.js',
      'packets-typing.js',
    ]) {
      window.eval(fs.readFileSync(path.join(ROOT, rel), 'utf8'));
    }
    await waitForUi(() => !!window.document.querySelector('[data-tp-timed-test-bar="true"]'));

    const timedBar = window.document.querySelector('[data-tp-timed-test-bar="true"]');
    expect(timedBar.textContent).toContain('1-Minute Test');
    expect(timedBar.textContent).toContain('3-Minute Test');
    expect(timedBar.textContent).toContain('5-Minute Test');

    // Open Lesson Path and verify Curriculum progress bar
    const lessonsBtn = [...window.document.querySelectorAll('button')].find((b) => /Lesson Path/i.test(b.textContent));
    expect(lessonsBtn).toBeTruthy();
    lessonsBtn.click();
    await waitForUi(() => !!window.document.querySelector('[data-tp-curriculum-progress="true"]'));
    expect(window.document.querySelector('[data-tp-curriculum-progress="true"]').textContent).toContain('Curriculum progress:');

    // Return to Menu, start 1-Minute Timed Test, enter drill, verify countdown HUD + 2-hand SVG finger guide
    const backBtn = [...window.document.querySelectorAll('button')].find((b) => /← Menu/i.test(b.textContent) || /Back to menu/i.test(b.getAttribute('aria-label') || ''));
    expect(backBtn).toBeTruthy();
    backBtn.click();
    await waitForUi(() => !!window.document.querySelector('[data-tp-timed-test-bar="true"]'));
    const oneMinBtn = [...window.document.querySelectorAll('button')].find((b) => /1-Minute Test/.test(b.textContent));
    expect(oneMinBtn).toBeTruthy();
    oneMinBtn.click();
    await waitForUi(() => (window.document.getElementById('typing-app-root')?.textContent || '').includes('Timed Typing Test'));
    const beginBtn = [...window.document.querySelectorAll('button')].find((b) => /Begin|Start|Ready|Type/i.test(b.textContent) && !/← Menu|Focus view|Device voice|Switch student|1-Minute|Copy|Show|Print/i.test(b.textContent));
    expect(beginBtn).toBeTruthy();
    beginBtn.click();
    await waitForUi(() => !!window.document.querySelector('[data-tp-timed-countdown="true"]'));
    expect(window.document.querySelector('[data-tp-timed-countdown="true"]').textContent).toContain('left');
    expect(window.document.querySelector('[data-tp-hand-guide="true"]')).toBeTruthy();
  });

  it('ships global Packets nav, offline SW shell, F&J home-row check, 10-Key Numpad, Code Syntax, Key Mix-Ups, Family Note, and Turn-in QR', async () => {
    // 1. Global nav + dedicated offline service worker file completeness
    const pageJs = fs.readFileSync(path.join(ROOT, 'packets-page.js'), 'utf8');
    expect(pageJs).toContain("['packets-typing.html', 'Accessible Typing Practice']");
    const swSrc = fs.readFileSync(path.join(ROOT, 'packets-typing-sw.js'), 'utf8');
    const swPaths = [...swSrc.matchAll(/'([a-zA-Z0-9_./-]+\.(?:html|css|js|svg|woff2))'/g)].map((m) => m[1]);
    expect(swPaths.length).toBeGreaterThanOrEqual(12);
    for (const rel of swPaths) {
      expect(fs.existsSync(path.join(ROOT, rel)), `SW cached file missing: ${rel}`).toBe(true);
    }

    // 2. Key Mix-Ups (substitution pairs) + Family Progress Note
    const { sync } = loadTypingToolInVm();
    const mixups = sync.substitutionPairs([
      { mistakeEvents: [{ expected: 's', actual: 'd' }, { expected: 's', actual: 'd' }, { expected: 's', actual: 'd' }, { expected: 'e', actual: 'i' }, { expected: 'e', actual: 'i' }] },
    ], 5);
    expect(mixups[0]).toEqual({ expected: 's', actual: 'd', count: 3 });
    expect(mixups[1]).toEqual({ expected: 'e', actual: 'i', count: 2 });
    const famHtml = sync.buildFamilyProgressNoteHtml({
      studentName: 'RiverJay <img src=x>',
      masteryLevel: 2,
      lessonsDone: { 'lesson-fj': { accuracy: 96 } },
      sessions: [{ date: '2026-12-28T10:00:00Z', wpm: 26, accuracy: 95, metricComparable: true }],
    });
    expect(famHtml).toContain('Keyboarding Progress Note for Families');
    expect(famHtml).toContain('RiverJay &lt;img src=x&gt;');
    expect(famHtml).toContain('26 words per minute');

    // 3. Live UI verification: Turn-in QR, interactive F & J check, 10-Key Numpad visual keypad, Career & Tech filter
    const html = fs.readFileSync(path.join(ROOT, 'packets-typing.html'), 'utf8');
    const dom = new JSDOM(html, {
      url: 'https://school.example.org/packets-typing.html#student=BirchOwl',
      runScripts: 'outside-only',
    });
    const { window } = dom;
    window.matchMedia = () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} });
    window.localStorage.setItem('alloflow-packets-typing-state/1::birchowl', JSON.stringify({
      studentName: 'BirchOwl',
      sessions: [{ date: '2026-12-28T10:00:00Z', drillId: 'home-row', drillName: 'Home Row', wpm: 30, accuracy: 97, durationSec: 60, errors: 1, charCount: 150 }],
    }));
    for (const rel of [
      'packets-page.js',
      'packets_qr_crypto.js',
      'vendor/react.production.min.js',
      'vendor/react-dom.production.min.js',
      'stem_lab/stem_tool_typingpractice.js',
      'packets-typing.js',
    ]) {
      window.eval(fs.readFileSync(path.join(ROOT, rel), 'utf8'));
    }
    await waitForUi(() => !!window.document.querySelector('[data-tp-timed-test-bar="true"]'));

    // Turn-in QR opens inline with a local PNG QR code
    const qrTurninBtn = window.document.getElementById('tp-host-turnin-qr-btn');
    expect(qrTurninBtn.hidden).toBe(false);
    qrTurninBtn.click();
    expect(window.document.getElementById('tp-turnin-qr-panel').hidden).toBe(false);
    const qrImg = window.document.querySelector('#tp-turnin-qr-host img');
    expect(qrImg).toBeTruthy();
    expect(qrImg.src).toMatch(/^data:image\/png;base64,/);
    expect(window.document.getElementById('tp-turnin-qr-summary').textContent).toContain('BirchOwl');

    // Interactive F & J check on Lesson 1 intro
    const lessonsBtn = [...window.document.querySelectorAll('button')].find((b) => /Lesson Path|Lessons/i.test(b.textContent));
    expect(lessonsBtn).toBeTruthy();
    lessonsBtn.click();
    await waitForUi(() => [...window.document.querySelectorAll('button')].some((b) => /Start lesson|Practice again/i.test(b.textContent)));
    const firstLessonBtn = [...window.document.querySelectorAll('button')].find((b) => /Start lesson|Practice again/i.test(b.textContent));
    firstLessonBtn.click();
    await waitForUi(() => !!window.document.querySelector('[data-tp-home-check="true"]'));
    window.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'f', bubbles: true }));
    window.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'j', bubbles: true }));
    await waitForUi(() => (window.document.querySelector('[data-tp-home-check="true"]')?.textContent || '').includes('Hands on home row!'));
    expect(window.document.querySelector('[data-tp-home-check="true"]').textContent).toContain('Hands on home row!');

    // Return to menu, filter to Career & Tech, verify Code & Syntax Fluency and launch 10-Key Number Pad
    const backBtn = [...window.document.querySelectorAll('button')].find((b) => /← Menu/i.test(b.textContent));
    backBtn.click();
    await waitForUi(() => !!window.document.querySelector('[data-drill-filter="cte"]'));
    window.document.querySelector('[data-drill-filter="cte"]').click();
    await waitForUi(() => (window.document.getElementById('tp-drill-results')?.textContent || '').includes('Code & Syntax Fluency'));
    expect(window.document.getElementById('tp-drill-results').textContent).toContain('10-Key Number Pad');
    const numpadBtn = [...window.document.querySelectorAll('#tp-drill-results button')].find((b) => /10-Key Number Pad/.test(b.textContent));
    expect(numpadBtn).toBeTruthy();
    numpadBtn.click();
    await waitForUi(() => (window.document.getElementById('typing-app-root')?.textContent || '').includes('4-5-6 home row'));
    const beginBtn = [...window.document.querySelectorAll('button')].find((b) => /Begin|Start|Ready|Type/i.test(b.textContent) && !/← Menu|Focus view|Device voice|Switch student|Turn in|Save offline|Copy|Show|Print/i.test(b.textContent));
    expect(beginBtn).toBeTruthy();
    beginBtn.click();
    await waitForUi(() => !!window.document.querySelector('[data-tp-numpad-keyboard="true"]'));
    expect(window.document.querySelector('[data-tp-numpad-keyboard="true"]').textContent).toContain('10-Key Number Pad');
  });

  it('closes Turn-In QR end-to-end, builds fluency replay heat-strip, supports Eyes-Free preset, multi-line Enter typing, and single-file offline HTML take-home packets', async () => {
    // 1. Fluency replay heat-strip (smooth vs pause vs missed)
    const { sync } = loadTypingToolInVm();
    const strip = sync.buildReplayStrip('ask a dog', 9, [0, 150, 300, 450, 600, 750, 1600, 1750, 1900], [{ index: 1, expected: 's', actual: 'd' }], 0);
    expect(strip.counts.missed).toBe(1);
    expect(strip.counts.slow).toBeGreaterThanOrEqual(1);
    expect(strip.items[1]).toMatchObject({ ch: 's', status: 'missed', actual: 'd' });
    expect(strip.items[6]).toMatchObject({ ch: 'd', status: 'slow' });

    // 2. End-to-end Turn-In QR (tp-qr/1) decoding in packets_results_reader.js & packets-qr.js
    const readerCode = fs.readFileSync(path.join(ROOT, 'packets_results_reader.js'), 'utf8');
    const readerBox = { window: {}, self: {}, console, Date, Math, Object, Array, String, Number, Boolean, RegExp, JSON, parseInt, parseFloat, isFinite, isNaN, encodeURIComponent, decodeURIComponent };
    readerBox.window = readerBox;
    readerBox.self = readerBox;
    vm.runInNewContext(readerCode, readerBox, { filename: 'packets_results_reader.js' });
    const qrDecoded = readerBox.AlloPacketResults.readJson({
      k: 'tp-qr/1', s: 'EchoJay', n: 4, w: 32, b: 36, a: 97, t: 'Top Row', sk: ['g:890', 'h:780'],
    });
    expect(qrDecoded.ok).toBe(true);
    expect(qrDecoded.sessions[0].learner).toBe('EchoJay');
    expect(qrDecoded.sessions[0].typingMetrics.wpm).toBe(32);
    expect(qrDecoded.sessions[0].typingMetrics.bestWpm).toBe(36);
    expect(qrDecoded.sessions[0].typingMetrics.slowestKeys[0]).toEqual({ key: 'g', medianMs: 890 });
    expect(fs.readFileSync(path.join(ROOT, 'packets-qr.js'), 'utf8')).toContain('function parseTypingTurnInQr(');

    // 3. Standalone boot with #preset=screen-reader, collapsed 3D disclosure, multi-line Enter drill, and single-file take-home HTML
    const html = fs.readFileSync(path.join(ROOT, 'packets-typing.html'), 'utf8');
    const dom = new JSDOM(html, {
      url: 'https://school.example.org/packets-typing.html#student=EchoJay&preset=screen-reader',
      runScripts: 'outside-only',
    });
    const { window } = dom;
    window.matchMedia = () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} });
    for (const rel of [
      'packets-page.js',
      'packets_qr_crypto.js',
      'vendor/react.production.min.js',
      'vendor/react-dom.production.min.js',
      'stem_lab/stem_tool_typingpractice.js',
      'packets-typing.js',
    ]) {
      window.eval(fs.readFileSync(path.join(ROOT, rel), 'utf8'));
    }
    await waitForUi(() => !!window.document.querySelector('[data-tp-timed-test-bar="true"]'));

    const saved = JSON.parse(window.localStorage.getItem('alloflow-packets-typing-state/1::echojay'));
    expect(saved.accommodations.eyesFreeSpeech).toBe(true);
    expect(saved.accommodations.readAheadSpeech).toBe(false);
    expect(saved.accommodations.highContrast).toBe(true);
    expect(saved.accommodations.showKeyboard).toBe(false);
    // 2D/3D studio disclosure is collapsed by default for above-the-fold clarity
    const studioFold = window.document.querySelector('details.tp-studio-disclosure');
    expect(studioFold).toBeTruthy();
    expect(studioFold.open).toBe(false);

    // Verify Multi-Line Email drill appears under Career & Tech and renders ↵ line breaks
    window.document.querySelector('[data-drill-filter="cte"]').click();
    await waitForUi(() => (window.document.getElementById('tp-drill-results')?.textContent || '').includes('Email & Multi-Line Paragraphs'));
    const emailBtn = [...window.document.querySelectorAll('#tp-drill-results button')].find((b) => /Email & Multi-Line Paragraphs/.test(b.textContent));
    expect(emailBtn).toBeTruthy();
    emailBtn.click();
    await waitForUi(() => (window.document.getElementById('typing-app-root')?.textContent || '').includes('Enter (↵) line breaks'));
    const beginBtn = [...window.document.querySelectorAll('button')].find((b) => /Begin|Start|Ready|Type/i.test(b.textContent) && !/← Menu|Focus view|Device voice|Switch student|Turn in|Save offline|Copy|Show|Print|Download/i.test(b.textContent));
    beginBtn.click();
    await waitForUi(() => (window.document.getElementById('typing-app-root')?.textContent || '').includes('↵'));
    expect(window.document.getElementById('typing-app-root').textContent).toContain('↵');

    // 4. Generate self-contained single-file offline HTML take-home packet & execute it inside JSDOM
    const takeHomeHtml = window.AlloPacketsTypingHost.buildStandaloneTakeHomeTypingHtml({
      student: 'PineWren',
      preset: 'dyslexia',
      text: 'Hi,\nOk',
    });
    expect(takeHomeHtml).toContain("default-src 'none'");
    expect(takeHomeHtml).toContain('alloflow-typing-practice-result');
    expect(takeHomeHtml).not.toMatch(/<script[^>]+src=/i);

    const thDom = new JSDOM(takeHomeHtml, { runScripts: 'dangerously' });
    const thPrompt = thDom.window.document.getElementById('prompt');
    for (const k of ['H', 'i', ',', 'Enter', 'O', 'k']) {
      thPrompt.dispatchEvent(new thDom.window.KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }));
    }
    expect(thDom.window.document.getElementById('done').hidden).toBe(false);
    expect(thDom.window.document.getElementById('save-btn').hidden).toBe(false);
  });

  it('delivers weekly active minutes goals, K-2 Picture Words, Keybr-style A-Z mastery board, Copy-Typing split-screen, and Chromebook shortcut expansion', async () => {
    const { sync } = loadTypingToolInVm();
    const now = Date.now();
    const minStats = sync.activeMinutesSummary([
      { date: new Date(now - 60000).toISOString(), durationSec: 360 },
      { date: new Date(now - 2 * 86400000).toISOString(), durationSec: 540 },
    ], now);
    expect(minStats.todayMin).toBe(6);
    expect(minStats.weekMin).toBe(15);

    const az = sync.perKeyMastery({
      keys: {
        a: { attempts: 20, errors: 0, ewmaErrRate: 0.02, ewmaMs: 240, latencySamples: 18, lastSeen: now },
        q: { attempts: 15, errors: 4, ewmaErrRate: 0.25, ewmaMs: 700, latencySamples: 12, lastSeen: now },
      },
      bigrams: {},
    });
    expect(az).toHaveLength(26);
    expect(az.find((x) => x.key === 'a')).toMatchObject({ confidence: 'mastered', wpm: 50 });
    expect(az.find((x) => x.key === 'q')).toMatchObject({ confidence: 'needs-focus' });
    expect(az.find((x) => x.key === 'z')).toMatchObject({ confidence: 'unseen', wpm: null });

    // Standalone boot with #weeklyMin=20&copyTyping=1
    const html = fs.readFileSync(path.join(ROOT, 'packets-typing.html'), 'utf8');
    const dom = new JSDOM(html, {
      url: 'https://school.example.org/packets-typing.html#student=LarkFin&weeklyMin=20&copyTyping=1',
      runScripts: 'outside-only',
    });
    const { window } = dom;
    window.matchMedia = () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} });
    window.localStorage.setItem('alloflow-packets-typing-state/1::larkfin', JSON.stringify({
      studentName: 'LarkFin',
      sessions: [{ date: new Date().toISOString(), drillId: 'home-row', drillName: 'Home Row', wpm: 30, accuracy: 96, durationSec: 420, errors: 2, charCount: 200 }],
    }));
    for (const rel of [
      'packets-page.js',
      'packets_qr_crypto.js',
      'vendor/react.production.min.js',
      'vendor/react-dom.production.min.js',
      'stem_lab/stem_tool_typingpractice.js',
      'packets-typing.js',
    ]) {
      window.eval(fs.readFileSync(path.join(ROOT, rel), 'utf8'));
    }
    await waitForUi(() => !!window.document.querySelector('[data-tp-weekly-minutes="true"]'));
    expect(window.document.querySelector('[data-tp-weekly-minutes="true"]').textContent).toContain('7 / 20 min');

    // Open Progress & verify A-Z Key Mastery Board
    const progBtn = [...window.document.querySelectorAll('button')].find((b) => /Progress & IEP/i.test(b.textContent));
    progBtn.click();
    await waitForUi(() => !!window.document.querySelector('[data-tp-az-mastery="true"]'));
    expect(window.document.querySelector('[data-tp-az-mastery="true"]').querySelectorAll('button').length).toBe(26);

    // Return to Menu, verify Picture Words (K-2) drill card renders picture card
    const backBtn = [...window.document.querySelectorAll('button')].find((b) => /← Menu/i.test(b.textContent));
    backBtn.click();
    await waitForUi(() => !!window.document.querySelector('[data-drill-filter="foundations"]'));
    const pwBtn = [...window.document.querySelectorAll('#tp-drill-results button')].find((b) => /Picture Words \(K–2\)/.test(b.textContent));
    expect(pwBtn).toBeTruthy();
    pwBtn.click();
    await waitForUi(() => (window.document.getElementById('typing-app-root')?.textContent || '').includes('Early-learner picture cards'));
    const beginBtn = [...window.document.querySelectorAll('button')].find((b) => /Begin|Start|Ready|Type/i.test(b.textContent) && !/← Menu|Focus view|Device voice|Switch student|Turn in|Save offline|Copy|Show|Print|Download/i.test(b.textContent));
    beginBtn.click();
    await waitForUi(() => !!window.document.querySelector('[data-tp-picture-card="true"]'));
    expect(window.document.querySelector('[data-tp-picture-card="true"]').textContent).toContain('Hear "');

    // Also verify Copy-Typing split-screen mode renders reference card on a normal drill
    const dom2 = new JSDOM(html, {
      url: 'https://school.example.org/packets-typing.html#student=WrenOak&copyTyping=1',
      runScripts: 'outside-only',
    });
    dom2.window.matchMedia = () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} });
    for (const rel of [
      'packets-page.js',
      'packets_qr_crypto.js',
      'vendor/react.production.min.js',
      'vendor/react-dom.production.min.js',
      'stem_lab/stem_tool_typingpractice.js',
      'packets-typing.js',
    ]) {
      dom2.window.eval(fs.readFileSync(path.join(ROOT, rel), 'utf8'));
    }
    await waitForUi(() => !!dom2.window.document.querySelector('[data-tp-timed-test-bar="true"]'));
    const oneMinBtn = [...dom2.window.document.querySelectorAll('button')].find((b) => /1-Minute Test/.test(b.textContent));
    oneMinBtn.click();
    await waitForUi(() => (dom2.window.document.getElementById('typing-app-root')?.textContent || '').includes('Timed Typing Test'));
    const begin2 = [...dom2.window.document.querySelectorAll('button')].find((b) => /Begin|Start|Ready|Type/i.test(b.textContent) && !/← Menu|Focus view|Device voice|Switch student|Turn in|Save offline|Copy|Show|Print|Download|1-Minute/i.test(b.textContent));
    begin2.click();
    await waitForUi(() => !!dom2.window.document.querySelector('[data-tp-copy-typing="true"]'));
    expect(dom2.window.document.querySelector('[data-tp-copy-typing="true"]').textContent).toContain('Reference text');
  });

  it('ships VPAT 2.5 WCAG 2.1 AA procurement brief, SETT IEP/504 AT Trial Report, State Test Writing (OSAS/SBAC) track, and zero-storage CSV roster import', async () => {
    // 1. VPAT 2.5 + District IT Brief page & cross-links
    const vpatHtml = fs.readFileSync(path.join(ROOT, 'packets-typing-vpat.html'), 'utf8');
    expect(vpatHtml).toContain("default-src 'none'");
    expect(vpatHtml).toContain("connect-src 'none'");
    expect(vpatHtml).toContain('VPAT 2.5');
    expect(vpatHtml).toContain('WCAG 2.1 Level A');
    expect(vpatHtml).toContain('WCAG 2.1 Level AA');
    expect(vpatHtml).toContain('6-Week K–5 &amp; 6–12 Scope &amp; Sequence');
    expect(vpatHtml).not.toContain('\\$');
    expect(fs.readFileSync(path.join(ROOT, 'packets-typing.html'), 'utf8')).toContain('packets-typing-vpat.html');
    expect(fs.readFileSync(path.join(ROOT, 'without-ai.html'), 'utf8')).toContain('packets-typing-vpat.html');

    // 2. SETT-framework IEP / 504 Assistive Technology Trial Report
    const { sync } = loadTypingToolInVm();
    const atHtml = sync.buildAtTrialReportHtml({
      studentName: 'CedarHawk <script>alert(1)</script>',
      motivationStatement: 'Typing my essays clearly on state tests',
      keyboardLayout: 'qwerty-us',
      accommodations: { dyslexiaFont: true, readingRuler: true, acceptDelayMs: 60 },
      sessions: [
        { date: '2026-12-20T10:00:00Z', drillId: 'benchmark', wpm: 16, accuracy: 88, durationSec: 180, metricComparable: true, accommodations: { dyslexiaFont: false, readingRuler: false } },
        { date: '2026-12-21T10:00:00Z', drillId: 'benchmark', wpm: 17, accuracy: 89, durationSec: 180, metricComparable: true, accommodations: { dyslexiaFont: false, readingRuler: false } },
        { date: '2026-12-25T10:00:00Z', drillId: 'benchmark', wpm: 25, accuracy: 96, durationSec: 240, metricComparable: true, accommodations: { dyslexiaFont: true, readingRuler: true }, reflection: 'calm', mistakeEvents: [{ expected: 'r', actual: 't' }, { expected: 'r', actual: 't' }] },
        { date: '2026-12-26T10:00:00Z', drillId: 'benchmark', wpm: 27, accuracy: 97, durationSec: 240, metricComparable: true, accommodations: { dyslexiaFont: true, readingRuler: true } },
      ],
      keyStats: {
        keys: {
          a: { attempts: 10, errors: 0, ewmaErrRate: 0.02, ewmaMs: 220, latencySamples: 8 },
          s: { attempts: 10, errors: 0, ewmaErrRate: 0.02, ewmaMs: 240, latencySamples: 8 },
          r: { attempts: 10, errors: 3, ewmaErrRate: 0.28, ewmaMs: 680, latencySamples: 8 },
        },
        bigrams: {},
      },
    });
    expect(atHtml).toContain('IEP / 504 Assistive Technology (AT) Trial Summary');
    expect(atHtml).toContain('SETT Tools');
    expect(atHtml).toContain('Slow keys / motor accept-delay (60 ms)');
    expect(atHtml).toContain('CedarHawk &lt;script&gt;alert(1)&lt;/script&gt;');
    expect(atHtml).toContain('Draft IEP / 504 Accommodation Language');
    expect(atHtml).toContain('Typing my essays clearly on state tests');
    expect(atHtml).toContain('Pressed T for R (2x)');

    // 3. State Test Writing (OSAS / SBAC) track + Zero-storage CSV/TXT roster import
    const html = fs.readFileSync(path.join(ROOT, 'packets-typing.html'), 'utf8');
    const dom = new JSDOM(html, {
      url: 'https://school.example.org/packets-typing.html#student=CedarHawk',
      runScripts: 'outside-only',
    });
    const { window } = dom;
    window.matchMedia = () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} });
    for (const rel of [
      'packets-page.js',
      'packets_qr_crypto.js',
      'vendor/react.production.min.js',
      'vendor/react-dom.production.min.js',
      'stem_lab/stem_tool_typingpractice.js',
      'packets-typing.js',
    ]) {
      window.eval(fs.readFileSync(path.join(ROOT, rel), 'utf8'));
    }
    await waitForUi(() => !!window.document.querySelector('[data-drill-filter="cte"]'));

    // CSV/TXT roster parsing (strips BOM, skips header, deduplicates first column)
    const rosterArea = window.document.getElementById('tp-b-roster');
    const printClassBtn = window.document.getElementById('tp-b-print-class');
    rosterArea.value = '\ufeffstudent_code,grade\nBlueFox,4\nCedarJay,4\nBlueFox,4\nMapleOwl,5';
    rosterArea.dispatchEvent(new window.Event('input', { bubbles: true }));
    expect(printClassBtn.disabled).toBe(false);
    expect(window.document.getElementById('tp-b-roster-count').textContent).toContain('3 unique code names');

    // State Test Writing (OSAS / SBAC) under Career & Tech renders multi-line CER paragraphs
    window.document.querySelector('[data-drill-filter="cte"]').click();
    await waitForUi(() => (window.document.getElementById('tp-drill-results')?.textContent || '').includes('State Test Writing (OSAS / SBAC)'));
    const stateBtn = [...window.document.querySelectorAll('#tp-drill-results button')].find((b) => /State Test Writing/.test(b.textContent));
    expect(stateBtn).toBeTruthy();
    stateBtn.click();
    await waitForUi(() => (window.document.getElementById('typing-app-root')?.textContent || '').includes('Claim-Evidence-Reasoning'));
    const beginBtn = [...window.document.querySelectorAll('button')].find((b) => /Begin|Start|Ready|Type/i.test(b.textContent) && !/← Menu|Focus view|Device voice|Switch student|Turn in|Save offline|Copy|Show|Print|Download|Import/i.test(b.textContent));
    beginBtn.click();
    await waitForUi(() => (window.document.getElementById('typing-app-root')?.textContent || '').includes('↵'));
    expect(window.document.getElementById('typing-app-root').textContent).toContain('↵');
  });

  it('ships layout-aware printable Desk Mats, OT Ergonomic Rubric in AT Trial Reports, Row-Column Switch Scanning, and Offline SW v2', async () => {
    const { sync } = loadTypingToolInVm();

    // 1. Printable layout-aware Desk Mat (QWERTY + Left-hand Dvorak)
    const matQwerty = sync.buildDeskMatHtml({ layout: 'qwerty-us', studentName: 'Robin <script>x</script>' });
    expect(matQwerty).toContain('Keyboarding Desk Mat');
    expect(matQwerty).toContain('US QWERTY');
    expect(matQwerty).toContain('Robin &lt;script&gt;x&lt;/script&gt;');
    expect(matQwerty).toContain('Left Pinky');
    expect(matQwerty).toContain('F &amp; J');
    const matLeft = sync.buildDeskMatHtml({ layout: 'dvorak-left' });
    expect(matLeft).toContain('Dvorak, left hand');
    expect(matLeft).toContain('Left Index');

    // 2. OT Ergonomic Rubric + Switch Scanning inside SETT AT Trial Report
    const atHtml = sync.buildAtTrialReportHtml({
      studentName: 'SageWren',
      accommodations: { switchScanning: true, scanSpeedMs: 1200 },
      clinicianObservations: {
        posture: 'Uses adapted seating / slant board',
        handUse: 'Single-switch / alternative access',
        gazeShift: 'Eyes primarily on screen',
        stamina: 'Benefits from micro-break every 5 min',
        notes: 'Responds reliably to 1.2s row-column auto-scan.',
      },
      sessions: [],
    });
    expect(atHtml).toContain('Row-column switch scanning (1200 ms)');
    expect(atHtml).toContain('OT / Clinician Ergonomic Observations');
    expect(atHtml).toContain('Uses adapted seating / slant board');
    expect(atHtml).toContain('Responds reliably to 1.2s row-column auto-scan.');

    // 3. Offline SW caches all files and every file exists on disk
    const swSrc = fs.readFileSync(path.join(ROOT, 'packets-typing-sw.js'), 'utf8');
    expect(swSrc).toContain('alloflow-packets-typing-shell-v4');
    const swPaths = [...swSrc.matchAll(/'([a-zA-Z0-9_./-]+\.(?:html|css|js|svg|woff2))'/g)].map((m) => m[1]);
    expect(swPaths.length).toBeGreaterThanOrEqual(18);
    for (const rel of swPaths) {
      expect(fs.existsSync(path.join(ROOT, rel)), `Missing SW v2 file: ${rel}`).toBe(true);
    }

    // 4. Standalone boot with #switchScan=1 mounts Row-Column Switch Scanner & accepts Space selection
    const html = fs.readFileSync(path.join(ROOT, 'packets-typing.html'), 'utf8');
    const dom = new JSDOM(html, {
      url: 'https://school.example.org/packets-typing.html#student=SageWren&switchScan=1',
      runScripts: 'outside-only',
    });
    const { window } = dom;
    window.matchMedia = () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} });
    for (const rel of [
      'packets-page.js',
      'packets_qr_crypto.js',
      'vendor/react.production.min.js',
      'vendor/react-dom.production.min.js',
      'stem_lab/stem_tool_typingpractice.js',
      'packets-typing.js',
    ]) {
      window.eval(fs.readFileSync(path.join(ROOT, rel), 'utf8'));
    }
    await waitForUi(() => !!window.document.querySelector('[data-tp-timed-test-bar="true"]'));
    expect(window.document.getElementById('tp-b-print-deskmat')).toBeTruthy();

    const startLessonBtn = [...window.document.querySelectorAll('button')].find((b) => /Start Next Lesson|Continue|Start Lesson|Home Row/i.test(b.textContent));
    startLessonBtn.click();
    await waitForUi(() => [...window.document.querySelectorAll('button')].some((b) => /Begin|Start|Ready|Type/i.test(b.textContent) && !/← Menu|Focus view|Device voice|Switch student|Turn in|Save offline|Copy|Show|Print|Download|Import/i.test(b.textContent)));
    const beginBtn = [...window.document.querySelectorAll('button')].find((b) => /Begin|Start|Ready|Type/i.test(b.textContent) && !/← Menu|Focus view|Device voice|Switch student|Turn in|Save offline|Copy|Show|Print|Download|Import/i.test(b.textContent));
    beginBtn.click();
    await waitForUi(() => !!window.document.querySelector('[data-tp-switch-scan="true"]'));
    expect(window.document.querySelector('[data-tp-switch-scan="true"]').textContent).toContain('Step 1: Scanning Rows');

    // Space locks Row -> transitions to Step 2: Scanning Keys
    window.dispatchEvent(new window.KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true }));
    await waitForUi(() => (window.document.querySelector('[data-tp-switch-scan="true"]')?.textContent || '').includes('Step 2: Scanning Keys'));
    expect(window.document.querySelector('[data-tp-switch-scan="true"]').textContent).toContain('Step 2: Scanning Keys');
  });

  it('ships Wave H typing parity: 8-Finger Mastery & Hand Balance, K-12 Proficiency Rubric, Animated Replay Player, Calm Ghost Pacer, and Error-Handling Mode', () => {
    const { sync } = loadTypingToolInVm();

    // 1. 8-Finger Mastery & Left/Right Hand Balance
    const fm = sync.fingerMastery({
      a: { attempts: 10, errors: 4, ewmaMs: 520 },
      q: { attempts: 8, errors: 3, ewmaMs: 540 },
      f: { attempts: 20, errors: 0, ewmaMs: 180 },
      j: { attempts: 20, errors: 0, ewmaMs: 170 },
      k: { attempts: 15, errors: 0, ewmaMs: 190 },
      l: { attempts: 15, errors: 1, ewmaMs: 210 },
    }, 'qwerty-us');
    expect(fm.fingers.length).toBe(8);
    expect(fm.weakestFinger.code).toBe('LP');
    expect(fm.weakestFinger.label).toBe('Left Pinky');
    expect(fm.weakestFinger.accuracyPct).toBe(61);
    expect(fm.leftHand.accuracyPct).toBeLessThan(fm.rightHand.accuracyPct);
    expect(fm.balanceNote).toMatch(/Left hand needs extra support/i);

    // 2. K-12 Grade-Band Proficiency Rubric
    expect(sync.gradeProficiency(32, 95, '4-5').tier).toBe('Exceeding');
    expect(sync.gradeProficiency(26, 93, '4-5').tier).toBe('Proficient');
    expect(sync.gradeProficiency(19, 89, '4-5').tier).toBe('Approaching');
    expect(sync.gradeProficiency(10, 80, '4-5').tier).toBe('Developing');
    expect(sync.gradeProficiency(45, 96, '9-12').tier).toBe('Proficient');

    // 3. Embedded in Achievement Certificate, SETT AT Trial Report, and Teacher Results JSON
    const sampleState = {
      studentName: 'RiverJay',
      probeBand: '4-5',
      keyboardLayout: 'qwerty-us',
      keyStats: {
        a: { attempts: 10, errors: 4, ewmaMs: 520 },
        j: { attempts: 20, errors: 0, ewmaMs: 170 },
      },
      sessions: [
        { date: '2026-12-28T10:00:00Z', drillId: 'benchmark', wpm: 28, accuracy: 94, durationSec: 180, metricComparable: true },
      ],
    };
    const certHtml = sync.buildCertificateHtml(sampleState);
    expect(certHtml).toContain('Grade 4-5 Benchmark');
    expect(certHtml).toContain('Proficient');
    const atHtml = sync.buildAtTrialReportHtml(sampleState);
    expect(atHtml).toContain('Hand balance &amp; weakest finger');
    expect(atHtml).toContain('Left Pinky');
    expect(atHtml).toContain('Grade-band proficiency rubric');
    const payload = sync.buildPacketsResultsPayload(sampleState);
    expect(payload.gradeProficiency.tier).toBe('Proficient');
    expect(payload.fingerMastery.weakestFinger.code).toBe('LP');

    // 4. Animated Replay Player, Calm Ghost Pacer, and Error-Handling Mode controls
    const tpSrc = fs.readFileSync(path.join(ROOT, 'stem_lab/stem_tool_typingpractice.js'), 'utf8');
    expect(tpSrc).toContain('▶ Watch replay');
    expect(tpSrc).toContain('Calm Ghost Pacer caret');
    expect(tpSrc).toContain('data-tp-finger-mastery');
    expect(fs.readFileSync(path.join(ROOT, 'packets-typing.html'), 'utf8')).toContain('id="tp-b-errormode"');
    expect(fs.readFileSync(path.join(ROOT, 'packets-typing.html'), 'utf8')).toContain('id="tp-b-ghost"');
    const hostJs = fs.readFileSync(path.join(ROOT, 'packets-typing.js'), 'utf8');
    expect(hostJs).toContain("params.get('errorMode')");
    expect(hostJs).toContain("params.get('ghost')");
  });
});
