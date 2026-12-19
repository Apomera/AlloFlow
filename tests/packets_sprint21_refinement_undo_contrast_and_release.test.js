import { afterEach, describe, expect, it } from 'vitest';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { TextDecoder, TextEncoder } from 'node:util';
import vm from 'node:vm';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const vocabStudio = require('../packets_vocab_teach_studio.js');
const spellingStudio = require('../packets_spelling_teach_studio.js');
const sentenceStudio = require('../packets_sentence_teach_studio.js');
const wpStudio = require('../packets_word_problem_teach_studio.js');
const fractionStudio = require('../packets_fraction_teach_studio.js');
const districtRelease = require('../dev-tools/build_district_release.cjs');

const read = (file) => readFileSync(file, 'utf8');
const openWindows = [];
const tempDirs = [];

afterEach(() => {
  while (openWindows.length) {
    try { openWindows.pop().close(); } catch (_) {}
  }
  while (tempDirs.length) {
    try { rmSync(tempDirs.pop(), { recursive: true, force: true }); } catch (_) {}
  }
});

describe('Sprint 21: Dark-Mode/High-Contrast CSS Polish, Undo Last Mark (Z), Esc Board Exit, and Google Admin Guide Bundling', () => {
  it('enforces forced-colors, focus-visible, and dark-mode contrast rules across all 8 studio stylesheets', () => {
    const sheets = [
      'packets-vocab-teach.css',
      'packets-fluency-teach.css',
      'packets-spelling-teach.css',
      'packets-sentence-teach.css',
      'packets-lesson-block.css',
      'packets-chain-teach.css',
      'packets-word-problem-teach.css',
      'packets-fraction-teach.css'
    ];
    for (const file of sheets) {
      const css = read(file);
      expect(css, file).toContain('@media (forced-colors: active)');
      expect(css, file).toContain(':focus-visible');
      if (css.includes('#fffbeb') || css.includes('#fef2f2')) {
        expect(css, file).toContain('@media (prefers-color-scheme: dark)');
        expect(css, file).toContain('html[data-theme="dark"]');
      }
      if (css.includes('#fffbeb')) {
        // Explicit dark text inside amber correction/tray boxes so light-on-amber never occurs
        expect(css, file).toContain('color: #78350f;');
      }
    }
  });

  it('cleanly reverses accidental marks and removes scheduled delayed returns via session.undo() across all 5 DI session studios', () => {
    const vSess = vocabStudio.createVocabSession(vocabStudio.PRESETS[0].entries.slice(0, 3));
    const qLenV = vSess.queue().length;
    vSess.advancePhase(); vSess.advancePhase();
    expect(vSess.canUndo()).toBe(false);
    vSess.mark(false);
    expect(vSess.phase()).toBe('fix');
    expect(vSess.queue().length).toBe(qLenV + 1);
    expect(vSess.canUndo()).toBe(true);
    expect(vSess.undo()).toBe(true);
    expect(vSess.phase()).toBe('ask');
    expect(vSess.queue().length).toBe(qLenV);
    expect(vSess.summary().outcomes).toHaveLength(0);

    const sSess = spellingStudio.createSpellingSession(spellingStudio.PRESETS[0].entries.slice(0, 3));
    const qLenS = sSess.queue().length;
    sSess.advancePhase(); sSess.reveal();
    sSess.mark(false);
    expect(sSess.queue().length).toBe(qLenS + 1);
    expect(sSess.undo()).toBe(true);
    expect(sSess.phase()).toBe('check');
    expect(sSess.queue().length).toBe(qLenS);

    const seSess = sentenceStudio.createSentenceSession(sentenceStudio.PRESETS[0].entries);
    const qLenSe = seSess.queue().length;
    seSess.advancePhase(); seSess.advancePhase();
    seSess.mark(false);
    expect(seSess.queue().length).toBe(qLenSe + 1);
    expect(seSess.undo()).toBe(true);
    expect(seSess.phase()).toBe('check');
    expect(seSess.queue().length).toBe(qLenSe);

    const wpSess = wpStudio.createSchemaSession(wpStudio.PRESETS[0].entries.slice(0, 3));
    const qLenWp = wpSess.queue().length;
    wpSess.advancePhase(); wpSess.advancePhase();
    wpSess.mark(false);
    expect(wpSess.queue().length).toBe(qLenWp + 1);
    expect(wpSess.undo()).toBe(true);
    expect(wpSess.phase()).toBe('solve');
    expect(wpSess.queue().length).toBe(qLenWp);

    const frSess = fractionStudio.createFractionSession(fractionStudio.parseFractionLines(fractionStudio.PRESETS[0].lines).slice(0, 3));
    const qLenFr = frSess.queue().length;
    frSess.advancePhase(); frSess.advancePhase();
    frSess.mark(false);
    expect(frSess.queue().length).toBe(qLenFr + 1);
    expect(frSess.undo()).toBe(true);
    expect(frSess.phase()).toBe('check');
    expect(frSess.queue().length).toBe(qLenFr);
  });

  it('wires Z key / Undo button and Escape Board-mode exit cleanly in studio UIs', () => {
    // 1. Vocabulary Studio: B enters Board mode, Escape exits, N reveals #vt-undo, Z undoes
    const vDom = new JSDOM(read('packets-vocab-teach.html'), {
      url: 'https://packets.test/packets-vocab-teach.html',
      runScripts: 'outside-only'
    });
    const vw = vDom.window, vd = vw.document;
    openWindows.push(vw);
    vw.TextEncoder = TextEncoder; vw.TextDecoder = TextDecoder;
    const vCtx = vDom.getInternalVMContext();
    for (const s of ['packets-page.js', 'packets_vocab_bank_en.js', 'packets_station_bilingual.js', 'packets_handoff.js', 'packets_teach_studio_core.js', 'packets_vocab_teach_studio.js']) {
      vm.runInContext(read(s), vCtx, { filename: s });
    }
    vd.getElementById('vt-start').click();
    vd.dispatchEvent(new vw.KeyboardEvent('keydown', { key: 'b', bubbles: true }));
    expect(vd.body.classList.contains('vt-board-mode')).toBe(true);
    vd.dispatchEvent(new vw.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(vd.body.classList.contains('vt-board-mode')).toBe(false);

    vd.getElementById('vt-next-phase').click();
    vd.getElementById('vt-next-phase').click();
    expect(vd.getElementById('vt-undo').hidden).toBe(true);
    vd.getElementById('vt-not-yet').click();
    expect(vd.getElementById('vt-correction').hidden).toBe(false);
    expect(vd.getElementById('vt-undo').hidden).toBe(false);
    vd.dispatchEvent(new vw.KeyboardEvent('keydown', { key: 'z', bubbles: true }));
    expect(vd.getElementById('vt-correction').hidden).toBe(true);
    expect(vd.getElementById('vt-undo').hidden).toBe(true);

    // 2. Lesson Block Runner: B enters Board mode, Escape exits
    const lbDom = new JSDOM(read('packets-lesson-block.html'), {
      url: 'https://packets.test/packets-lesson-block.html',
      runScripts: 'outside-only'
    });
    const lw = lbDom.window, ld = lw.document;
    openWindows.push(lw);
    const lCtx = lbDom.getInternalVMContext();
    for (const s of ['packets-page.js', 'packets_handoff.js', 'packets_lesson_block.js']) {
      vm.runInContext(read(s), lCtx, { filename: s });
    }
    ld.getElementById('lb-start').click();
    ld.dispatchEvent(new lw.KeyboardEvent('keydown', { key: 'b', bubbles: true }));
    expect(ld.body.classList.contains('lb-board-mode')).toBe(true);
    ld.dispatchEvent(new lw.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(ld.body.classList.contains('lb-board-mode')).toBe(false);
  });

  it('bundles docs/GOOGLE-WORKSPACE-ADMIN-GUIDE.txt and runs manifest sanity verification in build_district_release.cjs', () => {
    const tmp = mkdtempSync(path.join(tmpdir(), 'alloflow-sprint21-rel-'));
    tempDirs.push(tmp);
    const relOut = path.join(tmp, 'airgap-release');
    const res = districtRelease.buildRelease({
      out: relOut,
      offlineOnly: true,
      pages: ['packets.html', 'packets-verify.html', 'packets-about.html'],
      log: () => {}
    });
    expect(res.ok).toBe(true);
    expect(existsSync(res.itDocs.gadminPath)).toBe(true);
    expect(readFileSync(res.itDocs.gadminPath, 'utf8')).toContain('Google Cloud Console changes needed: NONE.');
    expect(readFileSync(res.summaryPath, 'utf8')).toContain('docs/GOOGLE-WORKSPACE-ADMIN-GUIDE.txt');
    expect(existsSync(path.join(res.siteDir, 'GOOGLE-WORKSPACE-ADMIN-GUIDE.txt'))).toBe(false);
  }, 30000);
});
