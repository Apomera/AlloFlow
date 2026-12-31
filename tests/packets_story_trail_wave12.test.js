import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const trailEngine = require('../packets_story_trail.js');
const ROOT = process.cwd();

describe('Story Trail Wave 12 — Leg 1 (Interactive Balance Bar, Sequence Pattern Hopper & Extended Listening Question Contract)', () => {
  it('makes missing-balance Part-Part-Whole boxes interactive with zero answer leak and zero inline SVG style', () => {
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'http://localhost/packets-story-trail.html',
    });
    const doc = dom.window.document;
    const events = [];

    // 5 + ? = 12 (missing operand is 7 -> MUST NEVER appear in SVG text, aria-label, or announcements!)
    const svg = trailEngine.buildMathVisualSvg(doc, '5 + 7', 'missing', {
      missingSlot: 'b',
      onBalanceActivate: (roleId, desc) => events.push({ roleId, desc }),
    });
    expect(svg).toBeTruthy();
    expect(svg.getAttribute('data-st-math-kind')).toBe('missing-balance');
    expect(svg.getAttribute('aria-label')).toContain('whole 12');
    expect(svg.getAttribute('aria-label')).toContain('known part 5');
    expect(svg.getAttribute('aria-label')).not.toMatch(/\b7\b/);
    expect(svg.textContent).not.toMatch(/\b7\b/);
    expect(svg.outerHTML).not.toContain('style=');

    const boxes = [...svg.querySelectorAll('g.st-balance-box[data-st-balance-role]')];
    expect(boxes.map((b) => b.getAttribute('data-st-balance-role'))).toEqual(['whole', 'known', 'unknown']);
    expect(boxes[0].getAttribute('role')).toBe('button');
    expect(boxes[0].getAttribute('tabindex')).toBe('0');

    boxes[0].dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true }));
    expect(boxes.map((b) => b.getAttribute('data-st-balance-active'))).toEqual(['1', '0', '0']);
    expect(events[0].roleId).toBe('whole');
    expect(events[0].desc).toContain('Whole: 12');
    expect(events[0].desc).not.toMatch(/\b7\b/);

    boxes[1].dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(boxes.map((b) => b.getAttribute('data-st-balance-active'))).toEqual(['0', '1', '0']);
    expect(events[1].roleId).toBe('known');
    expect(events[1].desc).toContain('Known part: 5');
    expect(events[1].desc).not.toMatch(/\b7\b/);

    boxes[2].dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: ' ', bubbles: true }));
    expect(boxes.map((b) => b.getAttribute('data-st-balance-active'))).toEqual(['0', '0', '1']);
    expect(events[2].roleId).toBe('unknown');
    expect(events[2].desc).toContain('Unknown part: ?');
    expect(events[2].desc).not.toMatch(/\b7\b/);

    // Live Lighthouse Stop 3 math_missing Hint updates [data-st-math-counter="1"] cleanly without answer leak
    const host = doc.getElementById('host');
    const ctrl = trailEngine.mountStoryTrail(host, {
      initialConfig: {
        subject: 'math',
        words: '5 + 7, 4 + 9, 6 + 8, 3 + 8',
        stop1: 'brook',
        stop2: 'garden',
        stop3: 'lighthouse',
        seed: 'w12-bal-live',
      },
    });
    host.querySelector('[data-st-action="start-trail"]').click();
    let si = 0;
    let ti = 0;
    let curMissing = null;
    for (let g = 0; g < 50; g++) {
      const enter = host.querySelector('[data-st-action="enter-stop"]');
      if (enter) { enter.click(); si += 1; ti = 0; continue; }
      const next = host.querySelector('[data-st-action="next-trial"]');
      if (next) { next.click(); ti += 1; continue; }
      const tr = ctrl.getCurrentRun().scenes[si]?.trials[ti];
      if (tr && tr.activity === 'math_missing') { curMissing = tr; break; }
      const right = [...host.querySelectorAll('[data-st-choice]')].find((b) => tr && b.getAttribute('data-st-choice') === tr.target) || host.querySelector('[data-st-choice]');
      right.click();
    }
    expect(curMissing).toBeTruthy();
    host.querySelector('[data-st-action="show-hint"]').click();
    const knownBox = host.querySelector('.st-feedback-boxes [data-st-balance-role="known"]');
    const unknownBox = host.querySelector('.st-feedback-boxes [data-st-balance-role="unknown"]');
    expect(knownBox && unknownBox).toBeTruthy();
    unknownBox.dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true }));
    const counterText = host.querySelector('.st-feedback-boxes [data-st-math-counter="1"]').textContent;
    expect(counterText).toContain('Unknown');
    expect(counterText).not.toMatch(new RegExp('\\b' + curMissing.target + '\\b'));
  });

  it('makes Cora sequence pattern nodes interactive with jump-tracing counter, zero answer leak, and zero inline SVG style', () => {
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'http://localhost/packets-story-trail.html',
    });
    const host = dom.window.document.getElementById('host');
    const ctrl = trailEngine.mountStoryTrail(host, {
      initialConfig: {
        subject: 'math',
        story: 'cora',
        words: ['4+2', '6+3', '10+5', '6+2', '9+3', '15+5', '8+2', '12+3', '20+5', '14+2'],
        seed: 'w12-seq-live',
      },
    });
    host.querySelector('[data-st-action="start-trail"]').click();

    const board = host.querySelector('[data-st-board-kind="cora"]');
    expect(board).toBeTruthy();
    const seqSvg = board.querySelector('svg.st-build-picture');
    expect(seqSvg).toBeTruthy();
    expect(seqSvg.outerHTML).not.toContain('style=');

    const counter = board.querySelector('.st-seq-counter[data-st-seq-counter="1"]');
    expect(counter).toBeTruthy();

    const nodes = [...seqSvg.querySelectorAll('g.st-seq-node[data-st-seq-idx]')];
    expect(nodes.length).toBe(4);
    expect(nodes[0].getAttribute('role')).toBe('button');
    expect(nodes[0].getAttribute('tabindex')).toBe('0');

    const cur0 = ctrl.getCurrentRun().scenes[0].trials[0];
    nodes[0].dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true }));
    expect(nodes.map((n) => n.getAttribute('data-st-seq-active'))).toEqual(['1', '0', '0', '0']);
    expect(counter.textContent).toMatch(/^Step 1: \d+$/);

    nodes[1].dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(nodes.map((n) => n.getAttribute('data-st-seq-active'))).toEqual(['0', '1', '0', '0']);
    expect(counter.textContent).toMatch(/^Step 2: \d+ \(jump of \+\d+ from \d+\)$/);

    nodes[3].dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: ' ', bubbles: true }));
    expect(nodes.map((n) => n.getAttribute('data-st-seq-active'))).toEqual(['0', '0', '0', '1']);
    expect(counter.textContent).toContain('Mystery step (?)');
    expect(counter.textContent).not.toMatch(new RegExp('\\b' + cur0.target + '\\b'));
  });

  it('exports deduplicated LISTENING_EXT_QUESTION_LINES covering read4..9, math13..18, sentence10..15, and multistep with zero speechSynthesis tokens', () => {
    const lines = trailEngine.LISTENING_EXT_QUESTION_LINES;
    expect(Array.isArray(lines)).toBe(true);
    expect(lines.length).toBeGreaterThanOrEqual(100);
    expect(new Set(lines).size).toBe(lines.length);

    // Must not duplicate sentences already in packets_story_trail_listening.js (listeningQuestionScripts('all'))
    const baseSet = new Set(trailEngine.listeningQuestionScripts('all'));
    lines.forEach((s) => {
      expect(typeof s).toBe('string');
      expect(s.trim().length).toBeGreaterThan(2);
      expect(baseSet.has(s)).toBe(false);
    });

    // Spot-check coverage across read4..9, math13..18, sentence10..15, and multistep guide
    expect(lines).toContain(trailEngine.LISTENING_TEXT.multistep);
    expect(lines.some((s) => s.includes('felt panels help students hear'))).toBe(true);
    expect(lines.some((s) => s.includes('20 + 15 = 35 books on the cart'))).toBe(true);
    expect(lines.some((s) => s.includes('seed') || s.includes('sprout'))).toBe(true);

    const src = fs.readFileSync(path.join(ROOT, 'packets_story_trail.js'), 'utf8');
    expect(src).not.toMatch(/speechSynthesis/);
  });
});

describe('Story Trail Wave 12 — Leg 2 (getReviewGardenSummary & Cottage Home Review Garden Quick-Launch Card)', () => {
  it('computes accurate totalCount, dueCount, previewItems, and stageCounts in getReviewGardenSummary', () => {
    expect(trailEngine.getReviewGardenSummary(null)).toEqual({
      totalCount: 0,
      dueCount: 0,
      previewItems: [],
      stageCounts: { 0: 0, 1: 0, 2: 0 },
    });
    expect(trailEngine.getReviewGardenSummary({})).toEqual({
      totalCount: 0,
      dueCount: 0,
      previewItems: [],
      stageCounts: { 0: 0, 1: 0, 2: 0 },
    });

    const summary = trailEngine.getReviewGardenSummary({
      reviewGarden: [
        { subject: 'phonics', word: 'ship', due: '2020-01-01', stage: 0, title: 'Digraph Trail' },
        { subject: 'math', word: '5 + 7', due: '2020-01-01', stage: 1, title: 'Bridge Facts' },
        { subject: 'vocab', word: 'habitat', def: 'The natural home of a plant or animal.', due: '2020-01-01', stage: 2, title: 'Nature Words' },
        { subject: 'phonics', word: 'chin', due: '2020-01-01', stage: 0, title: 'Digraph Trail' },
        { subject: 'math', word: '8 + 6', due: '2099-12-31', stage: 1, title: 'Future Check' },
        { subject: 'phonics', word: 'shop', due: '2020-01-01', afterTrail: true, stage: 0, title: 'After Trail' },
        { subject: 'phonics', word: 'shut', due: '2020-01-01', stage: 3, title: 'Bloomed' },
      ],
    });
    expect(summary.totalCount).toBe(7);
    expect(summary.dueCount).toBe(4);
    expect(summary.stageCounts).toEqual({ 0: 3, 1: 2, 2: 1 });
    expect(summary.previewItems.length).toBe(3);
    expect(summary.previewItems.map((it) => it.label)).toEqual([
      'Word parts · ship',
      'Number patterns · 5 + 7',
      'Word study · habitat',
    ]);
    // Safe preview labels never leak math answers
    expect(summary.previewItems[1].label).not.toMatch(/\b12\b/);
  });

  it('hides .st-review-home-card when empty and renders/launches Review Garden directly when due items exist', () => {
    // 1. Fresh/empty cottage -> card MUST NOT render
    const domEmpty = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'http://localhost/packets-story-trail.html',
    });
    const hostEmpty = domEmpty.window.document.getElementById('host');
    trailEngine.mountStoryTrail(hostEmpty, {
      initialConfig: { subject: 'phonics', words: ['ship', 'chip', 'chin', 'shin'], seed: 'w12-rev-empty' },
    });
    expect(hostEmpty.querySelector('.st-review-home-card[data-st-review-home="1"]')).toBeNull();

    // 2. Cottage with 2 due items + 1 future item -> renders card with due=2 and opens Review Garden directly
    const domDue = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'http://localhost/packets-story-trail.html',
    });
    const docDue = domDue.window.document;
    domDue.window.localStorage.setItem(trailEngine.STORE_KEY, JSON.stringify({
      day: 3,
      reviewGarden: [
        { subject: 'phonics', word: 'ship', due: '2020-01-01', stage: 0, title: 'Digraph Trail' },
        { subject: 'math', word: '5 + 7', due: '2020-01-01', stage: 1, title: 'Bridge Facts' },
        { subject: 'phonics', word: 'chin', due: '2099-12-31', stage: 0, title: 'Tomorrow' },
      ],
    }));
    const hostDue = docDue.getElementById('host');
    trailEngine.mountStoryTrail(hostDue, {
      initialConfig: { subject: 'phonics', words: ['ship', 'chip', 'chin', 'shin'], seed: 'w12-rev-due' },
    });

    const card = hostDue.querySelector('.st-review-home-card[data-st-review-home="1"]');
    expect(card).toBeTruthy();
    expect(card.getAttribute('data-st-review-due')).toBe('2');
    expect(card.textContent).toContain('2 items ready to bloom in Review Garden');
    const previews = [...card.querySelectorAll('[data-st-review-preview]')];
    expect(previews.length).toBe(2);
    expect(card.textContent).not.toMatch(/\b12\b/);

    const openBtn = card.querySelector('.st-review-home-btn[data-st-open-review-home="1"]');
    expect(openBtn).toBeTruthy();
    expect(openBtn.textContent).toBe('Visit Review Garden');
    openBtn.click();

    const dlg = docDue.querySelector('dialog[open]');
    expect(dlg).toBeTruthy();
    expect(dlg.getAttribute('data-st-phase')).toBe('garden');
    expect(dlg.textContent).toContain('Review garden');

    // M15 & M98 invariants
    const src = fs.readFileSync(path.join(ROOT, 'packets_story_trail.js'), 'utf8');
    expect(src).not.toMatch(/speechSynthesis/);
    expect((src.match(/__stDefaultAudioRate\)\s*\|\|\s*1\);/g) || []).length).toBeGreaterThanOrEqual(3);
  });
});

describe('Story Trail Wave 12 — Phase 2 (128 Gemini Aoede listeningQuestionsExt Clips, Hear Question/Idea Wiring & Standalone Subsetting)', () => {
  it('bundles all 128 listeningQuestionsExt clips + marks inside packets_story_trail_listening_ext.js (< 8 MiB) matching LISTENING_EXT_QUESTION_LINES 100%', () => {
    const audioRe = /^data:audio\/(?:mpeg|mp3);base64,[A-Za-z0-9+/=]+$/i;
    const extPath = path.join(ROOT, 'packets_story_trail_listening_ext.js');
    expect(fs.statSync(extPath).size).toBeLessThan(8 * 1024 * 1024);

    const extPack = require(extPath);
    const kokoroBank = require(path.join(ROOT, 'packets_story_trail_kokoro_bank.js'));
    const expectedLines = trailEngine.LISTENING_EXT_QUESTION_LINES || [];
    expect(expectedLines).toHaveLength(128);
    expect(Object.keys(extPack.listeningQuestionsExt || {})).toHaveLength(128);
    expect(Object.keys(kokoroBank.listeningQuestionsExt || {})).toHaveLength(128);

    expectedLines.forEach((sent) => {
      expect(extPack.listeningQuestionsExt[sent], 'missing clip for: ' + sent).toMatch(audioRe);
      expect(Array.isArray(extPack.listeningQuestionsExtAt[sent])).toBe(true);
      expect(kokoroBank.listeningQuestionsExt[sent]).toBe(extPack.listeningQuestionsExt[sent]);
    });
  });

  it('plays pre-recorded Aoede clips for extended Listening Room questions & multistep Hear the idea, and subsets cleanly in standalone HTML with synced Wave 12 CSS', () => {
    const kokoroBank = require(path.join(ROOT, 'packets_story_trail_kokoro_bank.js'));
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'http://localhost/packets-story-trail.html',
    });
    const { window } = dom;
    const doc = window.document;
    const played = [];
    window.Audio = class FakeAudio {
      constructor(src) {
        this.src = src;
        this.playbackRate = 1;
        this.currentTime = 0;
      }
      play() {
        played.push(this.src);
        return Promise.resolve();
      }
      pause() {}
    };
    window.AlloPacketStoryTrailVoices = kokoroBank;

    const host = doc.getElementById('host');
    const ctrl = trailEngine.mountStoryTrail(host, {
      initialConfig: {
        subject: 'phonics',
        listening: 'read4',
        words: ['ship', 'chip', 'chin', 'shin'],
        seed: 'w12-lq-live',
      },
    });

    // 1. Extended passage read4 -> Hear question plays pre-recorded listeningQuestionsExt clip (not word-by-word fallback)
    host.querySelector('[data-st-action="listen-library"]').click();
    let dlg = doc.querySelector('dialog[open]');
    expect(dlg).toBeTruthy();
    const hearQ = dlg.querySelector('[data-st-practice="hear-question"]');
    expect(hearQ).toBeTruthy();
    const r4q1 = trailEngine.listeningTask('read4').data.questions[0][1];
    played.length = 0;
    hearQ.click();
    expect(played[0]).toBe(kokoroBank.listeningQuestionsExt[r4q1]);
    dlg.querySelector('[data-st-practice="close"]').click();
    ctrl.destroy();

    // 2. Multistep math13 -> Hear the idea plays pre-recorded multistep Aoede clip
    const host2 = doc.createElement('div');
    doc.body.appendChild(host2);
    const ctrl2 = trailEngine.mountStoryTrail(host2, {
      initialConfig: {
        subject: 'math',
        listening: 'math13',
        words: ['8 + 7', '15 - 6'],
        seed: 'w12-ms-idea',
      },
    });
    host2.querySelector('[data-st-action="listen-library"]').click();
    dlg = doc.querySelector('dialog[open]');
    const hearIdea = dlg.querySelector('[data-st-practice="listen-multistep"]');
    expect(hearIdea).toBeTruthy();
    played.length = 0;
    hearIdea.click();
    expect(played[0]).toBe(kokoroBank.listeningQuestionsExt[trailEngine.LISTENING_TEXT.multistep]);
    dlg.querySelector('[data-st-practice="close"]').click();
    ctrl2.destroy();

    // 3. Standalone offline HTML subsets ONLY active read4 listeningQuestionsExt sentences + synced Wave 12 CSS
    const saR4 = trailEngine.buildStandaloneStoryTrailHtml({
      subject: 'phonics',
      listening: 'read4',
      words: 'ship, chip, chin, shin',
      seed: 'w12-sa-r4',
    });
    expect(/speechSynthesis|SpeechSynthesisUtterance/.test(saR4)).toBe(false);
    expect(saR4).toContain('.st-balance-box');
    expect(saR4).toContain('.st-seq-node');
    expect(saR4).toContain('.st-review-home-card');
    const m = saR4.match(/window\.AlloPacketStoryTrailVoices=(\{.*?\});/);
    expect(m).toBeTruthy();
    const emb = JSON.parse(m[1]);
    expect(emb.listeningQuestionsExt).toBeTruthy();
    expect(emb.listeningQuestionsExt[r4q1]).toBe(kokoroBank.listeningQuestionsExt[r4q1]);
    expect(Object.keys(emb.listeningQuestionsExt).length).toBeLessThan(20);
  });
});
