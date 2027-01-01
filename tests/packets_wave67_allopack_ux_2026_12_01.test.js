// Wave 67: Packets Coverage Expansion & Deep UX Simplification
// - Universal .allopack.json & test_prep/*.json Offline Compiler + Bundle/Domain Picker
// - Read-Along Built-in K-12 Starter Passage Library (incl. Spanish)
// - Grade 6-8 ORF Screening Passages (Forms A, B, C)
// - Social Studies Starter Pack Subject Filter + Single-Source AAC/SEL Quick Boards
// - 10-Language Bilingual Bridge Alignment (adding so, ht, sw, fa RTL)
// - Extended Results Domain Strands & Closed-Loop Follow-Up Recommendations
// - Shared Visual Pipe-Row Card Editor (synced live with bulk text) & Calm Export Bars
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

// Some worktrees intentionally omit the large banks. Read the exact indexed
// file only for skip-worktree entries. A missing checkout file still fails.
function readBank(fname) {
  const rel = 'test_prep/' + fname;
  if (fs.existsSync(path.join(ROOT, rel))) return read(rel);
  const options = { cwd: ROOT, windowsHide: true, encoding: 'utf8', maxBuffer: 8 * 1024 * 1024 };
  const entry = execFileSync('git', ['ls-files', '-t', '--', rel], options).trim();
  expect(entry, rel + ' missing without a sparse checkout').toBe('S ' + rel);
  return execFileSync('git', ['show', ':' + rel], options);
}

require(path.join(ROOT, 'word_sounds_take_home_loader.js'));
const TH = globalThis.AlloWordSoundsTakeHome;
const CHOICE_ADAPTERS = require(path.join(ROOT, 'packet_sort_write_adapters.js'));
const CHOICE = require(path.join(ROOT, 'packet_choice_builder.js'));
const COMPILER = require(path.join(ROOT, 'packets_main_app_compiler.js'));
const VERIFY = require(path.join(ROOT, 'packets_verify_core.js'));
const SB = require(path.join(ROOT, 'packets_station_bilingual.js'));
const L1 = require(path.join(ROOT, 'packets_l1_phonology.js'));
const PROBES = require(path.join(ROOT, 'psychometric_probes.js'));
const PC = require(path.join(ROOT, 'packet_check_builder.js'));
const SP = require(path.join(ROOT, 'packets_starter_packs.js'));
const AAC = require(path.join(ROOT, 'packet_aac_builder.js'));
const SEL = require(path.join(ROOT, 'packet_sel_builder.js'));
const RR = require(path.join(ROOT, 'packets_results_reader.js'));
const FU = require(path.join(ROOT, 'packets_followup.js'));

function mountPage(htmlFile) {
  const html = read(htmlFile);
  const headScripts = [...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/gi)].map((m) => m[1]);
  const dom = new JSDOM(html, {
    url: `https://packets.local/${htmlFile}`,
    runScripts: 'outside-only',
    pretendToBeVisual: true,
  });
  const win = dom.window;
  const doc = win.document;
  win.URL.createObjectURL = () => 'blob:w67-preview';
  win.URL.revokeObjectURL = () => {};
  win.scrollTo = () => {};
  win.HTMLElement.prototype.scrollIntoView = () => {};
  for (const src of headScripts) {
    vm.runInContext(read(src), dom.getInternalVMContext(), { filename: src });
  }
  doc.dispatchEvent(new win.Event('DOMContentLoaded', { bubbles: true }));
  return { dom, win, doc };
}

describe('Wave 67 — Universal AlloPack (.allopack.json) & Test Prep (test_prep/*.json) Compiler', () => {
  it('inspects all 67 real allopacks/current/*.allopack.json bundles and compiles diverse resource types closed/0/0', () => {
    const packDir = path.join(ROOT, 'allopacks', 'current');
    const files = fs.readdirSync(packDir).filter((f) => f.endsWith('.allopack.json')).sort();
    expect(files.length).toBeGreaterThanOrEqual(60);

    let totalCompilable = 0;
    const seenKinds = new Set();
    for (const f of files) {
      const raw = fs.readFileSync(path.join(packDir, f), 'utf8');
      const bundle = COMPILER.inspectBundle(raw);
      expect(bundle.ok, f).toBe(true);
      expect(bundle.isBundle, f).toBe(true);
      expect(bundle.bundleKind, f).toBe('allopack');
      expect(bundle.resources.length, f).toBeGreaterThan(0);
      totalCompilable += bundle.resources.length;
      bundle.resources.forEach((r) => seenKinds.add(r.kind));
    }
    expect(totalCompilable).toBeGreaterThan(600);
    expect([...seenKinds]).toEqual(expect.arrayContaining(['quiz', 'concept_sort', 'writing', 'anchor_chart', 'timeline']));

    // Compile multiple resources from a real AlloPack and confirm verifyPacket closed/0/0 + lightweight reopening payload
    const samplePackRaw = fs.readFileSync(path.join(packDir, files[0]), 'utf8');
    const b0 = COMPILER.inspectBundle(samplePackRaw);
    for (let idx = 0; idx < Math.min(4, b0.resources.length); idx++) {
      const built = COMPILER.compileActivityPacket({
        artifact: samplePackRaw,
        resourceIndex: idx,
        loader: TH,
        choiceBuilder: CHOICE,
        choiceAdapters: CHOICE_ADAPTERS,
      });
      const rep = VERIFY.verifyPacket(built.html);
      expect(rep.result, `${files[0]}[${idx}]`).toBe('closed');
      expect(rep.counts.look).toBe(0);
      expect(rep.counts.notExpected).toBe(0);
      // Selected single resource stored (not entire 1MB pack)
      expect(built.manifest.compiled.sourceArtifact).toBeTruthy();
      expect(built.manifest.compiled.sourceArtifact.history).toBeUndefined();
    }
  });

  it('inspects real test_prep/*.json item banks, slices by domainId & maxItems, strips reference URLs, and compiles closed/0/0', () => {
    for (const fname of ['act_foundation_pilot.json', 'ap_biology_foundation_pilot.json']) {
      const raw = readBank(fname);
      const bundle = COMPILER.inspectBundle(raw);
      expect(bundle.ok, fname).toBe(true);
      expect(bundle.isBundle, fname).toBe(true);
      expect(bundle.bundleKind, fname).toBe('test_prep');
      expect(bundle.domains.length, fname).toBeGreaterThanOrEqual(2);
      expect(bundle.totalItems, fname).toBeGreaterThanOrEqual(100);

      const firstDom = bundle.domains[0];
      const insp = COMPILER.inspectArtifact(raw, '', { domainId: firstDom.id, maxItems: 12 });
      expect(insp.ok).toBe(true);
      expect(insp.kind).toBe('quiz');
      expect(insp.unitCount).toBe(12);
      expect(insp.stripReport.urlsStripped).toBeGreaterThan(0);

      const built = COMPILER.compileActivityPacket({
        artifact: raw,
        domainId: firstDom.id,
        maxItems: 12,
        mode: 'probe',
        loader: TH,
        choiceBuilder: CHOICE,
        choiceAdapters: CHOICE_ADAPTERS,
      });
      const rep = VERIFY.verifyPacket(built.html);
      expect(rep.result, fname).toBe('closed');
      expect(rep.counts.look).toBe(0);
      expect(rep.counts.notExpected).toBe(0);
    }
  });

  it('shows compact Bundle / Domain Picker on packets-compile.html ONLY for bundles and hides it for single activities', () => {
    const { dom, win, doc } = mountPage('packets-compile.html');
    try {
      // Default sample_quiz is a single activity -> bundle picker stays hidden
      expect(doc.getElementById('bundle-picker').hidden).toBe(true);

      // Click sample_allopack -> shows resource picker with 3 resources
      doc.querySelector('[data-sample-id="sample_allopack"]').click();
      expect(doc.getElementById('bundle-picker').hidden).toBe(false);
      expect(doc.getElementById('bundle-allopack-row').hidden).toBe(false);
      expect(doc.getElementById('bundle-testprep-row').hidden).toBe(true);
      const resSel = doc.getElementById('f-bundle-resource');
      expect(resSel.options.length).toBe(3);
      resSel.value = '1';
      resSel.dispatchEvent(new win.Event('change', { bubbles: true }));
      expect(doc.getElementById('step-1-detect').textContent).toContain('Weather vs. Climate Check');

      // Click sample_test_prep -> shows domain & limit pickers
      doc.querySelector('[data-sample-id="sample_test_prep"]').click();
      expect(doc.getElementById('bundle-picker').hidden).toBe(false);
      expect(doc.getElementById('bundle-allopack-row').hidden).toBe(true);
      expect(doc.getElementById('bundle-testprep-row').hidden).toBe(false);
      const domSel = doc.getElementById('f-bundle-domain');
      expect([...domSel.options].map((o) => o.value)).toEqual(['all', 'reading', 'math']);
      domSel.value = 'math';
      domSel.dispatchEvent(new win.Event('change', { bubbles: true }));
      expect(doc.getElementById('step-1-detect').textContent).toContain('2 items/parts');

      // Step 2 -> Step 3 mounts quiet "Add to Unit Playlist" button
      doc.getElementById('next-1').click();
      doc.getElementById('next-2').click();
      expect(doc.querySelector('#step-3 .actions-file [data-add-to-playlist]')).toBeTruthy();

      // Switch back to single-activity sample_quiz -> bundle picker hides again
      doc.getElementById('back-3').click();
      doc.getElementById('back-2').click();
      doc.querySelector('[data-sample-id="sample_quiz"]').click();
      expect(doc.getElementById('bundle-picker').hidden).toBe(true);
    } finally {
      dom.window.close();
    }
  });
});

describe('Wave 67 — Read-Along Starters, Grade 6-8 ORF, Social Studies Filter & Single-Source Quick Boards', () => {
  it('offers 13 built-in K-12 starter passages on packets-read-along.html without pre-filling #f-text on boot', () => {
    const { dom, win, doc } = mountPage('packets-read-along.html');
    try {
      expect(doc.getElementById('f-text').value).toBe('');
      expect(doc.getElementById('make-said').textContent).toBe('Type a passage in step 1 first.');
      const sel = doc.getElementById('f-starter-passage');
      expect(sel).toBeTruthy();
      // Original eight plus two decodable passages and three content-area passages.
      expect([...sel.options].map((opt) => opt.value)).toEqual([
        '', 'ra_g12_garden_seed', 'ra_g23_rain_clouds', 'ra_g35_signals_sea', 'ra_g45_library_lantern',
        'ra_g68_ocean_vents', 'ra_g68_town_budget', 'ra_g912_hilo_bike_shop', 'ra_es_jardin_escuela',
        'ra_k1_decodable_ship_shop', 'ra_g23_vowel_teams_rain', 'ra_g23_science_bees',
        'ra_g45_science_volcanoes', 'ra_g45_civics_bridges',
      ]);

      // Pick Spanish starter -> populates title, passage, and sets #f-lang to es
      sel.value = 'ra_es_jardin_escuela';
      sel.dispatchEvent(new win.Event('change', { bubbles: true }));
      expect(doc.getElementById('f-title').value).toBe('El jardín de la escuela');
      expect(doc.getElementById('f-lang').value).toBe('es');
      expect(doc.getElementById('f-text').value).toContain('tomate');
      expect(doc.querySelectorAll('#line-rows .voice-row').length).toBeGreaterThanOrEqual(3);
    } finally {
      dom.window.close();
    }
  });

  it('adds Grade 6-8 ORF Forms A, B, and C with exact word counts and renders monochrome examiner sheets', () => {
    expect(PROBES.ORF_SCREENING_PASSAGES['6-8']).toBeTruthy();
    for (const [form, expectedWords] of [['A', 205], ['B', 200], ['C', 200]]) {
      const p = PROBES.ORF_SCREENING_PASSAGES['6-8'][form][0];
      expect(p.wordCount).toBe(expectedWords);
      expect(p.text.trim().split(/\s+/).length).toBe(expectedWords);
      expect(p.questions).toHaveLength(3);
    }
    const catalog = PC.listLiteracyCbmForms({ ORF_SCREENING_PASSAGES: PROBES.ORF_SCREENING_PASSAGES });
    expect(catalog.ORF.grades).toEqual(['K', '1', '2', '3-5', '6-8']);

    const sheetHtml = PC.buildLiteracyCbmExaminerHtml('ORF', '6-8-B', {
      banks: { ORF_SCREENING_PASSAGES: PROBES.ORF_SCREENING_PASSAGES },
    });
    const htmlStr = typeof sheetHtml === 'string' ? sheetHtml : (sheetHtml && sheetHtml.html) || '';
    expect(htmlStr).toContain('Mapping the Quiet Floor');
    expect(htmlStr).toContain('Marie Tharp');
    expect(htmlStr).not.toMatch(/https?:\/\//i);
  });

  it('exposes Social Studies subject filter in Starter Packs and single-source quickBoards() in AAC & SEL builders', () => {
    expect(SP.SUBJECTS).toContain('Social Studies');
    const ssPacks = SP.PACKS.filter((p) => p.subject === 'Social Studies');
    expect(ssPacks.map((p) => p.id)).toEqual(expect.arrayContaining(['oer_civics_branches_g68', 'oer_bill_to_law_g68']));

    expect(AAC.quickBoards()).toHaveLength(3);
    expect(AAC.starterById('qb_token_economy').tokenBoard).toBe(true);
    expect(SEL.quickBoards()).toHaveLength(2);
    expect(SEL.findStarter('sel_qb_body_check').quickBoard).toBe(true);
  });
});

describe('Wave 67 — 10-Language Bilingual Bridge, Extended Results Strands & Closed-Loop Follow-Up', () => {
  it('aligns all 22 home-language packs with packets_l1_phonology.js including RTL Farsi/Dari (fa), Arabic (ar), Pashto (ps), Urdu (ur)', () => {
    const l1Codes = L1.LANGUAGES.map((l) => l.code).sort();
    // 2026-12-28 (Wave 3): packets_l1_phonology.js now covers all 22 non-English home languages matching SB.ALL_LANGUAGES.
    expect(SB.ALL_LANGUAGES.slice().sort()).toEqual(l1Codes);
    expect(SB.LANGUAGES.fa.dir).toBe('rtl');
    expect(SB.LANGUAGES.so.dir).toBe('ltr');
    expect(SB.LANGUAGES.ht.dir).toBe('ltr');
    expect(SB.LANGUAGES.sw.dir).toBe('ltr');

    const keys = Object.keys(SB.LANGUAGES.es.strings);
    for (const code of ['so', 'ht', 'sw', 'fa']) {
      for (const k of keys) {
        expect(typeof SB.LANGUAGES[code].strings[k], `${code}.${k}`).toBe('string');
        expect(SB.LANGUAGES[code].strings[k].trim().length, `${code}.${k}`).toBeGreaterThan(0);
      }
    }

    // Build a compiled packet with Farsi (fa) RTL and verify closed/0/0 + RTL dir attribute
    const built = COMPILER.compileActivityPacket({
      artifact: COMPILER.sampleById('sample_quiz').artifact,
      homeLanguages: ['fa', 'so'],
      loader: TH,
      choiceBuilder: CHOICE,
      choiceAdapters: CHOICE_ADAPTERS,
      stationBilingual: SB,
    });
    const rep = VERIFY.verifyPacket(built.html);
    expect(rep.result).toBe('closed');
    expect(rep.counts.look).toBe(0);
    expect(rep.counts.notExpected).toBe(0);
    expect(built.html).toContain(SB.LANGUAGES.fa.nativeName);
    expect(built.html).toContain(SB.LANGUAGES.so.nativeName);
  });

  it('groups extended activities into dedicated domain strands and generates extended closed-loop follow-up specs', async () => {
    const makeRes = (activity, word, correct) => JSON.stringify({
      kind: 'alloflow-take-home-result',
      schemaVersion: 3,
      sessionId: 'w67-' + activity,
      lessonId: 'w67-l-' + activity,
      lessonTitle: 'W67 ' + activity,
      mode: 'practice',
      learner: 'Cedar9',
      startedAt: '2026-12-01T14:00:00.000Z',
      finishedAt: '2026-12-01T14:02:00.000Z',
      durationMs: 120000,
      items: [{ n: 1, itemId: 'i1', activity, word, target: word, responses: [correct ? word : 'wrong'], correct, firstTry: correct, attempts: correct ? 1 : 2 }],
    });

    const parsed = await Promise.all([
      RR.read(makeRes('manip_clock', '3:15 PM', false), 'clock.json'),
      RR.read(makeRes('stem_forces_lever', 'Torque balance', false), 'lever.json'),
      RR.read(makeRes('life_calendar', 'Dentist 3:00 PM', false), 'cal.json'),
      RR.read(makeRes('concept_sort', 'Solid vs Liquid', false), 'sort.json'),
      RR.read(makeRes('custom_unknown_xyz', 'Other item', true), 'other.json'),
    ]);
    const sessions = parsed.map((p) => (p.sessions && p.sessions[0]) || p.session);
    expect(sessions[0].byStrand[0].strand).toBe('visual_math');
    expect(sessions[1].byStrand[0].strand).toBe('stem_labs');
    expect(sessions[2].byStrand[0].strand).toBe('life_skills');
    expect(sessions[3].byStrand[0].strand).toBe('choice_writing');
    expect(sessions[4].byStrand[0].strand).toBe('other');

    const group = RR.addUp(sessions);
    const plan = FU.analyzeFollowup({ scope: 'student', learner: group.learners[0] }, { reader: RR });
    expect(plan.targets.manipulatives.href).toBe('packets-manipulatives.html');
    expect(plan.targets.stem_lab.href).toBe('packets-stem-lab.html');
    expect(plan.targets.life_skills.href).toBe('packets-life-skills.html');
    expect(plan.targets.choice_board.href).toBe('packets-choice.html');
  });
});

describe('Wave 67 — Shared Visual Pipe-Row Card Editors & Calm Vocab/Maze Export Bars', () => {
  it('mounts visual card editors on packets-choice.html and packets-manipulatives.html synced bidirectionally with bulk textareas', () => {
    const ch = mountPage('packets-choice.html');
    try {
      // Switch to Concept Sort and advance to Step 2
      const sortRadio = ch.doc.querySelector('input[name="activity"][value="concept_sort"]');
      sortRadio.checked = true;
      sortRadio.dispatchEvent(new ch.win.Event('change', { bubbles: true }));
      ch.doc.getElementById('next-1').click();

      const editor = ch.doc.querySelector('[data-pipe-editor-for="f-cs-cards"]');
      expect(editor).toBeTruthy();
      const beforeRows = editor.querySelectorAll('.pipe-card').length;
      expect(beforeRows).toBeGreaterThanOrEqual(2);

      // Edit first card text input -> updates #f-cs-cards textarea live
      const firstInput = editor.querySelector('.pipe-card[data-pipe-row="0"] input[data-pipe-col="0"]');
      firstInput.value = 'Glacier ice';
      firstInput.dispatchEvent(new ch.win.Event('input', { bubbles: true }));
      expect(ch.doc.getElementById('f-cs-cards').value).toContain('Glacier ice');

      // Click "+ Add card" -> increases row count
      editor.querySelector('[data-pipe-add="f-cs-cards"]').click();
      expect(editor.querySelectorAll('.pipe-card').length).toBe(beforeRows + 1);
    } finally {
      ch.dom.window.close();
    }

    const mn = mountPage('packets-manipulatives.html');
    try {
      mn.doc.getElementById('next-1').click();
      const editor = mn.doc.querySelector('[data-pipe-editor-for="f-items"]');
      expect(editor).toBeTruthy();
      const initialCards = editor.querySelectorAll('.pipe-card').length;
      expect(initialCards).toBeGreaterThanOrEqual(2);

      // Edit bulk textarea directly -> visual cards re-sync live
      const ta = mn.doc.getElementById('f-items');
      ta.value = '15 | Build 15 with base-ten blocks. | value\n28 | Build 28 with base-ten blocks. | value';
      ta.dispatchEvent(new mn.win.Event('input', { bubbles: true }));
      expect(editor.querySelectorAll('.pipe-card').length).toBe(2);
      expect(editor.querySelector('.pipe-card[data-pipe-row="1"] input[data-pipe-col="0"]').value).toBe('28');
    } finally {
      mn.dom.window.close();
    }
  });

  it('separates vocabulary print exports and week plans, and folds the legacy Maze QR key', () => {
    const vDoc = new JSDOM(read('packets-vocab.html')).window.document;
    const primaryRow = vDoc.querySelector('#paper > .paper-row');
    // Digital plans must be reachable even when the On paper section is hidden.
    expect([...primaryRow.querySelectorAll('button,a')].map((n) => n.id)).toEqual([
      'print-worksheet',
      'print-cards',
      'print-vocab-di-script',
      'download-bundle',
    ]);
    expect(vDoc.getElementById('print-vocab-di-script').textContent).toBe('Teacher script');
    const plan = vDoc.getElementById('week-prior-fold');
    expect(plan.tagName).toBe('DETAILS');
    expect(plan.closest('#paper')).toBeNull();
    expect(plan.open).toBe(false);
    expect(vDoc.getElementById('vocab-practice-extras').closest('#paper')).toBeNull();
    for (const [id, wording] of [['download-week-zip', 'mixed review'], ['download-deep-week-zip', 'final check']]) {
      const button = plan.querySelector('#' + id);
      expect(button.textContent).toContain(wording);
      expect(button.hidden).toBe(true);
      expect(plan.querySelector('#' + button.getAttribute('aria-describedby')).textContent).toContain('Day 4');
    }
    for (const node of primaryRow.querySelectorAll('button,a')) expect(node.hidden, node.id).toBe(true);
    const moreFold = vDoc.getElementById('paper-more');
    expect(moreFold && moreFold.tagName).toBe('DETAILS');
    expect(moreFold.hasAttribute('open')).toBe(false);
    for (const id of ['print-frayer', 'download-frayer-docx', 'print-flashcards', 'worksheet-audio', 'open-present-export', 'open-symbol-runner']) {
      expect(moreFold.querySelector('#' + id), id).toBeTruthy();
    }

    const mDoc = new JSDOM(read('packets-maze.html')).window.document;
    const legacyQr = mDoc.getElementById('maze-legacy-qr');
    expect(legacyQr && legacyQr.tagName).toBe('DETAILS');
    expect(legacyQr.hasAttribute('open')).toBe(false);
    expect(legacyQr.querySelector('#f-qr-key')).toBeTruthy();
  });
});
