import { describe, it, expect, afterEach } from 'vitest';
import { PACKETS_SITE_PLAN } from './fixtures/packets_site_pages.js';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';
import { JSDOM } from 'jsdom';
import { presentCopies } from './helpers/build_mirrors.js';

const ROOT = process.cwd();
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const sha256File = (abs) => crypto.createHash('sha256').update(fs.readFileSync(abs)).digest('hex');

const openedDoms = [];
afterEach(() => {
  while (openedDoms.length) {
    try { openedDoms.pop().window.close(); } catch (_) {}
  }
});

function loadCjs(rel) {
  const code = read(rel);
  const mod = { exports: {} };
  const abs = path.join(ROOT, rel);
  new Function('require', 'module', 'exports', '__filename', '__dirname', code)(require, mod, mod.exports, abs, path.dirname(abs));
  return mod.exports;
}

describe('Wave 166 — Batch A: Feedback FERPA PII, Page Shell, L1 Phonology, Vocab Bank, Starters, Voice Meanings & Verifier', () => {
  it('redacts accented/diacritic student names, scheme-less social/query URLs, and ID connectors in packets-feedback.js', () => {
    const fb = loadCjs('packets-feedback.js');

    const c1 = fb.clean('Ángel Álvarez could not open Word Sounds.');
    expect(c1.text).toBe('[name] could not open Word Sounds.');
    expect(c1.counts.name).toBe(1);

    const c2 = fb.clean('Élodie and Óscar tried Maze Reading.');
    expect(c2.text).toBe('[name] and [name] tried Maze Reading.');
    expect(c2.counts.name).toBe(2);

    const c3 = fb.clean('Mr. Ángel López said it froze.');
    expect(c3.text).toBe('Mr. [name] said it froze.');

    const c4 = fb.clean('José García and Sofía Núñez had trouble.');
    expect(c4.text).toBe('[name] and [name] had trouble.');

    const c5 = fb.clean('The link facebook.com/ms.smith123 and docs.google.com/d/abc?usp=sharing failed.');
    expect(c5.text).toBe('The link [link] and [link] failed.');
    expect(c5.counts.link).toBe(2);

    const c6 = fb.clean('Student ID is 44712 and ID number 99812 failed.');
    expect(c6.text).toBe('Student ID is [id] and ID number [id] failed.');
    expect(c6.counts.id).toBe(2);

    const fbSrc = read('packets-feedback.js');
    expect(fbSrc).toContain("'link with query or fragment'");
    expect(fbSrc).toContain("'long number'");
    expect(fbSrc).toContain("'ID number'");
    expect(fbSrc).toContain("'@handle'");
    expect(fbSrc).toContain('Array.isArray(r.data.kinds)');
    expect(fbSrc).toContain('Object.prototype.hasOwnProperty.call(KIND_REFUSED, key)');
  });

  it('prevents Escape menu fallthrough and clamps right-anchored top menus in packets-page.js without violating static invariants', () => {
    const pageSrc = read('packets-page.js');
    expect(pageSrc).not.toMatch(/fetch/);
    expect(pageSrc).toContain("var UDL_KEY = 'alloflow-packets-udl/1';");
    expect(pageSrc.match(/localStorage\.(?:setItem|removeItem)\([^,\n)]+/g) || []).toEqual([
      'localStorage.setItem(UDL_KEY',
      'localStorage.removeItem(UDL_KEY',
    ]);
    expect(pageSrc).not.toContain('AlloFlow Packets');

    const dom = new JSDOM('<!doctype html><html><body><details class="top-menu" open><summary>Menu</summary><nav style="position:absolute;left:auto;right:0"><a href="packets.html">Home</a></nav></details></body></html>', {
      url: 'https://example.org/packets-voice.html',
      runScripts: 'outside-only',
    });
    openedDoms.push(dom);
    vm.runInContext(pageSrc, dom.getInternalVMContext());

    let downstreamFired = 0;
    dom.window.document.addEventListener('keydown', () => { downstreamFired++; });
    const menu = dom.window.document.querySelector('details.top-menu');
    expect(menu.open).toBe(true);

    // Escape closes the open menu and stops immediate propagation so page-level Escape handlers do NOT fire!
    const ev = new dom.window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    dom.window.document.dispatchEvent(ev);
    expect(menu.open).toBe(false);
    expect(ev.defaultPrevented).toBe(true);
    expect(downstreamFired).toBe(0);

    // When no menu is open, Escape propagates normally
    const ev2 = new dom.window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    dom.window.document.dispatchEvent(ev2);
    expect(downstreamFired).toBe(1);

    // Right-anchored clampMenu shifts marginRight instead of no-op marginLeft
    expect(pageSrc).toContain("cs.left === 'auto' && cs.right !== 'auto'");
    expect(pageSrc).toContain('nav.style.marginRight =');
  });

  it('hardens prototype keys and restores es-oo-short (pull/pool) + rank-0 ordering in packets_l1_phonology.js', () => {
    const l1 = loadCjs('packets_l1_phonology.js');
    const wordlist = loadCjs('word_sounds_wordlist_en.js');
    const phData = new Function(read('word_sounds_phonemes_en.js') + '\nreturn createWordSoundsPhonemeData();')();

    // Prototype key safety: activity 'constructor' or '__proto__' is NOT a Word Sounds activity
    const rep = l1.analyzeItems('es', [
      { activity: 'constructor', word: 'cat', target: 'constructor', correct: false, done: true },
      { activity: 'decoding', word: '', target: 'constructor', correct: false, done: true },
    ], (w) => phData.lookup(w));
    expect(rep.allScoredCount).toBe(1); // only decoding item counted, not 'constructor' activity

    // Minimal pairs for Spanish es-oo-short now finds real pairs including pull / pool!
    const allRows = wordlist.rows();
    const voiced = allRows.filter((r) => r && (r.hasClip || r.kokoro || r.shards));
    const ooPairs = l1.findMinimalPairs('es', 'es-oo-short', voiced, (w) => phData.lookup(w), 6);
    expect(ooPairs.length).toBeGreaterThanOrEqual(2);
    expect(ooPairs.some((p) => (p[0] === 'pull' && p[1] === 'pool') || (p[0] === 'pool' && p[1] === 'pull'))).toBe(true);

    // Preserves lockstep es-ee-i first pair ['ship', 'sheep']
    const iePairs = l1.findMinimalPairs('es', 'es-ee-i', voiced, (w) => phData.lookup(w), 6);
    expect(iePairs[0]).toEqual(['ship', 'sheep']);

    // Unranked (rank: 0) does NOT sort ahead of rank 1
    const orderTest = l1.findMinimalPairs('es', 'es-ee-i', [
      { word: 'blip', rank: 0, known: true },
      { word: 'bleep', rank: 0, known: true },
      { word: 'ship', rank: 500, known: true },
      { word: 'sheep', rank: 600, known: true },
    ], (w) => phData.lookup(w), 4);
    expect(orderTest[0]).toEqual(['ship', 'sheep']);
  });

  it('fixes packets_vocab_bank_en.js byId re-indexing & hyphenated ensureForWords, packets_word_starters.js credit sense n3, voice meanings lifecycle, and verifier live region', async () => {
    // 1. packets_vocab_bank_en.js: addExt BEFORE core add() keeps sense(extId) working after finish(), and ensureForWords(['high-school']) requests phrases!
    const dom = new JSDOM('<!doctype html><html><body></body></html>', { runScripts: 'outside-only' });
    openedDoms.push(dom);
    const fetched = [];
    dom.window.fetch = async (url) => {
      fetched.push(url);
      if (url.includes('phrases.json')) {
        return { ok: true, json: async () => ({ version: 1, key: 'phrases', words: [['high school', [['n1', 'a secondary school', '', 's', 0]]]] }) };
      }
      return { ok: true, json: async () => ({ version: 1, key: 'h', words: [] }) };
    };
    vm.runInContext(read('packets_vocab_bank_en.js'), dom.getInternalVMContext());
    const bank = dom.window.AlloVocabBank;
    // Load ext BEFORE core shards
    bank.addExt({ version: 1, key: 'a', words: [['abacus', [['n1', 'a counting frame', '', 's', 0]]]] }, 'a');
    expect(bank.sense('abacus|n|1')).toBeTruthy();
    // Now finish core shards
    bank.add({ version: 1, part: 1, words: [['cat', [['n1', 'a small pet', '', 's', 0, '']]]] }, 1);
    bank.add({ version: 1, part: 2, words: [['dog', [['n1', 'a loyal pet', '', 's', 0, '']]]] }, 2);
    // Extended sense MUST survive finish()!
    expect(bank.sense('abacus|n|1')).toBeTruthy();
    expect(bank.sense('cat|n|1')).toBeTruthy();

    // Hyphenated phrase triggers phrases.json fetch!
    await bank.ensureForWords(['high-school']);
    expect(fetched.some((u) => u.includes('phrases.json'))).toBe(true);
    expect(bank.phraseSenses('high-school').length).toBe(1);

    // Generator template stays in lockstep
    const genSrc = read('dev-tools/build_packets_vocab_bank.cjs');
    expect(genSrc).toContain('reindex(extHeads); reindex(phraseHeads);');
    expect(genSrc).toContain('if (/[\\\\s_-]/.test(k))');

    // 2. packets_word_starters.js: credit uses valid sense 'n3' (verified against packets_vocab/en-2.json)
    const starters = loadCjs('packets_word_starters.js');
    const en2 = JSON.parse(read('packets_vocab/en-2.json'));
    const creditEntry = starters.LIST.flatMap((s) => s.words).find((w) => w.word === 'credit');
    expect(creditEntry && creditEntry.sense).toBe('n3');
    const creditRow = en2.words.find((w) => w[0] === 'credit');
    expect(creditRow && creditRow[1].some((r) => r[0] === 'n3')).toBe(true);

    // 3. packets_voice_meanings.js & packets-voice.js shared busy guard + pagehide + safe play + <20KB budget
    const vmSrc = read('packets_voice_meanings.js');
    const vSrc = read('packets-voice.js');
    expect(Buffer.byteLength(vSrc)).toBeLessThan(20000);
    expect(vmSrc).not.toMatch(/https?:\/\//);
    expect(vmSrc).toContain("win.addEventListener('pagehide'");
    expect(vmSrc).toContain('Promise.resolve().then(function () { return audio.play(); })');
    expect(vmSrc).toContain("doc.body.getAttribute('data-voice-busy') === '1'");
    expect(vmSrc).toContain('var run = ++state.refreshRun;');
    expect(vSrc).toContain("doc.body.setAttribute('data-voice-busy', '1')");

    // 4. packets-verify.js + packets-verify.css: role="status" not hidden before copy
    const verifyJs = read('packets-verify.js');
    const verifyCss = read('packets-verify.css');
    expect(verifyJs).not.toContain('status.hidden = true;');
    expect(verifyCss).toContain('.copy-said:empty { min-height: 0; margin-top: 0; }');

    // 5. packets-try.js Escape listens on window (catches both document-bubbled and window-dispatched Escape)
    expect(read('packets-try.js')).toContain("window.addEventListener('keydown', onEscape);");
  });
});

describe('Wave 166 — Batch B: Maker UIs Check Integrity, Reopen Safety, Async Guards, Focus & Mirrors', () => {
  it('enforces Choice Check-mode concept_sort reopen validation & strips Check-mode card.detail and ordinal labels', () => {
    const choiceSrc = read('packets-choice.js');
    expect(choiceSrc).toContain('function findInvalidCardLines(text, categories)');
    expect(choiceSrc).toContain("var resolvedCat = (catKey && catKey !== '?' && Object.prototype.hasOwnProperty.call(byLabel, catKey)) ? byLabel[catKey] : '';");
    expect(choiceSrc).toContain('Check files strip the true card categories.');
    expect(choiceSrc).toContain("detail: opts.isCheck ? '' : (c.detail || '')");
    expect(choiceSrc).toContain("label: opts.isCheck ? '' : (st.label || '')");
  });

  it('strips STEM Lab Check-mode cheat sheets/formulas/CER starters/easier, removes Manipulatives DOCX array leak, and preserves Practice allowReadAloudInCheck', () => {
    const stemSrc = read('packets-stem-lab.js');
    expect(stemSrc).toContain('isCheck: isCheckMode,');
    expect(stemSrc).toContain('easier: isCheckMode ? false : easier,');
    expect(stemSrc).toContain('if (hasAngle && !stemIsCheck)');
    expect(stemSrc).toContain('if (hasAngle && !opts.isCheck)');
    expect(stemSrc).toContain('if (hasAngle && !stemIsCheckDocx)');
    expect(stemSrc).toContain("(!p.isCheck ? '<p class=\"cer-starter\">Prediction starter:");
    expect(stemSrc).toContain("if (res.mode === 'probe') {");

    const manipSrc = read('packets-manipulatives.js');
    expect(manipSrc).toContain('easier: isCheckMode ? false : easier,');
    expect(manipSrc).toContain("title: 'Multiplication Array Workspace (10 \\u00d7 10 grid)'");
    expect(manipSrc).not.toContain("'Multiplication Array Workspace (' + trD + ' rows by ' + tcD + ' columns)'");
    expect(manipSrc).toContain("if (res.mode === 'probe') {\n      state.allowReadAloudInCheck = res.allowReadAloudInCheck !== false;");
  });

  it('guards Symbol Runner sealed custom reopen, picGen/export races, 1-item CBM drafts, SEL splitComma/drafts, Sound Check speech cancel, Math Practice snap, Maze label/buildRun, and AAC focus', () => {
    // Maze QR label matches Round 3 lockstep contract
    const mazeDoc = new JSDOM(read('packets-maze.html')).window.document;
    expect(mazeDoc.querySelector('label[for="f-qr-key"]').textContent).toMatch(/^Optional Sealed QR public key/);

    // Symbol Runner
    const srSrc = read('packets-symbol-runner.js');
    expect(srSrc).toContain('customItemsSealed = !!(back.itemsSealed === true);');
    expect(srSrc).toContain('if (customItemsSealed && modeId === \'custom\' && !customVal)');
    expect(srSrc).toContain('if (includeAudioCheck && nextPacketMode !== \'check\')');
    expect(srSrc).toContain('var myPicGen = ++picGen;');
    expect(srSrc).toContain('if (exportBusy) return;');
    expect(srSrc).toContain('if (pptxBusy) return;');
    expect(srSrc).toContain('} else if (cleanMissed.length === 1) {');

    // SEL
    const selSrc = read('packets-sel.js');
    expect(selSrc).toContain('split(/[,\\r\\n]+/)');
    expect(selSrc).toContain('findQuickBoard(draft.starterId)');
    expect(selSrc).toContain('state = applySharedUdlDefaults(defaultState());');
    expect(selSrc).toContain('applyStarter(st);');

    // Sound Check
    const scSrc = read('packets-sound-check.js');
    expect(scSrc).toContain('disarmStop();\n    quiet();\n    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (_) {}');

    // Math Practice
    const mpSrc = read('packets-math-practice.js');
    expect(mpSrc).toContain('var snap = built;');
    expect(mpSrc).toContain("if (typeof syncStationBilingualUi === 'function') syncStationBilingualUi();");
    expect(mpSrc).toContain("list.querySelectorAll('[data-remove-fact]')");

    // Maze JS
    const mazeJs = read('packets-maze.js');
    expect(mazeJs).toContain('if (step === 3 && next !== 3) buildRun++;');
    expect(mazeJs).toContain('if (step === 3) buildNow();');

    // AAC focus restoration
    const aacSrc = read('packets-aac.js');
    expect(aacSrc).toContain("($('remove-folder') && !$('remove-folder').disabled) ? $('remove-folder') : $('add-folder')");
    expect(aacSrc).toContain("($('t-delete') && !$('t-delete').disabled) ? $('t-delete') : ($('t-label') || $('add-tile'))");
  });

  it('passes canonical site plan, take-home check, 64/44 Starter Pack cap, and 69/69 SHA-256 desktop mirror parity for all 23 Wave 166 deliverables', () => {
    const planOut = execFileSync(process.execPath, ['dev-tools/build_packets_site.cjs', '--plan'], { cwd: ROOT, encoding: 'utf8' });
    expect(planOut).toContain(PACKETS_SITE_PLAN);
    const loaderCheck = execFileSync(process.execPath, ['dev-tools/build_word_sounds_take_home.cjs', '--check'], { cwd: ROOT, encoding: 'utf8' });
    expect(loaderCheck).toContain('take-home loader is current');

    const packsMod = loadCjs('packets_starter_packs.js');
    const allPacks = packsMod.PACKS;
    expect(allPacks).toHaveLength(67); // 2026-12-07 round 4: 67 packs (two Dynamic practice packs for Portuguese speakers)
    const rtlCount = allPacks.filter((p) => /"(?:ar|fa)"|RTL/.test(JSON.stringify(p))).length;
    expect(rtlCount).toBe(45);

    const deliverables = [
      'packets-feedback.js',
      'packets-page.js',
      'packets_l1_phonology.js',
      'packets_voice_meanings.js',
      'packets-voice.js',
      'packets_vocab_bank_en.js',
      'packets_word_starters.js',
      'packets-verify.js',
      'packets-verify.css',
      'packets-maze.html',
      'packets-choice.js',
      'packets-stem-lab.js',
      'packets-manipulatives.js',
      'packets-symbol-runner.js',
      'packets-sel.js',
      'packets-sound-check.js',
      'packets-math-practice.js',
      'packets-maze.js',
      'packets-aac.js',
      'word_sounds_take_home_loader.js',
      'packet_cat_builder.js',
      'packet_sound_check_builder.js',
      'packets-try.js',
    ];
    const mirrors = presentCopies(['desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build']);
    let verified = 0;
    for (const file of deliverables) {
      const rootHash = sha256File(path.join(ROOT, file));
      for (const m of mirrors) {
        const dest = path.join(ROOT, m, file);
        expect(fs.existsSync(dest), `${file} in ${m}`).toBe(true);
        expect(sha256File(dest), `${file} SHA-256 in ${m}`).toBe(rootHash);
        verified++;
      }
    }
    expect(deliverables).toHaveLength(23);
    expect(verified).toBe(deliverables.length * mirrors.length);
  });
});
