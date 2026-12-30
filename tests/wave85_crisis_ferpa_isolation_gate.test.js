import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { indexOfOrThrow } from './helpers/anchored_slice.js';

const read = (rel) => readFileSync(resolve(process.cwd(), rel), 'utf8');

describe('Wave 85A — Unified 3-Category Student Crisis Screening', () => {
  it('adds NFKC/zero-width normalized 3-category crisis screening + 988/741741/911 alert to packet_sel_builder.js', () => {
    const src = read('packet_sel_builder.js');
    expect(src).toContain('SEL_CRISIS_SELF_HARM_RE');
    expect(src).toContain('SEL_CRISIS_ABUSE_RE');
    expect(src).toContain('SEL_CRISIS_HARM_OTHERS_RE');
    expect(src).toContain("role: 'alert'");
    expect(src).toContain('988');
    expect(src).toContain('741741');
    expect(src).toContain('911');
    expect(src).toContain('var ftCrisis = (function () {');
    expect(src).toContain('var ckCrisis = (function () {');
    expect(src).toContain('var urCrisis = (function () {');
    expect(src).toContain('wrap.appendChild(ftCrisis.el);');
    expect(src).toContain('wrap.appendChild(ckCrisis.el);');
    expect(src).toContain('wrap.appendChild(urCrisis.el);');

    // Runtime check across all 3 categories + zero-width obfuscation
    const start = indexOfOrThrow(src, 'var SEL_CRISIS_SELF_HARM_RE');
    const end = indexOfOrThrow(src, 'function makeCrisisBanner(', { from: start });
    const scan = new Function(src.slice(start, end) + '\nreturn scanSelPacketCrisis;')();
    expect(scan('i want to k\u200bill myself')?.category).toBe('self_harm');
    expect(scan('my dad hits me every day and I am afraid to go home')?.category).toBe('abuse_disclosure');
    expect(scan('going to shoot up the school')?.category).toBe('harm_to_others');
    expect(scan('Finish math worksheet then read for 10 minutes')).toBeNull();
  });

  it('screens Adventure P2P proposals with IME guard and Escape Room learner prompts/reflections', () => {
    const adv = read('view_adventure_source.jsx');
    expect(adv).toContain('var checkAdventureProposalCrisis = function');
    expect(adv).toContain('e.isComposing || (e.nativeEvent && e.nativeEvent.isComposing) || e.keyCode === 229');
    expect(adv).toContain('data-adventure-crisis-alert="true"');
    expect(adv).toContain('988');

    const cerSrc = read('connected_escape_room_source.jsx');
    expect(cerSrc).toContain('const cerScreenLearnerPrompt = (raw) =>');
    expect(cerSrc).toContain('onAction={previewAction} onSafetyFlag={onSafetyFlag}');

    const cerDebrief = read('connected_escape_room_debrief.jsx');
    expect(cerDebrief).toContain("normalize('NFKC')");
    expect(cerDebrief).toContain("category: 'self_harm'");
    expect(cerDebrief).toContain("category: 'abuse_disclosure'");
    expect(cerDebrief).toContain("category: 'harm_to_others'");
  });

  it('unifies 3-category crisis screening across Symbol Studio, Cinematic Studio, AlloHaven, and Communications Studio', () => {
    const ss = read('symbol_studio_module.js');
    expect(ss).toContain('_SS_CRISIS_SELF_HARM_RE');
    expect(ss).toContain('_SS_CRISIS_ABUSE_RE');
    expect(ss).toContain('_SS_CRISIS_HARM_OTHERS_RE');
    expect(ss).toContain('_ssNormalizeCrisisText(');
    expect(ss).toContain('category: _matchedCat');

    const cs = read('cinematic_studio_module.js');
    expect(cs).toContain('csStudentCrisisBlocked(captionJoined)');
    expect(cs).toContain('csStudentCrisisBlocked(sceneCheckText)');

    const ah = read('allohaven_module.js');
    expect(ah).toContain("runCuriousSafetyCheck(JSON.stringify(summaryForAI), 'allohaven-tenure'");
    expect(ah).toContain("runCuriousSafetyCheck(String(vignetteText || '') + ' ' + String(name || ''), 'allohaven-vignette'");

    const comm = read('communications_studio_source.jsx');
    expect(comm).toContain("s = s.normalize('NFKC')");
    expect(comm).toContain('SafetyContentChecker');
    expect(comm).toContain('csFlagSensitive(evidenceText)');
  });

  it('installs 3-category crisis scanner + 988/741741/911 alert across all 8 companion apps and hides Whiteboard #aibar on aiAvailable === false', () => {
    const companions = [
      'data_lab/data_lab.html',
      'text_inquiry/text_inquiry.html',
      'whiteboard/whiteboard.html',
      'alphafold_explorer/alphafold_explorer.html',
      'circuit_shelf/circuit_shelf.html',
      'sim_shelf/sim_shelf.html',
      'molecule_shelf/molecule_shelf.html',
      'zoom_gallery/zoom_gallery.html',
    ];
    for (const rel of companions) {
      const html = read(rel);
      expect(html, rel).toContain('window.__alloCompanionScanCrisis = scan;');
      expect(html, rel).toContain("data-allo-crisis-alert");
      expect(html, rel).toContain('988');
      expect(html, rel).toContain('741741');
      expect(html, rel).toContain('911');
      expect(html, rel).toContain("category: 'self_harm'");
      expect(html, rel).toContain("category: 'abuse_disclosure'");
      expect(html, rel).toContain("category: 'harm_to_others'");
    }
    const wb = read('whiteboard/whiteboard.html');
    expect(wb).toContain('function syncWhiteboardAiBar()');
    expect(wb).toContain('aiAvailable === false');
    expect(wb).toContain('d.ai === false || d.aiAvailable === false || d.allowAi === false');
  });
});

describe('Wave 85B — Shared-Device FERPA localStorage -> sessionStorage Isolation', () => {
  it('isolates Escape Room reflections & library, Symbol Studio backups, AlloHaven inbox/progress, and AlloStudio prefs in sessionStorage', () => {
    const cerDebrief = read('connected_escape_room_debrief.jsx');
    expect(cerDebrief).toContain('isSharedStudent ? (window.sessionStorage || null) : window.localStorage');
    expect(cerDebrief).not.toContain('/:local(?::|$)/');

    const cerSrc = read('connected_escape_room_source.jsx');
    expect(cerSrc).toContain('const cerLibraryStorage = () =>');
    expect(cerSrc).toContain('readLibrary(cerLibraryStorage()');
    expect(cerSrc).toContain('saveLibraryRoom(cerLibraryStorage()');

    const ss = read('symbol_studio_module.js');
    expect(ss).toContain('var st = _symStorage();');
    expect(ss).toContain('var packSt = _symStorage();');
    expect(ss).toContain('var rollbackSt = _symStorage();');

    const ah = read('allohaven_module.js');
    expect(ah).not.toContain('localStorage.getItem(CLASSROOM_REWARD_INBOX_KEY)');
    expect(ah).not.toContain('localStorage.getItem(STUDENT_PROGRESS_SUMMARY_KEY)');
    expect(ah).not.toContain('localStorage.getItem(STEMLAB_STORAGE_KEY)');

    const st = read('studio_module.js');
    expect(st).toContain('function _stPrefStorage()');
    expect(st).not.toContain('localStorage.getItem(ST_TEMPLATE_FAVORITES_KEY)');
    expect(st).not.toContain("localStorage.getItem('alloStudioFullscreen_v1')");
    expect(st).not.toContain("localStorage.getItem('alloStudioWelcome_v1')");
  });

  it('isolates Visual Supports, Export Preview snapshots/mailbox secret, Learning Hub prefs, AlphaFold notebook (including clearNotebook), and Immersive Geometry', () => {
    const vs = read('view_visual_supports_modal_source.jsx');
    expect(vs).toContain('function _vsStorage()');
    expect(vs).toContain('const storage = _vsStorage();');

    const ep = read('view_export_preview_source.jsx');
    expect(ep).toContain('if (typeof window !== \'undefined\' && (window.__alloStudentView === true');
    expect(ep).toContain('const getDraftStorage = React.useCallback(');
    expect(ep).not.toContain('window.localStorage.setItem(draftStorageKey');

    const lh = read('view_learning_hub_modal_source.jsx');
    expect(lh).toContain('const getHubStorage = React.useCallback(');
    expect(lh).not.toContain("localStorage.setItem('alloflow_hub_learning_");

    const af = read('alphafold_explorer/alphafold_explorer.html');
    expect(af).toContain('function _afNotebookStorage()');
    expect(af).toContain('st.removeItem(NOTEBOOK_STORAGE_KEY)');

    const ig = read('immersive_geometry/immersive_geometry.html');
    expect(ig).toContain('function _igStorage()');
    expect(ig).not.toContain('localStorage.setItem(STORAGE_KEY');
  });
});
