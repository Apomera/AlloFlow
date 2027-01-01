// 2026-12-18: WCAG 2.1.4 shortcut toggle across all 14 standalone teach studios,
// Week Planner -> math_check/orf #learners= forwarding, and Phonics Maker classroom recipes.
import { afterEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { TextDecoder, TextEncoder } from 'node:util';
import vm from 'node:vm';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const CORE = require('../packets_teach_studio_core.js');
const WeekPlanner = require('../packets_week_planner.js');
const read = (file) => readFileSync(file, 'utf8');
const opened = [];

afterEach(() => {
  while (opened.length) {
    try { opened.pop().close(); } catch (_) {}
  }
});

const STUDIO_JS = [
  'packets_area_model_teach_studio.js',
  'packets_balance_teach_studio.js',
  'packets_chain_teach_studio.js',
  'packets_fluency_teach_studio.js',
  'packets_fraction_teach_studio.js',
  'packets_math_teach_studio.js',
  'packets_morphology_teach_studio.js',
  'packets_number_line_teach_studio.js',
  'packets_place_value_teach_studio.js',
  'packets_sentence_teach_studio.js',
  'packets_spelling_teach_studio.js',
  'packets_time_teach_studio.js',
  'packets_vocab_teach_studio.js',
  'packets_word_problem_teach_studio.js',
];

describe('WCAG 2.1.4 shortcut toggle across all 14 standalone teach studios', () => {
  it('mounts idempotently via CORE and wires mountShortcutToggle + isSingleKeyDisabled after Escape in all 14 studios', () => {
    const dom = new JSDOM('<div id="tools"></div>');
    const doc = dom.window.document;
    opened.push(dom.window);
    const first = CORE.mountShortcutToggle(doc, doc.getElementById('tools'));
    const second = CORE.mountShortcutToggle(doc, doc.getElementById('tools'));
    expect(first).toBeTruthy();
    expect(second).toBe(first);
    expect(doc.querySelectorAll('[data-studio-disable-shortcuts="1"]')).toHaveLength(1);
    expect(CORE.isSingleKeyDisabled(doc)).toBe(false);
    first.checked = true;
    expect(CORE.isSingleKeyDisabled(doc)).toBe(true);

    // Story Trail handoff helper (valid, empty, oversized)
    const stHref = CORE.buildStoryTrailHandoffHref({ subject: 'phonics', title: 'Chain Lab', seed: 'studio-4', words: ['ship', 'chip'] });
    expect(stHref).toBe('packets-story-trail.html#subject=phonics&title=Chain%20Lab&seed=studio-4&words=ship%2C%20chip');
    expect(CORE.buildStoryTrailHandoffHref({ subject: 'phonics', words: [] })).toBe('');
    expect(CORE.buildStoryTrailHandoffHref({ subject: 'vocab', words: Array.from({ length: 24 }, (_, i) => 'w'.repeat(160) + i) })).toBe('');

    for (const file of STUDIO_JS) {
      const src = read(file);
      expect(src, file + ' mounts toggle').toContain('CORE.mountShortcutToggle(');
      const escIdx = src.indexOf('CORE.wireBoardEscapeFocus(');
      const disIdx = src.indexOf('if (CORE.isSingleKeyDisabled(doc)) return;');
      expect(escIdx, file + ' has Escape').toBeGreaterThan(-1);
      expect(disIdx, file + ' checks disabled after Escape').toBeGreaterThan(escIdx);
    }
  });

  it('suppresses bare single-key shortcuts while keeping Escape + focus restoration active in chain and vocab studios', () => {
    const cases = [
      {
        html: 'packets-chain-teach.html',
        scripts: ['packets-page.js', 'packets_station_bilingual.js', 'packets_handoff.js', 'packets_family_note.js', 'packets_teach_studio_core.js', 'packets_chain_teach_studio.js'],
        prefix: 'wc',
      },
      {
        html: 'packets-vocab-teach.html',
        scripts: ['packets-page.js', 'packets_vocab_bank_en.js', 'packets_station_bilingual.js', 'packets_handoff.js', 'packets_family_note.js', 'packets_teach_studio_core.js', 'packets_vocab_teach_studio.js'],
        prefix: 'vt',
      },
    ];
    for (const c of cases) {
      const dom = new JSDOM(read(c.html), { url: 'https://packets.test/' + c.html, runScripts: 'outside-only' });
      const w = dom.window;
      const d = w.document;
      opened.push(w);
      w.TextEncoder = TextEncoder;
      w.TextDecoder = TextDecoder;
      const ctx = dom.getInternalVMContext();
      for (const s of c.scripts) vm.runInContext(read(s), ctx, { filename: s });

      const chk = d.querySelector('[data-studio-disable-shortcuts="1"]');
      expect(chk, c.html).toBeTruthy();

      const trailLink = d.querySelector('[data-builder-action="open-story-trail"]');
      expect(trailLink, c.html + ' mounts Story Trail link').toBeTruthy();
      const expectedSubj = c.prefix === 'vt' ? 'vocab' : 'phonics';
      expect(trailLink.getAttribute('href'), c.html).toContain('packets-story-trail.html#subject=' + expectedSubj);

      d.getElementById(c.prefix + '-start').click();
      // Enabled: bare b toggles board mode
      d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'b', bubbles: true }));
      expect(d.body.classList.contains(c.prefix + '-board-mode'), c.html + ' b on').toBe(true);

      // Disabled: Escape still exits board mode & returns focus
      chk.checked = true;
      d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      expect(d.body.classList.contains(c.prefix + '-board-mode'), c.html + ' Escape').toBe(false);
      expect(d.activeElement?.id, c.html + ' focus').toBe(c.prefix + '-board-toggle');

      // Disabled: bare b and Space do nothing
      d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'b', bubbles: true }));
      d.dispatchEvent(new w.KeyboardEvent('keydown', { key: ' ', bubbles: true }));
      expect(d.body.classList.contains(c.prefix + '-board-mode'), c.html + ' b off').toBe(false);
    }
  });
});

describe('Week Planner -> math_check & orf #learners= forwarding', () => {
  it('emits #learners= on math_check and orf links and consumes/clears them safely on arrival', () => {
    expect(WeekPlanner.STUDIO_MAP.math_check.learners).toBe(true);
    expect(WeekPlanner.STUDIO_MAP.orf.learners).toBe(true);
    expect(WeekPlanner.STUDIO_MAP.story_trail).toBeTruthy();
    const stCell = WeekPlanner.resolveCellAction('story_trail', ['BlueFox'], ['ship', 'chip']);
    expect(stCell.href).toBe('packets-story-trail.html#words=ship%2Cchip');

    const mc = WeekPlanner.resolveCellAction('math_check', ['BlueFox', 'RedPanda'], ['marsh']);
    expect(mc.href).toBe('packets-check.html#learners=BlueFox%2CRedPanda');
    const orf = WeekPlanner.resolveCellAction('orf', ['BlueFox', 'RedPanda'], ['marsh']);
    expect(orf.href).toBe('packets-literacy-cbm.html#learners=BlueFox%2CRedPanda');

    // packets-check.html consumes #learners= and clears hash
    const chkDom = new JSDOM(read('packets-check.html'), {
      url: 'https://packets.test/packets-check.html#learners=BlueFox%2CRedPanda',
      runScripts: 'outside-only',
    });
    opened.push(chkDom.window);
    const chkCtx = chkDom.getInternalVMContext();
    chkDom.window.TextEncoder = TextEncoder;
    chkDom.window.TextDecoder = TextDecoder;
    const chkScripts = [...chkDom.window.document.querySelectorAll('script[src]')].map((s) => s.getAttribute('src'));
    for (const s of chkScripts) vm.runInContext(read(s), chkCtx, { filename: s });
    expect(chkDom.window.document.getElementById('f-batch-names').value).toBe('BlueFox\nRedPanda');
    expect(chkDom.window.location.hash).toBe('');

    // packets-literacy-cbm.html consumes first code name & preserves other hash params
    const cbmDom = new JSDOM(read('packets-literacy-cbm.html'), {
      url: 'https://packets.test/packets-literacy-cbm.html#kind=ORF&learners=BlueFox%2CRedPanda',
      runScripts: 'outside-only',
    });
    opened.push(cbmDom.window);
    const cbmCtx = cbmDom.getInternalVMContext();
    const cbmScripts = [...cbmDom.window.document.querySelectorAll('script[src]')].map((s) => s.getAttribute('src'));
    for (const s of cbmScripts) vm.runInContext(read(s), cbmCtx, { filename: s });
    expect(cbmDom.window.document.getElementById('f-lit-learner').value).toBe('BlueFox');
    expect(cbmDom.window.location.hash).toBe('#kind=ORF');
  });
});

describe('Phonics Maker Quick-Start Classroom Recipes strip', () => {
  it('mounts #make-quick-recipes above #quick and updates real form controls on click', async () => {
    const SOUND_URLS = ['audio_bank/phonemes.json', 'audio_bank/isolation.json', 'audio_bank/instructions.json', 'word_audio_kokoro_bank.json', 'audio_bank_kokoro.json'];
    const tiny = (p) => 'data:audio/webm;base64,' + Buffer.from('clip ' + p).toString('base64');
    const shrink = (v, p) => typeof v === 'string' ? (v.startsWith('data:audio') ? tiny(p) : v)
      : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, inner]) => [k, shrink(inner, p + '/' + k)])) : v;
    const SOUNDS = Object.fromEntries(SOUND_URLS.map((url) => {
      const text = read(url);
      return [url, JSON.stringify(shrink(JSON.parse(text.charCodeAt(0) === 0xFEFF ? text.slice(1) : text), url))];
    }));

    const dom = new JSDOM(read('packets-make.html'), {
      url: 'https://packets.test/packets-make.html',
      runScripts: 'outside-only',
      pretendToBeVisual: true,
    });
    const w = dom.window;
    const d = w.document;
    opened.push(w);
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    w.fetch = async (url, init) => {
      const body = SOUNDS[url];
      if (init || !body) return { ok: false, status: 404, headers: { get: () => null }, text: async () => '' };
      return { ok: true, status: 200, headers: { get: () => null }, text: async () => body };
    };
    w.OfflineAudioContext = class {
      constructor(_ch, len) { this.length = len; this.destination = {}; }
      decodeAudioData(buf, done) { done({ duration: 0.004, bytes: new Uint8Array(buf) }); }
      createBufferSource() { return { connect() {}, start() {}, set buffer(_v) {} }; }
      startRendering() { return Promise.resolve({ getChannelData: () => new Float32Array(this.length) }); }
    };
    w.Blob = class { constructor(parts, opts) { this.body = parts.join(''); this.type = opts && opts.type; this.size = Buffer.byteLength(this.body); } };
    w.URL.createObjectURL = () => 'blob:https://packets.test/1';
    w.URL.revokeObjectURL = () => {};
    w.HTMLElement.prototype.scrollIntoView = function () {};
    for (const s of [...d.querySelectorAll('script[src]')].map((el) => el.getAttribute('src'))) {
      w.eval(read(s));
    }

    for (let i = 0; i < 600; i++) {
      if (d.getElementById('make-quick-recipes')) break;
      await new Promise((resolve) => setTimeout(resolve, 20));
    }
    const strip = d.getElementById('make-quick-recipes');
    expect(strip, d.getElementById('load-problem-text')?.textContent || 'timed out waiting for openPage').toBeTruthy();
    expect(strip.nextElementSibling?.id).toBe('quick');

    const btns = [...strip.querySelectorAll('[data-class-recipe]')];
    expect(btns.map((b) => b.getAttribute('data-class-recipe'))).toEqual([
      'cvc-blending-10',
      'digraphs-dynamic-script',
      'silent-e-spelling',
      'quick-5-word-check',
    ]);

    // Click Digraphs Dynamic Check + Script
    strip.querySelector('[data-class-recipe="cvc-blending-10"]').click();
    expect(d.getElementById('quick-words').textContent).toContain('10 words, about 30 questions, about 15 minutes');
    strip.querySelector('[data-class-recipe="silent-e-spelling"]').click();
    expect(d.getElementById('quick-words').textContent).toMatch(/\be?\w+e, \w+e, \w+e, \w+e… · 10 words/);
    strip.querySelector('[data-class-recipe="digraphs-dynamic-script"]').click();
    expect(d.querySelector('input[name="help-mode"][value="dynamic"]').checked).toBe(true);
    expect(d.getElementById('f-count').value).toBe('10');
    expect(strip.querySelector('[data-class-recipe="digraphs-dynamic-script"]').getAttribute('aria-pressed')).toBe('true');
    expect(d.getElementById('make-quick-recipes-status').textContent).toContain('Digraphs Dynamic Check + Script');

    // Click Quick 5-Word Check
    strip.querySelector('[data-class-recipe="quick-5-word-check"]').click();
    expect(d.querySelector('input[name="help-mode"][value="check"]').checked).toBe(true);
    expect(d.getElementById('f-count').value).toBe('5');
    expect(d.getElementById('quick-words').textContent).toContain('5 words, about 15 questions, about 8 minutes');
    expect(strip.querySelector('[data-class-recipe="digraphs-dynamic-script"]').getAttribute('aria-pressed')).toBe('false');
    expect(strip.querySelector('[data-class-recipe="quick-5-word-check"]').getAttribute('aria-pressed')).toBe('true');
  }, 30000);
});
