import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const ROOT = process.cwd();
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

function evalSafetyLayer(winOverrides = {}) {
  const src = read('sel_hub/sel_safety_layer.js');
  const win = {
    document: { createElement: () => ({}), getElementById: () => null },
    location: { protocol: 'https:', hostname: 'alloflow.app', href: 'https://alloflow.app/' },
    ...winOverrides,
  };
  const ctx = vm.createContext({
    window: win,
    document: win.document,
    console,
    setTimeout,
    clearTimeout,
  });
  vm.runInContext(src, ctx, { filename: 'sel_hub/sel_safety_layer.js' });
  return win;
}

describe('Wave 82 — Shared-Device FERPA Isolation, Fail-Closed AI Guards & Prompt Fencing', () => {
  describe('82A. Shared-Device FERPA localStorage → sessionStorage isolation', () => {
    it('isolates view_quiz, poet_tree, story_stage, lesson_board, open_groove, view_faq, mind_map, lingua_practice, and math_fluency in Student/QR Mode', () => {
      const quiz = read('view_quiz_source.jsx');
      expect(quiz).toMatch(/_quizIsSharedStudentDevice|__alloQrStudentMode/);
      expect(quiz).toMatch(/_quizLocalStorage[\s\S]*sessionStorage/);
      expect(quiz).toMatch(/_quizPreviousDraftNamespace[\s\S]*(__alloActiveLearnerKey|userId)/);

      const poet = read('poet_tree_module.js');
      expect(poet).toMatch(/function _ptIsSharedStudentDevice\(\)/);
      expect(poet).toMatch(/function _ptStore\(\)[\s\S]*_ptIsSharedStudentDevice\(\)[\s\S]*sessionStorage/);

      const story = read('story_stage_module.js');
      expect(story).toMatch(/function _llIsSharedStudentDevice\(\)/);
      expect(story).toMatch(/function _llStore\(\)[\s\S]*_llIsSharedStudentDevice\(\)[\s\S]*sessionStorage/);

      const lb = read('lesson_board_source.jsx');
      expect(lb).toMatch(/(?:const|function)\s+deviceStorage[\s\S]*sessionStorage/);
      expect(lb).toMatch(/saveSupport\(deviceStorage\(\)/);
      expect(read('lesson_board_followthrough.jsx')).toMatch(/sessionStorage/);
      expect(read('lesson_board_review.jsx')).toMatch(/sessionStorage/);

      const og = read('music_studio/open_groove_module.js');
      expect(og).toMatch(/ogDraftStore[\s\S]*sessionStorage[\s\S]*return null/);

      const faq = read('view_faq_source.jsx');
      expect(faq).toMatch(/_faqStudyStore[\s\S]*sessionStorage/);

      const mm = read('mind_map_module.js');
      expect(mm).toMatch(/_mmUnitStore[\s\S]*sessionStorage/);

      const lp = read('lingua_practice_module.js');
      expect(lp).toMatch(/function _lpStorage\(\)[\s\S]*_lpIsSharedStudentDevice\(\)[\s\S]*sessionStorage[\s\S]*return null/);

      const mf = read('math_fluency_module.js');
      expect(mf).toMatch(/function _mfStorage\(\)[\s\S]*_mfIsSharedStudentDevice\(\)[\s\S]*sessionStorage[\s\S]*return null/);
    });

    it('moves crisis-event dedupe records out of localStorage into sessionStorage across all 12 SEL tools', () => {
      const crisisTools = [
        'civicaction', 'conflict', 'coping', 'cultureexplorer', 'decisions', 'emotions',
        'ethicalreasoning', 'restorativecircle', 'selfadvocacy', 'social', 'sociallab', 'upstander',
      ];
      for (const tool of crisisTools) {
        const src = read(`sel_hub/sel_tool_${tool}.js`);
        expect(src, `${tool} should use sessionStorage for crisis dedupe`).not.toMatch(/localStorage\.(?:get|set)Item\([^)]*crisis_v1/i);
        expect(src, `${tool} should store crisis dedupe in sessionStorage`).toMatch(/sessionStorage/);
      }
    });

    it('isolates Crisis Companion safety plans, Practice Journeys, and Voice Detective in Student/QR Mode regardless of codename/sessionCode', () => {
      const cc = read('sel_hub/sel_tool_crisiscompanion.js');
      expect(cc).toMatch(/__alloQrStudentMode/);
      expect(cc).toMatch(/_ccEphemeralSolo/);

      const pj = read('sel_hub/sel_tool_practicejourneys.js');
      expect(pj).toMatch(/__alloQrStudentMode/);
      expect(pj).toMatch(/sessionStorage\s*\|\|\s*null/);

      const vd = read('sel_hub/sel_tool_voicedetective.js');
      expect(vd).toMatch(/__alloQrStudentMode/);
      expect(vd).toMatch(/ephemeralStudent/);
    });

    it('routes all 7 standalone Life Skills apps and video_studio.html scene drafts to sessionStorage in Student/QR Mode', () => {
      expect(read('life_skills_outing/outing.js')).toMatch(/__alloQrStudentMode[\s\S]*sessionStorage/);
      for (const app of ['kitchen', 'laundry', 'repair', 'safety', 'transit', 'capstone']) {
        const html = read(`life_skills_${app}/life_skills_${app}.html`);
        expect(html, `life_skills_${app} must isolate Student/QR storage`).toMatch(/__alloQrStudentMode[\s\S]*sessionStorage/);
      }
      const vs = read('video_studio/video_studio.html');
      expect(vs).toMatch(/function _vsSceneStore\(\)[\s\S]*sessionStorage/);
    });
  });

  describe('82B. Fail-Closed AI Policy Standardization & Prompt Fencing', () => {
    it('runtime: SelHub.isAiUsable fails closed across offline-only, QR boolean/object, managed policy, StudentPolicy, and throwing probes', () => {
      const fn = () => 'ok';
      const blockedFn = () => 'no';
      blockedFn._alloQrBlocked = true;

      // Clean state allows callable fn
      let win = evalSafetyLayer({});
      expect(win.SelHub.isAiUsable('text', fn)).toBe(true);
      expect(win.SelHub.isAiUsable('text', null)).toBe(false);
      expect(win.SelHub.isAiUsable('text', blockedFn)).toBe(false);

      // Offline-only blocks
      win = evalSafetyLayer({ __alloOfflineOnly: true });
      expect(win.SelHub.isAiUsable('text', fn)).toBe(false);

      // Boolean & object-form QR Student Mode blocks
      for (const qm of [true, { active: true }, { aiDisabled: true }, { aiPolicy: 'off' }, { allowAi: false }, { aiEnabled: false }]) {
        win = evalSafetyLayer({ __alloQrStudentMode: qm });
        expect(win.SelHub.isAiUsable('text', fn), `QR mode ${JSON.stringify(qm)} must block`).toBe(false);
      }

      // Managed policy disabled / empty connections blocks
      for (const mp of [{ enabled: false }, { allowAi: false }, { aiEnabled: false }, { disabled: true }, { mode: 'off' }, { mode: 'disabled' }, { connections: [] }]) {
        win = evalSafetyLayer({ ALLOFLOW_MANAGED_AI_POLICY: mp });
        expect(win.SelHub.isAiUsable('text', fn), `Managed policy ${JSON.stringify(mp)} must block`).toBe(false);
      }

      // StudentPolicy blocks
      win = evalSafetyLayer({ StudentPolicy: { allowAi: false } });
      expect(win.SelHub.isAiUsable('text', fn)).toBe(false);
      win = evalSafetyLayer({ StudentPolicy: { isAiHidden: () => true } });
      expect(win.SelHub.isAiUsable('text', fn)).toBe(false);

      // Throwing __alloAiUsable fails CLOSED
      win = evalSafetyLayer({ __alloAiUsable: () => { throw new Error('probe boom'); } });
      expect(win.SelHub.isAiUsable('text', fn)).toBe(false);
    });

    it('wires SelHub.isAiUsable + fail-closed fallback across sel_hub_module and all 13 SEL tools', () => {
      const hub = read('sel_hub/sel_hub_module.js');
      expect(hub).toMatch(/window\.SelHub\.isAiUsable\s*=\s*_selAiUsable/);
      expect(hub).toMatch(/__alloOfflineOnly\s*===\s*true/);
      expect(hub).toMatch(/ALLOFLOW_MANAGED_AI_POLICY/);

      const selTools = [
        'community', 'digitalwellbeing', 'friendship', 'goals', 'mindfulness', 'perspective',
        'strengths', 'teamwork', 'zones', 'advocacy', 'journal', 'safety', 'transitions',
      ];
      for (const tool of selTools) {
        const src = read(`sel_hub/sel_tool_${tool}.js`);
        expect(src, `${tool} must delegate to SelHub.isAiUsable`).toMatch(/window\.SelHub\.isAiUsable/);
        expect(src, `${tool} must check __alloOfflineOnly in fallback`).toMatch(/__alloOfflineOnly\s*===\s*true/);
        expect(src, `${tool} must check ALLOFLOW_MANAGED_AI_POLICY in fallback`).toMatch(/ALLOFLOW_MANAGED_AI_POLICY/);
        expect(src, `${tool} must fail closed on catch`).toMatch(/catch\s*\(_\)\s*\{\s*return\s*(?:false|null);/);
      }
    });

    it('enforces fail-closed AI policy guards across all 14 views/studios (including Chrome window.ai in view_analysis)', () => {
      const viewFiles = [
        'view_lesson_teaching_script_source.jsx',
        'persona_ui_source.jsx',
        'mind_map_module.js',
        'math_create_module.js',
        'view_socratic_chat_source.jsx',
        'view_sentence_frames_source.jsx',
        'view_concept_sort_source.jsx',
        'view_timeline_source.jsx',
        'view_outline_source.jsx',
        'view_brainstorm_source.jsx',
        'view_dbq_source.jsx',
        'view_quiz_source.jsx',
        'lesson_board_source.jsx',
        'view_analysis_source.jsx',
      ];
      for (const file of viewFiles) {
        const src = read(file);
        expect(src, `${file} must check __alloOfflineOnly`).toMatch(/__alloOfflineOnly\s*===\s*true/);
        expect(src, `${file} must check ALLOFLOW_MANAGED_AI_POLICY`).toMatch(/ALLOFLOW_MANAGED_AI_POLICY/);
        expect(src, `${file} must handle object-form __alloQrStudentMode`).toMatch(/qm\.aiDisabled\s*===\s*true/);
      }

      // Chrome built-in AI in view_analysis must be gated BEFORE calling window.ai.languageModel.create
      const analysis = read('view_analysis_source.jsx');
      expect(analysis).toMatch(/_analysisAiPolicyAllowed/);
      const gatePos = analysis.indexOf('_analysisAiPolicyAllowed');
      const chromeAiPos = analysis.indexOf('window.ai.languageModel.create');
      expect(gatePos).toBeGreaterThan(-1);
      expect(chromeAiPos).toBeGreaterThan(gatePos);
    });

    it('fences all untrusted prompts and sanitizes stanzaImages URLs across poet_tree, story_stage, upstander, phase_o_misc, and concept_map_handlers', () => {
      const poet = read('poet_tree_module.js');
      expect(poet).toMatch(/_ptFenceUntrusted\('RHYME_WORD'/);
      expect(poet).toMatch(/_ptFenceUntrusted\('STANZA'/);
      expect(poet).toMatch(/_ptFenceUntrusted\('HELPER_NOTES'/);
      expect(poet).toMatch(/_ptFenceUntrusted\('POEM_LINES'/);
      expect(poet).toMatch(/_ptFenceUntrusted\('STUDENT_POEMS'/);
      expect(poet).toMatch(/_ptFenceUntrusted\('WEB_SEARCH_RESULTS'/);
      expect(poet).toMatch(/safeStanzaUrl\s*=\s*_ptSafeImgUrl\(url\)\s*\|\|\s*null/);
      expect(poet).toMatch(/safeRerollUrl\s*=\s*_ptSafeImgUrl\(url\)\s*\|\|\s*null/);

      const story = read('story_stage_module.js');
      expect(story).toMatch(/_llFence\(/);

      const upstander = read('sel_hub/sel_tool_upstander.js');
      expect(upstander).toMatch(/UNTRUSTED_SCENE/);

      const phaseO = read('phase_o_misc_handlers_source.jsx');
      expect(phaseO).toMatch(/_fenceGuide\('ACTIVITY_TITLE'/);
      expect(phaseO).toMatch(/_fenceGuide\('ACTIVITY_DESCRIPTION'/);

      const cmap = read('concept_map_handlers_source.jsx');
      expect(cmap).toMatch(/UNTRUSTED_/);
      expect(cmap).toMatch(/replace\(\/<\\s\*\\\/\?\\s\*UNTRUSTED_/);
    });
  });
});
