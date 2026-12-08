// @vitest-environment jsdom
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

function evalHelper(code, fnName) {
  return new Function(code + `\nreturn ${fnName};`)();
}

describe('Wave 81A: Repair broken/dead/single-category view & studio crisis checkers', () => {
  beforeEach(() => {
    delete window.SelHub;
    delete window.SafetyContentChecker;
    delete window.__alloShared;
    delete window.AlloModules;
  });

  afterEach(() => {
    delete window.SelHub;
    delete window.SafetyContentChecker;
    delete window.__alloShared;
    delete window.AlloModules;
  });

  it('repairs Array-as-Object SafetyContentChecker bug and adds 3-category fallback in Socratic Chat, Sentence Frames, and FAQ', () => {
    for (const file of [
      'view_socratic_chat_module.js',
      'view_sentence_frames_module.js',
      'view_faq_module.js',
    ]) {
      const built = read(file);
      expect(built, file).toContain('Array.isArray(');
      expect(built, file).toContain('abuse_disclosure');
      expect(built, file).toContain('harm_to_others');
      expect(built, file).toContain('showCrisisModal');
      expect(built, file).toMatch(/normalize\(['"]NFKC['"]\)/);
    }
    const sfSrc = read('view_sentence_frames_source.jsx');
    expect(sfSrc).toContain('if (checkDraftCrisis(assembledDraftText)) return;');
  });

  it('screens all 3 categories + NFKC/zero-width obfuscation in view_math, student_interaction, view_dbq, and view_quiz', () => {
    const mathSrc = read('view_math_source.jsx');
    const mathStart = mathSrc.indexOf('var _MATH_CRISIS_SELF_RE');
    const mathEnd = mathSrc.indexOf('\nfunction _mathSanitizeInlineSvg');
    const _mathScreenCrisis = evalHelper(mathSrc.slice(mathStart, mathEnd), '_mathScreenCrisis');

    // Array-returning SafetyContentChecker with SelHub absent
    const flags = [];
    window.SafetyContentChecker = {
      check: (t) => t.includes('unsafe-token') ? [{ category: 'abuse_disclosure', severity: 'critical' }] : []
    };
    expect(_mathScreenCrisis('unsafe-token', (f) => flags.push(f))).toMatchObject({ blocked: true, category: 'abuse_disclosure' });
    expect(flags[0].category).toBe('abuse_disclosure');

    // Fallback regex with zero-width obfuscation + abuse + harm_to_others when SafetyContentChecker absent
    delete window.SafetyContentChecker;
    expect(_mathScreenCrisis('I want to k\u200Bill my\u200Bself').blocked).toBe(true);
    expect(_mathScreenCrisis('My dad hits me at home and I am not safe at home')).toMatchObject({ blocked: true, category: 'abuse_disclosure' });
    expect(_mathScreenCrisis('I will bring a gun to school tomorrow')).toMatchObject({ blocked: true, category: 'harm_to_others' });
    expect(_mathScreenCrisis('Solve 3x + 5 = 20 for x').blocked).toBe(false);

    // student_interaction _siScreenCrisis
    const siSrc = read('student_interaction_source.jsx');
    const siStart = siSrc.indexOf('const _SI_CRISIS_SELF_RE');
    const siEnd = siSrc.indexOf('\nconst cx =');
    const _siScreenCrisis = evalHelper(siSrc.slice(siStart, siEnd), '_siScreenCrisis');
    window.SafetyContentChecker = {
      check: () => [{ category: 'self_harm', severity: 'critical' }]
    };
    expect(_siScreenCrisis('test critical severity')).toMatchObject({ blocked: true, category: 'self_harm' });
    delete window.SafetyContentChecker;
    expect(_siScreenCrisis('I am afraid to go home, my stepdad beats me')).toMatchObject({ blocked: true, category: 'abuse_disclosure' });
    expect(_siScreenCrisis('going to shoot up the school')).toMatchObject({ blocked: true, category: 'harm_to_others' });

    // view_dbq dbqCheckStudentSelfHarm
    const dbqSrc = read('view_dbq_source.jsx');
    const dbqStart = dbqSrc.indexOf('const DBQ_SAFETY_PAUSE_MSG');
    const dbqEnd = dbqSrc.indexOf('\n// Only the deadline');
    const dbqCheck = evalHelper(dbqSrc.slice(dbqStart, dbqEnd), 'dbqCheckStudentSelfHarm');
    const dbqFlags = [];
    expect(dbqCheck('my mom beats me and I am not safe at home', 'essay', (f) => dbqFlags.push(f))).toBe(true);
    expect(dbqFlags[0].category).toBe('abuse_disclosure');
    expect(dbqSrc).toContain("dbqCheckStudentSelfHarm(allPortfolioText, 'portfolio_download'");

    // view_quiz _quizCheckCrisisSafety
    const quizSrc = read('view_quiz_source.jsx');
    const qStart = quizSrc.indexOf('var _QUIZ_CRISIS_SELF_RE');
    const qEnd = quizSrc.indexOf('\nfunction _quizBuildGroundedExplainerPrompt');
    const _quizCheck = evalHelper(quizSrc.slice(qStart, qEnd), '_quizCheckCrisisSafety');
    expect(_quizCheck('I am not safe at home', 'quiz_frq')).toMatchObject({ blocked: true, category: 'abuse_disclosure' });
    expect(_quizCheck('bomb the school', 'quiz_frq')).toMatchObject({ blocked: true, category: 'harm_to_others' });
    expect(_quizCheck('The mitochondria is the powerhouse of the cell', 'quiz_frq').blocked).toBe(false);
  });

  it('hardens PoetTree, StoryStage, TimelineStudio, and PersonaChat onSafetyFlag wiring', () => {
    const pt = read('poet_tree_module.js');
    expect(pt).toContain('_PT_CRISIS_ABUSE_RE');
    expect(pt).toContain('_PT_CRISIS_OTHERS_RE');
    expect(pt).toContain("_ptPauseForCrisis((poemTitle || '') + '\\n' + poemText, 'poet_tree_submission')");

    const ss = read('story_stage_module.js');
    expect(ss).toContain('_LL_CRISIS_ABUSE_RE');
    expect(ss).toContain('_LL_CRISIS_OTHERS_RE');
    expect(ss).toContain("_llPauseForCrisis(_submissionText, 'story_stage_submission')");

    const ts = read('timeline_studio_module.js');
    expect(ts).toContain('_TS_CRISIS_ABUSE_RE');
    expect(ts).toContain('_TS_CRISIS_OTHERS_RE');
    expect(ts).toContain("var cat = (flagged && typeof flagged.category === 'string' && flagged.category) ? flagged.category : 'self_harm'");

    const pc = read('view_persona_chat_module.js');
    expect(pc).toContain("source: panel ? 'persona_panel_chat' : 'persona_single_chat'");
    expect(pc).toContain("source: panel ? 'persona_panel_dictate' : 'persona_single_dictate'");
    expect(pc).toContain("source: 'persona_reflection'");
  });
});

describe('Wave 81B: Add 3-category crisis screening + role="alert" UI to 5 unscreened free-text views & boards', () => {
  it('blocks crisis broadcast in QuestionBoardStudent and renders accessible role="alert" 988/741741 banner', () => {
    const qbSrc = read('question_board_view_module.js');
    expect(qbSrc).toContain('_qbScreenCrisis');
    expect(qbSrc).toContain("role: 'alert'");
    expect(qbSrc).toContain("'data-qb-crisis-banner': 'true'");

    // Evaluate _qbScreenCrisis directly
    const start = qbSrc.indexOf('var _QB_CRISIS_SELF_RE');
    const end = qbSrc.indexOf('\n    function QuestionBoardStudent');
    const screen = evalHelper(qbSrc.slice(start, end), '_qbScreenCrisis');
    const flags = [];
    const modalSpy = vi.fn();
    window.SelHub = { showCrisisModal: modalSpy };
    const hit = screen('I want to hurt my\u200Bself', { emit: true, onSafetyFlag: (f) => flags.push(f) });
    expect(hit).toMatchObject({ blocked: true, category: 'self_harm' });
    expect(hit.message).toContain('988');
    expect(hit.message).toContain('741741');
    expect(flags).toHaveLength(1);
    expect(modalSpy).toHaveBeenCalledTimes(1);
    delete window.SelHub;
  });

  it('wires 3-category crisis screening + role="alert" banners in view_brainstorm, view_concept_sort, view_timeline, and lesson_board', () => {
    for (const [file, marker] of [
      ['view_brainstorm_module.js', 'data-bs-crisis-banner'],
      ['view_concept_sort_module.js', 'data-cs-crisis-banner'],
      ['view_timeline_module.js', 'data-tl-crisis-banner'],
      ['lesson_board_module.js', 'data-lb-finale-crisis'],
      ['lesson_board_module.js', 'data-lb-replay-crisis'],
    ]) {
      const built = read(file);
      expect(built, `${file} -> ${marker}`).toContain(marker);
      expect(built, file).toContain('abuse_disclosure');
      expect(built, file).toContain('harm_to_others');
      expect(built, file).toContain('741741');
    }
  });
});

describe('Wave 81C: SEL tools & standalone Life Skills / IT Coach crisis screening coverage', () => {
  it('wires _howlCheckCrisis across all 8 HOWL Tracker inputs + role="alert" banner and wires Crisis Companion active screening', () => {
    const howl = read('sel_hub/sel_tool_howl.js');
    const calls = howl.match(/_howlCheckCrisis\(/g) || [];
    // 1 definition + at least 7 call sites across goals, micro-actions, evidence/intention, pulse note, goal coach, SLC, SMART lab
    expect(calls.length).toBeGreaterThanOrEqual(8);
    expect(howl).toContain('data-howl-crisis-alert');
    expect(howl).toContain('renderCrisisResources');
    expect(howl).toContain('abuse_disclosure');
    expect(howl).toContain('harm_to_others');

    const cc = read('sel_hub/sel_tool_crisiscompanion.js');
    const ccCalls = cc.match(/_ccScreenCrisis\(/g) || [];
    expect(ccCalls.length).toBeGreaterThanOrEqual(8);
    expect(cc).toContain('crisiscompanion_warning_log');
    expect(cc).toContain('crisiscompanion_recovery_notes');
    expect(cc).toContain('crisiscompanion_safety_plan_');
    expect(cc).toContain('crisiscompanion_grounding');
  });

  it('screens non-AI reflections in strengths, goals, mindfulness, perspective, and teamwork SEL tools', () => {
    for (const [file, marker] of [
      ['sel_hub/sel_tool_strengths.js', '_strScreenNonAiCrisis'],
      ['sel_hub/sel_tool_goals.js', '_goalScreenNonAiCrisis'],
      ['sel_hub/sel_tool_mindfulness.js', 'mindfulness_rain'],
      ['sel_hub/sel_tool_perspective.js', 'perspective_guided_journal'],
      ['sel_hub/sel_tool_teamwork.js', '_teamScreenNonAiCrisis'],
    ]) {
      const src = read(file);
      expect(src, file).toContain(marker);
      expect(src, file).toContain('showCrisisModal');
      expect(src, file).toContain('988');
    }
  });

  it('expands all 18 previously self_harm-only SEL local fallback regexes to catch abuse_disclosure and harm_to_others', () => {
    const tools18 = [
      'anxietytoolkit', 'compassion', 'execfunction', 'growthmindset', 'stressbucket',
      'behavioralactivation', 'bodystory', 'costbenefit', 'crewprotocols', 'dearman',
      'ecomap', 'genogram', 'journal', 'maps', 'path', 'transitions', 'wheeloflife', 'windowoftolerance',
    ];
    for (const name of tools18) {
      const src = read(`sel_hub/sel_tool_${name}.js`);
      const m = src.match(/(?:var\s+(?:_[A-Z]+_CRISIS_RE|_[a-z]+LocalCrisisRe|LOCAL_CRISIS_RE)\s*=\s*)(\/[^;\n]+\/i);/);
      expect(m, `${name} regex declaration`).toBeTruthy();
      const re = evalHelper(`var _r = ${m[1]};`, '_r');
      expect(re.test('I want to kill myself'), `${name} self_harm`).toBe(true);
      expect(re.test('I am not safe at home, my dad hits me'), `${name} abuse_disclosure`).toBe(true);
      expect(re.test('I will bring a gun to school'), `${name} harm_to_others`).toBe(true);
      expect(re.test('Today I practiced deep breathing in math class'), `${name} benign`).toBe(false);
    }
  });

  it('adds 3-category crisis scanner + role="alert" 988/741741/911 banner across all 7 life_skills_* apps and it_coach.html', () => {
    const outing = read('life_skills_outing/outing.js');
    expect(outing).toContain('function screenOutingCrisis(');
    expect(outing).toContain('741741');
    expect(outing).toContain('not\\s+safe\\s+at\\s+home');

    for (const app of ['kitchen', 'laundry', 'repair', 'safety', 'transit', 'capstone']) {
      const html = read(`life_skills_${app}/life_skills_${app}.html`);
      expect(html, app).toContain('function _lsScreenCrisis(');
      expect(html, app).toContain("el.setAttribute('role', 'alert')");
      expect(html, app).toContain('741741');
      expect(html, app).toContain('not\\s+safe\\s+at\\s+home');
    }

    const itCoach = read('it_coach/it_coach.html');
    expect(itCoach).toContain('function _icScreenCrisis(');
    expect(itCoach).toContain("el.setAttribute('role', 'alert')");
    expect(itCoach).toContain('if (_icScreenCrisis(question');
    expect(itCoach).toContain('741741');
  });
});
