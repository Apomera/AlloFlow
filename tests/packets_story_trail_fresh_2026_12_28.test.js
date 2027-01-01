import { beforeAll, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { JSDOM } from 'jsdom';

const ROOT = process.cwd();
const read = (f) => readFileSync(resolve(ROOT, f), 'utf8');

function makeDom() {
  const dom = new JSDOM('<!doctype html><html><head></head><body><div id="app"></div></body></html>', {
    runScripts: 'outside-only',
    url: 'https://example.test/'
  });
  dom.window.eval(read('packets_story_trail.js'));
  return dom;
}

describe('Story Trail Wave 11 — Polish Wins & Fresh Expansions', () => {
  let dom;
  let win;
  let api;

  beforeAll(() => {
    dom = makeDom();
    win = dom.window;
    win.eval(read('packets_pathway_book_audio/steps_01_04.js'));
    win.eval(read('packets_story_trail_comp_reads.js'));
    api = win.AlloPacketStoryTrail;
  }, 60000);

  it('B1: computes dynamic frame-accurate karaoke timing for loaded 24 kHz staging packs and 22.05 kHz packs', () => {
    const bank = { words: {}, wordPacks: {} };
    api.adoptMinibookReads(win, bank);
    expect(bank.bookReads.read21).toHaveLength(4);
    const t21 = api.minibookTiming(win, bank, 'read21');
    expect(t21).toBeTruthy();
    expect(t21.sampleRate).toBe(24000);
    expect(t21.marks).toHaveLength(4);
    expect(t21.marks[0]).toBe(0);
    expect(t21.marks[1]).toBeGreaterThan(1.5);
    expect(t21.duration).toBeGreaterThan(t21.marks[3]);
    expect(t21.wordMarks).toHaveLength(4);
    expect(t21.wordMarks[0][0]).toBe(0);

    // Resolve karaoke token with dynamic timing
    const task21 = api.listeningTask('read21');
    const tok = api.resolveKaraokeTokenAtTime(task21, 0, 0.7, {
      marks: t21.marks,
      duration: t21.duration,
      wordMarks: t21.wordMarks
    });
    expect(tok).toBeGreaterThanOrEqual(1);
    expect(tok).toBeLessThan(6);

    // Verify 22.05 kHz (0x60 156B) frame support on synthetic MP3 frames
    const fake156 = Buffer.alloc(156 * 10, 0);
    for (let i = 0; i < 10; i++) {
      fake156[i * 156] = 0xff;
      fake156[i * 156 + 1] = 0xf3;
      fake156[i * 156 + 2] = 0x60;
      fake156[i * 156 + 3] = 0xc4;
    }
    const uri22 = 'data:audio/mpeg;base64,' + fake156.toString('base64');
    const fakeBank = { bookReads: { read21: [uri22, uri22, uri22, uri22] } };
    const t22 = api.minibookTiming(win, fakeBank, 'read21');
    expect(t22.sampleRate).toBe(22050);
    expect(t22.marks[1]).toBeCloseTo((10 + 12) * (576 / 22050), 2);
  });

  it('B2: offers an optional Simpler wording toggle on stretch passages read24 and read25 without mutating originals', () => {
    expect(api.SIMPLE_READ_SENTENCES.read24).toHaveLength(4);
    expect(api.SIMPLE_READ_SENTENCES.read25).toHaveLength(4);
    const orig24 = api.listeningTask('read24').data.sentences.slice();
    const d = makeDom();
    const host = d.window.document.getElementById('app');
    d.window.AlloPacketStoryTrail.mountStoryTrail(host, { initialConfig: { listening: 'read24' } });
    host.querySelector('[data-st-action="listen-library"]').click();
    const toggle = d.window.document.querySelector('[data-st-simple-words="1"]');
    expect(toggle).toBeTruthy();
    expect(toggle.getAttribute('aria-pressed')).toBe('false');
    expect(d.window.document.querySelector('[data-st-listen-line="0"]').textContent).toContain('Clear speech perception');
    toggle.click();
    expect(toggle.getAttribute('aria-pressed')).toBe('true');
    expect(d.window.document.querySelector('[data-st-listen-line="0"]').textContent).toContain('Clear speech matters most');
    // Original passage data must remain untouched
    expect(d.window.AlloPacketStoryTrail.listeningTask('read24').data.sentences).toEqual(orig24);
    toggle.click();
    expect(toggle.getAttribute('aria-pressed')).toBe('false');
    expect(d.window.document.querySelector('[data-st-listen-line="0"]').textContent).toContain('Clear speech perception');
  });

  it('B3: prunes unassigned reading passages and scenes in buildStandaloneStoryTrailHtml and executes cleanly offline', () => {
    const htmlAll = api.buildStandaloneStoryTrailHtml({ subject: 'phonics', words: ['cat', 'sat', 'mat'], listening: 'read-all' });
    const htmlEarly = api.buildStandaloneStoryTrailHtml({ subject: 'phonics', words: ['cat', 'sat', 'mat'], listening: 'read-early' });
    const htmlNone = api.buildStandaloneStoryTrailHtml({ subject: 'phonics', words: ['cat', 'sat', 'mat'], listening: '' });
    expect(htmlEarly.length).toBeLessThan(htmlAll.length - 150000);
    expect(htmlNone.length).toBeLessThan(htmlAll.length - 350000);
    // Both pruned exports execute cleanly offline
    const dNone = new JSDOM(htmlNone, { runScripts: 'dangerously', url: 'https://example.test/' });
    expect(dNone.window.document.querySelector('#st-student-app .st-shell')).toBeTruthy();
    const dEarly = new JSDOM(htmlEarly, { runScripts: 'dangerously', url: 'https://example.test/' });
    expect(dEarly.window.document.querySelector('#st-student-app .st-shell')).toBeTruthy();
  });

  it('C1: supports 4 rotating Village Seasons with auto calendar resolution and persistence', () => {
    expect(api.VILLAGE_SEASONS.map((s) => s.id)).toEqual(['spring', 'summer', 'autumn', 'winter']);
    expect(api.getActiveSeason('auto', new Date(2026, 3, 10)).id).toBe('spring');
    expect(api.getActiveSeason('auto', new Date(2026, 6, 15)).id).toBe('summer');
    expect(api.getActiveSeason('auto', new Date(2026, 9, 20)).id).toBe('autumn');
    expect(api.getActiveSeason('auto', new Date(2026, 0, 5)).id).toBe('winter');
    expect(api.getActiveSeason('autumn', new Date(2026, 0, 5)).id).toBe('autumn');

    const d = makeDom();
    const host = d.window.document.getElementById('app');
    const ctrl = d.window.AlloPacketStoryTrail.mountStoryTrail(host, {});
    host.querySelector('[data-st-season-pick="autumn"]').click();
    expect(host.querySelector('.st-shell').getAttribute('data-st-season')).toBe('autumn');
    expect(host.querySelector('[data-st-season-banner]').textContent).toContain('Autumn Harvest');
    expect(ctrl.getCottageState().seasonPref).toBe('autumn');
  });

  it('C2: runs Chapter 4+ Neighbor Crossovers and saves earned Village Friendship Stamps', () => {
    expect(api.CROSSOVER_QUESTS).toHaveLength(5);
    const d = makeDom();
    const host = d.window.document.getElementById('app');
    const ctrl = d.window.AlloPacketStoryTrail.mountStoryTrail(host, {});
    host.querySelector('[data-st-action="open-crossovers"]').click();
    expect(d.window.document.querySelectorAll('[data-st-crossover-pick]')).toHaveLength(5);
    // Complete all 3 questions + evidence check for the first crossover quest
    for (let step = 0; step < 4; step++) {
      const rightBtn = d.window.document.querySelector('[data-st-crossover-choice="correct"]');
      expect(rightBtn).toBeTruthy();
      rightBtn.click();
      const nextBtn = d.window.document.querySelector('[data-st-crossover-next="1"]');
      expect(nextBtn.hidden).toBe(false);
      nextBtn.click();
    }
    expect(d.window.document.querySelector('[data-st-crossover-complete="oren_cora"]')).toBeTruthy();
    expect(ctrl.getCottageState().crossovers).toContain('oren_cora');
  });

  it('C3: expands Math Stories to 18 (including 6 Two-step) and Sentence Builders to 15 (including 6 Evidence)', () => {
    expect(api.ALL_MATH_IDS).toHaveLength(18);
    expect(api.MATH_MULTISTEP_IDS).toEqual(['math13', 'math14', 'math15', 'math16', 'math17', 'math18']);
    expect(api.listeningIds('math-multistep')).toHaveLength(6);
    expect(api.ALL_SENTENCE_IDS).toHaveLength(15);
    expect(api.SENTENCE_EVIDENCE_IDS).toEqual(['sentence10', 'sentence11', 'sentence12', 'sentence13', 'sentence14', 'sentence15']);
    expect(api.listeningIds('sentence-evidence')).toHaveLength(6);
    expect(api.listeningIds('read-all')).toHaveLength(45);
    expect(api.LISTENING_TASKS).toHaveLength(78);
    expect(new Set(api.LISTENING_TASKS.map(t => t.id))).toEqual(
      new Set([...api.listeningIds('read-all'), ...api.ALL_MATH_IDS, ...api.ALL_SENTENCE_IDS]));
    // Every new math story renders a painted scene cleanly
    for (const id of api.MATH_MULTISTEP_IDS) {
      const t = api.listeningTask(id);
      const svg = api.buildMathStoryScene(win.document, t, false);
      expect(svg && svg.tagName.toLowerCase()).toBe('svg');
      expect(api.LISTENING_TEXT[id]).toBeTruthy();
    }
    // Every new sentence task has prompt text and mapped scene
    for (const id of api.SENTENCE_EVIDENCE_IDS) {
      expect(api.listeningTask(id)).toBeTruthy();
      expect(api.LISTENING_TEXT[id]).toBeTruthy();
    }
    expect(api.SENTENCE_TOPIC_MAP).toHaveLength(15);
  });

  it('C4: provides zero-PII Postcard from the Trail creator with strict-CSP printable HTML and XSS escaping', () => {
    const d = makeDom();
    const host = d.window.document.getElementById('app');
    const ctrl = d.window.AlloPacketStoryTrail.mountStoryTrail(host, {});
    host.querySelector('[data-st-action="open-postcard-studio"]').click();
    const ta = d.window.document.querySelector('[data-st-postcard-caption="1"]');
    expect(ta).toBeTruthy();
    ta.value = 'Saw a bright green frog by the quiet pond!';
    ta.dispatchEvent(new d.window.Event('input'));
    d.window.document.querySelector('[data-st-postcard-save="1"]').click();
    expect(ctrl.getCottageState().postcards).toHaveLength(1);
    expect(ctrl.getCottageState().postcards[0].caption).toContain('bright green frog');

    const html = api.buildPrintableTrailPostcardHtml({ scene: 'lighthouse', caption: '<script>alert(1)</script> Beacon glowed bright.' }, win.document, { seasonPref: 'winter' });
    expect(html).toContain("script-src 'none'");
    expect(html).not.toContain('<script>');
    expect(html).toContain('&lt;script&gt;');
    expect(html).toContain('Winter Hearth');
    expect(html).toContain('Zero student personal data');
  });

  it('C5: generates a strict-CSP zero-PII 4-panel half-fold Family Read-Together pocket mini-booklet', () => {
    const html = api.buildPrintableZineHtml('read24', win.document, { simpleWording: true });
    expect(html).toContain("default-src 'none'; script-src 'none'");
    expect(html).not.toContain('<script');
    expect(html).toContain('data-st-printable-zine="1"');
    expect(html).toContain('data-st-zine-panel="1"');
    expect(html).toContain('data-st-zine-panel="2"');
    expect(html).toContain('data-st-zine-panel="3"');
    expect(html).toContain('data-st-zine-panel="4"');
    expect(html).toContain('Clear speech matters most');
    expect(html).toContain('Zero student personal data');
  });
});
