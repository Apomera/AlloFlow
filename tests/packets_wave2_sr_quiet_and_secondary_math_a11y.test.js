// @vitest-environment jsdom
// Wave 2 Blind/Screen-Reader Accessibility: Universal srQuiet Auto-Audio/Chime Arbitration
// & Pure-DOM Text/Table Visual Model Disclosures across Restored Secondary Math Tools.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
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
});
