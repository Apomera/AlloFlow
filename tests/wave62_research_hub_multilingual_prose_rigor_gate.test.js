import { describe, it, expect, beforeAll } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const require2 = createRequire(import.meta.url);
const MODULES_DIR = resolve(process.cwd(), 'desktop/web-app/node_modules');
const React = require2(resolve(MODULES_DIR, 'react'));
const ROOT = resolve(process.cwd());

function loadScript(relPath) {
  const code = readFileSync(resolve(ROOT, relPath), 'utf8');
  new Function(code)();
}

describe('Wave 62 — Research Hub Multilingual UDL Unlock, Humanities/Engineering Prose Rigor & Socratic Imperative Validator Gate', () => {
  beforeAll(() => {
    window.React = React;
    window.AlloIcons = new Proxy({}, { get: () => () => null });
    window.AlloLanguageContext = React.createContext({ t: (k) => k });
    if (!window.ResearchHub) loadScript('research_hub_module.js');
    if (!window.ResearchHub?._lanes?.scientific) loadScript('research_lane_scientific_module.js');
    if (!window.ResearchHub?._lanes?.engineering) loadScript('research_lane_engineering_module.js');
    if (!window.ResearchHub?._lanes?.humanities) loadScript('research_lane_humanities_module.js');
  });

  function getTouchpoints(laneId) {
    const lane = window.ResearchHub._lanes[laneId];
    return Object.fromEntries((lane.touchpoints || []).map((t) => [t.id, t]));
  }

  it('isPlausibleProse and tokenJaccard unlock Arabic, Chinese (no-space CJK), Russian, Hindi, Hebrew, and accented Latin while blocking repeated/placeholder spam', () => {
    const H = window.ResearchHub.helpers;
    expect(H.isPlausibleProse('لماذا تنمو النباتات بسرعة أكبر تحت ضوء الشمس المباشر؟', 15, { minTokens: 3 }).ok).toBe(true);
    expect(H.isPlausibleProse('为什么植物在阳光充足的环境下生长得更快？', 15, { minTokens: 3 }).ok).toBe(true);
    expect(H.isPlausibleProse('Почему растения быстрее растут при ярком солнечном свете?', 15, { minTokens: 3 }).ok).toBe(true);
    expect(H.isPlausibleProse('पौधे सूर्य के प्रकाश में तेजी से क्यों बढ़ते हैं?', 15, { minTokens: 3 }).ok).toBe(true);
    expect(H.isPlausibleProse('מדוע צמחים גדלים מהר יותר באור שמש ישיר?', 15, { minTokens: 3 }).ok).toBe(true);

    // Spam & placeholder bypasses are rejected cleanly
    expect(H.isPlausibleProse('aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa?', 15, { minTokens: 2 }).ok).toBe(false);
    expect(H.isPlausibleProse('idk '.repeat(50), 20, { minTokens: 4 }).ok).toBe(false);
    expect(H.isPlausibleProse('because asdf asdf asdf asdf asdf asdf', 20, { minTokens: 4 }).ok).toBe(false);
    expect(H.isPlausibleProse('asdfghjkl asdfghjkl asdfghjkl asdfghjkl', 20, { minTokens: 4 }).ok).toBe(false);

    // Unicode tokenJaccard distinguishes vs matches non-Latin sentences properly
    expect(H.tokenJaccard('التمثيل الضوئي يحول طاقة الشمس إلى سكر الجلوكوز', 'التمثيل الضوئي يحول طاقة الشمس إلى سكر الجلوكوز')).toBeGreaterThan(0.8);
    expect(H.tokenJaccard('التمثيل الضوئي يحول طاقة الشمس', 'الهندسة المعمارية تبني الجسور القوية')).toBeLessThan(0.2);
    expect(H.tokenJaccard('植物利用阳光进行光合作用产生葡萄糖', '植物利用阳光进行光合作用产生葡萄糖')).toBeGreaterThan(0.8);
  });

  it('Scientific Lane unlocks Arabic and Mandarin Chinese inquiries across wonderSorter, modelSurfacer, steelmanSecondPass, and honestUncertainty', () => {
    const tp = getTouchpoints('scientific');

    // 1. Arabic wonderings with Arabic question mark ؟ pass wonderSorterGate
    const arWonder = tp.wonder_sorter.gateCheck({
      devLevel: '6_8',
      questionTitle: 'تأثير الضوء على نمو نبات الفاصوليا',
      wonderings: [
        { text: 'لماذا تميل الأوراق نحو النافذة المضيئة كل صباح؟' },
        { text: 'كيف يؤثر لون المصباح على طول الساق خلال أسبوعين؟' },
        { text: 'هل تحتاج الجذور إلى كمية ماء أكبر تحت الحرارة العالية؟' },
        { text: 'ماذا يحدث لسرعة النمو عندما نقلل ساعات الإضاءة اليومية؟' },
        { text: 'كيف يختلف إنتاج الكلوروفيل بين الظل والشمس المباشرة؟' },
      ],
      stageNotes: { notice_wonder: { exemplarViewed: true } },
    });
    expect(arWonder.ok, arWonder.reason).toBe(true);

    // 2. Mandarin Chinese model passes modelSurfacerGate without hitting English-only MECHANISM_VERBS or ASCII \W+ collapse
    const zhModel = tp.model_surfacer.gateCheck({
      devLevel: '6_8',
      modelSnapshots: [{
        text: '叶片中的叶绿体吸收太阳光能并将水分和二氧化碳转化为葡萄糖和氧气，从而为植物细胞分裂和茎干生长提供持续化学能量。',
        confidence: 'medium',
      }],
      stageNotes: { model_it: { exemplarViewed: true } },
    });
    expect(zhModel.ok, zhModel.reason).toBe(true);

    // 3. Arabic steelman passes without English PERSPECTIVE_MARKERS_RE, while mirrored copy is STILL rejected
    const arBase = {
      devLevel: '6_8',
      evidenceCards: [{ text: 'نمت النباتات في الشمس بمقدار عشرة سنتيمترات' }, { text: 'نمت النباتات في الظل بمقدار ثلاثة سنتيمترات' }],
      stageNotes: {
        interpret_argue: {
          exemplarViewed: true,
          text: 'توضح القياسات أن الضوء المباشر زاد من طول السيقان بسبب ارتفاع معدل البناء الضوئي داخل الأوراق الخضراء.',
          steelmanText: 'ربما كان ارتفاع درجة الحرارة بجانب النافذة هو العامل المؤثر الأساسي على تبخر الماء وليس شدة الإضاءة وحدها.',
          studentSideAssumptionsRequired: ['ثبات كمية الري', 'تطابق نوع التربة'],
          studentSideDisconfirmers: ['نمو متساوٍ في نفس الحرارة', 'ذبول النباتات تحت الضوء'],
        },
      },
    };
    expect(tp.steelman_second_pass.gateCheck(arBase).ok).toBe(true);

    const arMirrored = JSON.parse(JSON.stringify(arBase));
    arMirrored.stageNotes.interpret_argue.steelmanText = arMirrored.stageNotes.interpret_argue.text;
    const mirrorRes = tp.steelman_second_pass.gateCheck(arMirrored);
    expect(mirrorRes.ok).toBe(false);
    expect(mirrorRes.bypass_signals).toContain('steelman_mirrors_reading');

    // 4. Arabic & Mandarin claims ground cleanly against evidence cards in honestUncertaintyGate
    const arUnc = tp.honest_uncertainty.gateCheck({
      devLevel: '6_8',
      evidenceCards: [
        { id: 'e1', text: 'نمت النباتات في الشمس المباشرة بمقدار عشرة سنتيمترات خلال أسبوعين' },
        { id: 'e2', text: 'نمت النباتات في الظل بمقدار ثلاثة سنتيمترات خلال نفس الفترة' },
      ],
      modelSnapshots: [
        { text: 'النباتات تحتاج فقط إلى الماء لكي تنمو السيقان والأوراق بسرعة.', confidence: 'low' },
        { text: 'الضوء المباشر يزيد معدل البناء الضوئي في أوراق النباتات مقارنة بالظل مما يسرّع نمو السيقان.', confidence: 'medium' },
      ],
      claims: [
        { id: 'c1', text: 'الضوء المباشر يزيد من نمو النباتات بمقدار أكبر مقارنة بالظل', label: 'supported', evidenceIds: ['e1', 'e2'] },
        { id: 'c2', text: 'اختلاف رطوبة التربة ربما أثر جزئياً على طول السيقان في الظل', label: 'still_unknown', evidenceIds: ['e1'] },
      ],
      stageNotes: { revise_share: { exemplarViewed: true, limitationsText: 'لم نقس شدة الضوء اليومية بدقة أثناء الأيام الغائمة.' } },
    });
    expect(arUnc.ok, arUnc.reason).toBe(true);

    const zhUnc = tp.honest_uncertainty.gateCheck({
      devLevel: '6_8',
      evidenceCards: [
        { id: 'e1', text: '直射阳光下的植物在两周内平均长高了十厘米并且叶片深绿' },
        { id: 'e2', text: '阴影环境下的植物在相同两周内只长高了三厘米' },
      ],
      modelSnapshots: [
        { text: '植物只需要水分就能维持正常生长。', confidence: 'low' },
        { text: '叶绿体吸收阳光能量加快光合作用并促进植物茎干生长。', confidence: 'medium' },
      ],
      claims: [
        { id: 'c1', text: '直射阳光能够明显加快植物茎干生长速度并使叶片更健康', label: 'supported', evidenceIds: ['e1', 'e2'] },
        { id: 'c2', text: '阴影环境中的温度差异可能也部分影响了植物长高速度', label: 'still_unknown', evidenceIds: ['e2'] },
      ],
      stageNotes: { revise_share: { exemplarViewed: true, limitationsText: '我们尚未测量每日土壤湿度变化。' } },
    });
    expect(zhUnc.ok, zhUnc.reason).toBe(true);
  });

  it('Engineering Lane validates previously raw-.length prose fields and stops falsely rejecting valid Socratic questions in failureModeCriticValidate', () => {
    const tp = getTouchpoints('engineering');

    // 1. Raw repeated characters in safetyExemptionJustification (60+ chars) are now blocked by isPlausibleProse
    const spamSafety = tp.constraint_excavator.gateCheck({
      devLevel: '6_8',
      stakeholderProfile: {
        name: 'Ms. Rivera, 4th-grade science lab coordinator',
        whyThisStakeholderJustification: 'She manages classroom shelves and tests every student bridge model during weekly lab sessions.',
        epistemicStatus: 'interviewed',
      },
      stageNotes: {
        define_problem: {
          problemText: 'Students need a lightweight cardboard book stand that fits narrow desks without tipping over during reading time.',
          safetyExemptionJustification: 'a'.repeat(75),
          exemplarViewed: true,
        },
      },
      criteria: [
        { id: 'c1', name: 'Load capacity', unit: 'kg', target: 2, direction: 'at_least', kind: 'performance' },
        { id: 'c2', name: 'Footprint width', unit: 'cm', target: 25, direction: 'at_most', kind: 'dimension' },
      ],
      constraintMatrix: [
        { id: 'cm1', criterion: 'Load capacity', tier: 'hard', unit: 'kg', target: 2 },
        { id: 'cm2', criterion: 'Footprint width', tier: 'hard', unit: 'cm', target: 25 },
      ],
    });
    expect(spamSafety.ok).toBe(false);
    expect(spamSafety.bypass_signals).toContain('safety_unsurfaced');

    // 2. tradeoffInverterGate rejects spam tradeOffDeclaration, whoseInterestThisServes, AND post-AI tradeoffSynthesis
    const spamDecl = tp.tradeoff_inverter.gateCheck({
      devLevel: '6_8',
      criteria: [{ id: 'c1', name: 'Cost' }, { id: 'c2', name: 'Durability' }],
      tradeOffLedger: [{ criterion: 'c1', whoseInterestThisServes: 'School maintenance budget' }],
      stageNotes: {
        plan_test: {
          tradeOffDeclaration: 'Cost and Durability aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
          exemplarViewed: true,
        },
      },
    });
    expect(spamDecl.ok).toBe(false);
    expect(spamDecl.bypass_signals).toContain('decl_short');

    const spamInterest = tp.tradeoff_inverter.gateCheck({
      devLevel: '6_8',
      criteria: [{ id: 'c1', name: 'Cost' }, { id: 'c2', name: 'Durability' }],
      tradeOffLedger: [{ criterion: 'c1', whoseInterestThisServes: 'aaaaaaaaaaaaaa' }],
      stageNotes: {
        plan_test: {
          tradeOffDeclaration: 'We prioritized Durability over Cost so the cardboard stand survives daily student backpack handling.',
          exemplarViewed: true,
        },
      },
    });
    expect(spamInterest.ok).toBe(false);
    expect(spamInterest.bypass_signals).toContain('no_whose_interest');

    const spamSynth = tp.tradeoff_inverter.gateCheck({
      devLevel: '6_8',
      criteria: [{ id: 'c1', name: 'Cost' }, { id: 'c2', name: 'Durability' }],
      tradeOffLedger: [{ criterion: 'c1', whoseInterestThisServes: 'Classroom budget stewards' }],
      aiHistory: [{ touchpoint: 'tradeoff_inverter', blocked: false }],
      stageNotes: {
        plan_test: {
          tradeOffDeclaration: 'We prioritized Durability over Cost so the cardboard stand survives daily student backpack handling.',
          tradeoffSynthesis: 'a'.repeat(100),
          exemplarViewed: true,
        },
      },
    });
    expect(spamSynth.ok).toBe(false);
    expect(spamSynth.bypass_signals).toContain('no_post_ai_synthesis');

    // 3. failureModeCriticValidate ACCEPTS valid Socratic questions containing do/change/use, and REJECTS directive imperatives
    const validOut = {
      adjacent_failure_mode_questions: ['What do your measurements show about joint bending?'],
      confound_questions: ['Why did temperature change the glue strength between trials?'],
      retest_validity_questions: ['How did your use of corrugated cardboard affect load transfer?'],
      edge_case_questions: ['Where might uneven desk surfaces shift the center of mass?'],
      stakeholder_realism_questions: ['How might younger students handle the fold tabs during cleanup?'],
    };
    expect(tp.failure_mode_critic.validate(validOut, {}).__rejected).toBeUndefined();

    const directiveOut = { ...validOut, adjacent_failure_mode_questions: ['Try reinforcing the corner with extra tape.'] };
    expect(tp.failure_mode_critic.validate(directiveOut, {}).rejectReason).toBe('imperative_verb_in_question');

    const youShouldOut = { ...validOut, confound_questions: ['You should replace the cardboard with wood.'] };
    expect(tp.failure_mode_critic.validate(youShouldOut, {}).rejectReason).toBe('imperative_verb_in_question');
  });

  it('Humanities Lane enforces prose rigor across all 5 gates, supports accented/non-Latin publishers, blocks "idk" spam, and permits contestable "should" questions', () => {
    const tp = getTouchpoints('humanities');

    // 1. Spam question "aaaa...?" is blocked in contestabilityProbeGate
    const spamQ = tp.contestability_probe.gateCheck({
      devLevel: '6_8',
      questionTitle: 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa?',
    });
    expect(spamQ.ok).toBe(false);
    expect(spamQ.bypass_signals).toContain('question_low_letter_diversity');

    // 2. sourceLateralProbeGate accepts accented Latin (Álvarez / Éditions) & Arabic publisher facts, rejects asdf spam
    const spamStop = tp.source_lateral_probe.gateCheck({
      devLevel: '6_8',
      sources: [{
        id: 's1',
        citation: 'https://news-example.org/story',
        sift: {
          tier: 'unvetted',
          stop: { firstReactionText: 'asdfghjkl asdfghjkl asdfghjkl asdfghjkl asdfghjkl' },
          investigate: {
            independentSourceRef: 'https://independent-archive.edu/about',
            lateralEvidence: 'Independent historians reviewed this publisher in 2021 and found strong editorial standards.',
            whoMadeItFacts: [{ text: 'Álvarez Press founded in 1998' }, { text: 'Éditions Soleil merged in 2014' }],
          },
        },
      }],
      stageNotes: { sift_triage: { exemplarViewed: true } },
    }, { targetSourceId: 's1' });
    expect(spamStop.ok).toBe(false);
    expect(spamStop.bypass_signals).toContain('stop_too_short');

    const unicodePublishers = tp.source_lateral_probe.gateCheck({
      devLevel: '6_8',
      sources: [{
        id: 's1',
        citation: 'https://news-example.org/story',
        sift: {
          tier: 'unvetted',
          stop: { firstReactionText: 'This headline surprised me because it framed the transit budget cut as purely inevitable.' },
          investigate: {
            independentSourceRef: 'https://independent-archive.edu/about',
            lateralEvidence: 'Independent university archivists documented the outlet editorial board and municipal funding ties.',
            whoMadeItFacts: [{ text: 'Álvarez Press founded in 1998' }, { text: 'دار الشروق للنشر تأسست عام 1968' }],
          },
        },
      }],
      stageNotes: { sift_triage: { exemplarViewed: true } },
    }, { targetSourceId: 's1' });
    expect(unicodePublishers.ok, unicodePublishers.reason).toBe(true);

    // 3. counterFramingVoicerGate rejects spam framing text and warrantQuestionerGate blocks "because asdf..." spam while unlocking Arabic warrants
    const spamFraming = tp.counter_framing_voicer.gateCheck({
      devLevel: '6_8',
      sources: [{ id: 's1', sift: { tier: 'corroborated' } }],
      framings: [{ id: 'f1', label: 'Economic lens', whatItForegrounds: 'aaaaaaaaaaaaaaaaaaaaaa' }],
      stageNotes: { counter_framings: { exemplarViewed: true } },
    });
    expect(spamFraming.ok).toBe(false);

    const spamWarrant = tp.warrant_questioner.gateCheck({
      devLevel: '6_8',
      humanitiesPosition: { text: 'Municipal transit boards should publish ridership impact analyses before closing neighborhood bus stops.' },
      claimEvidenceLinks: [{ id: 'l1', warrant: 'because asdf asdf asdf asdf asdf asdf asdf asdf asdf asdf asdf' }],
      stageNotes: { warrant_lab: { exemplarViewed: true } },
    });
    expect(spamWarrant.ok).toBe(false);
    expect(spamWarrant.bypass_signals).toContain('warrant_too_short');

    const arWarrant = tp.warrant_questioner.gateCheck({
      devLevel: '6_8',
      humanitiesPosition: { text: 'ينبغي لمجالس النقل البلدي نشر دراسات تأثير الركاب قبل إغلاق محطات الحافلات في الأحياء السكنية.' },
      claimEvidenceLinks: [{ id: 'l1', warrant: 'توضح السجلات الرسمية أن تقليل المحطات يضاعف زمن تنقل العمال وذوي الإعاقة نحو المدارس والمستشفيات.' }],
      stageNotes: { warrant_lab: { exemplarViewed: true } },
    });
    expect(arWarrant.ok, arWarrant.reason).toBe(true);

    // 4. standpointMirrorGate blocks "idk " repeated 220 times
    const spamComp = tp.standpoint_mirror.gateCheck({
      devLevel: '6_8',
      genreChoice: { genre: 'op_ed' },
      compositions: [{ bodyText: 'idk '.repeat(220), foreclosureCodaText: 'Obscuring field text here for validation check.' }],
      positionalitySnapshots: [{ obscuringField: 'Earlier view' }, { obscuringField: 'Obscuring field text here' }],
      absentVoices: [],
      stageNotes: { genre_composition: { exemplarViewed: true } },
    });
    expect(spamComp.ok).toBe(false);
    expect(spamComp.bypass_signals.join(' ')).toMatch(/composition_/);

    // 5. sourceLateralProbeValidate ACCEPTS contestable "should" questions and REJECTS directive imperatives
    const validHumOut = {
      lateral_moves_still_missing_questions: ['How should historians weigh funding disclosures against eyewitness accounts?'],
      whose_stake_in_publishing_this_questions: ['Whose civic interests benefit from framing the policy this way?'],
      independent_coverage_gaps_questions: ['Which local community archives have not yet been compared?'],
      presentism_risks_in_my_reading_questions: ['What modern assumptions shape how we interpret that 1950s pamphlet?'],
      what_the_original_audience_would_have_heard_questions: ['How would factory workers in 1952 have understood that slogan?'],
      chain_of_transmission_blind_spots_questions: ['What details could have dropped out between the speech and the reprint?'],
      absent_voice_kinds_not_yet_tracked: [],
    };
    expect(tp.source_lateral_probe.validate(validHumOut, {}).__rejected).toBeUndefined();

    const impHumOut = { ...validHumOut, lateral_moves_still_missing_questions: ['Try checking an encyclopedia entry first.'] };
    expect(tp.source_lateral_probe.validate(impHumOut, {}).rejectReason).toBe('imperative_in_questions');
  });
});
