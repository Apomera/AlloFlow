import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(__dirname, '..');
const read = (f) => readFileSync(path.join(ROOT, f), 'utf8');

const powerUp = require(path.join(ROOT, 'packets_pathway_powerup.js'));
const engine = require(path.join(ROOT, 'packets_pathway_engine.js'));

const BRITISH = /practis|standardis|licence|colour|\bmarking\b|\bmarked\b|\btick(?:ed|s)?\b|USB stick|\bwhilst\b|\bmaths\b|favour|behaviour|\bcentre\b/i;
const PROMISES = /\b(?:safe|safely|safety|safer|unsafe|secure|securely|security|insecure|guarantee[ds]?|certifi(?:ed|cation)|compliant|compliance|tamper-?proof|trusted|bulletproof)\b/i;
const JUDGING = /at grade level|at[- ]risk|\bnormal\b|below benchmark|\bnorms?\b|\bnormed\b|\bnational(?:ly)?\b|percentile|\bproficien|\bdeficit|\bfailing\b/i;
const GRADE_LABEL = /\b(?:grade|gr\.?)\s*\d|\b\d+(?:st|nd|rd|th)\s+grade\b|\bgrades?\s+\d/i;
const UNSAFE_SINK_RE = /\b(innerHTML|outerHTML|insertAdjacentHTML|document\.write|eval\s*\(|new\s+Function)/;

function bootCbmDom(options = {}) {
  const html = read('packets-literacy-cbm.html');
  const createdUrls = [];
  const revokedUrls = [];
  let stoppedTracks = 0;
  let recorderInstances = 0;
  const dom = new JSDOM(html, {
    url: options.url || 'https://packets.test/packets-literacy-cbm.html',
    runScripts: 'outside-only',
    pretendToBeVisual: true,
    beforeParse(w) {
      w.Blob = class FakeBlob {
        constructor(parts, opts) {
          this.parts = parts;
          this.type = opts && opts.type ? opts.type : '';
          this.size = parts.reduce((acc, p) => acc + String(p || '').length, 0);
        }
      };
      w.URL.createObjectURL = (blob) => {
        const u = 'blob:cbm-rec-' + (createdUrls.length + 1);
        createdUrls.push({ url: u, blob });
        return u;
      };
      w.URL.revokeObjectURL = (u) => {
        revokedUrls.push(u);
      };
      if (options.mockRecorder === 'ok') {
        Object.defineProperty(w.navigator, 'mediaDevices', {
          configurable: true,
          value: {
            getUserMedia: () => Promise.resolve({
              getTracks: () => [{
                stop() { stoppedTracks += 1; },
              }],
            }),
          },
        });
        w.MediaRecorder = class FakeMediaRecorder {
          static isTypeSupported() { return true; }
          constructor(stream, opts) {
            this.stream = stream;
            this.mimeType = (opts && opts.mimeType) || 'audio/webm';
            this.state = 'inactive';
            this.ondataavailable = null;
            this.onstop = null;
            this.onerror = null;
            recorderInstances += 1;
          }
          start() {
            this.state = 'recording';
            if (typeof this.ondataavailable === 'function') {
              this.ondataavailable({ data: { size: 512, chunk: 'pcm-frame' } });
            }
          }
          stop() {
            if (this.state === 'inactive') return;
            this.state = 'inactive';
            if (typeof this.onstop === 'function') this.onstop();
          }
        };
      } else if (options.mockRecorder === 'denied') {
        Object.defineProperty(w.navigator, 'mediaDevices', {
          configurable: true,
          value: {
            getUserMedia: () => Promise.reject(Object.assign(new Error('Permission denied'), { name: 'NotAllowedError' })),
          },
        });
        w.MediaRecorder = class FakeMediaRecorder {
          constructor() {}
          start() {}
          stop() {}
        };
      } else if (options.mockRecorder === 'unsupported') {
        Object.defineProperty(w.navigator, 'mediaDevices', { configurable: true, value: undefined });
        w.MediaRecorder = undefined;
      }
      w.HTMLMediaElement.prototype.pause = () => {};
      w.HTMLMediaElement.prototype.load = () => {};
    },
  });
  const w = dom.window;
  const d = w.document;
  for (const s of d.querySelectorAll('script[src]')) {
    w.eval(read(s.getAttribute('src')));
  }
  return {
    dom,
    w,
    d,
    createdUrls,
    revokedUrls,
    getStoppedTracks: () => stoppedTracks,
    getRecorderInstances: () => recorderInstances,
  };
}

const flushMicrotasks = () => new Promise((resolve) => setTimeout(resolve, 10));

describe('Reading Wave C — Boost CBM 18 Seasonal ORF Benchmarks + Private In-Memory MediaRecorder', () => {
  it('provides 18 original Fall/Winter/Spring ORF benchmark passages for Grades 1-6 with exact word counts, Lexile calibration, and Hasbrouck & Tindal 50th pct targets', () => {
    const ctx = bootCbmDom();
    try {
      const bm = ctx.w.AlloLitCbmBenchmarks;
      expect(bm).toBeTruthy();
      expect(bm.PASSAGES).toHaveLength(18);

      const expectedTargets = {
        '1': { Fall: 29, Winter: 29, Spring: 60 },
        '2': { Fall: 50, Winter: 84, Spring: 100 },
        '3': { Fall: 83, Winter: 97, Spring: 112 },
        '4': { Fall: 94, Winter: 120, Spring: 133 },
        '5': { Fall: 121, Winter: 133, Spring: 146 },
        '6': { Fall: 132, Winter: 145, Spring: 146 },
      };

      const seenIds = new Set();
      const seenTitles = new Set();
      for (const grade of ['1', '2', '3', '4', '5', '6']) {
        const byGrade = bm.getByGrade(grade);
        expect(byGrade, `Grade ${grade}`).toHaveLength(3);
        expect(byGrade.map((p) => p.season)).toEqual(['Fall', 'Winter', 'Spring']);
        expect(byGrade.map((p) => p.form)).toEqual(['A', 'B', 'C']);

        for (const p of byGrade) {
          expect(seenIds.has(p.id)).toBe(false);
          seenIds.add(p.id);
          expect(seenTitles.has(p.title)).toBe(false);
          seenTitles.add(p.title);
          const actualWords = p.text.trim().split(/\s+/).filter(Boolean).length;
          expect(p.wordCount).toBe(actualWords);
          expect(actualWords).toBeGreaterThanOrEqual(70);
          expect(p.lexile).toMatch(/^\d{3,4}L$/);
          expect(p.hasbrouckTindal50th).toBe(expectedTargets[grade][p.season]);
          expect(p.questions).toHaveLength(3);
        }
      }

      // Verify Grade 6 Spring loads cleanly inside the live tap-to-score grid and displays Lexile + H&T 50th pct target
      const gradeSel = ctx.d.getElementById('f-lit-grade');
      const formSel = ctx.d.getElementById('f-lit-form');
      expect([...gradeSel.options].map((o) => o.value)).toEqual(expect.arrayContaining(['1', '2', '3', '4', '5', '6']));

      gradeSel.value = '6';
      gradeSel.dispatchEvent(new ctx.w.Event('change', { bubbles: true }));
      formSel.value = 'C';
      formSel.dispatchEvent(new ctx.w.Event('change', { bubbles: true }));

      const g6Spring = bm.findPassage('6', 'C');
      expect(ctx.d.querySelectorAll('#lit-cbm-live-grid button[data-lit-idx]')).toHaveLength(g6Spring.wordCount);
      expect(ctx.d.getElementById('lit-cbm-info').textContent).toContain('1050L');
      expect(ctx.d.getElementById('lit-cbm-info').textContent).toContain('146 WCPM');
      expect(ctx.d.getElementById('lit-cbm-live-summary').textContent).toContain('Hasbrouck & Tindal 50th pct');
      expect(ctx.d.getElementById('lit-cbm-live-summary').textContent).toContain('146 WCPM');

      // Copy & CSP checks on packets-literacy-cbm.{html,js}
      const cbmHtml = read('packets-literacy-cbm.html');
      expect(cbmHtml).toContain("connect-src 'none'");
      expect(cbmHtml).toMatch(/media-src 'self'(?: data:)? blob:/);
      expect(cbmHtml).not.toMatch(/<script(?![^>]*\bsrc=)|<style\b|\son[a-z]+\s*=|\sstyle\s*=/i);
      expect(cbmHtml).not.toMatch(/https?:\/\//i);
      expect(read('packets-literacy-cbm.js')).not.toMatch(UNSAFE_SINK_RE);
      expect(read('packets-literacy-cbm.js')).not.toMatch(BRITISH);
    } finally {
      ctx.w.close();
    }
  });

  it('runs Private In-Memory MediaRecorder beside the WCPM timer and revokes blob URLs + stops tracks on Clear, Reset, New Passage, Record Again, pagehide, and visibilitychange with zero storage/upload', async () => {
    const ctx = bootCbmDom({ mockRecorder: 'ok' });
    try {
      const { w, d } = ctx;
      const micToggle = d.getElementById('f-lit-record-mic');
      const startBtn = d.getElementById('lit-cbm-timer-start');
      const pauseBtn = d.getElementById('lit-cbm-timer-pause');
      const clearRecBtn = d.getElementById('lit-cbm-rec-clear');
      const recAgainBtn = d.getElementById('lit-cbm-rec-again');
      const resetBtn = d.getElementById('lit-cbm-timer-reset');
      const audioEl = d.getElementById('lit-cbm-rec-audio');

      // 1. Toggle on -> start WCPM timer -> pause -> blob playback created in memory only
      micToggle.checked = true;
      micToggle.dispatchEvent(new w.Event('change', { bubbles: true }));
      startBtn.click();
      await flushMicrotasks();
      expect(w.AlloLitCbmRecorder.getState().recording).toBe(true);

      pauseBtn.click();
      expect(w.AlloLitCbmRecorder.getState().recording).toBe(false);
      expect(w.AlloLitCbmRecorder.getState().hasBlobUrl).toBe(true);
      expect(audioEl.hidden).toBe(false);
      expect(audioEl.src).toBe('blob:cbm-rec-1');
      expect(ctx.getStoppedTracks()).toBeGreaterThanOrEqual(1);

      // Zero storage writes for audio!
      expect(w.localStorage.length).toBe(0);
      expect(w.sessionStorage.length).toBe(0);

      // 2. Clear Recording button revokes blob URL
      clearRecBtn.click();
      expect(ctx.revokedUrls).toContain('blob:cbm-rec-1');
      expect(w.AlloLitCbmRecorder.getState().hasBlobUrl).toBe(false);
      expect(w.AlloLitCbmRecorder.getState().lastClearReason).toBe('clear');
      expect(audioEl.hidden).toBe(true);

      // 3. Record Again revokes previous blob before capturing new clip (stopped via Stop Mic)
      startBtn.click();
      await flushMicrotasks();
      pauseBtn.click();
      expect(audioEl.src).toBe('blob:cbm-rec-2');
      recAgainBtn.click();
      await flushMicrotasks();
      expect(ctx.revokedUrls).toContain('blob:cbm-rec-2');
      d.getElementById('lit-cbm-rec-stop').click();
      expect(audioEl.src).toBe('blob:cbm-rec-3');

      // 4. Reset timer purges clip
      resetBtn.click();
      expect(ctx.revokedUrls).toContain('blob:cbm-rec-3');
      expect(w.AlloLitCbmRecorder.getState().lastClearReason).toBe('reset');

      // 5. New Passage purges clip
      startBtn.click();
      await flushMicrotasks();
      pauseBtn.click();
      expect(audioEl.src).toBe('blob:cbm-rec-4');
      const gradeSel = d.getElementById('f-lit-grade');
      gradeSel.value = '4';
      gradeSel.dispatchEvent(new w.Event('change', { bubbles: true }));
      expect(ctx.revokedUrls).toContain('blob:cbm-rec-4');
      expect(w.AlloLitCbmRecorder.getState().lastClearReason).toBe('passage');

      // 6. visibilitychange (hidden) purges clip
      startBtn.click();
      await flushMicrotasks();
      pauseBtn.click();
      expect(audioEl.src).toBe('blob:cbm-rec-5');
      Object.defineProperty(d, 'hidden', { configurable: true, value: true });
      Object.defineProperty(d, 'visibilityState', { configurable: true, value: 'hidden' });
      d.dispatchEvent(new w.Event('visibilitychange'));
      expect(ctx.revokedUrls).toContain('blob:cbm-rec-5');
      expect(w.AlloLitCbmRecorder.getState().lastClearReason).toBe('visibilitychange');

      // Restore visibility & verify 7. pagehide purges active recording + clip
      Object.defineProperty(d, 'hidden', { configurable: true, value: false });
      Object.defineProperty(d, 'visibilityState', { configurable: true, value: 'visible' });
      startBtn.click();
      await flushMicrotasks();
      pauseBtn.click();
      expect(audioEl.src).toBe('blob:cbm-rec-6');
      w.dispatchEvent(new w.Event('pagehide'));
      expect(ctx.revokedUrls).toContain('blob:cbm-rec-6');
      expect(w.AlloLitCbmRecorder.getState().lastClearReason).toBe('pagehide');
      expect(w.localStorage.length).toBe(0);
    } finally {
      ctx.w.close();
    }
  });

  it('degrades gracefully when microphone permission is denied or MediaRecorder is unavailable without blocking WCPM scoring', async () => {
    const deniedCtx = bootCbmDom({ mockRecorder: 'denied' });
    try {
      const mic = deniedCtx.d.getElementById('f-lit-record-mic');
      mic.checked = true;
      mic.dispatchEvent(new deniedCtx.w.Event('change', { bubbles: true }));
      deniedCtx.d.getElementById('lit-cbm-timer-start').click();
      await flushMicrotasks();
      expect(deniedCtx.w.AlloLitCbmRecorder.getState().unavailableReason).toBe('NotAllowedError');
      expect(deniedCtx.d.getElementById('lit-cbm-rec-status').textContent).toContain('declined');
      // Timer still running cleanly!
      expect(deniedCtx.d.getElementById('lit-cbm-timer-display').getAttribute('data-timer-state')).toBe('running');
    } finally {
      deniedCtx.w.close();
    }

    const unsupCtx = bootCbmDom({ mockRecorder: 'unsupported' });
    try {
      const mic = unsupCtx.d.getElementById('f-lit-record-mic');
      mic.checked = true;
      mic.dispatchEvent(new unsupCtx.w.Event('change', { bubbles: true }));
      expect(unsupCtx.w.AlloLitCbmRecorder.isSupported()).toBe(false);
      expect(unsupCtx.d.getElementById('lit-cbm-rec-status').textContent).toContain('unavailable');
    } finally {
      unsupCtx.w.close();
    }
  });
});

describe('Reading Wave C — Full-Year PHS PowerUp 30 Hi-Lo Passages (90 Items) + Auto-Assigned Printable Skill Practice Packets', () => {
  it('provides 30 full-year Hi-Lo passages (5/step × 6 steps = 90 strand items) with 3-step error-branching hints, 16 mini-lessons intact, and clean copy hygiene', () => {
    expect(powerUp.HILO_PASSAGES).toHaveLength(30);
    expect(powerUp.MINI_LESSONS).toHaveLength(16);

    let totalItems = 0;
    const itemIds = new Set();
    for (let step = 11; step <= 16; step += 1) {
      const stepPassages = powerUp.getHiLoPassages({ step });
      expect(stepPassages, `Step ${step}`).toHaveLength(5);
      const stepItems = powerUp.getHiLoItemsForStep(step);
      expect(stepItems, `Step ${step} items`).toHaveLength(15);
      totalItems += stepItems.length;
      for (const it of stepItems) {
        expect(itemIds.has(it.id)).toBe(false);
        itemIds.add(it.id);
        expect(it.choices).toHaveLength(4);
        expect(it.scaffolding.step2GuidedSupport.hint.length).toBeGreaterThan(10);
        expect(it.scaffolding.step3DirectInstruction.masteryCheck.choices).toHaveLength(2);
      }
    }
    expect(totalItems).toBe(90);

    const copy = JSON.stringify(powerUp.HILO_PASSAGES);
    expect(copy).not.toMatch(BRITISH);
    expect(copy).not.toMatch(PROMISES);
    expect(copy).not.toMatch(JUDGING);
    expect(copy).not.toMatch(GRADE_LABEL);
    expect(read('packets_pathway_powerup.js')).not.toMatch(UNSAFE_SINK_RE);
    expect(read('packets-pathway.js')).not.toMatch(UNSAFE_SINK_RE);
  });

  it('auto-assigns missed strand(s) into a zero-script, CSP-closed printable Skill Practice Packet with separate page-broken Teacher Answer Key and 1-click UI wiring', () => {
    const prof = engine.createProfile({ learnerCode: 'Casco<script>x</script>14', startStep: 14 });
    // Simulate missed Grammar & Comprehension items on Step 14
    const gramItem = powerUp.POWERUP_ITEMS.find((it) => it.skillCode === 'pu_parallelism');
    const compItem = powerUp.POWERUP_ITEMS.find((it) => it.skillCode === 'pu_author_purpose');
    for (const item of [gramItem, compItem]) {
      const br = engine.createBranchState(item, 1);
      engine.submitBranchChoice(br, item, (item.answer + 1) % 4);
      engine.submitBranchChoice(br, item, 1 - item.guidedAnswer);
      const miss = engine.submitBranchChoice(br, item, 1 - item.microLesson.checkAnswer);
      engine.recordOutcome(prof, item, miss);
    }

    const plan = powerUp.recommendPracticeStrandsForProfile(prof);
    expect(plan.autoAssigned).toBe(true);
    expect(plan.step).toBe(14);
    expect(plan.targetStrands).toEqual(expect.arrayContaining(['grammar', 'comprehension']));
    expect(plan.targetStrands).not.toContain('wordStudy');
    expect(plan.passages[0].step).toBe(14);

    const html = powerUp.buildPrintableSkillPracticePacketHtml({
      profile: prof,
      learnerCode: 'Casco<script>x</script>14',
      teacherNote: 'Focus on <img onerror=alert(1)> syntax',
    });
    expect(html).toContain("script-src 'none'");
    expect(html).toContain("connect-src 'none'");
    expect(html).not.toMatch(/<script\b/i);
    expect(html).not.toMatch(/<[a-z][^>]*\son[a-z]+\s*=/i);
    expect(html).not.toMatch(/https?:\/\//i);
    expect(html).toContain('&lt;script&gt;');
    expect(html).toContain('&lt;img onerror=alert(1)&gt;');
    expect(html).toContain('data-skill-practice-packet="true"');
    expect(html).toContain('data-packet-strand="grammar"');
    expect(html).toContain('data-packet-strand="comprehension"');
    expect(html).not.toContain('data-packet-strand="wordStudy"');
    expect(html).toContain('data-teacher-answer-key="true"');
    expect(html).toContain('page-break-before:always');
    expect(html).toContain('@media print');

    // JSDOM 1-click UI verification on packets-pathway.html (preserving 37-file count & zero inline handlers)
    const exportedBlobs = [];
    const dom = new JSDOM(read('packets-pathway.html'), {
      runScripts: 'outside-only',
      url: 'https://packets.test/packets-pathway.html#step=15&student=BackCove15',
      beforeParse(w) {
        w.Blob = class {
          constructor(parts, opts) {
            this.text = parts.join('');
            this.type = opts && opts.type;
          }
        };
        w.URL.createObjectURL = (blob) => {
          exportedBlobs.push(blob);
          return 'blob:skill-packet-' + exportedBlobs.length;
        };
        w.URL.revokeObjectURL = () => {};
        w.HTMLAnchorElement.prototype.click = () => {};
        w.HTMLElement.prototype.scrollIntoView = () => {};
      },
    });
    const w = dom.window;
    const doc = w.document;
    try {
      const icons = [...doc.querySelectorAll('link[rel="icon"]')];
      const styles = [...doc.querySelectorAll('link[rel="stylesheet"]')];
      const scripts = [...doc.querySelectorAll('script[src]')];
      expect(1 + icons.length + styles.length + scripts.length).toBe(33);
      expect(doc.querySelectorAll('[style], [onclick], [onchange], [oninput]')).toHaveLength(0);

      for (const sc of scripts) w.eval(read(sc.getAttribute('src')));
      doc.dispatchEvent(new w.Event('DOMContentLoaded'));

      // 1-click download from Teacher Tools
      doc.getElementById('pw-download-skill-packet').click();
      expect(exportedBlobs.length).toBe(1);
      expect(exportedBlobs[0].text).toContain('data-skill-practice-packet="true"');
      expect(exportedBlobs[0].text).toContain('data-teacher-answer-key="true"');
      expect(exportedBlobs[0].text).toContain('BackCove15');

      // Open Hi-Lo Studio -> verify 30 passages rendered -> select new Wave C passage -> 1-click export & preview
      doc.getElementById('pw-open-hilo').click();
      expect(doc.querySelectorAll('[data-hilo-card]')).toHaveLength(30);
      doc.querySelector('[data-hilo-card="hilo_climate_engineering"]').click();
      doc.querySelector('[data-hilo-preview-packet="hilo_climate_engineering"]').click();
      expect(doc.getElementById('pw-builder-sheet').getAttribute('data-print-kind')).toBe('skill_practice_packet');

      doc.querySelector('[data-hilo-export-packet="hilo_climate_engineering"]').click();
      expect(exportedBlobs.length).toBe(2);
      const pktHtml = exportedBlobs[1].text;
      expect(pktHtml).toContain("script-src 'none'");
      expect(pktHtml).toContain('Designing Living Shorelines Against King-Tide Surges');
      expect(pktHtml).toContain('data-teacher-answer-key="true"');
    } finally {
      w.close();
    }
  });
});
