// @vitest-environment jsdom
// Wave 2 Blind/Screen-Reader Accessibility: Universal srQuiet Auto-Audio/Chime Arbitration
// & Pure-DOM Text/Table Visual Model Disclosures across Restored Secondary Math Tools.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(__dirname, '..');
const read = (rel) => readFileSync(path.join(ROOT, rel), 'utf8');
const sha = (rel) => createHash('sha256').update(readFileSync(path.join(ROOT, rel))).digest('hex');

const opened = [];
afterEach(() => {
  while (opened.length) {
    try { opened.pop().close(); } catch (_) {}
  }
  vi.restoreAllMocks();
});

function bootPage(htmlFile, extraScripts = [], opts = {}) {
  const dom = new JSDOM(read(htmlFile), {
    url: 'https://packets.local.test/' + htmlFile,
    runScripts: 'outside-only',
    pretendToBeVisual: true,
  });
  const w = dom.window;
  const d = w.document;
  opened.push(w);

  const spoken = [];
  let cancelCount = 0;
  let audioCtxCount = 0;
  const playedAudio = [];

  w.speechSynthesis = {
    speaking: false,
    pending: false,
    getVoices: () => [{ name: 'Local US', lang: 'en-US', localService: true, default: true }],
    speak(u) {
      this.speaking = true;
      spoken.push(u && u.text ? u.text : String(u));
    },
    cancel() {
      cancelCount += 1;
      this.speaking = false;
    },
    addEventListener() {},
    removeEventListener() {},
  };
  w.SpeechSynthesisUtterance = class {
    constructor(text) {
      this.text = text;
      this.lang = '';
      this.rate = 1;
      this.onend = null;
      this.onerror = null;
    }
  };
  w.AudioContext = class {
    constructor() {
      audioCtxCount += 1;
      this.currentTime = 0;
      this.state = 'running';
      this.destination = {};
    }
    createOscillator() {
      return { type: 'sine', frequency: { value: 0, setValueAtTime() {} }, connect() {}, start() {}, stop() {} };
    }
    createGain() {
      return { gain: { value: 0, setValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect() {} };
    }
    close() {}
  };
  w.Audio = class {
    constructor(src) {
      this.src = src || '';
      this.paused = true;
      this.currentTime = 0;
      this.duration = 0.5;
    }
    play() {
      this.paused = false;
      playedAudio.push(this.src);
      return Promise.resolve();
    }
    pause() {
      this.paused = true;
    }
  };
  if (opts.srQuiet) {
    d.documentElement.dataset.udlSrQuiet = '1';
    w.AlloPacketUdl = {
      isScreenReaderQuiet: () => d.documentElement.dataset.udlSrQuiet === '1',
      getPlaybackRate: () => 1,
      getLang: () => 'en',
      getPrefs: () => ({ srQuiet: d.documentElement.dataset.udlSrQuiet === '1' }),
    };
  }
  for (const s of extraScripts) {
    w.eval(read(s));
  }
  if (d.readyState === 'loading') {
    d.dispatchEvent(new w.Event('DOMContentLoaded'));
  }
  return {
    w,
    d,
    spoken,
    playedAudio,
    getCancelCount: () => cancelCount,
    getAudioCtxCount: () => audioCtxCount,
  };
}

describe('Wave 2 Blind/Screen-Reader Accessibility — srQuiet & Secondary Math Disclosures', () => {
  it('1. packets_math_render.js preserves custom multi-column headers/rows in createVisualModelDisclosure alongside existing prose & MathML APIs', () => {
    const mr = require(path.join(ROOT, 'packets_math_render.js'));
    expect(typeof mr.areEquivalent).toBe('function');
    expect(typeof mr.createMathMLElement).toBe('function');
    expect(typeof mr.createVisualModelDisclosure).toBe('function');

    const dom = new JSDOM('<!doctype html><html><body></body></html>');
    opened.push(dom.window);
    const details = mr.createVisualModelDisclosure(dom.window.document, {
      kind: 'geometry-area_rect',
      caption: 'Rectangle area measurements',
      summary: 'Rectangle with length 6 and width 4.',
      headers: ['Attribute', 'Value', 'Unit'],
      rows: [
        ['Length', '6', 'cm'],
        ['Width', '4', 'cm'],
      ],
    });
    expect(details.tagName).toBe('DETAILS');
    expect(details.className).toBe('math-model-table-disclosure');
    expect(details.querySelector('summary').textContent).toBe('Show visual model as text and table');
    expect([...details.querySelectorAll('thead th[scope="col"]')].map((n) => n.textContent)).toEqual(['Attribute', 'Value', 'Unit']);
    expect([...details.querySelectorAll('tbody tr')].map((tr) => [...tr.children].map((c) => c.textContent))).toEqual([
      ['Length', '6', 'cm'],
      ['Width', '4', 'cm'],
    ]);
  });

  it('2. packets_lesson_block.js playSoftChime and packets-projector.js playCalmChime honor srQuiet', () => {
    const lb = require(path.join(ROOT, 'packets_lesson_block.js'));
    let created = 0;
    const fakeWin = {
      document: { documentElement: { dataset: { udlSrQuiet: '1' } } },
      AlloPacketUdl: { isScreenReaderQuiet: () => true },
      AudioContext: class {
        constructor() { created += 1; this.currentTime = 0; this.destination = {}; }
        createOscillator() { return { type: 'sine', frequency: { setValueAtTime() {} }, connect() {}, start() {}, stop() {} }; }
        createGain() { return { gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect() {} }; }
        close() {}
      },
    };
    expect(lb.playSoftChime(fakeWin)).toBe(false);
    expect(created).toBe(0);

    fakeWin.document.documentElement.dataset.udlSrQuiet = '';
    fakeWin.AlloPacketUdl.isScreenReaderQuiet = () => false;
    expect(lb.playSoftChime(fakeWin)).toBe(true);
    expect(created).toBe(1);

    const proj = bootPage('packets-projector.html', ['packets-projector.js'], { srQuiet: true });
    expect(proj.w.AlloPacketsProjector.playCalmChime()).toBe(false);
    expect(proj.getAudioCtxCount()).toBe(0);
    proj.d.documentElement.dataset.udlSrQuiet = '';
    expect(proj.w.AlloPacketsProjector.playCalmChime()).toBe(true);
    expect(proj.getAudioCtxCount()).toBe(1);
  });

  it('3. packets-sound-check.js suppresses automatic prompt speech in srQuiet, cancels on udl-change, and preserves explicit Replay clicks', () => {
    const t = bootPage('packets-sound-check.html', ['packet_sound_check_builder.js', 'packets-sound-check.js'], { srQuiet: true });
    const stuRadio = t.d.querySelector('input[name="sc-mode"][value="student"]');
    if (stuRadio) { stuRadio.checked = true; stuRadio.dispatchEvent(new t.w.Event('change', { bubbles: true })); }
    t.d.getElementById('sc-adj').value = 'Alpine';
    t.d.getElementById('sc-animal').value = 'Otter';
    t.d.getElementById('sc-begin').click();

    // Auto-play on item render must be suppressed while srQuiet is active
    expect(t.spoken).toHaveLength(0);
    expect(t.playedAudio).toHaveLength(0);

    // Explicit Replay click MUST still speak/play on demand
    const replay = t.d.getElementById('sc-speak');
    expect(replay).not.toBeNull();
    replay.click();
    expect(t.spoken.length + t.playedAudio.length).toBeGreaterThan(0);

    // Activating srQuiet via alloflow:udl-change immediately cancels active speech
    const beforeCancel = t.getCancelCount();
    t.w.dispatchEvent(new t.w.CustomEvent('alloflow:udl-change', { detail: { srQuiet: true } }));
    expect(t.getCancelCount()).toBeGreaterThan(beforeCancel);
  });

  it('4. packets-qr.js, packets-cat.js, packets-typing.js, and packets-stem-host.js guard ambient audio/beeps with srQuiet', () => {
    const qrSrc = read('packets-qr.js');
    expect(qrSrc).toMatch(/function playScanChime[\s\S]{0,200}if \(isSrQuiet\(\)\) return;/);

    const catSrc = read('packets-cat.js');
    expect(catSrc).toContain('if (!isSrQuiet()) playWord(warmupObj.item.audio);');
    expect(catSrc).toContain('if (!isSrQuiet()) playWord(cur.item.audio);');
    expect(catSrc).toContain("window.addEventListener('alloflow:udl-change', onUdlSrQuiet);");

    const typSrc = read('packets-typing.js');
    expect(typSrc).toContain('if (isSrQuiet() && !(opts && opts.userInitiated))');
    expect(typSrc).toContain("window.addEventListener('alloflow:udl-change', onUdlSrQuiet);");

    const stemSrc = read('packets-stem-host.js');
    expect(stemSrc).toMatch(/function playHostBeep[\s\S]{0,120}if \(isSrQuiet\(\)\) return;/);
    expect(stemSrc).toContain("window.addEventListener('alloflow:udl-change', onStemHostSrQuiet);");
  });

  it('5. packets_geom_teach_studio.js & packets_data_teach_studio.js mount text/table disclosures beside SVGs without leaking unrevealed answers', () => {
    // Geometry studio
    const gm = bootPage('packets-geom-teach.html', [
      'packets_studio_helpers.js',
      'packets_teach_studio_core.js',
      'packets_teach_studio_shell.js',
      'packets_math_render.js',
      'packets_math_instruction.js',
      'packets_geom_teach_studio.js',
    ]);
    gm.d.getElementById('gm-start').click();
    // Advance from inspect -> model -> check (unrevealed)
    gm.d.getElementById('gm-next-phase').click();
    gm.d.getElementById('gm-next-phase').click();
    const gmDisc = gm.d.querySelector('#gm-visual details.math-model-table-disclosure');
    expect(gmDisc).not.toBeNull();
    expect(gmDisc.querySelector('summary').textContent).toBe('Show visual model as text and table');
    expect(gmDisc.querySelector('table caption')).not.toBeNull();
    expect(gmDisc.textContent).toContain('Hidden until Reveal');
    gmDisc.open = true;
    gm.d.getElementById('gm-reveal').click();
    const gmDiscAfter = gm.d.querySelector('#gm-visual details.math-model-table-disclosure');
    expect(gmDiscAfter.open).toBe(true);
    expect(gmDiscAfter.textContent).not.toContain('Hidden until Reveal');

    // Data & statistics studio
    const dt = bootPage('packets-data-teach.html', [
      'packets_studio_helpers.js',
      'packets_teach_studio_core.js',
      'packets_teach_studio_shell.js',
      'packets_math_render.js',
      'packets_math_instruction.js',
      'packets_data_teach_studio.js',
    ]);
    dt.d.getElementById('dt-start').click();
    dt.d.getElementById('dt-next-phase').click();
    dt.d.getElementById('dt-next-phase').click();
    const dtDisc = dt.d.querySelector('#dt-visual details.math-model-table-disclosure');
    expect(dtDisc).not.toBeNull();
    expect(dtDisc.querySelector('summary').textContent).toBe('Show visual model as text and table');
    expect(dtDisc.querySelector('table caption')).not.toBeNull();
    expect(dtDisc.textContent).toContain('Hidden until Reveal');
    dtDisc.open = true;
    dt.d.getElementById('dt-reveal').click();
    const dtDiscAfter = dt.d.querySelector('#dt-visual details.math-model-table-disclosure');
    expect(dtDiscAfter.open).toBe(true);
    expect(dtDiscAfter.textContent).not.toContain('Hidden until Reveal');
  });

  it('6. packets-math-placement.js & packets-math-secondary.js mount pure-DOM visual disclosures beside live SVG visuals without leaking answers', () => {
    // Placement check live stimulus
    const mp = bootPage('packets-math-placement.html', [
      'packets_math_render.js',
      'packet_math_placement_builder.js',
      'packets-math-placement.js',
    ]);
    // Start fixed form (which starts on ms_rat_1 with an SVG number line)
    const fixedRadio = mp.d.querySelector('input[name="mp-mode"][value="fixed"]');
    if (fixedRadio) { fixedRadio.checked = true; fixedRadio.dispatchEvent(new mp.w.Event('change', { bubbles: true })); }
    mp.d.getElementById('mp-start-live').click();
    const mpSvg = mp.d.querySelector('#mp-run-visual svg');
    expect(mpSvg).not.toBeNull();
    expect(mpSvg.getAttribute('role')).toBe('img');
    expect(mpSvg.getAttribute('focusable')).toBe('false');
    expect(String(mpSvg.getAttribute('aria-label') || '').length).toBeGreaterThan(10);
    const mpDisc = mp.d.querySelector('#mp-run-visual details.math-model-table-disclosure');
    expect(mpDisc).not.toBeNull();
    expect(mpDisc.querySelector('summary').textContent).toBe('Show visual model as text and table');
    expect(mpDisc.querySelector('table caption')).not.toBeNull();
    expect(mpDisc.textContent).toContain('Not shown in visual stimulus');

    // Secondary math SVG builders & live classroom board
    const secB = require(path.join(ROOT, 'packet_math_secondary_builder.js'));
    const hsSvg = secB.buildHsVisualSvg({ kind: 'trig_triangle', opp: '6', adj: '8', hyp: '10', caption: 'Right triangle trig ratio' });
    expect(hsSvg).toContain('role="img"');
    expect(hsSvg).toContain('focusable="false"');
    expect(hsSvg).toContain('aria-label="Right triangle trig ratio"');
    const ms = bootPage('packets-math-secondary.html', [
      'packets_studio_helpers.js',
      'packets_math_render.js',
      'packet_math_secondary_builder.js',
      'packets-math-secondary.js',
    ]);
    ms.d.getElementById('ms-present-board').click();
    const msSvg = ms.d.querySelector('#ms-board-visual svg');
    expect(msSvg).not.toBeNull();
    expect(msSvg.getAttribute('role')).toBe('img');
    expect(msSvg.getAttribute('focusable')).toBe('false');
    expect(msSvg.getAttribute('aria-label')).toContain('Number line');
    const msDisc = ms.d.querySelector('#ms-board-visual details.math-model-table-disclosure');
    expect(msDisc).not.toBeNull();
    expect(msDisc.querySelector('summary').textContent).toBe('Show visual model as text and table');
    expect(msDisc.querySelector('table caption')).not.toBeNull();
  });

  it('7. packets_station_bilingual.js takeHomeBilingual works cleanly when controlsOnly omits opts.el, and STEM/PAE contrast rules are wired', () => {
    const sb = require(path.join(ROOT, 'packets_station_bilingual.js'));
    const bundle = sb.bilingualBundle(['es']);
    const dom = new JSDOM('<!doctype html><html><body><button id="b-start" type="button">Start check</button></body></html>');
    opened.push(dom.window);
    const sync = sb.takeHomeBilingual({ doc: dom.window.document, controlsOnly: true, data: bundle });
    expect(typeof sync).toBe('function');
    expect(() => sync(true)).not.toThrow();
    const sub = dom.window.document.querySelector('#b-start .bi-ctrl-sub');
    expect(sub).not.toBeNull();
    expect(sub.getAttribute('lang')).toBe('es');
    expect(sub.textContent.trim().length).toBeGreaterThan(0);

    expect(read('packets-stem-utils.css')).toContain('.bg-white\\/15');
    expect(read('packets-stem-host.css')).toContain('.stem-standalone-stage #stem-standalone-root');
    expect(read('packets-stem-host.css')).toContain('[data-udl-hc="1"] #stem-standalone-root[data-tool-id="magnetism"]');
    expect(read('packets-stem-host.js')).toContain("'data-udl-hc'");
    expect(read('pae-library.html')).toContain('.pae-gp-path-card.is-selected .pae-gp-path-summary');
  });

  it('8. all 19 Wave 2 browser deliverables have zero HTML sinks (JS) and 100% SHA-256 parity with desktop/web-app/public/', () => {
    const jsDeliverables = [
      'packets_math_render.js',
      'packets_station_bilingual.js',
      'packets-qr.js',
      'packets_lesson_block.js',
      'packets-projector.js',
      'packets-sound-check.js',
      'packets-cat.js',
      'packets-typing.js',
      'packets-stem-host.js',
      'packets-math-secondary.js',
      'packet_math_secondary_builder.js',
      'packets-math-placement.js',
      'packet_math_placement_builder.js',
      'packets_geom_teach_studio.js',
      'packets_data_teach_studio.js',
    ];
    const assetDeliverables = [
      'packets-stem-host.css',
      'packets-stem-utils.css',
      'pae-study.html',
      'pae-library.html',
    ];
    for (const f of jsDeliverables) {
      expect(sha(f), `mirror mismatch: ${f}`).toBe(sha(path.join('desktop', 'web-app', 'public', f)));
      const nonCommentLines = read(f).split(/\r?\n/).filter((l) => !/^\s*\/\//.test(l)).join('\n');
      expect(nonCommentLines, `unsafe HTML sink in ${f}`).not.toMatch(/\.(?:innerHTML|outerHTML)\s*=|\binsertAdjacentHTML\s*\(/);
    }
    for (const f of assetDeliverables) {
      expect(sha(f), `mirror mismatch: ${f}`).toBe(sha(path.join('desktop', 'web-app', 'public', f)));
    }
  });

  it('9. Wave 3A: all 5 remaining visual math teaching studios (coord, ratio, place value, time, word problem) mount pure-DOM text/table disclosures without answer leakage', () => {
    const studios = [
      {
        name: 'coord',
        html: 'packets-coord-teach.html',
        scripts: ['packets_studio_helpers.js', 'packets_teach_studio_core.js', 'packets_teach_studio_shell.js', 'packets_math_render.js', 'packets_math_instruction.js', 'packets_coord_teach_studio.js'],
        start: 'cp-start', next: 'cp-next-phase', reveal: 'cp-reveal', host: 'cp-visual', clicksToVisual: 2, extraClicksToReveal: 0,
      },
      {
        name: 'ratio',
        html: 'packets-ratio-teach.html',
        scripts: ['packets_studio_helpers.js', 'packets_teach_studio_core.js', 'packets_teach_studio_shell.js', 'packets_math_render.js', 'packets_math_instruction.js', 'packets_ratio_teach_studio.js'],
        start: 'rt-start', next: 'rt-next-phase', reveal: 'rt-reveal', host: 'rt-visual', clicksToVisual: 2, extraClicksToReveal: 0,
      },
      {
        name: 'place-value',
        html: 'packets-place-value-teach.html',
        scripts: ['packets_studio_helpers.js', 'packets_teach_studio_core.js', 'packets_math_instruction.js', 'packets_place_value_teach_studio.js'],
        start: 'pv-start', next: 'pv-next-phase', reveal: 'pv-reveal', host: 'pv-visual', clicksToVisual: 1, extraClicksToReveal: 1,
      },
      {
        name: 'time',
        html: 'packets-time-teach.html',
        scripts: ['packets_studio_helpers.js', 'packets_teach_studio_core.js', 'packets_math_instruction.js', 'packets_time_teach_studio.js'],
        start: 'tm-start', next: 'tm-next-phase', reveal: 'tm-reveal', host: 'tm-visual', clicksToVisual: 2, extraClicksToReveal: 0,
      },
      {
        name: 'word-problem',
        html: 'packets-word-problem-teach.html',
        scripts: ['packets_studio_helpers.js', 'packets_teach_studio_core.js', 'packets_math_instruction.js', 'packets_word_problem_teach_studio.js'],
        start: 'wp-start', next: 'wp-next-phase', reveal: 'wp-reveal', host: 'wp-diagram', clicksToVisual: 1, extraClicksToReveal: 1,
      },
    ];

    for (const st of studios) {
      const page = bootPage(st.html, st.scripts);
      page.d.getElementById(st.start).click();
      for (let i = 0; i < st.clicksToVisual; i += 1) {
        page.d.getElementById(st.next).click();
      }
      const host = page.d.getElementById(st.host);
      expect(host, `${st.name} visual host`).not.toBeNull();
      const disc = host.querySelector('details.math-model-table-disclosure');
      expect(disc, `${st.name} disclosure before reveal`).not.toBeNull();
      expect(disc.querySelector('summary').textContent).toBe('Show visual model as text and table');
      expect(disc.querySelector('table caption'), `${st.name} table caption`).not.toBeNull();
      expect(disc.querySelectorAll('thead th[scope="col"]').length, `${st.name} column headers`).toBeGreaterThanOrEqual(2);
      expect(disc.textContent, `${st.name} must hide answer before reveal`).toContain('Hidden until Reveal');

      if (st.extraClicksToReveal === 0) disc.open = true;
      for (let i = 0; i < st.extraClicksToReveal; i += 1) {
        page.d.getElementById(st.next).click();
      }
      page.d.getElementById(st.reveal).click();
      const discAfter = host.querySelector('details.math-model-table-disclosure');
      expect(discAfter, `${st.name} disclosure after reveal`).not.toBeNull();
      if (st.extraClicksToReveal === 0) {
        expect(discAfter.open, `${st.name} preserves open disclosure state`).toBe(true);
      }
      expect(discAfter.textContent, `${st.name} populates answer after reveal`).not.toContain('Hidden until Reveal');
    }
  });

  it('10. Wave 3A/3B: District Console file input, Studio SVG group roles, Ratio dark contrast, Projector motion guard, and STEM 10-lab fixes are wired and mirrored', () => {
    // District Console hidden backing file input & accessible trigger
    const dcHtml = read('packets-district-console.html');
    expect(dcHtml).toMatch(/id="dc-import-files-btn"[^>]*aria-describedby="dc-file-help"/);
    expect(dcHtml).toMatch(/id="dc-drop-files"[^>]*hidden[^>]*aria-hidden="true"[^>]*tabindex="-1"/);

    // Interactive SVG containers use role="group" (never nested-interactive inside role="img")
    for (const f of ['packets_geom_teach_studio.js', 'packets_coord_teach_studio.js', 'packets_ratio_teach_studio.js']) {
      expect(read(f), `${f} SVG container role`).toContain("role: 'group'");
    }

    // Ratio dark-mode contrast & Projector reduced-motion guard
    expect(read('packets-ratio-teach.css')).toContain('color: var(--on-accent, var(--accent-ink, #fff));');
    expect(read('packets-projector.css')).toMatch(/@media\s*\(prefers-reduced-motion:\s*no-preference\)[\s\S]*\.proj-bar-fill\s*\{\s*transition:\s*width\s+0\.4s\s+linear;\s*\}/);

    // STEM 10-lab fixes: Optics defaults + roving tablist + reduced-motion, Stats <section>, continuous headings, Dark tokens
    const opticsJs = read('packets_runtime/stem_lab/stem_tool_optics.js');
    expect(opticsJs).toContain('Object.assign({}, OPTICS_DEFAULTS, _rawOp)');
    expect(opticsJs).toContain('ctx.isDark || ctx.theme === \'dark\' || !!ctx.standalone');
    expect(opticsJs).toContain('tabIndex: (sel || (!hasSelected && idx === 0)) ? 0 : -1');
    expect(opticsJs).toContain('.op-anim, [data-op-focusable], .opticslab-tool-shell * { animation: none !important; transition: none !important; }');

    const statsJs = read('packets_runtime/stem_lab/stem_tool_statslab.js');
    expect(statsJs).toContain("h('section', { className: 'rounded-xl border border-cyan-500/20 bg-black/20 p-4', 'aria-label': __alloSLT('stem.statslab.a11y_statistics_evidence_route'");
    expect(statsJs).not.toContain("h('aside', { className: 'rounded-xl border border-cyan-500/20 bg-black/20 p-4', 'aria-label': __alloSLT('stem.statslab.a11y_statistics_evidence_route'");

    for (const html of ['packets-calculus.html', 'packets-physics.html', 'packets-chemistry.html', 'packets-dna.html']) {
      expect(read(html), `${html} continuous h2 heading`).toContain('<h2 class="sr-only">Interactive lab workspace</h2>');
    }
    expect(read('packets-stem-host.css')).toContain('--allo-stem-deeper: #0f172a;');
    expect(read('packets-stem-utils.css')).toContain('.bg-blue-100');

    // Mirror parity & zero HTML sinks across Wave 3 deliverables
    const wave3Js = [
      'packets_teach_studio_core.js',
      'packets_coord_teach_studio.js',
      'packets_ratio_teach_studio.js',
      'packets_place_value_teach_studio.js',
      'packets_time_teach_studio.js',
      'packets_word_problem_teach_studio.js',
      'packets-district-console.js',
      'packets_runtime/stem_lab/stem_tool_optics.js',
      'packets_runtime/stem_lab/stem_tool_statslab.js',
    ];
    const wave3Assets = [
      'packets-district-console.html',
      'packets-ratio-teach.css',
      'packets-projector.css',
      'packets-stem-host.css',
      'packets-stem-utils.css',
      'packets-calculus.html',
      'packets-physics.html',
      'packets-chemistry.html',
      'packets-dna.html',
    ];
    for (const f of wave3Js) {
      expect(sha(f), `mirror mismatch: ${f}`).toBe(sha(path.join('desktop', 'web-app', 'public', f)));
      if (!f.startsWith('packets_runtime/')) {
        const nonCommentLines = read(f).split(/\r?\n/).filter((l) => !/^\s*\/\//.test(l)).join('\n');
        expect(nonCommentLines, `unsafe HTML sink in ${f}`).not.toMatch(/\.(?:innerHTML|outerHTML)\s*=(?!=)|\binsertAdjacentHTML\s*\(/);
      }
    }
    for (const f of wave3Assets) {
      expect(sha(f), `mirror mismatch: ${f}`).toBe(sha(path.join('desktop', 'web-app', 'public', f)));
    }
  });

  it('11. Wave 4: offline CAT and Sound Skills Check files honor Reading Tools Screen Reader Quiet Mode while preserving explicit Replay clicks', () => {
    const catB = require(path.join(ROOT, 'packet_cat_builder.js'));
    const catPool = JSON.parse(read('packets_cat_pools/pool-01.json'));
    const catBuilt = catB.buildOfflineHtml({ pool: catPool, startTier: 3, mode: 'student', studentCode: 'Amber Otter', homeLang: 'es' });
    expect(catBuilt.html).toContain('onSrQuiet:function(q)');
    expect(catBuilt.html).toContain('if(!isSrQuiet())playWord(warmupObj.item.audio)');
    expect(catBuilt.html).toContain('if(!isSrQuiet())playWord(c.item.audio)');

    const catDom = new JSDOM(catBuilt.html, { url: 'https://packets.local.test/cat-offline.html', runScripts: 'dangerously', pretendToBeVisual: true });
    opened.push(catDom.window);
    let catPlays = 0;
    catDom.window.Audio = class {
      constructor() { this.src = ''; this.paused = true; }
      play() { catPlays += 1; this.paused = false; return Promise.resolve(); }
      pause() { this.paused = true; }
    };
    const catErrors = [];
    catDom.window.addEventListener('error', (ev) => catErrors.push(ev.error || ev.message));
    const catSrBtn = catDom.window.document.querySelector('[data-tool-sr-quiet]');
    expect(catSrBtn, 'offline CAT Reading Tools srQuiet toggle').not.toBeNull();
    catSrBtn.click();
    expect(catErrors, 'offline CAT Reading Tools toggle must not throw').toHaveLength(0);
    expect(catDom.window.document.documentElement.getAttribute('data-sr-quiet')).toBe('1');
    const catStoredKey = Object.keys(catDom.window.localStorage).find((k) => k.indexOf('alloflow') >= 0 || k.indexOf('cat') >= 0);
    expect(catStoredKey ? JSON.parse(catDom.window.localStorage.getItem(catStoredKey)).tools.srQuiet : 0, 'offline CAT persists srQuiet via ltTools.prefs()').toBe(1);
    catDom.window.document.getElementById('b-start').click();
    expect(catPlays, 'offline CAT auto-play suppressed when srQuiet is on').toBe(0);
    catDom.window.document.getElementById('b-play').click();
    expect(catPlays, 'offline CAT explicit Replay still plays when srQuiet is on').toBeGreaterThan(0);

    const scB = require(path.join(ROOT, 'packet_sound_check_builder.js'));
    const scBuilt = scB.buildOfflineHtml({ form: 'A', startLevel: 3, mode: 'student', studentCode: 'Amber Otter', homeLang: 'es' });
    expect(scBuilt.html).toContain('onSrQuiet:function(q)');
    expect(scBuilt.html).toContain('if(!isSrQuiet()&&(CFG.mode==="student"||(CFG.mode==="adult"&&autoPlay)))sayIt(c)');

    const scDom = new JSDOM(scBuilt.html, { url: 'https://packets.local.test/sc-offline.html', runScripts: 'dangerously', pretendToBeVisual: true });
    opened.push(scDom.window);
    let scPlays = 0;
    let scSpoken = 0;
    scDom.window.Audio = class {
      constructor() { this.src = ''; this.paused = true; }
      play() { scPlays += 1; this.paused = false; return Promise.resolve(); }
      pause() { this.paused = true; }
    };
    scDom.window.speechSynthesis = {
      getVoices: () => [{ name: 'Local US', lang: 'en-US', localService: true }],
      speak() { scSpoken += 1; },
      cancel() {},
    };
    scDom.window.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; } };
    const scErrors = [];
    scDom.window.addEventListener('error', (ev) => scErrors.push(ev.error || ev.message));
    const scSrBtn = scDom.window.document.querySelector('[data-tool-sr-quiet]');
    expect(scSrBtn, 'offline Sound Check Reading Tools srQuiet toggle').not.toBeNull();
    scSrBtn.click();
    expect(scErrors, 'offline Sound Check Reading Tools toggle must not throw ltTools.save TypeError').toHaveLength(0);
    expect(scDom.window.document.documentElement.getAttribute('data-sr-quiet')).toBe('1');
    const scStoredKey = Object.keys(scDom.window.localStorage).find((k) => k.indexOf('alloflow') >= 0 || k.indexOf('sound') >= 0);
    expect(scStoredKey ? JSON.parse(scDom.window.localStorage.getItem(scStoredKey)).tools.srQuiet : 0, 'offline Sound Check persists srQuiet via ltTools.prefs()').toBe(1);
    scDom.window.document.getElementById('b-start').click();
    expect(scPlays + scSpoken, 'offline Sound Check auto-play suppressed when srQuiet is on').toBe(0);
    scDom.window.document.getElementById('b-speak').click();
    expect(scPlays + scSpoken, 'offline Sound Check explicit Replay still plays when srQuiet is on').toBeGreaterThan(0);
  });

  it('12. Wave 4: offline Math Placement & Secondary Math packets mount pure-DOM visual disclosures, packets-check/try guard chimes, and all deliverables match mirrors', () => {
    const mpB = require(path.join(ROOT, 'packet_math_placement_builder.js'));
    const visualIds = ['ms_rat_1', 'ms_alg_4', 'ms_alg_6', 'ms_alg_8', 'ms_geo_1', 'ms_geo_2', 'ms_geo_4', 'ms_geo_5', 'ms_geo_6', 'ms_geo_8', 'ms_alg_9', 'ms_alg_10', 'ms_geo_9', 'ms_geo_10'];
    for (const id of visualIds) {
      const vt = mpB.buildPlacementVisualTable({ id });
      expect(vt, `placement visualTable for ${id}`).not.toBeNull();
      expect(vt.rows.length).toBeGreaterThan(0);
      expect(JSON.stringify(vt)).toMatch(/not shown in visual stimulus/i);
    }
    const mpLesson = mpB.buildLesson({});
    const firstVisItem = mpLesson.blocks[0].items.find((it) => it.visualSvg);
    expect(firstVisItem.visualTable).toBeTruthy();

    const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>');
    opened.push(dom.window);
    const makeEl = (tag, attrs = {}, kids = []) => {
      const node = dom.window.document.createElement(tag);
      Object.entries(attrs).forEach(([k, v]) => {
        if (k === 'text') node.textContent = String(v);
        else if (k === 'on' && v) Object.entries(v).forEach(([ev, fn]) => node.addEventListener(ev, fn));
        else if (v != null && v !== false) node.setAttribute(k, v === true ? '' : String(v));
      });
      kids.forEach((c) => { if (c) node.appendChild(typeof c === 'string' ? dom.window.document.createTextNode(c) : c); });
      return node;
    };
    const root = dom.window.document.getElementById('root');
    mpB.ADAPTERS.math_placement_item.render(firstVisItem, { root, el: makeEl, lesson: mpLesson, isDone: () => false, support: () => {}, finish: () => {} });
    const mpDisc = root.querySelector('details.math-model-table-disclosure');
    expect(mpDisc).not.toBeNull();
    expect(mpDisc.querySelector('table caption')).not.toBeNull();
    expect(mpDisc.querySelectorAll('thead th[scope="col"]').length).toBeGreaterThanOrEqual(2);

    const msB = require(path.join(ROOT, 'packet_math_secondary_builder.js'));
    const hsLesson = msB.buildLesson({ unitId: 'ms_geo_u9' });
    const hsItem = hsLesson.blocks[0].items.find((it) => it.hsVisual);
    expect(hsItem).toBeTruthy();
    root.textContent = '';
    msB.ADAPTERS.math_sec_geometry.render(hsItem, { root, el: makeEl, lesson: hsLesson, isDone: () => false, support: () => {}, finish: () => {} });
    const hsSvg = root.querySelector('.ms-hs-visual svg');
    expect(hsSvg).not.toBeNull();
    expect(hsSvg.getAttribute('focusable')).toBe('false');
    const hsDisc = root.querySelector('.ms-hs-visual details.math-model-table-disclosure');
    expect(hsDisc).not.toBeNull();
    expect(hsDisc.querySelector('table caption')).not.toBeNull();
    expect(hsDisc.querySelectorAll('thead th[scope="col"]').length).toBeGreaterThanOrEqual(2);

    // Chime guards on packets-check.js and packets-try.js
    expect(read('packets-check.js')).toMatch(/function playLitEndChime\(\)\s*\{\s*if \(isSrQuiet\(\)\) return;/);
    expect(read('packets-try.js')).toMatch(/function playTryThinkChime\(\)\s*\{\s*if \(!tryThinkChimeOn \|\| isSrQuiet\(\)\) return;/);

    // Mirror parity & zero HTML sinks across all 6 Wave 4 deliverables
    const wave4Js = [
      'packets-check.js',
      'packets-try.js',
      'packet_cat_builder.js',
      'packet_sound_check_builder.js',
      'packet_math_placement_builder.js',
      'packet_math_secondary_builder.js',
    ];
    for (const f of wave4Js) {
      expect(sha(f), `mirror mismatch: ${f}`).toBe(sha(path.join('desktop', 'web-app', 'public', f)));
      const nonCommentLines = read(f).split(/\r?\n/).filter((l) => !/^\s*\/\//.test(l)).join('\n');
      expect(nonCommentLines, `unsafe HTML sink in ${f}`).not.toMatch(/\.(?:innerHTML|outerHTML)\s*=(?!=)|\binsertAdjacentHTML\s*\(/);
    }
  });

  it('13. Wave 5: offline Pathway dark/HC/forced-colors/skip-link, take-home ambient srQuiet, 90/90 SVG focusable parity, and 90-page + 22-builder Chromium gate coverage', () => {
    const pwPrev = {
      window: global.window,
      AlloReadingPathwayBank: global.AlloReadingPathwayBank,
      AlloReadingPathwayDeepBanks: global.AlloReadingPathwayDeepBanks,
      AlloReadingPathwayMiniBooks: global.AlloReadingPathwayMiniBooks,
      AlloReadingPathwayPowerUp: global.AlloReadingPathwayPowerUp,
    };
    let pwHtml = '';
    try {
      global.window = global;
      global.AlloReadingPathwayBank = require(path.join(ROOT, 'packets_pathway_bank.js'));
      global.AlloReadingPathwayDeepBanks = require(path.join(ROOT, 'packets_pathway_deep_banks.js'));
      global.AlloReadingPathwayMiniBooks = require(path.join(ROOT, 'packets_pathway_minibooks.js'));
      global.AlloReadingPathwayPowerUp = require(path.join(ROOT, 'packets_pathway_powerup.js'));
      const pwB = require(path.join(ROOT, 'packet_pathway_builder.js'));
      pwHtml = pwB.buildOfflineWindowHtml({ currentStep: 1, radius: 1, learner: 'Amber Otter' });
    } finally {
      Object.keys(pwPrev).forEach((k) => { if (pwPrev[k] === undefined) delete global[k]; else global[k] = pwPrev[k]; });
    }

    expect(pwHtml).toContain('@media (prefers-color-scheme:dark)');
    expect(pwHtml).toContain('@media (forced-colors:active)');
    expect(pwHtml).toContain('body.is-hc .pw-book-word');
    expect(pwHtml).toContain('body.is-hc .pw-key-word{color:#ff0}');
    expect(pwHtml).toContain('body.is-hc .pw-step.is-active:focus-visible{outline:5px double #fff;outline-offset:2px}');
    expect(pwHtml).toContain('<a class="pw-skip" href="#pw-stage">Skip to reading activity</a>');
    expect(pwHtml).toMatch(/<section id="pw-stage"[^>]*tabindex="-1"/);

    // Take-home loader ambient pad WebAudio oscillator respects Screen Reader Quiet Mode
    const loaderSrc = read('word_sounds_take_home_loader.js');
    expect(loaderSrc).toMatch(/var syncAmbient = function \(\)\s*\{\s*var quietNow = !!\(doc && doc\.documentElement && doc\.documentElement\.getAttribute\('data-sr-quiet'\) === '1'\);\s*if \(!ambientOn \|\| !crawlPlaying \|\| quietNow\)/);

    // Analog clock SVG in offline manipulatives sets focusable="false"
    expect(read('packet_manipulative_builder.js')).toMatch(/svgEl\('svg',\s*\{[^}]*class:\s*'clk-svg'[^}]*focusable:\s*'false'/);

    // Zero <svg> tags without focusable="..." across all 90 packets*.html pages
    const packetPages = readdirSync(ROOT).filter((f) => /^packets.*\.html$/.test(f)).sort();
    expect(packetPages.length).toBeGreaterThanOrEqual(90);
    const untaggedSvgs = [];
    for (const pageFile of packetPages) {
      const html = read(pageFile);
      for (const m of html.matchAll(/<svg\b[^>]*>/gi)) {
        if (!/\bfocusable=/.test(m[0])) untaggedSvgs.push(pageFile);
      }
    }
    expect(untaggedSvgs, 'all <svg> elements across 90 packets*.html must declare focusable').toEqual([]);

    // Permanent Chromium gate covers 100% of packets*.html pages, 100% of packet_*_builder.js builders, and current RTI tabs
    const gateSrc = read('dev-tools/check_packets_a11y.cjs');
    const uncoveredPages = packetPages.filter((f) => !gateSrc.includes(f));
    expect(uncoveredPages, 'uncovered packets*.html pages in check_packets_a11y.cjs').toEqual([]);
    const builders = readdirSync(ROOT).filter((f) => /^packet_.*_builder\.js$/.test(f)).sort();
    expect(builders.length).toBeGreaterThanOrEqual(22);
    const uncoveredBuilders = builders.filter((f) => !gateSrc.includes(f));
    expect(uncoveredBuilders, 'uncovered packet_*_builder.js builders in check_packets_a11y.cjs').toEqual([]);
    expect(gateSrc).toContain('#rti-tab-norms');
    expect(gateSrc).toContain('#rti-tab-interventions');
    expect(gateSrc).toContain('#rti-tab-exports');

    // Mirror parity & zero HTML sinks across Wave 5 deliverables
    const wave5Js = [
      'packet_pathway_builder.js',
      'word_sounds_take_home_loader.js',
      'packet_manipulative_builder.js',
    ];
    for (const f of wave5Js) {
      expect(sha(f), `mirror mismatch: ${f}`).toBe(sha(path.join('desktop', 'web-app', 'public', f)));
      const nonCommentLines = read(f).split(/\r?\n/).filter((l) => !/^\s*\/\//.test(l)).join('\n');
      expect(nonCommentLines, `unsafe HTML sink in ${f}`).not.toMatch(/\.(?:innerHTML|outerHTML)\s*=(?!=)|\binsertAdjacentHTML\s*\(/);
    }
    expect(sha('packets.html'), 'mirror mismatch: packets.html').toBe(sha(path.join('desktop', 'web-app', 'public', 'packets.html')));
  });

  it('14. Wave 6: Guided Math Pathway, Math Teach, Math Routines, Offline Quiz & Visual Math Practice render pure-DOM visual disclosures, dark/HC/FC/RM/skip-links, and 100% mirror parity', () => {
    // 1. Live Math Teach studio mounts pure-DOM visual disclosure without leaking unrevealed answer
    const mt = bootPage('packets-math-teach.html', [
      'packet_math_practice_builder.js',
      'packets_studio_helpers.js',
      'packets_teach_studio_core.js',
      'packets_math_instruction.js',
      'packets_math_teach_studio.js',
    ]);
    mt.d.getElementById('mt-start').click();
    mt.d.getElementById('mt-next-phase').click();
    const mtVis = mt.d.getElementById('mt-visual');
    expect(mtVis).not.toBeNull();
    const mtSvg = mtVis.querySelector('svg');
    expect(mtSvg).not.toBeNull();
    expect(mtSvg.getAttribute('focusable')).toBe('false');
    const mtDisc = mtVis.querySelector('details.math-model-table-disclosure');
    expect(mtDisc).not.toBeNull();
    expect(mtDisc.querySelector('summary').textContent).toBe('Show visual model as text and table');
    expect(mtDisc.querySelector('table caption')).not.toBeNull();
    expect(mtDisc.textContent).toContain('Hidden until Reveal');
    mt.d.getElementById('mt-next-phase').click();
    mt.d.getElementById('mt-reveal').click();
    const mtDiscAfter = mtVis.querySelector('details.math-model-table-disclosure');
    expect(mtDiscAfter).not.toBeNull();
    expect(mtDiscAfter.textContent).not.toContain('Hidden until Reveal');

    // Printable fact SVGs & triangle cards in packets_math_teach_studio.js include focusable="false"
    const mtSrc = read('packets_math_teach_studio.js');
    for (const m of mtSrc.matchAll(/<svg\b[^>]*>/gi)) {
      expect(m[0], 'printable SVG in packets_math_teach_studio.js needs focusable="false"').toContain('focusable="false"');
    }

    // 2. Guided Math Pathway interactive plotter disclosure + focusable="false" on lantern & QR SVGs
    const mpwSrc = read('packets-math-pathway.js');
    expect(mpwSrc).toContain('function buildPlotterDisclosureEl(wasOpen)');
    expect(mpwSrc).toContain('Hidden until Target Overlay is shown');
    expect(mpwSrc).toContain('syncPlotDisclosure();');
    expect(mpwSrc).toContain("svg.setAttribute('focusable', 'false');");

    // 3. Math Routines showDrawing mounts pure-DOM visual disclosure & sets focusable="false"
    const mrSrc = read('packets-math-routines.js');
    expect(mrSrc).toContain('function buildDrawingDisclosure(doc, svgNode, wasOpen)');
    expect(mrSrc).toContain("node.setAttribute('focusable', 'false');");
    expect(mrSrc).toContain('if (disc) host.replaceChildren(node, disc);');

    // 4. Standalone Offline Quiz exporter (packets_quiz_export.js) with real visual IM Checkpoint items & VerifyCore closed verdict
    const qExp = require(path.join(ROOT, 'packets_quiz_export.js'));
    const vcCore = require(path.join(ROOT, 'packets_verify_core.js'));
    const qBank = require(path.join(ROOT, 'packets_quiz_bank.js'));
    const qItems = qExp.parseFormLines([
      'Look at the fraction strip divided into 4 equal parts with 3 parts shaded. What fraction is shaded? | 1/4 | *3/4 | 3/1 | 4/3',
      'The number line from 0 to 1 is partitioned into 4 equal intervals. What fraction is marked by the dot? | 1/4 | *3/4 | 2/4 | 3/3',
    ].join('\n'));
    const qHtml = qExp.buildOfflineStudentQuizHtml('Visual Fraction Check', qItems, {
      verifyCore: vcCore, quizBank: qBank, mode: 'practice', readAloud: true, learnerCode: 'Amber Otter',
    });
    const qRep = vcCore.verifyPacket(qHtml, 'quiz-offline.html');
    expect(qRep.headline).toBe(vcCore.HEADLINE.closed);
    expect((qRep.findings || []).filter((f) => f.cls !== 'expected in this kind of file')).toHaveLength(0);
    expect(qHtml).toContain('<main id="app" tabindex="-1">');
    expect(qHtml).toContain('@media (prefers-color-scheme:dark)');
    expect(qHtml).toContain('@media (prefers-reduced-motion:reduce)');
    expect(qHtml).toContain('@media (forced-colors:active)');
    const qDom = new JSDOM(qHtml, { url: 'https://packets.local.test/quiz-offline.html', runScripts: 'dangerously', pretendToBeVisual: true });
    opened.push(qDom.window);
    expect(qDom.window.document.querySelector('button.q-skip')).not.toBeNull();
    const qSvgs = qDom.window.document.querySelectorAll('svg.q-visual-svg');
    expect(qSvgs.length).toBe(2);
    qSvgs.forEach((s) => expect(s.getAttribute('focusable')).toBe('false'));
    const qDiscs = qDom.window.document.querySelectorAll('.q-visual details.math-model-table-disclosure');
    expect(qDiscs.length).toBe(2);
    expect(qDiscs[0].querySelector('table caption')).not.toBeNull();
    expect(qDiscs[0].querySelectorAll('thead th[scope="col"]').length).toBe(2);

    // 5. Standalone Visual Math Practice exporter (packets_math_visual_practice.js) & VerifyCore closed verdict
    const vpExp = require(path.join(ROOT, 'packets_math_visual_practice.js'));
    const mrLib = require(path.join(ROOT, 'packets_math_render.js'));
    const vpHtml = vpExp.buildHtml({
      mode: 'practice', prefix: 'frac', title: 'Visual Fractions Practice', learner: 'Amber Otter', mathRender: mrLib,
      items: [{
        prompt: 'What fraction of the bar is shaded?', target: '3/4', answerKind: 'fraction', inputMode: 'mc', choices: ['1/4', '2/4', '3/4', '4/4'],
        svgPrompt: '<svg viewBox="0 0 240 60" width="240" height="60" role="img" aria-label="Fraction bar split into 4 equal parts with 3 shaded"><rect x="10" y="10" width="220" height="40" fill="#fff" stroke="#124e45"/><text x="120" y="36">3 of 4 shaded</text></svg>',
      }],
    });
    const vpRep = vcCore.verifyPacket(vpHtml, 'vp-offline.html');
    expect(vpRep.headline).toBe(vcCore.HEADLINE.closed);
    expect((vpRep.findings || []).filter((f) => f.cls !== 'expected in this kind of file')).toHaveLength(0);
    expect(vpHtml).toContain('<main id="app" tabindex="-1">');
    expect(vpHtml).toContain('@media (prefers-color-scheme:dark)');
    expect(vpHtml).toContain('@media (prefers-reduced-motion:reduce)');
    expect(vpHtml).toContain('@media (forced-colors:active)');
    const vpDom = new JSDOM(vpHtml, { url: 'https://packets.local.test/vp-offline.html', runScripts: 'dangerously', pretendToBeVisual: true });
    opened.push(vpDom.window);
    expect(vpDom.window.document.querySelector('button.vp-skip')).not.toBeNull();
    vpDom.window.document.getElementById('vp-start').click();
    const vpSvg = vpDom.window.document.querySelector('#vp-svg-prompt svg');
    expect(vpSvg).not.toBeNull();
    expect(vpSvg.getAttribute('focusable')).toBe('false');
    const vpDisc = vpDom.window.document.querySelector('#vp-svg-prompt details.math-model-table-disclosure');
    expect(vpDisc).not.toBeNull();
    expect(vpDisc.querySelector('table caption').textContent).toContain('Fraction bar');

    // 6. Chromium gate covers both standalone exporters & all 5 Wave 6 deliverables match mirrors with zero HTML sinks
    const gateSrc = read('dev-tools/check_packets_a11y.cjs');
    expect(gateSrc).toContain('quiz-offline-file');
    expect(gateSrc).toContain('visual-math-file');
    const wave6Js = [
      'packets-math-pathway.js',
      'packets_math_teach_studio.js',
      'packets-math-routines.js',
      'packets_quiz_export.js',
      'packets_math_visual_practice.js',
    ];
    for (const f of wave6Js) {
      expect(sha(f), `mirror mismatch: ${f}`).toBe(sha(path.join('desktop', 'web-app', 'public', f)));
      const nonCommentLines = read(f).split(/\r?\n/).filter((l) => !/^\s*\/\//.test(l)).join('\n');
      expect(nonCommentLines, `unsafe HTML sink in ${f}`).not.toMatch(/\.(?:innerHTML|outerHTML)\s*=(?!=)|\binsertAdjacentHTML\s*\(/);
    }
  });

  it('15. Wave 7: deduplicated spoken MathML button aria-labels, all 6 offline manipulatives visual disclosures (zero check leakage), and refreshed VPAT 2.5Rev data', () => {
    // 1. Visual Math Practice MC radio buttons carry crisp spoken aria-label without raw MathML concatenation
    const vpExp = require(path.join(ROOT, 'packets_math_visual_practice.js'));
    const mrLib = require(path.join(ROOT, 'packets_math_render.js'));
    const vpHtml = vpExp.buildHtml({
      mode: 'practice', prefix: 'frac', title: 'Spoken Fraction Radio Test', learner: 'Amber Otter', mathRender: mrLib,
      items: [{
        prompt: 'Which fraction equals three fourths?', target: '3/4', answerKind: 'fraction', inputMode: 'mc', choices: ['1/4', '2/4', '3/4', '4/4'],
      }],
    });
    const vpDom = new JSDOM(vpHtml, { url: 'https://packets.local.test/vp-spoken.html', runScripts: 'dangerously', pretendToBeVisual: true });
    opened.push(vpDom.window);
    vpDom.window.document.getElementById('vp-start').click();
    const radio34 = vpDom.window.document.querySelector('button[role="radio"][data-vp-choice="3/4"]');
    expect(radio34).not.toBeNull();
    expect(radio34.getAttribute('aria-label')).toBe('three fourths');
    const srInside = radio34.querySelector('.sr-only');
    expect(srInside).not.toBeNull();
    expect(srInside.getAttribute('aria-hidden')).toBe('true');

    // Placement & Secondary Math button helpers also deduplicate spoken MathML aria-labels
    for (const f of ['packet_math_placement_builder.js', 'packet_math_secondary_builder.js', 'packets-math-placement.js', 'packets-math-secondary.js']) {
      expect(read(f), `${f} spoken MathML button aria-label`).toContain("parent.setAttribute('aria-label', spokenLbl); srSpan.setAttribute('aria-hidden', 'true');");
    }

    // 2. All 6 offline manipulatives mount pure-DOM visual disclosures via self-contained serialized render() with zero answer leakage
    const manipB = require(path.join(ROOT, 'packet_manipulative_builder.js'));
    const manipSamples = [
      ['manip_base_ten', { id: 'b1', prompt: 'Build 24 with base-ten blocks.', targetValue: 24, start: { hundreds: 0, tens: 1, ones: 4 } }],
      ['manip_fraction_bars', { id: 'f1', prompt: 'Shade 3/4 on the fraction bar.', targetNum: 3, targetDen: 4, denoms: [2, 4, 8] }],
      ['manip_number_line', { id: 'n1', prompt: 'Jump from 2 to 5.', min: 0, max: 10, start: 2, target: 5 }],
      ['manip_balance_scale', { id: 's1', prompt: 'Solve x + 3 = 7.', a: 1, b: 3, c: 7 }],
      ['manip_clock', { id: 'c1', prompt: 'Set the clock to 3:15.', task: 'set', startMin: 180, targetMin: 195 }],
      ['manip_area_model', { id: 'a1', prompt: 'Build a 3 by 4 array.', task: 'array', rows: 3, cols: 4, maxRows: 6, maxCols: 6 }],
    ];
    for (const [actId, sampleItem] of manipSamples) {
      const adapter = manipB.ADAPTERS[actId];
      expect(adapter, `adapter ${actId}`).toBeTruthy();
      // Prove standalone serialized render() has zero outer closures (identical to offline HTML bundle execution)
      // eslint-disable-next-line no-new-func
      const standaloneRender = new Function('return (' + adapter.render.toString() + ')')();
      const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>');
      opened.push(dom.window);
      const makeEl = (tag, attrs = {}, kids = []) => {
        const node = dom.window.document.createElement(tag);
        Object.entries(attrs).forEach(([k, v]) => {
          if (k === 'text') node.textContent = String(v);
          else if (k === 'on' && v) Object.entries(v).forEach(([ev, fn]) => node.addEventListener(ev, fn));
          else if (v != null && v !== false) node.setAttribute(k, v === true ? '' : String(v));
        });
        kids.forEach((c) => { if (c) node.appendChild(typeof c === 'string' ? dom.window.document.createTextNode(c) : c); });
        return node;
      };
      const root = dom.window.document.getElementById('root');
      standaloneRender(sampleItem, { root, el: makeEl, check: true, isDone: () => false, announce: () => {}, answer: () => {}, support: () => {}, finish: () => {} });
      const disc = root.querySelector('details.math-model-table-disclosure');
      expect(disc, `${actId} visual disclosure`).not.toBeNull();
      expect(disc.getAttribute('data-model-kind')).toBe(actId);
      expect(disc.querySelector('summary').textContent).toBe('Show visual model as text and table');
      expect(disc.querySelector('table caption')).not.toBeNull();
      expect(disc.querySelectorAll('thead th[scope="col"]').length).toBe(2);
      expect(disc.querySelectorAll('tbody tr').length).toBeGreaterThanOrEqual(2);
    }

    // 3. Refreshed VPAT 2.5Rev data reflects Wave 1-7 coverage
    const vpatDom = new JSDOM('<!doctype html><html><body></body></html>', { runScripts: 'outside-only' });
    opened.push(vpatDom.window);
    vpatDom.window.eval(read('packets_vpat_data.js'));
    const vData = vpatDom.window.AlloPacketsVpatData;
    expect(vData.META.liveAudit.packetsPages).toBe(90);
    expect(vData.META.liveAudit.offlineBuilders).toBe(22);
    expect(vData.META.liveAudit.standaloneOfflineExporters).toBe(2);
    expect(vData.META.liveAudit.highContrastOfflineStates).toBe(29);
    expect(vData.META.liveAudit.liveFeedbackStates).toBe(15);
    const wcagAText = vData.WCAG_21_LEVEL_A.map((row) => row.join(' ')).join('\n');
    expect(wcagAText).toContain('data-sr-quiet="1"');
    expect(wcagAText).toContain('focusable="false"');

    // 4. Mirror parity & zero HTML sinks across all 7 Wave 7 deliverables
    const wave7Js = [
      'packets_math_visual_practice.js',
      'packet_manipulative_builder.js',
      'packet_math_placement_builder.js',
      'packet_math_secondary_builder.js',
      'packets-math-placement.js',
      'packets-math-secondary.js',
      'packets_vpat_data.js',
    ];
    for (const f of wave7Js) {
      expect(sha(f), `mirror mismatch: ${f}`).toBe(sha(path.join('desktop', 'web-app', 'public', f)));
      const nonCommentLines = read(f).split(/\r?\n/).filter((l) => !/^\s*\/\//.test(l)).join('\n');
      expect(nonCommentLines, `unsafe HTML sink in ${f}`).not.toMatch(/\.(?:innerHTML|outerHTML)\s*=(?!=)|\binsertAdjacentHTML\s*\(/);
    }
  });

  it('16. Wave 8: 93/93 Packets+PAE+AlloPedia skip links, <main tabindex="-1">, SVG focusable="false", AT report forced-colors/reduced-motion, and Math Routines button dedup', () => {
    // All 93 HTML pages (90 packets*.html + pae-study.html + pae-library.html + allopedia-k3.html) have skip link + <main tabindex="-1">
    const htmlPages = readdirSync(ROOT).filter((f) => /^(packets|pae-|allopedia-).*\.html$/.test(f)).sort();
    expect(htmlPages.length).toBeGreaterThanOrEqual(93);
    for (const f of htmlPages) {
      const s = read(f);
      expect(s, `${f} skip link`).toMatch(/class="[^"]*skip/i);
      expect(s, `${f} <main tabindex="-1">`).toMatch(/<main\b[^>]*tabindex="-1"/i);
    }

    // AlloPedia & PAE have reduced-motion, RTL-safe clip-path skip links (never left:-9999px), & focusable="false" on all SVG elements
    const apHtml = read('allopedia-k3.html');
    expect(apHtml).toContain('<a class="ap-skip" href="#allopedia-standalone">Skip to AlloPedia reader</a>');
    expect(apHtml).toContain('prefers-reduced-motion:reduce');
    expect(apHtml).toContain('clip-path:inset(50%)');
    expect(apHtml).not.toContain('left:-9999px');
    for (const m of apHtml.matchAll(/<svg\b[^>]*>/gi)) {
      expect(m[0], 'allopedia-k3.html SVG needs focusable="false"').toContain('focusable="false"');
    }
    const paeStudy = read('pae-study.html');
    expect(paeStudy).toContain('<a class="skip" href="#stage">Skip to main content</a>');
    expect(paeStudy).not.toContain('left:-9999px');
    for (const m of paeStudy.matchAll(/<svg\b[^>]*>/gi)) {
      if (!m[0].includes('xmlns="http://www.w3.org/2000/svg"')) {
        expect(m[0], 'pae-study.html SVG needs focusable="false"').toContain('focusable="false"');
      }
    }
    const paeLib = read('pae-library.html');
    for (const m of paeLib.matchAll(/<svg\b[^>]*>/gi)) {
      if (!m[0].includes('\\b[\\s\\S]*')) {
        expect(m[0], 'pae-library.html SVG needs focusable="false"').toContain('focusable="false"');
      }
    }

    // packets_class_materials.js: editStudent/editMaterial must not reference out-of-scope `lesson` (fixed live ReferenceError)
    const pcmSrc = read('packets_class_materials.js');
    expect(pcmSrc).toMatch(/function editStudent\(code\)\s*\{\s*open\(\);\s*\$\('lesson-students'\)\.open = true;/);
    expect(pcmSrc).not.toMatch(/function editMaterial\([^)]*\)\s*\{[\s\S]{0,180}lesson\.includeMathDocx/);

    // packet_pathway_builder.js offline CSP includes object-src 'none'
    expect(read('packet_pathway_builder.js')).toContain("object-src \\'none\\'; connect-src \\'none\\'");

    // SETT AT Trial Report HTML exports honor prefers-reduced-motion & forced-colors
    const atSrc = read('packets_at_report.js');
    expect((atSrc.match(/@media \(prefers-reduced-motion:reduce\)/g) || []).length).toBeGreaterThanOrEqual(2);
    expect((atSrc.match(/@media \(forced-colors:active\)/g) || []).length).toBeGreaterThanOrEqual(2);

    // Math Routines button spoken MathML deduplication
    expect(read('packets-math-routines.js')).toContain("el.setAttribute('aria-label', spokenLbl); srSpan.setAttribute('aria-hidden', 'true');");

    // 100% SHA-256 mirror parity across all Wave 8 deliverables & zero HTML sinks in JS deliverables
    const wave8Deliverables = [
      'packets-class.html',
      'packets_class_materials.js',
      'packet_pathway_builder.js',
      'packets_at_report.js',
      'packets-math-routines.js',
      'pae-study.html',
      'pae-library.html',
      'pae-offline-sw.js',
      'allopedia-k3.html',
      'allopedia_k3_articles.js',
    ];
    for (const f of wave8Deliverables) {
      expect(sha(f), `mirror mismatch: ${f}`).toBe(sha(path.join('desktop', 'web-app', 'public', f)));
    }
    for (const f of ['packets_class_materials.js', 'packet_pathway_builder.js', 'packets_at_report.js', 'packets-math-routines.js']) {
      const nonCommentLines = read(f).split(/\r?\n/).filter((l) => !/^\s*\/\//.test(l)).join('\n');
      expect(nonCommentLines, `unsafe HTML sink in ${f}`).not.toMatch(/\.(?:innerHTML|outerHTML)\s*=(?!=)|\binsertAdjacentHTML\s*\(/);
    }
  });

  it('17. Wave 9: 100% static HTML table captions/scope, RTL-safe offline skip links, SVG focusable parity, Arabic RTL gate, and mirrors', () => {
    // 1. All 93 HTML pages: every <table> has <caption> or aria-label/aria-labelledby, and every <th> has scope=
    const htmlPages = readdirSync(ROOT).filter((f) => /^(packets|pae-|allopedia-).*\.html$/.test(f)).sort();
    expect(htmlPages.length).toBeGreaterThanOrEqual(93);
    for (const f of htmlPages) {
      const s = read(f);
      const tables = s.match(/<table\b[^>]*>[\s\S]*?<\/table>/gi) || [];
      for (let i = 0; i < tables.length; i++) {
        const tbl = tables[i];
        expect(
          /<caption\b|aria-label=|aria-labelledby=/i.test(tbl),
          `${f} table #${i + 1} needs <caption> or aria-label/aria-labelledby`
        ).toBe(true);
        const thNoScope = tbl.match(/<th\b(?![^>]*\bscope=)/gi) || [];
        expect(thNoScope.length, `${f} table #${i + 1} has <th> without scope`).toBe(0);
      }
    }

    // 2. Hidden PAE backup file input is unreachable by keyboard/SR
    const paeStudy = read('pae-study.html');
    expect(paeStudy).toMatch(/<input\b[^>]*id="backup-file"[^>]*aria-hidden="true"[^>]*tabindex="-1"/i);

    // 3. Offline student builders use RTL-safe clip-path:inset(50%) skip links (never left:-9999px)
    for (const [f, cls] of [
      ['packet_pathway_builder.js', '.pw-skip'],
      ['packets_quiz_export.js', '.q-skip'],
      ['packets_math_visual_practice.js', '.vp-skip'],
    ]) {
      const s = read(f);
      expect(s, `${f} must not use left:-9999px`).not.toContain('left:-9999px');
      expect(s, `${f} ${cls} needs clip-path:inset(50%)`).toContain(`${cls}{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%)`);
      expect(s, `${f} ${cls}:focus resets clip-path:none`).toContain('clip-path:none');
    }

    // 4. All Wave 9 inline/DOM SVG renderers declare focusable="false" & SEL slide deck honors prefers-reduced-motion
    expect(read('packet_check_builder.js')).toContain('<svg viewBox="0 0 48 48" role="img" focusable="false" aria-label=');
    expect(read('packets-manipulatives.js')).toContain('<svg viewBox="0 0 120 120" class="ws-clk-svg" aria-hidden="true" focusable="false">');
    const mpSrc = read('packets-math-practice.js');
    for (const m of mpSrc.matchAll(/<svg class="aid-svg"[^>]*>/g)) {
      expect(m[0], 'packets-math-practice.js aid-svg needs focusable="false"').toContain('focusable="false"');
    }
    expect(read('packets-print-cards.js')).toContain('class="ws-trace-svg" viewBox="0 0 \' + W + \' \' + H + \'" width="\' + W + \'" height="\' + H + \'" role="img" focusable="false"');
    expect(read('packets-stem-lab.js')).toContain('class="ws-angle-svg" role="img" focusable="false"');
    const qbSrc = read('packets_quiz_bank.js');
    expect(qbSrc).toContain('class="q-visual-svg" viewBox="0 0 \' + d.width + \' \' + d.height + \'" width="\' + d.width + \'" height="\' + d.height + \'" role="img" focusable="false"');
    expect(qbSrc).toContain("svg.setAttribute('focusable', 'false');");
    expect(read('packets_results_reader.js')).toContain('<svg class="spark" viewBox="0 0 \' + w + \' \' + h + \'" width="180" height="40" role="img" focusable="false"');
    const selSrc = read('packets_sel_scope_sequence.js');
    expect(selSrc).toContain('@media(prefers-reduced-motion:reduce){html{scroll-snap-type:none}');
    expect(selSrc).toContain('width="100%" height="156" role="img" focusable="false" aria-label=');
    expect(selSrc).toMatch(/role:\s*'img',\s*\r?\n\s*focusable:\s*'false',/);
    expect(read('packets-class.js')).toContain('shape-rendering="crispEdges" role="img" focusable="false" aria-label=');
    expect(read('packets_class_scan.js')).toContain('shape-rendering="crispEdges" role="img" focusable="false"\' + aria');

    // 5. Permanent Arabic RTL Chromium gate states registered in dev-tools/check_packets_a11y.cjs
    const a11yGate = read(path.join('dev-tools', 'check_packets_a11y.cjs'));
    expect(a11yGate).toContain("site('learning tools: AlloPedia in Arabic'");
    expect(a11yGate).toContain("quizArFile('offline 90: arabic rtl standalone quiz'");
    expect(a11yGate).toContain("vpArFile('offline 90: arabic rtl visual math practice'");

    // 6. 100% SHA-256 mirror parity across all Wave 9 deliverables
    const wave9Deliverables = [
      'packets-it.html',
      'packets-research.html',
      'packets-sound-skills-guide.html',
      'pae-study.html',
      'pae-library.html',
      'pae-offline-sw.js',
      'packet_pathway_builder.js',
      'packets_quiz_export.js',
      'packets_math_visual_practice.js',
      'packet_check_builder.js',
      'packets-manipulatives.js',
      'packets-math-practice.js',
      'packets-print-cards.js',
      'packets-stem-lab.js',
      'packets_quiz_bank.js',
      'packets_results_reader.js',
      'packets_sel_scope_sequence.js',
      'packets-class.js',
      'packets_class_scan.js',
      'AlloFlowANTI.txt',
    ];
    for (const f of wave9Deliverables) {
      expect(sha(f), `mirror mismatch: ${f}`).toBe(sha(path.join('desktop', 'web-app', 'public', f)));
    }
    // Pure-DOM Wave 9 builders remain free of unsafe HTML sinks
    for (const f of ['packet_pathway_builder.js', 'packets_quiz_export.js', 'packets_math_visual_practice.js', 'packets_quiz_bank.js', 'packets_class_scan.js']) {
      const nonCommentLines = read(f).split(/\r?\n/).filter((l) => !/^\s*\/\//.test(l)).join('\n');
      expect(nonCommentLines, `unsafe HTML sink in ${f}`).not.toMatch(/\.(?:innerHTML|outerHTML)\s*=(?!=)|\binsertAdjacentHTML\s*\(/);
    }
  });

  it('18. Wave 10: Typing dialogs/headings, Math Pathway focus & spoken operators, PAE calculator labels, CAT/Sound Check skip-btn, VPAT/Quiz export tables, and mirrors', () => {
    // 1. Typing Practice: aria-modal="true" on both dialogs, h1->h2 heading hierarchy, hidden file inputs unreachable
    const typHtml = read('packets-typing.html');
    // Both panels use the browser's native dialog role and focus handling.
    const typePage = new JSDOM(typHtml).window;
    opened.push(typePage);
    for (const [id, titleId] of [['tp-turnin-qr-panel', 'tp-turnin-qr-title'], ['tp-switch-dialog', 'tp-switch-dialog-title']]) {
      const panel = typePage.document.getElementById(id);
      expect(panel).toBeInstanceOf(typePage.HTMLDialogElement);
      expect(panel.getAttribute('aria-modal')).toBe('true');
      expect(panel.getAttribute('aria-labelledby')).toBe(titleId);
      expect(panel.querySelector('#' + titleId)?.textContent.trim()).toBeTruthy();
    }
    expect(typHtml).toContain('<h2 id="tp-turnin-qr-title">');
    expect(typHtml).toContain('<h2 id="tp-switch-dialog-title">');
    expect(typHtml).not.toMatch(/<h3\b/i);
    expect(typHtml).toContain('id="tp-host-restore-file" accept=".json,application/json" hidden aria-hidden="true" tabindex="-1"');
    expect(typHtml).toContain('id="tp-b-roster-file" accept=".txt,.csv,text/plain,text/csv" hidden aria-hidden="true" tabindex="-1"');
    const typCss = read('packets-typing.css');
    expect(typCss).toContain('.tp-switch-dialog-card h2,');
    expect(typCss).toContain('.tp-turnin-qr-copy h2,');

    // 2. Guided Math Pathway: spoken aria-label on all 8 math symbol keys + visible focus ring on fraction bar parts
    const mpwHtml = read('packets-math-pathway.html');
    const symBtns = mpwHtml.match(/<button\b[^>]*data-mpw-sym="[^"]+"[^>]*>/g) || [];
    expect(symBtns.length).toBe(8);
    for (const btn of symBtns) {
      expect(btn, `symbol key missing aria-label: ${btn}`).toMatch(/aria-label="Insert [^"]+"/);
    }
    const mpwCss = read('packets-math-pathway.css');
    expect(mpwCss).not.toContain('.fb-part[aria-pressed="true"], .fb-part.fb-on { background: var(--accent); color: var(--accent-ink); outline: none; }');
    expect(mpwCss).toContain('.fb-part:focus-visible { outline: 3px solid var(--focus, var(--ink)); outline-offset: -3px; }');

    // 3. PAE Library HiSET calculator: explicit spoken aria-label on all 10 non-digit operator keys
    const paeLib = read('pae-library.html');
    for (const [k, lbl] of [
      ['C', 'Clear'], ['BS', 'Backspace'], ['SQRT', 'Square root'], ['/', 'Divide'],
      ['*', 'Multiply'], ['-', 'Subtract'], ['+', 'Add'], ['NEG', 'Toggle plus or minus sign'],
      ['.', 'Decimal point'], ['=', 'Equals'],
    ]) {
      expect(paeLib).toContain(`data-calc="${k}" aria-label="${lbl}"`);
    }

    // 4. Offline CAT & Sound Skills Check builders: RTL-safe skip-btn, <main id="main" tabindex="-1">, zero -9999px
    for (const f of ['packet_cat_builder.js', 'packet_sound_check_builder.js']) {
      const s = read(f);
      expect(s, `${f} must not use -9999px`).not.toContain('-9999px');
      expect(s).toContain('<main id="main" tabindex="-1">');
      expect(s).toContain('"class":"skip-btn",text:"Skip to check"');
      expect(s).toContain('.skip-btn{position:absolute;width:1px;height:1px;min-height:0;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%)');
      expect(s).toContain('clip-path:none');
    }

    // 5. Secondary Math printable exports: <main class="wrap" tabindex="-1">, table aria-labels, RM & forced-colors
    const msSrc = read('packet_math_secondary_builder.js');
    expect(msSrc).toContain('<table class="ab-tbl" aria-label="Form A and Form B target comparison">');
    expect(msSrc).toContain('<table class="ftbl" aria-label="Key math vocabulary and home-language glossary">');
    expect((msSrc.match(/<main class="wrap" tabindex="-1">/g) || []).length).toBeGreaterThanOrEqual(2);
    expect((msSrc.match(/@media \(prefers-reduced-motion:reduce\)/g) || []).length).toBeGreaterThanOrEqual(2);

    // 6. VPAT 2.5Rev & Printable Quiz exports: 100% table aria-label + <th scope="col">, <main>, RM/FC, refreshed VPAT counts
    const vpatSrc = read('packets_vpat_data.js');
    expect(vpatSrc).toContain('packetsStates: 436');
    expect(vpatSrc).toContain('arabicRtlStates: 4');
    const vpatTables = vpatSrc.match(/<table\b[^>]*>[\s\S]*?<\/table>/gi) || [];
    expect(vpatTables.length).toBeGreaterThanOrEqual(5);
    for (const tbl of vpatTables) {
      expect(tbl).toContain('aria-label=');
      expect(tbl.match(/<th\b(?![^>]*\bscope=)/gi) || []).toEqual([]);
    }
    const qExpSrc = read('packets_quiz_export.js');
    expect(qExpSrc).toContain('<table aria-label="Teacher answer key"><thead><tr><th scope="col" class="num">#</th>');
    expect(qExpSrc).toContain('<table aria-label="Teacher offline grading key"><thead><tr><th scope="col" class="num">#</th>');
    expect(qExpSrc).toContain('<h2>Open-Response Items</h2>');
    expect(qExpSrc).not.toContain('<h3>Open-Response Items</h3>');

    // 7. 100% SHA-256 mirror parity across all 12 Wave 10 deliverables
    const wave10Deliverables = [
      'packets-typing.html',
      'packets-typing.css',
      'packets-math-pathway.html',
      'packets-math-pathway.css',
      'pae-study.html',
      'pae-library.html',
      'pae-offline-sw.js',
      'packet_cat_builder.js',
      'packet_sound_check_builder.js',
      'packet_math_secondary_builder.js',
      'packets_vpat_data.js',
      'packets_quiz_export.js',
    ];
    for (const f of wave10Deliverables) {
      expect(sha(f), `mirror mismatch: ${f}`).toBe(sha(path.join('desktop', 'web-app', 'public', f)));
    }
  });

  it('19. Wave 11: 100% WCAG 1.3.1 table aria-label and <th scope> across 13 printable procurement, math, life-skills, results, and STEM export modules', () => {
    const wave11Files = [
      'packet_math_secondary_builder.js',
      'packets-pilot-kit.js',
      'packets_district_setup.js',
      'packets-life-skills.js',
      'packets-manipulatives.js',
      'packets-math-placement.js',
      'packets-math-practice.js',
      'packets-math-routines.js',
      'packets-read-along.js',
      'packets-results.js',
      'packets-stem-host.js',
      'packets-stem-lab.js',
      'packets-stem-suite.js',
    ];

    // 1. Every exported <table ...>...</table> literal across all 13 modules carries <caption> or aria-label/aria-labelledby AND scoped <th> headers
    for (const f of wave11Files) {
      const s = read(f);
      const tables = s.match(/<table\b[^>]*>[\s\S]{0,1600}?<\/table>/gi) || [];
      expect(tables.length, `${f} should contain exported tables`).toBeGreaterThanOrEqual(1);
      for (let i = 0; i < tables.length; i++) {
        const tbl = tables[i];
        if (/\\s\*/.test(tbl)) continue;
        expect(
          /<caption\b|aria-label=|aria-labelledby=/i.test(tbl),
          `${f} table #${i + 1} missing <caption> or aria-label`
        ).toBe(true);
        const unscoped = tbl.match(/<th\b(?![^>]*\bscope=)/gi) || [];
        expect(unscoped.length, `${f} table #${i + 1} has unscoped <th>`).toBe(0);
      }
    }

    // 2. Printable exports include <main> landmark, prefers-reduced-motion, forced-colors, and no duplicate <h1> on Math Placement key
    expect(read('packets-math-placement.js')).toContain('<section class="key-page"><h2>Teacher Answer Key &amp; Per-Strand Placement Rules</h2>');
    expect(read('packets-math-placement.js')).toContain('<main class="wrap">');
    for (const f of ['packets-pilot-kit.js', 'packets-math-placement.js', 'packets-stem-host.js', 'packets-stem-suite.js']) {
      const s = read(f);
      expect(s, `${f} needs prefers-reduced-motion`).toContain('@media(prefers-reduced-motion:reduce)');
      expect(s, `${f} needs forced-colors`).toContain('@media(forced-colors:active)');
      expect(s, `${f} needs <main>`).toMatch(/<main\b/);
    }

    // 3. 100% SHA-256 mirror parity across all 13 Wave 11 deliverables
    for (const f of wave11Files) {
      expect(sha(f), `mirror mismatch: ${f}`).toBe(sha(path.join('desktop', 'web-app', 'public', f)));
    }
  });

  it('20. Wave 12: 100% repo-wide non-SRI JS printable HTML table caption/aria-label and <th scope> parity across all 30 remaining modules + mirrors', () => {
    const anti = read('AlloFlowANTI.txt');
    const allNonSriJs = readdirSync(ROOT)
      .filter((f) => /^(packets|packet_).*\.js$/.test(f))
      .filter((f) => !f.includes('district-console') && !f.includes('district_console'))
      .filter((f) => !anti.includes('"' + f + '"') && !anti.includes("'" + f + "'") && !anti.includes(f + '?v='))
      .sort();

    // 1. ZERO remaining non-SRI Packets JS modules have exported <table> literals lacking <caption>/aria-label or <th scope>
    const offenders = [];
    for (const f of allNonSriJs) {
      const s = read(f);
      const tables = s.match(/<table\b[^>]*>[\s\S]{0,1600}?<\/table>/gi) || [];
      for (let i = 0; i < tables.length; i++) {
        const tbl = tables[i];
        if (/\\s\*/.test(tbl)) continue;
        const hasCap = /<caption\b|aria-label=|aria-labelledby=/i.test(tbl);
        const unscoped = (tbl.match(/<th\b(?![^>]*\bscope=)/gi) || []).length;
        if (!hasCap || unscoped > 0) offenders.push(`${f}#${i + 1}(cap=${hasCap},unscoped=${unscoped})`);
      }
    }
    expect(offenders, 'remaining non-SRI JS tables missing caption/label or <th scope>').toEqual([]);

    // 2. Dynamic header generators in Area Model, Place Value, Math Teach, Print Cards & STEM Explorations emit scope="col"/"row"
    expect(read('packets_area_model_teach_studio.js')).toContain("'<th scope=\"col\">&times;</th>'");
    expect(read('packets_area_model_teach_studio.js')).toContain("'<tr><th scope=\"row\">'");
    expect(read('packets_place_value_teach_studio.js')).toContain("'<th scope=\"col\">Hundreds (100)</th>");
    expect(read('packets_math_teach_studio.js')).toContain("'<th scope=\"col\">First try</th><th scope=\"col\">Delayed return</th>'");
    expect(read('packets-print-cards.js')).toContain("'<th scope=\"col\" class=\"sc-col-num\">#</th>");
    expect(read('packets_stem_exploration_sheets.js')).toContain("'<th scope=\"col\">' + escHtml(h) + '</th>'");

    // 3. 100% SHA-256 mirror parity across all 30 Wave 12 deliverables
    const wave12Files = [
      'packets-print-cards.js',
      'packets-story-trail.js',
      'packets-vocab.js',
      'packets-vpat.js',
      'packets_area_model_teach_studio.js',
      'packets_at_report.js',
      'packets_balance_teach_studio.js',
      'packets_chain_teach_studio.js',
      'packets_class_build.js',
      'packets_di_example_builder.js',
      'packets_di_triage.js',
      'packets_family_note.js',
      'packets_fluency_teach_studio.js',
      'packets_fraction_teach_studio.js',
      'packets_handoff.js',
      'packets_language_goals.js',
      'packets_lesson_block.js',
      'packets_literacy_desk_cards.js',
      'packets_math_teach_studio.js',
      'packets_morphology_teach_studio.js',
      'packets_pathway_powerup.js',
      'packets_place_value_teach_studio.js',
      'packets_sentence_teach_studio.js',
      'packets_spelling_teach_studio.js',
      'packets_starter_packs.js',
      'packets_stem_exploration_sheets.js',
      'packets_story_trail.js',
      'packets_vocab_teach_studio.js',
      'packets_week_planner.js',
      'packets_word_problem_teach_studio.js',
    ];
    for (const f of wave12Files) {
      expect(sha(f), `mirror mismatch: ${f}`).toBe(sha(path.join('desktop', 'web-app', 'public', f)));
    }
  });

  it('21. Wave 13: 0 CSS -9999px across all packets*.css, 100% viewport meta on all non-SRI JS HTML exports, Board Deck landmark/RM/FC, and 32-file mirror parity', () => {
    // 1. ZERO left:-9999px / -10000px across all packets*.css stylesheets
    const allCss = readdirSync(ROOT).filter((f) => /^packets.*\.css$/.test(f)).sort();
    expect(allCss.length).toBeGreaterThanOrEqual(70);
    const badCss = [];
    for (const f of allCss) {
      if (/-9999|-10000/.test(read(f))) badCss.push(f);
    }
    expect(badCss, 'packets*.css still using -9999px').toEqual([]);
    expect(read('packets-print-cards.css')).toContain('.pc-copy-buffer { position: fixed; top: 0; inset-inline-start: 0; width: 1px; height: 1px; clip-path: inset(50%); opacity: 0; }');
    expect(read('packets-results.css')).toContain('.offscreen-copy-area { position: fixed; top: 0; inset-inline-start: 0; width: 1px; height: 1px; clip-path: inset(50%); opacity: 0; }');

    // 2. ZERO non-SRI JS <!doctype html> exports missing <meta name="viewport">
    const anti = read('AlloFlowANTI.txt');
    const allNonSriJs = readdirSync(ROOT)
      .filter((f) => /^(packets|packet_).*\.js$/.test(f))
      .filter((f) => !f.includes('district-console') && !f.includes('district_console'))
      .filter((f) => !anti.includes('"' + f + '"') && !anti.includes("'" + f + "'") && !anti.includes(f + '?v='))
      .sort();
    const missingVp = [];
    for (const f of allNonSriJs) {
      const lines = read(f).split(/\r?\n/);
      lines.forEach((l, i) => {
        if (/<!doctype html/i.test(l) && !/indexOf|test\(|replace\(|parsed\.documentElement/.test(l)) {
          const win = lines.slice(i, Math.min(lines.length, i + 40)).join('\n');
          if (!/name=["'\\]*viewport/i.test(win)) missingVp.push(`${f}:${i + 1}`);
        }
      });
    }
    expect(missingVp, 'non-SRI JS HTML exports missing viewport meta').toEqual([]);

    // 3. VPAT 5-slide Board Deck includes <main>, prefers-reduced-motion, and forced-colors
    const vpatSrc = read('packets_vpat_data.js');
    expect(vpatSrc).toContain('@media(forced-colors:active){body,.slide,.card,.motion{background:Canvas!important;color:CanvasText!important;border-color:CanvasText!important}}');
    expect(vpatSrc).toContain('Slide 5 of 5</span></div></section>\\n\' +\n      \'</main>');

    // 4. 100% SHA-256 mirror parity across all 32 Wave 13 deliverables
    const wave13Files = [
      'packets-print-cards.css',
      'packets-results.css',
      'packets_vpat_data.js',
      'packets-aac.js',
      'packets-pilot-kit.js',
      'packets-read-along.js',
      'packets-results.js',
      'packets-sel.js',
      'packets-typing.js',
      'packets-vocab.js',
      'packets-vpat.js',
      'packets_district_setup.js',
      'packets_family_note.js',
      'packets_lesson_block.js',
      'packets_quiz_export.js',
      'packets_week_planner.js',
      'packets_area_model_teach_studio.js',
      'packets_balance_teach_studio.js',
      'packets_chain_teach_studio.js',
      'packets_di_example_builder.js',
      'packets_di_triage.js',
      'packets_fluency_teach_studio.js',
      'packets_fraction_teach_studio.js',
      'packets_math_teach_studio.js',
      'packets_morphology_teach_studio.js',
      'packets_number_line_teach_studio.js',
      'packets_place_value_teach_studio.js',
      'packets_sentence_teach_studio.js',
      'packets_spelling_teach_studio.js',
      'packets_stem_exploration_sheets.js',
      'packets_time_teach_studio.js',
      'packets_word_problem_teach_studio.js',
    ];
    for (const f of wave13Files) {
      expect(sha(f), `mirror mismatch: ${f}`).toBe(sha(path.join('desktop', 'web-app', 'public', f)));
    }
  });

  it('22. Wave 14: 100% sticky-focus CSS scroll-margin, 0 HTML button-type/rel/description/dup-main defects, <main>+RM+FC across 24 export modules, and 26-file mirror parity', () => {
    // 1. Every packets*.css stylesheet with position:sticky declares scroll-margin/scroll-padding (WCAG 2.4.11)
    const allCss = readdirSync(ROOT).filter((f) => /^packets.*\.css$/.test(f)).sort();
    const stickyWithoutScrollMargin = [];
    for (const f of allCss) {
      const css = read(f);
      if (/position\s*:\s*sticky/i.test(css) && !/scroll-(margin|padding)-(top|bottom)/i.test(css)) {
        stickyWithoutScrollMargin.push(f);
      }
    }
    expect(stickyWithoutScrollMargin, 'sticky CSS missing scroll-margin/padding').toEqual([]);
    expect(read('packets-rti.css')).toContain('scroll-margin-top: 3.5rem');
    expect(read('packets-present-export.css')).toContain('scroll-margin-bottom:6.5rem');

    // 2. HTML structural hygiene invariants across all packets*.html pages
    const packetsHtml = readdirSync(ROOT).filter((f) => /^packets.*\.html$/.test(f)).sort();
    expect(packetsHtml.length).toBeGreaterThanOrEqual(85);
    const badBtn = [];
    const badBlank = [];
    const badMetaMain = [];
    for (const f of packetsHtml) {
      const html = read(f);
      const btns = html.match(/<button\b[^>]*>/gi) || [];
      for (const b of btns) {
        if (!/\btype\s*=/i.test(b)) badBtn.push(`${f}: ${b}`);
      }
      const blanks = html.match(/<a\b[^>]*target=["']_blank["'][^>]*>/gi) || [];
      for (const a of blanks) {
        if (!/\brel=["'][^"']*noopener/i.test(a)) badBlank.push(`${f}: ${a}`);
      }
      if (!/<meta\s+name=["']description["']/i.test(html)) badMetaMain.push(`${f}: missing description`);
      const mainCount = (html.match(/<main\b/gi) || []).length;
      if (mainCount > 1) badMetaMain.push(`${f}: ${mainCount} <main> elements`);
    }
    expect(badBtn, '<button> missing type=').toEqual([]);
    expect(badBlank, 'target=_blank missing rel=noopener').toEqual([]);
    expect(badMetaMain, 'HTML description/duplicate-main issues').toEqual([]);

    // 3. All 24 Wave 14 export JS modules wrap every <!doctype html> export in <main> and include RM + FC
    const wave14Js = [
      'packets_area_model_teach_studio.js',
      'packets_balance_teach_studio.js',
      'packets_chain_teach_studio.js',
      'packets_fluency_teach_studio.js',
      'packets_fraction_teach_studio.js',
      'packets_morphology_teach_studio.js',
      'packets_number_line_teach_studio.js',
      'packets_place_value_teach_studio.js',
      'packets_sentence_teach_studio.js',
      'packets_spelling_teach_studio.js',
      'packets_time_teach_studio.js',
      'packets_word_problem_teach_studio.js',
      'packets_family_note.js',
      'packets_family_privacy.js',
      'packets_at_report.js',
      'packets_lesson_block.js',
      'packets_stem_exploration_sheets.js',
      'packets-vocab.js',
      'packets-read-along.js',
      'packets-results.js',
      'packets-typing.js',
      'packets-vpat.js',
      'packets_di_example_builder.js',
      'packets_di_triage.js',
    ];
    const missingMain = [];
    for (const f of wave14Js) {
      const src = read(f);
      expect(src, `${f} missing prefers-reduced-motion`).toMatch(/prefers-reduced-motion/i);
      expect(src, `${f} missing forced-colors`).toMatch(/forced-colors/i);
      const lines = src.split(/\r?\n/);
      lines.forEach((l, i) => {
        if (/<!doctype html/i.test(l) && !/indexOf|test\(|replace\(|parsed\.documentElement/.test(l)) {
          const win = lines.slice(i, Math.min(lines.length, i + 120)).join('\n');
          if (!/<main\b/i.test(win)) missingMain.push(`${f}:${i + 1}`);
        }
      });
    }
    expect(missingMain, 'Wave 14 JS HTML exports missing <main>').toEqual([]);

    // 4. 100% SHA-256 mirror parity across all 26 Wave 14 deliverables
    const wave14Files = ['packets-rti.css', 'packets-present-export.css', ...wave14Js];
    for (const f of wave14Files) {
      expect(sha(f), `mirror mismatch: ${f}`).toBe(sha(path.join('desktop', 'web-app', 'public', f)));
    }
  });

  it('23. Wave 15: 100% repo-wide <main> landmark + prefers-reduced-motion + forced-colors across all 75 non-SRI HTML-emitting JS modules (197 docs) and 27-file mirror parity', () => {
    const anti = read('AlloFlowANTI.txt');
    const allNonSriJs = readdirSync(ROOT)
      .filter((f) => /^(packets|packet_).*\.js$/.test(f))
      .filter((f) => !f.includes('district-console') && !f.includes('district_console'))
      .filter((f) => !anti.includes('"' + f + '"') && !anti.includes("'" + f + "'") && !anti.includes(f + '?v='))
      .sort();

    let htmlModules = 0;
    let totalDocs = 0;
    const missingMain = [];
    const missingRmFc = [];

    for (const f of allNonSriJs) {
      const src = read(f);
      const lines = src.split(/\r?\n/);
      let docCount = 0;
      lines.forEach((l, i) => {
        if (/<!doctype html/i.test(l) && !/indexOf|test\(|replace\(|parsed\.documentElement/.test(l)) {
          docCount++;
          totalDocs++;
          const fwd = lines.slice(i, Math.min(lines.length, i + 120)).join('\n');
          const bwd = lines.slice(Math.max(0, i - 120), i + 1).join('\n');
          if (!/<main\b/i.test(fwd) && !/<\/main>/i.test(bwd)) {
            missingMain.push(`${f}:${i + 1}`);
          }
        }
      });
      if (docCount > 0) {
        htmlModules++;
        if (!/prefers-reduced-motion/i.test(src) || !/forced-colors/i.test(src)) {
          missingRmFc.push(f);
        }
      }
    }

    expect(htmlModules).toBeGreaterThanOrEqual(70);
    expect(totalDocs).toBeGreaterThanOrEqual(190);
    expect(missingMain, 'non-SRI JS HTML exports missing <main>').toEqual([]);
    expect(missingRmFc, 'non-SRI JS HTML export modules missing RM or FC').toEqual([]);

    // Spot-check key Wave 15 fixes (Frayer CSS RM/FC, pilot-kit fallbacks, math-routines page() conditional <main>)
    expect(read('packets-print-cards.js')).toContain('@media (forced-colors:active){body,.frayer-card,.frayer-quad,.frayer-center,.ws-header{background:Canvas;color:CanvasText;border-color:CanvasText}}');
    expect(read('packets-math-routines.js')).toContain('@media (forced-colors:active){body{background:Canvas;color:CanvasText}}');
    expect(read('packets-pilot-kit.js')).toContain('<main><h1>School Board Executive Deck');

    // 100% SHA-256 mirror parity across all 27 Wave 15 deliverables
    const wave15Files = [
      'packets-math-practice.js',
      'packets-math-routines.js',
      'packets-my-progress.js',
      'packets-packs.js',
      'packets-pictures.js',
      'packets-pilot-kit.js',
      'packets-projector.js',
      'packets_district_setup.js',
      'packets_literacy_desk_cards.js',
      'packets_pilot.js',
      'packets_print_di_scripts.js',
      'packets_sound_wall_card.js',
      'packets_story_trail.js',
      'packets-sel.js',
      'packets_handoff.js',
      'packets_pathway_powerup.js',
      'packets_decodable_studio.js',
      'packets_di_audio_refresher.js',
      'packets_iep_family.js',
      'packets_language_goals.js',
      'packets_reading_plan.js',
      'packets_reading_review.js',
      'packets_starter_packs.js',
      'packets-class.js',
      'packets_class_build.js',
      'packets_class_scan.js',
      'packets-print-cards.js',
    ];
    for (const f of wave15Files) {
      expect(sha(f), `mirror mismatch: ${f}`).toBe(sha(path.join('desktop', 'web-app', 'public', f)));
    }
  });

  it('24. Wave 16: 0 positive tabindex, 0 unlabeled HTML buttons/controls, 0 pure-DOM <table>/<th>/createElementNS(svg) a11y gaps, dynamic aria-modal, and 28-file mirror parity', () => {
    const anti = read('AlloFlowANTI.txt');
    const htmlFiles = readdirSync(ROOT)
      .filter((f) => /^packets.*\.html$/.test(f))
      .filter((f) => !f.includes('district-console'))
      .sort();
    const jsFiles = readdirSync(ROOT)
      .filter((f) => /^(packets|packet_).*\.js$/.test(f))
      .filter((f) => !f.includes('district-console') && !f.includes('district_console'))
      .filter((f) => !anti.includes('"' + f + '"') && !anti.includes("'" + f + "'") && !anti.includes(f + '?v='))
      .sort();

    // 1. Zero positive tabindex traps across all HTML pages and non-SRI JS modules
    const posTab = [];
    for (const f of [...htmlFiles, ...jsFiles]) {
      const lines = read(f).split(/\r?\n/);
      lines.forEach((l, i) => {
        if (/tabindex\s*=\s*["']?\s*[1-9]\d*/i.test(l) || /\.tabIndex\s*=\s*[1-9]\d*/.test(l) || /setAttribute\(\s*['"]tabindex['"]\s*,\s*['"][1-9]/i.test(l)) {
          posTab.push(`${f}:${i + 1}`);
        }
      });
    }
    expect(posTab, 'positive tabindex found').toEqual([]);

    // 2. Zero empty/symbol-only HTML <button> without aria-label
    const symBtns = [];
    for (const f of htmlFiles) {
      const src = read(f);
      const re = /<button\b([^>]*)>([\s\S]*?)<\/button>/gi;
      let m;
      while ((m = re.exec(src)) !== null) {
        const inner = m[2].replace(/<[^>]+>/g, '').replace(/&times;|&#215;/gi, '×').trim();
        if (!/\baria-label(?:ledby)?=/i.test(m[1]) && inner.length <= 3 && /^[^a-zA-Z0-9]*$|^x$/i.test(inner)) {
          symBtns.push(`${f}: <button${m[1].slice(0, 60)}>`);
        }
      }
    }
    expect(symBtns, 'empty or symbol-only HTML <button> missing aria-label').toEqual([]);

    // 3. Zero pure-DOM <table> missing caption/aria-label, zero pure-DOM <th> missing scope, zero pure-DOM <svg> missing a11y tag or focusable="false"
    const domTables = [];
    const domTh = [];
    const domSvgs = [];
    for (const f of jsFiles) {
      const lines = read(f).split(/\r?\n/);
      lines.forEach((l, i) => {
        if (/createElement\(\s*['"]table['"]\s*\)|\bel\(\s*['"]table['"]|\bmk\(\s*['"]table['"]|\bnode\(\s*['"]table['"]/i.test(l)) {
          const win = lines.slice(Math.max(0, i - 2), Math.min(lines.length, i + 18)).join('\n');
          if (!/caption|aria-label|aria-labelledby/i.test(win)) domTables.push(`${f}:${i + 1}`);
        }
        if (/createElement\(\s*['"]th['"]\s*\)|\bel\(\s*['"]th['"]|\bmk\(\s*['"]th['"]|\badd\([^,]+,\s*['"]th['"]/i.test(l)) {
          const win = lines.slice(Math.max(0, i - 2), Math.min(lines.length, i + 12)).join('\n');
          if (!/\bscope\b/i.test(win)) domTh.push(`${f}:${i + 1}`);
        }
        if (/createElementNS\([^)]+,\s*['"]svg['"]\s*\)/i.test(l)) {
          const win = lines.slice(Math.max(0, i - 2), Math.min(lines.length, i + 14)).join('\n');
          if (!/data:image\/svg/i.test(win)) {
            if (!/aria-hidden|aria-label|aria-labelledby|role['":=\s]+['"]img['"]/i.test(win)) domSvgs.push(`${f}:${i + 1}(no-a11y)`);
            if (!/focusable/i.test(win)) domSvgs.push(`${f}:${i + 1}(no-focusable)`);
          }
        }
      });
    }
    expect(domTables, 'pure-DOM <table> missing caption/aria-label').toEqual([]);
    expect(domTh, 'pure-DOM <th> missing scope').toEqual([]);
    expect(domSvgs, 'pure-DOM createElementNS(svg) missing a11y/focusable').toEqual([]);

    // 4. Dynamic dialog aria-modal guards
    expect((read('packets-stem-host.js').match(/setAttribute\('aria-modal', 'true'\)/g) || []).length).toBeGreaterThanOrEqual(4);
    expect(read('packets_story_trail.js')).toContain("dialog.setAttribute('role', 'dialog'); dialog.setAttribute('aria-modal', 'true');");

    // 5. 100% SHA-256 mirror parity across all 28 Wave 16 deliverables
    const wave16Files = [
      'packets-class.js',
      'packets-life-skills.js',
      'packets-manipulatives.js',
      'packets-math-practice.js',
      'packets-my-progress.js',
      'packets-print-cards.js',
      'packets-stem-lab.js',
      'packets-verify.js',
      'packets_coord_teach_studio.js',
      'packets_family_note.js',
      'packets_language_goals.js',
      'packets_math_teach_studio.js',
      'packets_ratio_teach_studio.js',
      'packets_week_planner.js',
      'packets-math-placement.js',
      'packet_comprehension_builder.js',
      'packet_grammar_builder.js',
      'packet_morphology_builder.js',
      'packets-pathway.js',
      'packets-sel.js',
      'packets-story-trail.js',
      'packets_fraction_teach_studio.js',
      'packets_pathway_minibooks.js',
      'packets_word_problem_teach_studio.js',
      'packets-stem-host.js',
      'packets_story_trail.js',
      'packets-cat.html',
      'packets-sound-check.html',
    ];
    for (const f of wave16Files) {
      expect(sha(f), `mirror mismatch: ${f}`).toBe(sha(path.join('desktop', 'web-app', 'public', f)));
    }
  });

  it('25. Wave 17: 0 duplicate HTML IDs, 0 dangling ARIA/label refs, 0 heading skips, 0 symbol-only HTML buttons, 0 JS <button> missing type=, storage guards, and 6-file mirror parity', () => {
    const anti = read('AlloFlowANTI.txt');
    const htmlFiles = readdirSync(ROOT)
      .filter((f) => /^packets.*\.html$/.test(f))
      .filter((f) => !f.includes('district-console'))
      .sort();
    const jsFiles = readdirSync(ROOT)
      .filter((f) => /^(packets|packet_).*\.js$/.test(f))
      .filter((f) => !f.includes('district-console') && !f.includes('district_console'))
      .filter((f) => !anti.includes('"' + f + '"') && !anti.includes("'" + f + "'") && !anti.includes(f + '?v='))
      .sort();

    const dupIds = [];
    const danglingRefs = [];
    const headingSkips = [];
    const htmlSymBtns = [];

    for (const f of htmlFiles) {
      const clean = read(f)
        .replace(/<script\b[\s\S]*?<\/script>/gi, '')
        .replace(/<style\b[\s\S]*?<\/style>/gi, '')
        .replace(/<!--[\s\S]*?-->/g, '');
      const idCounts = new Map();
      // Match attributes, excluding metadata such as data-sor-for and data-id.
      const idRe = /\sid\s*=\s*["']([^"']+)["']/gi;
      let m;
      while ((m = idRe.exec(clean)) !== null) idCounts.set(m[1], (idCounts.get(m[1]) || 0) + 1);
      for (const [id, cnt] of idCounts.entries()) {
        if (cnt > 1) dupIds.push(`${f}:${id}(${cnt})`);
      }

      const refRe = /\s(for|aria-labelledby|aria-describedby|aria-controls)\s*=\s*["']([^"']+)["']/gi;
      while ((m = refRe.exec(clean)) !== null) {
        for (const r of m[2].trim().split(/\s+/).filter(Boolean)) {
          if (!idCounts.has(r)) danglingRefs.push(`${f}: ${m[1]}="${r}"`);
        }
      }

      let prevLvl = 0;
      const hRe = /<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi;
      while ((m = hRe.exec(clean)) !== null) {
        const lvl = Number(m[1]);
        if (prevLvl > 0 && lvl > prevLvl + 1) headingSkips.push(`${f}: h${prevLvl}->h${lvl}`);
        prevLvl = lvl;
      }

      const bRe = /<button\b([^>]*)>([\s\S]*?)<\/button>/gi;
      while ((m = bRe.exec(clean)) !== null) {
        if (/\baria-label(?:ledby)?=/i.test(m[1])) continue;
        const decoded = m[2].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim()
          .replace(/&times;|&#215;/gi, '×').replace(/&divide;|&#247;/gi, '÷').replace(/&minus;|&#8722;/gi, '−')
          .replace(/&le;/gi, '≤').replace(/&ge;/gi, '≥').replace(/&ne;/gi, '≠')
          .replace(/&larr;/gi, '←').replace(/&rarr;/gi, '→').replace(/&uarr;/gi, '↑').replace(/&darr;/gi, '↓');
        if (decoded && /^[\s×÷−+≤≥≠√π←→↑↓▲▼◀▶✕✖«»⋯⋮?0-9./^()]+$/.test(decoded) && /[×÷−+≤≥≠√π←→↑↓▲▼◀▶✕✖«»⋯⋮?]/.test(decoded)) {
          htmlSymBtns.push(`${f}: "${decoded}"`);
        }
      }
    }

    expect(dupIds, 'duplicate HTML IDs').toEqual([]);
    expect(danglingRefs, 'dangling ARIA/label ID refs').toEqual([]);
    expect(headingSkips, 'HTML heading level skips').toEqual([]);
    expect(htmlSymBtns, 'HTML symbol/math buttons missing spoken aria-label').toEqual([]);

    // Zero JS createElement('button') or JS template <button> missing type= across all non-SRI JS modules
    const badJsBtns = [];
    for (const f of jsFiles) {
      const src = read(f);
      const lines = src.split(/\r?\n/);
      lines.forEach((l, i) => {
        if (/createElement\(\s*['"]button['"]\s*\)/i.test(l)) {
          const win = lines.slice(i, Math.min(lines.length, i + 10)).join('\n');
          if (!/\.type\s*=|setAttribute\(\s*['"]type['"]/i.test(win)) badJsBtns.push(`${f}:${i + 1}(dom)`);
        }
      });
      const re = /<button\b([^>]*)>/gi;
      let bm;
      while ((bm = re.exec(src)) !== null) {
        if (!/\btype\s*=/i.test(bm[1])) badJsBtns.push(`${f}(tpl)`);
      }
    }
    expect(badJsBtns, 'JS buttons missing explicit type=').toEqual([]);

    // 100% SHA-256 mirror parity across all 6 Wave 17 deliverables
    const wave17Files = [
      'packets-pathway.html',
      'packets-rti.html',
      'packets-literacy-cbm.html',
      'packets_reading_plan.js',
      'packets-math-pathway.js',
      'packets_story_trail.js',
    ];
    for (const f of wave17Files) {
      expect(sha(f), `mirror mismatch: ${f}`).toBe(sha(path.join('desktop', 'web-app', 'public', f)));
    }
  });

  it('26. Wave 18: VPAT 436-state parity, AlloPedia K-3 printable <main>+RM+FC, Symbol Runner FC CSS, and 5-file mirror parity', () => {
    const vpatHtml = read('packets-vpat.html');
    const vpatJs = read('packets-vpat.js');
    expect(vpatHtml).not.toMatch(/196 Packets states/);
    expect(vpatJs).not.toMatch(/196 Packets states/);
    expect(vpatHtml).toContain('436 Packets states');
    expect(vpatJs).toContain('436 Packets states including 4 Arabic RTL states');

    const apSrc = read('allopedia_k3_articles.js');
    expect(apSrc).toContain('<body><main>${sheet(art,opts.year)}');
    expect(apSrc).toContain('@media (prefers-reduced-motion:reduce)');
    expect(apSrc).toContain('@media (forced-colors:active)');

    const srSrc = read('packet_symbol_runner_builder.js');
    expect(srSrc).toContain('@media (forced-colors:active){body{background:Canvas;color:CanvasText}}');

    const wave18Files = [
      'packets-vpat.html',
      'packets-vpat.js',
      'packet_symbol_runner_builder.js',
      'allopedia_k3_articles.js',
    ];
    for (const f of wave18Files) {
      expect(sha(f), `mirror mismatch: ${f}`).toBe(sha(path.join('desktop', 'web-app', 'public', f)));
    }
  });
});
