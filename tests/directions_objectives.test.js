import { mailboxLiveSource } from './helpers/mailbox_live.js';
// Directions Objectives — Phase 1 (2026-07-19): structured, checkable, NON-GATING goals inside
// the directions resource. The two pure helpers are exercised FOR REAL via eval-slice (the
// normalizer + evaluator are behavior, not pins); the wiring (composer build, view branch,
// baseline capture, celebration, derivation excerpts) is pinned. NO GATING is itself a pin.
import { describe, it, expect } from 'vitest';
// Host files (ANTI, its mirror, App.jsx) come back with the code moved out of them (host_handlers_source.jsx,
// allo_command_context_source.js, CDN view sources) put back; every other file reads unchanged.
import { readFileSync, hostHandlerBody } from './helpers/host_source.js';
import { resolve } from 'node:path';

const anti = readFileSync(resolve(process.cwd(), 'AlloFlowANTI.txt'), 'utf8');
// The share/session surfaces (incl. the hw-evidence panel) were extracted from ANTI into a CDN view module.
const shareSurfaces = readFileSync(resolve(process.cwd(), 'view_share_session_surfaces_source.jsx'), 'utf8');
// The resource-open handlers (soft gate, visited marking) moved to misc_handlers (2026-08-22).
const handlers = readFileSync(resolve(process.cwd(), 'misc_handlers_source.jsx'), 'utf8');
const mirror = readFileSync(resolve(process.cwd(), 'desktop/web-app/src/AlloFlowANTI.txt'), 'utf8');
const directionsComposerSource = readFileSync(resolve(process.cwd(), 'view_directions_composer_source.jsx'), 'utf8');
const directionsViewSource = readFileSync(resolve(process.cwd(), 'view_directions_result_source.jsx'), 'utf8');
const directionsViewModule = readFileSync(resolve(process.cwd(), 'view_directions_result_module.js'), 'utf8');

// ── eval-slice the REAL pure helpers ────────────────────────────────────────
const start = anti.indexOf('function _alloNormalizeDirectionsData(');
const end = anti.indexOf('let globalAudioCtx');
if (start < 0 || end < 0 || end <= start) throw new Error('helper slice anchors missed');
const { normalize, evaluate } = new Function(
  anti.slice(start, end) + '\nreturn { normalize: _alloNormalizeDirectionsData, evaluate: _alloEvaluateObjectives };'
)();

describe('normalizer: one reader contract for legacy strings AND structured data', () => {
  it('legacy v2 markdown string → {body, []} (backward compatible both directions)', () => {
    expect(normalize('**Due:** Friday\n\nRead the text.')).toEqual({ body: '**Due:** Friday\n\nRead the text.', objectives: [], softGate: false });
    expect(normalize('')).toEqual({ body: '', objectives: [], softGate: false });
    expect(normalize(null)).toEqual({ body: '', objectives: [], softGate: false });
    expect(normalize(42)).toEqual({ body: '', objectives: [], softGate: false });
  });
  it('structured data passes through; malformed objectives are dropped, never crash', () => {
    const good = { id: 'a', label: 'Earn 25 XP', kind: 'xp', amount: 25 };
    const out = normalize({ body: 'Do the things.', objectives: [good, null, { id: 'b' }, { id: 'c', label: 'x', kind: 'teleport' }, 'junk'] });
    expect(out.body).toBe('Do the things.');
    expect(out.objectives).toEqual([good]);
    expect(normalize({ body: 7, objectives: 'nope' })).toEqual({ body: '', objectives: [], softGate: false });
    // softGate only passes through as the LITERAL true — anything else normalizes to false
    expect(normalize({ body: 'x', objectives: [], softGate: true }).softGate).toBe(true);
    expect(normalize({ body: 'x', objectives: [], softGate: 'yes' }).softGate).toBe(false);
  });
  it('normalizes an optional activity choice board and drops unsafe/incomplete entries', () => {
    const board = normalize({
      body: 'Choose an activity.',
      choiceBoard: {
        enabled: true,
        title: 'Pick your path',
        prompt: 'Choose one activity.',
        choices: [
          { resourceRef: 'r1', label: 'Read', icon: '📖' },
          { resourceRef: 'r1', label: 'Duplicate' },
          { resourceRef: 'r2', label: 'Sort', description: 'Build a concept sort.' },
          { resourceRef: '', label: 'Missing resource' },
          { resourceRef: 'r3', label: '' }
        ]
      }
    }).choiceBoard;
    expect(board).toEqual({
      enabled: true,
      title: 'Pick your path',
      prompt: 'Choose one activity.',
      choices: [
        { resourceRef: 'r1', label: 'Read', icon: '📖' },
        { resourceRef: 'r2', label: 'Sort', description: 'Build a concept sort.' }
      ]
    });
    expect(normalize({ body: 'x', choiceBoard: { enabled: true, choices: [{ resourceRef: 'only', label: 'One' }] } }).choiceBoard).toBeUndefined();
  });
});

describe('evaluator: XP is a DELTA from the first-view baseline', () => {
  const xpObj = [{ id: 'x1', label: 'Earn 50 XP', kind: 'xp', amount: 50 }];
  it('lifetime XP never auto-completes tonight\'s goal (no baseline → progress 0)', () => {
    const [r] = evaluate(xpObj, { globalPoints: 5000 }, {});
    expect(r.done).toBe(false);
    expect(r.progressText).toBe('0/50 XP');
  });
  it('delta from baseline drives progress and completion', () => {
    expect(evaluate(xpObj, { globalPoints: 5030 }, { xpBaseline: 5000 })[0]).toMatchObject({ done: false, progressText: '30/50 XP' });
    expect(evaluate(xpObj, { globalPoints: 5050 }, { xpBaseline: 5000 })[0].done).toBe(true);
    // progress display caps at the target (61/50 would read as a bug to a kid)
    expect(evaluate(xpObj, { globalPoints: 5061 }, { xpBaseline: 5000 })[0].progressText).toBe('50/50 XP');
  });
});

describe('evaluator: game completions count only AFTER the assignment started', () => {
  const gameObj = [{ id: 'g1', label: 'Complete the Crossword', kind: 'game', gameType: 'crossword' }];
  const signals = (completedAt) => ({ gameCompletions: { crossword: [{ resourceId: 'r9', completedAt }] } });
  it('an old completion (before startedAt) does not count; a new one does', () => {
    const prog = { startedAt: '2026-07-19T18:00:00.000Z' };
    expect(evaluate(gameObj, signals('2026-07-18T10:00:00.000Z'), prog)[0].done).toBe(false);
    expect(evaluate(gameObj, signals('2026-07-19T19:00:00.000Z'), prog)[0].done).toBe(true);
  });
  it('resourceRef narrows to a specific resource when set', () => {
    const scoped = [{ ...gameObj[0], resourceRef: 'other-resource' }];
    expect(evaluate(scoped, signals('2026-07-19T19:00:00.000Z'), { startedAt: '2026-07-19T18:00:00.000Z' })[0].done).toBe(false);
  });
  it('manual goals honor only the honest checkbox', () => {
    const man = [{ id: 'm1', label: 'I read it out loud', kind: 'manual' }];
    expect(evaluate(man, {}, {})[0].done).toBe(false);
    expect(evaluate(man, {}, { manual: { m1: true } })[0].done).toBe(true);
  });
});

describe('wiring pins', () => {
  it('composer keeps legacy strings and stores structured goals, choice boards or a selected lesson order', () => {
    expect(anti).toContain("const _normalizedDir = _alloNormalizeDirectionsData({ body: md, objectives: d.objectives, softGate: d.softGate, choiceBoard: d.choiceBoard, resourceOrder });");
    expect(anti).toContain('const _dirData = (_objectives.length || _normalizedDir.choiceBoard || _normalizedDir.resourceOrder)');
    expect(anti).toContain("...(_normalizedDir.resourceOrder ? { resourceOrder: _normalizedDir.resourceOrder } : {})");
    expect(anti).toContain("...(_normalizedDir.choiceBoard ? { choiceBoard: _normalizedDir.choiceBoard } : {})");
    expect(anti).toContain("data: _dirData,");
  });
  it("the 'directions' view branch exists (the type previously rendered a BLANK content area)", () => {
    expect(anti).toContain("activeView === 'directions' && generatedContent?.type === 'directions'");
    expect(anti).toContain('choiceResourceIds: studentResources.map(r => String(r.id))');
    expect(anti).toContain('_alloEvaluateObjectives(normalized.objectives, _alloObjectiveSignals, directionProgress)');
    expect(anti).toContain('input.parseMarkdownToHTML(markdown)');
    expect(anti).toContain('<DirectionsResultView');
    expect(directionsViewSource).toContain('directions-choice-board-title');
    expect(directionsViewSource).toMatch(/aria-label=\{[^\n]*chooseActivity/);
    expect(directionsViewSource).toMatch(/aria-pressed=\{[^\n]*selected/);
    expect(anti).toContain('Back to directions');
    expect(directionsViewModule).toContain('directions-choice-board-title');
  });
  it('choice-board authoring validates, previews, and supports optional card descriptions', () => {
    expect(anti).toContain('Select at least two activities before saving the choice board.');
    expect(anti).toContain('Remove unavailable activities from the choice board before saving.');
    expect(directionsComposerSource).toContain('Preview student choice board');
    expect(directionsComposerSource).toContain('Optional card descriptions');
    expect(anti).toContain('_mbDirectionsChoiceStaleCount');
  });
  it('baseline captures on FIRST view; celebration fires once via the existing bot event', () => {
    expect(anti).toContain('if (prev[dirId] && prev[dirId].startedAt) return prev;');
    expect(anti).toContain("xpBaseline: (typeof globalPoints === 'number' ? globalPoints : 0)");
    expect(anti).toContain('if (directionsProgress[dirId] && directionsProgress[dirId].celebrated) return;');
    expect(anti).toMatch(/all_done[\s\S]{0,200}?success/);
  });
  it('progress persists device-locally and never clobbers storage with the initial {}', () => {
    expect(anti).toContain("storageDB.get('allo_directions_progress_v1')");
    expect(anti).toContain('if (!_directionsProgressLoadedRef.current) return; // never clobber storage with the initial {}');
  });
  it('NO GATING anywhere in Phase 1 — the checklist informs and celebrates only', () => {
    // The extracted presentation must not condition travel on objective state. Since the map
    // became travelable (directions_quest_map_travel.test.js), Enter/Space on a station calls
    // preventDefault only to travel; that one activation handler is the allowed use.
    const travelKey = "if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); travelTo(station); }";
    expect(directionsViewSource).toContain(travelKey);
    const travel = directionsViewSource.slice(directionsViewSource.indexOf('function DirectionsResultView('));
    expect(travel).toContain(travelKey);
    expect(travel.split(travelKey).join('')).not.toMatch(/locked|disabled=\{|preventDefault/i);
    expect(directionsComposerSource).toContain('nothing is ever locked');
  });
  it('derivation excerpts: student-safe only, bounded, teacher-only contributes NOTHING', () => {
    expect(anti).toContain('let _excerptBudget = 6000;');
    expect(anti).toContain('return txt.slice(0, 250);');
    // manifest still built exclusively from the student-safe-filtered packItems
    // (2026-07-20: TEACHER_ONLY filtering lives in _alloStudentSafeResources)
    // 2026-11-17: the filtered list is then narrowed to the chosen lesson or ids (_scopePackCandidates only filters).
    // Ordering may only rearrange student-safe candidates in the selected lesson.
    const derive = hostHandlerBody('deriveDirectionsDraft');
    expect(derive).toContain("const candidates = _scopePackCandidates(_alloStudentSafeResources(history).filter(h => h.type !== 'directions'), ids);");
    expect(derive).toMatch(/const packItems = customOrder \? order\.map\(entry => \{\s*const matches = candidates\.filter\(row => String\(row\.id\) === entry\?\.resourceRef\);\s*return matches\.length === 1 \? matches\[0\] : null;\s*\}\)\.filter\(Boolean\) : candidates;/);
    expect(derive).toContain('const manifest = packItems.map(it =>');
    expect(anti).toMatch(/const _scopePackCandidates = \(items, explicitIds = null\) => \{\n\s*const list = Array\.isArray\(items\) \? items : \[\];\n\s*if \(Array\.isArray\(explicitIds\) && explicitIds\.length\) \{\n\s*const wanted = new Set\(explicitIds\.map\(id => String\(id\)\)\);\n\s*return list\.filter\(/);
    // privacy line untouched
    expect(anti).toContain('PRIVACY: Never mention accommodations, IEPs, disabilities, reading levels, groupings, or why any student might get different work.');
  });
  it('P2: evidence rides BOTH transports and the teacher normalizes it defensively', () => {
    // student side: channel-first, mailbox fallback, once per snapshot (re-send only on change)
    expect(anti).toContain("kind: 'hw-evidence',");
    expect(anti).toContain("if (sent.code === mbStudent.code && sent.doneCount === doneCount && (sent.choice || '') === (chosen ? chosen.resourceRef : '') && (sent.boardKey || '') === boardKey) continue;");
    expect(anti).toContain("if (!prog || !prog.startedAt) continue; // never started here — nothing honest to report");
    expect(anti).toContain("evidenceSent: { code: mbStudent.code, doneCount, choice: chosen ? chosen.resourceRef : '', boardKey }");
    // teacher side: dispatched from the RTC datachannel AND the mailbox up-pump
    expect(mailboxLiveSource).toContain("if (parsed && parsed.kind === 'hw-evidence') { applyHwEvidence(parsed); return; }");
    expect(mailboxLiveSource).toContain("else if (v.kind === 'hw-evidence') applyHwEvidence(v);");
    // bounded, sanitized snapshot keyed uid|directionsId (re-sends replace, never duplicate)
    expect(mailboxLiveSource).toContain("[v.uid + '|' + v.directionsId]:");
    expect(mailboxLiveSource).toMatch(/objectives: \(Array\.isArray\(v\.objectives\) \? v\.objectives : \[\]\)\.slice\(0, 20\)/);
    // the panel says what it is: device-reported, formative, not a grade
    expect(shareSurfaces).toContain('student-device reported — formative, not a grade');
  });
  it('P2: the soft gate NUDGES and never blocks — the open proceeds unconditionally', () => {
    const idx = handlers.indexOf('Phase 2 SOFT gate');
    expect(idx).toBeGreaterThan(0);
    const nextOpen = handlers.indexOf('setGeneratedContent({ ...item,', idx);
    const slice = handlers.slice(idx, nextOpen + 40);
    expect(nextOpen).toBeGreaterThan(idx);
    expect(slice).toContain('_softGateNudgedRef.current.add(item.id);'); // once per resource
    expect(slice).toContain('You can keep going!');
    expect(slice).not.toMatch(/return;\s*\}\s*\}\s*catch/); // no early-return escape from the open
    // the very next statements after the nudge block ARE the open (unconditional)
    expect(slice).toContain('setGeneratedContent({ ...item,');
  });
  it('QUEST MAP: the knowledge web renders from the SAME signals as the checklist, checklist stays primary', () => {
    // visited marking is device-local, reserved-key, set on resource OPEN
    expect(handlers).toContain("const vis = (prev._visited && typeof prev._visited === 'object') ? prev._visited : {};");
    // the map has a spoken progress summary; the checklist remains the primary. It is an
    // interactive group of travel buttons now, not an image (directions_quest_map_travel.test.js).
    expect(directionsViewSource).toMatch(/<svg\s+role="group"/);
    expect(directionsViewSource).toContain('mapSummary');
    // per-type station design now comes from the shared registry (superseded the old
    // two-shape _isStemStation rule — see directions_quest_map_travel.test.js)
    expect(directionsViewSource).not.toContain('_isStemStation');
    expect(anti).toContain('const style = _alloStationStyle(resource.type);');
    expect(directionsViewSource).toContain('goalResourceIndex(goal)'); // resourceRef'd goals tether to their station
    // The safe pack excludes invalid/self ids. An explicitly chosen directions
    // page is now a valid lesson step; unreferenced directions menus stay out.
    expect(anti).toContain('.filter(resource => validId(resource.id) && String(resource.id) !== String(item.id))');
    expect(anti).toContain('const explicitChoiceIds = new Set(configuredChoices.map(choice => validId(choice && choice.resourceRef)).filter(Boolean));');
    expect(anti).toContain(".filter(resource => resource.type !== 'directions' || explicitChoiceIds.has(String(resource.id)))");
    expect(anti).toContain('_alloStudentSafeResources(historyItems)');
  });
  it('TRANSLATION: directions translates goal and choice-board prose while preserving machinery and metadata', () => {
    const pk = readFileSync(resolve(process.cwd(), 'phase_k_helpers_source.jsx'), 'utf8');
    const pkm = readFileSync(resolve(process.cwd(), 'phase_k_helpers_module.js'), 'utf8');
    // exact pins on the SOURCE; formatting-tolerant markers on the BUILT module (the build
    // normalizes quotes/spacing, so exact-string pins only hold on the source).
    expect(pk).toContain('Translate these student-facing assignment directions into');
    expect(pk).toContain('Translate choiceBoard title, prompt, and each item');
    expect(pk).toContain('label: translatedText(translatedCard.label, card.label)');
    // labels merge back BY INDEX with per-entry fallback; ids/kinds/amounts spread through untouched
    expect(pk).toMatch(/objectives: \(Array\.isArray\(_dSrc\.objectives\) \? _dSrc\.objectives : \[\]\)\.map\(\(o, i\) =>/);
    // meta OBJECT preserved (the generic return would stringify derivedFrom provenance)
    expect(pk).toContain("meta: item.meta && typeof item.meta === 'object' && !Array.isArray(item.meta)");
    expect(pk).toContain('? { ...item.meta, translatedTo: primaryLanguage }');
    // 8ba708d10a: a separate companion language now records its pair on config between the spreads and data.
    expect(pk).toMatch(/\.\.\.copyBase,\s*\.\.\.copyMetadata,\s*\.\.\.\(hasSeparateCompanion \? \{ config: \{ \.\.\.copyMetadata\.config, contentLanguages: \[primaryLanguage, companionTarget\] \} \} : \{\}\),\s*data: _dData/);
    expect(pkm).toContain('Translate these student-facing assignment directions into');
    expect(pkm).toMatch(/translatedTo: primaryLanguage/);
    expect(pkm).toMatch(/_dLbls\[i\]/);
  });
  it('mirror parity', () => {
    // Desktop rewrites CDN URLs to local paths; pin this feature semantically.
    for (const shell of [anti, mirror]) {
      expect(shell).toContain("activeView === 'directions' && generatedContent?.type === 'directions'");
      expect(shell).toContain('<DirectionsResultView');
      expect(shell).toContain("storageDB.get('allo_directions_progress_v1')");
      expect(shell).toContain('_alloEvaluateObjectives(normalized.objectives, _alloObjectiveSignals, directionProgress)');
    }
  });
});
