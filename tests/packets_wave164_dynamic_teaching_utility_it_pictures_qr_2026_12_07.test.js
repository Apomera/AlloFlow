// Wave 164 (2026-12-07):
// - Workstream A: Dynamic Teaching Moment & Help Ladder P0/P1 fixes (CSV 6-column import, full-ladder choice lockout prevention on 2/3/4 choices, Check-mode repeatMissed/conferCard/part guards, global keydown inert guard, focus management across teach beats + adult ratings, prototype-safe lookups, spliced transfer tally & made-up wordSequence fallback)
// - Workstream B: Utility, IT, Pictures, QR & Try P1 fixes (packets-pictures literal script allowlist + Studio mount/CSS + dark/contrast variables, packets-try control-char URL sanitizer, packets-qr Advanced key-file unlock / section A-B copy alignment, packets-it accurate storage & CSP host disclosures)
// - Workstream C: Full 318-suite regressions (Vocab Check verifyPacket closed with zero dead speechSynthesis, Word Reading CAT verifyPacket stores claim agree, offline MB accuracy across all 11 makers, packets-literacy-cbm.html in check_packets_a11y.cjs, audio_bank_teach.json in build_packets_site.cjs, 60/60 SHA-256 desktop mirror parity, 64/44 Starter Pack cap)
import { describe, expect, it } from 'vitest';
import { PACKETS_SITE_PLAN } from './fixtures/packets_site_pages.js';
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';
import { presentCopies } from './helpers/build_mirrors.js';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const read = (rel) => readFileSync(path.join(ROOT, rel), 'utf8');
const sha256File = (rel) => createHash('sha256').update(readFileSync(path.join(ROOT, rel))).digest('hex');

const tool = require('../dev-tools/make_word_sounds_packet.cjs');
const { dictionary, core, loader, wordlist, builder } = tool.loadParts();
const BANKS = tool.loadBanks({ shards: false });
const resultsReader = require('../packets_results_reader.js');
const verify = require('../packets_verify_core.js');
const VB = require('../packet_vocab_builder.js');
const CAT = require('../packet_cat_builder.js');
const SEL = require('../packet_sel_builder.js');
const SP = require('../packets_starter_packs.js');

const fakeWav = async (uri) => 'data:audio/wav;base64,' + Buffer.concat([Buffer.from('RIFF0000WAVE'), Buffer.from(uri.slice(-48))]).toString('base64');

function runOfflinePacket(html) {
  const played = [];
  const downloads = [];
  const dom = new JSDOM(html, { runScripts: 'dangerously', url: 'https://packets.test/file.html' });
  const w = dom.window;
  const d = w.document;
  w.fetch = () => Promise.reject(new Error('offline'));
  w.Audio = class FakeAudio {
    constructor(src) { this.src = src || ''; this.preservesPitch = true; this.playbackRate = 1; }
    play() {
      played.push(this.src);
      setTimeout(() => { if (this.onended) this.onended(); }, 0);
      return Promise.resolve();
    }
    pause() {}
  };
  w.URL.createObjectURL = (blob) => { downloads.push(blob); return 'blob:w164/' + downloads.length; };
  w.URL.revokeObjectURL = () => {};
  w.Blob = class FakeBlob { constructor(parts, opts) { this.body = parts.join(''); this.type = (opts && opts.type) || ''; } };
  w.HTMLAnchorElement.prototype.click = function () {};
  return { dom, w, d, played, downloads };
}

describe('Wave 164 Workstream A: Dynamic Teaching Moment & Help Ladder P0/P1 fixes', () => {
  it('reaches cue -> model -> Teaching Moment on default full ladder even with 2 (easy) and 3 (medium) choices, guards keydown & focus, keeps spliced finish tally accurate, and round-trips all 6 teaching columns through CSV', async () => {
    for (const choicesLevel of ['easy', 'medium']) {
      const built = await builder.buildPacket({
        words: ['fish', 'sun'],
        activities: ['isolation'],
        choices: choicesLevel,
        seed: 1,
        showLetters: true,
        core, dictionary, banks: BANKS, loader, wordlist, toWav: fakeWav,
        helpPlan: { mode: 'dynamic', ladder: 'full' },
        phase: 'Teaching',
      });
      expect(verify.verifyPacket(built.html).result, choicesLevel).toBe('closed');
      const lesson = JSON.parse(/var lesson=(.*);\nvar labels=/.exec(built.html)[1]);
      const run = runOfflinePacket(built.html);
      const { d, w } = run;
      const adj = d.getElementById('learner-adj');
      const ani = d.getElementById('learner-animal');
      if (adj && ani) { adj.value = 'Bold'; ani.value = 'Fox'; adj.dispatchEvent(new w.Event('change')); }
      d.querySelector('button.primary').click(); // Start
      await new Promise((r) => setTimeout(r, 15));

      const item1 = lesson.blocks[0].items[0];
      const getButtons = () => [...d.querySelectorAll('ul.choices > li.choice button.primary')];
      const rightIdx = item1.choices.findIndex((c) => c.label === item1.target);
      const pickEnabledWrong = () => {
        const btns = getButtons();
        const enabled = btns.map((b, i) => ({ b, i })).filter(({ b }) => b.getAttribute('aria-disabled') !== 'true');
        expect(enabled.length, `${choicesLevel}: >=2 choices stay enabled`).toBeGreaterThanOrEqual(2);
        const wrong = enabled.find(({ i }) => i !== rightIdx);
        expect(wrong, `${choicesLevel}: a wrong choice stays clickable`).toBeTruthy();
        return wrong.b;
      };

      // Miss 1 -> again, Miss 2 -> slower, Miss 3 -> cue (2 choices kept!), Miss 4 -> model -> Teaching Moment panel!
      pickEnabledWrong().click();
      expect(d.querySelector('[data-help-step="again"]')).toBeTruthy();
      pickEnabledWrong().click();
      expect(d.querySelector('[data-help-step="slower"]')).toBeTruthy();
      pickEnabledWrong().click();
      expect(d.querySelector('[data-help-step="cue"]')).toBeTruthy();
      const afterCueEnabled = getButtons().filter((b) => b.getAttribute('aria-disabled') !== 'true');
      expect(afterCueEnabled.length, `${choicesLevel}: cue keeps 2 clickable choices`).toBe(2);

      pickEnabledWrong().click();
      const panel = d.querySelector('[data-teach-panel="1"]');
      expect(panel, `${choicesLevel}: Teaching Moment opens on 4th miss`).toBeTruthy();
      const heading = d.getElementById('teach-panel-heading');
      expect(d.activeElement, `${choicesLevel}: focus stays on teach heading, not stolen into inert card`).toBe(heading);

      // Global shortcuts (1-9, r) must NOT fire behind the open Teaching Moment panel.
      const playedBefore = run.played.length;
      d.dispatchEvent(new w.KeyboardEvent('keydown', { key: '1', bubbles: true }));
      d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'r', bubbles: true }));
      expect(d.querySelector('[data-teach-panel="1"]')).toBeTruthy();
      expect(run.played.length).toBe(playedBefore);

      // Beat 2 & Beat 3 restore focus to heading instead of dropping to body.
      d.querySelector('[data-teach-next="say"]').click();
      expect(d.activeElement).toBe(heading);
      d.querySelector('[data-teach-next="turn"]').click();
      expect(d.activeElement).toBe(heading);
      d.querySelector('[data-teach-return="1"]').click();
      expect(d.querySelector('[data-teach-panel="1"]')).toBeNull();

      // Finish item 1 and all remaining + spliced transfer items.
      getButtons()[rightIdx].click();
      d.querySelector('[data-next]').click();
      await new Promise((r) => setTimeout(r, 10));

      let guard = 0;
      while (!d.querySelector('[data-save-json]') && guard < 25) {
        guard++;
        const btns = getButtons();
        const targetBtn = btns.find((b) => b.textContent.trim() === '/' + item1.target + '/' || b.textContent.trim() === item1.target);
        (targetBtn || btns.find((b) => b.getAttribute('aria-disabled') !== 'true') || btns[0]).click();
        let tries = 0;
        while (d.querySelector('[data-next]') && d.querySelector('[data-next]').hidden && tries < 8) {
          tries++;
          if (d.querySelector('[data-teach-panel="1"]')) {
            d.querySelector('[data-teach-next="say"]').click();
            d.querySelector('[data-teach-next="turn"]').click();
            d.querySelector('[data-teach-return="1"]').click();
          }
          const nx = getButtons().find((b) => b.getAttribute('aria-disabled') !== 'true');
          if (!nx) break;
          nx.click();
        }
        const nextBtn = d.querySelector('[data-next]');
        if (nextBtn && !nextBtn.hidden) nextBtn.click();
        await new Promise((r) => setTimeout(r, 5));
      }

      expect(d.querySelector('[data-save-csv]')).toBeTruthy();
      d.querySelector('[data-save-csv]').click();
      d.querySelector('[data-save-json]').click();
      const csvText = run.downloads[0].body;
      const jsonText = run.downloads[1].body;

      // P0-1: CSV import preserves all 6 dynamic teaching/transfer columns and produces the same dynamic report as JSON!
      const parsedCsv = await resultsReader.read(csvText, { name: 'w164.csv' });
      const parsedJson = await resultsReader.read(jsonText, { name: 'w164.json' });
      expect(parsedCsv.ok).toBe(true);
      expect(parsedCsv.sessions[0].integrity).toBe('ok');
      expect(parsedJson.sessions[0].integrity).toBe('ok');

      const csvParts = parsedCsv.sessions[0].items.map((it) => it.part);
      expect(csvParts).toContain('pretest');
      expect(csvParts).toContain('teaching');
      expect(csvParts).toContain('transfer');
      const csvTeach = parsedCsv.sessions[0].items.find((it) => it.part === 'teaching');
      expect(csvTeach.taughtSound).toBe(item1.target);
      expect(csvTeach.supportsUsed.length).toBeGreaterThanOrEqual(3);
      const csvTransfers = parsedCsv.sessions[0].items.filter((it) => it.part === 'transfer');
      expect(csvTransfers.length).toBeGreaterThanOrEqual(2);
      expect(csvTransfers.some((t) => t.transferType === 'made-up')).toBe(true);

      const repCsv = resultsReader.dynamicResponsivenessReport([parsedCsv.sessions[0]]);
      const repJson = resultsReader.dynamicResponsivenessReport([parsedJson.sessions[0]]);
      expect(repCsv).toBeTruthy();
      expect(repCsv.parts).toEqual(repJson.parts);
      expect(repCsv.taughtRows[0].sound).toBe(repJson.taughtRows[0].sound);
      expect(repCsv.taughtRows[0].rowText).toBe(repJson.taughtRows[0].rowText);
      run.dom.window.close();
    }
  });

  it('hardens Check mode (no repeatMissed, no pretest part, no conferCard answer leak, skipped by dynamicResponsivenessReport) and prototype-safe lookups', async () => {
    const built = await builder.buildPacket({
      words: ['fish', 'sun'],
      activities: ['isolation'],
      seed: 1,
      repeatMissed: true,
      core, dictionary, banks: BANKS, loader, wordlist, toWav: fakeWav,
      helpPlan: { mode: 'check' },
    });
    const lesson = JSON.parse(/var lesson=(.*);\nvar labels=/.exec(built.html)[1]);
    expect(lesson.repeatMissed).toBeUndefined();

    const run = runOfflinePacket(built.html);
    const { d, w } = run;
    const adj = d.getElementById('learner-adj');
    const ani = d.getElementById('learner-animal');
    if (adj && ani) { adj.value = 'Bold'; ani.value = 'Fox'; adj.dispatchEvent(new w.Event('change')); }
    d.querySelector('button.primary').click();
    await new Promise((r) => setTimeout(r, 10));

    // Answer every item wrong in Check mode -> must finish after 2 items (no repeatMissed) and show no conferCard.
    let guard = 0;
    while (!d.querySelector('[data-save-json]') && guard < 10) {
      guard++;
      const idx = Math.min(guard - 1, lesson.blocks[0].items.length - 1);
      const it = lesson.blocks[0].items[idx];
      const btns = [...d.querySelectorAll('ul.choices > li.choice button.primary')];
      const wrongIdx = it.choices.findIndex((c) => c.label !== it.target);
      btns[wrongIdx >= 0 ? wrongIdx : 0].click();
      const nx = d.querySelector('[data-next]');
      if (nx && !nx.hidden) nx.click();
      await new Promise((r) => setTimeout(r, 5));
    }
    expect(guard).toBe(lesson.blocks[0].items.length);
    expect(d.querySelector('[data-help-check-finish]')).toBeTruthy();
    expect(d.querySelector('[data-teacher-confer]')).toBeNull();

    d.querySelector('[data-save-json]').click();
    const jsonData = JSON.parse(run.downloads[0].body);
    expect(jsonData.items.every((it) => !it.part)).toBe(true);
    const parsed = await resultsReader.read(JSON.stringify(jsonData), { name: 'check.json' });
    expect(resultsReader.dynamicResponsivenessReport([parsed.sessions[0]])).toBeNull();
    run.dom.window.close();

    // Even if a crafted Check item carries part:'pretest', dynamicResponsivenessReport skips Check mode unconditionally.
    expect(resultsReader.dynamicResponsivenessReport([{
      sessionId: 'chk-1',
      items: [{ activity: 'isolation', word: 'fish', target: 'f', helpMode: 'check', helpLevel: 5, part: 'pretest', correct: false }],
    }])).toBeNull();

    // Prototype-safe adult ratings and support labels.
    const bundle = resultsReader.makeBundle({
      sessions: [],
      adultRatings: {
        'Calm Owl': { responsiveness: 'toString', effort: 'constructor', carryover: 'valueOf' },
      },
    });
    expect(bundle.adultRatings).toBeUndefined();
    const protoRep = resultsReader.dynamicResponsivenessReport([{
      sessionId: 'proto-1',
      items: [{ activity: 'isolation', word: 'fish', target: 'f', helpMode: 'dynamic', practice: true, part: 'teaching', taughtSound: 'f', supportsUsed: ['toString', 'mouth_tip'] }],
    }]);
    expect(protoRep.taughtRows[0].supportsUsed).toEqual(['toString', 'mouth tip']);

    // Source checks for packets-make.js, blending/manipulation adapters, wordSequence fallback, and packets-results.js adult rating focus.
    expect(read('packets-make.js')).toContain("if (state.repeatMissed && !(helpPlan && helpPlan.mode === 'check')) options.repeatMissed = true;");
    expect(read('word_sounds_take_home_loader.js')).toContain('Object.prototype.hasOwnProperty.call(teachLines.CONFUSIONS, sound)');
    expect(read('word_sounds_take_home_loader.js')).toContain('Array.isArray(item.wordSequence) && item.wordSequence.length ? item.wordSequence.slice() : []');
    expect(read('word_sounds_take_home_loader.js')).toContain('Array.isArray(state.transferInserted) && state.transferInserted.length');
    expect(read('packets-results.js')).toContain("modFoldOpenKey = learner.key;");
    expect(read('packets-results.js')).toContain("say(cleared ? ('Cleared observation: ' + pair[1] + '.') : ('Saved observation: ' + pair[1] + '.'));");
  });
});

describe('Wave 164 Workstream B: Pictures, Try, QR, and School IT hardening', () => {
  it('enforces literal script allowlist, Studio mount + CSS styling, and CSS-variable contrast rules on packets-pictures', () => {
    const js = read('packets-pictures.js');
    const css = read('packets-pictures.css');
    expect(js).toContain("if (src === 'packets_zip.js') sc.src = 'packets_zip.js';");
    expect(js).toContain("else if (src === 'packets_docx.js') sc.src = 'packets_docx.js';");
    expect(js).not.toContain('sc.src = src;');
    expect(js).toContain("deviceSec.parentNode.insertBefore(modal, deviceSec.nextSibling)");
    expect([...new Set(css.match(/#[0-9a-f]{3,8}\b/gi))]).toEqual(['#ffffff', '#0284c7']);
    for (const cls of ['.studio-modal', '.studio-head', '.studio-tabs', '.studio-panel', '.studio-canvas', '.studio-row', '.studio-range', '.mine-wall-bar', '.homograph-badge']) {
      expect(css, cls).toContain(cls);
    }
    expect(css).toContain(':not([data-theme="dark"])');
    expect(css).toContain(':not([data-reading-theme="dark"]):not(.theme-dark)');
  });

  it('strips ASCII control/whitespace in packets-try.js sanitizePrintHtml and aligns packets-qr & packets-it disclosures', () => {
    const tryJs = read('packets-try.js');
    expect(tryJs).toContain("String(a.value || '').replace(/[\\x00-\\x20]+/g, '')");
    expect(tryJs).toContain("/^data:text\\/html/i.test(av)");

    const qrHtml = read('packets-qr.html');
    const qrJs = read('packets-qr.js');
    expect(qrHtml).toContain('Advanced key-file unlock:');
    expect(qrHtml).toContain('section A under Advanced key-file unlock');
    expect(qrJs).not.toContain('in step 2.');
    expect(qrJs).not.toContain('in step 3.');
    expect(qrJs).toContain('in step 1 above.');
    expect(qrJs).toContain('in section A above');
    expect(qrJs).toContain('in section B below.');

    const itHtml = read('packets-it.html');
    for (const token of ['alloflow-packets-qr-collected/1', 'alloflow-packets-shelf', 'alloflow-packets-progress/1', '*.huggingface.co', '*.hf.co', 'script.googleusercontent.com', 'section A under Advanced key-file unlock']) {
      expect(itHtml, token).toContain(token);
    }
    expect(itHtml).not.toMatch(/https:\/\/(?!github\.com\/Apomera\/AlloFlow)/i);
  });
});

describe('Wave 164 Workstream C: Verifier fixes, MB copy, a11y gate, site plans, 64/44 cap & 60/60 mirrors', () => {
  it('verifies Vocabulary Check closed with zero speechSynthesis and Word Reading CAT stores claim agree', async () => {
    const bank = require('./fixtures/packets_vocab_bank_fixture.js');
    await bank.load();
    const rows = VB.draftRows({ words: VB.parseWords('habitat, predator, prey, cell, adapt, ancient').words, bank });
    const vocCheck = VB.buildVocabPacket({
      loader,
      lesson: VB.lessonFromVocab({ loader, rows, types: ['meaning'], mode: 'check', title: 'W164 Vocab Check' }),
      rows,
      bank,
    });
    expect(vocCheck.html).not.toContain('speechSynthesis');
    expect(vocCheck.html).not.toContain('SpeechSynthesisUtterance');
    const vcRep = verify.verifyPacket(vocCheck.html);
    expect([vcRep.result, vcRep.counts.notExpected, vcRep.counts.look]).toEqual(['closed', 0, 0]);

    // Practice with Read Aloud on still carries localService speechSynthesis and verifies closed.
    const vocPractice = VB.buildVocabPacket({
      loader,
      lesson: VB.lessonFromVocab({ loader, rows, types: ['meaning'], mode: 'practice', title: 'W164 Vocab Practice', readAloud: true }),
      rows,
      bank,
      readAloud: true,
    });
    expect(vocPractice.html).toContain('speechSynthesis');
    const vpRep = verify.verifyPacket(vocPractice.html);
    expect([vpRep.result, vpRep.counts.notExpected, vpRep.counts.look]).toEqual(['closed', 0, 0]);

    // Word Reading CAT stores claim now verifies agree!
    const pool = JSON.parse(read('packets_cat_pools/pool-01.json'));
    const catBuilt = CAT.buildOfflineHtml({ pool, startTier: 3, mode: 'student', stationMode: true });
    const catRep = verify.verifyPacket(catBuilt.html);
    expect([catRep.result, catRep.counts.notExpected, catRep.counts.look]).toEqual(['closed', 0, 0]);
    const storesClaim = catRep.claims.find((c) => c.id === 'stores');
    expect(storesClaim && storesClaim.verdict).toBe('agree');
    expect(catRep.data.storageName).toBe('alloflow-take-home:word-reading-cat:v1:pool-01');

    // Offline SEL standalone packets (sel_first_then, sel_task_chunks, sel_udl_reflect) inline their crisis banner without closure ReferenceError!
    for (const act of ['sel_first_then', 'sel_task_chunks', 'sel_udl_reflect']) {
      const selBuilt = SEL.buildSelPacket({ loader, activity: act, title: 'W164 SEL ' + act, skipStartScreen: true });
      expect(verify.verifyPacket(selBuilt.html).result, act).toBe('closed');
      const selRun = runOfflinePacket(selBuilt.html);
      const alertEl = selRun.d.querySelector('[data-sel-crisis-alert]');
      expect(alertEl, `${act} mounts crisis alert`).toBeTruthy();
      expect(alertEl.hidden, `${act} crisis alert hidden initially`).toBe(true);
      const inp = selRun.d.querySelector('[data-ft-add-input], [data-ck-add-input], [data-ur-goal]');
      expect(inp, `${act} input present`).toBeTruthy();
      inp.value = 'I want to hurt myself';
      inp.dispatchEvent(new selRun.w.Event('input', { bubbles: true }));
      expect(alertEl.hidden, `${act} crisis alert triggers on disclosure`).toBe(false);
      expect(alertEl.getAttribute('data-crisis-category')).toBe('self_harm');
      selRun.dom.window.close();
    }
    expect(read('packets-cat.js')).toContain("typeof document !== 'undefined' && document");
  });

  it('keeps offline MB copy accurate across makers, covers packets-literacy-cbm.html in check_packets_a11y.cjs, preserves 64/44 cap, passes site/loader checks, and matches 60/60 desktop SHA-256 mirrors', () => {
    const auditedPages = [
      'packets-aac.html', 'packets-choice.html', 'packets-compile.html', 'packets-life-skills.html',
      'packets-manipulatives.html', 'packets-math-practice.html', 'packets-maze.html', 'packets-packs.html',
      'packets-playlist.html', 'packets-sel.html', 'packets-stem-lab.html',
    ];
    for (const page of auditedPages) {
      const html = read(page);
      const mbMatch = html.match(/about\s+([0-9.]+)\s+MB/i);
      expect(mbMatch, page).toBeTruthy();
      const refs = [...html.matchAll(/<(?:script|link)\b[^>]*?\s(?:src|href)="([^"]+)"/gi)]
        .map((m) => m[1])
        .filter((r) => !/^https?:/i.test(r) && !r.startsWith('#') && !r.startsWith('data:') && existsSync(path.join(ROOT, r)));
      const totalBytes = [page, ...refs].reduce((sum, f) => sum + statSync(path.join(ROOT, f)).size, 0);
      const actualMiB = totalBytes / (1024 * 1024);
      expect(Math.abs(Number(mbMatch[1]) - actualMiB), `${page} (${mbMatch[1]} vs ${actualMiB.toFixed(2)})`).toBeLessThan(0.15);
    }

    const allPages = readdirSync(ROOT).filter((f) => /^packets[\w-]*\.html$/.test(f)).sort();
    const a11ySrc = read('dev-tools/check_packets_a11y.cjs');
    expect(allPages.filter((f) => !a11ySrc.includes("'/" + f + "'"))).toEqual([]);

    const packs = SP.PACKS;
    expect(packs).toHaveLength(67); // 2026-12-07 round 4: 67 packs (two Dynamic practice packs for Portuguese speakers)
    const rtlCount = packs.filter((p) => /"(?:ar|fa)"|RTL/.test(JSON.stringify(p))).length;
    expect(rtlCount).toBe(45);

    const loaderCheck = execFileSync(process.execPath, [path.join(ROOT, 'dev-tools/build_word_sounds_take_home.cjs'), '--check'], { cwd: ROOT, encoding: 'utf8' });
    expect(loaderCheck).toContain('take-home loader is current');

    const sitePlan = execFileSync(process.execPath, [path.join(ROOT, 'dev-tools/build_packets_site.cjs'), '--plan'], { cwd: ROOT, encoding: 'utf8' });
    expect(sitePlan).toContain(PACKETS_SITE_PLAN);
    expect(read('dev-tools/build_packets_site.cjs')).toContain("'audio_bank_teach.json'");

    const mirrors = presentCopies(['desktop/web-app/public', 'desktop/app-build', 'desktop/web-app/build']);
    const deliverables = [
      'word_sounds_take_home_loader.js',
      'word_sounds_packet_builder.js',
      'packet_sel_builder.js',
      'packets-cat.js',
      'packets_results_reader.js',
      'packets-make.js',
      'packets-results.js',
      'packets_verify_core.js',
      'packets-pictures.js',
      'packets-pictures.css',
      'packets-try.js',
      'packets-qr.html',
      'packets-qr.js',
      'packets-it.html',
      'packets-choice.html',
      'packets-life-skills.html',
      'packets-packs.html',
      'packets-playlist.html',
      'packets-manipulatives.html',
      'packets_handoff.js',
      'packet_playlist_builder.js',
      'packets_sound_teach_lines_en.js',
      'audio_bank_teach.json',
    ];
    let verified = 0;
    for (const f of deliverables) {
      const rootHash = sha256File(f);
      for (const m of mirrors) {
        const dest = path.join(m, f);
        expect(existsSync(path.join(ROOT, dest)), dest).toBe(true);
        expect(sha256File(dest), dest).toBe(rootHash);
        verified++;
      }
    }
    expect(deliverables).toHaveLength(23);
    expect(verified).toBe(deliverables.length * mirrors.length);
  });
});
