// @vitest-environment jsdom
// Wave 70 (2026-12-02):
// - Zero-pipe-syntax visual card editors across remaining Choice Board & SEL textareas
// - 12 curated Unit Playlist starter arcs & 43 stage catalog entries (K-12 + Transition)
// - Literacy CBM shared UDL print-default sync & 1-click ORF/NWF/LNF/RAN follow-up handoffs
// - End-to-end closed-loop MTSS #import-draft + automatic #f-batch-names pre-fill across makers
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const read = (f) => readFileSync(path.join(ROOT, f), 'utf8');

require('../word_sounds_take_home_loader.js');
const TH = globalThis.AlloWordSoundsTakeHome;
const HO = require('../packets_handoff.js');
const SB = require('../packets_station_bilingual.js');
const SW = require('../packet_sort_write_adapters.js');
const CH = require('../packet_choice_builder.js');
const MZ = require('../packet_maze_builder.js');
const MN = require('../packet_manipulative_builder.js');
const ST = require('../packet_stem_lab_builder.js');
const LS = require('../packet_life_skills_builder.js');
const SEL = require('../packet_sel_builder.js');
const PL = require('../packet_playlist_builder.js');
const VERIFY = require('../packets_verify_core.js');

const PL_BUILDERS = {
  choice: CH,
  sortWrite: SW,
  maze: MZ,
  manipulatives: MN,
  stemLab: ST,
  lifeSkills: LS,
  sel: SEL,
};

function mountPage(htmlFile, opts = {}) {
  const html = read(htmlFile);
  const headScripts = [...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/gi)].map((m) => m[1]);
  const hash = opts.hash ? (opts.hash.startsWith('#') ? opts.hash : '#' + opts.hash) : '';
  const dom = new JSDOM(html, {
    url: `https://packets.test/${htmlFile}${hash}`,
    runScripts: 'outside-only',
    pretendToBeVisual: true,
  });
  const w = dom.window;
  const d = w.document;
  w.URL.createObjectURL = () => 'blob:w70-preview';
  w.URL.revokeObjectURL = () => {};
  w.scrollTo = () => {};
  w.HTMLElement.prototype.scrollIntoView = () => {};
  if (opts.seedStorage) {
    Object.keys(opts.seedStorage).forEach((k) => {
      const v = typeof opts.seedStorage[k] === 'string' ? opts.seedStorage[k] : JSON.stringify(opts.seedStorage[k]);
      w.localStorage.setItem(k, v);
    });
  }
  for (const src of headScripts) {
    if (!src || /^https?:/.test(src)) continue;
    vm.runInContext(read(src), dom.getInternalVMContext(), { filename: src });
    if (src === 'packets_handoff.js' && typeof opts.patchHandoff === 'function') {
      opts.patchHandoff(w.AlloPacketHandoff, w);
    }
  }
  d.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));
  return { dom, w, d };
}

describe('Wave 70 — Visual Card Editors Across Remaining Choice Board & SEL Fields', () => {
  it('mounts visual card editors on all 4 Choice Board pipe-delimited fields and syncs Cloze cards bidirectionally', () => {
    const { dom, w, d } = mountPage('packets-choice.html');
    d.getElementById('next-1').click();

    for (const id of ['f-cs-cats', 'f-cs-cards', 'f-sq-steps', 'f-cbs-cats', 'f-cbs-cards', 'f-cbq-steps', 'f-cbc-qs', 'f-glossary']) {
      expect(d.querySelector(`[data-pipe-editor-for="${id}"]`), `editor for #${id}`).toBeTruthy();
    }

    // Add a Cloze question card and confirm #f-cbc-qs textarea updates live
    const beforeLines = d.getElementById('f-cbc-qs').value.split('\n').filter(Boolean).length;
    d.querySelector('[data-pipe-add="f-cbc-qs"]').click();
    const afterLines = d.getElementById('f-cbc-qs').value.split('\n').filter(Boolean).length;
    expect(afterLines).toBe(beforeLines + 1);
    expect(d.getElementById('f-cbc-qs').value).toContain('Write a sentence with ___ here. | answer');

    // Also verify SEL visual card editors (#f-ft-steps, #f-ck-steps, #f-ur-supports, #f-glossary)
    dom.window.close();
    const sel = mountPage('packets-sel.html');
    sel.d.getElementById('next-1').click();
    for (const id of ['f-ft-steps', 'f-ck-steps', 'f-ur-supports', 'f-glossary']) {
      expect(sel.d.querySelector(`[data-pipe-editor-for="${id}"]`), `SEL editor for #${id}`).toBeTruthy();
    }
    sel.dom.window.close();
  });
});

describe('Wave 70 — Expanded Unit Playlists (12 Curated Arcs & 43 Catalog Stages)', () => {
  it('ships 43 catalog stages and 12 K-12/Transition starter arcs that verify closed and round-trip on reopen', () => {
    expect(PL.STAGE_CATALOG).toHaveLength(43);
    const catalogIds = PL.STAGE_CATALOG.map((s) => s.id);
    expect(new Set(catalogIds).size).toBe(43);
    expect(catalogIds.slice(34)).toEqual([
      'st_morph_bridge_vccv', 'st_morph_builder_affix', 'st_morph_adv_roots',
      'st_gram_bridge_complete', 'st_gram_builder_subord', 'st_gram_adv_parallel',
      'st_comp_hilo_first_shift', 'st_comp_hs_urban_canopy', 'st_comp_arg_solar',
    ]);
    for (const id of [
      'st_civic_branches_choice',
      'st_stem_circuit_parallel',
      'st_stem_data_ramps',
      'st_stem_geom_angles',
      'st_stem_forces_torque',
    ]) {
      expect(catalogIds, `stage ${id}`).toContain(id);
    }

    // 2026-12-14: 12 since the 2026-12-13 DI breadth waves (311a3ff572) added 5 explicit K-8 DI arcs; the same count
    // is pinned by packets_wave14_playlist_packs_2026_11_24.test.js. The seven of Wave 70 are still the first seven.
    expect(PL.STARTER_ARCS.map((a) => a.id)).toEqual([
      'arc_sci_lit_g35', 'arc_frac_area_g46', 'arc_evidence_civics_g68', 'arc_transition_focus',
      'arc_early_elem_g23', 'arc_stem_engineering_g58', 'arc_community_indep_g912',
      'arc_math_cra_di_g35', 'arc_lit_comp_di_g46', 'arc_foundations_di_k2', 'arc_stem_life_di_g58', 'arc_algebra_integers_di_g68',
    ]);
    for (const arcId of ['arc_early_elem_g23', 'arc_stem_engineering_g58', 'arc_community_indep_g912']) {
      const arc = PL.arcById(arcId);
      expect(arc, `arc ${arcId}`).toBeTruthy();
      const built = PL.buildPlaylistPacket({
        arcId,
        loader: TH,
        builders: PL_BUILDERS,
        stationBilingual: SB,
        homeLanguages: ['es', 'fa'],
      });
      const report = VERIFY.verifyPacket(built.html);
      expect(report.result, `${arcId} verifyPacket`).toBe('closed');
      expect(report.counts.notExpected, `${arcId} notExpected`).toBe(0);
      expect(report.counts.look, `${arcId} look`).toBe(0);

      const reopened = PL.readPlaylistPacket(built.html, VERIFY);
      expect(reopened.ok, `${arcId} reopen`).toBe(true);
      expect(reopened.stages).toHaveLength(arc.stageIds.length);
      expect(reopened.homeLanguages).toEqual(['es', 'fa']);
    }
  });
});

describe('Wave 70 — Literacy CBM UDL Print Defaults Sync & Closed-Loop Follow-Up Handoffs', () => {
  it('seeds #f-lit-font and #f-lit-page-size from shared UDL defaults and hands off ORF, NWF, and LNF to practice makers', () => {
    const redirected = [];
    const { dom, w, d } = mountPage('packets-literacy-cbm.html', {
      seedStorage: {
        'alloflow-packets-packs-udl/1': { fontFamily: 'opendyslexic', pageSize: 'a4', form: 'B', bilingualLang: 'es' },
      },
      patchHandoff(ho) {
        ho.redirectDraft = async (draft, href) => {
          redirected.push({ draft, href });
          return true;
        };
      },
    });

    // Shared UDL defaults applied automatically
    expect(d.getElementById('f-lit-font').value).toBe('opendyslexic');
    expect(d.getElementById('f-lit-page-size').value).toBe('a4');

    // Type student code name and click follow-up in ORF -> Read-Along
    d.getElementById('f-lit-learner').value = 'AmberFox2';
    const fuBtn = d.getElementById('lit-cbm-followup');
    expect(fuBtn.textContent).toBe('Make Read-Along practice');
    fuBtn.click();
    expect(redirected).toHaveLength(1);
    expect(redirected[0].href).toBe('packets-read-along.html');
    // 2026-12-07: the ORF follow-up draft is now kind 'cbm_orf' (packets-literacy-cbm.js; wave 152 pins the same value).
    expect(redirected[0].draft.kind).toBe('cbm_orf');
    // 2026-12-07: the page now takes Form B from the shared defaults seeded above (2026-12-06; wave 151 pins it), so
    // the passage handed over is kindergarten Form B, not Form A ("I see the dog.").
    expect(d.getElementById('f-lit-form').value).toBe('B');
    expect(redirected[0].draft.text).toContain('Look at the snow falling down.');
    expect(redirected[0].draft.text).not.toContain('I see the dog.');
    expect(redirected[0].draft.studentCodes).toEqual(['AmberFox2']);

    // Switch to NWF -> Word Sounds
    d.getElementById('f-lit-kind').value = 'NWF';
    d.getElementById('f-lit-kind').dispatchEvent(new w.Event('change', { bubbles: true }));
    expect(fuBtn.textContent).toBe('Make phonics and sound practice'); // 2026-12-09: plain wording (owner)
    fuBtn.click();
    expect(redirected).toHaveLength(2);
    expect(redirected[1].href).toBe('packets-make.html');
    expect(redirected[1].draft.kind).toBe('cbm_nwf');
    expect(redirected[1].draft.studentCodes).toEqual(['AmberFox2']);

    // Switch to LNF -> Symbol Runner
    d.getElementById('f-lit-kind').value = 'LNF';
    d.getElementById('f-lit-kind').dispatchEvent(new w.Event('change', { bubbles: true }));
    expect(fuBtn.textContent).toBe('Make quick-naming practice'); // 2026-12-09: plain wording (owner)
    fuBtn.click();
    expect(redirected).toHaveLength(3);
    expect(redirected[2].href).toBe('packets-symbol-runner.html');
    expect(redirected[2].draft.kind).toBe('cbm_lnf_ran');
    expect(redirected[2].draft.studentCodes).toEqual(['AmberFox2']);
    expect(redirected[2].draft.missedItems.length).toBeGreaterThan(0);

    dom.window.close();
  });
});

describe('Wave 70 — End-to-End Closed-Loop MTSS Group Differentiation (#import-draft & Batch Pre-Fill)', () => {
  it('preserves studentCodes and focusSummary in AlloPacketHandoff.sanitizeDraft for core drafts', () => {
    const codes = ['AmberFox2', 'BlueHeron7', 'AmberFox2', '  CedarOwl5  '];
    const ra = HO.sanitizeDraft({ kind: 'read_along', title: 'Test', text: 'The fox ran fast.', studentCodes: codes, focusSummary: 'Fluency practice' });
    expect(ra.studentCodes).toEqual(['AmberFox2', 'BlueHeron7', 'CedarOwl5']);
    expect(ra.focusSummary).toBe('Fluency practice');

    const voc = HO.sanitizeDraft({ kind: 'vocab', title: 'Vocab', entries: [{ word: 'cell', meaning: 'Basic unit of life.' }], studentCodes: codes });
    expect(voc.studentCodes).toEqual(['AmberFox2', 'BlueHeron7', 'CedarOwl5']);

    const ws = HO.sanitizeDraft({ kind: 'word_sounds', title: 'CVC', words: ['cat', 'dog'], studentCodes: codes, focusSummary: 'Short a and o' });
    expect(ws.studentCodes).toEqual(['AmberFox2', 'BlueHeron7', 'CedarOwl5']);
    expect(ws.focusSummary).toBe('Short a and o');
  });

  it('loads MTSS #import-draft and pre-fills #f-batch-names across Choice, Manipulatives, STEM Lab, Life Skills, and Math Check', async () => {
    const groupCodes = ['AmberFox2', 'BlueHeron7', 'CedarOwl5'];
    const cases = [
      {
        file: 'packets-choice.html',
        draft: { kind: 'choice_board', title: 'Follow-up Sort - Tier 2', activity: 'concept_sort', missedItems: ['Steam', 'Ice'], studentCodes: groupCodes },
      },
      {
        file: 'packets-manipulatives.html',
        draft: { kind: 'manipulatives', title: 'Follow-up Fractions - Tier 2', activity: 'manip_fraction_bars', missedItems: ['2/4 = 1/2'], studentCodes: groupCodes },
      },
      {
        file: 'packets-stem-lab.html',
        draft: { kind: 'stem_lab', title: 'Follow-up Circuits - Tier 2', activity: 'stem_circuit', missedItems: ['Switch A'], studentCodes: groupCodes },
      },
      {
        file: 'packets-life-skills.html',
        draft: { kind: 'life_skills', title: 'Follow-up Money - Tier 2', activity: 'life_money', missedItems: ['Exact fare $2.75'], studentCodes: groupCodes },
      },
      {
        file: 'packets-check.html',
        draft: { kind: 'math_number_sense', title: 'Follow-up Missing Number', measure: 'missing_number', missedItems: ['14, _, 16'], studentCodes: groupCodes },
      },
    ];

    for (const c of cases) {
      const { dom, d } = mountPage(c.file, {
        hash: '#import-draft',
        patchHandoff(ho) {
          ho.takeDraft = async () => c.draft;
        },
      });
      await new Promise((r) => setTimeout(r, 25));
      expect(d.getElementById('f-batch-names').value, `${c.file} #f-batch-names`).toBe('AmberFox2\nBlueHeron7\nCedarOwl5');
      expect(d.getElementById('step-2').hidden, `${c.file} opens Step 2`).toBe(false);
      dom.window.close();
    }
  });
});
