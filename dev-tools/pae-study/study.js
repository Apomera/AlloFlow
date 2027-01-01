(() => {
  'use strict';
  const $ = id => (typeof document !== 'undefined' && document) ? document.getElementById(id) : null;
  const paeBankData = JSON.parse($('pae-bank').textContent);
  const {
    bank,
    credentials = [],
    civics = [],
    civicsEditions = {},
    esol,
    diglit,
    i18n,
    casasDocs,
    uscisPrep,
    nmrc,
    hisetWriting,
    esolRoleplays,
    phrasebook,
    diglitSandboxes,
    workforceSpecials,
    prelitPhonics,
    diagnosticTvm,
    waitlistWelcome,
    casasPractice,
    hisetWorkforceTools,
    guidedPaths,
    domainLessons = null,
    esolLab = null,
    readAlongStories = null,
    l1Bridge = null,
    vocabFlashcards = null,
    careerResumeTemplates = null,
    casasListening = null,
    hisetLabs = null,
    ppsParentBridge = null,
    extraBridgeAudio = {},
  } = paeBankData;
  const v4Addons = (typeof window !== 'undefined' && window.PaeStudyV4Addons) ? window.PaeStudyV4Addons : null;
  const guidedPathsMod = (typeof window !== 'undefined' && window.PaeGuidedPaths) ? window.PaeGuidedPaths : null;
  const initial = JSON.parse($('pae-start').textContent) || {};
  const sharedVisit = new URLSearchParams(location.search).get('shared') === '1';
  // Relate revisions within this visit only. Neither backups nor browser storage retain this value.
  function newSlipVisit() {
    const bytes = window.crypto.getRandomValues(new Uint8Array(8));
    return Array.from(bytes, n => n.toString(16).padStart(2, '0')).join('');
  }
  let slipVisit = newSlipVisit();
  $('pae-start').textContent = '{}';
  // Take the blank template before any scores, language changes, choices, or audio controls change.
  const template = '<!doctype html>\n' + document.documentElement.outerHTML;

  const marks = Object.create(null);
  for (const item of bank.flatMap(p => p.items)) {
    const value = initial.marks && initial.marks[item.id];
    if (typeof value === 'boolean') marks[item.id] = value;
  }
  const credMarks = Object.create(null);
  for (const item of credentials.flatMap(p => p.items)) {
    const value = initial.credMarks && initial.credMarks[item.id];
    if (typeof value === 'boolean') credMarks[item.id] = value;
  }
  const allTrackItemIds = new Set([
    ...bank.flatMap(p => p.items.map(it => it.id)),
    ...credentials.flatMap(p => p.items.map(it => it.id)),
  ]);
  const spacedReview = Object.create(null);
  let spacedSeq = 0;
  if (initial.spacedReview && typeof initial.spacedReview === 'object') {
    for (const id of allTrackItemIds) {
      const rec = initial.spacedReview[id];
      if (!rec || typeof rec !== 'object') continue;
      const box = Number(rec.box);
      if (!Number.isInteger(box) || box < 1 || box > 3) continue;
      const misses = Math.max(0, Math.min(999, Number.isInteger(Number(rec.misses)) ? Number(rec.misses) : 0));
      const seq = Math.max(0, Number.isInteger(Number(rec.seq)) ? Number(rec.seq) : 0);
      const conf = (rec.lastConfidence === 'sure' || rec.lastConfidence === 'unsure' || rec.lastConfidence === 'guess') ? rec.lastConfidence : '';
      spacedReview[id] = {
        box,
        misses,
        highConfidenceMiss: Boolean(rec.highConfidenceMiss) && box === 1,
        lastConfidence: conf,
        seq,
      };
      if (seq > spacedSeq) spacedSeq = seq;
    }
  }
  for (const [id, ok] of [...Object.entries(marks), ...Object.entries(credMarks)]) {
    if (!allTrackItemIds.has(id) || spacedReview[id]) continue;
    spacedReview[id] = {
      box: ok ? 3 : 1,
      misses: ok ? 0 : 1,
      highConfidenceMiss: false,
      lastConfidence: '',
      seq: ++spacedSeq,
    };
  }
  let activeConfidence = null;
  let lastDiagReview = null;
  const esolDone = Object.create(null);
  if (esol && Array.isArray(esol.modules) && initial.esolDone) {
    for (const mod of esol.modules) if (initial.esolDone[mod.id] === true) esolDone[mod.id] = true;
  }
  const diglitDone = Object.create(null);
  if (diglit && Array.isArray(diglit.modules) && initial.diglitDone) {
    for (const mod of diglit.modules) if (initial.diglitDone[mod.id] === true) diglitDone[mod.id] = true;
  }
  const casasMarks = Object.create(null);
  if (casasDocs && Array.isArray(casasDocs.documents) && initial.casasMarks) {
    for (const doc of casasDocs.documents) {
      for (const q of doc.questions) {
        if (typeof initial.casasMarks[q.id] === 'boolean') casasMarks[q.id] = initial.casasMarks[q.id];
      }
    }
  }
  const readingDone = Object.create(null);
  if (uscisPrep && Array.isArray(uscisPrep.readingSentences) && initial.readingDone) {
    for (const r of uscisPrep.readingSentences) if (initial.readingDone[r.id] === true) readingDone[r.id] = true;
  }
  const writingDone = Object.create(null);
  if (uscisPrep && Array.isArray(uscisPrep.writingSentences) && initial.writingDone) {
    for (const w of uscisPrep.writingSentences) if (initial.writingDone[w.id] === true) writingDone[w.id] = true;
  }
  const hisetRubric = Object.create(null);
  if (hisetWriting && Array.isArray(hisetWriting.rubricCriteria) && initial.hisetRubric) {
    for (const c of hisetWriting.rubricCriteria) if (initial.hisetRubric[c.id] === true) hisetRubric[c.id] = true;
  }
  const nmrcNotes = Object.create(null);
  if (nmrc && Array.isArray(nmrc.questions) && initial.nmrcNotes) {
    for (const q of nmrc.questions) {
      const saved = initial.nmrcNotes[q.id];
      if (saved && typeof saved === 'object') {
        const clean = {
          s: String(saved.s || '').slice(0, 1000),
          t: String(saved.t || '').slice(0, 1000),
          a: String(saved.a || '').slice(0, 1000),
          r: String(saved.r || '').slice(0, 1000),
        };
        if (clean.s || clean.t || clean.a || clean.r) nmrcNotes[q.id] = clean;
      }
    }
  }
  const rpDone = Object.create(null);
  if (esolRoleplays && Array.isArray(esolRoleplays.roleplays) && initial.rpDone) {
    for (const rp of esolRoleplays.roleplays) if (initial.rpDone[rp.id] === true) rpDone[rp.id] = true;
  }
  const shadowDone = Object.create(null);
  if (esolRoleplays && Array.isArray(esolRoleplays.shadowingDrills) && initial.shadowDone) {
    for (const d of esolRoleplays.shadowingDrills) if (initial.shadowDone[d.id] === true) shadowDone[d.id] = true;
  }
  const signMarks = Object.create(null);
  if (workforceSpecials && Array.isArray(workforceSpecials.roadSigns) && initial.signMarks) {
    for (const s of workforceSpecials.roadSigns) if (typeof initial.signMarks[s.id] === 'boolean') signMarks[s.id] = initial.signMarks[s.id];
  }
  const cmMarks = Object.create(null);
  if (workforceSpecials && Array.isArray(workforceSpecials.clinicalMath) && initial.cmMarks) {
    for (const m of workforceSpecials.clinicalMath) if (typeof initial.cmMarks[m.id] === 'boolean') cmMarks[m.id] = initial.cmMarks[m.id];
  }
  const sbEmailVerdicts = Object.create(null);
  const sbReplyAnswers = Object.create(null);
  const sbFileFolders = Object.create(null);
  const sbRenameAnswers = Object.create(null);

  // Wave B state
  const prelitDrillMarks = Object.create(null);
  if (prelitPhonics && Array.isArray(prelitPhonics.audioMatchDrills) && initial.prelitDrillMarks) {
    for (const d of prelitPhonics.audioMatchDrills) {
      if (typeof initial.prelitDrillMarks[d.id] === 'boolean') prelitDrillMarks[d.id] = initial.prelitDrillMarks[d.id];
    }
  }
  // A private copy may be opened and saved again before the English tab is visited.
  // Keep only answers from this edition, never audio or free text.
  function exerciseMap(group, items, accepts) {
    const out = Object.create(null);
    for (const item of items || []) {
      const answer = initial.practice?.[group]?.[item.id];
      if (accepts(answer, item)) out[item.id] = answer;
    }
    return out;
  }
  const isChoice = (n, item) => Number.isInteger(n) && n >= 0 && n < item.choices.length;
  const exerciseProgress = {
    numbers: exerciseMap('numbers', prelitPhonics?.survivalNumeracy, isChoice),
    ears: exerciseMap('ears', esolLab?.minimalPairs, v => typeof v === 'boolean'),
    sentences: exerciseMap('sentences', esolLab?.sentenceBuilder, v => v === true),
    grammar: exerciseMap('grammar', esolLab?.grammarCloze, isChoice),
  };
  const exerciseCount = group => Object.keys(exerciseProgress[group]).length;
  const hasExercises = () => Object.keys(exerciseProgress).some(exerciseCount);
  const diglitScores = Object.create(null);
  if (diglit && Array.isArray(diglit.modules) && initial.diglitScores) {
    for (const mod of diglit.modules) {
      const sc = initial.diglitScores[mod.id];
      if (!sc || sc.total !== mod.tasks.length) continue;
      const answers = Object.create(null);
      mod.tasks.forEach((_, idx) => {
        if (typeof sc.answers?.[idx] === 'boolean') answers[idx] = sc.answers[idx];
      });
      // Earlier downloads include a score only. Preserve it until the learner starts a new attempt.
      const correct = Object.keys(answers).length ? Object.values(answers).filter(Boolean).length : sc.correct;
      if (Number.isInteger(correct) && correct >= 0 && correct <= sc.total) {
        diglitScores[mod.id] = { answers, correct, total: sc.total, pct: Math.round(100 * correct / sc.total) };
      }
    }
  }
  const diagResults = { formA: null, formB: null };
  // Keep a paused check independent of a scored result. Only known choice indices
  // belong in a learner's private copy. Neither draft goes into a practice slip.
  const checkDrafts = Object.create(null);
  for (const key of ['formA', 'formB']) {
    const picks = initial.checkDrafts?.[key];
    const items = diagnosticTvm?.diagnostic?.[key];
    if (!items || !Array.isArray(picks) || picks.length !== items.length) continue;
    const answers = items.map((item, i) => isChoice(picks[i], item) ? picks[i] : null);
    if (answers.some(value => value !== null)) checkDrafts[key] = answers;
  }
  if (initial.diagResults && typeof initial.diagResults === 'object') {
    for (const fk of ['formA', 'formB']) {
      const r = initial.diagResults[fk];
      if (r && Number.isInteger(r.rawScore) && r.rawScore >= 0 && r.rawScore <= 15) {
        const strands = {};
        for (const strand of diagnosticTvm.diagnostic.strands) {
          const score = r.strands?.[strand.id];
          if (score && Number.isInteger(score.correct) && score.correct >= 0 &&
              score.correct <= score.total && score.total === diagnosticTvm.diagnostic.itemsPerStrand) {
            strands[strand.id] = { correct: score.correct, total: score.total };
          }
        }
        diagResults[fk] = {
          rawScore: r.rawScore,
          date: String(r.date || todayIso()).slice(0, 10),
          strands,
        };
      }
    }
  }
  // Old "overrides" could be set by completing one lesson. Never carry them into a teacher's review.
  const reviewNotes = Object.create(null);

  let studyLog = [];
  if (Array.isArray(initial.studyLog)) {
    studyLog = initial.studyLog
      .filter(r => r && Number.isInteger(Number(r.minutes)) && Number(r.minutes) > 0 && Number(r.minutes) <= 600)
      .map(r => ({
        date: String(r.date || '').slice(0, 10) || todayIso(),
        code: sanitizeCode(r.code || ''),
        track: String(r.track || 'Learning Lab').slice(0, 40),
        note: String(r.note || '').slice(0, 80),
        minutes: Number(r.minutes),
        source: ['timer', 'self'].includes(r.source) ? r.source : 'prior',
      }));
  }
  function normalizeLangCode(raw) {
    const trimmed = String(raw || '').trim().toLowerCase();
    if (!trimmed) return '';
    const base = trimmed.split(/[-_]/)[0];
    return /^[a-z]{2}$/.test(base) ? base : '';
  }
  function parseLangFromSearch(searchStr) {
    const s = String(searchStr || '');
    if (!s) return '';
    try {
      const val = new URLSearchParams(s).get('lang');
      if (val != null) return normalizeLangCode(val);
    } catch (_) {}
    const m = s.match(/(?:^\?|&)lang=([^&#]+)/i);
    if (!m) return '';
    try { return normalizeLangCode(decodeURIComponent(m[1])); }
    catch (_) { return normalizeLangCode(m[1]); }
  }
  function parseLangFromHash(hashStr) {
    const h = String(hashStr || '').replace(/^#/, '');
    if (!h) return '';
    const m = h.match(/(?:^|[&?;])lang=([^&?;#]+)/i);
    if (!m) return '';
    try { return normalizeLangCode(decodeURIComponent(m[1])); }
    catch (_) { return normalizeLangCode(m[1]); }
  }
  const RTL_LANGS = new Set(['ar', 'ps', 'fa']);
  const EXTRA_BRIDGE_LANGS = new Set(['km', 'rn', 'ps', 'fa']);
  function isRtlLang(code) {
    const normalized = normalizeLangCode(code);
    const langObj = normalized && i18n?.languages?.[normalized];
    return Boolean((langObj && langObj.dir === 'rtl') || RTL_LANGS.has(normalized));
  }
  function resolveExtraBridgeAudioUrl(langCode, itemId) {
    if (!EXTRA_BRIDGE_LANGS.has(langCode)) return '';
    const tpl = extraBridgeAudio && Object.prototype.hasOwnProperty.call(extraBridgeAudio, itemId)
      ? extraBridgeAudio[itemId]
      : '';
    return typeof tpl === 'string' && tpl.includes('@') ? tpl.replace('@', langCode) : '';
  }
  function resolveSupportedUiLang(code) {
    const normalized = normalizeLangCode(code);
    return (normalized && i18n && i18n.languages && Object.prototype.hasOwnProperty.call(i18n.languages, normalized))
      ? normalized
      : '';
  }
  const GUIDED_ONLY_LANGS = {
    km: {
      code: 'km',
      englishName: 'Khmer',
      nativeName: 'ខ្មែរ',
      dir: 'ltr',
      libraryNote: 'បណ្ណាល័យសិក្សាទាំងមូលបើកជាភាសាអង់គ្លេស។',
      guideLabel: 'រៀនតាមការណែនាំ',
      listenLabel: 'ស្តាប់',
      greetingText: 'រីករាយដែលបានជួបអ្នក។',
    },
    rn: {
      code: 'rn',
      englishName: 'Kirundi',
      nativeName: 'Kirundi',
      dir: 'ltr',
      libraryNote: 'Ububiko bw’ivyigwa vyose bwuguruka mu Congereza.',
      guideLabel: 'Kwiga urongowe',
      listenLabel: 'Umviriza',
      greetingText: 'Ndahimbawe no kukubona.',
    },
    ps: {
      code: 'ps',
      englishName: 'Pashto',
      nativeName: 'پښتو',
      dir: 'rtl',
      libraryNote: 'د زده کړې بشپړ کتابتون په انګلیسي پرانیستل کېږي.',
      guideLabel: 'په لارښوونه زده کړه',
      listenLabel: 'واورئ',
      greetingText: 'له تاسو سره په لیدو خوښ شوم.',
    },
    fa: {
      code: 'fa',
      englishName: 'Persian',
      nativeName: 'فارسی',
      dir: 'rtl',
      libraryNote: 'کتابخانهٔ کامل آموزشی به زبان انگلیسی باز می‌شود.',
      guideLabel: 'یادگیری گام‌به‌گام',
      listenLabel: 'گوش کنید',
      greetingText: 'از آشنایی با شما خوشحالم.',
    },
  };
  function resolveGuidedOnlyLang(code) {
    const normalized = normalizeLangCode(code);
    if (!normalized || resolveSupportedUiLang(normalized)) return '';
    return Object.prototype.hasOwnProperty.call(GUIDED_ONLY_LANGS, normalized) ? normalized : '';
  }
  let learnerCode = sanitizeCode(initial.learnerCode || '');
  const initialSearchLang = parseLangFromSearch(window.location && window.location.search);
  const initialHashLang = parseLangFromHash(window.location && window.location.hash);
  const urlInitialLang = resolveSupportedUiLang(initialSearchLang)
    || resolveSupportedUiLang(initialHashLang);
  let guidedFallbackLang = urlInitialLang
    ? ''
    : (resolveGuidedOnlyLang(initialSearchLang) || resolveGuidedOnlyLang(initialHashLang));
  let guidedFallbackDismissed = false;
  let lastLocationSearch = String((window.location && window.location.search) || '');
  let uiLang = urlInitialLang || resolveSupportedUiLang(initial.uiLang) || 'en';
  let pack = bank.find(p => p.id === initial.pack) || bank[0];
  let credPack = credentials[0] || null;
  let spoken = null;
  const last = initial.spoken;
  if (last && [10, 20].includes(last.total) && Number.isInteger(last.correct) && last.correct >= 0 && last.correct <= last.total) {
    spoken = { correct: last.correct, total: last.total };
  }

  let round = null;
  let activeEsolMod = null;
  let activeDigLitMod = null;
  let esolFilter = 'all';
  const civicRecords = new Map(civics.map(item => [item.id, item]));
  const civicsSelectors = [
    ['civics-version', 'civics-6520'],
    ['uscis-version', 'uscis-6520-sync'],
    ['officer-version', 'officer-6520-sync']
  ];
  let civicsVersion = 'general';
  let civicsSpecial = false;
  let civicsPool = civics;
  let civicsDeckFilter = 'all';
  let civicsSearchQuery = '';
  let readingIdx = 0;
  let writingIdx = 0;
  let n400Filter = 'all';
  let casasEflFilter = 'all';
  let activeCasasDoc = casasDocs?.documents?.[0] || null;
  let activeHisetPrompt = (hisetWriting?.prompts || []).find(p => p.id === initial.hisetPromptId) || hisetWriting?.prompts?.[0] || null;
  let hisetDraft = typeof initial.hisetDraft === 'string' ? initial.hisetDraft.slice(0, 15000) : '';
  let activeTransCat = 'claim';
  let hisetSecondsLeft = (activeHisetPrompt?.suggestedMinutes || 45) * 60;
  let hisetTimerId = null;
  let nmrcSectorFilter = 'all';
  let activeNmrcQ = nmrc?.questions?.[0] || null;
  let timerSeconds = 0;
  let timerId = null;
  let noticeTimeout;

  // v3 Flagship workspace state
  let activeStudioTab = 'tab-dashboard';
  let activeRp = esolRoleplays?.roleplays?.[0] || null;
  let rpTurnIdx = 0;
  let rpPickedId = null;
  let shadowCatFilter = 'all';
  let pbCatFilter = 'all';
  let pbSearchQuery = '';
  let pbLang = (uiLang && uiLang !== 'en') ? uiLang : 'fr';
  let pbLangManual = false;
  let hisetExam = null;
  let lastHisetExam = (initial.lastHisetExam && typeof initial.lastHisetExam === 'object') ? initial.lastHisetExam : null;
  let sbEmailIdx = 0;
  let signsMode = 'study';
  let signsCatFilter = 'all';
  let signsQuizIdx = 0;
  let cmTopicFilter = 'all';
  let rollupRows = [];
  let rollupFileCount = 0;
  let rollupEpoch = 0;
  let rollupSample = false;
  let shadowCapture = null;
  let shadowClip = null;
  let shadowClipOwner = null;

  // Wave B transient UI state
  function prelitGlossLanguages() {
    if (prelitPhonics && Array.isArray(prelitPhonics.translationLanguages) && prelitPhonics.translationLanguages.length) {
      return prelitPhonics.translationLanguages;
    }
    return ['fr', 'pt', 'es', 'ar', 'so', 'sw', 'ht', 'vi', 'zh', 'ln', 'rw', 'km', 'rn', 'ps', 'fa'];
  }
  const DEFAULT_GLOSS_LANGUAGE = 'pt';
  function defaultPrelitGloss(lang) {
    return prelitGlossLanguages().includes(lang) ? lang : DEFAULT_GLOSS_LANGUAGE;
  }
  function setPrelitGloss(lang) {
    prelitGlossLang = lang;
    for (const id of ['prelit-gloss-lang', 'prelit-signs-gloss-lang']) {
      const select = $(id);
      if (select && select.value !== lang) select.value = lang;
    }
  }
  let prelitTab = 'alpha';
  let prelitGlossLang = defaultPrelitGloss(uiLang);
  let prelitGlossManual = false;
  let prelitSignFilter = 'all';
  let prelitDrillIdx = 0;
  let prelitAudioFirst = initial.prelitAudioFirst === true;
  let viewMode = initial.viewMode === 'coach' ? 'coach' : 'learner';
  let diglitAreaFilter = 'all';
  let diagSession = null;
  let tvmCatFilter = 'all';
  let activePlaylistId = diagnosticTvm?.cohortPlaylists?.[0]?.id || '';
  let customPlaylistUnitIds = null;
  let activeAssignedPlaylist = resolvePlaylistFromCode(initial.assignedPlaylistCode);
  const assignedUnitDone = Object.create(null);
  for (const u of diagnosticTvm.tvmCatalog.units) {
    if (initial.assignedUnitDone?.[u.unitId] === true) assignedUnitDone[u.unitId] = true;
    const note = initial.reviewNotes?.[u.unitId];
    if (note && typeof note.evidence === 'string' && typeof note.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(note.date)) {
      reviewNotes[u.unitId] = { date: note.date, evidence: note.evidence.slice(0, 350) };
    }
  }

  // PAE v4 module handles
  let mobileAudioBar = null;
  let lastMobileAudioReplay = null;
  let wlWelcomeLang = (waitlistWelcome?.languages && waitlistWelcome.languages[uiLang]) ? uiLang : 'en';
  let wlWelcomeLangManual = false;
  let rpVoiceSim = null;
  let nmrcVoiceSim = null;
  let n400VoiceSim = null;
  let uscisDictationPad = null;
  let casasSim = null;
  let hisetCalc = null;
  let cnaTimedExam = null;
  let cdlTimedExam = null;
  let guidedCtrl = null;
  let numeracyCtrl = null;
  let printMode = 'scorecard';

  // Phase 11 state: Domain Quick Lessons, Exam Toolkits, Pronunciation/Sentence/Grammar labs & Idle-Aware Active Timer
  const domainLessonById = Object.create(null);
  if (domainLessons && Array.isArray(domainLessons.lessons)) {
    for (const les of domainLessons.lessons) {
      if (les && les.domainId) domainLessonById[les.domainId] = les;
    }
  }
  const lessonsDone = Object.create(null);
  if (initial.lessonsDone && typeof initial.lessonsDone === 'object') {
    for (const domainId of Object.keys(domainLessonById)) {
      if (initial.lessonsDone[domainId] === true) lessonsDone[domainId] = true;
    }
  }
  const ACTIVE_TRACK_KEYS = ['hiset', 'casas', 'uscis', 'esol', 'diglit', 'career', 'hours'];
  const activeTimeByTrack = Object.create(null);
  for (const k of ACTIVE_TRACK_KEYS) {
    const raw = Number(initial.activeTimeByTrack && initial.activeTimeByTrack[k]);
    activeTimeByTrack[k] = (Number.isFinite(raw) && raw > 0) ? Math.min(31536000, Math.floor(raw)) : 0;
  }
  // Today's small goal is independent of cumulative scores and of the practice slip.
  // Only retain the IDs and seconds needed to reach it. Old files have no day breakdown.
  const dayQuestionIds = new Set(allTrackItemIds);
  for (const list of [prelitPhonics?.survivalNumeracy, prelitPhonics?.audioMatchDrills,
    esolLab?.minimalPairs, esolLab?.sentenceBuilder, esolLab?.grammarCloze, workforceSpecials?.roadSigns,
    workforceSpecials?.clinicalMath, diagnosticTvm?.diagnostic?.formA, diagnosticTvm?.diagnostic?.formB]) {
    for (const item of list || []) if (item.id) dayQuestionIds.add(item.id);
  }
  for (const doc of casasDocs?.documents || []) for (const q of doc.questions) dayQuestionIds.add(q.id);
  for (const mod of diglit?.modules || []) mod.tasks.forEach((_, i) => dayQuestionIds.add(mod.id + ':' + i));
  let today = { date: todayIso(), items: [], seconds: 0 };
  if (initial.today?.date === today.date) {
    const { seconds, items } = initial.today;
    if (Number.isInteger(seconds) && seconds > 0) today.seconds = Math.min(seconds, 600, totalActiveSeconds());
    if (Array.isArray(items)) today.items = [...new Set(items.slice(0, 5).filter(id => typeof id === 'string' && dayQuestionIds.has(id)))];
  }
  function refreshStudyDay() {
    const date = todayIso();
    if (today.date === date) return;
    today = { date, items: [], seconds: 0 };
    renderDailyGoal();
  }
  function notePracticeQuestion(id) {
    refreshStudyDay();
    if (today.items.length >= 5 || !dayQuestionIds.has(id) || today.items.includes(id)) return;
    today.items.push(id);
    renderDailyGoal();
  }
  function renderDailyGoal() {
    const pill = $('todays-goal-pill');
    if (!pill) return;
    const timed = studyLog.reduce((n, row) => row.source === 'timer' && row.date === today.date ? n + row.minutes : n, 0);
    const minutes = Math.min(10, timed + Math.floor(today.seconds / 60));
    const met = today.items.length >= 5 || minutes >= 10;
    const detail = t('dailyPractice', '{q}/5 questions or {m}/10 min')
      .replace('{q}', String(today.items.length)).replace('{m}', String(minutes));
    const value = el('bdi', met ? t('dailyDone', 'Goal met') + ' ✓' : detail);
    pill.replaceChildren(el('span', t('todaysGoalLabel', "Today's goal")), value);
    pill.classList.toggle('is-met', met);
  }
  let activeQuickLesson = null;
  let activeQuickLessonIsCred = false;
  let activeStudyPaused = false;
  let lastActivityTs = Date.now();
  let activeStudyInterval = null;
  let lessonToolkit = null;
  let hisetExamToolkit = null;
  let pronLabCtrl = null;
  let sentGramCtrl = null;
  let readAlongCtrl = null;
  let careerResumeCtrl = null;
  let vocabFlashcardCtrl = null;
  let uscisOfficerCtrl = null;
  let ppsParentBridgeCtrl = null;
  let takeHomePacketCtrl = null;
  let maineFormsCtrl = null;
  let nmrcMockCtrl = null;
  let tapSpeakCat = 'school';
  let tapSpeakLang = (phrasebook?.languages && phrasebook.languages.includes(uiLang) && uiLang !== 'en') ? uiLang : 'fr';
  let tapSpeakLangManual = false;
  let casasListenCtrl = null;
  let hisetChartLabCtrl = null;
  let hisetModelEssaysCtrl = null;
  let maineBudgetCtrl = null;
  let lastResumePrint = null;
  const vocabMastered = Object.create(null);
  if (vocabFlashcards && Array.isArray(vocabFlashcards.cards) && initial.vocabMastered && typeof initial.vocabMastered === 'object') {
    for (const c of vocabFlashcards.cards) {
      if (c && c.id && initial.vocabMastered[c.id] === true) vocabMastered[c.id] = true;
    }
  }
  let qlVisualMathCtrl = null;
  let projectorMode = false;
  let activeGoalId = '';
  let focusGoalMode = false;
  let activeColorTheme = 'light';
  let readingRulerOn = false;
  let dyslexiaSpacingOn = false;
  let largeTextOn = false;
  let directorTourActive = false;
  let directorTourStep = 0;
  let tourFocusGoal = '';
  let learnerToolkitDrawer = null;
  const storiesDone = Object.create(null);
  if (readAlongStories && Array.isArray(readAlongStories.stories) && initial.storiesDone && typeof initial.storiesDone === 'object') {
    for (const st of readAlongStories.stories) {
      if (st && st.id && initial.storiesDone[st.id] === true) storiesDone[st.id] = true;
    }
  }
  let rpVoiceCompare = null;
  let shadowVoiceCompare = null;
  let pbVoiceCompare = null;

  function todayIso() {
    const now = new Date();
    return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  }
  function sanitizeCode(raw) {
    return String(raw || '').replace(/[\r\n]/g, ' ').trim().slice(0, 32);
  }
  function escHtml(raw) {
    return String(raw == null ? '' : raw)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
  function csvCell(value) {
    let text = String(value == null ? '' : value).replace(/\r\n|\r|\n/g, ' ');
    if (/^[\s\x00-\x1f\uFEFF]*[=+\-@|\t\r]/.test(text)) text = "'" + text;
    return '"' + text.replace(/"/g, '""') + '"';
  }
  function el(name, text, className) {
    const node = document.createElement(name);
    if (text !== undefined) node.textContent = text;
    if (className) node.className = className;
    return node;
  }
  function button(text, fn, label) {
    const node = el('button', text);
    node.type = 'button';
    if (label) node.setAttribute('aria-label', label);
    node.addEventListener('click', fn);
    return node;
  }
  let politeAnnounceTimer = null;
  function announcePolite(msg) {
    const text = String(msg || '').trim();
    const node = $('pae-polite-announcer');
    if (!node) return;
    clearTimeout(politeAnnounceTimer);
    if (!text) {
      node.textContent = '';
      return;
    }
    politeAnnounceTimer = setTimeout(() => {
      if (!$('pae-polite-announcer')) return;
      $('pae-polite-announcer').textContent = '';
      $('pae-polite-announcer').textContent = text;
    }, 80);
  }
  function notify(text) {
    clearTimeout(noticeTimeout);
    $('status').textContent = text;
    noticeTimeout = setTimeout(() => { $('status').textContent = ''; }, 5500);
  }
  function isReaderQuietActive() {
    const doc = document.documentElement;
    return Boolean(doc && (doc.dataset.udlSrQuiet === '1' || doc.dataset.alloSrQuiet === '1'));
  }
  function buildGuidedReturnHref() {
    const guidedLang = guidedFallbackLang || uiLang || 'en';
    const params = new URLSearchParams();
    params.set('lang', guidedLang);
    if (sharedVisit) {
      params.set('shared', '1');
    }
    if (activeColorTheme === 'night' || activeColorTheme === 'contrast') {
      params.set('theme', activeColorTheme);
    }
    if (largeTextOn) params.set('large', '1');
    if (isReaderQuietActive()) params.set('quiet', '1');
    return './pae-study.html?' + params.toString();
  }
  function syncGuidedReturnLinks() {
    const guidedHref = buildGuidedReturnHref();
    const hideForLocalNonLib = location.protocol === 'file:' && !/\/pae-library\.html$/.test(location.pathname);
    if ($('pae-return-guided')) {
      $('pae-return-guided').href = guidedHref;
      $('pae-return-guided').hidden = hideForLocalNonLib;
    }
    if ($('pae-guided-lang-return')) {
      $('pae-guided-lang-return').href = guidedHref;
      $('pae-guided-lang-return').hidden = hideForLocalNonLib;
    }
    const activityReturn = $('pae-activity-return');
    if (activityReturn) {
      activityReturn.href = guidedHref;
      activityReturn.textContent = '← ' + t('dashReturnGuidedBtn');
      activityReturn.hidden = hideForLocalNonLib;
    }
    return guidedHref;
  }
  function t(key, fallback) {
    const langObj = i18n?.languages?.[uiLang];
    const enObj = i18n?.languages?.en;
    return (langObj && langObj.strings && langObj.strings[key]) ||
      (enObj && enObj.strings && enObj.strings[key]) ||
      fallback || '';
  }

  function renderGuidedLangBanner(guidedHref) {
    const banner = $('pae-guided-lang-banner');
    if (!banner) return;
    const meta = (!guidedFallbackDismissed && guidedFallbackLang) ? GUIDED_ONLY_LANGS[guidedFallbackLang] : null;
    if (!meta) {
      banner.hidden = true;
      return;
    }
    banner.setAttribute('lang', meta.code);
    banner.setAttribute('dir', meta.dir === 'rtl' ? 'rtl' : 'ltr');
    const displayLabel = meta.nativeName === meta.englishName
      ? meta.nativeName
      : meta.nativeName + ' (' + meta.englishName + ')';
    if ($('pae-guided-lang-overline')) {
      $('pae-guided-lang-overline').textContent = meta.guideLabel + ' · ' + meta.englishName;
    }
    if ($('pae-guided-lang-title')) {
      $('pae-guided-lang-title').textContent = displayLabel;
    }
    if ($('pae-guided-lang-native')) {
      $('pae-guided-lang-native').textContent = meta.libraryNote;
    }
    if ($('pae-guided-lang-en')) {
      $('pae-guided-lang-en').textContent = 'The Full Study Library is available in 16 languages. Return to Guided Learning for ' + displayLabel + '.';
    }
    const listenBtn = $('pae-guided-lang-listen');
    if (listenBtn) {
      const greetingUrl = './pae_bridge_audio/' + meta.code + '/card-pol-09.mp3';
      listenBtn.textContent = meta.listenLabel + ' · Listen (' + meta.nativeName + ')';
      listenBtn.dataset.audioUrl = greetingUrl;
      listenBtn.onclick = () => playGuidedAudioUrl(greetingUrl, meta.greetingText || meta.libraryNote, meta.code);
    }
    const retLink = $('pae-guided-lang-return');
    if (retLink) {
      retLink.href = guidedHref || buildGuidedReturnHref();
      retLink.textContent = meta.guideLabel + ' · Guided Learning (' + meta.nativeName + ')';
      retLink.hidden = location.protocol === 'file:' && !/\/pae-library\.html$/.test(location.pathname);
    }
    banner.hidden = false;
  }

  function syncGuidedReaderButtonLocale() {
    const grBtn = $('gr-launch-btn');
    if (!grBtn) return;
    if (grBtn.dataset.i18n !== 'comfortGuidedReader') grBtn.dataset.i18n = 'comfortGuidedReader';
    const baseLabel = t('comfortGuidedReader', 'Built-in Guided Reader');
    const isOn = grBtn.getAttribute('aria-pressed') === 'true';
    const nextText = isOn ? (baseLabel + ': On') : baseLabel;
    if (grBtn.textContent !== nextText) grBtn.textContent = nextText;
    if (uiLang === 'en') {
      if (grBtn.getAttribute('lang') !== 'en') grBtn.setAttribute('lang', 'en');
      if (grBtn.getAttribute('dir') !== 'ltr') grBtn.setAttribute('dir', 'ltr');
    } else {
      if (grBtn.hasAttribute('lang')) grBtn.removeAttribute('lang');
      if (grBtn.hasAttribute('dir')) grBtn.removeAttribute('dir');
    }
  }

  function localizePanel(panel) {
    if (!panel) return;
    for (const node of panel.querySelectorAll('[data-i18n]')) {
      const key = node.dataset.i18n;
      const translated = t(key, node.textContent);
      if (translated) node.textContent = translated;
    }
    if (v4Addons && typeof v4Addons.localizeDom === 'function') {
      v4Addons.localizeDom(panel, t);
    }
  }

  function applyUiLang(code, opts = {}) {
    if (!i18n || !i18n.languages) return;
    const isInitialBoot = Boolean(opts && opts.isBoot);
    const keepGuidedFallback = isInitialBoot || Boolean(opts && opts.keepGuidedFallback);
    if (!keepGuidedFallback) guidedFallbackLang = '';
    const previousLang = uiLang;
    uiLang = resolveSupportedUiLang(code) || 'en';
    if (!isInitialBoot && previousLang !== uiLang) {
      // Do not offer the previous language's download sizes while checking.
      offlineFullLibraryBytes = 0;
      offlineGuidedBytes = 0;
      offlineTrackSizes = Object.create(null);
      offlineSavedTracks = [];
    }
    const langObj = i18n.languages[uiLang];
    document.documentElement.lang = uiLang;
    document.documentElement.dir = isRtlLang(uiLang) ? 'rtl' : 'ltr';
    const guidedHref = syncGuidedReturnLinks();
    renderGuidedLangBanner(guidedHref);
    if (!isInitialBoot && offlineSwReg?.active) {
      offlineSwReady = false;
      setOfflineStatus('');
      offlineSwReg.active.postMessage({ type: 'CHECK_PAE_OFFLINE', homeLang: uiLang });
    }
    if ($('ui-lang') && $('ui-lang').value !== uiLang) $('ui-lang').value = uiLang;
    for (const node of document.querySelectorAll('[data-i18n]')) {
      const key = node.dataset.i18n;
      const translated = t(key, node.textContent);
      if (translated) node.textContent = translated;
    }
    if ($('waitlist-toggle')) {
      const isOpen = !$('waitlist-body').hidden;
      $('waitlist-toggle').textContent = isOpen ? t('waitlistClose', 'Close Waitlist Self-Study') : t('waitlistOpen', 'Open Waitlist Self-Study');
    }
    if ($('timer-toggle')) {
      $('timer-toggle').textContent = timerId ? t('stopTimer', 'Stop timer') : t('startTimer', 'Start timer');
    }
    if ($('casas-toggle-transcript')) {
      const shown = !$('casas-audio-transcript').hidden;
      $('casas-toggle-transcript').textContent = shown ? t('hideTranscript', 'Hide transcript') : t('showTranscript', 'Show transcript');
    }
    if ($('esol-toggle-script')) {
      const shown = !$('esol-transcript').hidden;
      $('esol-toggle-script').textContent = shown ? t('hideTranscript', 'Hide transcript') : t('showTranscript', 'Show transcript');
    }
    if ($('translation-note')) {
      $('translation-note').textContent = (uiLang !== 'en' && i18n.honestTranslationNote) ? i18n.honestTranslationNote : '';
    }
    if (!pbLangManual && phrasebook && phrasebook.languages.includes(uiLang)) {
      const nextPbLang = uiLang === 'en' ? 'fr' : uiLang;
      const pbChanged = nextPbLang !== pbLang;
      pbLang = nextPbLang;
      if ($('pb-lang-select')) $('pb-lang-select').value = pbLang;
      if (!isInitialBoot || pbChanged) renderPhrasebookGrid();
    }
    if (!tapSpeakLangManual && phrasebook && phrasebook.languages.includes(uiLang)) {
      const nextTsLang = uiLang === 'en' ? 'fr' : uiLang;
      tapSpeakLang = nextTsLang;
      if ($('tap-speak-lang')) $('tap-speak-lang').value = tapSpeakLang;
      if (mountedStudioTabs.has('tab-esol')) renderTapSpeakCards();
    }
    if (!prelitGlossManual && prelitPhonics && prelitGlossLanguages().includes(uiLang)) {
      setPrelitGloss(uiLang);
    }
    if (!wlWelcomeLangManual && waitlistWelcome?.languages?.[uiLang]) {
      const wlChanged = uiLang !== wlWelcomeLang;
      wlWelcomeLang = uiLang;
      if ($('waitlist-welcome-lang')) $('waitlist-welcome-lang').value = wlWelcomeLang;
      if (mountedStudioTabs.has('tab-hours') && (!isInitialBoot || wlChanged)) renderWaitlistWelcomeCard();
    }
    renderOfflineSavedLangChips();
    $('studio-tabs').setAttribute('aria-label', t('studyAreas'));
    renderCheckButtons();
    if (diagSession) renderDiagnosticPalette();
    for (const btn of $('diag-study-plan').querySelectorAll('[data-plan-jump-domain]')) btn.lang = uiLang;
    if (!$('diag-incomplete').hidden && diagSession) showMissingCount();
    if (!$('diag-replace').hidden && diagSession) showCheckReplacement();
    if (!$('studio-activity-list').hidden) showStudioActivities(true);
    applyGoalFocusUi();
    revealStudioTab();
    renderOfflineTrackControls();
    renderOfflineFullButtonLabel();
    renderOfflineStorageReadout();
    refreshDomainMasteryAndSpacedUi();
    renderPersonalStudyPlan();
    renderL1PhonologyAndCognates();
    updateActiveTimerPill();
    if (mountedStudioTabs.has('tab-hours')) renderWaitlistSummarySlip();
    else renderTodaysGoalAndMilestones();
    if ($('pae-quick-find-input')) {
      renderQuickFindTopics();
      $('pae-quick-find-input').placeholder = t(
        'quickFindPlaceholder',
        'Search: resume, balance scale, listening, N-400, paystub, stories...'
      );
      if ($('pae-quick-find-input').value.trim()) renderQuickFindResults($('pae-quick-find-input').value);
    }
    if (v4Addons) {
      if (typeof v4Addons.setTranslator === 'function') v4Addons.setTranslator(t, () => uiLang);
      if (typeof v4Addons.localizeDom === 'function') v4Addons.localizeDom(document, t);
    }
    if (numeracyCtrl && typeof numeracyCtrl.setUiLang === 'function') {
      numeracyCtrl.setUiLang(uiLang);
    }
    if ($('ql-start-practice')) {
      $('ql-start-practice').textContent = t('startPracticeArrow', 'Start 5 practice questions →');
    }
    if ($('options')) {
      for (const btn of $('options').querySelectorAll('button.strike-btn')) {
        const isStruck = btn.getAttribute('aria-pressed') === 'true';
        btn.textContent = isStruck ? t('restoreOption', 'Restore') : t('strikeOption', 'Strike out');
      }
    }
    if ($('rp-record-btn')) {
      $('rp-record-btn').textContent = (shadowCapture && shadowCapture.owner === 'roleplay')
        ? t('stopRecordingBtn', 'Stop recording')
        : t('recordCompareBtn', 'Record & compare my voice');
    }
    if ($('pae-view-mode-switch')) {
      $('pae-view-mode-switch').setAttribute('aria-label', t('viewModeGroupLabel', 'View mode'));
    }
    if (prelitPhonics && !isInitialBoot && mountedStudioTabs.has('tab-esol')) {
      renderPrelitAlphabet();
      renderPrelitSightWords();
      renderPrelitSigns();
    }
    if (guidedCtrl && typeof guidedCtrl.setLanguage === 'function') {
      const gpState = typeof guidedCtrl.getState === 'function' ? guidedCtrl.getState() : null;
      if (!gpState || gpState.lang !== uiLang) {
        guidedCtrl.setLanguage(uiLang);
      }
    }
    renderHoursTracker();
    updateSaveButtonLabels();
    syncGuidedReaderButtonLocale();
  }

  function updateSaveButtonLabels() {
    const label = hasAnySavedWork()
      ? t('savePrivate', 'Save private copy')
      : t('saveOffline', 'Save offline copy');
    $('save').textContent = $('save-bottom').textContent = label;
  }

  function initLanguageSwitcher() {
    if (!i18n || !$('ui-lang')) return;
    $('ui-lang').replaceChildren();
    for (const code of i18n.order) {
      const langObj = i18n.languages[code];
      if (!langObj) continue;
      const text = code === 'en' ? langObj.nativeName : langObj.nativeName + ' (' + langObj.label + ')';
      $('ui-lang').append(new Option(text, code));
    }
    $('ui-lang').value = uiLang;
    $('ui-lang').onchange = () => {
      applyUiLang($('ui-lang').value);
      // The selection already shows the language. Do not cover the next task with a toast.
      $('status').textContent = '';
      announcePolite(i18n.languages[uiLang]?.nativeName || uiLang);
    };
    if ($('pae-guided-lang-dismiss')) {
      $('pae-guided-lang-dismiss').onclick = () => {
        guidedFallbackDismissed = true;
        renderGuidedLangBanner();
        if ($('title') && typeof $('title').focus === 'function') $('title').focus({ preventScroll: true });
      };
    }
  }

  let lastOverlayTrigger = null;
  let lastOverlayTriggerLocator = null;
  let lastTourTrigger = null;
  function captureOverlayTrigger() {
    const active = document.activeElement;
    if (active && active !== document.body && active !== document.documentElement && typeof active.focus === 'function') {
      const inOverlay = active.closest && active.closest('#lesson, #quick-lesson-view, #esol-view, #diglit-view, #summary');
      if (!inOverlay) {
        lastOverlayTrigger = active;
        if (active.id) {
          const id = active.id;
          lastOverlayTriggerLocator = () => $(id);
        } else if (active.dataset && active.dataset.lessonDomain) {
          const domId = active.dataset.lessonDomain;
          const inCred = Boolean(active.closest && active.closest('#cred-domains'));
          lastOverlayTriggerLocator = () => $(inCred ? 'cred-domains' : 'domains')?.querySelector('[data-lesson-domain="' + domId + '"]') || null;
        } else if (active.closest && active.closest('[data-diglit-mod]')) {
          const modId = active.closest('[data-diglit-mod]').dataset.diglitMod;
          lastOverlayTriggerLocator = () => $('diglit-grid')?.querySelector('[data-diglit-mod="' + modId + '"] button') || null;
        } else if (active.closest && active.closest('[data-esol-mod]')) {
          const modId = active.closest('[data-esol-mod]').dataset.esolMod;
          lastOverlayTriggerLocator = () => $('esol-grid')?.querySelector('[data-esol-mod="' + modId + '"] button') || null;
        } else {
          lastOverlayTriggerLocator = null;
        }
      }
    }
  }
  function focusAccessibleTarget(node) {
    if (!node || typeof node.focus !== 'function') return false;
    const tag = node.tagName ? String(node.tagName).toUpperCase() : '';
    if (!node.hasAttribute('tabindex') && !/^(A|BUTTON|INPUT|SELECT|TEXTAREA|SUMMARY)$/.test(tag)) {
      node.setAttribute('tabindex', '-1');
    }
    try {
      node.focus({ preventScroll: true });
      return true;
    } catch (_) {
      return false;
    }
  }
  function view(id, focus) {
    for (const name of ['dashboard', 'lesson', 'quick-lesson-view', 'esol-view', 'diglit-view', 'summary']) {
      if ($(name)) $(name).hidden = name !== id;
    }
    $('file-actions').hidden = id !== 'dashboard';
    $('status').textContent = '';
    if (focus && $(focus)) focusAccessibleTarget($(focus));
    window.scrollTo(0, 0);
  }
  function shuffle(items) {
    const list = items.slice();
    for (let i = list.length - 1; i > 0; --i) {
      const j = Math.floor(Math.random() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  }
  function recordSpacedOutcome(itemId, correct, confidence) {
    if (!itemId) return null;
    const prev = spacedReview[itemId] || null;
    const conf = (confidence === 'sure' || confidence === 'unsure' || confidence === 'guess') ? confidence : '';
    if (!correct) {
      spacedReview[itemId] = {
        box: 1,
        misses: (prev ? prev.misses : 0) + 1,
        highConfidenceMiss: conf === 'sure' ? true : Boolean(prev && prev.highConfidenceMiss),
        lastConfidence: conf,
        seq: ++spacedSeq,
      };
      return spacedReview[itemId];
    }
    let nextBox = 3;
    if (prev && prev.box === 1) {
      nextBox = 2;
    } else if (prev && prev.box === 2) {
      nextBox = conf === 'guess' ? 2 : 3;
    } else if (!prev) {
      nextBox = (conf === 'guess' || conf === 'unsure') ? 2 : 3;
    } else if (conf === 'guess') {
      nextBox = 2;
    }
    spacedReview[itemId] = {
      box: nextBox,
      misses: prev ? prev.misses : 0,
      highConfidenceMiss: false,
      lastConfidence: conf,
      seq: ++spacedSeq,
    };
    return spacedReview[itemId];
  }

  function dueItemsForTrack(track) {
    if (!track || !Array.isArray(track.items)) return [];
    const due = track.items.filter(item => {
      const rec = spacedReview[item.id];
      return Boolean(rec && rec.box < 3);
    });
    const priority = rec => (rec.box === 1 && rec.highConfidenceMiss) ? 0 : (rec.box === 1 ? 1 : 2);
    return due.sort((a, b) => {
      const ra = spacedReview[a.id];
      const rb = spacedReview[b.id];
      const pa = priority(ra);
      const pb = priority(rb);
      if (pa !== pb) return pa - pb;
      if (ra.box === 1 && rb.box === 1 && rb.misses !== ra.misses) return rb.misses - ra.misses;
      return (ra.seq || 0) - (rb.seq || 0);
    });
  }

  function spacedStatusText(entry) {
    if (!entry) return '';
    const boxPrefix = t('spacedBoxLabel', 'Review box') + ' ' + entry.box + '/3';
    if (entry.box === 1 && entry.highConfidenceMiss) {
      return boxPrefix + ' · ' + t('highConfidenceMiss', 'High-priority review (marked Sure)');
    }
    if (entry.box < 3) {
      return boxPrefix + ' · ' + t('spacedDueLabel', 'Due for review');
    }
    return boxPrefix + ' · ' + t('domainMastered', 'Mastered');
  }

  function appendChoiceRationaleFeedback(container, ok, primaryText, choiceRationales, pickedIdx) {
    if (!container) return;
    container.replaceChildren(document.createTextNode(String(primaryText || '')));
    const pickedWhy = (Array.isArray(choiceRationales) && Number.isInteger(pickedIdx) && pickedIdx >= 0)
      ? choiceRationales[pickedIdx]
      : '';
    if (pickedWhy) {
      const block = el('span', undefined, 'choice-rationale-block');
      const label = ok ? t('whyCorrectChoice', 'Why this answer works') : t('whyYourChoice', 'About your choice');
      block.append(el('strong', label + ': '), document.createTextNode(String(pickedWhy)));
      container.append(block);
    }
  }

  function stats(track, scoreMap = marks) {
    return track.domains.map(domain => {
      const pool = track.items.filter(item => item.domainId === domain.id);
      const done = pool.filter(item => typeof scoreMap[item.id] === 'boolean');
      const total = done.length;
      const correct = done.filter(item => scoreMap[item.id]).length;
      const mastered = pool.filter(item => spacedReview[item.id] ? spacedReview[item.id].box >= 3 : scoreMap[item.id] === true).length;
      const due = pool.filter(item => spacedReview[item.id] && spacedReview[item.id].box < 3).length;
      const highConfDue = pool.filter(item => spacedReview[item.id] && spacedReview[item.id].box === 1 && spacedReview[item.id].highConfidenceMiss).length;
      const percent = total ? Math.round(100 * correct / total) : null;
      const flag = total < 5 ? '' : correct / total >= .8 ? 'ready' : 'practice';
      const status = flag === 'ready'
        ? t('readyForChallenge', 'Ready for a challenge')
        : flag === 'practice'
          ? t('needsPractice', 'Needs practice')
          : total
            ? 'Try ' + (5 - total) + ' more'
            : t('notStarted', 'Not started');
      const statusIsEn = !flag && total > 0;
      return { ...domain, pool, total, correct, mastered, due, highConfDue, percent, flag, status, statusIsEn };
    });
  }
  function recommend(rows) {
    const byAccuracy = (a, b) => a.percent - b.percent || a.total - b.total;
    return rows.filter(row => row.total > 0 && row.total < 5).sort((a, b) => b.total - a.total)[0] ||
      rows.filter(row => row.flag === 'practice').sort(byAccuracy)[0] ||
      rows.find(row => !row.total) || rows.slice().sort(byAccuracy)[0];
  }
  function oralNote() {
    return spoken ? 'Last interview · ' + spoken.correct + ' of ' + spoken.total + ' self-rated correct' : '';
  }
  function hasGuidedPosition(guided, practiceOnly = false) {
    if (!guided) return false;
    // Keep a chosen path in a requested copy. Only prompt before leaving if the learner also made progress.
    if (!practiceOnly && guided.activePathId !== guidedPaths.paths[0]?.id) return true;
    return guided.totalCompletedCount > 0 || guidedPaths.paths.some(({ id }) =>
      guided.lessonIndexByPath[id] > 0 || guided.stepIndexByPath[id] > 0);
  }
  function hasAnySavedWork({ practiceOnly = false } = {}) {
    const guided = guidedCtrl?.getState();
    return !!(hasGuidedPosition(guided, practiceOnly) || hasExercises() ||
      Object.keys(lessonsDone).length || Object.keys(storiesDone).length || Object.keys(vocabMastered).length || totalActiveSeconds() >= (practiceOnly ? 60 : 1) ||
      spoken || Object.keys(marks).length || Object.keys(credMarks).length || Object.keys(spacedReview).length ||
      Object.keys(esolDone).length || Object.keys(diglitDone).length ||
      Object.keys(casasMarks).length || Object.keys(readingDone).length ||
      Object.keys(writingDone).length || hisetDraft.trim() ||
      Object.keys(nmrcNotes).length || studyLog.length || learnerCode || (!practiceOnly && uiLang !== 'en') ||
      Object.keys(rpDone).length || Object.keys(shadowDone).length ||
      Object.keys(signMarks).length || Object.keys(cmMarks).length || lastHisetExam ||
      Object.keys(prelitDrillMarks).length || Object.keys(diglitScores).length ||
      Object.keys(checkDrafts).length ||
      diagResults.formA || diagResults.formB || Object.keys(reviewNotes).length || Object.keys(assignedUnitDone).length);
  }

  // Zero-script printable HTML download helper (CSP script-src 'none', zero script tags)
  function downloadZeroScriptHtml(filename, docTitle, bodyHtml, extraCss = '', lang = 'en') {
    const baseCss = 'body{font:11pt/1.5 system-ui,-apple-system,"Segoe UI",sans-serif;color:#162f39;max-width:48rem;margin:2rem auto;padding:0 1.25rem}' +
      'h1{font-size:1.55rem;margin:0 0 .35rem;color:#005f59}h2{font-size:1.12rem;margin:1.25rem 0 .4rem;color:#162f39;border-bottom:1px solid #cbdad9;padding-bottom:.25rem}' +
      'p{margin:.4rem 0}.meta{color:#415b63;font-size:.92rem}.box{border:1px solid #cbdad9;border-radius:.6rem;padding:.85rem 1rem;margin:.75rem 0;background:#f8fbfb}' +
      'ul{padding-inline-start:1.3rem}li{margin:.3rem 0}pre.draft{white-space:pre-wrap;font:inherit;margin:0}.badge{display:inline-block;padding:.2rem .65rem;border-radius:999px;background:#e9f6f2;color:#005f59;font-weight:700;border:1px solid #005f59}' +
      '.cert{border:4px double #005f59;border-radius:1rem;padding:2rem;text-align:center;background:#fbfefd}.cert h1{font-size:1.9rem}.cert .code{font-size:1.45rem;font-weight:700;margin:.9rem 0;color:#162f39}' +
      'table{width:100%;border-collapse:collapse;margin:.6rem 0}tr{break-inside:avoid}th,td{text-align:start;overflow-wrap:anywhere;padding:.4rem .5rem;border-bottom:1px solid #cbdad9;font-size:.95rem}' +
      '.cert-hours{font-size:1.15rem;margin-top:1rem}.cert-list{text-align:start}.cert-info{margin-top:.85rem}.exam-score{font-size:1.2rem}.pb-rtl{text-align:right}' +
      '.qr-pair{display:flex;flex-wrap:wrap;gap:1.25rem;align-items:center;margin:1rem 0}.qr-border{padding:.5rem;border:1px solid #cbdad9;border-radius:.6rem;background:#fff}' +
      '@media print{body{margin:0;max-width:none}.no-print{display:none}}';
    const openStyle = '<' + 'style>';
    const closeStyle = '<' + '/style>';
    const html = '<!doctype html>\n<html lang="' + escHtml(lang) + '" dir="' + (i18n.languages[lang]?.dir === 'rtl' ? 'rtl' : 'ltr') + '">\n<head>\n' +
      '<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1">\n' +
      '<meta name="referrer" content="no-referrer">\n' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; connect-src \'none\'; base-uri \'none\'; form-action \'none\'; object-src \'none\'; style-src \'unsafe-inline\'">\n' +
      '<title>' + escHtml(docTitle) + '</title>\n' +
      openStyle + baseCss + extraCss + closeStyle + '\n' +
      '</head>\n<body>\n' + bodyHtml + '\n</body>\n</html>\n';
    const link = el('a');
    try {
      link.href = URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' }));
      link.download = filename;
      document.body.append(link);
      link.click();
      notify('Downloaded printable zero-script HTML: ' + filename + ' (open and press Ctrl+P / Cmd+P to print).');
    } catch (_) {
      notify('This browser could not download the printable HTML file.');
    } finally {
      link.remove();
      if (link.href) setTimeout(() => URL.revokeObjectURL(link.href), 5000);
    }
  }

  for (const track of bank) {
    const tab = button('', () => {
      pack = track;
      renderBoard();
      notify(track.title + ' · ' + $('coverage').textContent);
    });
    tab.dataset.track = track.id;
    tab.append(el('b', track.title), el('small', track.goal));
    $('tracks').append(tab);
  }

  for (const track of credentials) {
    const tab = button('', () => {
      credPack = track;
      renderCredentials();
      notify(track.title + ' · ' + $('cred-coverage').textContent);
    });
    tab.dataset.credTrack = track.id;
    tab.append(el('b', track.title), el('small', track.goal));
    $('cred-tracks').append(tab);
  }

  function ltrEl(tag, text, cls) {
    const node = el(tag, text, cls);
    node.setAttribute('lang', 'en');
    node.setAttribute('dir', 'ltr');
    return node;
  }

  function buildDomainMasteryMeta(row) {
    const meta = el('div', undefined, 'domain-mastery-meta');
    const triedSpan = el('span');
    const triedRatio = el('bdi', row.total + '/' + row.itemCount);
    triedRatio.setAttribute('dir', 'ltr');
    triedSpan.append(triedRatio, document.createTextNode(' ' + t('domainAttempted', 'tried')));
    const masteredSpan = el('span');
    const masteredRatio = el('bdi', row.mastered + '/' + row.itemCount);
    masteredRatio.setAttribute('dir', 'ltr');
    masteredSpan.append(masteredRatio, document.createTextNode(' ' + t('domainMastered', 'Mastered')));
    meta.append(triedSpan, masteredSpan);
    if (row.due > 0) {
      const duePill = el('span', undefined, 'domain-due-pill');
      const dueCount = el('bdi', String(row.due));
      dueCount.setAttribute('dir', 'ltr');
      duePill.append(dueCount, document.createTextNode(' ' + t('spacedDueLabel', 'Due for review')));
      meta.append(duePill);
    }
    return meta;
  }

  function updateDomainRowLocalization(card, row) {
    if (!card || !row) return;
    const oldMeta = card.querySelector('.domain-mastery-meta');
    if (oldMeta) oldMeta.replaceWith(buildDomainMasteryMeta(row));
    const flagEl = card.querySelector('.flag');
    if (flagEl) {
      flagEl.textContent = row.status;
      if (row.statusIsEn) {
        flagEl.setAttribute('lang', 'en');
        flagEl.setAttribute('dir', 'ltr');
      } else {
        flagEl.removeAttribute('lang');
        flagEl.removeAttribute('dir');
      }
    }
    const lessonBtn = card.querySelector('button.domain-lesson-btn');
    if (lessonBtn) {
      const done = Boolean(lessonsDone[row.id]);
      const qlLbl = t('quickLessonBtn', 'Quick Lesson') + (done ? ' ✓' : '');
      lessonBtn.textContent = qlLbl;
      lessonBtn.className = 'domain-lesson-btn' + (done ? ' is-done' : '');
      lessonBtn.setAttribute('aria-label', qlLbl + ' ' + row.label);
    }
    const pracBtn = card.querySelector('button.domain-practice-btn');
    if (pracBtn) {
      const lbl = t('practiceBtn', 'Practice');
      pracBtn.textContent = lbl;
      pracBtn.setAttribute('aria-label', lbl + ' ' + row.label);
    }
  }

  function refreshDomainMasteryAndSpacedUi() {
    if (pack && $('domains')) {
      const rows = stats(pack, marks);
      const dueList = dueItemsForTrack(pack);
      const highConf = dueList.filter(item => spacedReview[item.id]?.highConfidenceMiss).length;
      for (const row of rows) {
        const card = $('domains').querySelector('[data-domain="' + row.id + '"]');
        updateDomainRowLocalization(card, row);
      }
      const missed = pack.items.filter(item => marks[item.id] === false).length;
      if ($('retry')) {
        $('retry').hidden = !missed;
        $('retry').textContent = t('reviewMissed', 'Review missed questions') + ' (' + Math.min(missed, 5) + ')';
      }
      if ($('spaced-review-btn')) {
        $('spaced-review-btn').hidden = !dueList.length;
        $('spaced-review-btn').textContent = t('reviewDueItems', 'Review due items') + ' (' + dueList.length + ')';
        if (highConf > 0) {
          $('spaced-review-btn').setAttribute('aria-label', t('reviewDueItems', 'Review due items') + ' (' + dueList.length + ') · ' + highConf + ' ' + t('highConfidenceMiss', 'High-priority review (marked Sure)'));
        } else {
          $('spaced-review-btn').removeAttribute('aria-label');
        }
      }
    }
    if (credPack && $('cred-domains')) {
      const rows = stats(credPack, credMarks);
      const dueList = dueItemsForTrack(credPack);
      const highConf = dueList.filter(item => spacedReview[item.id]?.highConfidenceMiss).length;
      for (const row of rows) {
        const card = $('cred-domains').querySelector('[data-cred-domain="' + row.id + '"]');
        updateDomainRowLocalization(card, row);
      }
      if ($('cred-spaced-review-btn')) {
        $('cred-spaced-review-btn').hidden = !dueList.length;
        $('cred-spaced-review-btn').textContent = t('reviewDueItems', 'Review due items') + ' (' + dueList.length + ')';
        if (highConf > 0) {
          $('cred-spaced-review-btn').setAttribute('aria-label', t('reviewDueItems', 'Review due items') + ' (' + dueList.length + ') · ' + highConf + ' ' + t('highConfidenceMiss', 'High-priority review (marked Sure)'));
        } else {
          $('cred-spaced-review-btn').removeAttribute('aria-label');
        }
      }
    }
  }

  function renderBoard() {
    const rows = stats(pack, marks);
    const answered = rows.reduce((sum, row) => sum + row.total, 0);
    const missed = pack.items.filter(item => marks[item.id] === false).length;
    const dueList = dueItemsForTrack(pack);
    const highConf = dueList.filter(item => spacedReview[item.id]?.highConfidenceMiss).length;
    for (const tab of $('tracks').children) tab.setAttribute('aria-pressed', String(tab.dataset.track === pack.id));
    $('track-name').textContent = pack.title + ' · ' + pack.goal;
    $('coverage').textContent = answered + ' of ' + pack.items.length + ' tried';
    $('domains').replaceChildren();
    $('topic-list').replaceChildren();
    for (const row of rows) {
      const card = el('div', undefined, 'row');
      card.dataset.domain = row.id;
      const info = el('div');
      const numbers = el('div', undefined, 'numbers');
      if (row.total) {
        numbers.append(ltrEl('strong', row.percent + '%', 'percent'), ltrEl('p', row.correct + ' of ' + row.total + ' correct'));
      } else numbers.append(ltrEl('p', row.itemCount + ' questions'));
      const flagNode = row.statusIsEn ? ltrEl('span', row.status, 'flag ' + row.flag) : el('span', row.status, 'flag ' + row.flag);
      numbers.append(flagNode);
      info.append(ltrEl('h3', row.label), numbers);
      const meter = el('progress', undefined, 'mastery-meter' + (row.flag ? ' is-' + row.flag : ''));
      meter.max = row.total || 1;
      meter.value = row.correct;
      const description = row.label + (row.total ? ' · ' + row.percent + '% correct · ' + row.mastered + ' of ' + row.itemCount + ' mastered' : ' · Not started');
      meter.setAttribute('aria-label', description);
      meter.title = description;
      const rowActions = el('div', undefined, 'row-actions');
      if (domainLessonById[row.id]) {
        const done = Boolean(lessonsDone[row.id]);
        const qlLabel = t('quickLessonBtn', 'Quick Lesson') + (done ? ' ✓' : '');
        const qlBtn = button(qlLabel, () => openQuickLesson(row.id, false), qlLabel + ' ' + row.label);
        qlBtn.className = 'domain-lesson-btn' + (done ? ' is-done' : '');
        qlBtn.dataset.lessonDomain = row.id;
        rowActions.append(qlBtn);
      }
      const pracLabel = t('practiceBtn', 'Practice');
      const pracBtn = button(pracLabel, () => practice({ domain: row.id }), pracLabel + ' ' + row.label);
      pracBtn.className = 'domain-practice-btn';
      rowActions.append(pracBtn);
      card.append(info, rowActions, meter, buildDomainMasteryMeta(row));
      $('domains').append(card);
      const group = el('optgroup');
      group.label = row.label;
      for (const topic of new Set(row.pool.map(item => item.topic))) {
        const label = topic.replace(/^(.+) \[(EFL [^\]]+)\]$/, '$2 · $1');
        group.append(new Option(label, topic));
      }
      $('topic-list').append(group);
    }
    $('topic-name').textContent = $('topic-list').value;
    const next = recommend(rows);
    $('next-title').textContent = next.label;
    $('next-reason').textContent = !next.total ? 'Start with five different questions to see your first result.' :
      next.total < 5 ? 'You have started this skill. Try a few more questions for a clearer picture.' :
      next.flag === 'practice' ? 'This skill could use another look. Read each explanation before moving on.' :
      'You met the practice goal in every skill. Keep this one fresh with another set.';
    $('next-set').onclick = () => practice({ domain: next.id });
    $('retry').hidden = !missed;
    $('retry').textContent = t('reviewMissed', 'Review missed questions') + ' (' + Math.min(missed, 5) + ')';
    if ($('spaced-review-btn')) {
      $('spaced-review-btn').hidden = !dueList.length;
      $('spaced-review-btn').textContent = t('reviewDueItems', 'Review due items') + ' (' + dueList.length + ')';
      if (highConf > 0) {
        $('spaced-review-btn').setAttribute('aria-label', t('reviewDueItems', 'Review due items') + ' (' + dueList.length + ') · ' + highConf + ' ' + t('highConfidenceMiss', 'High-priority review (marked Sure)'));
      } else {
        $('spaced-review-btn').removeAttribute('aria-label');
      }
    }
    $('last-oral').hidden = !spoken;
    $('last-oral').textContent = oralNote();
    updateSaveButtonLabels();
    $('reset-check').hidden = true;
    $('clear').setAttribute('aria-expanded', 'false');
    renderCredentials();
    renderEsolGrid();
    renderDigLitGrid();
    renderHoursTracker();
    renderPersonalStudyPlan();
    if (mountedStudioTabs.has('tab-hours')) {
      renderWaitlistSummarySlip();
      renderTvmTable();
    } else {
      renderTodaysGoalAndMilestones();
    }
    renderCasasProgress();
    renderUscisProgress();
  }

  function renderCredentials() {
    if (!credPack) return;
    const rows = stats(credPack, credMarks);
    const answered = rows.reduce((sum, row) => sum + row.total, 0);
    const missed = credPack.items.filter(item => credMarks[item.id] === false).length;
    const dueList = dueItemsForTrack(credPack);
    const highConf = dueList.filter(item => spacedReview[item.id]?.highConfidenceMiss).length;
    for (const tab of $('cred-tracks').children) {
      tab.setAttribute('aria-pressed', String(tab.dataset.credTrack === credPack.id));
    }
    $('cred-coverage').textContent = answered + ' of ' + credPack.items.length + ' tried';
    $('cred-domains').replaceChildren();
    for (const row of rows) {
      const card = el('div', undefined, 'row');
      card.dataset.credDomain = row.id;
      const info = el('div');
      const numbers = el('div', undefined, 'numbers');
      if (row.total) {
        numbers.append(ltrEl('strong', row.percent + '%', 'percent'), ltrEl('p', row.correct + ' of ' + row.total + ' correct'));
      } else numbers.append(ltrEl('p', row.itemCount + ' questions'));
      const flagNode = row.statusIsEn ? ltrEl('span', row.status, 'flag ' + row.flag) : el('span', row.status, 'flag ' + row.flag);
      numbers.append(flagNode);
      info.append(ltrEl('h3', row.label), numbers);
      const meter = el('progress', undefined, 'mastery-meter' + (row.flag ? ' is-' + row.flag : ''));
      meter.max = row.total || 1;
      meter.value = row.correct;
      meter.setAttribute('aria-label', row.label + (row.total ? ' · ' + row.percent + '% correct · ' + row.mastered + ' of ' + row.itemCount + ' mastered' : ' · Not started'));
      const rowActions = el('div', undefined, 'row-actions');
      if (domainLessonById[row.id]) {
        const done = Boolean(lessonsDone[row.id]);
        const qlLabel = t('quickLessonBtn', 'Quick Lesson') + (done ? ' ✓' : '');
        const qlBtn = button(qlLabel, () => openQuickLesson(row.id, true), qlLabel + ' ' + row.label);
        qlBtn.className = 'domain-lesson-btn' + (done ? ' is-done' : '');
        qlBtn.dataset.lessonDomain = row.id;
        rowActions.append(qlBtn);
      }
      const pracLabel = t('practiceBtn', 'Practice');
      const pracBtn = button(pracLabel, () => practice({ domain: row.id, credential: true }), pracLabel + ' ' + row.label);
      pracBtn.className = 'domain-practice-btn';
      rowActions.append(pracBtn);
      card.append(info, rowActions, meter, buildDomainMasteryMeta(row));
      $('cred-domains').append(card);
    }
    const next = recommend(rows);
    $('cred-practice-btn').onclick = () => practice({ domain: next.id, credential: true });
    $('cred-retry-btn').hidden = !missed;
    $('cred-retry-btn').textContent = 'Review missed ' + credPack.title + ' questions (' + Math.min(missed, 5) + ')';
    $('cred-retry-btn').onclick = () => practice({ missed: true, credential: true });
    if ($('cred-spaced-review-btn')) {
      $('cred-spaced-review-btn').hidden = !dueList.length;
      $('cred-spaced-review-btn').textContent = t('reviewDueItems', 'Review due items') + ' (' + dueList.length + ')';
      if (highConf > 0) {
        $('cred-spaced-review-btn').setAttribute('aria-label', t('reviewDueItems', 'Review due items') + ' (' + dueList.length + ') · ' + highConf + ' ' + t('highConfidenceMiss', 'High-priority review (marked Sure)'));
      } else {
        $('cred-spaced-review-btn').removeAttribute('aria-label');
      }
      $('cred-spaced-review-btn').onclick = () => practice({ due: true, credential: true });
    }
  }

  // ==================== PHASE 11: DOMAIN QUICK LESSONS, STUDY PLAN & ACTIVE TIMER ====================
  function totalActiveSeconds() {
    let sum = 0;
    for (const k of ACTIVE_TRACK_KEYS) {
      sum += Math.max(0, Math.floor(Number(activeTimeByTrack[k]) || 0));
    }
    return sum;
  }

  function shortTrackKey(rawId) {
    const s = String(rawId || '').toLowerCase();
    if (s.startsWith('hiset')) return 'hiset';
    if (s.startsWith('casas')) return 'casas';
    if (s.startsWith('uscis')) return 'uscis';
    if (s.includes('cna')) return 'cna';
    if (s.includes('cdl')) return 'cdl';
    if (s.includes('acc')) return 'acc';
    return s;
  }

  function currentActiveTrackKey() {
    if (directorTourActive) return '';
    if ($('lesson') && !$('lesson').hidden && round) {
      if (round.oral) return 'uscis';
      const sk = shortTrackKey(round.track?.id);
      if (sk === 'hiset' || sk === 'casas' || sk === 'uscis') return sk;
      if (sk === 'cna' || sk === 'cdl' || sk === 'acc') return 'career';
    }
    if ($('quick-lesson-view') && !$('quick-lesson-view').hidden && activeQuickLesson) {
      const sk = shortTrackKey(activeQuickLesson.trackId);
      if (sk === 'hiset' || sk === 'casas' || sk === 'uscis') return sk;
      if (sk === 'cna' || sk === 'cdl' || sk === 'acc') return 'career';
    }
    if ($('esol-view') && !$('esol-view').hidden) return 'esol';
    if ($('diglit-view') && !$('diglit-view').hidden) return 'diglit';
    const tabMap = {
      'tab-hiset': 'hiset',
      'tab-casas': 'casas',
      'tab-uscis': 'uscis',
      'tab-esol': 'esol',
      'tab-diglit': 'diglit',
      'tab-career': 'career',
    };
    return tabMap[activeStudioTab] || '';
  }

  function updateActiveTimerPill() {
    const pill = $('active-timer-pill');
    if (!pill) return;
    const mins = Math.floor(totalActiveSeconds() / 60);
    const stateLbl = activeStudyPaused
      ? t('activeTimerPaused', 'Paused (idle)')
      : t('activeTimerActive', 'Active study');
    const bdi = el('bdi', mins + ' min');
    bdi.setAttribute('dir', 'ltr');
    pill.replaceChildren(el('span', stateLbl), document.createTextNode(' · '), bdi);
    pill.classList.toggle('is-paused', Boolean(activeStudyPaused));
    pill.setAttribute('aria-label', stateLbl + ': ' + mins + ' minutes');
  }

  function tickActiveStudyTimer(nowTs) {
    if (typeof document === 'undefined' || !document) {
      if (activeStudyInterval) {
        clearInterval(activeStudyInterval);
        activeStudyInterval = null;
      }
      return;
    }
    refreshStudyDay();
    const ts = typeof nowTs === 'number' ? nowTs : Date.now();
    const isHidden = document.visibilityState === 'hidden';
    const isIdle = (ts - lastActivityTs) >= 180000;
    // A running session timer owns its interval. Logging it must never add the same minute twice.
    const key = currentActiveTrackKey();
    const shouldPause = isHidden || isIdle || Boolean(timerId) || !key;
    if (shouldPause !== activeStudyPaused) {
      activeStudyPaused = shouldPause;
      updateActiveTimerPill();
    }
    if (shouldPause) return;
    activeTimeByTrack[key] = (activeTimeByTrack[key] || 0) + 1;
    if (today.seconds < 600 && ++today.seconds % 60 === 0) renderDailyGoal();
    if (totalActiveSeconds() % 60 === 0) {
      updateActiveTimerPill();
      renderWaitlistSummarySlip();
    }
  }

  function initActiveStudyTimer() {
    const markActivity = () => {
      lastActivityTs = Date.now();
      const isHidden = document.visibilityState === 'hidden';
      if (activeStudyPaused && !isHidden && !timerId && currentActiveTrackKey()) {
        activeStudyPaused = false;
        updateActiveTimerPill();
      }
    };
    for (const evt of ['pointerdown', 'keydown', 'input', 'change', 'click']) {
      document.addEventListener(evt, markActivity, { passive: true });
    }
    document.addEventListener('visibilitychange', () => {
      refreshStudyDay();
      if (document.visibilityState === 'hidden') {
        activeStudyPaused = true;
        updateActiveTimerPill();
      } else markActivity();
    });
    window.addEventListener('pagehide', () => {
      if (activeStudyInterval) {
        clearInterval(activeStudyInterval);
        activeStudyInterval = null;
      }
    });
    window.addEventListener('pageshow', event => {
      if (!event.persisted) return;
      if (sharedVisit) clearAllSession({ nextStudent: true });
      if (!activeStudyInterval) activeStudyInterval = setInterval(() => tickActiveStudyTimer(Date.now()), 1000);
    });
    if (activeStudyInterval) clearInterval(activeStudyInterval);
    activeStudyInterval = setInterval(() => tickActiveStudyTimer(Date.now()), 1000);
    updateActiveTimerPill();
  }

  function openQuickLesson(domainId, isCred = false) {
    const lesson = domainLessonById[domainId];
    if (!lesson || !$('quick-lesson-view')) return;
    captureOverlayTrigger();
    stopPlayback();
    activeQuickLesson = lesson;
    activeQuickLessonIsCred = Boolean(isCred);
    const allTracks = [...bank, ...credentials];
    const parentTrack = allTracks.find(tr => tr.id === lesson.trackId);
    const trackTitle = parentTrack ? parentTrack.title : String(lesson.trackId || '').toUpperCase();
    const audioUrl = './pae_bridge_audio/lesson-' + String(domainId).replace(/[^a-z0-9_-]/gi, '') + '.mp3';

    if ($('ql-badge')) $('ql-badge').textContent = lessonsDone[domainId] ? 'Completed ✓' : '2-min Quick Lesson';
    if ($('ql-overline')) $('ql-overline').textContent = trackTitle + ' · Quick Lesson';
    if ($('ql-title')) $('ql-title').textContent = lesson.title;
    if ($('ql-summary')) $('ql-summary').textContent = lesson.plainSummary || '';
    if ($('ql-key-rule')) $('ql-key-rule').textContent = lesson.keyRule || '';
    if ($('ql-worked-problem')) $('ql-worked-problem').textContent = lesson.workedExample?.problem || '';
    if ($('ql-worked-steps')) {
      $('ql-worked-steps').replaceChildren();
      for (const step of lesson.workedExample?.steps || []) {
        $('ql-worked-steps').append(el('li', step));
      }
    }
    if ($('ql-worked-takeaway')) $('ql-worked-takeaway').textContent = lesson.workedExample?.takeaway || '';
    if ($('ql-audio-note')) $('ql-audio-note').textContent = '';

    if ($('ql-listen')) {
      $('ql-listen').onclick = () => playGuidedAudioUrl(audioUrl, lesson.audioText || lesson.plainSummary, 'en', 1, 'ql-audio-stop', 'ql-audio-note');
    }
    if ($('ql-listen-slow')) {
      $('ql-listen-slow').onclick = () => playGuidedAudioUrl(audioUrl, lesson.audioText || lesson.plainSummary, 'en', 0.75, 'ql-audio-stop', 'ql-audio-note');
    }

    const gc = lesson.guidedCheck;
    if ($('ql-check-prompt')) $('ql-check-prompt').textContent = gc?.prompt || '';
    if ($('ql-check-fb')) {
      $('ql-check-fb').hidden = true;
      $('ql-check-fb').textContent = '';
      $('ql-check-fb').className = 'pae-num-fb';
    }
    if ($('ql-check-choices')) {
      $('ql-check-choices').replaceChildren();
      (gc?.choices || []).forEach((choiceText, idx) => {
        const btn = button(String.fromCharCode(65 + idx) + '. ' + choiceText, () => {
          const ok = idx === gc.answerIndex;
          if (!directorTourActive) lessonsDone[domainId] = true;
          for (const node of $('ql-check-choices').children) {
            node.setAttribute('aria-pressed', String(node === btn));
            node.classList.toggle('is-correct', Number(node.dataset.qlChoice) === gc.answerIndex);
            node.classList.toggle('is-wrong', node === btn && !ok);
          }
          if ($('ql-badge')) $('ql-badge').textContent = directorTourActive ? 'Tour example' : 'Completed ✓';
          if ($('ql-check-fb')) {
            const perChoice = Array.isArray(gc.choiceRationales) ? gc.choiceRationales[idx] : '';
            const cleanChoice = ok ? String(perChoice || '').replace(/^Correct:\s*/i, '').trim() : String(perChoice || '').trim();
            const prefix = ok ? 'Correct! ' : 'Good try — ';
            $('ql-check-fb').textContent = prefix + cleanChoice + (gc.rationale ? ' ' + gc.rationale : '');
            $('ql-check-fb').className = 'pae-num-fb ' + (ok ? 'ok' : 'warn');
            $('ql-check-fb').hidden = false;
          }
          refreshDomainMasteryAndSpacedUi();
          renderPersonalStudyPlan();
          renderWaitlistSummarySlip();
          updateSaveButtonLabels();
        });
        btn.className = 'pae-num-choice';
        btn.dataset.qlChoice = String(idx);
        btn.setAttribute('aria-pressed', 'false');
        $('ql-check-choices').append(btn);
      });
    }
    if ($('ql-visual-math-mount')) {
      const mathToolDefaults = {
        'hiset-math': 'balance',
        'casas-goals-math': 'doubleline',
        'acc-qas': 'balance',
        'acc-aaf': 'slope',
        'acc-arith': 'bars',
        'acc-arithmetic': 'bars',
        'cna-med-term': 'doubleline',
      };
      const defaultTool = mathToolDefaults[domainId];
      if (defaultTool && v4Addons && typeof v4Addons.mountVisualMathLab === 'function') {
        $('ql-visual-math-mount').hidden = false;
        $('ql-visual-math-mount').replaceChildren();
        const heading = el('h2', t('visualMathTab', 'Visual Math') + ' · Interactive Manipulative');
        const host = el('div');
        $('ql-visual-math-mount').append(heading, host);
        qlVisualMathCtrl = v4Addons.mountVisualMathLab(host, { initialTool: defaultTool });
      } else {
        $('ql-visual-math-mount').hidden = true;
        $('ql-visual-math-mount').replaceChildren();
        qlVisualMathCtrl = null;
      }
    }
    if ($('ql-start-practice')) {
      $('ql-start-practice').textContent = t('startPracticeArrow', 'Start 5 practice questions →');
      $('ql-start-practice').onclick = () => practice({ domain: domainId, credential: activeQuickLessonIsCred });
    }
    view('quick-lesson-view', 'ql-title');
  }

  // ==================== PHASE 13: L1 PHONOLOGY/COGNATES, PROJECTOR MODE & HASH DEEP-LINKS ====================
  function renderL1PhonologyAndCognates() {
    const pronBox = $('pron-l1-bridge');
    const cogDrawer = $('ra-cognate-bridge');
    const cogSum = $('ra-cognate-summary');
    const cogBody = $('ra-cognate-body');
    const showL1 = Boolean(l1Bridge && uiLang && uiLang !== 'en');

    if (pronBox) {
      const ph = showL1 ? l1Bridge.phonologyByLang?.[uiLang] : null;
      if (!ph) {
        pronBox.hidden = true;
        pronBox.replaceChildren();
      } else {
        pronBox.hidden = false;
        pronBox.replaceChildren();
        const title = el('h3', 'Tips for ' + ph.languageName + ' speakers');
        title.id = 'pron-l1-title';
        title.setAttribute('lang', 'en');
        title.setAttribute('dir', 'ltr');
        const sumP = ltrEl('p', ph.summary || '', 'small');
        const focusRow = el('div', undefined, 'l1-focus-row');
        const pairList = Array.isArray(esolLab?.minimalPairs) ? esolLab.minimalPairs : [];
        for (const pairId of (ph.focusPairs || [])) {
          const pairObj = pairList.find(p => p.id === pairId);
          const lbl = pairObj ? ('Jump to ' + pairObj.wordA + ' / ' + pairObj.wordB + ' (' + pairObj.contrast + ')') : ('Jump to ' + pairId);
          const b = button(lbl, () => {
            if (pronLabCtrl && typeof pronLabCtrl.selectPairById === 'function') {
              pronLabCtrl.selectPairById(pairId);
              $('pron-lab-mount')?.scrollIntoView?.({ behavior: 'auto', block: 'start' });
            }
          });
          b.className = 'l1-focus-btn';
          b.setAttribute('lang', 'en');
          b.setAttribute('dir', 'ltr');
          b.dataset.focusPair = pairId;
          focusRow.append(b);
        }
        const ul = el('ul', undefined, 'l1-tips-list');
        ul.setAttribute('lang', 'en');
        ul.setAttribute('dir', 'ltr');
        for (const tip of (ph.tips || [])) {
          const li = el('li');
          li.setAttribute('lang', 'en');
          li.setAttribute('dir', 'ltr');
          li.append(el('strong', tip.contrast + ': '), document.createTextNode(tip.tip + (tip.example ? ' (' + tip.example + ')' : '')));
          ul.append(li);
        }
        pronBox.append(title, sumP, focusRow, ul);
      }
    }

    if (cogDrawer && cogSum && cogBody) {
      const cog = showL1 ? l1Bridge.cognatesByLang?.[uiLang] : null;
      const ph = showL1 ? l1Bridge.phonologyByLang?.[uiLang] : null;
      if (!cog || !Array.isArray(cog.entries) || !cog.entries.length) {
        cogDrawer.hidden = true;
        cogDrawer.open = false;
        cogBody.replaceChildren();
      } else {
        cogDrawer.hidden = false;
        const langName = ph?.languageName || i18n?.languages?.[uiLang]?.label || uiLang;
        const typeTag = cog.bridgeType === 'cognates' ? 'Cognates' : 'Loanwords & Patterns';
        cogSum.textContent = 'Language Bridge & Cognates (' + langName + ' · ' + typeTag + ')';
        cogBody.replaceChildren();
        if (cog.note) cogBody.append(el('p', cog.note, 'small'));
        const grid = el('div', undefined, 'l1-cognate-grid');
        const rtl = isRtlLang(uiLang);
        for (const entry of cog.entries) {
          const card = el('div', undefined, 'l1-cognate-item');
          const pairRow = el('div', undefined, 'l1-cognate-pair');
          const enSpan = ltrEl('span', entry.english);
          const homeSpan = el('span', entry.homeForm);
          homeSpan.setAttribute('lang', uiLang);
          homeSpan.setAttribute('dir', rtl ? 'rtl' : 'ltr');
          pairRow.append(enSpan, homeSpan);
          card.append(pairRow, el('span', entry.meaningTip, 'small'));
          grid.append(card);
        }
        cogBody.append(grid);
      }
    }
  }

  function setProjectorMode(enabled, opts = {}) {
    projectorMode = Boolean(enabled);
    if (typeof document !== 'undefined' && document.body) {
      document.body.classList.toggle('projector-mode', projectorMode);
    }
    if ($('pae-projector-btn')) $('pae-projector-btn').setAttribute('aria-pressed', String(projectorMode));
    if ($('pae-projector-exit-btn')) $('pae-projector-exit-btn').hidden = !projectorMode;
    if (!opts.silent) {
      notify(projectorMode ? 'Projector mode on. Press Escape or Exit Projector to return.' : 'Projector mode off.');
    }
  }

  function applyDeepLinkFromHash() {
    const rawHash = String(location.hash || '').replace(/^#/, '');
    const searchParams = new URLSearchParams(String(location.search || ''));
    const hashParams = new URLSearchParams(rawHash);
    if (searchParams.get('tour') === '1' || hashParams.get('tour') === '1') {
      startDirectorTour(0);
      return;
    }
    const station = studioAnchor(rawHash);
    if (station) {
      openStudioAnchor(station);
      // A browser can move focus back to the body when it follows a native
      // fragment after DOMContentLoaded. Restore only the untouched station.
      if (document.readyState === 'loading') {
        const focused = document.activeElement;
        window.addEventListener('load', () => {
          if (location.hash !== '#' + rawHash || document.activeElement !== document.body ||
              !focused?.isConnected || focused === document.body || focused.closest('[hidden]')) return;
          focusAccessibleTarget(focused);
          focused.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
        }, { once: true });
      }
      return;
    }
    if (!rawHash || !/(?:^|&)(?:tab|sub|lesson|projector)=/i.test(rawHash)) return;
    const params = hashParams;
    const tabParam = (params.get('tab') || '').trim().toLowerCase();
    const subParam = (params.get('sub') || '').trim().toLowerCase();
    const lessonParam = (params.get('lesson') || '').trim();
    const projParam = (params.get('projector') || '').trim();

    if (projParam === '1' || projParam === 'true') setProjectorMode(true, { silent: true });
    else if (projParam === '0' || projParam === 'false') setProjectorMode(false, { silent: true });

    const tabLookup = {
      dashboard: 'tab-dashboard',
      hiset: 'tab-hiset',
      casas: 'tab-casas',
      uscis: 'tab-uscis',
      esol: 'tab-esol',
      diglit: 'tab-diglit',
      career: 'tab-career',
      hours: 'tab-hours',
    };
    if (tabParam === 'diagnostic') {
      showPracticeCheck();
    } else if (Object.hasOwn(tabLookup, tabParam)) {
      if ($('dashboard').hidden) home();
      setStudioTab(tabLookup[tabParam], { scrollTop: true, focusTab: true });
    }
    if (lessonParam && domainLessonById[lessonParam]) {
      const isCred = credentials.some(tr => Array.isArray(tr.domains) && tr.domains.some(d => d.id === lessonParam));
      openQuickLesson(lessonParam, isCred);
      return;
    }
    // Use the same targets as search so a station link also leaves any open
    // lesson, expands the right section and moves the keyboard to the activity.
    const activities = {
      'read-along': 'read-along-stories', pronunciation: 'pronunciation-lab',
      numeracy: 'survival-numeracy', vocab: 'vocab-flashcards',
      resume: 'career-resume', budget: 'maine-budget', listening: 'casas-listening',
      charts: 'hiset-charts', essays: 'hiset-model-essays', jobs: 'job-tasks',
    };
    if (Object.hasOwn(activities, subParam)) {
      QUICK_FIND_INDEX.find(item => item.id === activities[subParam])?.jump();
    } else if (subParam === 'cna' || subParam === 'cdl') {
      jumpToQuickFindSection('tab-career', 'v4-exam-tab-' + subParam, {
        scrollId: 'career-v4-exams-lab',
        afterTab: () => setCareerV4ExamTab(subParam),
      });
    }
  }

  // ==================== PHASE 14: GOAL FOCUS MODE, MILESTONE CERTIFICATE, UDL COMFORT & DIRECTOR TOUR ====================
  const GOAL_TAB_MAP = {
    english: ['tab-dashboard', 'tab-esol', 'tab-casas', 'tab-hours'],
    hiset: ['tab-dashboard', 'tab-hiset', 'tab-casas', 'tab-hours'],
    citizenship: ['tab-dashboard', 'tab-uscis', 'tab-hours'],
    jobs: ['tab-dashboard', 'tab-career', 'tab-diglit', 'tab-hours'],
  };

  function selectStudyGoal(goalId, opts = {}) {
    activeGoalId = GOAL_TAB_MAP[goalId] ? goalId : '';
    if ($('goal-launchers')) {
      for (const card of $('goal-launchers').querySelectorAll('.launcher-card[data-goal-id]')) {
        card.classList.toggle('is-selected-goal', card.dataset.goalId === activeGoalId);
      }
    }
    applyGoalFocusUi();
    if (!opts.silent && activeGoalId) {
      notify('Goal selected. Toggle "Focus on my goal" anytime to simplify tabs.');
    }
  }

  function applyGoalFocusUi() {
    const enabled = Boolean(focusGoalMode && activeGoalId && GOAL_TAB_MAP[activeGoalId]);
    if (document.body) document.body.classList.toggle('focus-goal-mode', enabled);
    if ($('goal-focus-toggle')) {
      $('goal-focus-toggle').setAttribute('aria-pressed', String(enabled));
      $('goal-focus-toggle').textContent = enabled
        ? t('showAllToolsBtn', 'Show all tools')
        : t('comfortFocusMode', t('focusGoalBtn', 'Focus mode'));
    }
    const allowed = enabled ? new Set(GOAL_TAB_MAP[activeGoalId]) : null;
    if ($('studio-tabs')) {
      for (const btn of $('studio-tabs').querySelectorAll('button[data-studio-tab]')) {
        btn.classList.toggle('is-focus-hidden', Boolean(allowed && !allowed.has(btn.dataset.studioTab)));
      }
    }
    $('studio-area-count').textContent = String(allowed ? allowed.size : STUDIO_TABS.length);
    if (allowed && !allowed.has(activeStudioTab)) setStudioTab('tab-dashboard');
    revealStudioTab();
  }

  function renderTodaysGoalAndMilestones() {
    const d = collectWaitlistSlipData();
    const qTried = d.totalTried;
    const totalCorrect = d.trackSummaries.reduce((s, tr) => s + tr.correct, 0);
    renderDailyGoal();

    const milestones = [
      { id: 'story', label: 'Complete 1 Read-Along Portland Story (' + d.storiesCompleted + '/1)', earned: d.storiesCompleted >= 1 },
      { id: 'lesson', label: 'Complete 1 Domain Quick Lesson (' + d.lessonsCompleted + '/1)', earned: d.lessonsCompleted >= 1 },
      { id: 'quiz80', label: 'Answer 5+ practice questions at ≥ 80% accuracy (' + qTried + ' tried)', earned: qTried >= 5 && (totalCorrect / qTried) >= 0.8 },
      { id: 'time10', label: 'Complete 10+ active or logged study minutes (' + d.totalMinutes + ' min)', earned: d.totalMinutes >= 10 },
    ];
    const earnedList = milestones.filter(m => m.earned);
    if ($('milestone-cert-list')) {
      $('milestone-cert-list').replaceChildren();
      for (const m of milestones) {
        const li = el('li', (m.earned ? '✓ ' : '○ ') + m.label, 'milestone-cert-item' + (m.earned ? ' is-earned' : ''));
        li.dataset.milestoneId = m.id;
        $('milestone-cert-list').append(li);
      }
    }
    if ($('milestone-cert-status')) {
      $('milestone-cert-status').textContent = earnedList.length
        ? (earnedList.length + ' of ' + milestones.length + ' milestones earned! Print your Milestone Certificate below.')
        : 'Complete any milestone below to unlock your Milestone Certificate (or preview a sample anytime).';
    }
    if ($('milestone-cert-print-btn')) {
      $('milestone-cert-print-btn').textContent = earnedList.length
        ? t('milestoneCertPrintBtn', 'Print Milestone Certificate')
        : t('milestoneCertPreviewBtn', 'Preview Sample Certificate');
    }
    return { d, milestones, earnedList };
  }

  function printCareerResumeDraft(draft, mode) {
    const sheet = $('printed');
    if (!sheet || !draft) return;
    const wrap = el('div', undefined, 'resume-print-sheet');
    wrap.append(
      el('h1', draft.displayName),
      el('p', draft.contactLine),
    );
    if (mode === 'cover') {
      wrap.append(
        el('h2', 'Cover Letter · ' + draft.displayRole),
        el('p', 'Dear ' + draft.displayEmployer + ','),
        el('p', draft.coverOpening),
        el('p', draft.coverBody),
      );
      if (draft.bullets.length) {
        const ul = el('ul');
        for (const b of draft.bullets.slice(0, 3)) ul.append(el('li', b));
        wrap.append(ul);
      }
      wrap.append(
        el('p', draft.coverClosing),
        el('p', 'Sincerely,'),
        el('p', draft.displayName),
      );
    } else {
      wrap.append(
        el('h2', 'Professional Summary · ' + draft.displayRole),
        el('p', draft.summary),
        el('h2', 'Core Skills'),
        el('p', draft.skills.join(' · ')),
        el('h2', 'Relevant Experience & Accomplishments'),
      );
      const ul = el('ul');
      for (const b of draft.bullets) ul.append(el('li', b));
      wrap.append(ul);
    }
    sheet.replaceChildren(wrap);
  }

  function printUscisOfficeholdersCard() {
    const sheet = $('printed');
    if (!sheet) return;
    const wrap = el('div', undefined, 'resume-print-sheet');
    wrap.append(
      el('h1', t('uscisOfficeholdersTitle', 'Maine & Federal Current Officeholders Prep Card')),
      el('p', 'Portland Adult Education · Check USCIS test updates and government sites. Use your own state and district. Date checked ______________'),
    );
    const rows = [
      ['Governor of Maine', 'maine.gov'],
      ['Maine U.S. Senator #1', 'usa.gov / senate.gov'],
      ['Maine U.S. Senator #2', 'usa.gov / senate.gov'],
      ['Maine U.S. Representative (District 1 — Portland)', 'usa.gov / house.gov'],
      ['President of the United States', 'usa.gov'],
      ['President’s political party (2008)', 'whitehouse.gov'],
      ['Current number of Supreme Court justices (2008)', 'supremecourt.gov'],
      ['Vice President of the United States', 'usa.gov'],
      ['Speaker of the U.S. House of Representatives', 'usa.gov / house.gov'],
      ['Chief Justice of the United States', 'usa.gov / supremecourt.gov'],
    ];
    const table = el('table');
    table.setAttribute('lang', 'en');
    table.setAttribute('dir', 'ltr');
    const hdr = table.createTHead().insertRow();
    for (const h of ['Office or topic', 'Check at', 'Current answer (write on paper)']) {
      const th = el('th', h);
      th.scope = 'col';
      hdr.append(th);
    }
    const tb = table.createTBody();
    for (const [office, src] of rows) {
      const tr = tb.insertRow();
      const th = el('th', office);
      th.scope = 'row';
      tr.append(th, el('td', src), el('td', '______________________________'));
    }
    wrap.append(table);
    sheet.replaceChildren(wrap);
  }

  function printMilestoneCertificate() {
    const sheet = $('printed');
    if (!sheet) return;
    const { d, earnedList } = renderTodaysGoalAndMilestones();
    const wrap = el('div', undefined, 'milestone-cert-print');
    wrap.append(
      el('p', 'ALLOFLOW · PORTLAND ADULT EDUCATION LEARNING LAB', 'small'),
      el('h1', t('milestoneCertTitle', 'Milestone Certificate')),
      el('p', earnedList.length ? 'Independent Self-Study Milestone Recognition' : 'Sample Milestone Certificate Preview'),
      el('p', 'Awarded to (write on paper only): ________________________________________', 'cert-write-line'),
      el('p', 'Date: ' + d.date + ' · Total practice: ' + d.totalMinutes + ' min · Quick Lessons: ' + d.lessonsCompleted + ' · Read-Along Stories: ' + d.storiesCompleted),
    );
    const ul = el('ul');
    const items = earnedList.length ? earnedList : [{ label: 'Sample preview — complete 1 story, 1 Quick Lesson, 5+ questions at 80%+, or 10+ minutes to earn your certificate.' }];
    for (const m of items) ul.append(el('li', m.label));
    wrap.append(
      ul,
      el('p', t('waitlistSlipDisclaimer', 'Independent self-study practice summary only. Does not replace official placement, attendance, or exam scores.'), 'small'),
    );
    sheet.replaceChildren(wrap);
  }

  function setColorTheme(theme, opts = {}) {
    const valid = ['light', 'warm', 'night', 'contrast'];
    activeColorTheme = valid.includes(theme) ? theme : 'light';
    const doc = document.documentElement;
    if (activeColorTheme === 'light') {
      delete doc.dataset.theme;
      delete doc.dataset.udlHc;
    } else {
      doc.dataset.theme = activeColorTheme;
      if (activeColorTheme === 'contrast') doc.dataset.udlHc = '1';
      else delete doc.dataset.udlHc;
    }
    for (const key of valid) {
      const btn = $('pae-theme-' + key);
      if (btn) btn.setAttribute('aria-pressed', String(key === activeColorTheme));
    }
    if ($('pae-contrast')) $('pae-contrast').setAttribute('aria-pressed', String(activeColorTheme === 'contrast'));
    syncGuidedReturnLinks();
    if (!opts.silent) notify('Color theme: ' + activeColorTheme);
  }

  function setReadingRuler(on, opts = {}) {
    readingRulerOn = Boolean(on);
    if ($('pae-reading-ruler')) $('pae-reading-ruler').hidden = !readingRulerOn;
    if ($('pae-ruler-toggle')) $('pae-ruler-toggle').setAttribute('aria-pressed', String(readingRulerOn));
    if (!opts.silent) notify(readingRulerOn ? 'Reading ruler on.' : 'Reading ruler off.');
  }

  function setDyslexiaSpacing(on, opts = {}) {
    dyslexiaSpacingOn = Boolean(on);
    if (document.body) document.body.classList.toggle('dyslexia-spacing', dyslexiaSpacingOn);
    if ($('pae-dyslexia-toggle')) $('pae-dyslexia-toggle').setAttribute('aria-pressed', String(dyslexiaSpacingOn));
    if (!opts.silent) notify(dyslexiaSpacingOn ? 'Dyslexia-friendly spacing on.' : 'Dyslexia-friendly spacing off.');
  }

  function setLargeText(on, opts = {}) {
    largeTextOn = Boolean(on);
    if (document.body) document.body.classList.toggle('large-text', largeTextOn);
    if ($('pae-large-text-toggle')) $('pae-large-text-toggle').setAttribute('aria-pressed', String(largeTextOn));
    syncGuidedReturnLinks();
    if (!opts.silent) notify(largeTextOn ? 'Large text (1.2×) on.' : 'Large text off.');
  }

  const DIRECTOR_TOUR_STOPS = [
    {
      title: 'Read a local story',
      desc: 'Play a sentence. Select a word to see its meaning.',
      run: () => { home(); setStudioTab('tab-esol', { scrollTop: false }); return $('read-along-lab'); },
    },
    {
      title: 'Compare two sounds',
      desc: 'Listen to both words. Try the ear check to hear the difference.',
      run: () => { home(); setStudioTab('tab-esol', { scrollTop: false }); return $('pronunciation-lab'); },
    },
    {
      title: 'Balance an equation',
      desc: 'Choose an equation. Subtract, then divide on both sides.',
      run: () => { openQuickLesson('hiset-math', false); return $('ql-visual-math-mount') || $('quick-lesson-view'); },
    },
    {
      title: 'Use the exam tools',
      desc: 'Try the calculator or scratchpad. Sample answers stay off the scorecard.',
      run: () => {
        practice({ domain: 'hiset-math' });
        const mount = $('lesson-toolkit-mount');
        // Keep existing notes and calculator state out of the demonstration.
        if (!learnerToolkitDrawer && lessonToolkit && mount?.firstElementChild) {
          learnerToolkitDrawer = mount.firstElementChild;
          v4Addons.mountExamToolkit(mount, hisetWorkforceTools?.hisetFormulaSheet);
        }
        const det = mount?.querySelector('details');
        if (det) det.open = true;
        return det ? $('lesson-toolkit-mount') : $('lesson');
      },
    },
    {
      title: 'Study offline',
      desc: typeof getSwApi()?.register === 'function'
        ? 'Check the download size. Save a track on Wi-Fi and verify it before leaving.'
        : 'Keep the kit folders together for audio. The arrow takes you to the save button.',
      run: () => {
        home();
        setStudioTab('tab-dashboard', { scrollTop: false });
        if ($('more-tools-offline')) $('more-tools-offline').open = true;
        return $('pae-offline-home-panel');
      },
    },
    {
      title: 'Review a practice slip',
      desc: 'These are totals for this visit. Learners choose whether to share them.',
      run: () => { home(); setStudioTab('tab-hours', { scrollTop: false }); return $('waitlist-slip-card'); },
    },
  ];

  function clearTourHighlight() {
    for (const elNode of document.querySelectorAll('.is-tour-highlight')) {
      elNode.classList.remove('is-tour-highlight');
    }
  }

  // The banner wraps differently at each stop and text size. Reserve its actual
  // height for the example and for keyboard focus moving into the page.
  function placeTourExample(moveFocus = false) {
    const target = document.querySelector('.is-tour-highlight');
    if (!directorTourActive || !target) return;
    revealAncestorDetails(target);
    const bar = $('pae-director-tour');
    const gap = Math.ceil(bar.getBoundingClientRect().height) + 12;
    document.documentElement.style.scrollPaddingTop = gap + 'px';
    target.scrollIntoView?.({ behavior: 'auto', block: 'start' });
    if (moveFocus) focusAccessibleTarget(target.querySelector('h1, h2, h3, summary') || target);
  }

  function renderDirectorTourStep() {
    const bar = $('pae-director-tour');
    if (!bar) return;
    clearTourHighlight();
    if (!directorTourActive) {
      bar.hidden = true;
      return;
    }
    const total = DIRECTOR_TOUR_STOPS.length;
    directorTourStep = Math.max(0, Math.min(total - 1, directorTourStep));
    const stop = DIRECTOR_TOUR_STOPS[directorTourStep];
    bar.hidden = false;
    if ($('tour-step-badge')) $('tour-step-badge').textContent = 'Step ' + (directorTourStep + 1) + ' of ' + total;
    if ($('director-tour-title')) $('director-tour-title').textContent = stop.title;
    if ($('director-tour-desc')) $('director-tour-desc').textContent = stop.desc;
    if ($('tour-prev')) $('tour-prev').disabled = directorTourStep === 0;
    $('tour-next').textContent = directorTourStep === total - 1 ? 'Finish' : 'Next';
    $('tour-exit').hidden = directorTourStep === total - 1;
    const targetEl = stop.run();
    if (targetEl) {
      targetEl.classList.add('is-tour-highlight');
      $('tour-example').setAttribute('aria-controls', targetEl.id);
    }
    $('tour-example').disabled = !targetEl;
    bar.scrollTop = 0;
    placeTourExample();
    focusAccessibleTarget($('director-tour-title'));
    announcePolite('Step ' + (directorTourStep + 1) + ' of ' + total + ': ' + stop.title);
  }

  function startDirectorTour(stepIdx = 0, triggerEl = null) {
    const active = triggerEl || document.activeElement;
    if (active && active !== document.body && active !== document.documentElement && !active.closest?.('#pae-director-tour')) {
      lastTourTrigger = active;
    }
    if (!directorTourActive) tourFocusGoal = focusGoalMode ? activeGoalId : '';
    directorTourActive = true;
    directorTourStep = stepIdx;
    renderDirectorTourStep();
  }

  function stopDirectorTour() {
    if (!directorTourActive) return;
    directorTourActive = false;
    clearTourHighlight();
    if ($('pae-director-tour')) $('pae-director-tour').hidden = true;
    document.documentElement.style.removeProperty('scroll-padding-top');
    if (tourFocusGoal && activeGoalId === tourFocusGoal) {
      focusGoalMode = true;
      applyGoalFocusUi();
    }
    tourFocusGoal = '';
    if (learnerToolkitDrawer) {
      const mount = $('lesson-toolkit-mount');
      mount.replaceChildren(learnerToolkitDrawer);
      learnerToolkitDrawer = null;
      v4Addons.localizeDom?.(mount, t);
    }
    readAlongCtrl?.refreshAfterTour?.();
    pronLabCtrl?.refreshAfterTour?.();
    const trigger = lastTourTrigger;
    lastTourTrigger = null;
    home();
    setStudioTab('tab-dashboard', { scrollTop: true });
    let restoreTarget = null;
    if (trigger && document.contains(trigger)) {
      const closedDetails = trigger.closest?.('details:not([open])');
      restoreTarget = closedDetails ? (closedDetails.querySelector(':scope > summary') || $('title')) : trigger;
    }
    focusAccessibleTarget(restoreTarget || $('title'));
    announcePolite('Director tour ended.');
  }

  function renderPersonalStudyPlan() {
    const listEl = $('study-plan-steps');
    if (!listEl || !pack) return;
    const rows = stats(pack, marks);
    const nextRow = recommend(rows);
    const dueList = dueItemsForTrack(pack);
    const uncompletedLessonRow = rows.find(r => domainLessonById[r.id] && !lessonsDone[r.id]) ||
      (domainLessonById[nextRow.id] ? nextRow : rows.find(r => domainLessonById[r.id]));
    const hasEarCheck = exerciseCount('ears') > 0;
    const hasLanguagePractice = exerciseCount('sentences') || exerciseCount('grammar');

    const steps = [];

    // Let a saved B stand on its own, even if this copy has no earlier A.
    if (!diagResults.formA && !diagResults.formB) {
      steps.push({
        id: 'step-diag',
        title: t('dashDiagnosticHeading') + ' · A',
        detail: 'Choose what to study next. You can pause and return.',
        done: false,
        btnLabel: t('dashDiagnosticStartBtn') + ' →',
        action: () => {
          showPracticeCheck();
          startDiagnosticForm('formA');
        },
      });
    } else {
      const latestDiag = diagResults.formB || diagResults.formA;
      const strands = diagnosticTvm?.diagnostic?.strands || [];
      const weakest = strands
        .map(st => ({ st, rec: latestDiag.strands?.[st.id] }))
        .filter(entry => entry.rec)
        .sort((a, b) => a.rec.correct - b.rec.correct)[0];
      const suggestion = checkActivity(weakest?.st?.id);
      steps.push({
        id: 'step-diag',
        title: diagResults.formA && diagResults.formB
          ? 'Practice checks complete (Form A ' + diagResults.formA.rawScore + '/15 → Form B ' + diagResults.formB.rawScore + '/15)'
          : (diagResults.formB ? 'Practice B' : 'Practice A') + ' complete (' + latestDiag.rawScore + '/15)',
        detail: suggestion ? suggestion.label : 'Review your results.',
        done: true,
        btnLabel: 'Open →',
        action: () => suggestion ? suggestion.jump() : showPracticeCheck(),
      });
    }

    // Step 2: Leitner Spaced Review Due Items (or Quick Warm-Up)
    if (dueList.length > 0) {
      steps.push({
        id: 'step-spaced',
        title: 'Review ' + dueList.length + ' due spaced-review items in ' + pack.title,
        detail: 'Clear missed or low-confidence items before adding new ones.',
        done: false,
        btnLabel: 'Review →',
        action: () => practice({ due: true }),
      });
    } else {
      const totalAnswered = Object.keys(marks).length + Object.keys(credMarks).length;
      steps.push({
        id: 'step-spaced',
        title: totalAnswered >= 5
          ? 'Spaced review caught up (' + totalAnswered + ' items tried)'
          : 'Try 5 warm-up questions in ' + pack.title,
        detail: 'Missed questions automatically queue here for spaced review.',
        done: totalAnswered >= 5,
        btnLabel: 'Practice →',
        action: () => practice({ domain: nextRow.id }),
      });
    }

    // Step 3: 2-Minute Domain Quick Lesson
    if (uncompletedLessonRow && domainLessonById[uncompletedLessonRow.id]) {
      const isLessonDone = Boolean(lessonsDone[uncompletedLessonRow.id]);
      steps.push({
        id: 'step-lesson',
        title: (isLessonDone ? 'Quick Lesson complete: ' : 'Read 2-min Quick Lesson: ') + uncompletedLessonRow.label,
        detail: 'Rule summary, studio audio, worked example, and 1 guided check.',
        done: isLessonDone,
        btnLabel: t('quickLessonBtn', 'Quick Lesson'),
        action: () => openQuickLesson(uncompletedLessonRow.id, false),
      });
    }

    // Step 4: Targeted 5-Question Domain Practice
    steps.push({
      id: 'step-practice',
      title: 'Practice 5 questions: ' + nextRow.label,
      detail: nextRow.total ? (nextRow.percent + '% so far (' + nextRow.correct + ' of ' + nextRow.total + ')') : 'Start a focused 5-question practice round.',
      done: nextRow.total >= 5 && nextRow.flag !== 'practice',
      btnLabel: t('practiceBtn', 'Practice'),
      action: () => practice({ domain: nextRow.id }),
    });

    // Step 5: ESOL Pronunciation / Sentence Builder / Digital Skills
    if (!hasEarCheck) {
      steps.push({
        id: 'step-esol-skill',
        title: 'Try ESOL Pronunciation & Voice Lab (20 minimal pairs)',
        detail: 'Hear studio pairs, test your ear, and optionally record & compare.',
        done: false,
        btnLabel: 'Open →',
        action: () => {
          setStudioTab('tab-esol', { scrollTop: false });
          $('pronunciation-lab')?.scrollIntoView?.({ behavior: 'auto', block: 'start' });
          $('pron-lab-title')?.focus?.({ preventScroll: true });
        },
      });
    } else if (!hasLanguagePractice) {
      steps.push({
        id: 'step-esol-skill',
        title: 'Practice Sentence Builder & Workplace Grammar',
        detail: 'Tap word tiles to build real sentences and check workplace grammar.',
        done: false,
        btnLabel: 'Open →',
        action: () => {
          setStudioTab('tab-esol', { scrollTop: false });
          $('esol-sentence-grammar-lab')?.scrollIntoView?.({ behavior: 'auto', block: 'start' });
          $('sent-gram-lab-title')?.focus?.({ preventScroll: true });
        },
      });
    } else if (!Object.keys(diglitDone).length) {
      steps.push({
        id: 'step-esol-skill',
        title: 'Complete a Northstar Digital Skills module',
        detail: 'Practice real email, portal, and typing skills offline.',
        done: false,
        btnLabel: 'Open →',
        action: () => setStudioTab('tab-diglit', { scrollTop: true }),
      });
    } else {
      steps.push({
        id: 'step-esol-skill',
        title: 'ESOL Pronunciation, Grammar & Digital Skills active',
        detail: 'Keep building daily fluency across speaking, writing, and tech.',
        done: true,
        btnLabel: 'Open →',
        action: () => setStudioTab('tab-esol', { scrollTop: true }),
      });
    }

    const doneCount = steps.filter(s => s.done).length;
    if ($('study-plan-count')) $('study-plan-count').textContent = doneCount + ' of ' + steps.length + ' steps';
    if ($('study-plan-progress')) {
      $('study-plan-progress').max = steps.length || 5;
      $('study-plan-progress').value = doneCount;
    }
    listEl.replaceChildren();
    steps.forEach((st, idx) => {
      const li = el('li', undefined, 'study-plan-step' + (st.done ? ' is-done' : ''));
      li.dataset.planStep = st.id;
      const badge = el('span', st.done ? '✓' : String(idx + 1), 'study-plan-num');
      badge.setAttribute('aria-hidden', 'true');
      const copy = el('div', undefined, 'study-plan-copy');
      copy.append(el('strong', st.title), el('span', st.detail, 'small'));
      const btn = button(st.btnLabel, st.action);
      btn.className = st.done ? 'secondary study-plan-btn' : 'primary study-plan-btn';
      li.append(badge, copy, btn);
      listEl.append(li);
    });
  }

  // ==================== FULL 4-PART USCIS NATURALIZATION SUITE ====================
  function setUscisTab(tabName) {
    ensureTabMounted('tab-uscis');
    const names = ['civics', 'reading', 'writing', 'n400'];
    for (const name of names) {
      const btn = $('uscis-tab-' + name);
      const panel = $('uscis-panel-' + name);
      const active = name === tabName;
      if (btn) {
        btn.setAttribute('aria-selected', String(active));
      }
      if (panel) panel.hidden = !active;
    }
  }

  function renderUscisProgress() {
    if (!uscisPrep) return;
    if ($('reading-done-count')) {
      $('reading-done-count').textContent = Object.keys(readingDone).length + ' of ' + uscisPrep.readingSentences.length + ' practiced';
    }
    if ($('writing-done-count')) {
      $('writing-done-count').textContent = Object.keys(writingDone).length + ' of ' + uscisPrep.writingSentences.length + ' matched';
    }
  }

  function civicRecording(id, answer = false) {
    // A USCIS reference number is independent of a local recording ID.
    if (Number.isInteger(id) && civicRecords.has(id)) {
      return './pae_bridge_audio/uscis-civics-' + (answer ? 'ans-' : '') + String(id).padStart(3, '0') + '.mp3';
    }
    if (typeof id === 'string' && /^[a-zA-Z0-9]+$/.test(id)) {
      const slug = id.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
      return './pae_bridge_audio/uscis-civics-sup-' + (answer ? 'ans-' : '') + slug + '.mp3';
    }
    return '';
  }
  function chooseCivicsVersion(version, special) {
    stopPlayback();
    civicsVersion = ['2008', '2025'].includes(version) ? version : 'general';
    civicsSpecial = civicsVersion !== 'general' && Boolean(special);
    const refs = civicsEditions[civicsVersion];
    civicsPool = refs ? refs.filter(r => !civicsSpecial || r.is6520)
      .map(r => ({ ...civicRecords.get(r.id), ...r })) : civics;
    for (const [selector, check] of civicsSelectors) {
      $(selector).value = civicsVersion;
      $(check).checked = civicsSpecial;
      $(check).disabled = civicsVersion === 'general';
    }
    civicsSearchQuery = '';
    $('civics-search').value = '';
    civicsDeckFilter = 'all';
    if (mountedStudioTabs.has('tab-uscis')) {
      renderCivicsDeckFilters();
      renderCivicsDeck();
    }
    uscisOfficerCtrl?.setMode(civicsVersion, civicsSpecial, civicsPool);
  }

  function renderCivicsDeckFilters() {
    if (!$('civics-topic-filters')) return;
    const topics = Array.from(new Set(civicsPool.map(c => c.topic)));
    $('civics-topic-filters').replaceChildren();
    const opts = [
      ['all', 'All (' + civicsPool.length + ')'],
      ...topics.map(tp => [tp, tp]),
    ];
    for (const [key, label] of opts) {
      const btn = button(label, () => {
        civicsDeckFilter = key;
        renderCivicsDeck();
      });
      btn.dataset.civicsFilter = key;
      btn.setAttribute('aria-pressed', String(civicsDeckFilter === key));
      $('civics-topic-filters').append(btn);
    }
  }

  let visibleCivics = [];
  function printCivicsGroup() {
    const page = el('div', undefined, 'civics-handout');
    page.lang = 'en';
    page.dir = 'ltr';
    page.append(el('h1', 'Civics practice · ' + (civicsVersion === 'general' ? 'General' : civicsVersion) + (civicsSpecial ? ' · 65/20' : '')),
      el('p', 'Original practice cards. Cover the examples and answer out loud. Check current officeholders with a tutor before your interview.'));
    for (const item of visibleCivics) {
      const row = el('div');
      row.append(el('strong', '#' + (item.number || item.id) + ' · ' + item.q), el('p', item.a));
      page.append(row);
    }
    $('printed').replaceChildren(page);
  }
  function renderCivicsDeck(page = 0) {
    if (!$('civics-deck-grid')) return;
    for (const btn of $('civics-topic-filters').children) {
      btn.setAttribute('aria-pressed', String(btn.dataset.civicsFilter === civicsDeckFilter));
    }
    const rawQuery = String(civicsSearchQuery || '').trim();
    const normQuery = rawQuery.normalize('NFKC').toLowerCase();
    const numMatch = /^#?(\d{1,3})$/.exec(normQuery);
    const items = civicsPool.filter(c => {
      if (civicsDeckFilter !== 'all' && c.topic !== civicsDeckFilter) return false;
      if (!normQuery) return true;
      if (numMatch) return String((c.number || c.id)) === String(Number(numMatch[1]));
      const hay = (String(c.q || '') + ' ' + String(c.a || '') + ' ' + String(c.topic || '') + ' #' + (c.number || c.id)).normalize('NFKC').toLowerCase();
      return hay.includes(normQuery);
    });
    $('civics-deck-count').textContent = rawQuery
      ? ('Showing ' + items.length + ' of ' + civicsPool.length + ' civics prompt' + (items.length === 1 ? '' : 's') + '.')
      : ('Showing ' + items.length + ' civics prompt' + (items.length === 1 ? '' : 's') + '.');
    if ($('civics-search-clear')) $('civics-search-clear').hidden = !rawQuery;
    if ($('civics-search-status')) {
      const statusMsg = rawQuery
        ? (items.length + ' of ' + civicsPool.length + ' civics questions match “' + rawQuery + '”.')
        : '';
      $('civics-search-status').textContent = statusMsg;
      if (statusMsg) announcePolite(statusMsg);
    }
    $('civics-deck-grid').replaceChildren();
    const size = 10;
    const start = page * size;
    visibleCivics = items.slice(start, start + size);
    const showPage = index => {
      stopPlayback();
      renderCivicsDeck(index);
      $('civics-deck-count').scrollIntoView?.({ block: 'start' });
      focusAccessibleTarget($('civics-deck-count'));
    };
    for (const id of ['civics-deck-nav', 'civics-deck-more']) {
      const nav = $(id);
      nav.replaceChildren();
      if (items.length > size) {
        const prev = button(t('studioPrev'), () => showPage(page - 1));
        const next = button(t('studioNext'), () => showPage(page + 1));
        prev.dataset.i18n = 'studioPrev';
        next.dataset.i18n = 'studioNext';
        prev.disabled = page === 0;
        next.disabled = start + size >= items.length;
        const span = el('bdi', (start + 1) + '–' + (start + visibleCivics.length) + ' / ' + items.length);
        nav.append(prev, span, next);
      }
      if (items.length && id === 'civics-deck-nav') {
        const print = button(t('studioPrint'), () => { printMode = 'civics'; printCivicsGroup(); window.print(); });
        print.id = 'civics-print-page';
        print.dataset.i18n = 'studioPrint';
        nav.append(print);
      }
      nav.hidden = !nav.childElementCount;
    }
    if (!items.length) {
      $('civics-deck-grid').append(el('p', 'No civics questions match your search. Try another word or clear the filter.', 'small'));
      return;
    }
    for (const item of visibleCivics) {
      const tile = el('div', undefined, 'mod-tile');
      const meta = el('div', undefined, 'mod-meta');
      const number = item.number || item.id;
      const edition = item.number ? civicsVersion : 'General';
      meta.append(el('span', edition + ' #' + number + ' · ' + item.topic),
        el('span', [item.is6520 ? '65/20' : '', Number.isInteger(item.id) ? '' : 'Device voice'].filter(Boolean).join(' · ')));
      const qEl = el('h3', item.q);
      const det = el('details');
      const ansAudioUrl = civicRecording(item.id, true);
      const ansActs = el('div', undefined, 'civics-ans-actions');
      const ansBtn = button('Hear answer', () => playGuidedAudioUrl(ansAudioUrl, item.a, 'en', 1, 'uscis-audio-stop', 'uscis-audio-note'), 'Hear example answer for civics question ' + number);
      ansBtn.dataset.audioUrl = ansAudioUrl;
      const ansSlowBtn = button('Slow answer (0.75×)', () => playGuidedAudioUrl(ansAudioUrl, item.a, 'en', 0.75, 'uscis-audio-stop', 'uscis-audio-note'), 'Hear example answer for civics question ' + number + ' slowly');
      ansSlowBtn.dataset.audioUrl = ansAudioUrl;
      ansActs.append(ansBtn, ansSlowBtn);
      det.append(el('summary', 'Show example answer'), el('p', item.a), ansActs);
      const acts = el('div', undefined, 'actions');
      const civicsAudioUrl = civicRecording(item.id);
      const qBtn = button('Listen (1.0×)', () => playGuidedAudioUrl(civicsAudioUrl, item.q, 'en', 1, 'uscis-audio-stop', 'uscis-audio-note'), 'Hear civics question ' + number);
      qBtn.dataset.audioUrl = civicsAudioUrl;
      const qSlowBtn = button('Slow (0.75×)', () => playGuidedAudioUrl(civicsAudioUrl, item.q, 'en', 0.75, 'uscis-audio-stop', 'uscis-audio-note'), 'Hear civics question ' + number + ' slowly');
      qSlowBtn.dataset.audioUrl = civicsAudioUrl;
      acts.append(qBtn, qSlowBtn);
      if (!civicsAudioUrl && !localVoice()) {
        acts.hidden = true;
        ansActs.hidden = true;
      }
      const top = el('div');
      top.append(meta, qEl, det);
      tile.append(top, acts);
      $('civics-deck-grid').append(tile);
    }
  }

  function appendHighlightedSentence(container, sentence, focusWords) {
    container.replaceChildren();
    const sorted = (focusWords || []).filter(Boolean).slice().sort((a, b) => b.length - a.length);
    if (!sorted.length) {
      container.textContent = sentence;
      return;
    }
    const escaped = sorted.map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    const re = new RegExp('(' + escaped.join('|') + ')', 'gi');
    let lastIdx = 0;
    let match;
    while ((match = re.exec(sentence)) !== null) {
      if (match.index > lastIdx) {
        container.append(document.createTextNode(sentence.slice(lastIdx, match.index)));
      }
      container.append(el('mark', match[0]));
      lastIdx = match.index + match[0].length;
    }
    if (lastIdx < sentence.length) {
      container.append(document.createTextNode(sentence.slice(lastIdx)));
    }
  }

  function renderReadingCard() {
    if (!uscisPrep || !$('reading-sentence')) return;
    const list = uscisPrep.readingSentences;
    const card = list[readingIdx];
    $('reading-pos').textContent = 'Sentence ' + (readingIdx + 1) + ' of ' + list.length;
    appendHighlightedSentence($('reading-sentence'), card.sentence, card.focusWords);
    $('reading-focus').textContent = card.focusWords.join(', ');
    $('reading-tip').textContent = card.tip;
    $('reading-mark-done').textContent = readingDone[card.id] ? 'Practiced ✓' : 'Mark practiced';
    renderUscisProgress();
  }

  function renderWritingCard() {
    if (!uscisPrep || !$('writing-pos')) return;
    const list = uscisPrep.writingSentences;
    const item = list[writingIdx];
    $('writing-pos').textContent = 'Dictation ' + (writingIdx + 1) + ' of ' + list.length;
    $('writing-focus').textContent = item.focusWords.join(', ');
    $('writing-tip').textContent = item.spellingTip;
    $('writing-target-reveal').textContent = item.sentence;
    $('dictation-input').value = '';
    $('dictation-diff').hidden = true;
    $('dictation-diff').replaceChildren();
    $('writing-reveal-details').open = false;
    renderUscisProgress();
  }

  function stripOuterPunct(token) {
    return token.replace(/^[.,!?;:'"()]+|[.,!?;:'"()]+$/g, '');
  }

  function diffDictation(expectedStr, actualStr) {
    const expTokens = expectedStr.trim().split(/\s+/).filter(Boolean);
    const gotTokens = actualStr.trim().split(/\s+/).filter(Boolean);
    const norm = s => stripOuterPunct(s).toLowerCase();
    const m = expTokens.length;
    const n = gotTokens.length;
    const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
    for (let i = m - 1; i >= 0; --i) {
      for (let j = n - 1; j >= 0; --j) {
        dp[i][j] = norm(expTokens[i]) === norm(gotTokens[j])
          ? 1 + dp[i + 1][j + 1]
          : Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }
    const tokens = [];
    let i = 0, j = 0;
    let exactWords = 0, caseIssues = 0, punctIssues = 0, spellingOrMissing = 0;
    while (i < m && j < n) {
      if (norm(expTokens[i]) === norm(gotTokens[j])) {
        const exp = expTokens[i];
        const got = gotTokens[j];
        if (exp === got) {
          tokens.push({ status: 'ok', text: got });
          exactWords += 1;
        } else if (exp.toLowerCase() === got.toLowerCase()) {
          tokens.push({ status: 'case', text: got + ' → ' + exp + ' (capitalization)' });
          caseIssues += 1;
        } else if (stripOuterPunct(exp) === stripOuterPunct(got)) {
          tokens.push({ status: 'punct', text: got + ' → ' + exp + ' (punctuation)' });
          punctIssues += 1;
        } else {
          tokens.push({ status: 'case', text: got + ' → ' + exp + ' (case & punctuation)' });
          caseIssues += 1;
          punctIssues += 1;
        }
        i += 1;
        j += 1;
      } else if (dp[i + 1][j] >= dp[i][j + 1]) {
        tokens.push({ status: 'miss', text: 'Missing: ' + expTokens[i] });
        spellingOrMissing += 1;
        i += 1;
      } else {
        tokens.push({ status: 'wrong', text: 'Check spelling/extra: ' + gotTokens[j] });
        spellingOrMissing += 1;
        j += 1;
      }
    }
    while (i < m) {
      tokens.push({ status: 'miss', text: 'Missing: ' + expTokens[i++] });
      spellingOrMissing += 1;
    }
    while (j < n) {
      tokens.push({ status: 'wrong', text: 'Check spelling/extra: ' + gotTokens[j++] });
      spellingOrMissing += 1;
    }
    const exact = expectedStr.trim() === actualStr.trim();
    return { exact, tokens, exactWords, totalExpected: m, caseIssues, punctIssues, spellingOrMissing };
  }

  function checkDictation() {
    if (!uscisPrep) return;
    const item = uscisPrep.writingSentences[writingIdx];
    const typed = $('dictation-input').value.trim();
    const box = $('dictation-diff');
    box.replaceChildren();
    box.hidden = false;
    if (!typed) {
      box.className = 'diff-box';
      box.append(el('p', 'Type the sentence you heard before checking.'));
      return;
    }
    const res = diffDictation(item.sentence, typed);
    box.className = 'diff-box' + (res.exact ? ' ok' : '');
    if (res.exact) {
      writingDone[item.id] = true;
      renderUscisProgress();
      updateSaveButtonLabels();
      box.append(el('strong', 'Exact match! Spelling, capitalization, and punctuation are all correct.'));
    } else {
      const notes = [];
      if (res.caseIssues) notes.push(res.caseIssues + ' capitalization');
      if (res.punctIssues) notes.push(res.punctIssues + ' punctuation');
      if (res.spellingOrMissing) notes.push(res.spellingOrMissing + ' spelling/missing word');
      box.append(el('strong', 'Word-by-word check · ' + res.exactWords + ' of ' + res.totalExpected + ' exact (' + notes.join(', ') + ' to fix)'));
    }
    const row = el('div', undefined, 'diff-tokens');
    for (const tk of res.tokens) row.append(el('span', tk.text, 'tok ' + tk.status));
    box.append(row, el('p', 'Target: ' + item.sentence, 'small'), el('p', 'Tip: ' + item.spellingTip, 'small'));
  }

  function renderN400Filters() {
    if (!uscisPrep || !$('n400-section-filters')) return;
    const secs = Array.from(new Set(uscisPrep.n400Practice.map(x => x.section)));
    $('n400-section-filters').replaceChildren();
    const opts = [['all', 'All (' + uscisPrep.n400Practice.length + ')'], ...secs.map(s => [s, s + ' (' + uscisPrep.n400Practice.filter(x => x.section === s).length + ')'])];
    for (const [key, label] of opts) {
      const btn = button(label, () => {
        n400Filter = key;
        renderN400List();
      });
      btn.dataset.n400Sec = key;
      btn.setAttribute('aria-pressed', String(n400Filter === key));
      $('n400-section-filters').append(btn);
    }
  }

  function renderN400List() {
    if (!uscisPrep || !$('n400-list')) return;
      for (const btn of $('n400-section-filters').children) {
        btn.setAttribute('aria-pressed', String(btn.dataset.n400Sec === n400Filter));
      }
      const list = uscisPrep.n400Practice.filter(x => n400Filter === 'all' || x.section === n400Filter);
      mountN400VoiceSim(list);
    $('n400-list').replaceChildren();
    for (const item of list) {
      const tile = el('div', undefined, 'mod-tile');
      const meta = el('div', undefined, 'mod-meta');
      meta.append(el('span', item.section), el('span', 'Key term: ' + item.keyTerm));
      const promptEl = el('h3', 'Officer: “' + item.officerPrompt + '”');
      const meaningEl = el('p', 'Plain meaning: ' + item.plainMeaning);
      const safeN400Id = String(item.id || '').replace(/[^a-z0-9_-]/gi, '');
      const n400AudioUrl = './pae_bridge_audio/uscis-' + safeN400Id + '.mp3';
      const n400AnsAudioUrl = './pae_bridge_audio/uscis-ans-' + safeN400Id + '.mp3';
      const det = el('details');
      const detActs = el('div', undefined, 'n400-ans-actions');
      const detReplyBtn = button('Hear sample reply', () => playGuidedAudioUrl(n400AnsAudioUrl, item.sampleSafeResponse, 'en', 1, 'uscis-audio-stop', 'uscis-audio-note'), 'Hear sample reply for ' + item.id);
      detReplyBtn.dataset.audioUrl = n400AnsAudioUrl;
      detActs.append(detReplyBtn);
      det.append(el('summary', 'Sample safe response (placeholder only)'), el('p', item.sampleSafeResponse), detActs);
      const acts = el('div', undefined, 'actions');
      const n400Btn = button('Listen (1.0×)', () => playGuidedAudioUrl(n400AudioUrl, item.officerPrompt, 'en', 1, 'uscis-audio-stop', 'uscis-audio-note'));
      n400Btn.dataset.audioUrl = n400AudioUrl;
      const n400SlowBtn = button('Slow (0.75×)', () => playGuidedAudioUrl(n400AudioUrl, item.officerPrompt, 'en', 0.75, 'uscis-audio-stop', 'uscis-audio-note'));
      n400SlowBtn.dataset.audioUrl = n400AudioUrl;
      const n400SampleBtn = button('Hear sample reply', () => playGuidedAudioUrl(n400AnsAudioUrl, item.sampleSafeResponse, 'en', 1, 'uscis-audio-stop', 'uscis-audio-note'));
      n400SampleBtn.dataset.audioUrl = n400AnsAudioUrl;
      acts.append(n400Btn, n400SlowBtn, n400SampleBtn);
      const top = el('div');
      top.append(meta, promptEl, meaningEl, det);
      tile.append(top, acts);
      $('n400-list').append(tile);
    }
  }

  // ==================== CASAS AUTHENTIC REAL-WORLD DOCUMENT LAB ====================
  function renderCasasProgress() {
    if (!casasDocs || !$('casas-docs-progress')) return;
    const totalQ = casasDocs.documents.reduce((s, d) => s + d.questions.length, 0);
    const answered = Object.keys(casasMarks).length;
    const correct = Object.values(casasMarks).filter(Boolean).length;
    $('casas-docs-progress').textContent = answered
      ? answered + ' of ' + totalQ + ' answered (' + correct + ' correct)'
      : '0 of ' + totalQ + ' questions answered';
  }

  function renderCasasFilters() {
    if (!casasDocs || !$('casas-efl-filters')) return;
    $('casas-docs-disclaimer').textContent = casasDocs.disclaimer || '';
    const efls = ['all', 'EFL 2', 'EFL 3', 'EFL 4', 'EFL 5', 'EFL 6'];
    $('casas-efl-filters').replaceChildren();
    for (const lvl of efls) {
      const count = lvl === 'all' ? casasDocs.documents.length : casasDocs.documents.filter(d => d.efl === lvl).length;
      const btn = button((lvl === 'all' ? 'All' : lvl) + ' (' + count + ')', () => {
        casasEflFilter = lvl;
        const vis = visibleCasasDocs();
        if (vis.length && !vis.some(d => d.id === activeCasasDoc?.id)) activeCasasDoc = vis[0];
        renderCasasList();
        renderCasasStage();
      });
      btn.dataset.efl = lvl;
      btn.setAttribute('aria-pressed', String(casasEflFilter === lvl));
      $('casas-efl-filters').append(btn);
    }
  }

  function visibleCasasDocs() {
    if (!casasDocs) return [];
    return casasDocs.documents.filter(d => casasEflFilter === 'all' || d.efl === casasEflFilter);
  }

  function renderCasasList() {
    if (!casasDocs || !$('casas-doc-list')) return;
    for (const btn of $('casas-efl-filters').children) {
      btn.setAttribute('aria-pressed', String(btn.dataset.efl === casasEflFilter));
    }
    const vis = visibleCasasDocs();
    $('casas-doc-list').replaceChildren();
    for (const doc of vis) {
      const btn = button('', () => {
        stopPlayback();
        activeCasasDoc = doc;
        renderCasasList();
        renderCasasStage();
      });
      btn.className = 'doc-pick-btn';
      btn.dataset.casasDoc = doc.id;
      btn.setAttribute('aria-pressed', String(activeCasasDoc && activeCasasDoc.id === doc.id));
      btn.append(
        el('strong', doc.title),
        el('small', doc.efl + ' · ' + doc.category + ' · ' + doc.docType),
      );
      $('casas-doc-list').append(btn);
    }
  }

  function renderCasasStage() {
    if (!activeCasasDoc || !$('casas-doc-card')) return;
    const doc = activeCasasDoc;
    const card = $('casas-doc-card');
    card.className = 'doc-card doc-type-' + doc.docType;
    card.replaceChildren();
    const head = el('div', undefined, 'doc-card-head');
    const headLeft = el('div');
    headLeft.append(el('h3', doc.header.org), el('p', doc.header.subtitle || doc.title));
    head.append(headLeft, el('span', 'Practice example · ' + doc.efl + ' · ' + doc.docType, 'doc-badge'));
    card.append(head);

    if (Array.isArray(doc.fields) && doc.fields.length) {
      const dl = el('dl', undefined, 'doc-fields');
      for (const [label, val] of doc.fields) {
        const cell = el('div', undefined, 'doc-field');
        cell.append(el('dt', label), el('dd', val));
        dl.append(cell);
      }
      card.append(dl);
    }
    if (Array.isArray(doc.columns) && Array.isArray(doc.rows) && doc.rows.length) {
      const wrap = el('div', undefined, 'doc-table-wrap');
      const table = el('table', undefined, 'doc-table');
      const theadRow = table.createTHead().insertRow();
      for (const col of doc.columns) {
        const th = el('th', col);
        th.scope = 'col';
        theadRow.append(th);
      }
      const tbody = table.createTBody();
      for (const r of doc.rows) {
        const tr = tbody.insertRow();
        for (const cell of r) tr.append(el('td', cell));
      }
      wrap.append(table);
      card.append(wrap);
    }
    if (Array.isArray(doc.footnotes) && doc.footnotes.length) {
      const ul = el('ul', undefined, 'doc-footnotes');
      for (const fn of doc.footnotes) ul.append(el('li', fn));
      card.append(ul);
    }

    $('casas-audio-transcript').textContent = doc.audioScript;
    $('casas-audio-transcript').hidden = true;
    $('casas-toggle-transcript').setAttribute('aria-expanded', 'false');
    $('casas-toggle-transcript').textContent = t('showTranscript', 'Show transcript');
    $('casas-audio-note').textContent = '';

    $('casas-doc-questions').replaceChildren();
    doc.questions.forEach((q, idx) => {
      const box = el('fieldset', undefined, 'quiz-item');
      box.dataset.casasQ = q.id;
      box.append(el('legend', 'Question ' + (idx + 1) + ' [' + q.skill + ']: ' + q.prompt));
      const casasQUrl = './pae_bridge_audio/casas-doc-q-' + String(q.id || '').replace(/[^a-z0-9_-]/gi, '') + '.mp3';
      const qAudioRow = el('div', undefined, 'q-audio-actions');
      const qListenBtn = button('Listen', () => playGuidedAudioUrl(casasQUrl, q.prompt, 'en', 1, 'casas-audio-stop', 'casas-audio-note'), 'Listen to question ' + (idx + 1));
      qListenBtn.className = 'casas-q-listen';
      qListenBtn.dataset.audioUrl = casasQUrl;
      qAudioRow.append(qListenBtn);
      box.append(qAudioRow);
      const fb = el('p', '', 'quiz-fb');
      fb.hidden = true;
      q.choices.forEach((choice, cIdx) => {
        const lab = el('label');
        const radio = el('input');
        radio.type = 'radio';
        radio.name = 'casas-' + q.id;
        radio.value = String(cIdx);
        radio.onchange = () => {
          const ok = cIdx === q.answer;
          casasMarks[q.id] = ok;
          notePracticeQuestion(q.id);
          fb.hidden = false;
          fb.className = 'quiz-fb' + (ok ? '' : ' wrong');
          appendChoiceRationaleFeedback(fb, ok, (ok ? 'Correct · ' : 'Review · ') + q.explanation, q.choiceRationales, cIdx);
          renderCasasProgress();
          updateSaveButtonLabels();
        };
        lab.append(radio, el('span', choice));
        box.append(lab);
      });
      box.append(fb);
      $('casas-doc-questions').append(box);
    });
  }

  // ==================== OFFLINE HISET WRITING & ESSAY WORKSHOP ====================
  function insertIntoDraft(snippet) {
    const ta = $('hiset-draft');
    if (!ta) return;
    const start = typeof ta.selectionStart === 'number' ? ta.selectionStart : ta.value.length;
    const end = typeof ta.selectionEnd === 'number' ? ta.selectionEnd : ta.value.length;
    const before = ta.value.slice(0, start);
    const after = ta.value.slice(end);
    const sep = before && !/\s$/.test(before) ? ' ' : '';
    ta.value = before + sep + snippet + (after && !/^\s/.test(after) ? ' ' : '') + after;
    hisetDraft = ta.value;
    updateHisetAnalysis();
    updateSaveButtonLabels();
    ta.focus();
  }

  function extractNgrams(text, size = 4) {
    const words = String(text || '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(Boolean);
    const grams = new Set();
    for (let i = 0; i <= words.length - size; ++i) {
      grams.add(words.slice(i, i + size).join(' '));
    }
    return grams;
  }

  function analyzeHisetDraft(draftText, promptObj) {
    const trimmed = String(draftText || '').trim();
    const words = trimmed ? trimmed.split(/\s+/).filter(Boolean) : [];
    const wordCount = words.length;
    const paragraphs = trimmed ? trimmed.split(/\n\s*\n+/).map(p => p.trim()).filter(Boolean) : [];
    const paragraphCount = paragraphs.length;
    const lower = trimmed.toLowerCase();
    const commonTransitions = [
      'however', 'although', 'furthermore', 'consequently', 'in summary', 'according to',
      'for example', 'nevertheless', 'despite', 'ultimately', 'admittedly', 'in contrast',
      'moreover', 'therefore', 'on the other hand', 'as passage', 'even though', 'in addition',
      'taken together', 'for these reasons', 'supporters of', 'critics of', 'opponents',
      'while', 'yet', 'finally', 'first', 'second',
    ];
    const bankStarters = Object.values(hisetWriting?.transitionBank || {}).flat().map(phrase =>
      phrase.replace(/\.\.\.$/, '').split(/\s+/).slice(0, 3).join(' ').toLowerCase()
    );
    const uniqueNeedles = Array.from(new Set([...commonTransitions, ...bankStarters])).filter(n => n.length >= 3);
    const matchedTransitions = uniqueNeedles.filter(needle => lower.includes(needle));

    let citesA = /\bpassage\s*a\b|\bfirst passage\b/i.test(trimmed);
    let citesB = /\bpassage\s*b\b|\bsecond passage\b|\bopposing passage\b/i.test(trimmed);
    if (promptObj && wordCount >= 4) {
      const draftGrams = extractNgrams(trimmed, 4);
      if (!citesA && promptObj.passageA) {
        const aText = promptObj.passageA.paragraphs.join(' ') + ' ' + (promptObj.passageA.authorRole || '');
        for (const g of extractNgrams(aText, 4)) {
          if (draftGrams.has(g)) { citesA = true; break; }
        }
      }
      if (!citesB && promptObj.passageB) {
        const bText = promptObj.passageB.paragraphs.join(' ') + ' ' + (promptObj.passageB.authorRole || '');
        for (const g of extractNgrams(bText, 4)) {
          if (draftGrams.has(g)) { citesB = true; break; }
        }
      }
    }
    return {
      wordCount,
      targetWords: promptObj?.targetWords || 300,
      paragraphCount,
      transitionCount: matchedTransitions.length,
      matchedTransitions: matchedTransitions.slice(0, 8),
      citesA,
      citesB,
    };
  }

  function updateHisetAnalysis() {
    if (!hisetWriting || !activeHisetPrompt || !$('hiset-auto-checks')) return;
    const m = analyzeHisetDraft(hisetDraft, activeHisetPrompt);
    $('hiset-metrics-badge').textContent = m.wordCount + ' / ' + m.targetWords + ' words · ' + m.paragraphCount + ' paragraph' + (m.paragraphCount === 1 ? '' : 's');
    const checkedCount = hisetWriting.rubricCriteria.filter(c => hisetRubric[c.id]).length;
    $('hiset-rubric-score').textContent = checkedCount + ' of ' + hisetWriting.rubricCriteria.length + ' rubric criteria checked';
    $('hiset-auto-checks').replaceChildren();
    const cards = [
      ['Word count target', m.wordCount + ' / ' + m.targetWords + ' words', m.wordCount >= m.targetWords],
      ['Paragraph structure', m.paragraphCount + ' paragraph' + (m.paragraphCount === 1 ? '' : 's') + ' (aim 4–5)', m.paragraphCount >= 4],
      ['Transitions detected', m.transitionCount + ' academic connector' + (m.transitionCount === 1 ? '' : 's'), m.transitionCount >= 3],
      ['Both passages cited', 'Passage A: ' + (m.citesA ? 'Yes' : 'Not yet') + ' · Passage B: ' + (m.citesB ? 'Yes' : 'Not yet'), m.citesA && m.citesB],
    ];
    for (const [label, value, pass] of cards) {
      const box = el('div', undefined, 'metric-card ' + (pass ? 'pass' : 'warn'));
      box.append(el('strong', label), el('span', value));
      $('hiset-auto-checks').append(box);
    }
  }

  function renderPassageCard(container, label, passage, promptId, side) {
    container.replaceChildren();
    container.append(
      el('p', label + ' · ' + passage.authorRole, 'overline'),
      el('h3', passage.stance),
    );
    const safePromptId = String(promptId || '').replace(/[^a-z0-9_-]/gi, '');
    const safeSide = side === 'b' ? 'b' : 'a';
    if (safePromptId) {
      const passageUrl = './pae_bridge_audio/hiset-passage-' + safePromptId + '-' + safeSide + '.mp3';
      const passageSpoken = [label + '.', passage.stance, ...(passage.paragraphs || [])].filter(Boolean).join(' ');
      const listenRow = el('div', undefined, 'actions');
      const listenBtn = button('Listen to ' + label, () => playGuidedAudioUrl(passageUrl, passageSpoken, 'en', 1, 'hiset-write-audio-stop', 'hiset-write-audio-note'), 'Listen to ' + label);
      listenBtn.id = 'hiset-passage-' + safeSide + '-listen';
      listenBtn.className = 'hiset-passage-listen';
      listenBtn.dataset.audioUrl = passageUrl;
      listenRow.append(listenBtn);
      container.append(listenRow);
    }
    for (const para of passage.paragraphs) container.append(el('p', para));
    if (Array.isArray(passage.keyQuotes) && passage.keyQuotes.length) {
      container.append(el('p', 'Click a key quote to insert into your draft:', 'small'));
      for (const quote of passage.keyQuotes) {
        const btn = button('“' + quote + '”', () => {
          insertIntoDraft('"' + quote + '" (' + label + ')');
          notify('Inserted quote from ' + label + ' into your draft.');
        });
        btn.className = 'quote-btn';
        container.append(btn);
      }
    }
  }

  function renderHisetPrompt() {
    if (!hisetWriting || !activeHisetPrompt || !$('hiset-prompt-question')) return;
    const p = activeHisetPrompt;
    $('hiset-topic-tag').textContent = p.topicTag + ' · ' + p.suggestedMinutes + ' min · ' + p.targetWords + '+ words target';
    $('hiset-prompt-question').textContent = p.promptQuestion;
    if ($('hiset-write-listen')) {
      const hwAudioUrl = './pae_bridge_audio/hiset-write-' + String(p.id || '').replace(/[^a-z0-9_-]/gi, '') + '.mp3';
      const hwSpoken = p.title + '. ' + p.promptQuestion;
      $('hiset-write-listen').dataset.audioUrl = hwAudioUrl;
      $('hiset-write-listen').onclick = () => playGuidedAudioUrl(hwAudioUrl, hwSpoken, 'en', 1, 'hiset-write-audio-stop', 'hiset-write-audio-note');
    }
    renderPassageCard($('hiset-passage-a'), 'Passage A', p.passageA, p.id, 'a');
    renderPassageCard($('hiset-passage-b'), 'Passage B', p.passageB, p.id, 'b');

    const stemLabels = [
      ['claim', '1. Claim / Thesis'],
      ['evidenceA', '2. Evidence'],
      ['counterclaim', '3. Counterclaim'],
      ['rebuttal', '4. Rebuttal'],
      ['conclusion', '5. Conclusion'],
    ];
    $('hiset-outline-stems').replaceChildren();
    for (const [key, label] of stemLabels) {
      const text = p.outlineStems[key];
      if (!text) continue;
      const row = el('div', undefined, 'outline-row');
      row.append(el('p', label + ': ' + text), button('Insert stem', () => insertIntoDraft(text + '\n\n')));
      $('hiset-outline-stems').append(row);
    }
    $('hiset-sample-theses').replaceChildren();
    for (const th of (p.sampleStrongThesis || [])) $('hiset-sample-theses').append(el('li', th));
    $('hiset-model-snippet').textContent = p.modelSnippet || '';
    updateHisetAnalysis();
  }

  function renderTransitionBank() {
    if (!hisetWriting || !$('hiset-trans-tabs')) return;
    const cats = [
      ['claim', 'Claim'],
      ['evidence', 'Evidence'],
      ['counterargument', 'Counterargument'],
      ['rebuttal', 'Rebuttal'],
      ['conclusion', 'Conclusion'],
    ];
    $('hiset-trans-tabs').replaceChildren();
    for (const [key, label] of cats) {
      const btn = button(label, () => {
        activeTransCat = key;
        renderTransitionBank();
      });
      btn.setAttribute('aria-pressed', String(activeTransCat === key));
      $('hiset-trans-tabs').append(btn);
    }
    $('hiset-trans-chips').replaceChildren();
    for (const phrase of (hisetWriting.transitionBank[activeTransCat] || [])) {
      const chip = button(phrase, () => insertIntoDraft(phrase));
      chip.className = 'chip-btn';
      $('hiset-trans-chips').append(chip);
    }
  }

  function initHisetWorkshop() {
    if (!hisetWriting || !$('hiset-prompt-select')) return;
    $('hiset-prompt-select').replaceChildren();
    for (const p of hisetWriting.prompts) {
      $('hiset-prompt-select').append(new Option(p.title + ' (' + p.topicTag + ')', p.id));
    }
    $('hiset-prompt-select').value = activeHisetPrompt.id;
    $('hiset-prompt-select').onchange = () => {
      stopPlayback();
      activeHisetPrompt = hisetWriting.prompts.find(p => p.id === $('hiset-prompt-select').value) || hisetWriting.prompts[0];
      renderHisetPrompt();
    };
    $('hiset-draft').value = hisetDraft;
    $('hiset-draft').oninput = () => {
      hisetDraft = $('hiset-draft').value;
      updateHisetAnalysis();
      updateSaveButtonLabels();
    };
    $('hiset-insert-outline').onclick = () => {
      if (!activeHisetPrompt) return;
      const o = activeHisetPrompt.outlineStems;
      const block = [o.claim, o.evidenceA, o.counterclaim, o.rebuttal, o.conclusion].filter(Boolean).join('\n\n');
      insertIntoDraft(block);
      notify('Inserted 5-part guided outline into your essay draft.');
    };
    $('hiset-clear-draft').onclick = () => {
      hisetDraft = '';
      $('hiset-draft').value = '';
      updateHisetAnalysis();
      updateSaveButtonLabels();
      notify('Cleared essay draft from memory.');
    };
    $('hiset-rubric-list').replaceChildren();
    for (const crit of hisetWriting.rubricCriteria) {
      const li = el('li');
      const lab = el('label');
      const cb = el('input');
      cb.type = 'checkbox';
      cb.id = 'rubric-' + crit.id;
      cb.checked = !!hisetRubric[crit.id];
      cb.onchange = () => {
        if (cb.checked) hisetRubric[crit.id] = true;
        else delete hisetRubric[crit.id];
        updateHisetAnalysis();
        updateSaveButtonLabels();
      };
      const textWrap = el('span');
      textWrap.append(el('strong', crit.label + ': '), document.createTextNode(crit.description + ' (' + crit.checkHint + ')'));
      lab.append(cb, textWrap);
      li.append(lab);
      $('hiset-rubric-list').append(li);
    }
    renderTransitionBank();
    renderHisetPrompt();
    updateHisetTimerDisplay();
  }

  function updateHisetTimerDisplay() {
    if (!$('hiset-timer-display')) return;
    const mm = String(Math.floor(hisetSecondsLeft / 60)).padStart(2, '0');
    const ss = String(hisetSecondsLeft % 60).padStart(2, '0');
    $('hiset-timer-display').textContent = mm + ':' + ss;
  }
  function stopHisetTimer() {
    if (hisetTimerId) {
      clearInterval(hisetTimerId);
      hisetTimerId = null;
    }
    if ($('hiset-timer-toggle')) $('hiset-timer-toggle').textContent = 'Start 45-min timer';
  }

  function downloadHisetEssayPrintable() {
    if (!activeHisetPrompt) return;
    const m = analyzeHisetDraft(hisetDraft, activeHisetPrompt);
    const code = sanitizeCode($('learner-code')?.value) || learnerCode || 'PAE-Learner';
    const rubricRows = hisetWriting.rubricCriteria.map(c =>
      '<tr><td>' + (hisetRubric[c.id] ? '[X]' : '[ ]') + '</td><td><strong>' + escHtml(c.label) + '</strong><br><span class="meta">' + escHtml(c.score6Indicator) + '</span></td></tr>'
    ).join('');
    const body = '<h1>HiSET Writing &amp; Essay Practice Draft</h1>' +
      '<p class="meta">Portland Adult Education · Learning Lab · Learner code: <strong>' + escHtml(code) + '</strong> · Date: ' + escHtml(todayIso()) + '</p>' +
      '<div class="box"><strong>Prompt: ' + escHtml(activeHisetPrompt.title) + '</strong><p>' + escHtml(activeHisetPrompt.promptQuestion) + '</p></div>' +
      '<h2>Essay Draft</h2>' +
      '<div class="box"><pre class="draft">' + escHtml(hisetDraft.trim() || '(No draft text entered yet.)') + '</pre></div>' +
      '<h2>Local Structure &amp; Evidence Check (Offline · Zero AI)</h2>' +
      '<table aria-label="Local structure and evidence check"><tbody>' +
      '<tr><th scope="row">Word count</th><td>' + m.wordCount + ' / ' + m.targetWords + ' target words</td></tr>' +
      '<tr><th scope="row">Paragraph count</th><td>' + m.paragraphCount + '</td></tr>' +
      '<tr><th scope="row">Academic transitions detected</th><td>' + m.transitionCount + (m.matchedTransitions.length ? ' (' + escHtml(m.matchedTransitions.join(', ')) + ')' : '') + '</td></tr>' +
      '<tr><th scope="row">Passage evidence referenced</th><td>Passage A: ' + (m.citesA ? 'Yes' : 'Not yet') + ' · Passage B: ' + (m.citesB ? 'Yes' : 'Not yet') + '</td></tr>' +
      '</tbody></table>' +
      '<h2>6-Point HiSET Rubric Self-Check (For HiSET Coach Review)</h2>' +
      '<table aria-label="6-point HiSET rubric self-check"><thead><tr><th scope="col">Self</th><th scope="col">Criterion &amp; Score-6 Indicator</th></tr></thead><tbody>' + rubricRows + '</tbody></table>' +
      '<p class="meta">Independent practice sheet generated offline with zero scripts or external tracking. Unaffiliated with HiSET / PSI.</p>';
    downloadZeroScriptHtml('PAE-HiSET-Essay-Draft-' + todayIso() + '.html', 'HiSET Essay Draft · ' + activeHisetPrompt.title, body);
  }

  // ==================== NMRC JOB INTERVIEW SIMULATOR ====================
  function visibleNmrcQuestions() {
    if (!nmrc) return [];
    return nmrc.questions.filter(q => nmrcSectorFilter === 'all' || q.sector === nmrcSectorFilter);
  }

  function renderNmrcFilters() {
    if (!nmrc || !$('nmrc-sector-filters')) return;
    $('nmrc-sector-filters').replaceChildren();
    const opts = [['all', 'All Sectors (' + nmrc.questions.length + ')'], ...nmrc.sectors.map(s => [s, s + ' (' + nmrc.questions.filter(q => q.sector === s).length + ')'])];
    for (const [key, label] of opts) {
      const btn = button(label, () => {
        nmrcSectorFilter = key;
        const vis = visibleNmrcQuestions();
        if (vis.length && !vis.some(q => q.id === activeNmrcQ?.id)) activeNmrcQ = vis[0];
        renderNmrcSelector();
        renderNmrcStage();
        mountNmrcVoiceSim();
      });
      btn.dataset.sector = key;
      btn.setAttribute('aria-pressed', String(nmrcSectorFilter === key));
      $('nmrc-sector-filters').append(btn);
    }
  }

  function renderNmrcSelector() {
    if (!nmrc || !$('nmrc-q-select')) return;
    for (const btn of $('nmrc-sector-filters').children) {
      btn.setAttribute('aria-pressed', String(btn.dataset.sector === nmrcSectorFilter));
    }
    const vis = visibleNmrcQuestions();
    $('nmrc-q-select').replaceChildren();
    vis.forEach((q, idx) => {
      $('nmrc-q-select').append(new Option((idx + 1) + '. ' + q.question, q.id));
    });
    if (activeNmrcQ) $('nmrc-q-select').value = activeNmrcQ.id;
    $('nmrc-count').textContent = vis.length + ' question' + (vis.length === 1 ? '' : 's') + ' shown · 4 Maine sectors';
  }

  function saveCurrentNmrcStar() {
    if (!activeNmrcQ) return;
    const entry = {
      s: $('nmrc-star-s').value.slice(0, 1000),
      t: $('nmrc-star-t').value.slice(0, 1000),
      a: $('nmrc-star-a').value.slice(0, 1000),
      r: $('nmrc-star-r').value.slice(0, 1000),
    };
    if (entry.s || entry.t || entry.a || entry.r) nmrcNotes[activeNmrcQ.id] = entry;
    else delete nmrcNotes[activeNmrcQ.id];
    updateSaveButtonLabels();
  }

  function renderNmrcStage() {
    if (!activeNmrcQ || !$('nmrc-q-text')) return;
    const q = activeNmrcQ;
    $('nmrc-sector-badge').textContent = q.sector;
    $('nmrc-q-text').textContent = q.question;
    $('nmrc-why').textContent = q.whyEmployersAsk;
    $('nmrc-maine-tip').textContent = q.maineContextTip;
    $('nmrc-hint-s').textContent = q.starGuide.situation;
    $('nmrc-hint-t').textContent = q.starGuide.task;
    $('nmrc-hint-a').textContent = q.starGuide.action;
    $('nmrc-hint-r').textContent = q.starGuide.result;
    const saved = nmrcNotes[q.id] || { s: '', t: '', a: '', r: '' };
    $('nmrc-star-s').value = saved.s;
    $('nmrc-star-t').value = saved.t;
    $('nmrc-star-a').value = saved.a;
    $('nmrc-star-r').value = saved.r;
    $('nmrc-sample-box').textContent = q.sampleAnswer;
    $('nmrc-sample-box').hidden = true;
    const nmrcQUrl = './pae_bridge_audio/nmrc-q-' + String(q.id || '').replace(/[^a-z0-9_-]/gi, '') + '.mp3';
    const nmrcAnsUrl = './pae_bridge_audio/nmrc-ans-' + String(q.id || '').replace(/[^a-z0-9_-]/gi, '') + '.mp3';
    if ($('nmrc-play-normal')) $('nmrc-play-normal').dataset.audioUrl = nmrcQUrl;
    if ($('nmrc-play-slow')) $('nmrc-play-slow').dataset.audioUrl = nmrcQUrl;
    if ($('nmrc-hear-ans')) $('nmrc-hear-ans').dataset.audioUrl = nmrcAnsUrl;
    if ($('nmrc-hear-ans-slow')) $('nmrc-hear-ans-slow').dataset.audioUrl = nmrcAnsUrl;
    if (nmrcMockCtrl && typeof nmrcMockCtrl.setQuestion === 'function') nmrcMockCtrl.setQuestion(q);
    $('nmrc-sample-toggle').textContent = 'Show sample strong answer';
    $('nmrc-sample-toggle').setAttribute('aria-expanded', 'false');
    $('nmrc-audio-note').textContent = '';
    $('nmrc-vocab').replaceChildren();
    for (const v of q.keyVocab) {
      $('nmrc-vocab').append(el('dt', v.term), el('dd', v.definition));
    }
  }

  function downloadNmrcPrepPrintable() {
    if (!activeNmrcQ) return;
    saveCurrentNmrcStar();
    const code = sanitizeCode($('learner-code')?.value) || learnerCode || 'PAE-Learner';
    const includedIds = new Set([activeNmrcQ.id, ...Object.keys(nmrcNotes)]);
    const items = nmrc.questions.filter(q => includedIds.has(q.id));
    const blocks = items.map(q => {
      const st = nmrcNotes[q.id] || {};
      const vocabHtml = q.keyVocab.map(v => '<li><strong>' + escHtml(v.term) + ':</strong> ' + escHtml(v.definition) + '</li>').join('');
      return '<div class="box">' +
        '<p class="meta">' + escHtml(q.sector) + '</p>' +
        '<h2>' + escHtml(q.question) + '</h2>' +
        '<p><strong>Why employers ask:</strong> ' + escHtml(q.whyEmployersAsk) + '</p>' +
        '<p><strong>Maine context tip:</strong> ' + escHtml(q.maineContextTip) + '</p>' +
        '<table aria-label="STAR interview notes"><tbody>' +
        '<tr><th scope="row">Situation</th><td>' + escHtml(st.s || '(Write your notes: ' + q.starGuide.situation + ')') + '</td></tr>' +
        '<tr><th scope="row">Task</th><td>' + escHtml(st.t || '(Write your notes: ' + q.starGuide.task + ')') + '</td></tr>' +
        '<tr><th scope="row">Action</th><td>' + escHtml(st.a || '(Write your notes: ' + q.starGuide.action + ')') + '</td></tr>' +
        '<tr><th scope="row">Result</th><td>' + escHtml(st.r || '(Write your notes: ' + q.starGuide.result + ')') + '</td></tr>' +
        '</tbody></table>' +
        '<p><strong>Key Workplace Vocabulary:</strong></p><ul>' + vocabHtml + '</ul>' +
        '</div>';
    }).join('');
    const body = '<h1>NMRC Job Interview Prep Sheet</h1>' +
      '<p class="meta">Portland Adult Education · New Mainers Resource Center · Learner code: <strong>' + escHtml(code) + '</strong> · Date: ' + escHtml(todayIso()) + '</p>' +
      blocks +
      '<p class="meta">Offline interview preparation sheet generated with zero scripts and zero personal data stored.</p>';
    downloadZeroScriptHtml('PAE-NMRC-Interview-Prep-' + todayIso() + '.html', 'NMRC Interview Prep Sheet', body);
  }

  // ==================== VOLUNTEER TUTOR 15-MIN QUICK-LAUNCH ====================
  function renderTutorGuides() {
    if (!hisetWriting || !$('tutor-guides-grid')) return;
    $('tutor-guides-grid').replaceChildren();
    for (const guide of hisetWriting.tutorQuickLaunches) {
      const tile = el('div', undefined, 'mod-tile');
      const meta = el('div', undefined, 'mod-meta');
      meta.append(el('span', 'Volunteer Tutor Plan'), el('span', guide.minutes + ' min'));
      const ol = el('ol', undefined, 'tutor-steps');
      for (const step of guide.steps) ol.append(el('li', step));
      const tip = el('p', 'Tutor tip: ' + guide.encouragementTip, 'small');
      const jump = el('a', 'Jump to lab →', 'btn-link');
      jump.href = guide.targetSection;
      const top = el('div');
      top.append(meta, el('h3', guide.title), ol, tip);
      tile.append(top, jump);
      $('tutor-guides-grid').append(tile);
    }
  }

  function downloadLearningRecord() {
    const mins = totalStudyMinutes();
    const code = sanitizeCode($('learner-code')?.value) || learnerCode || 'PAE-Learner';
    const counted = studyLog.filter(r => r.source !== 'prior');
    const practiced = new Set(counted.map(r => r.track));
    const done = new Set(guidedCtrl?.getState()?.completedLessonIds || []);
    for (const path of guidedPaths.paths) {
      for (const lesson of path.lessons) if (done.has(lesson.id)) practiced.add(lesson.title);
    }
    for (const mod of esol.modules) if (esolDone[mod.id]) practiced.add(mod.title);
    for (const mod of diglit.modules) if (diglitDone[mod.id]) practiced.add(mod.title);
    for (const scene of esolRoleplays.roleplays) if (rpDone[scene.id]) practiced.add(scene.title);
    if (Object.keys(casasMarks).length) practiced.add('CASAS everyday documents');
    if (spoken) practiced.add('USCIS oral civics interview');
    if (hisetDraft.trim()) practiced.add('HiSET writing');
    if (Object.keys(nmrcNotes).length) practiced.add('Job interviews');
    const lessons = done.size + Object.keys(esolDone).length + Object.keys(diglitDone).length + Object.keys(rpDone).length;
    const tracksList = Array.from(practiced).map(x => '<li>' + escHtml(x) + '</li>').join('');
    const current = guidedCtrl?.getState();
    const path = guidedPaths.paths.find(p => p.id === current?.activePathId);
    const assigned = activeAssignedPlaylist?.units.find(unit => !assignedUnitDone[unit.unitId]);
    const next = assigned?.title ||
      (done.size && path?.lessons.find(l => !done.has(l.id))?.title) ||
      (Object.keys(esolDone).length && esol.modules.find(m => !esolDone[m.id])?.title) ||
      (Object.keys(diglitDone).length && diglit.modules.find(m => !diglitDone[m.id])?.title) ||
      pack.title + ' · ' + recommend(stats(pack, marks)).label;
    const body = '<div class="cert">' +
      '<p class="meta">AlloFlow · ' + escHtml(todayIso()) + '</p>' +
      '<h1>' + escHtml(t('studyHoursHeading')) + '</h1>' +
      '<p class="code">' + escHtml(code) + '</p>' +
      '<p><span class="badge">' + escHtml(milestoneStatusFor(mins)) + '</span></p>' +
      '<p><strong>' + escHtml(t('practiceTime')) + ' · <bdi>' + Math.floor(mins / 60) + ' h ' + mins % 60 + ' min</bdi></strong></p>' +
      '<p>' + escHtml(t('practiceDays')) + ' · ' + new Set(counted.map(r => r.date)).size + ' &nbsp; ' + escHtml(t('practiceLessons')) + ' · ' + lessons + '</p>' +
      (tracksList ? '<div class="box cert-list"><strong>' + escHtml(t('practiceSkills')) + '</strong><ul lang="en" dir="ltr">' + tracksList + '</ul></div>' : '') +
      '<p>' + escHtml(t('suggestedNextStep')) + ' · <bdi lang="en">' + escHtml(next) + '</bdi></p>' +
      '<p class="meta">' + escHtml(t('practiceOnly')) + '</p></div>';
    downloadZeroScriptHtml('AlloFlow-My-Learning-Record-' + todayIso() + '.html', t('studyHoursHeading'), body, '', uiLang);
  }

  // ==================== ESOL / WAITLIST / DIGITAL LITERACY / HOURS ====================
  function renderWaitlist() {
    if (!esol) return;
    $('waitlist-quiz').replaceChildren();
    esol.placementFinder.forEach((q, idx) => {
      const box = el('fieldset', undefined, 'quiz-item');
      box.append(el('legend', (idx + 1) + '. ' + q.prompt));
      q.choices.forEach((choice, cIdx) => {
        const lab = el('label');
        const radio = el('input');
        radio.type = 'radio';
        radio.name = 'wl-' + q.id;
        radio.value = String(cIdx);
        lab.append(radio, el('span', choice));
        box.append(lab);
      });
      $('waitlist-quiz').append(box);
    });
    $('waitlist-checklist').replaceChildren();
    esol.waitlistChecklist.forEach((step, i) => {
      const li = el('li');
      const lab = el('label');
      const cb = el('input');
      cb.type = 'checkbox';
      cb.id = 'wl-check-' + i;
      lab.append(cb, el('span', step));
      li.append(lab);
      $('waitlist-checklist').append(li);
    });
  }

  function renderEsolGrid() {
    if (!esol) return;
    const total = esol.modules.length;
    const doneCount = esol.modules.filter(m => esolDone[m.id]).length;
    $('esol-progress').textContent = doneCount + ' of ' + total + ' lessons completed';
    const visible = esol.modules.filter(m => {
      if (esolFilter === 'all') return true;
      if (esolFilter.startsWith('esol-')) return m.group === 'esol' && m.level === Number(esolFilter.slice(5));
      return m.group === 'workforce' && m.trackId === esolFilter;
    });
    $('esol-grid').replaceChildren();
    for (const mod of visible) {
      const tile = el('div', undefined, 'mod-tile' + (esolDone[mod.id] ? ' done' : ''));
      tile.dataset.esolMod = mod.id;
      const meta = el('div', undefined, 'mod-meta');
      meta.append(el('span', mod.trackLabel), el('span', esolDone[mod.id] ? 'Completed' : 'Ready'));
      const top = el('div');
      top.append(meta, el('h3', mod.title), el('p', mod.goal));
      const openBtn = button(esolDone[mod.id] ? 'Practice again' : 'Start listening & shadowing', () => openEsolModule(mod));
      tile.append(top, openBtn);
      $('esol-grid').append(tile);
    }
  }

  function openEsolModule(mod) {
    captureOverlayTrigger();
    releaseAudio();
    activeEsolMod = mod;
    $('esol-track-badge').textContent = mod.trackLabel;
    $('esol-mod-overline').textContent = mod.group === 'esol' ? 'ESOL Level ' + mod.level + ' · Self-Paced' : 'Workforce English Track';
    $('esol-mod-title').textContent = mod.title;
    $('esol-mod-goal').textContent = mod.goal;
    $('esol-listening-tip').textContent = mod.id === 'wf-office-01'
      ? 'Your turn during each pause. Use an invented name and phone number. You can open the transcript at any time.'
      : 'Practice example. Times, places and announcements are for this lesson. You can open the transcript at any time.';
    $('esol-vocab').replaceChildren();
    for (const [term, def] of mod.vocab) {
      $('esol-vocab').append(el('dt', term), el('dd', def));
    }
    $('esol-transcript').textContent = mod.passage;
    $('esol-transcript').hidden = true;
    $('esol-toggle-script').textContent = t('showTranscript', 'Show transcript');
    $('esol-toggle-script').setAttribute('aria-expanded', 'false');
    $('esol-questions').replaceChildren();
    const safeEsolModId = String(mod.id || '').replace(/[^a-z0-9_-]/gi, '');
    mod.questions.forEach((q, idx) => {
      const box = el('fieldset', undefined, 'quiz-item');
      box.append(el('legend', 'Check ' + (idx + 1) + ': ' + q.prompt));
      const esolQUrl = './pae_bridge_audio/esol-q-' + safeEsolModId + '-' + (idx + 1) + '.mp3';
      const qAudioRow = el('div', undefined, 'q-audio-actions');
      const qListenBtn = button('Listen', () => playGuidedAudioUrl(esolQUrl, q.prompt, 'en', 1, 'esol-stop', 'esol-voice-note'), 'Listen to check ' + (idx + 1));
      qListenBtn.className = 'esol-q-listen';
      qListenBtn.dataset.audioUrl = esolQUrl;
      qAudioRow.append(qListenBtn);
      box.append(qAudioRow);
      const fb = el('p', '', 'quiz-fb');
      fb.hidden = true;
      q.choices.forEach((choice, cIdx) => {
        const lab = el('label');
        const radio = el('input');
        radio.type = 'radio';
        radio.name = 'esol-q-' + idx;
        radio.value = String(cIdx);
        radio.onchange = () => {
          const ok = cIdx === q.answerIndex;
          fb.hidden = false;
          fb.className = 'quiz-fb' + (ok ? '' : ' wrong');
          appendChoiceRationaleFeedback(fb, ok, (ok ? 'Correct · ' : 'Try again · ') + q.explanation, q.choiceRationales, cIdx);
        };
        lab.append(radio, el('span', choice));
        box.append(lab);
      });
      box.append(fb);
      $('esol-questions').append(box);
    });
    $('esol-shadow-list').replaceChildren();
    mod.shadowing.forEach((phrase, idx) => {
      const row = el('div', undefined, 'shadow-row');
      const lab = el('label');
      const cb = el('input');
      cb.type = 'checkbox';
      cb.id = 'shadow-' + idx;
      lab.append(cb, el('span', '“' + phrase + '”'));
      const shadowUrl = './pae_bridge_audio/esol-shadow-' + mod.id + '-' + (idx + 1) + '.mp3';
      const hearBtn = button('Hear phrase', () => playGuidedAudioUrl(shadowUrl, phrase, 'en', Number($('esol-pace').value), 'esol-stop', 'esol-voice-note'), 'Hear shadowing phrase ' + (idx + 1));
      row.append(lab, hearBtn);
      $('esol-shadow-list').append(row);
    });
    refreshVoice();
    view('esol-view', 'esol-mod-title');
  }

  function diglitModuleScore(mod) {
    const sc = diglitScores[mod.id];
    if (sc && sc.total) return sc;
    return { answers: Object.create(null), correct: 0, total: mod.tasks.length, pct: 0 };
  }

  function isDigLitCertEligible(mod) {
    const sc = diglitScores[mod.id];
    return !!(diglitDone[mod.id] || (sc && sc.total > 0 && sc.pct >= 80));
  }

  function downloadNorthstarPracticeCertificate(mod) {
    if (!mod) return;
    const code = sanitizeCode($('learner-code')?.value) || learnerCode || 'PAE-Learner';
    const sc = diglitModuleScore(mod);
    const scoreLine = diglitScores[mod.id] && (sc.correct || Object.keys(sc.answers).length)
      ? sc.correct + ' / ' + sc.total + ' practice tasks correct (' + sc.pct + '%)'
      : 'Marked complete by learner. No quiz result recorded.';
    const checksHtml = mod.checklist.map(step => '<li>' + escHtml(step) + '</li>').join('');
    const body = '<div class="cert">' +
      '<p class="meta">PORTLAND ADULT EDUCATION · ALLOFLOW LEARNING LAB</p>' +
      '<h1>Northstar Digital Literacy Practice Certificate</h1>' +
      '<p>Independent practice</p>' +
      '<p class="code">' + escHtml(mod.certificateTitle || mod.title) + '</p>' +
      '<p><span class="badge">' + escHtml(mod.northstarStandard || mod.northstarArea) + '</span></p>' +
      '<p class="cert-info">Learner Code: <strong>' + escHtml(code) + '</strong> · Date: <strong>' + escHtml(todayIso()) + '</strong></p>' +
      '<p>Practice result · <strong>' + escHtml(scoreLine) + '</strong></p>' +
      '<div class="box cert-list"><strong>Skills to practice</strong><ul>' + checksHtml + '</ul></div>' +
      '<p class="meta">This personal practice record does not grant Northstar certification.</p>' +
      '<p class="meta">' + escHtml(t('practiceOnly')) + '</p>' +
      '</div>';
    downloadZeroScriptHtml('PAE-Northstar-Practice-Cert-' + mod.id + '-' + todayIso() + '.html', 'Northstar Practice Certificate · ' + mod.title, body);
  }

  function renderDigLitAreaFilters() {
    if (!diglit || !$('diglit-area-filters')) return;
    const areas = Array.from(new Set(diglit.modules.map(m => m.northstarArea)));
    $('diglit-area-filters').replaceChildren();
    const opts = [['all', 'All (' + diglit.modules.length + ')'], ...areas.map(a => [a, a + ' (' + diglit.modules.filter(m => m.northstarArea === a).length + ')'])];
    for (const [key, label] of opts) {
      const btn = button(label, () => {
        diglitAreaFilter = key;
        renderDigLitGrid();
      });
      btn.dataset.diglitArea = key;
      btn.setAttribute('aria-pressed', String(diglitAreaFilter === key));
      $('diglit-area-filters').append(btn);
    }
  }

  function renderDigLitGrid() {
    if (!diglit) return;
    const total = diglit.modules.length;
    const doneCount = diglit.modules.filter(m => diglitDone[m.id]).length;
    $('diglit-progress').textContent = doneCount + ' of ' + total + ' modules completed';
    $('typing-link').href = diglit.typingPracticeLink;
    if ($('diglit-area-filters')) {
      for (const btn of $('diglit-area-filters').children) {
        btn.setAttribute('aria-pressed', String(btn.dataset.diglitArea === diglitAreaFilter));
      }
    }
    const visible = diglit.modules.filter(m => diglitAreaFilter === 'all' || m.northstarArea === diglitAreaFilter);
    $('diglit-grid').replaceChildren();
    for (const mod of visible) {
      const eligible = isDigLitCertEligible(mod);
      const sc = diglitScores[mod.id];
      const tile = el('div', undefined, 'mod-tile' + (diglitDone[mod.id] ? ' done' : ''));
      tile.dataset.diglitMod = mod.id;
      const meta = el('div', undefined, 'mod-meta');
      const result = sc && (sc.correct || Object.keys(sc.answers).length) ? sc.correct + '/' + sc.total + ' tasks correct' : '';
      const statusText = diglitDone[mod.id]
        ? (result ? 'Completed · ' + result : 'Completed')
        : (result || mod.tasks.length + ' tasks');
      meta.append(el('span', mod.northstarArea), el('span', statusText));
      const badges = el('div', undefined, 'ns-badges');
      if (mod.northstarStandard) badges.append(el('span', mod.northstarStandard, 'ns-pill'));
      if (mod.level) badges.append(el('span', mod.level, 'ns-pill'));
      const top = el('div');
      top.append(meta, el('h3', mod.title), badges, el('p', mod.summary));
      const acts = el('div', undefined, 'actions');
      acts.style.marginTop = '.45rem';
      const openBtn = button(diglitDone[mod.id] ? 'Review module' : 'Start module', () => openDigLitModule(mod));
      acts.append(openBtn);
      if (eligible) {
        const certBtn = button(t('northstarCertBtn', 'Print Northstar Practice Certificate'), () => downloadNorthstarPracticeCertificate(mod));
        certBtn.dataset.northstarCert = mod.id;
        acts.append(certBtn);
      }
      tile.append(top, acts);
      $('diglit-grid').append(tile);
    }
  }

  function openDigLitModule(mod) {
    captureOverlayTrigger();
    releaseAudio();
    activeDigLitMod = mod;
    $('diglit-area-badge').textContent = mod.northstarStandard || mod.northstarArea;
    $('diglit-mod-title').textContent = mod.title;
    $('diglit-mod-summary').textContent = mod.summary;
    if ($('diglit-audio-note')) $('diglit-audio-note').textContent = '';
    if ($('diglit-listen')) {
      const diglitAudioUrl = './pae_bridge_audio/diglit-mod-' + String(mod.id || '').replace(/[^a-z0-9_-]/gi, '') + '.mp3';
      const diglitSpoken = [mod.title, mod.summary].filter(Boolean).join('. ');
      $('diglit-listen').dataset.audioUrl = diglitAudioUrl;
      $('diglit-listen').onclick = () => playGuidedAudioUrl(diglitAudioUrl, diglitSpoken, 'en', 1, 'diglit-audio-stop', 'diglit-audio-note');
    }
    $('diglit-checklist').replaceChildren();
    mod.checklist.forEach((step, idx) => {
      const li = el('li');
      const lab = el('label');
      const cb = el('input');
      cb.type = 'checkbox';
      cb.id = 'dl-step-' + idx;
      lab.append(cb, el('span', step));
      li.append(lab);
      $('diglit-checklist').append(li);
    });
    if (!diglitScores[mod.id]) {
      diglitScores[mod.id] = { answers: Object.create(null), correct: 0, total: mod.tasks.length, pct: 0 };
    }
    const updateCertBtn = () => {
      if ($('diglit-cert-btn')) $('diglit-cert-btn').hidden = !isDigLitCertEligible(mod);
    };
    $('diglit-tasks').replaceChildren();
    const safeDigLitModId = String(mod.id || '').replace(/[^a-z0-9_-]/gi, '');
    mod.tasks.forEach((taskItem, idx) => {
      const box = el('fieldset', undefined, 'quiz-item');
      box.append(el('legend', 'Task ' + (idx + 1) + ': ' + taskItem.prompt));
      const taskAudioUrl = './pae_bridge_audio/diglit-task-' + safeDigLitModId + '-' + (idx + 1) + '.mp3';
      const taskAudioRow = el('div', undefined, 'q-audio-actions');
      const taskListenBtn = button('Listen', () => playGuidedAudioUrl(taskAudioUrl, taskItem.prompt, 'en', 1, 'diglit-audio-stop', 'diglit-audio-note'), 'Listen to task ' + (idx + 1));
      taskListenBtn.className = 'diglit-task-listen';
      taskListenBtn.dataset.audioUrl = taskAudioUrl;
      taskAudioRow.append(taskListenBtn);
      box.append(taskAudioRow);
      const fb = el('p', '', 'quiz-fb');
      fb.hidden = true;
      taskItem.choices.forEach((choice, cIdx) => {
        const lab = el('label');
        const radio = el('input');
        radio.type = 'radio';
        radio.name = 'dl-task-' + idx;
        radio.value = String(cIdx);
        radio.onchange = () => {
          const ok = cIdx === taskItem.answerIndex;
          const sc = diglitScores[mod.id];
          sc.answers[idx] = ok;
          notePracticeQuestion(mod.id + ':' + idx);
          sc.correct = Object.values(sc.answers).filter(Boolean).length;
          sc.total = mod.tasks.length;
          sc.pct = Math.round((100 * sc.correct) / sc.total);
          if (sc.pct >= 80) diglitDone[mod.id] = true;
          fb.hidden = false;
          fb.className = 'quiz-fb' + (ok ? '' : ' wrong');
          fb.textContent = (ok ? 'Correct · ' : 'Review · ') + taskItem.explanation;
          updateCertBtn();
          updateSaveButtonLabels();
        };
        lab.append(radio, el('span', choice));
        box.append(lab);
      });
      box.append(fb);
      $('diglit-tasks').append(box);
    });
    updateCertBtn();
    view('diglit-view', 'diglit-mod-title');
  }

  // Entries in older downloads may include lesson estimates. Keep them visible for confirmation.
  function totalStudyMinutes() {
    return studyLog.reduce((sum, entry) => sum + (entry.source === 'prior' ? 0 : entry.minutes), 0);
  }
  const milestones = [30, 60, 180, 600, 1200, 2400];
  function milestoneStatusFor(totalMins) {
    const hit = milestones.filter(m => totalMins >= m).pop();
    return !hit ? '→ 30 min' : '★ ' + (hit < 60 ? hit + ' min' : hit / 60 + ' h');
  }
  function logStudyMinutes(minutes, trackName, noteText, source = 'self') {
    const mins = Number(minutes);
    const max = source === 'timer' ? 600 : 300;
    if (!Number.isInteger(mins) || mins < 1 || mins > max) {
      notify('Enter 1 to ' + max + ' whole minutes of practice.');
      return false;
    }
    learnerCode = sanitizeCode($('learner-code').value) || learnerCode || 'PAE-Learner';
    $('learner-code').value = learnerCode;
    const prevMins = totalStudyMinutes();
    studyLog.push({
      date: todayIso(),
      code: learnerCode,
      track: String(trackName || $('log-track').value || 'Learning Lab').slice(0, 40),
      note: String(noteText !== undefined ? noteText : $('log-note').value).trim().slice(0, 80),
      minutes: mins,
      source,
    });
    const nextMins = totalStudyMinutes();
    renderHoursTracker();
    updateSaveButtonLabels();
    if (milestones.some(m => m > prevMins && m <= nextMins)) {
      notify('Milestone reached! ' + milestoneStatusFor(nextMins));
    } else {
      notify('Logged ' + mins + ' minutes under ' + (trackName || $('log-track').value) + '.');
    }
    return true;
  }
  function renderHoursTracker() {
    const mins = totalStudyMinutes();
    const hrs = (mins / 60).toFixed(2);
    $('hours-total').textContent = uiLang === 'en' ? hrs + ' hrs logged (' + mins + ' min)' : hrs + ' h (' + mins + ' min)';
    renderWaitlistSummarySlip();
    if ($('learner-code').value !== learnerCode && document.activeElement !== $('learner-code')) {
      $('learner-code').value = learnerCode;
    }
    const meter = $('milestone-meter');
    const next = milestones.find(m => m > mins);
    meter.max = next || milestones[milestones.length - 1];
    meter.value = Math.min(mins, meter.max);
    meter.setAttribute('aria-label', t('milestoneGoal'));
    const reached = mins >= milestones[0];
    $('milestone-box').classList.toggle('celebrate', reached);
    $('milestone-label').textContent = t('milestoneGoal');
    $('milestone-badge').textContent = milestoneStatusFor(mins);
    $('milestone-badge').className = 'flag ' + (reached ? 'ready' : '');
    $('milestone-msg').textContent = next ? (next - mins) + ' min → ' + (next < 60 ? next + ' min' : next / 60 + ' h') : t('practiceOnly');
    const tbody = $('hours-tbody');
    tbody.replaceChildren();
    if (!studyLog.length) {
      const tr = tbody.insertRow();
      const td = el('td', 'Start the timer or enter the minutes you practiced.', 'small');
      td.colSpan = 6;
      tr.append(td);
      return;
    }
    studyLog.forEach((entry, idx) => {
      const tr = tbody.insertRow();
      tr.append(
        el('td', entry.date),
        el('td', entry.code || 'PAE-Learner'),
        el('td', entry.track),
        el('td', entry.note || '—'),
        el('td', entry.minutes + (entry.source === 'prior' ? ' · Earlier estimate, excluded' : entry.source === 'timer' ? ' · Timer' : ' · Self-reported')),
      );
      const act = el('td');
      if (entry.source === 'prior') {
        act.append(button('I practiced ' + entry.minutes + ' min', () => {
          entry.source = 'self';
          renderHoursTracker();
          updateSaveButtonLabels();
          notify('Included these minutes as self-reported practice.');
        }));
      }
      act.append(button('Remove', () => {
        studyLog.splice(idx, 1);
        updateSaveButtonLabels();
        renderHoursTracker();
        notify('Removed logged session.');
      }, 'Remove study session ' + (idx + 1)));
      tr.append(act);
    });
  }
  function updateTimerDisplay() {
    const mm = String(Math.floor(timerSeconds / 60)).padStart(2, '0');
    const ss = String(timerSeconds % 60).padStart(2, '0');
    $('timer-display').textContent = mm + ':' + ss;
    $('timer-log').disabled = timerSeconds < 60;
  }
  function stopTimer() {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
    $('timer-toggle').textContent = t('startTimer', 'Start timer');
  }
  function exportPracticeCsv() {
    const counted = studyLog.filter(r => r.source !== 'prior');
    if (!counted.length) {
      notify('Log a practice session before exporting.');
      return;
    }
    const lines = ['learner_code,session_date,program_track,activity_note,minutes,practice_source,record_type'];
    for (const row of counted) {
      lines.push([
        csvCell(row.code || 'PAE-Learner'),
        csvCell(row.date),
        csvCell(row.track),
        csvCell(row.note || 'Learning Lab self-study'),
        row.minutes,
        csvCell(row.source === 'timer' ? 'Learner timer' : 'Self-reported'),
        csvCell('Independent practice only'),
      ].join(','));
    }
    const csvText = lines.join('\r\n') + '\r\n';
    const link = el('a');
    try {
      link.href = URL.createObjectURL(new Blob([csvText], { type: 'text/csv;charset=utf-8' }));
      link.download = 'AlloFlow-Personal-Practice-' + todayIso() + '.csv';
      document.body.append(link);
      link.click();
      notify('Personal practice CSV saved. Share only if you choose.');
    } catch (_) {
      notify('This browser could not download the CSV file.');
    } finally {
      link.remove();
      if (link.href) setTimeout(() => URL.revokeObjectURL(link.href), 5000);
    }
  }

  function home(opts = {}) {
    releaseAudio();
    round = null;
    activeEsolMod = null;
    activeDigLitMod = null;
    activeQuickLesson = null;
    renderBoard();
    const shouldRestore = Boolean(opts && opts.restoreFocus);
    const savedTrigger = lastOverlayTrigger;
    const savedLocator = lastOverlayTriggerLocator;
    if (shouldRestore) {
      lastOverlayTrigger = null;
      lastOverlayTriggerLocator = null;
    }
    view('dashboard', shouldRestore ? null : 'title');
    if (shouldRestore) {
      const candidate = (savedTrigger && document.contains(savedTrigger))
        ? savedTrigger
        : (typeof savedLocator === 'function' ? savedLocator() : null);
      const visibleCandidate = (candidate && document.contains(candidate) && !candidate.closest?.('[hidden], details:not([open])'))
        ? candidate
        : null;
      focusAccessibleTarget(visibleCandidate || $('title'));
    }
  }
  function setConfidenceChoice(level) {
    activeConfidence = (activeConfidence === level) ? null : level;
    if ($('confidence-bar')) {
      for (const btn of $('confidence-bar').querySelectorAll('button[data-confidence]')) {
        btn.setAttribute('aria-pressed', String(btn.dataset.confidence === activeConfidence));
      }
    }
  }

  function resetConfidenceBar(disabled = false) {
    activeConfidence = null;
    if ($('confidence-bar')) {
      for (const btn of $('confidence-bar').querySelectorAll('button[data-confidence]')) {
        btn.setAttribute('aria-pressed', 'false');
        btn.disabled = disabled;
      }
    }
  }

  function practice(filter) {
    captureOverlayTrigger();
    // A saved copy can open the tour with CASAS or civics selected. Use the
    // sample's own track without changing that learner's selected track.
    const sample = directorTourActive && filter.domain === 'hiset-math'
      ? bank.find(tr => tr.items.some(item => item.domainId === filter.domain)) : null;
    const activeTrack = sample || (filter.credential ? credPack : pack);
    const scoreMap = directorTourActive ? Object.create(null) : filter.credential ? credMarks : marks;
    let selected;
    if (filter.due) {
      selected = dueItemsForTrack(activeTrack).slice(0, 5);
    } else {
      const items = activeTrack.items.filter(item => (!filter.domain || filter.domain === item.domainId) &&
        (!filter.topic || filter.topic === item.topic) && (!filter.missed || scoreMap[item.id] === false));
      if (!items.length) return home();
      const rank = item => scoreMap[item.id] === undefined ? 0 : scoreMap[item.id] ? 2 : 1;
      selected = shuffle(items).sort((a, b) => rank(a) - rank(b)).slice(0, 5);
    }
    if (!selected.length) return home();
    round = { items: selected, index: 0, correct: 0, review: [], filter, track: activeTrack, scoreMap };
    renderQuestion();
  }
  function interview(total) {
    captureOverlayTrigger();
    const only6520 = civicsSpecial;
    let chosen;
    if (only6520) {
      chosen = shuffle(civicsPool).slice(0, total);
    } else {
      // Sample across all 6 civics topics so every round is balanced and distinct.
      const byTopic = new Map();
      for (const c of civicsPool) {
        if (!byTopic.has(c.topic)) byTopic.set(c.topic, []);
        byTopic.get(c.topic).push(c);
      }
      const buckets = shuffle(Array.from(byTopic.values()).map(list => shuffle(list)));
      chosen = [];
      let cursor = 0;
      while (chosen.length < total) {
        const bucket = buckets[cursor % buckets.length];
        if (bucket.length) chosen.push(bucket.pop());
        cursor += 1;
        if (buckets.every(b => !b.length)) break;
      }
      chosen = shuffle(chosen);
    }
    const items = chosen.map(c => ({ number: c.number || c.id, recording: c.id, prompt: c.q, answer: c.a, topic: c.topic, is6520: c.is6520 }));
    round = { items, index: 0, correct: 0, review: [], oral: true, only6520, edition: civicsVersion };
    renderQuestion();
  }
  function renderQuestionSupport(item, exam = false) {
    const heading = $(exam ? 'hiset-exam-prompt' : 'prompt');
    const slot = $(exam ? 'hiset-exam-support' : 'prompt-support');
    slot.replaceChildren();
    slot.hidden = !item.practiceNote && !item.mathReading;
    heading.removeAttribute('aria-describedby');
    if (item.practiceNote) {
      slot.append(el('p', item.practiceNote, 'small highlight'));
      heading.setAttribute('aria-describedby', slot.id);
    }
    if (!item.mathReading) return;
    const panel = el('details');
    const mathAudioUrl = item && item.id
      ? ('./pae_bridge_audio/math-read-' + String(item.id).replace(/[^a-z0-9_-]/gi, '') + '.mp3')
      : '';
    const listen = button('Hear the math in words', () => {
      playGuidedAudioUrl(mathAudioUrl, item.mathReading, 'en',
        exam ? 1 : (Number($('pace').value) || 1),
        exam ? 'hiset-exam-audio-stop' : 'stop-speech',
        exam ? 'hiset-exam-audio-note' : 'voice-note');
    });
    if (mathAudioUrl) listen.dataset.audioUrl = mathAudioUrl;
    listen.dataset.mathVoice = '';
    listen.hidden = !localVoice() && !canTryCompanionAudio();
    panel.append(el('summary', 'Math in words'), el('p', item.mathReading), listen);
    slot.append(panel);
  }
  function renderQuestion() {
    releaseAudio();
    const item = round.items[round.index];
    round.checked = false;
    $('position').textContent = 'Question ' + (round.index + 1) + ' of ' + round.items.length;
    $('topic').textContent = round.oral
      ? ('Spoken civics practice · ' + round.edition + (round.only6520 ? ' · 65/20 Special Consideration' : '') + (item.topic ? ' · ' + item.topic : ''))
      : round.track.title + ' · ' + item.topic;
    if ($('spaced-box-badge')) {
      const rec = !directorTourActive && !round.oral && item.id ? spacedReview[item.id] : null;
      if (rec && rec.box < 3) {
        $('spaced-box-badge').hidden = false;
        $('spaced-box-badge').textContent = spacedStatusText(rec);
      } else {
        $('spaced-box-badge').hidden = true;
        $('spaced-box-badge').textContent = '';
      }
    }
    $('prompt').textContent = item.prompt;
    renderQuestionSupport(item);
    if ($('hear-question')) {
      $('hear-question').dataset.audioUrl = (!round.oral && item && item.id)
        ? ('./pae_bridge_audio/mcq-' + String(item.id).replace(/[^a-z0-9_-]/gi, '') + '.mp3')
        : '';
    }
    $('choice-area').hidden = !!round.oral;
    if ($('lesson-toolkit-mount')) $('lesson-toolkit-mount').hidden = !!round.oral;
    $('spoken-area').hidden = !round.oral;
    $('feedback').hidden = true;
    if ($('choice-why')) {
      $('choice-why').hidden = true;
      $('choice-why').replaceChildren();
    }
    if ($('spaced-outcome')) {
      $('spaced-outcome').hidden = true;
      $('spaced-outcome').textContent = '';
      $('spaced-outcome').className = 'small spaced-outcome';
    }
    resetConfidenceBar(false);
    $('reveal').hidden = false;
    $('mark').hidden = !round.oral;
    $('advance').hidden = !!round.oral;
    $('check').disabled = true;
    $('check').hidden = false;
    $('choices').disabled = false;
    $('options').replaceChildren();
    if (round.oral) {
      $('mic-note').textContent = canRecord()
        ? 'Optional · Up to 30 seconds. Audio stays in memory and clears when you leave this question.'
        : 'Recording is unavailable. Answer out loud and compare with the example.';
      $('record').hidden = !canRecord();
    } else {
      shuffle([0, 1, 2, 3]).forEach((original, index) => {
        const letter = 'ABCD'[index];
        const row = el('div', undefined, 'mcq-choice-row');
        row.dataset.choiceIndex = String(original);
        const label = el('label');
        const radio = el('input');
        radio.type = 'radio';
        radio.name = 'answer';
        radio.value = original;
        const strikeBtn = button(t('strikeOption', 'Strike out'), () => toggleRowStrike(), t('strikeOption', 'Strike out') + ' ' + letter);
        strikeBtn.className = 'strike-btn';
        strikeBtn.dataset.strikeChoice = String(original);
        strikeBtn.setAttribute('aria-pressed', 'false');
        function setRowStruck(nextStruck) {
          row.classList.toggle('struck', nextStruck);
          strikeBtn.setAttribute('aria-pressed', String(nextStruck));
          const lbl = nextStruck ? t('restoreOption', 'Restore') : t('strikeOption', 'Strike out');
          strikeBtn.textContent = lbl;
          strikeBtn.setAttribute('aria-label', lbl + ' ' + letter);
        }
        function toggleRowStrike() {
          if (round.checked) return;
          setRowStruck(!row.classList.contains('struck'));
        }
        radio.onchange = () => {
          if (row.classList.contains('struck')) setRowStruck(false);
          $('check').disabled = false;
        };
        row.oncontextmenu = ev => {
          ev.preventDefault();
          toggleRowStrike();
        };
        label.append(radio, el('span', letter + '. ' + item.choices[original]));
        row.append(label, strikeBtn);
        $('options').append(row);
      });
    }
    refreshVoice();
    view('lesson', 'prompt');
    if (round.oral && $('auto').checked && !$('auto').disabled && !isReaderQuietActive()) {
      playGuidedAudioUrl(civicRecording(item.recording), item.prompt, 'en', Number($('pace').value), 'stop-speech', 'voice-note');
    }
  }
  function feedback() {
    if (!round || round.checked) return;
    const item = round.items[round.index];
    const selected = $('options').querySelector('input:checked');
    if (!round.oral && !selected) return;
    stopPlayback();
    if (capture) stopRecording();
    round.checked = true;
    $('feedback').classList.remove('review');
    if (round.oral) {
      $('reveal').hidden = true;
      $('record').hidden = true;
      if ($('choice-why')) { $('choice-why').hidden = true; $('choice-why').replaceChildren(); }
      if ($('spaced-outcome')) { $('spaced-outcome').hidden = true; $('spaced-outcome').textContent = ''; }
      $('verdict').textContent = 'Example answer';
      $('model').textContent = item.answer;
      $('why').textContent = (item.topic || 'USCIS civics') + ' · ' +
        (round.edition === 'general' ? 'General card ' : round.edition + ' study topic ') + item.number + (item.is6520 ? ' · 65/20' : '');
    } else {
      const pickedIdx = Number(selected.value);
      const correct = pickedIdx === item.answerIndex;
      const pickedConfidence = activeConfidence;
      round.scoreMap[item.id] = correct;
      if (!directorTourActive) notePracticeQuestion(item.id);
      const spacedEntry = directorTourActive ? null : recordSpacedOutcome(item.id, correct, pickedConfidence);
      if (correct) ++round.correct;
      else round.review.push({ item, picked: pickedIdx, confidence: pickedConfidence });
      $('check').hidden = true;
      $('choices').disabled = true;
      if ($('confidence-bar')) {
        for (const btn of $('confidence-bar').querySelectorAll('button[data-confidence]')) btn.disabled = true;
      }
      $('feedback').classList.toggle('review', !correct);
      $('verdict').textContent = correct ? 'Correct' : 'Let’s review';
      $('model').textContent = 'Answer · ' + item.choices[item.answerIndex];
      const pickedWhy = Array.isArray(item.choiceRationales) ? item.choiceRationales[pickedIdx] : '';
      if ($('choice-why')) {
        if (pickedWhy) {
          $('choice-why').hidden = false;
          $('choice-why').className = 'choice-rationale ' + (correct ? 'is-correct' : 'is-wrong');
          const label = correct ? t('whyCorrectChoice', 'Why this answer works') : t('whyYourChoice', 'About your choice');
          $('choice-why').replaceChildren(el('strong', label + ': '), document.createTextNode(String(pickedWhy)));
        } else {
          $('choice-why').hidden = true;
          $('choice-why').replaceChildren();
        }
      }
      $('why').textContent = item.rationale;
      if ($('spaced-outcome') && spacedEntry) {
        $('spaced-outcome').hidden = false;
        $('spaced-outcome').className = 'small spaced-outcome' + (spacedEntry.box === 1 && spacedEntry.highConfidenceMiss ? ' is-high-priority' : '');
        $('spaced-outcome').textContent = spacedStatusText(spacedEntry);
      }
      $('advance').textContent = round.index + 1 === round.items.length ? 'See results' : t('nextQuestion', 'Next question');
    }
    $('feedback').hidden = false;
    $('verdict').focus();
  }
  function advance(selfRating) {
    if (!round || !round.checked) return;
    if (round.oral) {
      if (selfRating) ++round.correct;
      else round.review.push(round.items[round.index]);
    }
    if (++round.index < round.items.length) return renderQuestion();
    releaseAudio();
    const total = round.items.length;
    if (round.oral && !directorTourActive) spoken = { correct: round.correct, total };
    $('round-name').textContent = round.oral ? 'Civics mock interview' : round.track.title + ' · Practice set';
    $('result').textContent = round.correct + ' of ' + total + (round.oral ? ' self-rated correct' : ' correct');
    $('takeaway').textContent = directorTourActive ? 'Tour answers stay out of your scorecard.' : round.oral
      ? 'This self-check stays separate from multiple-choice results. The real interview follows USCIS rules and may use different questions.'
      : 'Your scorecard now includes these answers. Save a new copy if you want to keep them.';
    $('review').replaceChildren();
    if (round.review.length) {
      $('review').append(el('p', 'Open any question to review it.'));
      for (const entry of round.review) {
        const item = round.oral ? entry : (entry.item || entry);
        const picked = round.oral ? null : entry.picked;
        const details = el('details');
        details.append(el('summary', item.prompt));
        if (!round.oral && Number.isInteger(picked) && item.choices[picked]) {
          details.append(el('p', 'Your answer: ' + item.choices[picked]));
          const pickedWhy = Array.isArray(item.choiceRationales) ? item.choiceRationales[picked] : '';
          if (pickedWhy) {
            const pWhy = el('p', undefined, 'choice-rationale is-wrong');
            pWhy.append(el('strong', t('whyYourChoice', 'About your choice') + ': '), document.createTextNode(String(pickedWhy)));
            details.append(pWhy);
          }
        }
        details.append(el('p', round.oral ? item.answer : item.choices[item.answerIndex]));
        if (!round.oral) details.append(el('p', item.rationale));
        $('review').append(details);
      }
    }
    const remainingMissed = !round.oral && round.track.items.some(item => round.scoreMap[item.id] === false);
    const remainingDue = !round.oral && dueItemsForTrack(round.track).length > 0;
    $('repeat').hidden = !!((round.filter && round.filter.missed && !remainingMissed) || (round.filter && round.filter.due && !remainingDue));
    $('repeat').onclick = () => round.oral ? interview(total) : practice(round.filter);
    renderBoard();
    view('summary', 'result');
  }

  // ==================== AUDIO: OPTIONAL COMPANION MP3 + LOCAL SPEECH FALLBACK ====================
  let utterance = null;
  let companionAudio = null;
  let companionAudioContext = null;
  let companionAudioSource = null;

  function canTryCompanionAudio() {
    if (typeof Audio !== 'function') return false;
    try {
      const probe = new Audio();
      if (typeof probe.play !== 'function') return false;
      if (typeof probe.canPlayType === 'function' && !probe.canPlayType('audio/mpeg')) {
        const hasWebAudio = typeof (window.AudioContext || window.webkitAudioContext) === 'function';
        const swControlled = !!getSwApi()?.controller;
        if (!hasWebAudio || !swControlled) return false;
      }
      return true;
    } catch (_) { return false; }
  }

  // Do not choose a default voice. A browser may implement that voice online.
  function localVoiceForLang(langCode) {
    try {
      if (typeof SpeechSynthesisUtterance === 'undefined') return null;
      const code = normalizeLangCode(langCode) || 'en';
      const re = new RegExp('^' + code + '(?:[-_]|$)', 'i');
      const voices = window.speechSynthesis.getVoices().filter(v => v.localService === true && re.test(v.lang));
      if (code === 'en') return voices.find(v => /^en[-_]US$/i.test(v.lang)) || voices[0] || null;
      return voices[0] || null;
    } catch (_) { return null; }
  }

  function localVoice() {
    return localVoiceForLang('en');
  }

  function refreshVoice() {
    const available = !!localVoice();
    const hasAudioHook = canTryCompanionAudio();
    document.querySelectorAll('[data-math-voice], [data-job-listen]').forEach(btn => { btn.hidden = !available && !hasAudioHook; });
    const active = round?.items?.[round.index];
    const spokenClip = round?.oral && hasAudioHook && !!civicRecording(active?.recording);
    const mcqHasStudioAudio = Boolean(!round?.oral && active?.id && hasAudioHook);
    $('auto').disabled = (!available && !spokenClip) || isReaderQuietActive();
    $('auto-label').textContent = available || spokenClip || (!round && hasAudioHook) ? t('readEachAloud', 'Read each question aloud') : 'Text mode · No local English voice';
    $('voice-note').textContent = (available || mcqHasStudioAudio || spokenClip) ? '' : 'No local English voice is available. Read the question on screen or ask a partner to read it.';
    $('hear-question').hidden = !available && !mcqHasStudioAudio && !spokenClip;
    $('hear-answer').hidden = !available && !spokenClip;
    $('pace-label').hidden = !available && !mcqHasStudioAudio && !spokenClip;
    $('hear-options').hidden = !available || !!round?.oral;
    if ($('esol-voice-note')) {
      $('esol-voice-note').textContent = (available || hasAudioHook) ? '' : 'No local English voice is available on this device. Tap Show transcript to read the dialogue.';
      $('esol-play').hidden = !available && !hasAudioHook;
    }
  }

  function hideAllStopButtons() {
    for (const id of ['stop-speech', 'esol-stop', 'casas-audio-stop', 'uscis-audio-stop', 'nmrc-audio-stop', 'rp-audio-stop', 'pb-audio-stop', 'prelit-audio-stop', 'signs-audio-stop', 'cm-audio-stop', 'diag-audio-stop', 'hiset-write-audio-stop', 'hiset-exam-audio-stop', 'diglit-audio-stop', 'pps-audio-stop', 'cred-exam-audio-stop', 'ql-audio-stop', 'pron-audio-stop', 'sg-audio-stop', 'ra-audio-stop', 'vocab-audio-stop', 'casas-listen-audio-stop', 'hiset-lab-audio-stop', 'tap-speak-audio-stop', 'pae-home-guide-stop-welcome', 'pae-home-guide-stop-esol', 'pae-home-guide-stop-hiset', 'pae-home-guide-stop-casas', 'pae-home-guide-stop-uscis', 'pae-home-guide-stop-diglit', 'pae-home-guide-stop-career', 'pae-home-guide-stop-hours', 'job-audio-stop']) {
      if ($(id)) $(id).hidden = true;
    }
  }

  function showMobileAudioBar(title, replayFn, language = 'en') {
    lastMobileAudioReplay = typeof replayFn === 'function' ? replayFn : null;
    if (!mobileAudioBar) return;
    const label = String(title || 'Audio playback').replace(/\s+/g, ' ').trim().slice(0, 64);
    mobileAudioBar.show(label || 'Audio playback', true, language);
    if ($('pae-mobile-audio-bar')) $('pae-mobile-audio-bar').hidden = false;
  }

  function hideMobileAudioBar() {
    if ($('pae-mobile-audio-bar')) $('pae-mobile-audio-bar').hidden = true;
    if (mobileAudioBar) mobileAudioBar.hide();
  }

  function releaseCompanionWebAudio() {
    if (companionAudioSource) {
      const src = companionAudioSource;
      companionAudioSource = null;
      src.onended = null;
      try { src.stop(); } catch (_) {}
      try { src.disconnect(); } catch (_) {}
    }
    if (companionAudioContext) {
      const ctx = companionAudioContext;
      companionAudioContext = null;
      try {
        const closed = ctx.close?.();
        if (closed && typeof closed.catch === 'function') closed.catch(() => {});
      } catch (_) {}
    }
  }

  function playCachedAudioWithWebAudio(audio, isActive, rate, onEnd, onFail) {
    const playRate = Number(rate) || 1;
    const handleEnd = () => {
      if (!isActive()) return;
      releaseCompanionWebAudio();
      if (typeof onEnd === 'function') onEnd();
    };
    const handleFail = () => {
      if (!isActive()) return;
      releaseCompanionWebAudio();
      if (typeof onFail === 'function') onFail();
    };
    const buffered = async blob => {
      const AudioEngine = window.AudioContext || window.webkitAudioContext;
      if (!AudioEngine || !isActive()) throw Error('Decoder unavailable');
      releaseCompanionWebAudio();
      const engine = companionAudioContext = new AudioEngine();
      try {
        if (engine.state === 'suspended' && typeof engine.resume === 'function') await engine.resume();
        const data = await engine.decodeAudioData(await blob.arrayBuffer());
        if (!isActive()) {
          if (engine === companionAudioContext) releaseCompanionWebAudio();
          return;
        }
        if (!(data && data.duration > 0) || engine.state !== 'running') throw Error('Decoder unavailable');
        const source = companionAudioSource = engine.createBufferSource();
        source.buffer = data;
        if (source.playbackRate) source.playbackRate.value = playRate;
        source.connect(engine.destination);
        source.onended = () => {
          if (companionAudioSource === source) releaseCompanionWebAudio();
          handleEnd();
        };
        source.start();
      } catch (error) {
        if (engine === companionAudioContext) releaseCompanionWebAudio();
        throw error;
      }
    };
    audio.defaultPlaybackRate = audio.playbackRate = playRate;
    audio.preservesPitch = true;
    audio.onerror = handleFail;
    audio.onended = handleEnd;
    try {
      const result = practiceRecordings.play(audio, isActive, { buffered });
      if (result && typeof result.catch === 'function') result.catch(handleFail);
    } catch (_) {
      handleFail();
    }
  }

  function stopPlayback() {
    if (utterance) {
      utterance = null;
      try { window.speechSynthesis.cancel(); } catch (_) {}
    }
    if (companionAudio) {
      const active = companionAudio;
      companionAudio = null;
      try {
        active.onerror = null;
        active.onended = null;
        active.pause();
        active.removeAttribute?.('src');
      } catch (_) {}
    }
    releaseCompanionWebAudio();
    if (clip) clip.pause();
    if (shadowClip) shadowClip.pause();
    hideAllStopButtons();
    hideMobileAudioBar();
  }

  function speak(text, rateOverride, stopBtnId = 'stop-speech', noteId = 'voice-note') {
    const voice = localVoice();
    if (!voice || capture) {
      refreshVoice();
      if (!voice && noteId && $(noteId)) {
        $(noteId).textContent = 'No local English voice is available on this device. Read the text or open the transcript.';
      }
      return;
    }
    stopPlayback();
    try {
      const next = new SpeechSynthesisUtterance(text);
      next.voice = voice;
      next.lang = voice.lang;
      next.rate = rateOverride || Number($('pace').value) || 1;
      utterance = next;
      if ($(stopBtnId)) $(stopBtnId).hidden = false;
      if ($(noteId)) $(noteId).textContent = '';
      showMobileAudioBar(text, () => speak(text, rateOverride, stopBtnId, noteId));
      next.onend = next.onerror = event => {
        if (utterance !== next) return;
        utterance = null;
        if ($(stopBtnId)) $(stopBtnId).hidden = true;
        hideMobileAudioBar();
        if (event?.error && $(noteId)) $(noteId).textContent = 'The local voice could not play. You can read this on screen.';
      };
      window.speechSynthesis.speak(next);
    } catch (_) {
      stopPlayback();
      if ($(noteId)) $(noteId).textContent = 'The local voice could not play. You can read this on screen.';
    }
  }

  // Optional local companion MP3 hook (./pae_audio/<audioId>.mp3) loaded strictly on Play click.
  // Falls back seamlessly to on-device local speechSynthesis if unavailable or on error.
  function speakOrPlayAudio(audioId, text, rate = 1, stopBtnId = 'stop-speech', noteId = 'voice-note') {
    if (capture) return;
    const safeId = String(audioId || '').replace(/[^a-z0-9_-]/gi, '');
    const playRate = Number(rate) || 1;
    if (!safeId || !canTryCompanionAudio()) {
      return speak(text, playRate, stopBtnId, noteId);
    }
    stopPlayback();
    let audio;
    try {
      // Earlier immutable core caches may still contain the former directions.
      const file = safeId === 'esol-esol-l1-02' ? './pae_bridge_audio/trip.mp3' : './pae_audio/' + safeId + '.mp3';
      audio = practiceRecordings.create(file);
      audio.playbackRate = playRate;
    } catch (_) {
      return speak(text, playRate, stopBtnId, noteId);
    }
    companionAudio = audio;
    if ($(stopBtnId)) $(stopBtnId).hidden = false;
    if ($(noteId)) $(noteId).textContent = '';
    showMobileAudioBar(text || safeId, () => speakOrPlayAudio(audioId, text, playRate, stopBtnId, noteId));
    let fellBack = false;
    const fallback = () => {
      if (fellBack || companionAudio !== audio) return;
      fellBack = true;
      companionAudio = null;
      releaseCompanionWebAudio();
      if ($(stopBtnId)) $(stopBtnId).hidden = true;
      hideMobileAudioBar();
      speak(text, playRate, stopBtnId, noteId);
    };
    const onEnd = () => {
      if (companionAudio !== audio) return;
      companionAudio = null;
      releaseCompanionWebAudio();
      if ($(stopBtnId)) $(stopBtnId).hidden = true;
      hideMobileAudioBar();
    };
    playCachedAudioWithWebAudio(audio, () => companionAudio === audio, playRate, onEnd, fallback);
  }

  function speakInLang(text, langCode, rateOverride, stopBtnId = 'pb-audio-stop', noteId = 'pb-audio-note') {
    const code = normalizeLangCode(langCode) || 'en';
    if (code === 'en') {
      return speak(text, rateOverride, stopBtnId, noteId);
    }
    const voice = localVoiceForLang(code);
    if (!voice || capture) {
      if (!voice && noteId && $(noteId)) {
        $(noteId).textContent = 'Studio audio could not play and no local voice for this language is available on this device. Read the phrase on screen.';
      }
      return;
    }
    stopPlayback();
    try {
      const next = new SpeechSynthesisUtterance(text);
      next.voice = voice;
      next.lang = voice.lang;
      next.rate = rateOverride || Number($('pace').value) || 1;
      utterance = next;
      if ($(stopBtnId)) $(stopBtnId).hidden = false;
      if ($(noteId)) $(noteId).textContent = '';
      showMobileAudioBar(text, () => speakInLang(text, code, rateOverride, stopBtnId, noteId), code);
      next.onend = next.onerror = event => {
        if (utterance !== next) return;
        utterance = null;
        if ($(stopBtnId)) $(stopBtnId).hidden = true;
        hideMobileAudioBar();
        if (event?.error && $(noteId)) $(noteId).textContent = 'The local voice could not play. You can read this on screen.';
      };
      window.speechSynthesis.speak(next);
    } catch (_) {
      stopPlayback();
      if ($(noteId)) $(noteId).textContent = 'The local voice could not play. You can read this on screen.';
    }
  }

  // Lazy on-demand 16-language survival phrasebook studio MP3 hook
  // (./pae_multilingual_audio/<lang>/<phraseId>.mp3) loaded strictly on Listen click.
  // Never preloads other languages; falls back gracefully to on-device speechSynthesis.
  function playPhrasebookAudio(langCode, phraseId, text, rate = 1, stopBtnId = 'pb-audio-stop', noteId = 'pb-audio-note') {
    if (capture) return;
    const rawLang = normalizeLangCode(langCode);
    const safeLang = (rawLang && phrasebook && Array.isArray(phrasebook.languages) && phrasebook.languages.includes(rawLang))
      ? rawLang
      : '';
    const safeId = String(phraseId || '').replace(/[^a-z0-9_-]/gi, '');
    const playRate = Number(rate) || 1;
    if (!safeLang || !safeId || !canTryCompanionAudio()) {
      return speakInLang(text, safeLang || 'en', playRate, stopBtnId, noteId);
    }
    stopPlayback();
    const audioUrl = EXTRA_BRIDGE_LANGS.has(safeLang)
      ? resolveExtraBridgeAudioUrl(safeLang, safeId)
      : ('./pae_multilingual_audio/' + safeLang + '/' + safeId + '.mp3');
    if (!audioUrl) {
      return speakInLang(text, safeLang, playRate, stopBtnId, noteId);
    }
    let audio;
    try {
      audio = practiceRecordings.create(audioUrl);
      audio.playbackRate = playRate;
    } catch (_) {
      return speakInLang(text, safeLang, playRate, stopBtnId, noteId);
    }
    companionAudio = audio;
    if ($(stopBtnId)) $(stopBtnId).hidden = false;
    if ($(noteId)) $(noteId).textContent = '';
    showMobileAudioBar(text || safeId, () => playPhrasebookAudio(safeLang, safeId, text, playRate, stopBtnId, noteId), safeLang);
    let fellBack = false;
    const fallback = () => {
      if (fellBack || companionAudio !== audio) return;
      fellBack = true;
      companionAudio = null;
      releaseCompanionWebAudio();
      if ($(stopBtnId)) $(stopBtnId).hidden = true;
      hideMobileAudioBar();
      speakInLang(text, safeLang, playRate, stopBtnId, noteId);
    };
    const onEnd = () => {
      if (companionAudio !== audio) return;
      companionAudio = null;
      releaseCompanionWebAudio();
      if ($(stopBtnId)) $(stopBtnId).hidden = true;
      hideMobileAudioBar();
    };
    playCachedAudioWithWebAudio(audio, () => companionAudio === audio, playRate, onEnd, fallback);
  }

  // PAE v4 Upgrade #3: On-demand Pre-Literate 15-language spoken gloss MP3 hook
  // (./pae_prelit_audio/<lang>/<itemId>.mp3) with automatic local speechSynthesis fallback.
  function playPrelitGlossAudio(langCode, itemId, text, rate = 1, stopBtnId = 'prelit-audio-stop', noteId = 'prelit-audio-note') {
    if (capture) return;
    const rawLang = normalizeLangCode(langCode);
    const safeLang = (rawLang && prelitGlossLanguages().includes(rawLang)) ? rawLang : '';
    const safeId = String(itemId || '').replace(/[^a-z0-9_-]/gi, '');
    const playRate = Number(rate) || 1;
    if (!safeLang || !safeId || !canTryCompanionAudio()) {
      return speakInLang(text, safeLang || 'en', playRate, stopBtnId, noteId);
    }
    stopPlayback();
    const audioUrl = EXTRA_BRIDGE_LANGS.has(safeLang)
      ? resolveExtraBridgeAudioUrl(safeLang, safeId)
      : ('./pae_prelit_audio/' + safeLang + '/' + safeId + '.mp3');
    if (!audioUrl) {
      return speakInLang(text, safeLang, playRate, stopBtnId, noteId);
    }
    let audio;
    try {
      audio = practiceRecordings.create(audioUrl);
      audio.playbackRate = playRate;
    } catch (_) {
      return speakInLang(text, safeLang, playRate, stopBtnId, noteId);
    }
    companionAudio = audio;
    if ($(stopBtnId)) $(stopBtnId).hidden = false;
    if ($(noteId)) $(noteId).textContent = '';
    showMobileAudioBar(text || safeId, () => playPrelitGlossAudio(safeLang, safeId, text, playRate, stopBtnId, noteId), safeLang);
    let fellBack = false;
    const fallback = () => {
      if (fellBack || companionAudio !== audio) return;
      fellBack = true;
      companionAudio = null;
      releaseCompanionWebAudio();
      if ($(stopBtnId)) $(stopBtnId).hidden = true;
      hideMobileAudioBar();
      speakInLang(text, safeLang, playRate, stopBtnId, noteId);
    };
    const onEnd = () => {
      if (companionAudio !== audio) return;
      companionAudio = null;
      releaseCompanionWebAudio();
      if ($(stopBtnId)) $(stopBtnId).hidden = true;
      hideMobileAudioBar();
    };
    playCachedAudioWithWebAudio(audio, () => companionAudio === audio, playRate, onEnd, fallback);
  }

  function playPaeAudio(audioId, text, rate = 1, stopBtnId = 'prelit-audio-stop', noteId = 'prelit-audio-note') {
    return speakOrPlayAudio(audioId, text, rate, stopBtnId, noteId);
  }

  // PAE v4.1: Guided 3-Path Stepper & USCIS Civics/N-400 studio audio hook (plays local ./pae_audio/,
  // ./pae_prelit_audio/, ./pae_multilingual_audio/, or ./pae_bridge_audio/ MP3s via companionAudio + sticky
  // #pae-mobile-audio-bar with optional rate/stop/note controls and local speechSynthesis fallback).
  function playGuidedAudioUrl(url, fallbackText, langCode = 'en', rate = 1, stopBtnId = '', noteId = '', onFinish = null) {
    if (capture) return;
    const cleanLang = normalizeLangCode(langCode) || 'en';
    const playRate = Number(rate) || 1;
    const fallbackStopId = stopBtnId || 'stop-speech';
    const fallbackNoteId = noteId || 'voice-note';
    const trimmedUrl = String(url || '').trim();
    const safeUrl = /^\.\/(?:pae_audio|pae_prelit_audio|pae_multilingual_audio|pae_bridge_audio)\/[a-z0-9_/-]+\.mp3$/i.test(trimmedUrl)
      ? trimmedUrl
      : '';
    const text = String(fallbackText || '').trim();
    if (!safeUrl || !canTryCompanionAudio()) {
      speakInLang(text, cleanLang, playRate, fallbackStopId, fallbackNoteId);
      if (typeof onFinish === 'function') onFinish();
      return;
    }
    stopPlayback();
    let audio;
    try {
      audio = practiceRecordings.create(safeUrl);
      audio.playbackRate = playRate;
    } catch (_) {
      speakInLang(text, cleanLang, playRate, fallbackStopId, fallbackNoteId);
      if (typeof onFinish === 'function') onFinish();
      return;
    }
    companionAudio = audio;
    if (stopBtnId && $(stopBtnId)) $(stopBtnId).hidden = false;
    if (noteId && $(noteId)) $(noteId).textContent = '';
    showMobileAudioBar(text || safeUrl, () => playGuidedAudioUrl(safeUrl, text, cleanLang, playRate, stopBtnId, noteId), cleanLang);
    let fellBack = false;
    const fallback = () => {
      if (fellBack || companionAudio !== audio) return;
      fellBack = true;
      companionAudio = null;
      releaseCompanionWebAudio();
      if (stopBtnId && $(stopBtnId)) $(stopBtnId).hidden = true;
      hideMobileAudioBar();
      speakInLang(text, cleanLang, playRate, fallbackStopId, fallbackNoteId);
      if (typeof onFinish === 'function') onFinish();
    };
    const onEnd = () => {
      if (companionAudio !== audio) return;
      companionAudio = null;
      releaseCompanionWebAudio();
      if (stopBtnId && $(stopBtnId)) $(stopBtnId).hidden = true;
      hideMobileAudioBar();
      if (typeof onFinish === 'function') onFinish();
    };
    playCachedAudioWithWebAudio(audio, () => companionAudio === audio, playRate, onEnd, fallback);
  }

  // No transcription or voice matching. Learners compare a short local recording with the example.
  let capture = null;
  let clip = null;
  function canRecord() {
    return !!(navigator.mediaDevices?.getUserMedia && window.MediaRecorder && typeof URL.createObjectURL === 'function');
  }
  function forgetClip() {
    if (clip) {
      const url = clip.src;
      clip.pause();
      clip.removeAttribute('src');
      URL.revokeObjectURL(url);
      clip = null;
    }
    $('replay').hidden = $('discard').hidden = true;
  }
  function captureControls(active) {
    $('record').textContent = active ? 'Stop recording' : 'Record my answer';
    $('record').setAttribute('aria-pressed', String(active));
    $('hear-question').disabled = active;
  }
  function stopRecording(discard = false) {
    const current = capture;
    if (!current) return;
    clearTimeout(current.timer);
    if (discard || !current.recorder) capture = null;
    if (current.recorder && current.recorder.state !== 'inactive') {
      try { current.recorder.stop(); } catch (_) { capture = null; }
    }
    current.stream?.getTracks().forEach(track => track.stop());
    captureControls(false);
  }
  function releaseAudio() {
    stopPlayback();
    stopRecording(true);
    forgetClip();
    stopShadowRecording(true);
    forgetShadowClip();
  }
  async function record() {
    if (capture) {
      stopRecording();
      $('mic-note').textContent = capture ? 'Preparing playback…' : 'Recording canceled.';
      return;
    }
    stopPlayback();
    forgetClip();
    const current = { chunks: [] };
    capture = current;
    captureControls(true);
    $('mic-note').textContent = 'Allow microphone access to record. You can cancel and answer without it.';
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
      if (capture !== current) {
        stream.getTracks().forEach(track => track.stop());
        return;
      }
      current.stream = stream;
      const recorder = new MediaRecorder(stream);
      current.recorder = recorder;
      recorder.ondataavailable = event => {
        if (capture === current && event.data?.size) current.chunks.push(event.data);
      };
      recorder.onerror = () => {
        if (capture !== current) return;
        stopRecording(true);
        $('mic-note').textContent = 'Recording stopped. You can still compare your spoken answer.';
      };
      recorder.onstop = () => {
        if (capture !== current) return;
        stopRecording(true);
        if (!current.chunks.length) {
          $('mic-note').textContent = 'No audio was captured. Try again or compare on your own.';
          return;
        }
        let url;
        try {
          url = URL.createObjectURL(new Blob(current.chunks, { type: recorder.mimeType || current.chunks[0].type }));
          clip = new Audio(url);
          $('replay').hidden = $('discard').hidden = false;
          $('mic-note').textContent = 'Recording stopped. This clip clears when you leave the question.';
        } catch (_) {
          if (url) URL.revokeObjectURL(url);
          $('mic-note').textContent = 'Playback is unavailable. Compare your answer on your own.';
        }
      };
      recorder.start();
      $('mic-note').textContent = 'Recording now. Press Stop recording when done. Maximum 30 seconds.';
      current.timer = setTimeout(() => { if (capture === current) stopRecording(); }, 30000);
    } catch (_) {
      if (capture !== current) return;
      stopRecording(true);
      $('mic-note').textContent = 'No microphone access. Answer out loud and compare with the example.';
    }
  }

  function printSheet() {
    const sheet = $('printed');
    sheet.replaceChildren(el('h1', 'Study readiness scorecard'), el('p', 'AlloFlow · Adult education · Printed ' + new Date().toLocaleDateString()));
    sheet.append(el('p', 'Percent correct uses the latest independent response to each question tried. After five different questions, 80% is our goal for trying a challenge. These practice results do not predict an exam score or placement.'));
    for (const track of bank) {
      const table = el('table');
      table.append(el('caption', track.title + ' · ' + track.goal));
      const head = table.createTHead().insertRow();
      for (const name of ['Skill', 'Correct / tried', 'Accuracy', 'Practice goal']) {
        const cell = el('th', name);
        cell.scope = 'col';
        head.append(cell);
      }
      const body = table.createTBody();
      for (const row of stats(track, marks)) {
        const line = body.insertRow();
        const label = el('th', row.label);
        label.scope = 'row';
        line.append(label, el('td', row.total ? row.correct + ' / ' + row.total : '—'),
          el('td', row.total ? row.percent + '%' : '—'), el('td', row.status));
      }
      sheet.append(table);
    }
    sheet.append(el('p', oralNote() || 'Spoken civics interview · No completed round yet.'));
    const mins = totalStudyMinutes();
    if (mins > 0) {
      sheet.append(el('p', 'Independent practice logged · ' + (mins / 60).toFixed(2) + ' hrs (' + mins + ' min) · ' + milestoneStatusFor(mins)));
      sheet.append(el('p', t('practiceOnly')));
    }
    sheet.append(el('p', 'Next step · ' + pack.title + ' · ' + recommend(stats(pack, marks)).label, 'next'));
    sheet.append(el('p', 'When I will practice again ____________________________________'));
  }

  function collectWaitlistSlipData() {
    const mins = totalStudyMinutes();
    const timerMinutes = studyLog.reduce((n, entry) => n + (entry.source === 'timer' ? entry.minutes : 0), 0);
    const activeMinutes = Math.floor(totalActiveSeconds() / 60);
    const totalMinutes = mins + activeMinutes;
    const activeMinutesByTrack = {};
    for (const k of ACTIVE_TRACK_KEYS) {
      activeMinutesByTrack[k] = Math.floor((activeTimeByTrack[k] || 0) / 60);
    }
    const sessions = studyLog.filter(r => r.source !== 'prior').length;
    const trackSummaries = [
      ...bank.map(tr => ({ track: tr, scoreMap: marks })),
      ...credentials.map(tr => ({ track: tr, scoreMap: credMarks })),
    ].map(({ track, scoreMap }) => {
      const rows = stats(track, scoreMap);
      const tried = rows.reduce((s, r) => s + r.total, 0);
      const correct = rows.reduce((s, r) => s + r.correct, 0);
      const mastered = rows.reduce((s, r) => s + r.mastered, 0);
      const due = dueItemsForTrack(track).length;
      const pct = tried ? Math.round((100 * correct) / tried) : null;
      return { id: track.id, title: track.title, totalItems: track.items.length, tried, correct, pct, mastered, due };
    });
    const totalTried = trackSummaries.reduce((s, r) => s + r.tried, 0);
    const totalDue = trackSummaries.reduce((s, r) => s + r.due, 0);
    const prelitTotal = prelitPhonics?.audioMatchDrills?.length || 12;
    const prelitCorrect = Object.values(prelitDrillMarks).filter(Boolean).length;
    const numbers = prelitPhonics?.survivalNumeracy || [];
    const numSt = {
      completed: exerciseCount('numbers'), total: numbers.length,
      correct: numbers.filter(item => exerciseProgress.numbers[item.id] === item.answerIndex).length,
    };
    const pronSt = { completed: exerciseCount('ears'), total: esolLab?.minimalPairs?.length };
    const sgSt = {
      sentencesCompleted: exerciseCount('sentences'),
      totalSentences: esolLab?.sentenceBuilder?.length,
      grammarCompleted: exerciseCount('grammar'),
      totalGrammar: esolLab?.grammarCloze?.length,
    };
    const lessonsCompleted = Object.keys(lessonsDone).length;
    const lessonsTotal = Object.keys(domainLessonById).length || 30;
    const storiesCompleted = Object.keys(storiesDone).length;
    const storiesTotal = readAlongStories?.stories?.length || 12;
    const esolCompleted = Object.keys(esolDone).length;
    const esolTotal = esol?.modules?.length || 25;
    const diglitCompleted = Object.keys(diglitDone).length;
    const diglitTotal = diglit?.modules?.length || 14;
    const hasActivity = Boolean(
      mins > 0 || activeMinutes > 0 || sessions > 0 || totalTried > 0 || lessonsCompleted > 0 || storiesCompleted > 0 ||
      diagResults.formA || diagResults.formB || prelitCorrect > 0 || numSt.completed > 0 ||
      pronSt.completed > 0 || sgSt.sentencesCompleted > 0 || sgSt.grammarCompleted > 0 ||
      esolCompleted > 0 || diglitCompleted > 0 || spoken
    );
    return {
      date: todayIso(),
      mins,
      timerMinutes,
      activeMinutes,
      totalMinutes,
      activeMinutesByTrack,
      sessions,
      hoursText: Math.floor(mins / 60) + ' h ' + (mins % 60) + ' min',
      milestone: milestoneStatusFor(totalMinutes),
      trackSummaries,
      totalTried,
      totalDue,
      lessonsCompleted,
      lessonsTotal,
      storiesCompleted,
      storiesTotal,
      minimalPairsPracticed: pronSt.completed || 0,
      minimalPairsTotal: pronSt.total || 20,
      sentencesCompleted: sgSt.sentencesCompleted || 0,
      sentencesTotal: sgSt.totalSentences || 20,
      grammarCompleted: sgSt.grammarCompleted || 0,
      grammarTotal: sgSt.totalGrammar || 25,
      diagA: diagResults.formA ? (diagResults.formA.rawScore + '/15') : '—',
      diagB: diagResults.formB ? (diagResults.formB.rawScore + '/15') : '—',
      prelitCorrect,
      prelitTotal,
      numCompleted: numSt.completed || 0,
      numCorrect: numSt.correct || 0,
      numTotal: numSt.total || 25,
      esolCompleted,
      esolTotal,
      diglitCompleted,
      diglitTotal,
      oralText: spoken ? (spoken.correct + '/' + spoken.total) : '—',
      hasActivity,
    };
  }

  function buildWaitlistSlipJson(slipData) {
    const d = slipData || collectWaitlistSlipData();
    const tracks = {};
    for (const tr of d.trackSummaries) {
      tracks[shortTrackKey(tr.id)] = {
        tried: tr.tried,
        correct: tr.correct,
        mastered: tr.mastered,
        due: tr.due,
      };
    }
    const body = {
      type: 'pae-waitlist-summary-slip-v1',
      date: d.date,
      visit: slipVisit,
      timerMinutes: d.timerMinutes,
      activeMinutes: d.activeMinutes,
      loggedMinutes: d.mins,
      totalMinutes: d.totalMinutes,
      sessions: d.sessions,
      activeMinutesByTrack: Object.assign({}, d.activeMinutesByTrack),
      tracks,
      lessonsCompleted: d.lessonsCompleted,
      esolDrills: {
        lessons: d.esolCompleted,
        minimalPairs: d.minimalPairsPracticed,
        sentenceBuilder: d.sentencesCompleted,
        grammarCloze: d.grammarCompleted,
        lesllaNumeracy: d.numCompleted,
        readAlongStories: d.storiesCompleted,
      },
      diglitCompleted: d.diglitCompleted,
      diagnostic: {
        outOf: 15,
        formA: diagResults.formA ? diagResults.formA.rawScore : null,
        formB: diagResults.formB ? diagResults.formB.rawScore : null,
      },
    };
    const verificationCode = (v4Addons && typeof v4Addons.computeSlipVerificationCode === 'function')
      ? v4Addons.computeSlipVerificationCode(body)
      : 'PAE-0000-0000';
    return Object.assign({}, body, { verificationCode });
  }

  function exportWaitlistSlipJson() {
    const slip = buildWaitlistSlipJson();
    const link = el('a');
    try {
      const jsonText = JSON.stringify(slip, null, 2) + '\n';
      link.href = URL.createObjectURL(new Blob([jsonText], { type: 'application/json;charset=utf-8' }));
      link.download = 'AlloFlow-Waitlist-Slip-' + slip.date + '.json';
      document.body.append(link);
      link.click();
      notify('Saved practice totals (' + slip.verificationCode + '). Share only if you wish.');
    } catch (_) {
      notify('This browser could not download the summary slip JSON file.');
    } finally {
      link.remove();
      if (link.href) setTimeout(() => URL.revokeObjectURL(link.href), 5000);
    }
  }

  function renderWaitlistSummarySlip() {
    const preview = $('waitlist-slip-preview');
    if (!preview) return;
    const d = collectWaitlistSlipData();
    const slipJson = buildWaitlistSlipJson(d);
    if ($('waitlist-slip-code')) $('waitlist-slip-code').textContent = slipJson.verificationCode;
    if ($('waitlist-slip-qr-wrap') && v4Addons && typeof v4Addons.encodeSlipQrPayload === 'function') {
      try {
        const qrPayload = v4Addons.encodeSlipQrPayload(slipJson);
        $('waitlist-slip-qr-wrap').dataset.qrPayload = qrPayload;
        const qrSvg = renderQrSvg(qrPayload, 'Offline QR code for Waitlist Study Summary Slip ' + slipJson.verificationCode);
        const cap = el('span', t('slipQrCaption', 'Share practice totals with staff'), 'small');
        $('waitlist-slip-qr-wrap').replaceChildren(qrSvg, cap);
      } catch (_) {
        delete $('waitlist-slip-qr-wrap').dataset.qrPayload;
        $('waitlist-slip-qr-wrap').replaceChildren(el('span', 'QR unavailable. Use the summary file.'));
      }
    }
    preview.replaceChildren();
    const kpis = el('div', undefined, 'slip-kpis');
    const mkKpi = (label, val) => {
      const box = el('div', undefined, 'slip-kpi');
      box.append(el('strong', label));
      const vNode = el('span', val);
      vNode.setAttribute('dir', 'ltr');
      box.append(vNode);
      return box;
    };
    const activeBreakdown = ACTIVE_TRACK_KEYS
      .filter(k => d.activeMinutesByTrack[k] > 0)
      .map(k => k.toUpperCase() + ' ' + d.activeMinutesByTrack[k] + 'm')
      .join(', ');
    kpis.append(
      mkKpi(t('practiceTime', 'Practice time'), practiceTimeSummary(d)),
      mkKpi('Quick Lessons & ESOL Drills', 'Lessons ' + d.lessonsCompleted + '/' + d.lessonsTotal + ' · Stories ' + d.storiesCompleted + '/' + d.storiesTotal + ' · Pairs ' + d.minimalPairsPracticed + '/' + d.minimalPairsTotal + ' · Sent ' + d.sentencesCompleted + '/' + d.sentencesTotal + ' · Gram ' + d.grammarCompleted + '/' + d.grammarTotal),
      mkKpi('Diagnostic Pre / Post', 'A: ' + d.diagA + ' · B: ' + d.diagB),
      mkKpi('LESLLA Phonics & Numeracy', 'Drills ' + d.prelitCorrect + '/' + d.prelitTotal + ' · Math ' + d.numCompleted + '/' + d.numTotal),
      mkKpi('ESOL & Digital Literacy', 'ESOL ' + d.esolCompleted + '/' + d.esolTotal + ' · DigLit ' + d.diglitCompleted + '/' + d.diglitTotal + (activeBreakdown ? ' · Active: ' + activeBreakdown : '')),
      mkKpi(t('reviewDueItems', 'Review due items'), String(d.totalDue) + ' due · Oral ' + d.oralText),
    );
    preview.append(kpis);
    if (!d.hasActivity) {
      preview.append(el('p', t('waitlistSlipEmpty', 'Practice any lesson, quiz, or study session to fill this summary slip.'), 'small'));
    }
    if ((diagResults.formA || diagResults.formB) && diagnosticTvm?.diagnostic?.strands && v4Addons && typeof v4Addons.buildDiagnosticGrowthSvg === 'function') {
      const chartCard = el('div', undefined, 'pae-diag-growth-wrap');
      chartCard.append(
        el('p', 'Diagnostic Pre → Post Strand Growth (Form A → Form B)', 'pae-diag-growth-title'),
        v4Addons.buildDiagnosticGrowthSvg(document, diagnosticTvm.diagnostic.strands, diagResults.formA, diagResults.formB)
      );
      preview.append(chartCard);
    }
    const wrap = el('div', undefined, 'table-wrap');
    const table = el('table', undefined, 'log-table');
    table.setAttribute('aria-label', t('waitlistSlipTitle', 'Waitlist Study Summary Slip'));
    table.setAttribute('lang', 'en');
    table.setAttribute('dir', 'ltr');
    const hdr = table.createTHead().insertRow();
    for (const col of ['Track', 'Tried', 'Accuracy', 'Mastered', 'Review due']) {
      const th = el('th', col);
      th.scope = 'col';
      hdr.append(th);
    }
    const tbody = table.createTBody();
    for (const tr of d.trackSummaries) {
      const row = tbody.insertRow();
      const th = el('th', tr.title);
      th.scope = 'row';
      row.append(
        th,
        el('td', tr.tried + ' / ' + tr.totalItems),
        el('td', tr.pct !== null ? tr.pct + '%' : '—'),
        el('td', tr.mastered + ' / ' + tr.totalItems),
        el('td', String(tr.due)),
      );
    }
    wrap.append(table);
    preview.append(wrap);
    renderTodaysGoalAndMilestones();
  }

  function printWaitlistSummarySlip() {
    const sheet = $('printed');
    if (!sheet) return;
    const d = collectWaitlistSlipData();
    const slipJson = buildWaitlistSlipJson(d);
    const wrap = el('div', undefined, 'slip-print-sheet');
    const hdrRow = el('div', undefined, 'slip-print-qr-row');
    const hdrText = el('div');
    hdrText.append(
      el('h1', t('waitlistSlipTitle', 'Waitlist Study Summary Slip')),
      el('p', 'AlloFlow · Portland Adult Education · ' + d.date + ' · Verification code: ' + slipJson.verificationCode),
    );
    hdrRow.append(hdrText);
    if (v4Addons && typeof v4Addons.encodeSlipQrPayload === 'function') {
      try {
        const qrPayload = v4Addons.encodeSlipQrPayload(slipJson);
        hdrRow.append(renderQrSvg(qrPayload, 'Offline QR code for Waitlist Study Summary Slip ' + slipJson.verificationCode));
      } catch (_) {}
    }
    wrap.append(hdrRow);
    const nameLine = el('div', undefined, 'slip-paper-name-line');
    nameLine.append(
      el('span', t('waitlistSlipPaperName', 'Name (optional — write on paper only)') + ': __________________________________'),
      el('span', 'Date: ' + d.date),
    );
    wrap.append(nameLine);

    const activeList = ACTIVE_TRACK_KEYS
      .filter(k => d.activeMinutesByTrack[k] > 0)
      .map(k => k.toUpperCase() + ': ' + d.activeMinutesByTrack[k] + ' min')
      .join(' · ') || 'No active minutes recorded yet';
    const grid = el('div', undefined, 'slip-print-grid');
    const mkBox = (titleText, bodyText) => {
      const box = el('div', undefined, 'slip-print-box');
      box.append(el('strong', titleText), el('p', bodyText));
      return box;
    };
    grid.append(
      mkBox('Practice minutes', practiceTimeSummary(d) + ' · ' + d.milestone),
      mkBox('Active Minutes by Activity', activeList),
      mkBox('Quick Lessons & ESOL Drills', 'Quick Lessons: ' + d.lessonsCompleted + '/' + d.lessonsTotal + ' · Read-Along Stories: ' + d.storiesCompleted + '/' + d.storiesTotal + ' · Minimal Pairs: ' + d.minimalPairsPracticed + '/' + d.minimalPairsTotal + ' · Sentence Builder: ' + d.sentencesCompleted + '/' + d.sentencesTotal + ' · Grammar Cloze: ' + d.grammarCompleted + '/' + d.grammarTotal),
      mkBox('Diagnostic Pre / Post', 'Form A Pre: ' + d.diagA + ' · Form B Post: ' + d.diagB),
      mkBox('LESLLA Phonics & Survival Numeracy', 'Spoken Drills: ' + d.prelitCorrect + '/' + d.prelitTotal + ' · Survival Numeracy: ' + d.numCompleted + '/' + d.numTotal + ' (' + d.numCorrect + ' correct)'),
      mkBox('ESOL, Digital Literacy & Oral Civics', 'ESOL: ' + d.esolCompleted + '/' + d.esolTotal + ' · Northstar DigLit: ' + d.diglitCompleted + '/' + d.diglitTotal + ' · Oral Civics: ' + d.oralText),
    );
    wrap.append(grid);

    const table = el('table');
    table.setAttribute('lang', 'en');
    table.setAttribute('dir', 'ltr');
    table.append(el('caption', 'Practice Tracks Summary (' + d.totalTried + ' items tried · ' + d.totalDue + ' due for spaced review)'));
    const hdr = table.createTHead().insertRow();
    for (const col of ['Track', 'Tried', 'Accuracy', 'Mastered', 'Review due']) {
      const th = el('th', col);
      th.scope = 'col';
      hdr.append(th);
    }
    const tbody = table.createTBody();
    for (const tr of d.trackSummaries) {
      const row = tbody.insertRow();
      const th = el('th', tr.title);
      th.scope = 'row';
      row.append(
        th,
        el('td', tr.tried + ' / ' + tr.totalItems),
        el('td', tr.pct !== null ? tr.pct + '%' : '—'),
        el('td', tr.mastered + ' / ' + tr.totalItems),
        el('td', String(tr.due)),
      );
    }
    wrap.append(table);

    if ((diagResults.formA || diagResults.formB) && diagnosticTvm?.diagnostic?.strands && v4Addons && typeof v4Addons.buildDiagnosticGrowthSvg === 'function') {
      const chartCard = el('div', undefined, 'pae-diag-growth-wrap');
      chartCard.append(
        el('p', 'Diagnostic Pre → Post Strand Growth (Form A → Form B)', 'pae-diag-growth-title'),
        v4Addons.buildDiagnosticGrowthSvg(document, diagnosticTvm.diagnostic.strands, diagResults.formA, diagResults.formB)
      );
      wrap.append(chartCard);
    }

    const disc = el('p', t('waitlistSlipDisclaimer', 'Independent self-study practice summary only. Does not replace official placement, attendance, or exam scores.') + ' Verification code: ' + slipJson.verificationCode, 'slip-print-disclaimer');
    wrap.append(disc);
    sheet.replaceChildren(wrap);
  }

  function practiceTimeSummary(d) {
    return d.totalMinutes + ' min total · ' + d.activeMinutes + ' min active · ' + d.timerMinutes +
      ' min timer · ' + (d.mins - d.timerMinutes) + ' min self-reported · ' + d.sessions + (d.sessions === 1 ? ' log entry' : ' log entries');
  }
  function requestPrivateCopy(leaving = false) {
    const prompt = $('pae-private-file');
    const toGuide = leaving === true;
    $('private-leave-note').hidden = $('private-leave').hidden = !toGuide;
    prompt.setAttribute('aria-describedby', toGuide ? 'private-leave-note private-file-note' : 'private-file-note');
    if (toGuide) $('private-leave').href = buildGuidedReturnHref();
    else $('private-leave').removeAttribute('href');
    $('include-private-text').checked = false;
    if (typeof prompt.showModal === 'function') prompt.showModal();
    else {
      prompt.setAttribute('open', '');
      $('cancel-private-file').focus();
    }
  }
  function closePrivateCopyPrompt() {
    const prompt = $('pae-private-file');
    if (typeof prompt.close === 'function') prompt.close();
    else prompt.removeAttribute('open');
  }
  function save(includeText = false) {
    const link = el('a');
    try {
      // An unopened interview tab has no current answer to write back.
      if (includeText && mountedStudioTabs.has('tab-career')) saveCurrentNmrcStar();
      const payload = { pack: pack.id, marks, spoken };
      if (hasExercises()) payload.practice = exerciseProgress;
      refreshStudyDay();
      if (today.items.length || today.seconds) payload.today = today;
      if (uiLang && uiLang !== 'en') payload.uiLang = uiLang;
      if (Object.keys(credMarks).length) payload.credMarks = credMarks;
      if (Object.keys(spacedReview).length) payload.spacedReview = spacedReview;
      if (Object.keys(esolDone).length) payload.esolDone = esolDone;
      if (Object.keys(diglitDone).length) payload.diglitDone = diglitDone;
      if (Object.keys(casasMarks).length) payload.casasMarks = casasMarks;
      if (Object.keys(readingDone).length) payload.readingDone = readingDone;
      if (Object.keys(writingDone).length) payload.writingDone = writingDone;
      if (includeText && hisetDraft.trim() && activeHisetPrompt) {
        payload.hisetPromptId = activeHisetPrompt.id;
        payload.hisetDraft = hisetDraft;
      }
      if (includeText && Object.keys(hisetRubric).length) payload.hisetRubric = hisetRubric;
      if (includeText && Object.keys(nmrcNotes).length) payload.nmrcNotes = nmrcNotes;
      if (studyLog.length) {
        const knownTracks = new Set(Array.from($('log-track').options, option => option.value));
        payload.studyLog = includeText ? studyLog : studyLog.map(({ date, track, minutes, source }) => ({
          date, track: knownTracks.has(track) ? track : 'Learning Lab', minutes, source
        }));
      }
      if (includeText && learnerCode) payload.learnerCode = learnerCode;
      if (Object.keys(rpDone).length) payload.rpDone = rpDone;
      if (Object.keys(shadowDone).length) payload.shadowDone = shadowDone;
      if (Object.keys(signMarks).length) payload.signMarks = signMarks;
      if (Object.keys(cmMarks).length) payload.cmMarks = cmMarks;
      if (lastHisetExam) payload.lastHisetExam = lastHisetExam;
      if (Object.keys(prelitDrillMarks).length) payload.prelitDrillMarks = prelitDrillMarks;
      const savedDigLitScores = {};
      for (const [k, sc] of Object.entries(diglitScores)) {
        if (sc && (sc.correct || Object.keys(sc.answers).length)) savedDigLitScores[k] = sc;
      }
      if (Object.keys(savedDigLitScores).length) payload.diglitScores = savedDigLitScores;
      if (diagResults.formA || diagResults.formB) payload.diagResults = diagResults;
      if (Object.keys(checkDrafts).length) payload.checkDrafts = checkDrafts;
      if (Object.keys(reviewNotes).length) payload.reviewNotes = reviewNotes;
      if (Object.keys(assignedUnitDone).length) payload.assignedUnitDone = assignedUnitDone;
      if (activeAssignedPlaylist) payload.assignedPlaylistCode = activeAssignedPlaylist.shareCode;
      const guided = guidedCtrl?.getState();
      if (hasGuidedPosition(guided)) {
        payload.guided = {
          activePathId: guided.activePathId, lessonIndexByPath: guided.lessonIndexByPath,
          activeStepIndex: guided.activeStepIndex, stepIndexByPath: guided.stepIndexByPath,
          completedLessonIds: guided.completedLessonIds,
        };
      }
      if (viewMode === 'coach') payload.viewMode = 'coach';
      if (document.documentElement.dataset.udlSrQuiet === '1') payload.srQuiet = true;
      if (prelitAudioFirst) payload.prelitAudioFirst = true;
      if (Object.keys(lessonsDone).length) payload.lessonsDone = lessonsDone;
      if (Object.keys(storiesDone).length) payload.storiesDone = storiesDone;
      if (Object.keys(vocabMastered).length) payload.vocabMastered = vocabMastered;
      if (totalActiveSeconds() > 0) {
        const cleanActive = {};
        for (const k of ACTIVE_TRACK_KEYS) {
          const sec = Math.max(0, Math.floor(Number(activeTimeByTrack[k]) || 0));
          if (sec > 0) cleanActive[k] = sec;
        }
        if (Object.keys(cleanActive).length) payload.activeTimeByTrack = cleanActive;
      }
      const seed = JSON.stringify(payload).replace(/</g, '\\u003c');
      const marker = '<script id="pae-start" type="application/json">{}<\/script>';
      if (!template.includes(marker)) throw Error('Offline template unavailable');
      // A dollar sign in a learner's writing must remain literal in the saved file.
      const html = template.replace(marker, () => marker.replace('{}', () => seed));
      link.href = URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' }));
      link.download = 'AlloFlow-study-' + todayIso() + '.html';
      document.body.append(link);
      link.click();
      announcePolite(t('privateFile'));
      return true;
    } catch (_) {
      notify('This browser could not save the file. Print your scorecard or use another browser.');
      return false;
    } finally {
      link.remove();
      if (link.href) setTimeout(() => URL.revokeObjectURL(link.href), 5000);
    }
  }

  function clearAllSession(opts = {}) {
    const nextStudent = Boolean(opts && opts.nextStudent);
    slipVisit = newSlipVisit();
    for (const map of Object.values(exerciseProgress)) {
      for (const id of Object.keys(map)) delete map[id];
    }
    today = { date: todayIso(), items: [], seconds: 0 };
    if ($('pae-private-file').hasAttribute('open')) closePrivateCopyPrompt();
    $('pae-activity-return')?.remove();
    $('pae-settings').open = false;
    $('reset-check').hidden = true;
    $('clear').setAttribute('aria-expanded', 'false');
    $('log-track').selectedIndex = 0;
    $('include-private-text').checked = false;
    lastOverlayTrigger = lastOverlayTriggerLocator = null;
    for (const field of document.querySelectorAll('select')) {
      if (!['ui-lang', 'log-track'].includes(field.id)) field.selectedIndex = 0;
    }
    for (const field of document.querySelectorAll('textarea, input:not([type]), input[type="text"], input[type="search"], input[type="file"], input[type="password"], input[type="email"], input[type="tel"]')) {
      field.value = '';
    }
    if (nextStudent && /^https?:$/.test(location.protocol)) {
      // A preview may disallow history edits. Cleanup must still run.
      try {
        const cleanUrl = new URL(location.href);
        cleanUrl.hash = '';
        for (const key of ['goal', 'tour', 'activity', 'lesson', 'playlist', 'lang', 'theme', 'large', 'quiet']) cleanUrl.searchParams.delete(key);
        history.replaceState(null, '', cleanUrl.href);
        lastLocationSearch = location.search;
      } catch (_) {}
    }
    stopTimer();
    stopHisetTimer();
    stopHisetExamTimer();
    releaseAudio();
    cleanupV4Engines({ reset: true, nextStudent });
    try { window.speechSynthesis?.cancel?.(); } catch (_) {}
    if ($('mic-note')) $('mic-note').textContent = '';
    if ($('rp-mic-note')) $('rp-mic-note').textContent = '';
    timerSeconds = 0;
    updateTimerDisplay();
    activeHisetPrompt = hisetWriting?.prompts?.[0] || null;
    activeTransCat = 'claim';
    hisetSecondsLeft = (activeHisetPrompt?.suggestedMinutes || 45) * 60;
    updateHisetTimerDisplay();
    Object.keys(marks).forEach(id => delete marks[id]);
    Object.keys(credMarks).forEach(id => delete credMarks[id]);
    Object.keys(spacedReview).forEach(id => delete spacedReview[id]);
    spacedSeq = 0;
    lastDiagReview = null;
    resetConfidenceBar(false);
    Object.keys(esolDone).forEach(id => delete esolDone[id]);
    Object.keys(diglitDone).forEach(id => delete diglitDone[id]);
    Object.keys(casasMarks).forEach(id => delete casasMarks[id]);
    Object.keys(readingDone).forEach(id => delete readingDone[id]);
    Object.keys(writingDone).forEach(id => delete writingDone[id]);
    Object.keys(hisetRubric).forEach(id => delete hisetRubric[id]);
    Object.keys(nmrcNotes).forEach(id => delete nmrcNotes[id]);
    Object.keys(rpDone).forEach(id => delete rpDone[id]);
    Object.keys(shadowDone).forEach(id => delete shadowDone[id]);
    Object.keys(signMarks).forEach(id => delete signMarks[id]);
    Object.keys(cmMarks).forEach(id => delete cmMarks[id]);
    Object.keys(sbEmailVerdicts).forEach(id => delete sbEmailVerdicts[id]);
    Object.keys(sbReplyAnswers).forEach(id => delete sbReplyAnswers[id]);
    Object.keys(sbFileFolders).forEach(id => delete sbFileFolders[id]);
    Object.keys(sbRenameAnswers).forEach(id => delete sbRenameAnswers[id]);
    Object.keys(prelitDrillMarks).forEach(id => delete prelitDrillMarks[id]);
    Object.keys(diglitScores).forEach(id => delete diglitScores[id]);
    Object.keys(reviewNotes).forEach(id => delete reviewNotes[id]);
    Object.keys(lessonsDone).forEach(id => delete lessonsDone[id]);
    Object.keys(storiesDone).forEach(id => delete storiesDone[id]);
    Object.keys(vocabMastered).forEach(id => delete vocabMastered[id]);
    lastResumePrint = null;
    for (const k of ACTIVE_TRACK_KEYS) activeTimeByTrack[k] = 0;
    activeQuickLesson = null;
    shadowCatFilter = pbCatFilter = prelitSignFilter = signsCatFilter = cmTopicFilter = tvmCatFilter = 'all';
    signsMode = 'study';
    pbLangManual = prelitGlossManual = wlWelcomeLangManual = false;
    setPrelitGloss(defaultPrelitGloss(nextStudent ? 'en' : uiLang));
    activePlaylistId = diagnosticTvm?.cohortPlaylists?.[0]?.id || '';
    customPlaylistUnitIds = null;
    activeQuickLessonIsCred = false;
    activeStudyPaused = false;
    lastActivityTs = Date.now();
    updateActiveTimerPill();
    $('custom-min').value = '';
    Object.keys(assignedUnitDone).forEach(id => delete assignedUnitDone[id]);
    diagResults.formA = null;
    diagResults.formB = null;
    delete checkDrafts.formA;
    delete checkDrafts.formB;
    closeCheck();
    hisetExam = null;
    lastHisetExam = null;
    resetHisetExamView();
    if ($('hiset-calc-display')) $('hiset-calc-display').value = '0';
    if ($('hiset-calc-note')) $('hiset-calc-note').textContent = '';
    renderDiagnosticResults();
    prelitDrillIdx = 0;
    if (prelitAudioFirst) setPrelitAudioFirst(false, { silent: true });
    if (mountedStudioTabs.has('tab-esol')) renderPrelitDrillStage();
    if (mountedStudioTabs.has('tab-hours')) renderTvmTable();
    else if ($('tvm-total-hours') && diagnosticTvm?.tvmCatalog?.units) {
      $('tvm-total-hours').textContent = '0 of ' + diagnosticTvm.tvmCatalog.units.length + ' units reviewed';
    }
    activeAssignedPlaylist = null;
    renderAssignedPlaylistBanner();
    if (mountedStudioTabs.has('tab-hours')) {
      clearRollupData(true);
      renderPlaylistDrawer();
    }
    if (mountedStudioTabs.has('tab-diglit')) {
      clearJobSandboxForm();
      resetDigLitTypingSandbox();
    }
    pbSearchQuery = '';
    if ($('pb-search')) $('pb-search').value = '';
    renderPhrasebookGrid();
    tapSpeakCat = 'school';
    tapSpeakLangManual = false;
    tapSpeakLang = uiLang === 'en' ? 'fr' : uiLang;
    if ($('tap-speak-lang')) $('tap-speak-lang').value = tapSpeakLang;
    if (mountedStudioTabs.has('tab-esol')) renderTapSpeakCards();
    chooseCivicsVersion('general', false);
    clearQuickFind({ keepFocus: false });
    if ($('sb-pw-input')) {
      $('sb-pw-input').value = '';
      if (mountedStudioTabs.has('tab-diglit')) evaluatePracticePassword('');
    }
    hisetDraft = '';
    if (mountedStudioTabs.has('tab-hiset') && activeHisetPrompt) {
      $('hiset-prompt-select').value = activeHisetPrompt.id;
      renderTransitionBank();
    }
    nmrcSectorFilter = 'all';
    activeNmrcQ = nmrc?.questions?.[0] || null;
    activeCasasDoc = casasDocs?.documents?.[0] || null;
    activeRp = esolRoleplays?.roleplays?.[0] || null;
    if ($('hiset-draft')) $('hiset-draft').value = '';
    for (const cb of document.querySelectorAll('#hiset-rubric-list input[type="checkbox"]')) cb.checked = false;
    studyLog = [];
    learnerCode = '';
    if ($('learner-code')) $('learner-code').value = '';
    if ($('log-note')) $('log-note').value = '';
    spoken = null;
    pack = bank[0];
    credPack = credentials[0] || null;
    esolFilter = 'all';
    civicsDeckFilter = 'all';
    readingIdx = 0;
    writingIdx = 0;
    n400Filter = 'all';
    casasEflFilter = 'all';
    diglitAreaFilter = 'all';
    rpTurnIdx = 0;
    rpPickedId = null;
    sbEmailIdx = 0;
    signsQuizIdx = 0;
    renderWaitlist();
    if ($('waitlist-result')) $('waitlist-result').textContent = '';
    if ($('waitlist-body')) $('waitlist-body').hidden = true;
    if ($('waitlist-toggle')) {
      $('waitlist-toggle').setAttribute('aria-expanded', 'false');
      $('waitlist-toggle').textContent = t('waitlistOpen', 'Open Waitlist Self-Study');
    }
    $('printed').replaceChildren();
    printMode = 'scorecard';
    if (mountedStudioTabs.has('tab-hours')) renderWaitlistSummarySlip();
    else renderTodaysGoalAndMilestones();
    $('review').replaceChildren();
    $('result').textContent = '';
    if (mountedStudioTabs.has('tab-casas')) {
      renderCasasFilters();
      renderCasasList();
    }
    renderCasasStage();
    if (mountedStudioTabs.has('tab-uscis')) {
      setUscisTab('civics');
      renderN400Filters();
      renderN400List();
      renderReadingCard();
      renderWritingCard();
    }
    if (mountedStudioTabs.has('tab-hiset')) renderHisetPrompt();
    else updateHisetAnalysis();
    renderNmrcSelector();
    renderNmrcStage();
    if (mountedStudioTabs.has('tab-esol')) {
      setPrelitTab('alpha');
      if (!nextStudent) {
        renderPrelitSightWords();
        renderPrelitSigns();
      }
      renderRoleplayList();
      renderRoleplayStage();
      renderShadowDrills();
    }
    if (mountedStudioTabs.has('tab-diglit')) {
      setSandboxTab('email');
      renderEmailSandbox();
      renderReplyBuilder();
      renderFileOrganizer();
    }
    if (mountedStudioTabs.has('tab-career')) {
      renderRoadSigns();
      renderClinicalMath();
    }
    for (const det of document.querySelectorAll('details.pae-more-tools')) det.open = false;
    setProjectorMode(false, { silent: true });
    if (directorTourActive) stopDirectorTour();
    activeGoalId = '';
    focusGoalMode = false;
    if ($('goal-launchers')) {
      for (const card of $('goal-launchers').querySelectorAll('.launcher-card.is-selected-goal')) {
        card.classList.remove('is-selected-goal');
      }
    }
    applyGoalFocusUi();
    setColorTheme('light', { silent: true });
    setReadingRuler(false, { silent: true });
    setDyslexiaSpacing(false, { silent: true });
    setLargeText(false, { silent: true });
    if (nextStudent) {
      applyQuietComfort?.(false);
      $('auto').checked = !isReaderQuietActive();
      applyUiLang('en');
    }
    if (qlVisualMathCtrl && typeof qlVisualMathCtrl.reset === 'function') {
      try { qlVisualMathCtrl.reset(); } catch (_) {}
    }
    setPaeViewMode('learner', { silent: true });
    home();
    setStudioTab('tab-dashboard', { scrollTop: true });
    renderHoursTracker();
    updateSaveButtonLabels();
    if (nextStudent) $('title').focus({ preventScroll: true });
    notify(nextStudent
      ? t('nextStudentCleared', 'Screen cleared for the next student.')
      : 'This session is clear. Previously saved files are unchanged.');
  }

  // ==================== EVENT WIRING ====================
  $('print').onclick = () => { printMode = 'scorecard'; printSheet(); window.print(); };
  if ($('waitlist-slip-print-btn')) {
    $('waitlist-slip-print-btn').onclick = () => {
      printMode = 'slip';
      printWaitlistSummarySlip();
      window.print();
    };
  }
  if ($('waitlist-slip-export-json-btn')) {
    $('waitlist-slip-export-json-btn').onclick = exportWaitlistSlipJson;
  }
  if ($('dashboard-vocab-open-btn')) {
    $('dashboard-vocab-open-btn').onclick = () => {
      setStudioTab('tab-esol', { scrollTop: false });
      $('vocab-flashcard-lab')?.scrollIntoView?.({ behavior: 'auto', block: 'start' });
      $('vocab-flashcards-title')?.focus?.({ preventScroll: true });
    };
  }
  if ($('dashboard-slip-open-btn')) {
    $('dashboard-slip-open-btn').onclick = () => {
      setStudioTab('tab-hours', { scrollTop: false });
      renderWaitlistSummarySlip();
      if ($('waitlist-slip-card') && typeof $('waitlist-slip-card').scrollIntoView === 'function') {
        $('waitlist-slip-card').scrollIntoView({ behavior: 'auto', block: 'start' });
      }
      if ($('waitlist-slip-title') && typeof $('waitlist-slip-title').focus === 'function') {
        $('waitlist-slip-title').focus({ preventScroll: true });
      }
    };
  }
  window.addEventListener('beforeprint', () => {
    if (document.body && document.body.classList.contains('pae-printing-packet')) return;
    if (printMode === 'slip') printWaitlistSummarySlip();
    else if (printMode === 'cert') printMilestoneCertificate();
    else if (printMode === 'resume' && lastResumePrint) printCareerResumeDraft(lastResumePrint.draft, lastResumePrint.mode);
    else if (printMode === 'officeholders') printUscisOfficeholdersCard();
    else if (printMode === 'civics') printCivicsGroup();
    else printSheet();
  });
  if ($('uscis-officeholders-print-btn')) {
    $('uscis-officeholders-print-btn').onclick = () => {
      printMode = 'officeholders';
      printUscisOfficeholdersCard();
      window.print();
    };
  }
  if ($('milestone-cert-print-btn')) {
    $('milestone-cert-print-btn').onclick = () => {
      printMode = 'cert';
      printMilestoneCertificate();
      window.print();
    };
  }
  if ($('goal-focus-toggle')) {
    $('goal-focus-toggle').onclick = () => {
      if (!activeGoalId) activeGoalId = 'english';
      focusGoalMode = !focusGoalMode;
      applyGoalFocusUi();
    };
  }
  if ($('goal-launchers')) {
    for (const card of $('goal-launchers').querySelectorAll('.launcher-card[data-goal-id]')) {
      card.addEventListener('click', () => selectStudyGoal(card.dataset.goalId, { silent: true }));
    }
  }
  $('tour-example').onclick = () => {
    const target = document.querySelector('.is-tour-highlight');
    if (!target || target.closest('[hidden]')) renderDirectorTourStep();
    placeTourExample(true);
  };
  window.addEventListener('resize', () => {
    if (directorTourActive && document.activeElement === $('director-tour-title')) placeTourExample();
  });
  if ($('tour-prev')) $('tour-prev').onclick = () => { directorTourStep -= 1; renderDirectorTourStep(); };
  if ($('tour-next')) $('tour-next').onclick = () => {
    if (directorTourStep >= DIRECTOR_TOUR_STOPS.length - 1) stopDirectorTour();
    else { directorTourStep += 1; renderDirectorTourStep(); }
  };
  if ($('tour-exit')) $('tour-exit').onclick = stopDirectorTour;
  window.addEventListener('afterprint', () => { printMode = 'scorecard'; });
  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
    if (!event.target.closest?.('#pae-return-guided, #pae-guided-lang-return, #pae-activity-return')) return;
    if (!hasAnySavedWork({ practiceOnly: true })) return;
    event.preventDefault();
    stopPlayback();
    requestPrivateCopy(true);
  });
  $('private-leave').onclick = closePrivateCopyPrompt;
  $('save').onclick = $('save-bottom').onclick = requestPrivateCopy;
  $('cancel-private-file').onclick = closePrivateCopyPrompt;
  $('confirm-private-file').onclick = () => {
    if (!$('pae-private-file').hasAttribute('open')) return;
    const includeText = $('include-private-text').checked;
    const leaving = !$('private-leave').hidden;
    $('include-private-text').checked = false;
    // Let the learner check a download before deliberately leaving this tab.
    if (save(includeText) && leaving) $('private-leave').focus();
    else closePrivateCopyPrompt();
  };
  $('pae-end-visit').hidden = !sharedVisit;
  $('clear-log-only').hidden = sharedVisit;
  $('pae-end-visit').onclick = $('clear-hours').onclick = () => clearAllSession({ nextStudent: true });
  if (sharedVisit) {
    for (const input of document.querySelectorAll('input,textarea,select')) input.setAttribute('autocomplete', 'off');
  }
  if ($('pae-next-student-btn')) {
    $('pae-next-student-btn').onclick = () => clearAllSession({ nextStudent: true });
  }
  if ($('pae-projector-btn')) {
    $('pae-projector-btn').onclick = () => setProjectorMode(!projectorMode);
  }
  if ($('pae-projector-exit-btn')) {
    $('pae-projector-exit-btn').onclick = () => {
      setProjectorMode(false);
      $('pae-projector-btn')?.focus?.();
    };
  }
  $('clear').onclick = () => {
    revealAncestorDetails($('clear'));
    $('reset-check').hidden = !$('reset-check').hidden;
    $('clear').setAttribute('aria-expanded', String(!$('reset-check').hidden));
    if (!$('reset-check').hidden) $('keep').focus();
  };
  $('keep').onclick = () => {
    $('reset-check').hidden = true;
    $('clear').setAttribute('aria-expanded', 'false');
    $('clear').focus();
  };
  $('reset').onclick = clearAllSession;
  $('retry').onclick = () => practice({ missed: true });
  if ($('spaced-review-btn')) $('spaced-review-btn').onclick = () => practice({ due: true });
  if ($('confidence-bar')) {
    for (const btn of $('confidence-bar').querySelectorAll('button[data-confidence]')) {
      btn.onclick = () => setConfidenceChoice(btn.dataset.confidence);
    }
  }
  $('topic-list').onchange = () => { $('topic-name').textContent = $('topic-list').value; };
  $('topic-set').onclick = () => practice({ topic: $('topic-list').value });
  $('oral10').onclick = $('uscis-launch-10').onclick = () => interview(10);
  $('oral20').onclick = $('uscis-launch-20').onclick = () => interview(20);
  $('uscis-jump-interview').onclick = () => jumpToQuickFindSection('tab-uscis', 'uscis-officer-title', { scrollId: 'uscis-mock-officer' });
  $('uscis-jump-officials').onclick = () => jumpToQuickFindSection('tab-uscis', 'uscis-officeholders-title', { scrollId: 'uscis-maine-officeholders' });
  for (const [selector, check] of civicsSelectors) {
    $(selector).onchange = () => chooseCivicsVersion($(selector).value, civicsSpecial);
    $(check).onchange = () => chooseCivicsVersion(civicsVersion, $(check).checked);
  }
  $('home').onclick = $('done').onclick = $('esol-back').onclick = $('esol-done-btn').onclick = $('diglit-back').onclick = $('diglit-done-btn').onclick = () => home({ restoreFocus: true });
  if ($('ql-back')) $('ql-back').onclick = () => home({ restoreFocus: true });
  if ($('ql-done-btn')) $('ql-done-btn').onclick = () => home({ restoreFocus: true });
  if ($('pae-start-tour-btn')) {
    $('pae-start-tour-btn').onclick = () => {
      const trigger = $('pae-settings')?.open ? $('pae-settings-label') : $('pae-start-tour-btn');
      if ($('pae-settings')) $('pae-settings').open = false;
      startDirectorTour(0, trigger);
    };
  }
  if ($('rp-record-btn')) {
    $('rp-record-btn').onclick = () => {
      toggleShadowRecord('roleplay', $('rp-mic-note'), $('rp-record-btn'), $('rp-play-mine'), $('rp-clear-mine'));
    };
  }
  $('check').onclick = $('reveal').onclick = feedback;
  $('advance').onclick = () => advance();
  $('got-it').onclick = () => advance(true);
  $('again').onclick = () => advance(false);
  $('hear-question').onclick = () => {
    const item = round && round.items && round.items[round.index];
    const rate = Number($('pace')?.value) || 1;
    if (round?.oral && item) {
      return playGuidedAudioUrl(civicRecording(item.recording), item.prompt, 'en', rate, 'stop-speech', 'voice-note');
    }
    if (round && !round.oral && item && item.id) {
      const mcqUrl = './pae_bridge_audio/mcq-' + String(item.id).replace(/[^a-z0-9_-]/gi, '') + '.mp3';
      playGuidedAudioUrl(mcqUrl, item.prompt || $('prompt').textContent, 'en', rate, 'stop-speech', 'voice-note');
      return;
    }
    speak($('prompt').textContent);
  };
  $('hear-options').onclick = () => speak(Array.from($('options').children, node => (node.querySelector('label') || node).textContent).join('. '));
  $('hear-answer').onclick = () => {
    const item = round?.items?.[round.index];
    if (round?.oral && item) return playGuidedAudioUrl(civicRecording(item.recording, true), item.answer, 'en', Number($('pace').value), 'stop-speech', 'voice-note');
    speak($('model').textContent + ' ' + ($('choice-why') && !$('choice-why').hidden ? $('choice-why').textContent + ' ' : '') + $('why').textContent);
  };
  for (const stopId of ['stop-speech', 'esol-stop', 'casas-audio-stop', 'uscis-audio-stop', 'nmrc-audio-stop', 'rp-audio-stop', 'pb-audio-stop', 'prelit-audio-stop', 'signs-audio-stop', 'cm-audio-stop', 'diag-audio-stop', 'hiset-write-audio-stop', 'hiset-exam-audio-stop', 'diglit-audio-stop', 'pps-audio-stop', 'cred-exam-audio-stop', 'ql-audio-stop', 'pron-audio-stop', 'sg-audio-stop', 'ra-audio-stop', 'vocab-audio-stop', 'casas-listen-audio-stop', 'hiset-lab-audio-stop']) {
    if ($(stopId)) $(stopId).onclick = stopPlayback;
  }
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || event.defaultPrevented) return;
    const target = event.target;
    const tag = target && target.tagName ? String(target.tagName).toUpperCase() : '';
    if (tag === 'SELECT' || (target && typeof target.closest === 'function' && target.closest('dialog[open]'))) return;
    const hasActiveStudyAudio = Boolean(
      utterance ||
      companionAudio ||
      companionAudioSource ||
      companionAudioContext ||
      (clip && !clip.paused) ||
      (shadowClip && !shadowClip.paused) ||
      (typeof window.speechSynthesis === 'object' && window.speechSynthesis && window.speechSynthesis.speaking)
    );
    if (hasActiveStudyAudio) {
      stopPlayback();
      for (const sim of [rpVoiceSim, nmrcVoiceSim, n400VoiceSim]) {
        if (sim && typeof sim.stopPlayback === 'function') {
          try { sim.stopPlayback(); } catch (_) {}
        }
      }
      return;
    }
    for (const sim of [rpVoiceSim, nmrcVoiceSim, n400VoiceSim]) {
      if (sim && typeof sim.stopPlayback === 'function') {
        try { sim.stopPlayback(); } catch (_) {}
      }
    }
    if (directorTourActive) {
      stopDirectorTour();
      return;
    }
    if (projectorMode) {
      setProjectorMode(false);
      $('pae-projector-btn')?.focus?.();
      return;
    }
    if ($('reset-check') && !$('reset-check').hidden) {
      $('reset-check').hidden = true;
      $('clear')?.setAttribute('aria-expanded', 'false');
      $('clear')?.focus?.();
      return;
    }
    if ($('pae-settings')?.open) {
      $('pae-settings').open = false;
      $('pae-settings-label')?.focus?.();
      return;
    }
    const openOverlay = ['quick-lesson-view', 'lesson', 'esol-view', 'diglit-view', 'summary']
      .find(id => $(id) && !$(id).hidden);
    if (openOverlay) {
      home({ restoreFocus: true });
    }
  });
  $('record').onclick = record;
  $('replay').onclick = async () => {
    if (!clip) return;
    stopPlayback();
    try {
      clip.currentTime = 0;
      clip.onended = () => { $('stop-speech').hidden = true; };
      $('stop-speech').hidden = false;
      await clip.play();
    } catch (_) {
      $('stop-speech').hidden = true;
      $('mic-note').textContent = 'Playback failed. Compare your answer on your own.';
    }
  };
  $('discard').onclick = () => {
    stopPlayback();
    forgetClip();
    $('mic-note').textContent = 'Audio deleted.';
    (round.checked ? $('verdict') : $('record')).focus();
  };

  // USCIS 4-Part Suite controls
  for (const btn of $('uscis-tabs').children) {
    btn.onclick = () => setUscisTab(btn.dataset.uscisTab);
  }
  $('reading-play-normal').onclick = () => {
    const card = uscisPrep?.readingSentences?.[readingIdx];
    if (card) speakOrPlayAudio('uscis-read-' + card.id, card.sentence, 1, 'uscis-audio-stop', 'uscis-audio-note');
  };
  $('reading-play-slow').onclick = () => {
    const card = uscisPrep?.readingSentences?.[readingIdx];
    if (card) speakOrPlayAudio('uscis-read-' + card.id, card.sentence, 0.75, 'uscis-audio-stop', 'uscis-audio-note');
  };
  $('reading-mark-done').onclick = () => {
    const card = uscisPrep?.readingSentences?.[readingIdx];
    if (!card) return;
    readingDone[card.id] = true;
    renderReadingCard();
    updateSaveButtonLabels();
  };
  $('reading-prev').onclick = () => {
    const len = uscisPrep.readingSentences.length;
    readingIdx = (readingIdx - 1 + len) % len;
    renderReadingCard();
  };
  $('reading-next').onclick = () => {
    readingIdx = (readingIdx + 1) % uscisPrep.readingSentences.length;
    renderReadingCard();
  };
  $('writing-play-normal').onclick = () => {
    const item = uscisPrep?.writingSentences?.[writingIdx];
    if (item) speakOrPlayAudio('uscis-write-' + item.id, item.sentence, 1, 'uscis-audio-stop', 'uscis-audio-note');
  };
  $('writing-play-slow').onclick = () => {
    const item = uscisPrep?.writingSentences?.[writingIdx];
    if (item) speakOrPlayAudio('uscis-write-' + item.id, item.sentence, 0.75, 'uscis-audio-stop', 'uscis-audio-note');
  };
  $('writing-prev').onclick = () => {
    const len = uscisPrep.writingSentences.length;
    writingIdx = (writingIdx - 1 + len) % len;
    renderWritingCard();
  };
  $('writing-next').onclick = () => {
    writingIdx = (writingIdx + 1) % uscisPrep.writingSentences.length;
    renderWritingCard();
  };
  $('dictation-check').onclick = checkDictation;
  $('dictation-clear').onclick = () => {
    $('dictation-input').value = '';
    $('dictation-diff').hidden = true;
    $('dictation-input').focus();
  };

  // CASAS Authentic Docs controls
  $('casas-play-normal').onclick = () => {
    if (activeCasasDoc) speakOrPlayAudio('casas-' + activeCasasDoc.id, activeCasasDoc.audioScript, 1, 'casas-audio-stop', 'casas-audio-note');
  };
  $('casas-play-slow').onclick = () => {
    if (activeCasasDoc) speakOrPlayAudio('casas-' + activeCasasDoc.id, activeCasasDoc.audioScript, 0.75, 'casas-audio-stop', 'casas-audio-note');
  };
  $('casas-toggle-transcript').onclick = () => {
    const show = $('casas-audio-transcript').hidden;
    $('casas-audio-transcript').hidden = !show;
    $('casas-toggle-transcript').setAttribute('aria-expanded', String(show));
    $('casas-toggle-transcript').textContent = show ? t('hideTranscript', 'Hide transcript') : t('showTranscript', 'Show transcript');
  };

  // HiSET Essay Timer & Print
  $('hiset-timer-toggle').onclick = () => {
    if (hisetTimerId) {
      stopHisetTimer();
    } else {
      hisetTimerId = setInterval(() => {
        if (directorTourActive) return;
        if (hisetSecondsLeft > 0) {
          hisetSecondsLeft -= 1;
          updateHisetTimerDisplay();
        } else {
          stopHisetTimer();
          notify('45-minute essay practice timer finished. Review your 6-point rubric check!');
        }
      }, 1000);
      $('hiset-timer-toggle').textContent = 'Pause timer';
    }
  };
  $('hiset-timer-reset').onclick = () => {
    stopHisetTimer();
    hisetSecondsLeft = (activeHisetPrompt?.suggestedMinutes || 45) * 60;
    updateHisetTimerDisplay();
  };
  $('hiset-print-draft').onclick = downloadHisetEssayPrintable;

  // NMRC Job Interview controls
  $('nmrc-q-select').onchange = () => {
    saveCurrentNmrcStar();
    activeNmrcQ = nmrc.questions.find(q => q.id === $('nmrc-q-select').value) || visibleNmrcQuestions()[0];
    renderNmrcStage();
  };
  $('nmrc-prev').onclick = () => {
    saveCurrentNmrcStar();
    const vis = visibleNmrcQuestions();
    const idx = Math.max(0, vis.findIndex(q => q.id === activeNmrcQ?.id));
    activeNmrcQ = vis[(idx - 1 + vis.length) % vis.length];
    renderNmrcSelector();
    renderNmrcStage();
  };
  $('nmrc-next').onclick = () => {
    saveCurrentNmrcStar();
    const vis = visibleNmrcQuestions();
    const idx = Math.max(0, vis.findIndex(q => q.id === activeNmrcQ?.id));
    activeNmrcQ = vis[(idx + 1) % vis.length];
    renderNmrcSelector();
    renderNmrcStage();
  };
  const playNmrcQuestion = rate => {
    if (!activeNmrcQ) return;
    const nmrcQUrl = './pae_bridge_audio/nmrc-q-' + String(activeNmrcQ.id || '').replace(/[^a-z0-9_-]/gi, '') + '.mp3';
    playGuidedAudioUrl(nmrcQUrl, activeNmrcQ.question, 'en', rate, 'nmrc-audio-stop', 'nmrc-audio-note');
  };
  const playNmrcSampleAnswer = rate => {
    if (!activeNmrcQ) return;
    const nmrcAnsUrl = './pae_bridge_audio/nmrc-ans-' + String(activeNmrcQ.id || '').replace(/[^a-z0-9_-]/gi, '') + '.mp3';
    playGuidedAudioUrl(nmrcAnsUrl, activeNmrcQ.sampleAnswer, 'en', rate, 'nmrc-audio-stop', 'nmrc-audio-note');
  };
  if (v4Addons && typeof v4Addons.createNmrcSpokenMock === 'function') {
    nmrcMockCtrl = v4Addons.createNmrcSpokenMock({
      playQuestionBtn: $('nmrc-play-normal'),
      playQuestionSlowBtn: $('nmrc-play-slow'),
      playAnswerBtn: $('nmrc-hear-ans'),
      playAnswerSlowBtn: $('nmrc-hear-ans-slow'),
      timerBtn: $('nmrc-mock-timer-btn'),
      timerSecEl: $('nmrc-mock-timer-sec'),
      timerBadge: $('nmrc-mock-timer-badge'),
    }, {
      isTourPreview: () => directorTourActive,
      playItemAudio: (url, text, opts) => playGuidedAudioUrl(url, text, 'en', opts?.rate || (opts?.slow ? 0.75 : 1), 'nmrc-audio-stop', 'nmrc-audio-note', opts?.onEnd),
      stopItemAudio: stopPlayback,
      onTimerComplete: () => notify('60-second spoken mock interview timer finished. Great speaking practice!'),
    });
  } else {
    $('nmrc-play-normal').onclick = () => playNmrcQuestion(1);
    $('nmrc-play-slow').onclick = () => playNmrcQuestion(0.75);
    if ($('nmrc-hear-ans')) $('nmrc-hear-ans').onclick = () => playNmrcSampleAnswer(1);
    if ($('nmrc-hear-ans-slow')) $('nmrc-hear-ans-slow').onclick = () => playNmrcSampleAnswer(0.75);
  }
  for (const starId of ['nmrc-star-s', 'nmrc-star-t', 'nmrc-star-a', 'nmrc-star-r']) {
    $(starId).oninput = saveCurrentNmrcStar;
  }
  $('nmrc-sample-toggle').onclick = () => {
    const show = $('nmrc-sample-box').hidden;
    $('nmrc-sample-box').hidden = !show;
    $('nmrc-sample-toggle').setAttribute('aria-expanded', String(show));
    $('nmrc-sample-toggle').textContent = show ? 'Hide sample strong answer' : 'Show sample strong answer';
  };
  $('nmrc-print-prep').onclick = downloadNmrcPrepPrintable;

  // ESOL Waitlist & Filters
  $('waitlist-toggle').onclick = () => {
    const open = $('waitlist-body').hidden;
    $('waitlist-body').hidden = !open;
    $('waitlist-toggle').setAttribute('aria-expanded', String(open));
    $('waitlist-toggle').textContent = open ? t('waitlistClose', 'Close Waitlist Self-Study') : t('waitlistOpen', 'Open Waitlist Self-Study');
  };
  $('waitlist-score-btn').onclick = () => {
    if (!esol) return;
    let right = 0;
    let answered = 0;
    esol.placementFinder.forEach(q => {
      const picked = $('waitlist-quiz').querySelector('input[name="wl-' + q.id + '"]:checked');
      if (picked) {
        answered += 1;
        if (Number(picked.value) === q.answerIndex) right += 1;
      }
    });
    if (answered < esol.placementFinder.length) {
      $('waitlist-result').textContent = 'Answer all 5 self-check questions first (' + answered + ' of 5 answered).';
      return;
    }
    const level = Math.max(1, Math.min(5, right));
    $('waitlist-result').textContent = right + ' of 5 correct. Try the highlighted English lessons below. Only your program can determine placement.';
    esolFilter = 'esol-' + level;
    for (const btn of $('esol-filters').children) btn.setAttribute('aria-pressed', String(btn.dataset.esolFilter === esolFilter));
    renderEsolGrid();
  };
  for (const btn of $('esol-filters').children) {
    btn.onclick = () => {
      esolFilter = btn.dataset.esolFilter;
      for (const b of $('esol-filters').children) b.setAttribute('aria-pressed', String(b === btn));
      renderEsolGrid();
    };
  }
  $('esol-play').onclick = () => activeEsolMod && speakOrPlayAudio('esol-' + activeEsolMod.id, activeEsolMod.passage, Number($('esol-pace').value), 'esol-stop', 'esol-voice-note');
  $('esol-toggle-script').onclick = () => {
    const show = $('esol-transcript').hidden;
    $('esol-transcript').hidden = !show;
    $('esol-toggle-script').textContent = show ? t('hideTranscript', 'Hide transcript') : t('showTranscript', 'Show transcript');
    $('esol-toggle-script').setAttribute('aria-expanded', String(show));
  };
  $('esol-complete-btn').onclick = () => {
    if (!activeEsolMod) return;
    esolDone[activeEsolMod.id] = true;
    home();
  };
  $('diglit-complete-btn').onclick = () => {
    if (!activeDigLitMod) return;
    diglitDone[activeDigLitMod.id] = true;
    home();
  };
  if ($('diglit-cert-btn')) {
    $('diglit-cert-btn').onclick = () => {
      if (activeDigLitMod) downloadNorthstarPracticeCertificate(activeDigLitMod);
    };
  }

  // Learner-controlled practice log
  $('learner-code').oninput = () => { learnerCode = sanitizeCode($('learner-code').value); updateSaveButtonLabels(); };
  $('timer-toggle').onclick = () => {
    if (timerId) {
      stopTimer();
      notify('Session timer paused at ' + $('timer-display').textContent + '.');
    } else {
      timerId = setInterval(() => {
        if (directorTourActive) return;
        timerSeconds += 1;
        if (timerSeconds >= 600 * 60) stopTimer();
        updateTimerDisplay();
      }, 1000);
      $('timer-toggle').textContent = t('stopTimer', 'Stop timer');
    }
  };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && timerId) stopTimer();
  });
  $('timer-log').onclick = () => {
    const mins = Math.floor(timerSeconds / 60);
    if (!mins) return;
    stopTimer();
    if (!logStudyMinutes(mins, $('log-track').value, $('log-note').value || 'Timed study', 'timer')) return;
    timerSeconds %= 60;
    updateTimerDisplay();
    $('log-note').value = '';
  };
  for (const btn of document.querySelectorAll('[data-quick-min]')) {
    btn.onclick = () => {
      $('custom-min').value = btn.dataset.quickMin;
      $('custom-min').focus();
    };
  }
  $('add-custom-min').onclick = () => {
    if (logStudyMinutes($('custom-min').value, $('log-track').value, $('log-note').value || 'Independent practice')) {
      $('log-note').value = '';
      $('custom-min').value = '';
    }
  };
  $('export-csv').onclick = exportPracticeCsv;
  $('print-cert-btn').onclick = downloadLearningRecord;
  $('clear-log-only').onclick = () => {
    stopTimer();
    timerSeconds = 0;
    updateTimerDisplay();
    studyLog = [];
    learnerCode = '';
    $('learner-code').value = '';
    $('log-note').value = '';
    $('log-track').selectedIndex = 0;
    $('custom-min').value = '';
    renderHoursTracker();
    renderTvmTable();
    updateSaveButtonLabels();
    notify('Practice log cleared. Lesson progress, active time and drafts remain.');
  };

  window.speechSynthesis?.addEventListener?.('voiceschanged', refreshVoice);
  window.addEventListener('pagehide', () => { stopTimer(); stopHisetTimer(); stopHisetExamTimer(); releaseAudio(); cleanupV4Engines({ reset: false }); });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      releaseAudio();
      if (round?.oral) $('mic-note').textContent = 'The microphone is off and any clip has been cleared.';
      if ($('rp-mic-note')) $('rp-mic-note').textContent = 'The microphone is off and any voice clip has been cleared.';
    }
  });

  // ==================== v3 UPGRADE 1: 8-TAB GOAL STUDIO & ANCHOR ROUTER ====================
  const STUDIO_TABS = [
    'tab-dashboard', 'tab-esol', 'tab-hiset', 'tab-casas',
    'tab-uscis', 'tab-diglit', 'tab-career', 'tab-hours',
  ];
  const ANCHOR_TO_TAB = {
    dashboard: 'tab-dashboard',
    tracks: 'tab-dashboard',
    'interview-title': 'tab-dashboard',
    'diagnostic-lab': 'tab-dashboard',
    'prelit-lab': 'tab-esol',
    'esol-lab': 'tab-esol',
    'roleplay-lab': 'tab-esol',
    'phrasebook-lab': 'tab-esol',
    'hiset-exam-lab': 'tab-hiset',
    'hiset-v4-calc-lab': 'tab-hiset',
    'hiset-writing-lab': 'tab-hiset',
    'casas-docs-lab': 'tab-casas',
    'casas-v4-sim-lab': 'tab-casas',
    'uscis-suite': 'tab-uscis',
    'diglit-lab': 'tab-diglit',
    'diglit-typing-sandbox': 'tab-diglit',
    'pae-maine-forms-lab': 'tab-diglit',
    'diglit-sandboxes-lab': 'tab-diglit',
    'cred-lab': 'tab-career',
    'career-v4-exams-lab': 'tab-career',
    'road-signs-lab': 'tab-career',
    'clinical-math-lab': 'tab-career',
    'nmrc-interview-lab': 'tab-career',
    'hours-lab': 'tab-hours',
    'pae-takehome-packet': 'tab-hours',
    'tvm-lab': 'tab-hours',
    'playlist-lab': 'tab-hours',
    'waitlist-welcome-card': 'tab-hours',
    'coach-rollup-lab': 'tab-hours',
    'tutor-quick-launch': 'tab-hours',
  };

  const COACH_ANCHORS = new Set(['tvm-lab', 'playlist-lab', 'waitlist-welcome-card', 'coach-rollup-lab', 'tutor-quick-launch']);

  function revealAncestorDetails(node) {
    let cur = node;
    while (cur && cur !== document.body) {
      if (cur.tagName === 'DETAILS') cur.open = true;
      cur = cur.parentElement;
    }
  }

  const mountedStudioTabs = new Set();
  if (typeof window !== 'undefined') {
    window.__paePerf = Object.freeze({
      mountedTabs: () => Array.from(mountedStudioTabs),
      isTabMounted: tabId => mountedStudioTabs.has(tabId),
    });
  }

  function ensureTabMounted(tabId) {
    if (!STUDIO_TABS.includes(tabId)) return false;
    if (mountedStudioTabs.has(tabId)) return false;
    mountedStudioTabs.add(tabId);
    const panel = $(tabId);
    if (panel) panel.dataset.mounted = 'true';
    const mounter = TAB_MOUNTERS[tabId];
    if (typeof mounter === 'function') mounter();
    if (tabId !== 'tab-dashboard' && panel) {
      localizePanel(panel);
      if (tabId === 'tab-esol' && numeracyCtrl && typeof numeracyCtrl.setUiLang === 'function') {
        numeracyCtrl.setUiLang(uiLang);
      }
    }
    return true;
  }

  function setPaeViewMode(mode, opts = {}) {
    viewMode = mode === 'coach' ? 'coach' : 'learner';
    showStudioActivities(false);
    $('studio-return')?.remove();
    if (viewMode === 'coach') {
      ensureTabMounted('tab-hours');
      if (activeStudioTab === 'tab-hours') renderTvmTable();
    }
    document.documentElement.dataset.paeMode = viewMode;
    if (document.body) document.body.dataset.paeMode = viewMode;
    if ($('pae-mode-learner')) $('pae-mode-learner').setAttribute('aria-pressed', String(viewMode === 'learner'));
    if ($('pae-mode-coach')) $('pae-mode-coach').setAttribute('aria-pressed', String(viewMode === 'coach'));
    if (!opts.silent) {
      notify(viewMode === 'coach'
        ? t('coachBannerTitle', 'Teacher / Coach Mode Active')
        : t('viewModeLearner', 'Learner Mode'));
    }
  }

  function studioAnchor(hash) {
    const target = hash.split(/[&?;]/, 1)[0].toLowerCase().replace(/^studio-tab-/, 'tab-');
    if (target === 'tab-diagnostic') return 'diagnostic-lab';
    return STUDIO_TABS.includes(target) || Object.hasOwn(ANCHOR_TO_TAB, target) ? target : '';
  }

  function openStudioAnchor(id) {
    if (COACH_ANCHORS.has(id)) setPaeViewMode('coach', { silent: true });
    if ($('dashboard').hidden) home();
    if (STUDIO_TABS.includes(id)) {
      setStudioTab(id, { scrollTop: true, focusTab: true });
      return;
    }
    setStudioTab(ANCHOR_TO_TAB[id]);
    const target = $(id);
    if (!target) return;
    revealAncestorDetails(target);
    const focus = target.matches('h1, h2, h3, [tabindex]') ? target : target.querySelector('h1, h2, h3');
    target.scrollIntoView?.({ behavior: 'auto', block: 'start' });
    focusAccessibleTarget(focus || target);
  }

  function initViewModeSwitch() {
    setPaeViewMode(viewMode, { silent: true });
    if ($('pae-mode-learner')) {
      $('pae-mode-learner').onclick = () => setPaeViewMode('learner');
    }
    if ($('pae-mode-coach')) {
      $('pae-mode-coach').onclick = () => setPaeViewMode('coach');
    }
    if ($('welcome-diagnostic-link')) {
      $('welcome-diagnostic-link').onclick = showPracticeCheck;
    }
    for (const btn of document.querySelectorAll('[data-coach-jump]')) {
      btn.addEventListener('click', event => {
        const targetId = btn.dataset.coachJump;
        if (!targetId) return;
        event.preventDefault();
        openStudioAnchor(targetId);
      });
    }
  }

  function revealStudioTab() {
    const bar = $('studio-tabs');
    const active = bar?.querySelector('[aria-selected="true"]');
    if (!active || !bar.clientWidth || bar.scrollWidth <= bar.clientWidth) return;
    const track = bar.getBoundingClientRect();
    const tab = active.getBoundingClientRect();
    // Only scroll the tab strip. A station link may have focused a task much farther down.
    if (tab.left < track.left || tab.right > track.right) {
      bar.scrollLeft += (tab.left + tab.right - track.left - track.right) / 2;
    }
  }

  function showStudioAreas(open) {
    $('studio-tabs').classList.toggle('is-expanded-all', open);
    $('studio-areas').setAttribute('aria-expanded', String(open));
    if (!open) revealStudioTab();
  }

  function showStudioActivities(open) {
    const list = $('studio-activity-list');
    const toggle = $('studio-activities');
    toggle.setAttribute('aria-expanded', String(open));
    list.hidden = !open;
    list.replaceChildren();
    if (!open) return;
    showStudioAreas(false);
    const panel = $(activeStudioTab);
    // Use headings from this edition and language, including tools inside closed details.
    const sections = panel.querySelectorAll('h2[id], .pae-gp-heading, #hiset-model-essays-title, #pae-quick-find-label, #prelit-tab-numeracy');
    for (const heading of sections) {
      const title = heading.textContent.trim();
      if (!title || heading.id === 'next-title' || heading.closest('[hidden]')) continue;
      if (viewMode !== 'coach' && heading.closest('.pae-coach-only')) continue;
      const task = button(title, () => {
        showStudioActivities(false);
        $('studio-return')?.remove();
        const math = heading.id === 'prelit-tab-numeracy';
        if (math) setPrelitTab('numeracy');
        // On a short screen the math panel can start a full screen below the phonics introduction.
        const target = math ? $('prelit-numeracy-heading') :
          heading.id === 'pae-quick-find-label' ? $('pae-quick-find-input') : heading;
        revealAncestorDetails(target);
        const section = target.closest('#prelit-panel-numeracy, #hiset-model-essays, section');
        const back = button(t('areaActivities'), () => {
          showStudioActivities(true);
          $('studio-shortcuts').scrollIntoView?.({ block: 'start' });
          const match = Array.from(list.children).find(el => el.dataset.section === task.dataset.section);
          focusAccessibleTarget(match || toggle);
          match?.scrollIntoView?.({ block: 'nearest' });
        });
        back.className = 'studio-return';
        back.id = 'studio-return';
        back.dataset.i18n = 'areaActivities';
        (section && section !== panel && panel.contains(section) ? section : heading).before(back);
        back.scrollIntoView?.({ block: 'start' });
        focusAccessibleTarget(target);
      });
      task.dataset.section = heading.id || 'guided';
      task.dir = heading.getAttribute('dir') || 'auto';
      if (heading.lang) task.lang = heading.lang;
      list.append(task);
    }
  }

  function initStudioShortcuts() {
    const areas = $('studio-areas');
    const activities = $('studio-activities');
    areas.onclick = () => {
      showStudioActivities(false);
      showStudioAreas(areas.getAttribute('aria-expanded') !== 'true');
    };
    activities.onclick = () => showStudioActivities(activities.getAttribute('aria-expanded') !== 'true');
    $('studio-activity-list').onkeydown = event => {
      if (event.key !== 'Escape') return;
      event.stopPropagation();
      event.preventDefault();
      showStudioActivities(false);
      activities.focus();
    };
    window.addEventListener('resize', revealStudioTab);
  }

  function setStudioTab(tabId, opts = {}) {
    if (!STUDIO_TABS.includes(tabId)) return;
    showStudioActivities(false);
    $('studio-return')?.remove();
    if (!opts.focusTab) showStudioAreas(false);
    if (focusGoalMode && activeGoalId && !GOAL_TAB_MAP[activeGoalId].includes(tabId)) {
      focusGoalMode = false;
      applyGoalFocusUi();
    }
    if (activeStudioTab && activeStudioTab !== tabId) {
      stopPlayback();
      nmrcMockCtrl?.stopTimer?.();
    }
    ensureTabMounted(tabId);
    activeStudioTab = tabId;
    renderCheckButtons();
    if (tabId === 'tab-hours') renderTvmTable();
    $('studio-intro').hidden = tabId !== 'tab-dashboard';
    for (const id of STUDIO_TABS) {
      const panel = $(id);
      const btn = document.querySelector('#studio-tabs [data-studio-tab="' + id + '"]');
      const active = id === tabId;
      if (panel) panel.hidden = !active;
      if (btn) {
        btn.setAttribute('aria-selected', String(active));
        btn.setAttribute('tabindex', active ? '0' : '-1');
        if (active && opts.focusTab) btn.focus();
      }
    }
    revealStudioTab();
    if (opts.scrollTop) window.scrollTo(0, 0);
  }
  const switchStudioTab = setStudioTab;

  function initJobTasks() {
    const shelf = $('job-tasks');
    const stop = button('Stop audio', () => {
      const listen = stop.previousElementSibling;
      stopPlayback();
      listen?.focus();
    });
    stop.id = 'job-audio-stop';
    stop.hidden = true;
    const status = el('span');
    status.id = 'job-audio-note';
    status.setAttribute('role', 'status');
    Array.from(shelf.querySelectorAll('.job-task')).forEach((task, idx) => {
      const pad2 = String(idx + 1).padStart(2, '0');
      const topic = task.querySelector('strong').textContent;
      for (const line of task.querySelectorAll('p')) {
        const isTaskLine = line.parentElement === task;
        const label = isTaskLine ? 'Hear task' : 'Hear answer';
        const jobAudioUrl = './pae_bridge_audio/job-task-' + pad2 + (isTaskLine ? '-q.mp3' : '-a.mp3');
        const listen = button(label, () => {
          listen.after(stop, status);
          playGuidedAudioUrl(jobAudioUrl, line.textContent, 'en', Number($('pace')?.value) || 1, stop.id, status.id);
        }, label + ' for ' + topic);
        listen.dataset.audioUrl = jobAudioUrl;
        listen.dataset.jobListen = '';
        listen.hidden = !localVoice() && !canTryCompanionAudio();
        line.after(listen);
      }
    });
    // Stop only this shelf's voice when its text is hidden or a related tool opens.
    shelf.addEventListener('toggle', event => {
      if (!event.target.open && !stop.hidden && event.target.contains(stop)) stopPlayback();
    }, true);
    shelf.addEventListener('click', event => {
      const link = event.target.closest('a');
      if (!link || event.defaultPrevented) return;
      const target = studioAnchor(link.hash.slice(1));
      if (!target || !$(target)) return;
      event.preventDefault();
      if (!stop.hidden) stopPlayback();
      openStudioAnchor(target);
      const title = link.closest('.job-task').querySelector('strong').textContent;
      const back = button('Back to ' + title, () => {
        setStudioTab('tab-career');
        revealAncestorDetails(link);
        link.scrollIntoView?.({ block: 'center' });
        focusAccessibleTarget(link);
      });
      back.lang = 'en';
      back.dir = 'ltr';
      back.id = 'studio-return';
      back.className = 'studio-return';
      $(target).before(back);
      back.scrollIntoView?.({ block: 'start' });
    });
  }

  function initStudioTabs() {
    const bar = $('studio-tabs');
    if (!bar) return;
    initStudioShortcuts();
    const allButtons = Array.from(bar.querySelectorAll('button[role="tab"]'));
    allButtons.forEach(btn => {
      btn.onclick = () => setStudioTab(btn.dataset.studioTab, { scrollTop: false });
      btn.onkeydown = event => {
        const buttons = allButtons.filter(b => !b.classList.contains('is-focus-hidden'));
        const idx = buttons.indexOf(btn);
        if (idx < 0) return;
        const isRtl = document.documentElement.dir === 'rtl';
        let nextIdx = null;
        if (event.key === 'ArrowRight') nextIdx = (idx + (isRtl ? -1 : 1) + buttons.length) % buttons.length;
        else if (event.key === 'ArrowLeft') nextIdx = (idx + (isRtl ? 1 : -1) + buttons.length) % buttons.length;
        else if (event.key === 'Home') nextIdx = 0;
        else if (event.key === 'End') nextIdx = buttons.length - 1;
        if (nextIdx !== null) {
          event.preventDefault();
          setStudioTab(buttons[nextIdx].dataset.studioTab, { focusTab: true });
        }
      };
    });
    for (const card of document.querySelectorAll('[data-launch-tab]')) {
      card.onclick = () => {
        const target = card.dataset.launchTab;
        setStudioTab(target, { scrollTop: true });
        const heading = $(target)?.querySelector('h2[tabindex], h2');
        if (heading) heading.focus?.({ preventScroll: true });
      };
    }
    document.addEventListener('click', event => {
      if (event.defaultPrevented) return;
      const link = event.target?.closest?.('a[href^="#"]');
      if (!link) return;
      const target = studioAnchor(link.getAttribute('href').slice(1));
      if (!target) return;
      event.preventDefault();
      openStudioAnchor(target);
    });
  }

  // ==================== v3 UPGRADE 2: TIMED HiSET SIMULATED EXAM + SAFE CALCULATOR ====================
  const hisetPack = bank.find(p => p.id === 'hiset-complete-foundation-pilot') || bank[0];

  function computeSafeArithmetic(rawExpr) {
    const cleaned = String(rawExpr || '').replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-').replace(/\s+/g, '');
    if (!cleaned || !/^[0-9.+\-*/()]+$/.test(cleaned) || cleaned.length > 64) return null;
    const tokens = [];
    let i = 0;
    while (i < cleaned.length) {
      const ch = cleaned[i];
      if (/[0-9.]/.test(ch)) {
        let num = '';
        let dots = 0;
        while (i < cleaned.length && /[0-9.]/.test(cleaned[i])) {
          if (cleaned[i] === '.') dots += 1;
          if (dots > 1) return null;
          num += cleaned[i++];
        }
        const val = Number(num);
        if (!Number.isFinite(val)) return null;
        tokens.push({ type: 'num', value: val });
      } else {
        tokens.push({ type: 'op', value: ch });
        i += 1;
      }
    }
    let pos = 0;
    function parseExpr() {
      let left = parseTerm();
      if (left === null) return null;
      while (pos < tokens.length && tokens[pos].type === 'op' && (tokens[pos].value === '+' || tokens[pos].value === '-')) {
        const op = tokens[pos++].value;
        const right = parseTerm();
        if (right === null) return null;
        left = op === '+' ? left + right : left - right;
      }
      return left;
    }
    function parseTerm() {
      let left = parseUnary();
      if (left === null) return null;
      while (pos < tokens.length && tokens[pos].type === 'op' && (tokens[pos].value === '*' || tokens[pos].value === '/')) {
        const op = tokens[pos++].value;
        const right = parseUnary();
        if (right === null) return null;
        if (op === '/' && right === 0) return null;
        left = op === '*' ? left * right : left / right;
      }
      return left;
    }
    function parseUnary() {
      if (pos < tokens.length && tokens[pos].type === 'op' && tokens[pos].value === '-') {
        pos += 1;
        const v = parseUnary();
        return v === null ? null : -v;
      }
      if (pos < tokens.length && tokens[pos].type === 'op' && tokens[pos].value === '+') {
        pos += 1;
        return parseUnary();
      }
      return parsePrimary();
    }
    function parsePrimary() {
      if (pos >= tokens.length) return null;
      const tk = tokens[pos];
      if (tk.type === 'num') { pos += 1; return tk.value; }
      if (tk.type === 'op' && tk.value === '(') {
        pos += 1;
        const inner = parseExpr();
        if (inner === null || pos >= tokens.length || tokens[pos].value !== ')') return null;
        pos += 1;
        return inner;
      }
      return null;
    }
    const result = parseExpr();
    if (result === null || pos !== tokens.length || !Number.isFinite(result)) return null;
    return Math.round(result * 1e8) / 1e8;
  }

  function formatMmSs(totalSec) {
    const s = Math.max(0, Math.floor(totalSec));
    return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
  }

  function stopHisetExamTimer() {
    if (hisetExam && hisetExam.timerId) {
      clearInterval(hisetExam.timerId);
      hisetExam.timerId = null;
    }
  }

  function resetHisetExamView() {
    stopHisetExamTimer();
    if ($('hiset-exam-setup')) $('hiset-exam-setup').hidden = false;
    if ($('hiset-exam-runner')) $('hiset-exam-runner').hidden = true;
    if ($('hiset-exam-results')) $('hiset-exam-results').hidden = true;
    if ($('hiset-math-ref')) $('hiset-math-ref').hidden = true;
    if ($('hiset-calc-drawer')) $('hiset-calc-drawer').hidden = true;
  }

  function startHisetExam() {
    if (!hisetPack) return;
    stopHisetExamTimer();
    const mode = $('hiset-exam-mode').value;
    let items = [];
    let seconds = 1800;
    let title = 'All-5 Subtests Mini-Mock (20 Q · 30 min)';
    if (mode === 'mini-mock' || mode === 'quick-10') {
      const perDomain = mode === 'quick-10' ? 2 : 4;
      seconds = mode === 'quick-10' ? 900 : 1800;
      title = mode === 'quick-10' ? 'All-5 Quick Timed Check (10 Q · 15 min)' : 'All-5 Subtests Mini-Mock (20 Q · 30 min)';
      for (const dom of hisetPack.domains) {
        const pool = shuffle(hisetPack.items.filter(it => it.domainId === dom.id));
        items.push(...pool.slice(0, perDomain));
      }
    } else if (mode.startsWith('domain:')) {
      const domId = mode.slice(7);
      const dom = hisetPack.domains.find(d => d.id === domId);
      items = shuffle(hisetPack.items.filter(it => it.domainId === domId)).slice(0, 15);
      seconds = 1200;
      title = (dom ? dom.label : 'HiSET Subtest') + ' Timed Exam (15 Q · 20 min)';
    }
    if (!items.length) return;
    hisetExam = {
      title,
      items,
      index: 0,
      answers: new Array(items.length).fill(null),
      flagged: new Set(),
      struck: items.map(() => new Set()),
      secondsLeft: seconds,
      totalSeconds: seconds,
      paused: false,
      finished: false,
      timerId: null,
    };
    $('hiset-exam-setup').hidden = true;
    $('hiset-exam-results').hidden = true;
    $('hiset-exam-runner').hidden = false;
    $('hiset-exam-pause').textContent = 'Pause';
    $('hiset-exam-timer').textContent = formatMmSs(hisetExam.secondsLeft);
    hisetExam.timerId = setInterval(() => {
      if (directorTourActive || !hisetExam || hisetExam.paused || hisetExam.finished) return;
      if (hisetExam.secondsLeft > 0) {
        hisetExam.secondsLeft -= 1;
        $('hiset-exam-timer').textContent = formatMmSs(hisetExam.secondsLeft);
      } else {
        submitHisetExam(true);
      }
    }, 1000);
    renderHisetExamPalette();
    renderHisetExamQuestion();
    notify('Started ' + title + '.');
  }

  function renderHisetExamPalette() {
    if (!hisetExam || !$('hiset-exam-palette')) return;
    $('hiset-exam-palette').replaceChildren();
    hisetExam.items.forEach((_, idx) => {
      const classes = ['exam-pal-btn'];
      if (hisetExam.answers[idx] !== null) classes.push('answered');
      if (hisetExam.flagged.has(idx)) classes.push('flagged');
      if (idx === hisetExam.index) classes.push('current');
      const label = 'Question ' + (idx + 1) +
        (hisetExam.answers[idx] !== null ? ', answered' : ', unanswered') +
        (hisetExam.flagged.has(idx) ? ', flagged for review' : '');
      const btn = button((idx + 1) + (hisetExam.flagged.has(idx) ? ' ⚑' : ''), () => {
        hisetExam.index = idx;
        renderHisetExamPalette();
        renderHisetExamQuestion();
      }, label);
      btn.className = classes.join(' ');
      btn.dataset.examIdx = String(idx);
      $('hiset-exam-palette').append(btn);
    });
  }

  function renderHisetExamQuestion() {
    if (!hisetExam) return;
    const idx = hisetExam.index;
    const item = hisetExam.items[idx];
    const dom = hisetPack.domains.find(d => d.id === item.domainId);
    $('hiset-exam-pos').textContent = 'Question ' + (idx + 1) + ' of ' + hisetExam.items.length;
    $('hiset-exam-domain').textContent = (dom ? dom.label : item.domainId) + ' · ' + item.topic;
    $('hiset-exam-prompt').textContent = item.prompt;
    renderQuestionSupport(item, true);
    if ($('hiset-exam-listen')) {
      const hisetMcqUrl = './pae_bridge_audio/mcq-' + String(item.id || '').replace(/[^a-z0-9_-]/gi, '') + '.mp3';
      $('hiset-exam-listen').dataset.audioUrl = hisetMcqUrl;
      $('hiset-exam-listen').onclick = () => playGuidedAudioUrl(hisetMcqUrl, item.prompt, 'en', 1, 'hiset-exam-audio-stop', 'hiset-exam-audio-note');
    }
    const isFlagged = hisetExam.flagged.has(idx);
    $('hiset-exam-flag').setAttribute('aria-pressed', String(isFlagged));
    $('hiset-exam-flag').textContent = isFlagged ? 'Flagged ⚑' : t('flagForReview', 'Flag for review');
    $('hiset-exam-prev').disabled = idx === 0;
    $('hiset-exam-next').disabled = idx === hisetExam.items.length - 1;

    $('hiset-exam-choices').replaceChildren();
    item.choices.forEach((choice, cIdx) => {
      const row = el('div', undefined, 'exam-choice-row' + (hisetExam.struck[idx].has(cIdx) ? ' struck' : ''));
      const lab = el('label');
      const radio = el('input');
      radio.type = 'radio';
      radio.name = 'hiset-exam-q';
      radio.value = String(cIdx);
      radio.checked = hisetExam.answers[idx] === cIdx;
      radio.onchange = () => {
        hisetExam.answers[idx] = cIdx;
        notePracticeQuestion(item.id);
        renderHisetExamPalette();
      };
      lab.append(radio, el('span', 'ABCD'[cIdx] + '. ' + choice));
      const strikeBtn = button(hisetExam.struck[idx].has(cIdx) ? 'Restore' : 'Strike', () => {
        if (hisetExam.struck[idx].has(cIdx)) hisetExam.struck[idx].delete(cIdx);
        else hisetExam.struck[idx].add(cIdx);
        renderHisetExamQuestion();
      }, 'Strike through option ' + 'ABCD'[cIdx]);
      strikeBtn.className = 'strike-btn';
      strikeBtn.dataset.strikeIdx = String(cIdx);
      strikeBtn.setAttribute('aria-pressed', String(hisetExam.struck[idx].has(cIdx)));
      row.oncontextmenu = ev => {
        ev.preventDefault();
        if (hisetExam.struck[idx].has(cIdx)) hisetExam.struck[idx].delete(cIdx);
        else hisetExam.struck[idx].add(cIdx);
        renderHisetExamQuestion();
      };
      row.append(lab, strikeBtn);
      $('hiset-exam-choices').append(row);
    });
  }

  function submitHisetExam(timedOut = false) {
    if (!hisetExam || hisetExam.finished) return;
    hisetExam.finished = true;
    stopHisetExamTimer();
    const byDomain = new Map();
    let totalCorrect = 0;
    const missed = [];
    hisetExam.items.forEach((item, idx) => {
      const ok = hisetExam.answers[idx] === item.answerIndex;
      if (ok) totalCorrect += 1;
      else missed.push({ item, picked: hisetExam.answers[idx] });
      const dom = hisetPack.domains.find(d => d.id === item.domainId);
      const label = dom ? dom.label : item.domainId;
      if (!byDomain.has(item.domainId)) byDomain.set(item.domainId, { label, correct: 0, total: 0 });
      const rec = byDomain.get(item.domainId);
      rec.total += 1;
      if (ok) rec.correct += 1;
    });
    const total = hisetExam.items.length;
    const pct = Math.round((100 * totalCorrect) / total);
    const usedSec = Math.max(0, hisetExam.totalSeconds - hisetExam.secondsLeft);
    const subtests = Array.from(byDomain.values()).map(r => {
      const p = Math.round((100 * r.correct) / r.total);
      const status = p >= 80 ? 'Practice target reached (≥80%)' : p >= 60 ? 'Building Readiness (60–79%)' : 'Needs Review (<60%)';
      return { ...r, percent: p, status };
    });
    lastHisetExam = {
      title: hisetExam.title,
      date: todayIso(),
      correct: totalCorrect,
      total,
      percent: pct,
      timeUsed: formatMmSs(usedSec),
      subtests,
    };
    updateSaveButtonLabels();

    $('hiset-exam-runner').hidden = true;
    $('hiset-exam-results').hidden = false;
    $('hiset-exam-score-headline').textContent = (timedOut ? 'Time expired · ' : '') + totalCorrect + ' of ' + total + ' correct (' + pct + '%)';
    $('hiset-exam-time-used').textContent = 'Time used: ' + formatMmSs(usedSec) + ' · ' + (pct >= 80 ? 'Practice target reached' : 'Keep Building');
    $('hiset-exam-breakdown').replaceChildren();
    for (const row of subtests) {
      const tr = $('hiset-exam-breakdown').insertRow();
      tr.append(
        el('td', row.label),
        el('td', row.correct + ' / ' + row.total),
        el('td', row.percent + '%'),
        el('td', row.status, 'flag ' + (row.percent >= 80 ? 'ready' : 'practice')),
      );
    }
    $('hiset-exam-missed-review').replaceChildren();
    if (missed.length) {
      $('hiset-exam-missed-review').append(el('h4', 'Review Missed or Unanswered Questions (' + missed.length + ')'));
      for (const m of missed) {
        const det = el('details');
        det.append(
          el('summary', m.item.prompt),
          el('p', 'Your answer: ' + (m.picked !== null ? m.item.choices[m.picked] : 'Not answered')),
          el('p', 'Correct answer: ' + m.item.choices[m.item.answerIndex]),
        );
        const pickedWhy = (m.picked !== null && Array.isArray(m.item.choiceRationales)) ? m.item.choiceRationales[m.picked] : '';
        if (pickedWhy) {
          const pWhy = el('p', undefined, 'choice-rationale is-wrong');
          pWhy.append(el('strong', t('whyYourChoice', 'About your choice') + ': '), document.createTextNode(String(pickedWhy)));
          det.append(pWhy);
        }
        det.append(el('p', m.item.rationale));
        $('hiset-exam-missed-review').append(det);
      }
    } else {
      $('hiset-exam-missed-review').append(el('p', 'Perfect score across every question!', 'highlight'));
    }
    notify('HiSET Simulated Exam scored: ' + totalCorrect + ' of ' + total + ' (' + pct + '%).');
  }

  function downloadHisetReadinessReport() {
    if (!lastHisetExam) return;
    const code = sanitizeCode($('learner-code')?.value) || learnerCode || 'PAE-Learner';
    const rowsHtml = lastHisetExam.subtests.map(r =>
      '<tr><td>' + escHtml(r.label) + '</td><td>' + r.correct + ' / ' + r.total + '</td><td>' + r.percent + '%</td><td><span class="badge">' + (r.percent >= 80 ? 'Practice target reached' : 'Try another set') + '</span></td></tr>'
    ).join('');
    const body = '<h1>HiSET Coach Readiness Report</h1>' +
      '<p class="meta">Portland Adult Education · Learning Lab · Learner code: <strong>' + escHtml(code) + '</strong> · Date: ' + escHtml(lastHisetExam.date) + '</p>' +
      '<div class="box"><strong>' + escHtml(lastHisetExam.title) + '</strong>' +
      '<p class="exam-score"><strong>Overall Score: ' + lastHisetExam.correct + ' / ' + lastHisetExam.total + ' (' + lastHisetExam.percent + '%)</strong> · Time used: ' + escHtml(lastHisetExam.timeUsed) + '</p>' +
      '<p>Practice suggestion · <span class="badge">' + (lastHisetExam.percent >= 80 ? 'Review your work with a teacher' : 'Continue Targeted Subtest Practice') + '</span></p></div>' +
      '<h2>Subtest Breakdown</h2>' +
      '<table aria-label="HiSET subtest breakdown"><thead><tr><th scope="col">HiSET Subtest</th><th scope="col">Correct</th><th scope="col">Percent</th><th scope="col">Readiness Indicator</th></tr></thead><tbody>' + rowsHtml + '</tbody></table>' +
      '<p class="meta">Independent practice only. Ask your program about testing arrangements.</p>';
    downloadZeroScriptHtml('PAE-HiSET-Readiness-Report-' + todayIso() + '.html', 'HiSET Coach Readiness Report', body);
  }

  function initHisetExam() {
    if (!hisetPack || !$('hiset-exam-mode')) return;
    $('hiset-exam-mode').replaceChildren(
      new Option('All-5 Subtests Mini-Mock (20 questions · 30 min)', 'mini-mock'),
      new Option('All-5 Quick Timed Check (10 questions · 15 min)', 'quick-10'),
    );
    for (const dom of hisetPack.domains) {
      $('hiset-exam-mode').append(new Option(dom.label + ' Subtest Focus (15 questions · 20 min)', 'domain:' + dom.id));
    }
    $('hiset-exam-start').onclick = startHisetExam;
    $('hiset-exam-prev').onclick = () => {
      if (!hisetExam || hisetExam.index <= 0) return;
      stopPlayback();
      hisetExam.index -= 1;
      renderHisetExamPalette();
      renderHisetExamQuestion();
    };
    $('hiset-exam-next').onclick = () => {
      if (!hisetExam || hisetExam.index >= hisetExam.items.length - 1) return;
      stopPlayback();
      hisetExam.index += 1;
      renderHisetExamPalette();
      renderHisetExamQuestion();
    };
    $('hiset-exam-flag').onclick = () => {
      if (!hisetExam) return;
      if (hisetExam.flagged.has(hisetExam.index)) hisetExam.flagged.delete(hisetExam.index);
      else hisetExam.flagged.add(hisetExam.index);
      renderHisetExamPalette();
      renderHisetExamQuestion();
    };
    $('hiset-exam-pause').onclick = () => {
      if (!hisetExam || hisetExam.finished) return;
      hisetExam.paused = !hisetExam.paused;
      $('hiset-exam-pause').textContent = hisetExam.paused ? 'Resume' : 'Pause';
    };
    $('hiset-exam-submit').onclick = () => {
      stopPlayback();
      submitHisetExam(false);
    };
    $('hiset-exam-report-btn').onclick = downloadHisetReadinessReport;
    $('hiset-exam-new').onclick = resetHisetExamView;

    $('hiset-ref-toggle').onclick = () => {
      const open = $('hiset-math-ref').hidden;
      $('hiset-math-ref').hidden = !open;
      $('hiset-ref-toggle').setAttribute('aria-expanded', String(open));
    };
    $('hiset-ref-close').onclick = () => {
      $('hiset-math-ref').hidden = true;
      $('hiset-ref-toggle').setAttribute('aria-expanded', 'false');
    };
    $('hiset-calc-toggle').onclick = () => {
      const open = $('hiset-calc-drawer').hidden;
      $('hiset-calc-drawer').hidden = !open;
      $('hiset-calc-toggle').setAttribute('aria-expanded', String(open));
    };
    $('hiset-calc-close').onclick = () => {
      $('hiset-calc-drawer').hidden = true;
      $('hiset-calc-toggle').setAttribute('aria-expanded', 'false');
    };

    const runCalc = () => {
      const res = computeSafeArithmetic($('hiset-calc-display').value);
      if (res === null) {
        $('hiset-calc-note').textContent = 'Check input (numbers and + − × ÷ only; no division by zero).';
      } else {
        $('hiset-calc-display').value = String(res);
        $('hiset-calc-note').textContent = '';
      }
    };
    $('hiset-calc-display').onkeydown = ev => { if (ev.key === 'Enter') { ev.preventDefault(); runCalc(); } };
    for (const btn of $('hiset-calc-keys').querySelectorAll('button[data-calc]')) {
      btn.onclick = () => {
        const key = btn.dataset.calc;
        const disp = $('hiset-calc-display');
        $('hiset-calc-note').textContent = '';
        if (key === 'C') { disp.value = '0'; return; }
        if (key === 'BS') { disp.value = disp.value.length > 1 ? disp.value.slice(0, -1) : '0'; return; }
        if (key === '=') { runCalc(); return; }
        if (key === 'SQRT') {
          const val = computeSafeArithmetic(disp.value);
          if (val === null || val < 0) { $('hiset-calc-note').textContent = 'Square root requires a non-negative number.'; return; }
          disp.value = String(Math.round(Math.sqrt(val) * 1e8) / 1e8);
          return;
        }
        if (key === 'NEG') {
          const val = computeSafeArithmetic(disp.value);
          if (val !== null) disp.value = String(-val);
          return;
        }
        if (disp.value === '0' && /^[0-9]$/.test(key)) disp.value = key;
        else disp.value += key;
      };
    }
  }

  // ==================== v3 UPGRADE 3: ESOL ROLE-PLAYS + VOICE SHADOWING ====================
  function forgetShadowClip() {
    if (shadowClip) {
      const url = shadowClip.src;
      shadowClip.pause();
      shadowClip.removeAttribute?.('src');
      try { URL.revokeObjectURL(url); } catch (_) {}
      shadowClip = null;
      shadowClipOwner = null;
    }
    if ($('rp-play-mine')) $('rp-play-mine').hidden = true;
    if ($('rp-clear-mine')) $('rp-clear-mine').hidden = true;
    for (const btn of document.querySelectorAll('[data-shadow-play-mine]')) btn.hidden = true;
  }

  function stopShadowRecording(discard = false) {
    const current = shadowCapture;
    if (!current) return;
    clearTimeout(current.timer);
    if (discard || !current.recorder) shadowCapture = null;
    if (current.recorder && current.recorder.state !== 'inactive') {
      try { current.recorder.stop(); } catch (_) { shadowCapture = null; }
    }
    current.stream?.getTracks().forEach(tr => tr.stop());
    if ($('rp-record-btn')) {
      $('rp-record-btn').textContent = t('recordCompareBtn', 'Record & compare my voice');
      $('rp-record-btn').setAttribute('aria-pressed', 'false');
    }
    for (const btn of document.querySelectorAll('[data-shadow-rec]')) {
      btn.textContent = 'Record & compare';
      btn.setAttribute('aria-pressed', 'false');
    }
  }

  async function toggleShadowRecord(owner, noteEl, recBtn, playBtn, clearBtn) {
    if (shadowCapture) {
      stopShadowRecording(false);
      if (noteEl) noteEl.textContent = shadowCapture ? 'Preparing playback…' : 'Recording canceled.';
      return;
    }
    if (!canRecord()) {
      if (noteEl) noteEl.textContent = 'Microphone recording is unavailable in this browser. Practice aloud alongside the studio audio!';
      return;
    }
    stopPlayback();
    forgetShadowClip();
    const current = { chunks: [], owner };
    shadowCapture = current;
    if (recBtn) {
      recBtn.textContent = t('stopRecordingBtn', 'Stop recording');
      recBtn.setAttribute('aria-pressed', 'true');
    }
    if (noteEl) noteEl.textContent = 'Allow microphone access to record privately in tab memory (zero upload).';
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (shadowCapture !== current) {
        stream.getTracks().forEach(tr => tr.stop());
        return;
      }
      current.stream = stream;
      const recorder = new MediaRecorder(stream);
      current.recorder = recorder;
      recorder.ondataavailable = ev => { if (shadowCapture === current && ev.data?.size) current.chunks.push(ev.data); };
      recorder.onerror = () => {
        if (shadowCapture !== current) return;
        stopShadowRecording(true);
        if (noteEl) noteEl.textContent = 'Recording stopped. Try again or shadow aloud.';
      };
      recorder.onstop = () => {
        if (shadowCapture !== current) return;
        stopShadowRecording(true);
        if (!current.chunks.length) {
          if (noteEl) noteEl.textContent = 'No audio captured. Try again or shadow aloud.';
          return;
        }
        let url;
        try {
          url = URL.createObjectURL(new Blob(current.chunks, { type: recorder.mimeType || current.chunks[0].type || 'audio/webm' }));
          shadowClip = new Audio(url);
          shadowClipOwner = owner;
          if (playBtn) playBtn.hidden = false;
          if (clearBtn) clearBtn.hidden = false;
          if (noteEl) noteEl.textContent = 'Recording ready in memory only. Tap Play to compare side by side, or delete anytime.';
        } catch (_) {
          if (url) try { URL.revokeObjectURL(url); } catch (__) {}
          if (noteEl) noteEl.textContent = 'Playback unavailable in this browser.';
        }
      };
      recorder.start();
      if (noteEl) noteEl.textContent = 'Recording now (up to 20s). Tap Stop recording when done.';
      current.timer = setTimeout(() => { if (shadowCapture === current) stopShadowRecording(false); }, 20000);
    } catch (_) {
      if (shadowCapture !== current) return;
      stopShadowRecording(true);
      if (noteEl) noteEl.textContent = 'Microphone access was denied or unavailable. Shadow aloud with the studio voice.';
    }
  }

  function renderRoleplayList() {
    if (!esolRoleplays || !$('rp-scenario-list')) return;
    const doneCount = esolRoleplays.roleplays.filter(r => rpDone[r.id]).length;
    $('rp-progress').textContent = doneCount + ' of ' + esolRoleplays.roleplays.length + ' scenarios completed';
    $('rp-scenario-list').replaceChildren();
    for (const rp of esolRoleplays.roleplays) {
      const btn = button('', () => {
        stopPlayback();
        stopShadowRecording(true);
        forgetShadowClip();
        activeRp = rp;
        rpTurnIdx = 0;
        rpPickedId = null;
        renderRoleplayList();
        renderRoleplayStage();
        mountRoleplayVoiceSim();
      });
      btn.className = 'doc-pick-btn';
      btn.dataset.rpId = rp.id;
      btn.setAttribute('aria-pressed', String(activeRp && activeRp.id === rp.id));
      btn.append(
        el('strong', rp.title + (rpDone[rp.id] ? ' ✓' : '')),
        el('small', rp.level + ' · ' + rp.partnerRole),
      );
      $('rp-scenario-list').append(btn);
    }
  }

  function renderRoleplayStage() {
    if (!activeRp || !$('rp-stage')) return;
    const turn = activeRp.turns[rpTurnIdx];
    $('rp-meta').textContent = activeRp.level + ' · Your role: ' + activeRp.learnerRole;
    $('rp-title').textContent = activeRp.title;
    $('rp-turn-pos').textContent = 'Turn ' + (rpTurnIdx + 1) + ' of ' + activeRp.turns.length;
    $('rp-setting').textContent = 'Setting: ' + activeRp.setting;
    $('rp-goal').textContent = 'Goal: ' + activeRp.goal;
    $('rp-speaker').textContent = turn.speaker + ':';
    $('rp-partner-line').textContent = turn.partnerLine;
    $('rp-prev-turn').disabled = rpTurnIdx === 0;
    const isLast = rpTurnIdx === activeRp.turns.length - 1;
    $('rp-next-turn').hidden = isLast;
    $('rp-finish-btn').hidden = !isLast;
    $('rp-mic-note').textContent = canRecord()
      ? 'Optional private shadowing: audio clears when you switch turns or clear this device.'
      : 'Microphone recording is unavailable on this device. Shadow aloud with the studio voice.';

    $('rp-choices').replaceChildren();
    let pickedObj = null;
    for (const ch of turn.choices) {
      const picked = rpPickedId === ch.id;
      if (picked) pickedObj = ch;
      const btn = button(ch.text, () => {
        rpPickedId = ch.id;
        renderRoleplayStage();
      });
      btn.className = 'rp-choice-btn' + (picked ? ' picked-' + ch.quality : '');
      btn.dataset.rpChoice = ch.id;
      btn.setAttribute('aria-pressed', String(picked));
      $('rp-choices').append(btn);
    }
    if (pickedObj) {
      $('rp-feedback').hidden = false;
      $('rp-feedback').className = 'diff-box' + (pickedObj.quality === 'best' ? ' ok' : '');
      $('rp-fb-badge').textContent = pickedObj.quality === 'best' ? 'Best Response!' : pickedObj.quality === 'ok' ? 'Good Start — You Can Strengthen It' : 'Try a Clearer Phrase';
      $('rp-fb-text').textContent = pickedObj.feedback;
      $('rp-ideal-model').textContent = turn.idealSpokenModel;
      $('rp-cultural-tip').textContent = turn.culturalTip;
      const rpModelUrl = './pae_bridge_audio/rp-model-' + String(activeRp.id || '').replace(/[^a-z0-9_-]/gi, '') + '-' + String(turn.turnId || '').replace(/[^a-z0-9_-]/gi, '') + '.mp3';
      if ($('rp-hear-ideal')) $('rp-hear-ideal').dataset.audioUrl = rpModelUrl;
      if ($('rp-hear-ideal-slow')) $('rp-hear-ideal-slow').dataset.audioUrl = rpModelUrl;
      if (rpVoiceCompare && typeof rpVoiceCompare.setPrompt === 'function') {
        rpVoiceCompare.setPrompt({
          label: activeRp.title + ' · Turn ' + (rpTurnIdx + 1),
          playModel: onDone => playGuidedAudioUrl(rpModelUrl, turn.idealSpokenModel, 'en', 1, 'rp-audio-stop', 'rp-audio-note', onDone),
        });
      }
    } else {
      $('rp-feedback').hidden = true;
      if (rpVoiceCompare && typeof rpVoiceCompare.erase === 'function') rpVoiceCompare.erase();
    }
  }

  function renderShadowFilters() {
    if (!esolRoleplays || !$('shadow-cat-filters')) return;
    const cats = Array.from(new Set(esolRoleplays.shadowingDrills.map(d => d.category)));
    $('shadow-cat-filters').replaceChildren();
    const opts = [['all', 'All (' + esolRoleplays.shadowingDrills.length + ')'], ...cats.map(c => [c, c])];
    for (const [key, label] of opts) {
      const btn = button(label, () => {
        shadowCatFilter = key;
        renderShadowDrills();
      });
      btn.dataset.shadowCat = key;
      btn.setAttribute('aria-pressed', String(shadowCatFilter === key));
      $('shadow-cat-filters').append(btn);
    }
  }

  function renderShadowDrills() {
    if (!esolRoleplays || !$('shadow-drills-grid')) return;
    for (const btn of $('shadow-cat-filters').children) {
      btn.setAttribute('aria-pressed', String(btn.dataset.shadowCat === shadowCatFilter));
    }
    const doneCount = esolRoleplays.shadowingDrills.filter(d => shadowDone[d.id]).length;
    $('shadow-drills-progress').textContent = doneCount + ' of ' + esolRoleplays.shadowingDrills.length + ' practiced';
    const vis = esolRoleplays.shadowingDrills.filter(d => shadowCatFilter === 'all' || d.category === shadowCatFilter);
    $('shadow-drills-grid').replaceChildren();
    for (const drill of vis) {
      const tile = el('div', undefined, 'mod-tile' + (shadowDone[drill.id] ? ' done' : ''));
      tile.dataset.shadowId = drill.id;
      const meta = el('div', undefined, 'mod-meta');
      meta.append(el('span', drill.category), el('span', shadowDone[drill.id] ? 'Practiced ✓' : drill.id));
      const top = el('div');
      top.append(
        meta,
        el('h3', '“' + drill.phrase + '”'),
        el('p', drill.stressGuide, 'stress-guide'),
        el('p', 'Focus: ' + drill.focusSound, 'small'),
        el('p', 'Tip: ' + drill.tip, 'small'),
      );
      const noteEl = el('p', '', 'small');
      const playMineBtn = button('Play mine', async () => {
        if (!shadowClip || shadowClipOwner !== drill.id) return;
        stopPlayback();
        try { shadowClip.currentTime = 0; await shadowClip.play(); } catch (_) { noteEl.textContent = 'Playback failed.'; }
      });
      playMineBtn.dataset.shadowPlayMine = drill.id;
      playMineBtn.hidden = !(shadowClip && shadowClipOwner === drill.id);

      const recBtn = button('Record & compare', () => {
        toggleShadowRecord(drill.id, noteEl, recBtn, playMineBtn, null);
      });
      recBtn.dataset.shadowRec = drill.id;

      const acts = el('div', undefined, 'actions');
      acts.append(
        button('Listen (1.0×)', () => speakOrPlayAudio('shadow-' + drill.id, drill.phrase, 1, 'rp-audio-stop', 'rp-audio-note')),
        button('Slow (0.75×)', () => speakOrPlayAudio('shadow-' + drill.id, drill.phrase, 0.75, 'rp-audio-stop', 'rp-audio-note')),
        recBtn,
        playMineBtn,
        button(shadowDone[drill.id] ? 'Practiced ✓' : 'Mark practiced', () => {
          shadowDone[drill.id] = !shadowDone[drill.id];
          if (!shadowDone[drill.id]) delete shadowDone[drill.id];
          renderShadowDrills();
          updateSaveButtonLabels();
        }),
      );
      tile.append(top, noteEl, acts);
      $('shadow-drills-grid').append(tile);
    }
  }

  function initRoleplaysAndShadowing() {
    if (!esolRoleplays || !$('rp-stage')) return;
    renderRoleplayList();
    renderRoleplayStage();
    renderShadowFilters();
    renderShadowDrills();
    $('rp-play-partner').onclick = () => {
      if (!activeRp) return;
      const turn = activeRp.turns[rpTurnIdx];
      speakOrPlayAudio('roleplay-' + activeRp.id + '-' + turn.turnId, turn.partnerLine, 1, 'rp-audio-stop', 'rp-audio-note');
    };
    $('rp-play-partner-slow').onclick = () => {
      if (!activeRp) return;
      const turn = activeRp.turns[rpTurnIdx];
      speakOrPlayAudio('roleplay-' + activeRp.id + '-' + turn.turnId, turn.partnerLine, 0.75, 'rp-audio-stop', 'rp-audio-note');
    };
    const playRoleplayIdealModel = rate => {
      if (!activeRp) return;
      const turn = activeRp.turns[rpTurnIdx];
      const rpModelUrl = './pae_bridge_audio/rp-model-' + String(activeRp.id || '').replace(/[^a-z0-9_-]/gi, '') + '-' + String(turn.turnId || '').replace(/[^a-z0-9_-]/gi, '') + '.mp3';
      playGuidedAudioUrl(rpModelUrl, turn.idealSpokenModel, 'en', rate, 'rp-audio-stop', 'rp-audio-note');
    };
    $('rp-hear-ideal').onclick = () => playRoleplayIdealModel(1);
    if ($('rp-hear-ideal-slow')) $('rp-hear-ideal-slow').onclick = () => playRoleplayIdealModel(0.75);
    $('rp-record-btn').onclick = () => {
      toggleShadowRecord('roleplay', $('rp-mic-note'), $('rp-record-btn'), $('rp-play-mine'), $('rp-clear-mine'));
    };
    $('rp-play-mine').onclick = async () => {
      if (!shadowClip) return;
      stopPlayback();
      try { shadowClip.currentTime = 0; await shadowClip.play(); } catch (_) { $('rp-mic-note').textContent = 'Playback failed.'; }
    };
    $('rp-clear-mine').onclick = () => {
      stopPlayback();
      forgetShadowClip();
      $('rp-mic-note').textContent = 'Voice recording deleted from memory.';
    };
    $('rp-prev-turn').onclick = () => {
      if (!activeRp || rpTurnIdx <= 0) return;
      stopPlayback();
      stopShadowRecording(true);
      forgetShadowClip();
      rpTurnIdx -= 1;
      rpPickedId = null;
      renderRoleplayStage();
    };
    $('rp-next-turn').onclick = () => {
      if (!activeRp || rpTurnIdx >= activeRp.turns.length - 1) return;
      stopPlayback();
      stopShadowRecording(true);
      forgetShadowClip();
      rpTurnIdx += 1;
      rpPickedId = null;
      renderRoleplayStage();
    };
    $('rp-finish-btn').onclick = () => {
      if (!activeRp) return;
      rpDone[activeRp.id] = true;
      renderTvmTable();
      renderRoleplayList();
      updateSaveButtonLabels();
    };
  }

  // ==================== v3 UPGRADE 4: 16-LANGUAGE SURVIVAL PHRASEBOOK ====================
  function visiblePhrases() {
    if (!phrasebook) return [];
    const normQuery = String(pbSearchQuery || '').trim().normalize('NFKC').toLowerCase();
    return phrasebook.phrases.filter(p => {
      if (pbCatFilter !== 'all' && p.category !== pbCatFilter) return false;
      if (!normQuery) return true;
      const enText = String(p.text?.en || '').normalize('NFKC').toLowerCase();
      const homeText = String(p.text?.[pbLang] || '').normalize('NFKC').toLowerCase();
      const phonText = String(p.phonetic || '').normalize('NFKC').toLowerCase();
      return enText.includes(normQuery) || homeText.includes(normQuery) || phonText.includes(normQuery);
    });
  }

  function renderPhrasebookFilters() {
    if (!phrasebook || !$('pb-cat-filters')) return;
    $('pb-cat-filters').replaceChildren();
    const opts = [['all', 'All (' + phrasebook.phrases.length + ')'], ...phrasebook.categories.map(c => [c.id, c.enLabel])];
    for (const [id, label] of opts) {
      const btn = button(label, () => {
        pbCatFilter = id;
        renderPhrasebookGrid();
      });
      btn.dataset.pbCat = id;
      btn.setAttribute('aria-pressed', String(pbCatFilter === id));
      $('pb-cat-filters').append(btn);
    }
  }

  function renderPhrasebookGrid() {
    if (!phrasebook || !$('pb-grid')) return;
    for (const btn of $('pb-cat-filters').children) {
      btn.setAttribute('aria-pressed', String(btn.dataset.pbCat === pbCatFilter));
    }
    const vis = visiblePhrases();
    const rawQuery = String(pbSearchQuery || '').trim();
    const langMeta = i18n?.languages?.[pbLang] || { label: pbLang, nativeName: pbLang, dir: isRtlLang(pbLang) ? 'rtl' : 'ltr' };
    $('pb-count').textContent = rawQuery
      ? (vis.length + ' of ' + phrasebook.phrases.length + ' phrases · English ↔ ' + langMeta.nativeName)
      : (vis.length + ' phrases · English ↔ ' + langMeta.nativeName);
    if ($('pb-search-clear')) $('pb-search-clear').hidden = !rawQuery;
    if ($('pb-search-status')) {
      const statusMsg = rawQuery
        ? (vis.length + ' of ' + phrasebook.phrases.length + ' phrases match “' + rawQuery + '”.')
        : '';
      $('pb-search-status').textContent = statusMsg;
      if (statusMsg) announcePolite(statusMsg);
    }
    $('pb-grid').replaceChildren();
    if (!vis.length) {
      $('pb-grid').append(el('p', 'No phrases match your search. Try another word or clear the filter.', 'small'));
      return;
    }
    for (const ph of vis) {
      const tile = el('div', undefined, 'mod-tile');
      tile.dataset.phraseId = ph.id;
      const catObj = phrasebook.categories.find(c => c.id === ph.category);
      const meta = el('div', undefined, 'mod-meta');
      meta.append(el('span', catObj ? catObj.enLabel : ph.category), el('span', langMeta.nativeName));
      const enEl = el('h3', ph.text.en);
      enEl.setAttribute('lang', 'en');
      enEl.setAttribute('dir', 'ltr');
      const phonEl = el('p', ph.phonetic, 'stress-guide');
      phonEl.setAttribute('lang', 'en');
      phonEl.setAttribute('dir', 'ltr');
      const homeEl = el('p', ph.text[pbLang] || ph.text.en, 'pb-home');
      homeEl.setAttribute('lang', pbLang);
      homeEl.setAttribute('dir', langMeta.dir === 'rtl' ? 'rtl' : 'ltr');
      const acts = el('div', undefined, 'actions');
      const enBtn = button('Play English (1.0×)', () => playPhrasebookAudio('en', ph.id, ph.text.en, 1, 'pb-audio-stop', 'pb-audio-note'));
      enBtn.dataset.pbListenLang = 'en';
      enBtn.dataset.pbListenId = ph.id;
      enBtn.dataset.pbListenRate = '1';
      const enSlowBtn = button('Slow (0.75×)', () => playPhrasebookAudio('en', ph.id, ph.text.en, 0.75, 'pb-audio-stop', 'pb-audio-note'));
      enSlowBtn.dataset.pbListenLang = 'en';
      enSlowBtn.dataset.pbListenId = ph.id;
      enSlowBtn.dataset.pbListenRate = '0.75';
      acts.append(enBtn, enSlowBtn);
      if (pbLang && pbLang !== 'en' && ph.text[pbLang]) {
        const homeBtn = button('Listen (' + langMeta.nativeName + ')', () => playPhrasebookAudio(pbLang, ph.id, ph.text[pbLang], 1, 'pb-audio-stop', 'pb-audio-note'));
        homeBtn.dataset.pbListenLang = pbLang;
        homeBtn.dataset.pbListenId = ph.id;
        homeBtn.dataset.pbListenRate = '1';
        homeBtn.setAttribute('aria-label', 'Listen in ' + langMeta.label + ': ' + ph.text[pbLang]);
        acts.append(homeBtn);
      }
      const top = el('div');
      top.append(meta, enEl, phonEl, homeEl);
      tile.append(top, acts);
      $('pb-grid').append(tile);
    }
  }

  function downloadPhrasebookPocketCard() {
    if (!phrasebook) return;
    const vis = visiblePhrases();
    const langMeta = i18n?.languages?.[pbLang] || { label: pbLang, nativeName: pbLang, dir: isRtlLang(pbLang) ? 'rtl' : 'ltr' };
    const isRtl = langMeta.dir === 'rtl';
    const rows = vis.map(ph =>
      '<tr><td lang="en" dir="ltr"><strong>' + escHtml(ph.text.en) + '</strong><br><span class="meta">' + escHtml(ph.phonetic) + '</span></td>' +
      '<td lang="' + escHtml(pbLang) + '" dir="' + (isRtl ? 'rtl' : 'ltr') + '"' + (isRtl ? ' class="pb-rtl"' : '') + '>' + escHtml(ph.text[pbLang] || ph.text.en) + '</td></tr>'
    ).join('');
    const body = '<h1>Portland Survival Bilingual Pocket Study Card</h1>' +
      '<p class="meta">Portland Adult Education · Learning Lab · English ↔ ' + escHtml(langMeta.nativeName + ' (' + langMeta.label + ')') + ' · ' + vis.length + ' phrases · ' + escHtml(todayIso()) + '</p>' +
      '<table aria-label="Bilingual survival phrasebook"><thead><tr><th scope="col">English &amp; Pronunciation Stress</th><th scope="col">' + escHtml(langMeta.nativeName) + '</th></tr></thead><tbody>' + rows + '</tbody></table>' +
      '<p class="meta">Zero-script printable study card generated offline by AlloFlow PAE Learning Lab.</p>';
    downloadZeroScriptHtml('PAE-Bilingual-Pocket-Card-' + pbLang + '-' + todayIso() + '.html', 'Bilingual Pocket Card · ' + langMeta.label, body);
  }

  function initPhrasebook() {
    if (!phrasebook || !$('pb-lang-select')) return;
    $('pb-lang-select').replaceChildren();
    for (const code of phrasebook.languages) {
      const langObj = i18n?.languages?.[code];
      const label = langObj ? (langObj.nativeName + ' (' + langObj.label + ')') : code;
      $('pb-lang-select').append(new Option(label, code));
    }
    $('pb-lang-select').value = pbLang;
    $('pb-lang-select').onchange = () => {
      pbLang = $('pb-lang-select').value;
      pbLangManual = true;
      renderPhrasebookGrid();
    };
    $('pb-print-pocket').onclick = downloadPhrasebookPocketCard;
    if ($('pb-search')) {
      $('pb-search').oninput = () => {
        pbSearchQuery = $('pb-search').value;
        renderPhrasebookGrid();
      };
    }
    if ($('pb-search-clear')) {
      $('pb-search-clear').onclick = () => {
        pbSearchQuery = '';
        if ($('pb-search')) $('pb-search').value = '';
        renderPhrasebookGrid();
        $('pb-search')?.focus?.();
      };
    }
    renderPhrasebookFilters();
    renderPhrasebookGrid();
  }

  // ==================== v3 UPGRADE 5: 3 HANDS-ON DIGITAL LITERACY SANDBOXES ====================
  function setSandboxTab(name) {
    for (const key of ['email', 'portal', 'files']) {
      const btn = $('sb-tab-' + key);
      const panel = $('sb-panel-' + key);
      const active = key === name;
      if (btn) btn.setAttribute('aria-selected', String(active));
      if (panel) panel.hidden = !active;
    }
  }

  function renderEmailSandbox() {
    if (!diglitSandboxes || !$('sb-email-list')) return;
    const emails = diglitSandboxes.emailInbox.emails;
    const inspected = Object.keys(sbEmailVerdicts).length;
    const right = Object.values(sbEmailVerdicts).filter(Boolean).length;
    $('sb-email-score').textContent = inspected
      ? inspected + ' of ' + emails.length + ' inspected (' + right + ' correct)'
      : '0 of ' + emails.length + ' emails inspected';

    $('sb-email-list').replaceChildren();
    emails.forEach((mail, idx) => {
      const v = sbEmailVerdicts[mail.id];
      const badge = v === true ? ' ✓' : v === false ? ' ✗' : '';
      const btn = button('', () => {
        sbEmailIdx = idx;
        renderEmailSandbox();
      });
      btn.className = 'inbox-item';
      btn.setAttribute('role', 'option');
      btn.setAttribute('aria-selected', String(idx === sbEmailIdx));
      btn.dataset.emailId = mail.id;
      btn.append(
        el('strong', mail.fromName + badge),
        el('small', mail.subject),
        el('small', mail.date + (mail.attachmentName ? ' · 📎 ' + mail.attachmentName : '')),
      );
      $('sb-email-list').append(btn);
    });

    const cur = emails[sbEmailIdx];
    $('sb-mail-from').textContent = cur.fromName;
    $('sb-mail-addr').textContent = cur.fromEmail;
    $('sb-mail-date').textContent = cur.date;
    $('sb-mail-subject').textContent = cur.subject;
    if (cur.attachmentName) {
      $('sb-mail-attach').hidden = false;
      const risky = /\.(exe|zip)$/i.test(cur.attachmentName);
      $('sb-mail-attach').className = 'attach-pill' + (risky ? ' danger' : '');
      $('sb-mail-attach').textContent = 'Attachment: ' + cur.attachmentName;
    } else {
      $('sb-mail-attach').hidden = true;
    }
    $('sb-mail-body').textContent = cur.body;

    const fb = $('sb-email-feedback');
    fb.replaceChildren();
    if (typeof sbEmailVerdicts[cur.id] === 'boolean') {
      const ok = sbEmailVerdicts[cur.id];
      fb.hidden = false;
      fb.className = 'diff-box' + (ok ? ' ok' : '');
      fb.append(
        el('strong', (ok ? 'Correct! ' : 'Take a closer look — ') + (cur.isPhishing ? 'This email is PHISHING / SCAM.' : 'This email is LEGITIMATE (Safe).')),
        el('p', cur.explanation),
      );
      const ul = el('ul');
      for (const flag of cur.redFlags) ul.append(el('li', flag));
      fb.append(ul);
    } else {
      fb.hidden = true;
    }
  }

  function renderReplyBuilder() {
    if (!diglitSandboxes || !$('sb-reply-steps')) return;
    const task = diglitSandboxes.emailInbox.replyTask;
    $('sb-reply-intro').textContent = task.instructions + ' (Required mock attachment: ' + task.mockAttachmentRequired + ')';
    $('sb-reply-sample').textContent = task.sampleCompletedEmail;
    let optimal = 0;
    $('sb-reply-steps').replaceChildren();
    task.steps.forEach(step => {
      const picked = sbReplyAnswers[step.id];
      if (picked === step.answer) optimal += 1;
      const box = el('fieldset', undefined, 'quiz-item');
      box.dataset.replyStep = step.id;
      box.append(el('legend', step.label + ' — ' + step.prompt));
      const fb = el('p', '', 'quiz-fb');
      if (typeof picked === 'number') {
        const ok = picked === step.answer;
        fb.hidden = false;
        fb.className = 'quiz-fb' + (ok ? '' : ' wrong');
        fb.textContent = (ok ? 'Best choice · ' : 'Tip · ') + (step.choiceFeedback?.[picked] || step.explanation);
      } else {
        fb.hidden = true;
      }
      step.choices.forEach((choice, cIdx) => {
        const lab = el('label');
        const radio = el('input');
        radio.type = 'radio';
        radio.name = 'sb-reply-' + step.id;
        radio.value = String(cIdx);
        radio.checked = picked === cIdx;
        radio.onchange = () => {
          sbReplyAnswers[step.id] = cIdx;
          renderReplyBuilder();
        };
        lab.append(radio, el('span', choice));
        box.append(lab);
      });
      box.append(fb);
      $('sb-reply-steps').append(box);
    });
    $('sb-reply-score').textContent = optimal + ' of ' + task.steps.length + ' steps optimal';
  }

  function clearJobSandboxForm() {
    if (!$('sb-f-alias')) return;
    $('sb-f-alias').value = '';
    if ($('sb-f-pos').options.length) $('sb-f-pos').selectedIndex = 0;
    $('sb-f-date').value = '2027-05-01';
    if ($('sb-f-file').options.length) $('sb-f-file').selectedIndex = 0;
    for (const cb of document.querySelectorAll('#sb-f-shifts input[type="checkbox"]')) cb.checked = false;
    $('sb-f-auth').checked = false;
    $('sb-job-feedback').replaceChildren();
    $('sb-f-file-fb').textContent = '';
  }

  function checkJobApplication() {
    if (!diglitSandboxes || !$('sb-job-feedback')) return;
    const job = diglitSandboxes.portalForms.jobApplication;
    const alias = $('sb-f-alias').value.trim();
    const hasTwoWords = /^[A-Z][a-zA-Z'-]+(?:\s+[A-Z][a-zA-Z'-]+)+/.test(alias);
    const pos = $('sb-f-pos').value;
    const shifts = Array.from(document.querySelectorAll('#sb-f-shifts input:checked')).length;
    const startDate = $('sb-f-date').value.trim();
    const fileField = job.fields.find(f => f.id === 'mockResumeFile');
    const fileOk = $('sb-f-file').value === (fileField?.recommendedFile || 'Resume_Sample_2027.pdf');
    const authOk = $('sb-f-auth').checked;
    const checks = {
      'rule-alias': hasTwoWords,
      'rule-position': !!pos,
      'rule-shifts': shifts >= 1,
      'rule-date': /^\d{4}-\d{2}-\d{2}$/.test(startDate),
      'rule-file': fileOk,
      'rule-workauth': authOk,
    };
    $('sb-job-feedback').replaceChildren();
    let passed = 0;
    for (const rule of job.feedbackRules) {
      const ok = !!checks[rule.id];
      if (ok) passed += 1;
      const card = el('div', undefined, 'metric-card ' + (ok ? 'pass' : 'warn'));
      card.append(el('strong', (ok ? '✓ ' : 'Fix: ') + rule.check), el('span', ok ? rule.passMessage : rule.fixMessage));
      $('sb-job-feedback').append(card);
    }
    notify('Job application check: ' + passed + ' of ' + job.feedbackRules.length + ' checks passed.');
  }

  function evaluatePracticePassword(pw) {
    if (!diglitSandboxes || !$('sb-pw-rules')) return;
    const str = String(pw || '');
    const len12 = str.length >= 12;
    const wordChunks = str.match(/[A-Za-z]{3,}/g) || [];
    const camelSplit = str.replace(/([a-z])([A-Z])/g, '$1 $2').match(/[A-Za-z]{3,}/g) || [];
    const passphraseWords = Math.max(wordChunks.length, camelSplit.length) >= 3;
    const classes = [/[a-z]/.test(str), /[A-Z]/.test(str), /[0-9]/.test(str), /[^A-Za-z0-9]/.test(str)].filter(Boolean).length;
    const mixedClasses = classes >= 3;
    const commonBad = !str || /123456|password|qwerty|portland|maria1992|admin|abcdef/i.test(str);
    const noPersonalCommon = str.length > 0 && !commonBad;
    const results = {
      'len-12': len12,
      'passphrase-words': passphraseWords,
      'mixed-classes': mixedClasses,
      'no-personal-common': noPersonalCommon,
    };
    const score = Object.values(results).filter(Boolean).length;
    const label = !str ? 'Enter a practice passphrase'
      : score === 4 && str.length >= 18 ? 'Very Strong (4/4)'
      : score === 4 ? 'Strong (4/4)'
      : score === 3 ? 'Good (3/4)'
      : score === 2 ? 'Fair (2/4)'
      : 'Weak (' + score + '/4)';
    $('sb-pw-label').textContent = label;
    $('sb-pw-meter').value = score;
    $('sb-pw-meter-box').classList.toggle('celebrate', score === 4);
    $('sb-pw-rules').replaceChildren();
    for (const rule of diglitSandboxes.portalForms.passwordChallenge.rules) {
      const ok = !!results[rule.id];
      const card = el('div', undefined, 'metric-card ' + (ok ? 'pass' : 'warn'));
      card.append(el('strong', (ok ? '✓ ' : '○ ') + rule.label), el('span', ok ? 'Passed' : rule.tip));
      $('sb-pw-rules').append(card);
    }
  }

  function renderFileOrganizer() {
    if (!diglitSandboxes || !$('sb-file-list')) return;
    const fo = diglitSandboxes.fileOrganizer;
    let sortedRight = 0;
    const counts = { Jobs: 0, School: 0, Health: 0 };
    $('sb-file-list').replaceChildren();
    for (const f of fo.files) {
      const chosen = sbFileFolders[f.id] || '';
      if (chosen && counts[chosen] !== undefined) counts[chosen] += 1;
      const isCorrect = chosen === f.targetFolder;
      if (isCorrect) sortedRight += 1;
      const row = el('div', undefined, 'file-sort-row' + (chosen ? (isCorrect ? ' ok' : ' wrong') : ''));
      row.dataset.fileId = f.id;
      const info = el('div');
      info.append(
        el('strong', f.name + ' (' + f.sizeLabel + ')'),
        el('p', f.hint + (chosen ? (isCorrect ? ' · ✓ Correctly filed in ' + chosen : ' · Try another folder') : ''), 'small'),
      );
      const controls = el('div', undefined, 'file-sort-controls');
      const sel = el('select');
      sel.setAttribute('aria-label', 'Folder for ' + f.name);
      sel.append(new Option('Choose folder…', ''));
      for (const folder of fo.folders) sel.append(new Option(folder, folder));
      sel.value = chosen;
      sel.onchange = () => {
        if (sel.value) sbFileFolders[f.id] = sel.value;
        else delete sbFileFolders[f.id];
        renderFileOrganizer();
      };
      controls.append(sel);
      for (const folder of fo.folders) {
        const mvBtn = button(folder, () => {
          sbFileFolders[f.id] = folder;
          renderFileOrganizer();
        }, 'Move ' + f.name + ' to ' + folder);
        mvBtn.setAttribute('aria-pressed', String(chosen === folder));
        controls.append(mvBtn);
      }
      row.append(info, controls);
      $('sb-file-list').append(row);
    }

    $('sb-folder-summary').replaceChildren();
    for (const folder of fo.folders) {
      const expected = fo.files.filter(f => f.targetFolder === folder).length;
      const card = el('div', undefined, 'metric-card ' + (counts[folder] === expected ? 'pass' : ''));
      card.append(el('strong', 'Folder: ' + folder), el('span', counts[folder] + ' / ' + expected + ' files placed'));
      $('sb-folder-summary').append(card);
    }

    let renameRight = 0;
    $('sb-rename-list').replaceChildren();
    for (const ch of fo.renamingChallenges) {
      const picked = sbRenameAnswers[ch.id];
      if (picked === ch.answer) renameRight += 1;
      const box = el('fieldset', undefined, 'quiz-item');
      box.dataset.renameId = ch.id;
      box.append(
        el('legend', 'Rename “' + ch.originalName + '” — ' + ch.prompt),
        el('p', ch.context, 'small'),
      );
      const fb = el('p', '', 'quiz-fb');
      if (typeof picked === 'number') {
        const ok = picked === ch.answer;
        fb.hidden = false;
        fb.className = 'quiz-fb' + (ok ? '' : ' wrong');
        fb.textContent = (ok ? 'Correct · ' : 'Review · ') + ch.explanation;
      } else {
        fb.hidden = true;
      }
      ch.choices.forEach((opt, idx) => {
        const lab = el('label');
        const radio = el('input');
        radio.type = 'radio';
        radio.name = 'sb-rename-' + ch.id;
        radio.value = String(idx);
        radio.checked = picked === idx;
        radio.onchange = () => {
          sbRenameAnswers[ch.id] = idx;
          renderFileOrganizer();
        };
        lab.append(radio, el('span', opt));
        box.append(lab);
      });
      box.append(fb);
      $('sb-rename-list').append(box);
    }
    $('sb-files-score').textContent = sortedRight + ' of ' + fo.files.length + ' sorted · ' + renameRight + ' of ' + fo.renamingChallenges.length + ' renamed';
  }

  function initDigLitSandboxes() {
    if (!diglitSandboxes || !$('sb-tabs')) return;
    for (const btn of $('sb-tabs').children) {
      btn.onclick = () => setSandboxTab(btn.dataset.sbTab);
    }
    $('sb-mark-safe').onclick = () => {
      const cur = diglitSandboxes.emailInbox.emails[sbEmailIdx];
      sbEmailVerdicts[cur.id] = cur.isPhishing === false;
      renderEmailSandbox();
    };
    $('sb-report-phish').onclick = () => {
      const cur = diglitSandboxes.emailInbox.emails[sbEmailIdx];
      sbEmailVerdicts[cur.id] = cur.isPhishing === true;
      renderEmailSandbox();
    };
    renderEmailSandbox();
    renderReplyBuilder();

    // Job Application Portal & Password Meter
    const job = diglitSandboxes.portalForms.jobApplication;
    $('sb-job-title').textContent = job.title + ' — ' + job.employerName;
    $('sb-job-safety').textContent = job.safetyBanner;
    const posField = job.fields.find(f => f.id === 'position');
    $('sb-f-pos').replaceChildren(new Option('Select a job position…', ''));
    for (const opt of (posField?.options || [])) $('sb-f-pos').append(new Option(opt, opt));
    const fileField = job.fields.find(f => f.id === 'mockResumeFile');
    $('sb-f-file').replaceChildren();
    for (const opt of (fileField?.options || [])) $('sb-f-file').append(new Option(opt.filename, opt.filename));
    $('sb-f-file').onchange = () => {
      const picked = (fileField?.options || []).find(o => o.filename === $('sb-f-file').value);
      $('sb-f-file-fb').textContent = picked ? picked.feedback : '';
    };
    const shiftField = job.fields.find(f => f.id === 'shiftAvailability');
    $('sb-f-shifts').replaceChildren();
    for (const sh of (shiftField?.options || [])) {
      const lab = el('label', undefined, 'auto');
      const cb = el('input');
      cb.type = 'checkbox';
      cb.value = sh;
      lab.append(cb, el('span', sh));
      $('sb-f-shifts').append(lab);
    }
    const authField = job.fields.find(f => f.id === 'workAuthorization');
    $('sb-f-auth-label').textContent = authField?.checkboxText || 'Confirm general U.S. work authorization';
    $('sb-job-tips').replaceChildren();
    for (const tip of job.privacyTips) $('sb-job-tips').append(el('li', tip));
    $('sb-job-preset').onclick = () => {
      $('sb-f-alias').value = 'Alex Rivera';
      $('sb-f-pos').selectedIndex = 1;
      $('sb-f-date').value = '2027-05-01';
      $('sb-f-file').value = fileField?.recommendedFile || 'Resume_Sample_2027.pdf';
      const firstShift = $('sb-f-shifts').querySelector('input[type="checkbox"]');
      if (firstShift) firstShift.checked = true;
      $('sb-f-auth').checked = true;
      checkJobApplication();
    };
    $('sb-job-clear').onclick = clearJobSandboxForm;
    $('sb-job-check').onclick = checkJobApplication;

    $('sb-pw-samples').replaceChildren();
    for (const sample of diglitSandboxes.portalForms.passwordChallenge.samples) {
      const btn = button(sample.samplePassword + ' (' + sample.strength + ')', () => {
        $('sb-pw-input').value = sample.samplePassword;
        $('sb-pw-sample-note').textContent = sample.explanation + ' Better example: ' + sample.betterAlternative;
        evaluatePracticePassword(sample.samplePassword);
      });
      $('sb-pw-samples').append(btn);
    }
    $('sb-pw-input').oninput = () => evaluatePracticePassword($('sb-pw-input').value);
    evaluatePracticePassword('');
    renderFileOrganizer();
  }

  // ==================== OFFLINE KEYBOARD & TYPING PRACTICE DRILL (6 ADULT-LEARNER DRILLS) ====================
  const TYPING_DRILLS = [
    {
      id: 'typing-name-form',
      title: '1. Everyday Name & Form',
      focus: 'Capital letters, spaces, and hyphen',
      text: 'Alex Rivera - Student Intake Form',
    },
    {
      id: 'typing-portland-addr',
      title: '2. Portland Address & ZIP',
      focus: 'Street numbers, commas, state code, and 5-digit ZIP',
      text: '14 Locust St, Portland, ME 04101',
    },
    {
      id: 'typing-maine-phone',
      title: '3. Maine Phone Number',
      focus: 'Area code parentheses and dash (fictional 555 number)',
      text: '(207) 555-0148',
    },
    {
      id: 'typing-email-symbols',
      title: '4. Email & Password Symbols',
      focus: 'At-sign (@), period (.), vertical bar, hyphen, and !',
      text: 'alex.rivera@pae-portland.example | Harbor-Kettle-48!',
    },
    {
      id: 'typing-clinic-msg',
      title: '5. Short Clinic Message',
      focus: 'Everyday sentence, colon in time, and punctuation',
      text: 'Hello, I need to reschedule my Thursday visit to 10:30 AM.',
    },
    {
      id: 'typing-job-reply',
      title: '6. Job Shift Reply',
      focus: 'Workplace confirmation with day and shift hours',
      text: 'Thank you! I can work the morning shift on Friday, 8:00 AM to 4:00 PM.',
    },
  ];
  let typingDrillIdx = 0;
  let typingStartedAt = null;
  const typingCompleted = Object.create(null);

  function updateTypingCompletedBadge() {
    if (!$('diglit-typing-completed')) return;
    const doneCount = TYPING_DRILLS.filter(d => typingCompleted[d.id]).length;
    $('diglit-typing-completed').textContent = doneCount + ' of ' + TYPING_DRILLS.length + ' drills completed';
  }

  function renderTypingDrillPicker() {
    const picker = $('diglit-typing-picker');
    if (!picker) return;
    picker.replaceChildren();
    TYPING_DRILLS.forEach((drill, idx) => {
      const label = drill.title + (typingCompleted[drill.id] ? ' ✓' : '');
      const btn = button(label, () => {
        typingDrillIdx = idx;
        typingStartedAt = null;
        if ($('diglit-typing-input')) $('diglit-typing-input').value = '';
        renderTypingDrill();
        $('diglit-typing-input')?.focus?.();
      });
      btn.dataset.typingIdx = String(idx);
      btn.setAttribute('aria-pressed', String(idx === typingDrillIdx));
      picker.append(btn);
    });
  }

  function evaluateTypingInput() {
    const drill = TYPING_DRILLS[typingDrillIdx];
    const targetEl = $('diglit-typing-target');
    const inputEl = $('diglit-typing-input');
    if (!drill || !targetEl || !inputEl) return;
    const target = drill.text;
    const typed = String(inputEl.value || '');
    if (!typed.length) {
      typingStartedAt = null;
    } else if (!typingStartedAt) {
      typingStartedAt = Date.now();
    }
    targetEl.replaceChildren();
    let matched = 0;
    for (let i = 0; i < target.length; i += 1) {
      let cls = 'todo';
      if (i < typed.length) {
        if (typed[i] === target[i]) {
          cls = 'ok';
          matched += 1;
        } else {
          cls = 'wrong';
        }
      } else if (i === typed.length) {
        cls = 'cur';
      }
      targetEl.append(el('span', target[i], 'typing-char ' + cls));
    }
    if (typed.length > target.length) {
      targetEl.append(el('span', typed.slice(target.length), 'typing-char wrong'));
    }
    const compared = typed.length;
    const accuracy = compared > 0 ? Math.round((matched / compared) * 100) : null;
    const elapsedMin = typingStartedAt ? Math.max((Date.now() - typingStartedAt) / 60000, 1 / 60) : 0;
    const wpm = (compared > 0 && elapsedMin > 0) ? Math.round((matched / 5) / elapsedMin) : 0;
    if ($('diglit-typing-accuracy')) {
      $('diglit-typing-accuracy').textContent = accuracy === null ? 'Accuracy: —' : 'Accuracy: ' + accuracy + '%';
    }
    if ($('diglit-typing-wpm')) {
      $('diglit-typing-wpm').textContent = 'WPM: ' + wpm;
    }
    const fbEl = $('diglit-typing-feedback');
    if (!fbEl) return;
    if (typed === target) {
      const newlyDone = !typingCompleted[drill.id];
      typingCompleted[drill.id] = true;
      updateTypingCompletedBadge();
      if (newlyDone) renderTypingDrillPicker();
      fbEl.className = 'typing-feedback small is-complete';
      fbEl.textContent = 'Exact match! 100% accuracy · ' + wpm + ' WPM. Press Next drill to continue.';
      if (newlyDone) notify('Completed typing drill ' + (typingDrillIdx + 1) + ' of ' + TYPING_DRILLS.length + ' (' + wpm + ' WPM).');
    } else if (!compared) {
      fbEl.className = 'typing-feedback small';
      fbEl.textContent = 'Type the line above to check your accuracy and speed.';
    } else {
      const mismatches = compared - matched;
      if (mismatches === 0) {
        fbEl.className = 'typing-feedback small is-on-track';
        fbEl.textContent = matched + ' of ' + target.length + ' characters matched · ' + accuracy + '% accuracy · ' + wpm + ' WPM.';
      } else {
        fbEl.className = 'typing-feedback small is-mismatch';
        fbEl.textContent = mismatches + (mismatches === 1 ? ' character needs' : ' characters need') + ' fixing · ' + accuracy + '% accuracy · ' + wpm + ' WPM.';
      }
    }
  }

  function renderTypingDrill() {
    const drill = TYPING_DRILLS[typingDrillIdx];
    if (!drill || !$('diglit-typing-sandbox')) return;
    if ($('diglit-typing-focus')) $('diglit-typing-focus').textContent = 'Drill ' + (typingDrillIdx + 1) + ' of ' + TYPING_DRILLS.length + ' · ' + drill.focus;
    if ($('diglit-typing-drill-title')) $('diglit-typing-drill-title').textContent = drill.title;
    if ($('diglit-typing-prompt-sr')) $('diglit-typing-prompt-sr').textContent = 'Target text: ' + drill.text;
    updateTypingCompletedBadge();
    renderTypingDrillPicker();
    evaluateTypingInput();
  }

  function resetDigLitTypingSandbox() {
    typingDrillIdx = 0;
    typingStartedAt = null;
    for (const key of Object.keys(typingCompleted)) delete typingCompleted[key];
    if ($('diglit-typing-input')) $('diglit-typing-input').value = '';
    renderTypingDrill();
  }

  function openOfflineTypingSandbox() {
    if ($('dashboard')?.hidden) view('dashboard');
    setStudioTab('tab-diglit', { scrollTop: false });
    const box = $('diglit-typing-sandbox');
    if (!box) return;
    revealAncestorDetails(box);
    if (typeof box.scrollIntoView === 'function') {
      box.scrollIntoView({ behavior: 'auto', block: 'start' });
    }
    const input = $('diglit-typing-input');
    if (input && typeof input.focus === 'function') {
      input.focus({ preventScroll: true });
    } else if ($('diglit-typing-title') && typeof $('diglit-typing-title').focus === 'function') {
      $('diglit-typing-title').focus({ preventScroll: true });
    }
  }

  function initTypingLinkOfflineInterceptor() {
    const typingLink = $('typing-link');
    if (!typingLink) return;
    typingLink.addEventListener('click', event => {
      event.preventDefault();
      openOfflineTypingSandbox();
      notify('Built-in offline typing drill is ready below. Practice all 6 keyboard drills without internet.');
    });
  }

  function initDigLitTypingSandbox() {
    if (!$('diglit-typing-sandbox')) return;
    if ($('diglit-typing-input')) {
      $('diglit-typing-input').oninput = evaluateTypingInput;
    }
    if ($('diglit-typing-clear')) {
      $('diglit-typing-clear').onclick = () => {
        typingStartedAt = null;
        if ($('diglit-typing-input')) $('diglit-typing-input').value = '';
        evaluateTypingInput();
        $('diglit-typing-input')?.focus?.();
      };
    }
    if ($('diglit-typing-next')) {
      $('diglit-typing-next').onclick = () => {
        typingDrillIdx = (typingDrillIdx + 1) % TYPING_DRILLS.length;
        typingStartedAt = null;
        if ($('diglit-typing-input')) $('diglit-typing-input').value = '';
        renderTypingDrill();
        $('diglit-typing-input')?.focus?.();
      };
    }
    renderTypingDrill();
  }

  // ==================== v3 UPGRADE 6: 18 PURE-VECTOR SVG ROAD SIGNS + 18 CNA CLINICAL MATH ====================
  const SVG_NS = document.querySelector('svg').namespaceURI;
  function svgEl(tag, attrs = {}, text) {
    const node = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function renderRoadSignSvg(sign) {
    const svg = svgEl('svg', { viewBox: '0 0 120 120', role: 'img', 'aria-label': sign.name + ' road sign' });
    const bg = sign.bgColor || '#FACC15';
    const fg = sign.fgColor || '#111827';
    const bd = sign.borderColor || '#111827';

    // 1. Official MUTCD shape backdrop
    if (sign.shape === 'octagon') {
      svg.append(
        svgEl('polygon', { points: '38,8 82,8 112,38 112,82 82,112 38,112 8,82 8,38', fill: bg, stroke: bd, 'stroke-width': 4 }),
        svgEl('polygon', { points: '40,14 80,14 106,40 106,80 80,106 40,106 14,80 14,40', fill: 'none', stroke: bd, 'stroke-width': 2.5 }),
      );
    } else if (sign.shape === 'triangle') {
      svg.append(
        svgEl('polygon', { points: '10,16 110,16 60,108', fill: '#C8102E', stroke: '#C8102E', 'stroke-width': 4, 'stroke-linejoin': 'round' }),
        svgEl('polygon', { points: '25,26 95,26 60,90', fill: '#FFFFFF' }),
      );
    } else if (sign.shape === 'diamond') {
      svg.append(
        svgEl('polygon', { points: '60,6 114,60 60,114 6,60', fill: bg, stroke: bd, 'stroke-width': 4, 'stroke-linejoin': 'round' }),
        svgEl('polygon', { points: '60,14 106,60 60,106 14,60', fill: 'none', stroke: bd, 'stroke-width': 2 }),
      );
    } else if (sign.shape === 'pentagon') {
      svg.append(
        svgEl('polygon', { points: '60,8 106,44 96,110 24,110 14,44', fill: bg, stroke: bd, 'stroke-width': 4, 'stroke-linejoin': 'round' }),
        svgEl('polygon', { points: '60,15 99,46 91,104 29,104 21,46', fill: 'none', stroke: bd, 'stroke-width': 2 }),
      );
    } else if (sign.shape === 'circle') {
      svg.append(
        svgEl('circle', { cx: 60, cy: 60, r: 52, fill: bg, stroke: bd, 'stroke-width': 4 }),
        svgEl('circle', { cx: 60, cy: 60, r: 46, fill: 'none', stroke: bd, 'stroke-width': 2 }),
      );
    } else if (sign.shape === 'pennant') {
      svg.append(
        svgEl('polygon', { points: '10,20 112,60 10,100', fill: bg, stroke: bd, 'stroke-width': 4, 'stroke-linejoin': 'round' }),
      );
    } else if (sign.shape === 'rect-h') {
      svg.append(
        svgEl('rect', { x: 6, y: 26, width: 108, height: 68, rx: 8, fill: bg, stroke: bd, 'stroke-width': 4 }),
        svgEl('rect', { x: 12, y: 32, width: 96, height: 56, rx: 4, fill: 'none', stroke: bd, 'stroke-width': 2 }),
      );
    } else {
      // rect-v default
      svg.append(
        svgEl('rect', { x: 18, y: 8, width: 84, height: 104, rx: 8, fill: bg, stroke: bd, 'stroke-width': 4 }),
        svgEl('rect', { x: 24, y: 14, width: 72, height: 92, rx: 4, fill: 'none', stroke: bd, 'stroke-width': 2 }),
      );
    }

    // 2. Symbol / legend vector graphics for all 18 symbolCodes
    const code = sign.symbolCode;
    if (code === 'stop') {
      svg.append(svgEl('text', { x: 60, y: 69, 'text-anchor': 'middle', fill: '#FFFFFF', 'font-size': 27, 'font-weight': 800, 'font-family': 'sans-serif' }, 'STOP'));
    } else if (code === 'yield') {
      svg.append(svgEl('text', { x: 60, y: 50, 'text-anchor': 'middle', fill: '#C8102E', 'font-size': 15, 'font-weight': 800, 'font-family': 'sans-serif' }, 'YIELD'));
    } else if (code === 'do-not-enter') {
      svg.append(
        svgEl('circle', { cx: 60, cy: 60, r: 34, fill: '#C8102E', stroke: '#FFFFFF', 'stroke-width': 2.5 }),
        svgEl('rect', { x: 34, y: 53, width: 52, height: 14, rx: 2, fill: '#FFFFFF' }),
        svgEl('text', { x: 60, y: 45, 'text-anchor': 'middle', fill: '#FFFFFF', 'font-size': 10.5, 'font-weight': 800 }, 'DO NOT'),
        svgEl('text', { x: 60, y: 80, 'text-anchor': 'middle', fill: '#FFFFFF', 'font-size': 10.5, 'font-weight': 800 }, 'ENTER'),
      );
    } else if (code === 'wrong-way') {
      svg.append(
        svgEl('text', { x: 60, y: 56, 'text-anchor': 'middle', fill: '#FFFFFF', 'font-size': 18, 'font-weight': 800 }, 'WRONG'),
        svgEl('text', { x: 60, y: 78, 'text-anchor': 'middle', fill: '#FFFFFF', 'font-size': 18, 'font-weight': 800 }, 'WAY'),
      );
    } else if (code === 'one-way') {
      svg.append(
        svgEl('polygon', { points: '22,52 72,52 72,41 99,60 72,79 72,68 22,68', fill: '#FFFFFF' }),
        svgEl('text', { x: 54, y: 64, 'text-anchor': 'middle', fill: '#111827', 'font-size': 11, 'font-weight': 800 }, 'ONE WAY'),
      );
    } else if (code === 'no-left') {
      svg.append(
        svgEl('path', { d: 'M68,88 L68,52 L44,52', fill: 'none', stroke: '#111827', 'stroke-width': 7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }),
        svgEl('polygon', { points: '34,52 49,42 49,62', fill: '#111827' }),
        svgEl('circle', { cx: 60, cy: 60, r: 32, fill: 'none', stroke: '#C8102E', 'stroke-width': 7 }),
        svgEl('line', { x1: 38, y1: 38, x2: 82, y2: 82, stroke: '#C8102E', 'stroke-width': 7 }),
      );
    } else if (code === 'school') {
      svg.append(
        svgEl('circle', { cx: 48, cy: 40, r: 6.5, fill: fg }),
        svgEl('path', { d: 'M48,48 L48,70 L39,92 M48,70 L56,92 M36,56 L58,56', fill: 'none', stroke: fg, 'stroke-width': 5, 'stroke-linecap': 'round' }),
        svgEl('circle', { cx: 74, cy: 45, r: 5.5, fill: fg }),
        svgEl('path', { d: 'M74,52 L74,72 L67,92 M74,72 L81,92 M64,60 L84,60', fill: 'none', stroke: fg, 'stroke-width': 4.5, 'stroke-linecap': 'round' }),
      );
    } else if (code === 'pedestrian') {
      svg.append(
        svgEl('circle', { cx: 60, cy: 36, r: 7, fill: fg }),
        svgEl('path', { d: 'M60,44 L58,66 L46,88 M58,66 L72,88 M46,56 L60,50 L74,60', fill: 'none', stroke: fg, 'stroke-width': 5.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }),
      );
    } else if (code === 'railroad') {
      svg.append(
        svgEl('line', { x1: 26, y1: 26, x2: 94, y2: 94, stroke: fg, 'stroke-width': 8 }),
        svgEl('line', { x1: 94, y1: 26, x2: 26, y2: 94, stroke: fg, 'stroke-width': 8 }),
        svgEl('text', { x: 30, y: 67, 'text-anchor': 'middle', fill: fg, 'font-size': 22, 'font-weight': 900 }, 'R'),
        svgEl('text', { x: 90, y: 67, 'text-anchor': 'middle', fill: fg, 'font-size': 22, 'font-weight': 900 }, 'R'),
      );
    } else if (code === 'moose') {
      svg.append(
        svgEl('path', { d: 'M34,66 C34,54 48,48 64,48 L78,44 L88,48 L84,56 L76,56 L74,66 L76,84 L70,84 L68,69 L48,69 L44,84 L38,84 L40,68 Z', fill: fg }),
        svgEl('path', { d: 'M72,44 L66,32 L72,35 L76,29 L80,37 L86,33 L82,45', fill: 'none', stroke: fg, 'stroke-width': 3.2, 'stroke-linecap': 'round' }),
      );
    } else if (code === 'slippery') {
      svg.append(
        svgEl('rect', { x: 43, y: 34, width: 34, height: 18, rx: 4, fill: fg }),
        svgEl('rect', { x: 48, y: 27, width: 24, height: 9, rx: 3, fill: fg }),
        svgEl('path', { d: 'M48,54 C40,64 62,72 48,86 M72,54 C64,64 86,72 72,86', fill: 'none', stroke: fg, 'stroke-width': 4.5, 'stroke-linecap': 'round' }),
      );
    } else if (code === 'merge') {
      svg.append(
        svgEl('line', { x1: 52, y1: 88, x2: 52, y2: 36, stroke: fg, 'stroke-width': 7, 'stroke-linecap': 'round' }),
        svgEl('polygon', { points: '52,24 41,42 63,42', fill: fg }),
        svgEl('path', { d: 'M76,84 L55,58', fill: 'none', stroke: fg, 'stroke-width': 6.5, 'stroke-linecap': 'round' }),
      );
    } else if (code === 'divided') {
      svg.append(
        svgEl('path', { d: 'M46,88 L46,42', fill: 'none', stroke: fg, 'stroke-width': 5.5 }),
        svgEl('polygon', { points: '46,32 39,45 53,45', fill: fg }),
        svgEl('path', { d: 'M74,34 L74,80', fill: 'none', stroke: fg, 'stroke-width': 5.5 }),
        svgEl('polygon', { points: '74,90 67,77 81,77', fill: fg }),
        svgEl('path', { d: 'M55,34 C55,48 65,48 65,34 Z', fill: fg }),
      );
    } else if (code === 'speed-35') {
      svg.append(
        svgEl('text', { x: 60, y: 36, 'text-anchor': 'middle', fill: fg, 'font-size': 13, 'font-weight': 800 }, 'SPEED'),
        svgEl('text', { x: 60, y: 51, 'text-anchor': 'middle', fill: fg, 'font-size': 13, 'font-weight': 800 }, 'LIMIT'),
        svgEl('text', { x: 60, y: 92, 'text-anchor': 'middle', fill: fg, 'font-size': 40, 'font-weight': 900 }, '35'),
      );
    } else if (code === 'work-zone') {
      svg.append(
        svgEl('circle', { cx: 64, cy: 38, r: 6.5, fill: fg }),
        svgEl('path', { d: 'M62,46 L56,66 L46,84 M56,66 L68,84 M44,58 L76,50 M42,74 L52,84', fill: 'none', stroke: fg, 'stroke-width': 5, 'stroke-linecap': 'round' }),
        svgEl('polygon', { points: '34,84 48,84 41,72', fill: fg }),
      );
    } else if (code === 'no-passing') {
      svg.append(
        svgEl('text', { x: 46, y: 52, 'text-anchor': 'middle', fill: fg, 'font-size': 11.5, 'font-weight': 800 }, 'NO'),
        svgEl('text', { x: 48, y: 65, 'text-anchor': 'middle', fill: fg, 'font-size': 11.5, 'font-weight': 800 }, 'PASSING'),
        svgEl('text', { x: 46, y: 78, 'text-anchor': 'middle', fill: fg, 'font-size': 11.5, 'font-weight': 800 }, 'ZONE'),
      );
    } else if (code === 'curve-right') {
      svg.append(
        svgEl('path', { d: 'M46,88 L46,60 C46,48 56,44 74,44', fill: 'none', stroke: fg, 'stroke-width': 8, 'stroke-linecap': 'round' }),
        svgEl('polygon', { points: '88,44 70,33 70,55', fill: fg }),
      );
    } else if (code === 'roundabout') {
      svg.append(
        svgEl('circle', { cx: 60, cy: 60, r: 22, fill: 'none', stroke: fg, 'stroke-width': 6, 'stroke-dasharray': '30 14' }),
        svgEl('polygon', { points: '60,31 52,42 66,44', fill: fg }),
        svgEl('polygon', { points: '84,72 72,72 78,60', fill: fg }),
        svgEl('polygon', { points: '38,72 48,78 46,64', fill: fg }),
      );
    } else {
      svg.append(svgEl('text', { x: 60, y: 64, 'text-anchor': 'middle', fill: fg, 'font-size': 12, 'font-weight': 800 }, sign.labelText || sign.name));
    }
    return svg;
  }

  function visibleSigns() {
    if (!workforceSpecials) return [];
    return workforceSpecials.roadSigns.filter(s => signsCatFilter === 'all' || s.category === signsCatFilter);
  }

  function renderRoadSigns() {
    if (!workforceSpecials || !$('signs-study-grid')) return;
    const total = workforceSpecials.roadSigns.length;
    const answered = Object.keys(signMarks).length;
    const correct = Object.values(signMarks).filter(Boolean).length;
    $('signs-quiz-score').textContent = answered ? answered + ' of ' + total + ' quizzed (' + correct + ' correct)' : '0 of ' + total + ' quizzed';
    $('signs-mode-study').setAttribute('aria-pressed', String(signsMode === 'study'));
    $('signs-mode-quiz').setAttribute('aria-pressed', String(signsMode === 'quiz'));
    $('signs-study-grid').hidden = signsMode !== 'study';
    $('signs-quiz-stage').hidden = signsMode !== 'quiz';
    for (const btn of $('signs-cat-filters').children) {
      btn.setAttribute('aria-pressed', String(btn.dataset.signCat === signsCatFilter));
    }

    const vis = visibleSigns();
    const bmvUrlFor = sign => './pae_bridge_audio/bmv-' + String(sign.id || '').replace(/[^a-z0-9_-]/gi, '') + '.mp3';
    $('signs-study-grid').replaceChildren();
    for (const sign of vis) {
      const card = el('article', undefined, 'sign-card');
      card.dataset.signId = sign.id;
      const wrap = el('div', undefined, 'sign-svg-wrap');
      wrap.append(renderRoadSignSvg(sign));
      const ruleBox = el('p', sign.maineRule, 'sign-rule');
      ruleBox.hidden = true;
      const flipBtn = button('Flip for Maine Rule', () => {
        const show = ruleBox.hidden;
        ruleBox.hidden = !show;
        flipBtn.setAttribute('aria-expanded', String(show));
        flipBtn.textContent = show ? 'Hide Maine Rule' : 'Flip for Maine Rule';
      });
      flipBtn.setAttribute('aria-expanded', 'false');
      const signAudioUrl = bmvUrlFor(sign);
      const signSpoken = sign.name + '. ' + sign.maineRule;
      const listenBtn = button('Listen', () => playGuidedAudioUrl(signAudioUrl, signSpoken, 'en', 1, 'signs-audio-stop', 'signs-audio-note'), 'Listen to Maine rule for ' + sign.name);
      listenBtn.dataset.audioUrl = signAudioUrl;
      const cardActs = el('div', undefined, 'actions');
      cardActs.append(flipBtn, listenBtn);
      card.append(wrap, el('p', sign.category + ' · ' + sign.shape, 'overline'), el('h3', sign.name), cardActs, ruleBox);
      $('signs-study-grid').append(card);
    }

    if (signsMode === 'quiz' && vis.length) {
      if (signsQuizIdx >= vis.length) signsQuizIdx = 0;
      const cur = vis[signsQuizIdx];
      $('signs-q-pos').textContent = 'Sign Quiz ' + (signsQuizIdx + 1) + ' of ' + vis.length;
      $('signs-q-cat').textContent = cur.category + ' · ' + cur.shape;
      $('signs-q-svg').replaceChildren(renderRoadSignSvg(cur));
      $('signs-q-prompt').textContent = cur.quiz.prompt;
      if ($('signs-q-listen')) {
        const curAudioUrl = bmvUrlFor(cur);
        $('signs-q-listen').dataset.audioUrl = curAudioUrl;
        $('signs-q-listen').onclick = () => playGuidedAudioUrl(curAudioUrl, cur.name + '. ' + cur.maineRule, 'en', 1, 'signs-audio-stop', 'signs-audio-note');
      }
      const fb = $('signs-q-fb');
      fb.hidden = true;
      $('signs-q-choices').replaceChildren();
      cur.quiz.choices.forEach((choice, cIdx) => {
        const btn = button('ABCD'[cIdx] + '. ' + choice, () => {
          const ok = cIdx === cur.quiz.answer;
          signMarks[cur.id] = ok;
          notePracticeQuestion(cur.id);
          fb.hidden = false;
          fb.className = 'quiz-fb' + (ok ? '' : ' wrong');
          appendChoiceRationaleFeedback(fb, ok, (ok ? 'Correct · ' : 'Review · ') + cur.quiz.explanation, cur.quiz.choiceRationales, cIdx);
          const a = Object.keys(signMarks).length;
          const c = Object.values(signMarks).filter(Boolean).length;
          $('signs-quiz-score').textContent = a + ' of ' + total + ' quizzed (' + c + ' correct)';
          updateSaveButtonLabels();
        });
        btn.className = 'rp-choice-btn';
        btn.style.width = '100%';
        btn.style.marginTop = '.45rem';
        $('signs-q-choices').append(btn);
      });
    }
  }

  function initRoadSigns() {
    if (!workforceSpecials || !$('signs-cat-filters')) return;
    const cats = Array.from(new Set(workforceSpecials.roadSigns.map(s => s.category)));
    $('signs-cat-filters').replaceChildren();
    for (const [key, label] of [['all', 'All (18)'], ...cats.map(c => [c, c])]) {
      const btn = button(label, () => {
        signsCatFilter = key;
        signsQuizIdx = 0;
        renderRoadSigns();
      });
      btn.dataset.signCat = key;
      $('signs-cat-filters').append(btn);
    }
    $('signs-mode-study').onclick = () => { signsMode = 'study'; renderRoadSigns(); };
    $('signs-mode-quiz').onclick = () => { signsMode = 'quiz'; renderRoadSigns(); };
    $('signs-q-prev').onclick = () => {
      const vis = visibleSigns();
      if (!vis.length) return;
      signsQuizIdx = (signsQuizIdx - 1 + vis.length) % vis.length;
      renderRoadSigns();
    };
    $('signs-q-next').onclick = () => {
      const vis = visibleSigns();
      if (!vis.length) return;
      signsQuizIdx = (signsQuizIdx + 1) % vis.length;
      renderRoadSigns();
    };
    renderRoadSigns();
  }

  function renderClinicalMath() {
    if (!workforceSpecials || !$('cm-list')) return;
    const total = workforceSpecials.clinicalMath.length;
    const answered = Object.keys(cmMarks).length;
    const correct = Object.values(cmMarks).filter(Boolean).length;
    $('cm-progress').textContent = answered ? answered + ' of ' + total + ' answered (' + correct + ' correct)' : '0 of ' + total + ' answered';
    for (const btn of $('cm-topic-filters').children) {
      btn.setAttribute('aria-pressed', String(btn.dataset.cmTopic === cmTopicFilter));
    }
    const vis = workforceSpecials.clinicalMath.filter(m => cmTopicFilter === 'all' || m.topic === cmTopicFilter);
    $('cm-list').replaceChildren();
    for (const item of vis) {
      const tile = el('fieldset', undefined, 'mod-tile' + (cmMarks[item.id] === true ? ' done' : ''));
      tile.dataset.cmId = item.id;
      const meta = el('div', undefined, 'mod-meta');
      meta.append(el('span', item.topic), el('span', cmMarks[item.id] === true ? 'Correct ✓' : cmMarks[item.id] === false ? 'Review' : 'Drill'));
      const top = el('div');
      const cmAudioUrl = './pae_bridge_audio/cna-math-' + String(item.id || '').replace(/[^a-z0-9_-]/gi, '') + '.mp3';
      const cmSpoken = [item.scenario, item.prompt].filter(Boolean).join(' ');
      const cmAudioRow = el('div', undefined, 'cm-audio-actions');
      const cmListenBtn = button('Listen', () => playGuidedAudioUrl(cmAudioUrl, cmSpoken, 'en', 1, 'cm-audio-stop', 'cm-audio-note'), 'Listen to clinical math drill ' + item.id);
      cmListenBtn.className = 'cm-listen-btn';
      cmListenBtn.dataset.audioUrl = cmAudioUrl;
      cmAudioRow.append(cmListenBtn);
      top.append(meta, el('p', item.scenario, 'small'), el('h3', item.prompt), cmAudioRow);
      const fb = el('p', '', 'quiz-fb');
      fb.hidden = true;
      item.choices.forEach((choice, cIdx) => {
        const lab = el('label', undefined, 'auto');
        const radio = el('input');
        radio.type = 'radio';
        radio.name = 'cm-' + item.id;
        radio.value = String(cIdx);
        radio.onchange = () => {
          const ok = cIdx === item.answer;
          cmMarks[item.id] = ok;
          notePracticeQuestion(item.id);
          fb.hidden = false;
          fb.className = 'quiz-fb' + (ok ? '' : ' wrong');
          appendChoiceRationaleFeedback(fb, ok, (ok ? 'Correct! ' : 'Not quite — ') + 'Answer: ' + item.choices[item.answer] + '. ' + item.workplaceTip, item.choiceRationales, cIdx);
          const a = Object.keys(cmMarks).length;
          const c = Object.values(cmMarks).filter(Boolean).length;
          $('cm-progress').textContent = a + ' of ' + total + ' answered (' + c + ' correct)';
          tile.classList.toggle('done', ok);
          updateSaveButtonLabels();
        };
        lab.append(radio, el('span', choice));
        top.append(lab);
      });
      const det = el('details');
      det.append(el('summary', 'Show step-by-step worked solution'));
      const ol = el('ol', undefined, 'tutor-steps');
      for (const st of item.workedSteps) ol.append(el('li', st));
      det.append(ol, el('p', 'Workplace tip: ' + item.workplaceTip, 'small'));
      tile.append(top, fb, det);
      $('cm-list').append(tile);
    }
  }

  function initClinicalMath() {
    if (!workforceSpecials || !$('cm-topic-filters')) return;
    const topics = Array.from(new Set(workforceSpecials.clinicalMath.map(m => m.topic)));
    $('cm-topic-filters').replaceChildren();
    for (const [key, label] of [['all', 'All (18)'], ...topics.map(tp => [tp, tp])]) {
      const btn = button(label, () => {
        cmTopicFilter = key;
        renderClinicalMath();
      });
      btn.dataset.cmTopic = key;
      $('cm-topic-filters').append(btn);
    }
    renderClinicalMath();
  }

  // ==================== v3 UPGRADE 7: COORDINATOR BULK CSV ROLLUP & CHALKBOARD HONOR ROLL ====================
  function parseCsvRow(line) {
    const out = [];
    let cur = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i += 1) {
      const ch = line[i];
      if (inQuotes) {
        if (ch === '"' && line[i + 1] === '"') { cur += '"'; i += 1; }
        else if (ch === '"') inQuotes = false;
        else cur += ch;
      } else if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        out.push(cur);
        cur = '';
      } else {
        cur += ch;
      }
    }
    out.push(cur);
    return out.map(cell => cell.trim().replace(/^'(?=[=+\-@])/, ''));
  }

  function parsePracticeCsvText(csvText) {
    const lines = String(csvText || '').split(/\r?\n/).filter(l => l.trim());
    if (lines.length < 2) return [];
    const header = parseCsvRow(lines[0]).map(h => h.toLowerCase());
    const iCode = header.indexOf('learner_code');
    const iDate = header.indexOf('session_date');
    const iTrack = header.indexOf('program_track');
    const iNote = header.indexOf('activity_note');
    const iMin = header.indexOf('minutes');
    const iHiset = header.indexOf('hiset_readiness_pct');
    if (iCode < 0 || iMin < 0) return [];
    const rows = [];
    for (let r = 1; r < lines.length; r += 1) {
      const cols = parseCsvRow(lines[r]);
      const mins = Number(cols[iMin]);
      if (!Number.isFinite(mins) || mins <= 0 || mins > 6000) continue;
      const note = (iNote >= 0 && cols[iNote]) || '';
      let hisetPct = iHiset >= 0 && cols[iHiset] ? Number(cols[iHiset]) : NaN;
      if (!Number.isFinite(hisetPct)) {
        const m = note.match(/HiSET[^0-9]*(\d{2,3})%/i);
        if (m) hisetPct = Number(m[1]);
      }
      rows.push({
        code: sanitizeCode(cols[iCode] || 'PAE-Learner') || 'PAE-Learner',
        date: iDate >= 0 && cols[iDate] ? cols[iDate].slice(0, 10) : todayIso(),
        track: (iTrack >= 0 && cols[iTrack]) ? cols[iTrack].slice(0, 40) : 'Learning Lab',
        note: note.slice(0, 80),
        minutes: Math.round(mins),
        hisetPct: Number.isFinite(hisetPct) ? Math.min(100, Math.max(0, hisetPct)) : null,
      });
    }
    return rows;
  }

  function clearRollupData(silent = false) {
    rollupEpoch += 1;
    rollupSample = false;
    rollupRows = [];
    for (const id of ['rollup-kpis', 'rollup-honor-badges', 'rollup-hiset-alerts', 'rollup-skills-tbody', 'rollup-learners-tbody']) {
      $(id)?.replaceChildren();
    }
    rollupFileCount = 0;
    if ($('rollup-file-input')) $('rollup-file-input').value = '';
    if ($('rollup-output')) $('rollup-output').hidden = true;
    if ($('rollup-clear')) $('rollup-clear').hidden = true;
    if ($('rollup-status-badge')) $('rollup-status-badge').textContent = '0 files loaded';
    if (!silent) notify('Cleared Coordinator CSV Rollup from memory.');
  }

  function summarizeRollup() {
    const byLearner = new Map();
    const bySkill = new Map();
    let totalMins = 0;
    for (const row of rollupRows) {
      totalMins += row.minutes;
      if (!bySkill.has(row.track)) bySkill.set(row.track, { track: row.track, sessions: 0, minutes: 0 });
      const sk = bySkill.get(row.track);
      sk.sessions += 1;
      sk.minutes += row.minutes;

      if (!byLearner.has(row.code)) {
        byLearner.set(row.code, { code: row.code, sessions: 0, minutes: 0, tracks: new Map(), maxHisetPct: null });
      }
      const lr = byLearner.get(row.code);
      lr.sessions += 1;
      lr.minutes += row.minutes;
      lr.tracks.set(row.track, (lr.tracks.get(row.track) || 0) + row.minutes);
      if (row.hisetPct !== null && (lr.maxHisetPct === null || row.hisetPct > lr.maxHisetPct)) {
        lr.maxHisetPct = row.hisetPct;
      }
    }
    const learners = Array.from(byLearner.values()).map(lr => {
      let topTrack = 'Learning Lab';
      let topMins = -1;
      for (const [tr, m] of lr.tracks.entries()) {
        if (m > topMins) { topMins = m; topTrack = tr; }
      }
      const tier = milestoneStatusFor(lr.minutes);
      return { ...lr, hours: +(lr.minutes / 60).toFixed(2), topTrack, tier };
    }).sort((a, b) => b.minutes - a.minutes);
    const skills = Array.from(bySkill.values()).sort((a, b) => b.minutes - a.minutes);
    return { totalMins, totalHours: +(totalMins / 60).toFixed(2), learners, skills };
  }

  function renderRollupDashboard() {
    if (!$('rollup-output')) return;
    if (!rollupRows.length) {
      $('rollup-output').hidden = true;
      $('rollup-clear').hidden = true;
      $('rollup-status-badge').textContent = '0 files loaded';
      return;
    }
    const sum = summarizeRollup();
    const honor = sum.learners.filter(l => l.minutes >= 600);
    const hisetReady = sum.learners.filter(l => l.maxHisetPct !== null && l.maxHisetPct >= 80);

    $('rollup-output').hidden = false;
    $('rollup-clear').hidden = false;
    $('rollup-status-badge').textContent = (rollupSample ? 'Sample · ' : '') + rollupFileCount + ' file' + (rollupFileCount === 1 ? '' : 's') + ' · ' + sum.learners.length + ' learners';

    $('rollup-kpis').replaceChildren();
    const kpis = [
      ['Total Learners', String(sum.learners.length), true],
      ['Reported practice hours', sum.totalHours.toFixed(2) + ' hrs', true],
      ['Practice milestones', honor.length + ' learner' + (honor.length === 1 ? '' : 's') + ' (10/20/40+ hr)', honor.length > 0],
      ['HiSET practice at 80% or higher', hisetReady.length + ' alert' + (hisetReady.length === 1 ? '' : 's'), hisetReady.length > 0],
    ];
    for (const [k, v, good] of kpis) {
      const card = el('div', undefined, 'metric-card ' + (good ? 'pass' : ''));
      card.append(el('strong', k), el('span', v));
      $('rollup-kpis').append(card);
    }

    $('rollup-honor-badges').replaceChildren();
    if (!honor.length) {
      $('rollup-honor-badges').append(el('span', 'No one has logged 10 hours of independent practice yet.', 'chalk-badge'));
    } else {
      for (const lr of honor) {
        const tierClass = lr.minutes >= 2400 ? 'tier-40' : lr.minutes >= 1200 ? 'tier-20' : 'tier-10';
        const badge = el('span', lr.code + ' · ' + lr.hours.toFixed(1) + ' hrs (' + lr.tier + ')', 'chalk-badge ' + tierClass);
        $('rollup-honor-badges').append(badge);
      }
    }

    $('rollup-hiset-alerts').replaceChildren();
    if (hisetReady.length) {
      $('rollup-hiset-alerts-box').hidden = false;
      for (const lr of hisetReady) {
        $('rollup-hiset-alerts').append(el('li', lr.code + ' — HiSET Simulated Exam ' + lr.maxHisetPct + '% (review practice with a teacher)'));
      }
    } else {
      $('rollup-hiset-alerts-box').hidden = true;
    }

    $('rollup-skills-tbody').replaceChildren();
    for (const sk of sum.skills) {
      const tr = $('rollup-skills-tbody').insertRow();
      tr.append(el('td', sk.track), el('td', String(sk.sessions)), el('td', (sk.minutes / 60).toFixed(2) + ' hrs'));
    }
    $('rollup-learners-tbody').replaceChildren();
    for (const lr of sum.learners) {
      const tr = $('rollup-learners-tbody').insertRow();
      tr.append(el('td', lr.code), el('td', lr.hours.toFixed(2) + ' hrs'), el('td', lr.topTrack), el('td', lr.tier));
    }
  }

  function loadSampleCohort() {
    const sampleCsvs = [
      'learner_code,session_date,program_track,activity_note,minutes,hiset_readiness_pct\nPAE-Casco-42,2027-04-10,HiSET Simulated Exam,HiSET Mock: 88%,1200,88\nPAE-Casco-42,2027-04-14,HiSET Essay,Paired-passage draft,1320,88',
      'learner_code,session_date,program_track,activity_note,minutes,hiset_readiness_pct\nPAE-Pine-19,2027-04-11,ESOL Levels 1-5,Level 3 listening + role-play,780,\nPAE-Pine-19,2027-04-15,CASAS Authentic Docs,EFL 4 documents,540,',
      'learner_code,session_date,program_track,activity_note,minutes,hiset_readiness_pct\nPAE-Bay-07,2027-04-12,HiSET,Math & Science drills HiSET Mock: 82%,660,82',
      'learner_code,session_date,program_track,activity_note,minutes,hiset_readiness_pct\nPAE-Harbor-31,2027-04-13,Maine CNA,Clinical math & vitals,720,',
      'learner_code,session_date,program_track,activity_note,minutes,hiset_readiness_pct\nPAE-Bayside-04,2027-04-15,Digital Literacy,Phishing inbox & file sorter,390,',
    ];
    clearRollupData(true);
    rollupSample = true;
    for (const csv of sampleCsvs) rollupRows.push(...parsePracticeCsvText(csv));
    rollupFileCount = sampleCsvs.length;
    renderRollupDashboard();
    notify('Loaded 5 sample PAE learners (100% fictional pseudonym cohort).');
  }

  function ingestRollupFiles(fileList) {
    const files = Array.from(fileList || []).slice(0, 50);
    if (!files.length) return;
    if (rollupSample) clearRollupData(true);
    const epoch = rollupEpoch;
    let remaining = files.length;
    let addedFiles = 0;
    for (const file of files) {
      const reader = new FileReader();
      reader.onload = () => {
        if (epoch !== rollupEpoch) return;
        const parsed = parsePracticeCsvText(String(reader.result || ''));
        if (parsed.length) {
          rollupRows.push(...parsed);
          addedFiles += 1;
        }
        remaining -= 1;
        if (remaining === 0) {
          rollupFileCount += addedFiles;
          renderRollupDashboard();
          notify('Parsed ' + addedFiles + ' practice CSV file' + (addedFiles === 1 ? '' : 's') + ' locally in browser memory.');
        }
      };
      reader.onerror = () => {
        if (epoch !== rollupEpoch) return;
        remaining -= 1;
        if (remaining === 0) renderRollupDashboard();
      };
      reader.readAsText(file);
    }
  }

  function exportCombinedRollupCsv() {
    if (!rollupRows.length) return;
    const sum = summarizeRollup();
    const header = ['learner_code', 'sessions', 'reported_minutes', 'reported_practice_hours', 'top_study_area', 'milestone_tier', 'hiset_practice_pct', 'record_type'].join(',');
    const lines = [header];
    for (const lr of sum.learners) {
      lines.push([
        csvCell(lr.code),
        lr.sessions,
        lr.minutes,
        lr.hours.toFixed(2),
        csvCell(lr.topTrack),
        csvCell(lr.tier),
        lr.maxHisetPct !== null ? lr.maxHisetPct + '%' : '',
        csvCell(rollupSample ? 'Fictional sample' : 'Independent practice only'),
      ].join(','));
    }
    const csvText = lines.join('\r\n') + '\r\n';
    const link = el('a');
    try {
      link.href = URL.createObjectURL(new Blob([csvText], { type: 'text/csv;charset=utf-8' }));
      link.download = 'AlloFlow-Group-Practice-' + todayIso() + '.csv';
      document.body.append(link);
      link.click();
      notify('Private practice summary saved (' + sum.learners.length + ' learners).');
    } catch (_) {
      notify('This browser could not download the combined CSV.');
    } finally {
      link.remove();
      if (link.href) setTimeout(() => URL.revokeObjectURL(link.href), 5000);
    }
  }

  function initCoachRollup() {
    if (!$('rollup-dropzone')) return;
    $('rollup-load-sample').onclick = loadSampleCohort;
    $('rollup-clear').onclick = () => clearRollupData(false);
    $('rollup-export-csv').onclick = exportCombinedRollupCsv;
    $('rollup-file-input').onchange = ev => ingestRollupFiles(ev.target.files);
    const dz = $('rollup-dropzone');
    dz.ondragover = ev => { ev.preventDefault(); dz.classList.add('dragover'); };
    dz.ondragleave = () => dz.classList.remove('dragover');
    dz.ondrop = ev => {
      ev.preventDefault();
      dz.classList.remove('dragover');
      if (ev.dataTransfer?.files?.length) ingestRollupFiles(ev.dataTransfer.files);
    };
  }

  // ==================== WAVE B MODULE 1: PRE-LITERATE / SLIFE & EFL 1 PHONICS RAMP ====================
  function renderSurvivalSignSvg(svgKind, label) {
    const svg = svgEl('svg', { viewBox: '0 0 120 120', role: 'img', 'aria-label': (label || svgKind) + ' survival sign' });
    const k = String(svgKind || '');
    if (k === 'sign-exit') {
      svg.append(
        svgEl('rect', { x: 8, y: 24, width: 104, height: 72, rx: 8, fill: '#0f766e', stroke: '#064e3b', 'stroke-width': 4 }),
        svgEl('rect', { x: 14, y: 30, width: 92, height: 60, rx: 4, fill: 'none', stroke: '#ffffff', 'stroke-width': 2 }),
        svgEl('text', { x: 60, y: 66, 'text-anchor': 'middle', fill: '#ffffff', 'font-size': 28, 'font-weight': 900, 'font-family': 'sans-serif' }, 'EXIT'),
        svgEl('polygon', { points: '42,78 72,78 72,72 86,81 72,90 72,84 42,84', fill: '#a7f3d0' }),
      );
    } else if (k === 'sign-emergency-exit') {
      svg.append(
        svgEl('rect', { x: 8, y: 18, width: 104, height: 84, rx: 8, fill: '#b91c1c', stroke: '#7f1d1d', 'stroke-width': 4 }),
        svgEl('rect', { x: 14, y: 24, width: 92, height: 72, rx: 4, fill: 'none', stroke: '#ffffff', 'stroke-width': 2 }),
        svgEl('text', { x: 60, y: 50, 'text-anchor': 'middle', fill: '#ffffff', 'font-size': 13, 'font-weight': 800, 'font-family': 'sans-serif' }, 'EMERGENCY'),
        svgEl('text', { x: 60, y: 74, 'text-anchor': 'middle', fill: '#ffffff', 'font-size': 22, 'font-weight': 900, 'font-family': 'sans-serif' }, 'EXIT'),
        svgEl('rect', { x: 46, y: 80, width: 28, height: 10, rx: 2, fill: '#fde047' }),
      );
    } else if (k === 'sign-stop') {
      svg.append(
        svgEl('polygon', { points: '38,8 82,8 112,38 112,82 82,112 38,112 8,82 8,38', fill: '#dc2626', stroke: '#ffffff', 'stroke-width': 4 }),
        svgEl('polygon', { points: '40,14 80,14 106,40 106,80 80,106 40,106 14,80 14,40', fill: 'none', stroke: '#ffffff', 'stroke-width': 2.5 }),
        svgEl('text', { x: 60, y: 70, 'text-anchor': 'middle', fill: '#ffffff', 'font-size': 27, 'font-weight': 900, 'font-family': 'sans-serif' }, 'STOP'),
      );
    } else if (k === 'sign-wet-floor') {
      svg.append(
        svgEl('polygon', { points: '60,10 112,106 8,106', fill: '#facc15', stroke: '#111827', 'stroke-width': 4, 'stroke-linejoin': 'round' }),
        svgEl('circle', { cx: 60, cy: 44, r: 6.5, fill: '#111827' }),
        svgEl('path', { d: 'M58,52 L52,72 L40,86 M54,70 L70,82 M44,62 L74,58', fill: 'none', stroke: '#111827', 'stroke-width': 5, 'stroke-linecap': 'round' }),
        svgEl('path', { d: 'M34,94 Q48,88 60,94 T86,94', fill: 'none', stroke: '#0284c7', 'stroke-width': 4, 'stroke-linecap': 'round' }),
      );
    } else if (k === 'sign-no-smoking') {
      svg.append(
        svgEl('rect', { x: 10, y: 10, width: 100, height: 100, rx: 10, fill: '#ffffff', stroke: '#111827', 'stroke-width': 3 }),
        svgEl('rect', { x: 30, y: 58, width: 46, height: 10, rx: 2, fill: '#374151' }),
        svgEl('rect', { x: 76, y: 58, width: 12, height: 10, rx: 1, fill: '#d97706' }),
        svgEl('path', { d: 'M82,52 C82,42 90,42 90,34', fill: 'none', stroke: '#6b7280', 'stroke-width': 3, 'stroke-linecap': 'round' }),
        svgEl('circle', { cx: 60, cy: 60, r: 40, fill: 'none', stroke: '#dc2626', 'stroke-width': 8 }),
        svgEl('line', { x1: 32, y1: 32, x2: 88, y2: 88, stroke: '#dc2626', 'stroke-width': 8 }),
      );
    } else if (k === 'sign-bus-stop') {
      svg.append(
        svgEl('rect', { x: 16, y: 8, width: 88, height: 104, rx: 10, fill: '#1d4ed8', stroke: '#1e3a8a', 'stroke-width': 4 }),
        svgEl('rect', { x: 34, y: 24, width: 52, height: 42, rx: 7, fill: '#ffffff' }),
        svgEl('rect', { x: 40, y: 30, width: 40, height: 18, rx: 3, fill: '#93c5fd' }),
        svgEl('circle', { cx: 44, cy: 58, r: 4, fill: '#1e3a8a' }),
        svgEl('circle', { cx: 76, cy: 58, r: 4, fill: '#1e3a8a' }),
        svgEl('text', { x: 60, y: 86, 'text-anchor': 'middle', fill: '#ffffff', 'font-size': 13, 'font-weight': 800, 'font-family': 'sans-serif' }, 'METRO'),
        svgEl('text', { x: 60, y: 101, 'text-anchor': 'middle', fill: '#dbeafe', 'font-size': 11, 'font-weight': 700, 'font-family': 'sans-serif' }, 'BUS STOP'),
      );
    } else if (k === 'sign-walk') {
      svg.append(
        svgEl('rect', { x: 14, y: 10, width: 92, height: 100, rx: 10, fill: '#111827', stroke: '#4b5563', 'stroke-width': 4 }),
        svgEl('circle', { cx: 60, cy: 28, r: 8, fill: '#ffffff' }),
        svgEl('path', { d: 'M60,38 L58,64 L44,90 M58,64 L74,90 M44,54 L60,46 L76,58', fill: 'none', stroke: '#ffffff', 'stroke-width': 6.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }),
        svgEl('text', { x: 60, y: 104, 'text-anchor': 'middle', fill: '#86efac', 'font-size': 11, 'font-weight': 800, 'font-family': 'sans-serif' }, 'WALK'),
      );
    } else if (k === 'sign-dont-walk') {
      svg.append(
        svgEl('rect', { x: 14, y: 10, width: 92, height: 100, rx: 10, fill: '#111827', stroke: '#4b5563', 'stroke-width': 4 }),
        svgEl('path', { d: 'M44,54 L44,32 C44,28 49,28 49,32 L49,48 L52,25 C52,21 57,21 57,25 L57,46 L61,24 C61,20 66,20 66,24 L66,47 L70,30 C70,26 75,26 75,30 L75,64 C75,78 68,85 58,85 C47,85 40,77 40,66 L40,56 Z', fill: '#f97316' }),
        svgEl('text', { x: 60, y: 103, 'text-anchor': 'middle', fill: '#fdba74', 'font-size': 10, 'font-weight': 800, 'font-family': 'sans-serif' }, "DON'T WALK"),
      );
    } else if (k === 'sign-crosswalk') {
      svg.append(
        svgEl('polygon', { points: '60,6 114,60 60,114 6,60', fill: '#facc15', stroke: '#111827', 'stroke-width': 4, 'stroke-linejoin': 'round' }),
        svgEl('circle', { cx: 60, cy: 36, r: 6.5, fill: '#111827' }),
        svgEl('path', { d: 'M60,44 L58,64 L48,80 M58,64 L70,80 M48,54 L60,48 L72,56', fill: 'none', stroke: '#111827', 'stroke-width': 5, 'stroke-linecap': 'round' }),
        svgEl('line', { x1: 36, y1: 86, x2: 84, y2: 86, stroke: '#111827', 'stroke-width': 4, 'stroke-dasharray': '8 5' }),
      );
    } else if (k === 'sign-open') {
      svg.append(
        svgEl('line', { x1: 60, y1: 12, x2: 34, y2: 34, stroke: '#475569', 'stroke-width': 3 }),
        svgEl('line', { x1: 60, y1: 12, x2: 86, y2: 34, stroke: '#475569', 'stroke-width': 3 }),
        svgEl('circle', { cx: 60, cy: 12, r: 4, fill: '#475569' }),
        svgEl('rect', { x: 10, y: 32, width: 100, height: 64, rx: 10, fill: '#15803d', stroke: '#14532d', 'stroke-width': 4 }),
        svgEl('text', { x: 60, y: 74, 'text-anchor': 'middle', fill: '#ffffff', 'font-size': 27, 'font-weight': 900, 'font-family': 'sans-serif' }, 'OPEN'),
      );
    } else if (k === 'sign-closed') {
      svg.append(
        svgEl('line', { x1: 60, y1: 12, x2: 34, y2: 34, stroke: '#475569', 'stroke-width': 3 }),
        svgEl('line', { x1: 60, y1: 12, x2: 86, y2: 34, stroke: '#475569', 'stroke-width': 3 }),
        svgEl('circle', { cx: 60, cy: 12, r: 4, fill: '#475569' }),
        svgEl('rect', { x: 10, y: 32, width: 100, height: 64, rx: 10, fill: '#991b1b', stroke: '#7f1d1d', 'stroke-width': 4 }),
        svgEl('text', { x: 60, y: 73, 'text-anchor': 'middle', fill: '#ffffff', 'font-size': 22, 'font-weight': 900, 'font-family': 'sans-serif' }, 'CLOSED'),
      );
    } else if (k === 'sign-push') {
      svg.append(
        svgEl('rect', { x: 18, y: 12, width: 84, height: 96, rx: 8, fill: '#0f766e', stroke: '#134e4a', 'stroke-width': 4 }),
        svgEl('text', { x: 60, y: 48, 'text-anchor': 'middle', fill: '#ffffff', 'font-size': 22, 'font-weight': 900, 'font-family': 'sans-serif' }, 'PUSH'),
        svgEl('polygon', { points: '60,58 78,76 67,76 67,94 53,94 53,76 42,76', fill: '#ccfbf1' }),
      );
    } else if (k === 'sign-pull') {
      svg.append(
        svgEl('rect', { x: 18, y: 12, width: 84, height: 96, rx: 8, fill: '#1e40af', stroke: '#1e3a8a', 'stroke-width': 4 }),
        svgEl('text', { x: 60, y: 48, 'text-anchor': 'middle', fill: '#ffffff', 'font-size': 22, 'font-weight': 900, 'font-family': 'sans-serif' }, 'PULL'),
        svgEl('polygon', { points: '60,94 78,76 67,76 67,58 53,58 53,76 42,76', fill: '#dbeafe' }),
      );
    } else if (k === 'sign-restrooms') {
      svg.append(
        svgEl('rect', { x: 10, y: 12, width: 100, height: 96, rx: 10, fill: '#1e3a8a', stroke: '#172554', 'stroke-width': 4 }),
        svgEl('circle', { cx: 38, cy: 34, r: 7, fill: '#ffffff' }),
        svgEl('path', { d: 'M30,45 L46,45 L44,76 L32,76 Z', fill: '#ffffff' }),
        svgEl('line', { x1: 60, y1: 24, x2: 60, y2: 78, stroke: '#93c5fd', 'stroke-width': 3 }),
        svgEl('circle', { cx: 82, cy: 34, r: 7, fill: '#ffffff' }),
        svgEl('polygon', { points: '82,44 93,76 71,76', fill: '#ffffff' }),
        svgEl('text', { x: 60, y: 98, 'text-anchor': 'middle', fill: '#ffffff', 'font-size': 12, 'font-weight': 800, 'font-family': 'sans-serif' }, 'RESTROOMS'),
      );
    } else if (k === 'sign-hospital') {
      svg.append(
        svgEl('rect', { x: 12, y: 12, width: 96, height: 96, rx: 10, fill: '#1d4ed8', stroke: '#ffffff', 'stroke-width': 4 }),
        svgEl('rect', { x: 18, y: 18, width: 84, height: 84, rx: 6, fill: 'none', stroke: '#ffffff', 'stroke-width': 2.5 }),
        svgEl('text', { x: 60, y: 84, 'text-anchor': 'middle', fill: '#ffffff', 'font-size': 68, 'font-weight': 900, 'font-family': 'sans-serif' }, 'H'),
      );
    } else if (k === 'sign-emergency') {
      svg.append(
        svgEl('rect', { x: 8, y: 18, width: 104, height: 84, rx: 10, fill: '#dc2626', stroke: '#7f1d1d', 'stroke-width': 4 }),
        svgEl('rect', { x: 52, y: 28, width: 16, height: 38, rx: 2, fill: '#ffffff' }),
        svgEl('rect', { x: 41, y: 39, width: 38, height: 16, rx: 2, fill: '#ffffff' }),
        svgEl('text', { x: 60, y: 88, 'text-anchor': 'middle', fill: '#ffffff', 'font-size': 13.5, 'font-weight': 900, 'font-family': 'sans-serif' }, 'EMERGENCY'),
      );
    } else if (k === 'sign-pharmacy') {
      svg.append(
        svgEl('rect', { x: 12, y: 12, width: 96, height: 96, rx: 10, fill: '#047857', stroke: '#064e3b', 'stroke-width': 4 }),
        svgEl('text', { x: 60, y: 66, 'text-anchor': 'middle', fill: '#ffffff', 'font-size': 42, 'font-weight': 900, 'font-family': 'serif' }, 'Rx'),
        svgEl('text', { x: 60, y: 94, 'text-anchor': 'middle', fill: '#d1fae5', 'font-size': 12.5, 'font-weight': 800, 'font-family': 'sans-serif' }, 'PHARMACY'),
      );
    } else if (k === 'sign-wash-hands') {
      svg.append(
        svgEl('rect', { x: 12, y: 12, width: 96, height: 96, rx: 10, fill: '#0369a1', stroke: '#0c4a6e', 'stroke-width': 4 }),
        svgEl('path', { d: 'M44,32 C44,24 68,24 68,36', fill: 'none', stroke: '#bae6fd', 'stroke-width': 6, 'stroke-linecap': 'round' }),
        svgEl('circle', { cx: 68, cy: 48, r: 4, fill: '#e0f2fe' }),
        svgEl('circle', { cx: 60, cy: 56, r: 3.5, fill: '#e0f2fe' }),
        svgEl('circle', { cx: 74, cy: 58, r: 3, fill: '#e0f2fe' }),
        svgEl('rect', { x: 34, y: 64, width: 52, height: 14, rx: 7, fill: '#ffffff' }),
        svgEl('text', { x: 60, y: 96, 'text-anchor': 'middle', fill: '#ffffff', 'font-size': 11.5, 'font-weight': 800, 'font-family': 'sans-serif' }, 'WASH HANDS'),
      );
    } else {
      svg.append(
        svgEl('rect', { x: 12, y: 18, width: 96, height: 84, rx: 10, fill: '#005f59', stroke: '#162f39', 'stroke-width': 3 }),
        svgEl('text', { x: 60, y: 65, 'text-anchor': 'middle', fill: '#ffffff', 'font-size': 13, 'font-weight': 800 }, String(label || k)),
      );
    }
    return svg;
  }

  function prelitPlayRate() {
    return $('prelit-slow-toggle')?.checked ? 0.75 : 1;
  }

  function setPrelitTab(tabName) {
    ensureTabMounted('tab-esol');
    prelitTab = tabName;
    for (const name of ['alpha', 'sight', 'signs', 'drills', 'numeracy']) {
      const btn = $('prelit-tab-' + name);
      const panel = $('prelit-panel-' + name);
      const active = name === tabName;
      if (btn) {
        btn.setAttribute('aria-selected', String(active));
      }
      if (panel) panel.hidden = !active;
    }
  }

  function setPrelitAudioFirst(enabled, opts = {}) {
    prelitAudioFirst = !!enabled;
    if ($('prelit-lab')) {
      $('prelit-lab').classList.toggle('prelit-audio-first', prelitAudioFirst);
      $('prelit-lab').dataset.audioFirst = String(prelitAudioFirst);
    }
    if ($('prelit-audio-first-toggle')) {
      $('prelit-audio-first-toggle').setAttribute('aria-pressed', String(prelitAudioFirst));
    }
    if (!opts.silent) {
      notify(prelitAudioFirst
        ? t('prelitAudioFirstBtn', 'Big-Button Audio Mode') + ' · ON'
        : t('prelitAudioFirstBtn', 'Big-Button Audio Mode') + ' · OFF');
    }
  }

  function renderPrelitAlphabet() {
    if (!prelitPhonics || !$('prelit-alpha-grid')) return;
    $('prelit-alpha-grid').replaceChildren();
    for (const item of prelitPhonics.alphabet) {
      const card = el('article', undefined, 'prelit-alpha-card');
      card.dataset.alphaId = item.id;
      const playBtn = button('🔊 ' + t('prelitListenBtn', 'Listen') + ' · ' + item.upper, () => {
        playPaeAudio(item.audioId, item.spokenScript, prelitPlayRate(), 'prelit-audio-stop', 'prelit-audio-note');
      }, 'Listen to letter ' + item.upper + ' ' + item.keyword);
      playBtn.className = 'primary prelit-speak-btn';
      card.append(
        el('div', item.upper + ' ' + item.lower, 'prelit-letter-big'),
        el('div', item.phonemeCue, 'prelit-phoneme'),
        el('div', item.keyword, 'prelit-keyword'),
        playBtn,
      );
      $('prelit-alpha-grid').append(card);
    }
  }

  function prelitLangMeta(code) {
    const langObj = i18n?.languages?.[code];
    if (langObj) return { label: langObj.label, nativeName: langObj.nativeName, dir: isRtlLang(code) ? 'rtl' : 'ltr' };
    return { label: code.toUpperCase(), nativeName: code.toUpperCase(), dir: isRtlLang(code) ? 'rtl' : 'ltr' };
  }

  function renderPrelitSightWords() {
    if (!prelitPhonics || !$('prelit-sight-grid')) return;
    const gLang = prelitGlossLang;
    const gMeta = gLang !== 'none' ? prelitLangMeta(gLang) : null;
    $('prelit-sight-grid').replaceChildren();
    for (const item of prelitPhonics.sightWords) {
      const tile = el('article', undefined, 'mod-tile');
      tile.dataset.sightId = item.id;
      const top = el('div');
      top.append(el('div', item.word, 'prelit-sight-word'));
      const glossText = (gLang !== 'none' && item.translations && item.translations[gLang]) ? item.translations[gLang] : '';
      if (glossText) {
        const gloss = el('p', glossText, 'prelit-gloss');
        gloss.setAttribute('lang', gLang);
        gloss.setAttribute('dir', gMeta && gMeta.dir === 'rtl' ? 'rtl' : 'ltr');
        top.append(gloss);
      }
      top.append(el('p', item.sentence, 'small prelit-secondary-note'));
      const btnRow = el('div', undefined, 'prelit-btn-row');
      const listenBtn = button('🔊 ' + t('prelitListenBtn', 'Listen') + ' · “' + item.word + '”', () => {
        playPaeAudio(item.audioId, item.spokenScript, prelitPlayRate(), 'prelit-audio-stop', 'prelit-audio-note');
      }, 'Listen to sight word ' + item.word);
      listenBtn.className = 'primary prelit-speak-btn';
      btnRow.append(listenBtn);
      if (glossText && gMeta) {
        const glossBtn = button('🔊 Listen (' + gMeta.nativeName + ')', () => {
          playPrelitGlossAudio(gLang, item.id, glossText, prelitPlayRate(), 'prelit-audio-stop', 'prelit-audio-note');
        }, 'Listen in ' + gMeta.label + ': ' + glossText);
        glossBtn.className = 'prelit-speak-btn prelit-gloss-audio-btn';
        glossBtn.dataset.prelitGlossLang = gLang;
        glossBtn.dataset.prelitGlossId = item.id;
        btnRow.append(glossBtn);
      }
      tile.append(top, btnRow);
      $('prelit-sight-grid').append(tile);
    }
  }

  function renderPrelitSignFilters() {
    if (!prelitPhonics || !$('prelit-sign-filters')) return;
    const cats = Array.from(new Set(prelitPhonics.survivalSigns.map(s => s.category)));
    $('prelit-sign-filters').replaceChildren();
    const opts = [['all', 'All (' + prelitPhonics.survivalSigns.length + ')'], ...cats.map(c => [c, c.charAt(0).toUpperCase() + c.slice(1)])];
    for (const [key, label] of opts) {
      const btn = button(label, () => {
        prelitSignFilter = key;
        renderPrelitSigns();
      });
      btn.dataset.prelitSignCat = key;
      btn.setAttribute('aria-pressed', String(prelitSignFilter === key));
      $('prelit-sign-filters').append(btn);
    }
  }

  function renderPrelitSigns() {
    if (!prelitPhonics || !$('prelit-signs-grid')) return;
    for (const btn of $('prelit-sign-filters').children) {
      btn.setAttribute('aria-pressed', String(btn.dataset.prelitSignCat === prelitSignFilter));
    }
    const gLang = prelitGlossLang;
    const gMeta = gLang !== 'none' ? prelitLangMeta(gLang) : null;
    const vis = prelitPhonics.survivalSigns.filter(s => prelitSignFilter === 'all' || s.category === prelitSignFilter);
    $('prelit-signs-grid').replaceChildren();
    for (const sign of vis) {
      const card = el('article', undefined, 'sign-card');
      card.dataset.prelitSign = sign.id;
      const wrap = el('div', undefined, 'sign-svg-wrap');
      wrap.append(renderSurvivalSignSvg(sign.svgKind, sign.label));
      const btnRow = el('div', undefined, 'prelit-btn-row');
      const listenBtn = button('🔊 ' + t('prelitListenBtn', 'Listen'), () => {
        playPaeAudio(sign.audioId, sign.spokenScript, prelitPlayRate(), 'prelit-audio-stop', 'prelit-audio-note');
      }, 'Listen to survival sign ' + sign.label);
      listenBtn.className = 'primary prelit-speak-btn';
      btnRow.append(listenBtn);
      const glossText = (gLang !== 'none' && sign.translations && sign.translations[gLang]) ? sign.translations[gLang] : '';
      if (glossText && gMeta) {
        const glossBtn = button('🔊 Listen (' + gMeta.nativeName + ')', () => {
          playPrelitGlossAudio(gLang, sign.id, glossText, prelitPlayRate(), 'prelit-audio-stop', 'prelit-audio-note');
        }, 'Listen in ' + gMeta.label + ': ' + glossText);
        glossBtn.className = 'prelit-speak-btn prelit-gloss-audio-btn';
        glossBtn.dataset.prelitGlossLang = gLang;
        glossBtn.dataset.prelitGlossId = sign.id;
        btnRow.append(glossBtn);
      }
      card.append(
        wrap,
        el('p', sign.category, 'overline'),
        el('h3', sign.label),
      );
      if (glossText) {
        const gloss = el('p', glossText, 'prelit-gloss');
        gloss.setAttribute('lang', gLang);
        gloss.setAttribute('dir', gMeta && gMeta.dir === 'rtl' ? 'rtl' : 'ltr');
        card.append(gloss);
      }
      card.append(
        el('p', sign.meaning, 'small prelit-secondary-note'),
        el('p', 'Portland tip: ' + sign.portlandTip, 'small prelit-secondary-note'),
        btnRow,
      );
      $('prelit-signs-grid').append(card);
    }
  }

  function renderPrelitDrillStage() {
    if (!prelitPhonics || !$('prelit-drill-stage')) return;
    const drills = prelitPhonics.audioMatchDrills;
    const total = drills.length;
    const correct = Object.values(prelitDrillMarks).filter(Boolean).length;
    if ($('prelit-progress')) $('prelit-progress').textContent = correct + ' of ' + total + ' audio drills matched';
    $('prelit-drill-score').textContent = correct + ' of ' + total + ' correct';
    const cur = drills[prelitDrillIdx];
    $('prelit-drill-pos').textContent = 'Drill ' + (prelitDrillIdx + 1) + ' of ' + total;
    $('prelit-drill-prompt').textContent = cur.prompt;
    const fb = $('prelit-drill-fb');
    fb.hidden = true;
    $('prelit-drill-choices').replaceChildren();
    cur.choices.forEach((ch, cIdx) => {
      const btn = el('button', undefined, 'prelit-drill-choice');
      btn.type = 'button';
      btn.dataset.prelitChoice = String(cIdx);
      if (ch.svgKind) {
        const wrap = el('div', undefined, 'sign-svg-wrap');
        wrap.style.width = '86px';
        wrap.style.height = '86px';
        wrap.append(renderSurvivalSignSvg(ch.svgKind, ch.label));
        btn.append(wrap);
      }
      btn.append(el('span', ch.label || ch.word));
      btn.onclick = () => {
        const ok = cIdx === cur.answerIndex;
        prelitDrillMarks[cur.id] = ok;
        notePracticeQuestion(cur.id);
        for (const sibling of $('prelit-drill-choices').children) {
          sibling.classList.remove('ok', 'wrong');
        }
        btn.classList.add(ok ? 'ok' : 'wrong');
        fb.hidden = false;
        fb.className = 'quiz-fb' + (ok ? '' : ' wrong');
        fb.textContent = (ok ? 'Correct · ' : 'Try again · ') + cur.feedback;
        const cNow = Object.values(prelitDrillMarks).filter(Boolean).length;
        $('prelit-drill-score').textContent = cNow + ' of ' + total + ' correct';
        $('prelit-progress').textContent = cNow + ' of ' + total + ' audio drills matched';
        updateSaveButtonLabels();
        renderTvmTable();
      };
      $('prelit-drill-choices').append(btn);
    });
  }

  function initPrelitPhonics() {
    if (!prelitPhonics || !$('prelit-lab')) return;
    if (prelitPhonics.summary && $('prelit-summary')) $('prelit-summary').textContent = prelitPhonics.summary;
    for (const btn of $('prelit-tabs').children) {
      btn.onclick = () => setPrelitTab(btn.dataset.prelitTab);
    }
    const populateGlossSelect = selectEl => {
      if (!selectEl) return;
      selectEl.replaceChildren();
      for (const code of prelitGlossLanguages()) {
        const meta = prelitLangMeta(code);
        selectEl.append(new Option(meta.nativeName + ' (' + meta.label + ')', code));
      }
      selectEl.append(new Option('English only (hide gloss)', 'none'));
      selectEl.value = prelitGlossLang;
      selectEl.onchange = () => {
        prelitGlossManual = true;
        setPrelitGloss(selectEl.value);
        renderPrelitSightWords();
        renderPrelitSigns();
      };
    };
    populateGlossSelect($('prelit-gloss-lang'));
    populateGlossSelect($('prelit-signs-gloss-lang'));
    $('prelit-drill-play').onclick = () => {
      const cur = prelitPhonics.audioMatchDrills[prelitDrillIdx];
      if (cur) playPaeAudio(cur.audioId, cur.spokenScript, 1, 'prelit-audio-stop', 'prelit-audio-note');
    };
    $('prelit-drill-play-slow').onclick = () => {
      const cur = prelitPhonics.audioMatchDrills[prelitDrillIdx];
      if (cur) playPaeAudio(cur.audioId, cur.spokenScript, 0.75, 'prelit-audio-stop', 'prelit-audio-note');
    };
    $('prelit-drill-prev').onclick = () => {
      const len = prelitPhonics.audioMatchDrills.length;
      prelitDrillIdx = (prelitDrillIdx - 1 + len) % len;
      renderPrelitDrillStage();
    };
    $('prelit-drill-next').onclick = () => {
      prelitDrillIdx = (prelitDrillIdx + 1) % prelitPhonics.audioMatchDrills.length;
      renderPrelitDrillStage();
    };
    if ($('prelit-audio-first-toggle')) {
      $('prelit-audio-first-toggle').onclick = () => setPrelitAudioFirst(!prelitAudioFirst);
    }
    setPrelitAudioFirst(prelitAudioFirst, { silent: true });
    renderPrelitAlphabet();
    renderPrelitSightWords();
    renderPrelitSignFilters();
    renderPrelitSigns();
    renderPrelitDrillStage();
  }

  // ==================== WAVE B MODULE 2: ADAPTIVE 15-ITEM DIAGNOSTIC PRE/POST & STUDY PLAN ====================
  const CHECK_SKILLS = {
    esol_reading: ['Reading', 'Read a Portland document', 'casas-docs'],
    esol_grammar: ['Sentences', 'Build a sentence', 'sentence-grammar'],
    abe_math: ['Math', 'Practice everyday math', 'survival-numeracy'],
    hiset_reasoning: ['Evidence and graphs', 'Read a chart', 'hiset-charts'],
    diglit_workforce: ['Digital skills', 'Practice checking email', 'diglit-email-scam'],
  };
  function checkActivity(id) {
    const skill = CHECK_SKILLS[id];
    const task = skill && QUICK_FIND_INDEX.find(item => item.id === skill[2]);
    return task && { label: skill[1], jump: task.jump };
  }
  function showPracticeCheck() {
    jumpToQuickFindSection('tab-dashboard', 'diagnostic-title', { scrollId: 'diagnostic-lab' });
  }
  function renderCheckButtons() {
    const resume = $('check-resume-actions');
    resume.replaceChildren();
    for (const [key, id, text] of [['formA', 'diag-start-a', 'dashDiagnosticStartBtn'], ['formB', 'diag-start-b', 'dashDiagnosticRetakeBtn']]) {
      const answers = checkDrafts[key];
      const count = answers?.filter(n => n !== null).length;
      $(id).textContent = t(text) + (count ? ' · ' + count + '/' + answers.length : '');
      if (count && (activeStudioTab !== 'tab-dashboard' || diagSession?.formKey !== key)) {
        const action = button($(id).textContent, () => {
          showPracticeCheck();
          startDiagnosticForm(key);
        });
        action.className = 'primary';
        resume.append(action);
      }
    }
    $('check-resume').hidden = !resume.childElementCount;
    $('diag-paused').hidden = !Object.keys(checkDrafts).length;
  }
  function focusCheck(node) {
    node.scrollIntoView?.({ behavior: 'auto', block: 'start' });
    focusAccessibleTarget(node);
  }
  function closeCheck() {
    diagSession = null;
    $('diag-runner').hidden = true;
    $('diag-choices').replaceChildren();
    $('diag-palette').replaceChildren();
    $('diag-jump').open = false;
    for (const id of ['diag-form-meta', 'diag-q-pos', 'diag-answered-count', 'diag-strand-badge',
      'diag-prompt', 'diag-audio-note', 'diag-incomplete', 'diag-replace-note']) $(id).textContent = '';
    $('diag-listen').onclick = null;
    delete $('diag-listen').dataset.audioUrl;
    $('diag-incomplete').hidden = true;
    $('diag-replace').hidden = true;
    renderCheckButtons();
  }
  function startDiagnosticForm(formKey) {
    const items = diagnosticTvm?.diagnostic?.[formKey];
    if (!Array.isArray(items) || !items.length) return;
    stopPlayback();
    const answers = checkDrafts[formKey] || new Array(items.length).fill(null);
    diagSession = {
      formKey, items, answers,
      label: formKey === 'formB' ? 'Practice B' : 'Practice A',
      index: Math.max(0, answers.indexOf(null)),
    };
    $('diag-runner').hidden = false;
    renderCheckButtons();
    revealAncestorDetails($('diagnostic-lab'));
    renderDiagnosticPalette();
    renderDiagnosticQuestion();
    focusCheck($('diag-q-pos'));
  }

  function renderDiagnosticPalette() {
    if (!diagSession || !$('diag-palette')) return;
    const answered = diagSession.answers.filter(a => a !== null).length;
    const total = String(diagSession.items.length);
    const position = i => t('checkPosition').replace('{n}', String(i + 1)).replace('{total}', total);
    $('diag-answered-count').textContent = t('checkProgress').replace('{n}', String(answered)).replace('{total}', total);
    $('diag-form-meta').textContent = t(diagSession.formKey === 'formB' ? 'dashDiagnosticRetakeBtn' : 'dashDiagnosticStartBtn');
    $('diag-q-pos').textContent = position(diagSession.index);
    $('diag-palette').replaceChildren();
    diagSession.items.forEach((_, idx) => {
      const cls = ['exam-pal-btn'];
      if (diagSession.answers[idx] !== null) cls.push('answered');
      if (idx === diagSession.index) cls.push('current');
      const btn = button(String(idx + 1), () => {
        stopPlayback();
        diagSession.index = idx;
        renderDiagnosticPalette();
        renderDiagnosticQuestion();
        focusCheck($('diag-q-pos'));
      }, position(idx) + ' · ' + t(diagSession.answers[idx] === null ? 'checkOpen' : 'checkAnswered'));
      if (idx === diagSession.index) btn.setAttribute('aria-current', 'step');
      btn.className = cls.join(' ');
      btn.dataset.diagIdx = String(idx);
      $('diag-palette').append(btn);
    });
  }

  function renderDiagnosticQuestion() {
    if (!diagSession || !$('diag-prompt')) return;
    $('diag-incomplete').hidden = true;
    $('diag-replace').hidden = true;
    $('diag-jump').open = false;
    const idx = diagSession.index;
    const item = diagSession.items[idx];
    const strand = diagnosticTvm.diagnostic.strands.find(s => s.id === item.strand);
    $('diag-strand-badge').textContent = CHECK_SKILLS[item.strand]?.[0] || strand?.label || item.strand;
    $('diag-prompt').textContent = item.prompt;
    if ($('diag-listen')) {
      const diagAudioUrl = './pae_bridge_audio/diag-' + String(item.id || '').replace(/[^a-z0-9_-]/gi, '') + '.mp3';
      $('diag-listen').dataset.audioUrl = diagAudioUrl;
      $('diag-listen').onclick = () => playGuidedAudioUrl(diagAudioUrl, item.prompt, 'en', 1, 'diag-audio-stop', 'diag-audio-note');
    }
    $('diag-prev').disabled = idx === 0;
    $('diag-next').disabled = idx === diagSession.items.length - 1;
    $('diag-next').classList.toggle('primary', !$('diag-next').disabled);
    $('diag-submit').classList.toggle('primary', $('diag-next').disabled);
    $('diag-choices').replaceChildren();
    item.choices.forEach((choice, cIdx) => {
      const row = el('div', undefined, 'exam-choice-row');
      const lab = el('label');
      const radio = el('input');
      radio.type = 'radio';
      radio.name = 'diag-q';
      radio.value = String(cIdx);
      radio.checked = diagSession.answers[idx] === cIdx;
      radio.onchange = () => {
        diagSession.answers[idx] = cIdx;
        checkDrafts[diagSession.formKey] = diagSession.answers;
        $('diag-incomplete').hidden = true;
        $('diag-replace').hidden = true;
        renderCheckButtons();
        updateSaveButtonLabels();
        notePracticeQuestion(item.id);
        renderDiagnosticPalette();
      };
      lab.append(radio, el('span', 'ABCD'[cIdx] + '. ' + choice));
      row.append(lab);
      $('diag-choices').append(row);
    });
  }

  function showMissingCount() {
    const count = diagSession.answers.filter(n => n === null).length;
    $('diag-incomplete').textContent = t('checkMissing').replace('{n}', String(count));
  }
  function startsNewPair() {
    return diagSession.formKey === 'formA' && (diagResults.formB || checkDrafts.formB);
  }
  function showCheckReplacement() {
    $('diag-replace-note').textContent = t(startsNewPair() ? 'newCheckPair' : 'replaceCheckNote');
  }
  function submitDiagnosticForm(replacing = false) {
    if (!diagSession || !diagnosticTvm?.diagnostic) return;
    const { answers, formKey } = diagSession;
    const first = answers.indexOf(null);
    if (first >= 0) {
      diagSession.index = first;
      renderDiagnosticPalette();
      renderDiagnosticQuestion();
      const note = $('diag-incomplete');
      showMissingCount();
      note.hidden = false;
      focusCheck(note);
      return;
    }
    // Do not compare a new A with an earlier B or lose an older result on one tap.
    const newPair = startsNewPair();
    if (!replacing && (diagResults[formKey] || newPair)) {
      showCheckReplacement();
      $('diag-replace').hidden = false;
      focusCheck($('diag-replace-note'));
      return;
    }
    if (newPair) {
      diagResults.formB = null;
      delete checkDrafts.formB;
    }
    const diag = diagnosticTvm.diagnostic;
    const strands = {};
    for (const st of diag.strands) strands[st.id] = { correct: 0, total: 0 };
    let rawScore = 0;
    const reviewItems = [];
    diagSession.items.forEach((item, idx) => {
      const picked = diagSession.answers[idx];
      const ok = picked === item.answerIndex;
      if (ok) rawScore += 1;
      reviewItems.push({ item, picked, ok });
      if (strands[item.strand]) {
        strands[item.strand].total += 1;
        if (ok) strands[item.strand].correct += 1;
      }
    });
    diagResults[diagSession.formKey] = {
      rawScore,
      date: todayIso(),
      strands,
    };
    lastDiagReview = { label: diagSession.label, items: reviewItems };
    const label = diagSession.label;
    delete checkDrafts[formKey];
    closeCheck();
    renderDiagnosticResults();
    renderTvmTable();
    updateSaveButtonLabels();
    focusCheck($('diag-results'));
    announcePolite(label + ' · ' + rawScore + ' of 15 practice questions correct.');
  }

  function renderDiagnosticResults() {
    if (!diagnosticTvm?.diagnostic || !$('diag-results')) return;
    const pre = diagResults.formA;
    const post = diagResults.formB;
    const latest = post || pre;
    const hasAny = !!(pre || post);
    $('diag-results').hidden = !hasAny;
    if ($('diag-print-growth')) $('diag-print-growth').hidden = !hasAny;
    $('diag-next-step').replaceChildren();
    $('diag-answer-review').open = false;
    $('diag-answer-review-summary').textContent = 'Review answers and explanations';
    if (!pre || !post) {
      $('diag-gain-panel').hidden = true;
      for (const id of ['diag-gain-headline', 'diag-gain-metrics', 'diag-msg-badge']) $(id).replaceChildren();
    }
    if (!hasAny) {
      if ($('diag-status-badge')) $('diag-status-badge').textContent = 'Practice A / B';
      if ($('diag-review-panel')) $('diag-review-panel').hidden = true;
      for (const id of ['diag-summary-kpis', 'diag-strand-tbody', 'diag-study-plan']) $(id).replaceChildren();
      if ($('diag-answer-review-list')) $('diag-answer-review-list').replaceChildren();
      if ($('diag-growth-chart-mount')) {
        $('diag-growth-chart-mount').hidden = true;
        $('diag-growth-chart-mount').replaceChildren();
      }
      renderPersonalStudyPlan();
      return;
    }
    revealAncestorDetails($('diagnostic-lab'));
    renderPersonalStudyPlan();
    renderWaitlistSummarySlip();

    const diag = diagnosticTvm.diagnostic;
    if ($('diag-status-badge')) {
      $('diag-status-badge').textContent = (post ? 'Form B' : 'Form A') + ' · ' + latest.rawScore + ' of 15 correct';
    }
    $('diag-gain-panel').hidden = !(pre && post);
    if (pre && post) {
      const delta = post.rawScore - pre.rawScore;
      $('diag-gain-headline').textContent = 'Form A ' + pre.rawScore + '/15 → Form B ' + post.rawScore + '/15';
      $('diag-msg-badge').textContent = delta > 0 ? 'More correct answers on Form B' : 'Try the practice ideas below';
      $('diag-msg-badge').className = 'flag ' + (delta > 0 ? 'ready' : 'practice');
      $('diag-gain-metrics').replaceChildren();
      for (const strand of diag.strands) {
        const a = pre.strands[strand.id], b = post.strands[strand.id];
        if (!a || !b || b.correct <= a.correct) continue;
        const card = el('div', undefined, 'metric-card pass');
        card.append(el('strong', strand.label), el('span', a.correct + '/' + a.total + ' → ' + b.correct + '/' + b.total));
        $('diag-gain-metrics').append(card);
      }
    }

    $('diag-summary-kpis').replaceChildren();
    const summary = el('div', undefined, 'metric-card');
    summary.append(el('strong', post ? 'Form B practice' : 'Form A practice'), el('span', latest.rawScore + ' / 15 (' + Math.round((100 * latest.rawScore) / 15) + '%)'));
    $('diag-summary-kpis').append(summary);

    if ($('diag-growth-chart-mount') && v4Addons && typeof v4Addons.buildDiagnosticGrowthSvg === 'function') {
      $('diag-growth-chart-mount').hidden = false;
      $('diag-growth-chart-mount').replaceChildren(
        el('p', 'Practice scores by skill', 'pae-diag-growth-title'),
        v4Addons.buildDiagnosticGrowthSvg(document, diag.strands, pre, post)
      );
    }

    // Keep the skill names and scores readable together on a small phone.
    $('diag-strand-tbody').replaceChildren();
    for (const st of diag.strands) {
      const score = latest.strands[st.id];
      const row = $('diag-strand-tbody').insertRow();
      const name = el('th', CHECK_SKILLS[st.id]?.[0] || st.label);
      name.scope = 'row';
      name.append(el('small', st.alignment, 'pae-coach-only'));
      if (score && score.correct < (diag.studyPlanMap[st.id]?.triggerBelowCorrect ?? 2)) {
        name.append(el('span', 'Try again', 'flag practice'));
      }
      row.append(name);
      for (const form of [pre, post]) {
        const result = form?.strands[st.id];
        row.append(el('td', result ? result.correct + '/' + result.total : '—'));
      }
    }

    // Auto-Queued Personalized Study Plan with 1-click jumps
    $('diag-study-plan').replaceChildren();
    const ranked = diag.strands
      .map(st => ({ st, rec: latest.strands[st.id], plan: diag.studyPlanMap[st.id] }))
      .filter(entry => entry.rec)
      .sort((a, b) => a.rec.correct - b.rec.correct);
    const weak = ranked.filter(x => x.rec.correct < (x.plan?.triggerBelowCorrect ?? 2));
    const planItems = weak.length ? weak : ranked.slice(0, 2);
    const suggestion = checkActivity(ranked[0]?.st.id);
    if (suggestion) {
      const next = button(suggestion.label + ' →', suggestion.jump);
      next.className = 'primary';
      $('diag-next-step').append(next);
    }
    for (const entry of planItems) {
      const { st, rec, plan } = entry;
      if (!plan) continue;
      const tile = el('div', undefined, 'mod-tile');
      tile.dataset.planStrand = st.id;
      const meta = el('div', undefined, 'mod-meta');
      meta.append(el('span', rec.correct + ' / ' + rec.total + ' correct'), el('span', plan.recommendedWeeklyHours + ' hrs/wk'));
      const ol = el('ol', undefined, 'tutor-steps');
      for (const step of plan.actionSteps) ol.append(el('li', step));
      const acts = el('div', undefined, 'actions');
      const firstTab = plan.recommendedTabs?.[0];
      if (firstTab) {
        const tabLabelMap = {
          'tab-esol': 'Open ESOL Studio →',
          'tab-hiset': 'Open HiSET Prep →',
          'tab-casas': 'Open CASAS Docs →',
          'tab-diglit': 'Open Digital Skills →',
          'tab-career': 'Open Career & Jobs →',
          'tab-dashboard': 'Open Practice Bank →',
        };
        const jumpBtn = button(tabLabelMap[firstTab] || 'Open Recommended Studio →', () => {
          setStudioTab(firstTab, { scrollTop: true });
          notify('Opened ' + plan.priorityTitle + ' study plan tab.');
        });
        jumpBtn.className = 'primary';
        jumpBtn.dataset.planJumpTab = firstTab;
        acts.append(jumpBtn);
      }
      const firstPackId = plan.recommendedPacks?.[0];
      const firstDomain = plan.recommendedDomains?.[0];
      if (firstPackId && firstDomain) {
        const targetPack = bank.find(p => p.id === firstPackId);
        if (targetPack) {
          const pracBtn = button(t('practiceFive'), () => {
            pack = targetPack;
            practice({ domain: firstDomain });
          });
          pracBtn.dataset.planJumpDomain = firstDomain;
          pracBtn.lang = uiLang;
          pracBtn.dir = 'auto';
          pracBtn.dataset.i18n = 'practiceFive';
          acts.append(pracBtn);
        }
      }
      const top = el('div');
      top.append(meta, el('h3', plan.priorityTitle), ol);
      tile.append(top, acts);
      $('diag-study-plan').append(tile);
    }

    if ($('diag-review-panel') && $('diag-answer-review-list')) {
      if (lastDiagReview && Array.isArray(lastDiagReview.items) && lastDiagReview.items.length) {
        $('diag-review-panel').hidden = false;
        if ($('diag-answer-review-summary')) {
          $('diag-answer-review-summary').textContent = 'Review ' + lastDiagReview.label + ' answers (' + lastDiagReview.items.length + ')';
        }
        $('diag-answer-review-list').replaceChildren();
        lastDiagReview.items.forEach((entry, idx) => {
          const it = entry.item;
          const row = el('div', undefined, 'pae-review-item ' + (entry.ok ? 'is-correct' : 'is-wrong'));
          row.append(
            el('strong', 'Q' + (idx + 1) + ': ' + it.prompt),
            el('p', 'Your answer: ' + (entry.picked !== null && entry.picked !== undefined ? it.choices[entry.picked] : 'Not answered') +
              ' · Correct: ' + it.choices[it.answerIndex], 'small'),
          );
          const pickedWhy = (entry.picked !== null && entry.picked !== undefined && Array.isArray(it.choiceRationales))
            ? it.choiceRationales[entry.picked]
            : '';
          if (pickedWhy) {
            const pWhy = el('p', undefined, 'small choice-rationale ' + (entry.ok ? 'is-correct' : 'is-wrong'));
            const lbl = entry.ok ? t('whyCorrectChoice', 'Why this answer works') : t('whyYourChoice', 'About your choice');
            pWhy.append(el('strong', lbl + ': '), document.createTextNode(String(pickedWhy)));
            row.append(pWhy);
          }
          if (it.explanation || it.rationale) row.append(el('p', it.explanation || it.rationale, 'small'));
          $('diag-answer-review-list').append(row);
        });
      } else {
        $('diag-review-panel').hidden = true;
        $('diag-answer-review-list').replaceChildren();
      }
    }
  }

  function downloadDiagnosticGrowthPrintable() {
    if (!diagnosticTvm?.diagnostic) return;
    const pre = diagResults.formA;
    const post = diagResults.formB;
    if (!pre && !post) return;
    const code = sanitizeCode($('learner-code')?.value) || learnerCode || 'PAE-Learner';
    const diag = diagnosticTvm.diagnostic;
    const deltaHtml = pre && post
      ? '<div class="box"><h2>Practice comparison</h2><p>Form A ' + pre.rawScore + '/15 → Form B ' + post.rawScore + '/15</p></div>'
      : '';
    const strandRows = diag.strands.map(st => {
      const pA = pre?.strands?.[st.id];
      const pB = post?.strands?.[st.id];
      return '<tr><td>' + escHtml(st.label) + '</td><td>' + escHtml(st.alignment) + '</td><td>' +
        (pA ? pA.correct + ' / ' + pA.total : '—') + '</td><td>' +
        (pB ? pB.correct + ' / ' + pB.total : '—') + '</td></tr>';
    }).join('');
    const latest = post || pre;
    const planBlocks = diag.strands
      .filter(st => latest.strands[st.id] && latest.strands[st.id].correct < (diag.studyPlanMap[st.id]?.triggerBelowCorrect ?? 2))
      .map(st => {
        const pl = diag.studyPlanMap[st.id];
        return '<div class="box"><strong>' + escHtml(pl.priorityTitle) + ' (' + pl.recommendedWeeklyHours + ' hrs/wk)</strong><ul>' +
          pl.actionSteps.map(s => '<li>' + escHtml(s) + '</li>').join('') + '</ul></div>';
      }).join('') || '<div class="box"><p>Use your results to choose a skill to practice next.</p></div>';
    const body = '<h1>PAE Practice Checks and Study Plan</h1>' +
      '<p class="meta">Portland Adult Education · Learning Lab · Learner code: <strong>' + escHtml(code) + '</strong> · Printed: ' + escHtml(todayIso()) + '</p>' +
      deltaHtml +
      '<div class="box"><strong>Practice result</strong> · Form ' + (post ? 'B' : 'A') + ' · ' + latest.rawScore + ' of 15 correct</div>' +
      '<h2>Results by skill</h2>' +
      '<table aria-label="Practice scores by skill"><thead><tr><th scope="col">Skill</th><th scope="col">Alignment</th><th scope="col">Practice A</th><th scope="col">Practice B</th></tr></thead><tbody>' + strandRows + '</tbody></table>' +
      '<h2>Personalized Study Plan</h2>' + planBlocks +
      '<p class="meta">' + escHtml(diagnosticTvm.disclaimer) + '</p>';
    downloadZeroScriptHtml('PAE-Diagnostic-Growth-Summary-' + todayIso() + '.html', 'PAE Practice Checks and Study Plan', body);
  }

  function initDiagnosticEngine() {
    if (!diagnosticTvm?.diagnostic || !$('diagnostic-lab')) return;
    if ($('diag-disclaimer')) $('diag-disclaimer').textContent = diagnosticTvm.disclaimer || '';
    renderCheckButtons();
    $('diag-save').onclick = requestPrivateCopy;
    $('diag-confirm').onclick = () => {
      if (!$('diag-replace').hidden) submitDiagnosticForm(true);
    };
    $('diag-keep').onclick = () => {
      $('diag-replace').hidden = true;
      $('diag-submit').focus();
    };
    $('diag-start-a').onclick = () => startDiagnosticForm('formA');
    $('diag-start-b').onclick = () => startDiagnosticForm('formB');
    $('diag-print-growth').onclick = downloadDiagnosticGrowthPrintable;
    $('diag-prev').onclick = () => {
      if (!diagSession || diagSession.index <= 0) return;
      stopPlayback();
      diagSession.index -= 1;
      renderDiagnosticPalette();
      renderDiagnosticQuestion();
      focusCheck($('diag-q-pos'));
    };
    $('diag-next').onclick = () => {
      if (!diagSession || diagSession.index >= diagSession.items.length - 1) return;
      stopPlayback();
      diagSession.index += 1;
      renderDiagnosticPalette();
      renderDiagnosticQuestion();
      focusCheck($('diag-q-pos'));
    };
    $('diag-submit').onclick = () => {
      stopPlayback();
      submitDiagnosticForm();
    };
    $('diag-cancel').onclick = () => {
      stopPlayback();
      const target = diagSession?.formKey === 'formB' ? 'diag-start-b' : 'diag-start-a';
      closeCheck();
      $(target).focus();
    };
    renderDiagnosticResults();
  }

  // Existing unit IDs also identify printed playlists. They carry no attendance or credit.
  function practiceEvidence(unitId) {
    const count = map => Object.values(map).filter(Boolean).length;
    const accuracy = (items, marksById, label) => {
      const tried = items.filter(it => typeof marksById[it.id] === 'boolean');
      return tried.length ? tried.filter(it => marksById[it.id]).length + '/' + tried.length + ' ' + label + ' correct' : '';
    };
    const moduleCount = (mods, map) => {
      const n = mods.filter(m => map[m.id]).length;
      return n ? n + '/' + mods.length + ' modules marked complete' : '';
    };
    const parts = [];
    if (unitId === 'tvm-diagnostic-check') {
      for (const [label, form] of [['A', diagResults.formA], ['B', diagResults.formB]]) {
        if (form) parts.push('Form ' + label + ' · ' + form.rawScore + '/15 correct');
      }
    } else if (unitId === 'tvm-prelit-phonics') {
      parts.push(accuracy(prelitPhonics.audioMatchDrills, prelitDrillMarks, 'audio matches'));
    } else if (unitId === 'tvm-esol-l1-l2' || unitId === 'tvm-esol-l3-l5' || unitId === 'tvm-esol-workforce') {
      const modules = esol.modules.filter(m => unitId === 'tvm-esol-workforce' ? m.group === 'workforce'
        : m.group === 'esol' && (unitId === 'tvm-esol-l1-l2' ? m.level <= 2 : m.level >= 3));
      parts.push(moduleCount(modules, esolDone));
    } else if (unitId === 'tvm-esol-roleplays') {
      if (count(rpDone) || count(shadowDone)) parts.push(count(rpDone) + ' role-plays and ' + count(shadowDone) + ' drills marked complete');
    } else if (unitId === 'tvm-casas-docs-l2-l3' || unitId === 'tvm-casas-docs-l4-l6') {
      const efls = unitId === 'tvm-casas-docs-l2-l3' ? ['EFL 2', 'EFL 3'] : ['EFL 4', 'EFL 5', 'EFL 6'];
      const qs = casasDocs.documents.filter(d => efls.includes(d.efl)).flatMap(d => d.questions);
      parts.push(accuracy(qs, casasMarks, 'document answers'));
    } else if (unitId === 'tvm-casas-core-bank') {
      parts.push(accuracy(bank.find(p => p.title === 'CASAS').items, marks, 'practice answers'));
    } else if (unitId.startsWith('tvm-northstar-')) {
      const ids = {
        'tvm-northstar-core': ['dl-chromebook', 'dl-windows', 'dl-macos', 'dl-scam-safety'],
        'tvm-northstar-office': ['dl-email', 'dl-docs-sheets', 'dl-word-docs', 'dl-excel-sheets', 'dl-slides-ppt'],
        'tvm-northstar-life': ['dl-job-apps', 'dl-telehealth', 'dl-info-literacy', 'dl-social-privacy', 'dl-k12-distance'],
      }[unitId] || [];
      parts.push(moduleCount(diglit.modules.filter(m => ids.includes(m.id)), diglitDone));
      for (const id of ids) {
        const sc = diglitScores[id];
        if (!sc || !(sc.correct || Object.keys(sc.answers).length)) continue;
        parts.push(id.slice(3) + ' · ' + sc.correct + '/' + sc.total + ' tasks correct');
      }
    } else if (unitId === 'tvm-diglit-sandboxes') {
      parts.push(accuracy(diglitSandboxes.emailInbox.emails, sbEmailVerdicts, 'email choices'));
      const files = diglitSandboxes.fileOrganizer.files.filter(f => sbFileFolders[f.id]);
      if (files.length) parts.push(files.filter(f => sbFileFolders[f.id] === f.targetFolder).length + '/' + files.length + ' files sorted correctly');
    } else if (unitId === 'tvm-hiset-essays') {
      const words = analyzeHisetDraft(hisetDraft, activeHisetPrompt).wordCount;
      if (words || count(hisetRubric)) parts.push(words + ' words · ' + count(hisetRubric) + '/6 self-checks');
    } else if (unitId.startsWith('tvm-hiset-')) {
      const domain = hisetPack.domains.find(d => d.id === unitId.slice(4));
      if (domain) {
        parts.push(accuracy(hisetPack.items.filter(it => it.domainId === domain.id), marks, 'practice answers'));
        const sub = Array.isArray(lastHisetExam?.subtests) && lastHisetExam.subtests.find(s => s.label === domain.label);
        if (sub) parts.push(sub.correct + '/' + sub.total + ' timed answers correct');
      }
    } else if (unitId === 'tvm-uscis-civics') {
      parts.push(oralNote());
    } else if (unitId === 'tvm-uscis-english-n400') {
      if (count(readingDone) || count(writingDone)) parts.push(count(readingDone) + ' reading cards · ' + count(writingDone) + ' dictations matched');
    } else if (unitId === 'tvm-cna-clinical-math') {
      parts.push(accuracy(workforceSpecials.clinicalMath, cmMarks, 'math answers'));
    } else if (unitId === 'tvm-nmrc-interview') {
      if (count(nmrcNotes)) parts.push(count(nmrcNotes) + ' interview drafts');
    } else {
      const title = { 'tvm-maine-cna': 'Maine CNA', 'tvm-maine-cdl': 'Driver & CDL-B', 'tvm-accuplacer': 'ACCUPLACER' }[unitId];
      const track = credentials.find(p => p.title === title);
      if (track) parts.push(accuracy(track.items, credMarks, 'practice answers'));
      if (unitId === 'tvm-maine-cdl') parts.push(accuracy(workforceSpecials.roadSigns, signMarks, 'road signs'));
    }
    const completed = guidedCtrl?.getState()?.completedLessonIds || [];
    const lessons = guidedPaths.paths.flatMap(path => path.lessons).filter(l => l.tvmUnitId === unitId && completed.includes(l.id));
    if (lessons.length) parts.push('Guided lessons completed · ' + lessons.length);
    return parts.filter(Boolean).join(' · ') || 'No practice results yet';
  }

  function reviewRecord(unit) {
    const id = unit.unitId;
    const done = !!assignedUnitDone[id];
    const assigned = activeAssignedPlaylist?.units.some(u => u.unitId === id);
    const completion = done ? 'Learner marked done' : (assigned ? 'Assigned' : '—');
    const evidence = practiceEvidence(id);
    const snapshot = completion + ' · ' + evidence;
    const note = reviewNotes[id];
    const reviewed = !!note && note.evidence === snapshot;
    const status = reviewed ? 'Review noted ' + note.date : note ? 'Changed since review' : 'Awaiting review';
    return { completion, evidence, snapshot, reviewed, status };
  }

  function jumpToTvmUnit(unit) {
    if (!unit) return;
    if ($('dashboard').hidden) view('dashboard');
    setStudioTab(unit.tabTarget, { scrollTop: false });
    const targetEl = $(unit.sectionTarget);
    if (targetEl) {
      revealAncestorDetails(targetEl);
      if (typeof targetEl.scrollIntoView === 'function') {
        targetEl.scrollIntoView({ behavior: 'auto', block: 'start' });
      }
    }
    notify('Opened ' + unit.title + '.');
  }

  function renderTvmFilters() {
    if (!diagnosticTvm?.tvmCatalog || !$('tvm-cat-filters')) return;
    const cats = Array.from(new Set(diagnosticTvm.tvmCatalog.units.map(u => u.category)));
    $('tvm-cat-filters').replaceChildren();
    const opts = [['all', 'All (' + diagnosticTvm.tvmCatalog.units.length + ')'], ...cats.map(c => [c, c])];
    for (const [key, label] of opts) {
      const btn = button(label, () => {
        tvmCatFilter = key;
        renderTvmTable();
      });
      btn.dataset.tvmCat = key;
      btn.setAttribute('aria-pressed', String(tvmCatFilter === key));
      $('tvm-cat-filters').append(btn);
    }
  }

  function renderTvmTable() {
    if (!diagnosticTvm?.tvmCatalog || !$('tvm-tbody')) return;
    const units = diagnosticTvm.tvmCatalog.units;
    if ($('tvm-cat-filters')) {
      for (const btn of $('tvm-cat-filters').children) {
        btn.setAttribute('aria-pressed', String(btn.dataset.tvmCat === tvmCatFilter));
      }
    }
    const records = new Map(units.map(unit => [unit.unitId, reviewRecord(unit)]));
    const total = units.filter(u => records.get(u.unitId).reviewed).length;
    $('tvm-total-hours').textContent = total + ' of ' + units.length + ' units reviewed';
    $('tvm-tbody').replaceChildren();
    for (const u of units) {
      if (tvmCatFilter !== 'all' && u.category !== tvmCatFilter) continue;
      const row = records.get(u.unitId);
      const tr = $('tvm-tbody').insertRow();
      tr.dataset.tvmUnit = u.unitId;
      const tdCheck = el('td');
      const cb = el('input');
      cb.type = 'checkbox';
      cb.checked = row.reviewed;
      cb.dataset.tvmCheck = u.unitId;
      cb.setAttribute('aria-label', 'Mark reviewed · ' + u.title);
      cb.onchange = () => {
        if (cb.checked) reviewNotes[u.unitId] = { date: todayIso(), evidence: reviewRecord(u).snapshot };
        else delete reviewNotes[u.unitId];
        renderTvmTable();
        $('tvm-tbody').querySelector('[data-tvm-check="' + u.unitId + '"]')?.focus({ preventScroll: true });
        updateSaveButtonLabels();
      };
      tdCheck.append(cb, el('span', row.status, 'small'));
      const tdUnit = el('td');
      tdUnit.append(el('strong', u.title), el('p', u.verificationEvidence, 'small'));
      const tdAct = el('td');
      tdAct.append(button('Open', () => jumpToTvmUnit(u), 'Open ' + u.title));
      tr.append(tdCheck, tdUnit, el('td', row.completion), el('td', row.evidence), tdAct);
    }
  }

  function downloadTeacherReview() {
    const code = sanitizeCode($('learner-code')?.value) || learnerCode || 'PAE-Learner';
    const rowsHtml = diagnosticTvm.tvmCatalog.units.map(u => {
      const row = reviewRecord(u);
      return '<tr><td><strong>' + escHtml(u.title) + '</strong><br>' + escHtml(u.verificationEvidence) + '</td><td>' +
        escHtml(row.completion) + '</td><td>' + escHtml(row.evidence) + '</td><td>' + escHtml(row.status) + '</td></tr>';
    }).join('');
    const body = '<h1>' + escHtml(t('tvmTitle')) + '</h1>' +
      '<p class="meta">AlloFlow · ' + escHtml(code) + ' · ' + escHtml(todayIso()) + '</p>' +
      '<p>' + escHtml(t('practiceOnly')) + '</p>' +
      '<p class="meta">' + escHtml(t('reviewNotice')) + '</p>' +
      '<table aria-label="Teacher review of learner practice" lang="en" dir="ltr"><thead><tr><th scope="col">Practice unit and review prompt</th><th scope="col">Checklist</th><th scope="col">Evidence</th><th scope="col">Review note</th></tr></thead><tbody>' + rowsHtml + '</tbody></table>' +
      '<h2 lang="en">Next practice together</h2><p>_______________________________________________________</p>';
    downloadZeroScriptHtml('AlloFlow-Teacher-Review-' + todayIso() + '.html', t('tvmTitle'), body, '', uiLang);
  }

  function exportTeacherReviewCsv() {
    const code = sanitizeCode($('learner-code')?.value) || learnerCode || 'PAE-Learner';
    const lines = ['learner_code,export_date,unit_id,unit_title,category,learner_checklist,practice_evidence,review_note,discussion_prompt,record_type'];
    for (const u of diagnosticTvm.tvmCatalog.units) {
      const row = reviewRecord(u);
      lines.push([code, todayIso(), u.unitId, u.title, u.category, row.completion, row.evidence, row.status,
        u.verificationEvidence, 'Informal review only'].map(csvCell).join(','));
    }
    const link = el('a');
    try {
      link.href = URL.createObjectURL(new Blob([lines.join('\r\n') + '\r\n'], { type: 'text/csv;charset=utf-8' }));
      link.download = 'AlloFlow-Teacher-Review-' + todayIso() + '.csv';
      document.body.append(link);
      link.click();
      notify('Teacher review CSV saved. Keep it private.');
    } catch (_) {
      notify('This browser could not download the review CSV.');
    } finally {
      link.remove();
      if (link.href) setTimeout(() => URL.revokeObjectURL(link.href), 5000);
    }
  }

  function initTvmLab() {
    if (!diagnosticTvm?.tvmCatalog || !$('tvm-lab')) return;
    if ($('tvm-compliance-note')) $('tvm-compliance-note').textContent = t('reviewNotice', diagnosticTvm.tvmCatalog.complianceNote);
    renderTvmFilters();
    renderTvmTable();
    $('tvm-print-sheet').onclick = downloadTeacherReview;
    $('tvm-export-csv').onclick = exportTeacherReviewCsv;
  }

  // ==================== WAVE B MODULE 4: PURE-JS OFFLINE SVG QR & INSTRUCTOR QUICK-ASSIGN PLAYLISTS ====================
  // Use the project's QR encoder for complete URLs, including long custom playlists.
  function encodeQrMatrix(text) {
    const code = qrcode(0, 'M');
    code.addData(String(text), 'Byte');
    code.make();
    const dimension = code.getModuleCount();
    return Array.from({ length: dimension }, (_, r) =>
      Array.from({ length: dimension }, (_, c) => code.isDark(r, c)));
  }

  function publicStudyLink(suffix) {
    const relative = 'pae-study.html' + suffix;
    return /^https?:$/.test(location.protocol) ? new URL(relative, location.href).href : relative;
  }

  function renderQrSvg(text, ariaLabel = 'Offline QR code') {
    const matrix = encodeQrMatrix(text);
    const n = matrix.length;
    const quiet = 4;
    const dim = n + quiet * 2;
    const svg = svgEl('svg', { viewBox: '0 0 ' + dim + ' ' + dim, role: 'img', 'aria-label': ariaLabel, 'shape-rendering': 'crispEdges' });
    svg.append(svgEl('rect', { x: 0, y: 0, width: dim, height: dim, fill: '#ffffff' }));
    let d = '';
    for (let r = 0; r < n; r += 1) {
      for (let c = 0; c < n; c += 1) {
        if (matrix[r][c]) d += 'M' + (c + quiet) + ',' + (r + quiet) + 'h1v1h-1z';
      }
    }
    svg.append(svgEl('path', { d, fill: '#111827' }));
    return svg;
  }

  function renderQrSvgMarkup(text) {
    const matrix = encodeQrMatrix(text);
    const n = matrix.length;
    const quiet = 4;
    const dim = n + quiet * 2;
    let d = '';
    for (let r = 0; r < n; r += 1) {
      for (let c = 0; c < n; c += 1) {
        if (matrix[r][c]) d += 'M' + (c + quiet) + ',' + (r + quiet) + 'h1v1h-1z';
      }
    }
    return '<svg viewBox="0 0 ' + dim + ' ' + dim + '" width="160" height="160" shape-rendering="crispEdges" role="img" focusable="false" aria-label="Playlist QR code">' +
      '<rect x="0" y="0" width="' + dim + '" height="' + dim + '" fill="#ffffff"/>' +
      '<path d="' + d + '" fill="#111827"/></svg>';
  }

  function currentPlaylistSpec() {
    if (!diagnosticTvm?.cohortPlaylists) return null;
    const units = diagnosticTvm.tvmCatalog.units;
    const preset = diagnosticTvm.cohortPlaylists.find(p => p.id === activePlaylistId) || diagnosticTvm.cohortPlaylists[0];
    const unitIds = customPlaylistUnitIds ? Array.from(customPlaylistUnitIds) : preset.unitIds.slice();
    const resolvedUnits = unitIds.map(id => units.find(u => u.unitId === id)).filter(Boolean);
    let shareCode = preset.shareCode;
    let title = preset.title;
    let coachNote = preset.coachNote;
    if (customPlaylistUnitIds) {
      const idxList = resolvedUnits.map(u => units.findIndex(x => x.unitId === u.unitId) + 1).filter(n => n > 0);
      shareCode = 'PAE-C-' + (idxList.length ? idxList.join('-') : '1');
      title = 'Custom Weekly Playlist (' + resolvedUnits.length + ' units)';
      coachNote = 'Custom adjunct assignment. Share code ' + shareCode + ' or print the take-home assignment slip.';
    }
    const hashRef = '#playlist=' + shareCode;
    return { title, audience: preset.audience, coachNote, shareCode, hashRef, units: resolvedUnits };
  }

  function resolvePlaylistFromCode(rawCode) {
    if (!diagnosticTvm?.cohortPlaylists) return null;
    const code = String(rawCode || '').trim().toUpperCase();
    if (!code) return null;
    const units = diagnosticTvm.tvmCatalog.units;
    const preset = diagnosticTvm.cohortPlaylists.find(p => p.shareCode.toUpperCase() === code || p.id.toUpperCase() === code);
    if (preset) {
      const resolved = preset.unitIds.map(id => units.find(u => u.unitId === id)).filter(Boolean);
      return {
        shareCode: preset.shareCode,
        title: preset.title,
        coachNote: preset.coachNote,
        units: resolved,
      };
    }
    const customMatch = code.match(/^PAE-C-([0-9-]+)$/);
    if (customMatch) {
      const idxs = customMatch[1].split('-').map(Number).filter(n => Number.isInteger(n) && n >= 1 && n <= units.length);
      const resolved = Array.from(new Set(idxs)).map(n => units[n - 1]);
      if (resolved.length) {
        return {
          shareCode: code,
          title: 'Assigned Custom Weekly Playlist (' + resolved.length + ' units)',
          coachNote: 'Check off each activity as you finish. You can choose to show your practice record to a teacher.',
          units: resolved,
        };
      }
    }
    return null;
  }

  function renderAssignedPlaylistBanner() {
    const banner = $('assigned-playlist-banner');
    if (!banner) return;
    if (!activeAssignedPlaylist) {
      banner.hidden = true;
      return;
    }
    const pl = activeAssignedPlaylist;
    banner.hidden = false;
    $('assigned-playlist-code').textContent = pl.shareCode;
    $('assigned-playlist-title').textContent = pl.title;
    $('assigned-playlist-hours').textContent = pl.units.length + ' assigned unit' + (pl.units.length === 1 ? '' : 's');
    $('assigned-playlist-note').textContent = pl.coachNote;
    $('assigned-playlist-units').replaceChildren();
    for (const u of pl.units) {
      const done = !!assignedUnitDone[u.unitId];
      const row = el('div', undefined, 'assigned-unit-row' + (done ? ' done' : ''));
      row.dataset.assignedUnit = u.unitId;
      const lab = el('label');
      const cb = el('input');
      cb.type = 'checkbox';
      cb.checked = done;
      cb.onchange = () => {
        if (cb.checked) assignedUnitDone[u.unitId] = true;
        else delete assignedUnitDone[u.unitId];
        row.classList.toggle('done', cb.checked);
        renderTvmTable();
        updateSaveButtonLabels();
      };
      lab.append(cb, el('span', u.title));
      const openBtn = button('Open Unit →', () => jumpToTvmUnit(u));
      openBtn.className = 'primary';
      row.append(lab, openBtn);
      $('assigned-playlist-units').append(row);
    }
  }

  function applyLangFromLocationChange() {
    const loc = window.location;
    if (!loc) return false;
    const rawHashLang = parseLangFromHash(loc.hash);
    const hashLang = resolveSupportedUiLang(rawHashLang);
    if (hashLang) {
      applyUiLang(hashLang);
      return true;
    }
    const hashGuided = resolveGuidedOnlyLang(rawHashLang);
    if (hashGuided) {
      guidedFallbackLang = hashGuided;
      guidedFallbackDismissed = false;
      applyUiLang('en', { keepGuidedFallback: true });
      return true;
    }
    const currentSearch = String(loc.search || '');
    if (currentSearch !== lastLocationSearch) {
      lastLocationSearch = currentSearch;
      const rawSearchLang = parseLangFromSearch(currentSearch);
      const searchLang = resolveSupportedUiLang(rawSearchLang);
      if (searchLang) {
        applyUiLang(searchLang);
        return true;
      }
      const searchGuided = resolveGuidedOnlyLang(rawSearchLang);
      if (searchGuided) {
        guidedFallbackLang = searchGuided;
        guidedFallbackDismissed = false;
        applyUiLang('en', { keepGuidedFallback: true });
        return true;
      }
    }
    return false;
  }

  function applyPlaylistFromHash() {
    const h = String(window.location.hash || '').trim();
    if (/^#(?:coach(?:[&?;].*)?|.*(?:[&?;])coach(?:[&?;]|$))/i.test(h)) {
      setPaeViewMode('coach', { silent: true });
      if ($('dashboard').hidden) view('dashboard');
      setStudioTab('tab-hours', { scrollTop: false });
      notify(t('coachBannerTitle', 'Teacher / Coach Mode Active'));
      return true;
    }
    const pathMatch = h.match(/(?:^#|[&?;])path=([a-z0-9_-]+)/i);
    if (pathMatch && guidedCtrl && typeof guidedCtrl.selectPath === 'function') {
      const requestedPathId = pathMatch[1].toLowerCase();
      if (guidedCtrl.selectPath(requestedPathId)) {
        setPaeViewMode('learner', { silent: true });
        if ($('dashboard').hidden) view('dashboard');
        setStudioTab('tab-dashboard', { scrollTop: false });
        const mountEl = $('pae-guided-paths-mount');
        if (mountEl && typeof mountEl.scrollIntoView === 'function') {
          mountEl.scrollIntoView({ behavior: 'auto', block: 'start' });
        }
        notify('Opened Guided Learning Path: ' + requestedPathId + '.');
        return true;
      }
    }
    const m = h.match(/playlist=([A-Za-z0-9_-]+)/i);
    if (!m) return false;
    const resolved = resolvePlaylistFromCode(m[1]);
    if (!resolved) return false;
    setPaeViewMode('learner', { silent: true });
    activeAssignedPlaylist = resolved;
    renderAssignedPlaylistBanner();
    if (guidedCtrl && typeof guidedCtrl.selectPath === 'function' &&
        (m[1].toLowerCase() === 'waitlist-esol-beg' || resolved.shareCode === 'PAE-ESOL1')) {
      guidedCtrl.selectPath('newcomer-starter');
    }
    const firstUnit = resolved.units[0];
    if (firstUnit && STUDIO_TABS.includes(firstUnit.tabTarget)) {
      setStudioTab(firstUnit.tabTarget, { scrollTop: false });
    }
    notify('Loaded assigned weekly playlist ' + resolved.shareCode + ' (' + resolved.units.length + ' units).');
    return true;
  }

  function renderPlaylistDrawer() {
    const spec = currentPlaylistSpec();
    if (!spec || !$('playlist-share-code')) return;
    $('playlist-hours-badge').textContent = spec.units.length + ' unit' + (spec.units.length === 1 ? '' : 's');
    $('playlist-audience').textContent = 'Target cohort: ' + spec.audience;
    $('playlist-coach-note').textContent = spec.coachNote;
    $('playlist-share-code').textContent = spec.shareCode;
    $('playlist-share-link').value = publicStudyLink(spec.hashRef);
    $('playlist-qr-wrap').replaceChildren(renderQrSvg(publicStudyLink(spec.hashRef), 'QR code for playlist ' + spec.shareCode));

    if ($('playlist-preset-cards')) {
      for (const btn of $('playlist-preset-cards').children) {
        btn.setAttribute('aria-pressed', String(!customPlaylistUnitIds && btn.dataset.presetId === activePlaylistId));
      }
    }
    if ($('playlist-custom-units')) {
      const selectedSet = new Set(spec.units.map(u => u.unitId));
      for (const cb of $('playlist-custom-units').querySelectorAll('input[type="checkbox"]')) {
        cb.checked = selectedSet.has(cb.value);
      }
    }
  }

  function downloadStudentAssignmentSlip() {
    const spec = currentPlaylistSpec();
    if (!spec) return;
    const link = publicStudyLink(spec.hashRef);
    const qrMarkup = renderQrSvgMarkup(link);
    const unitRows = spec.units.map(u =>
      '<tr><td>[ ]</td><td><strong>' + escHtml(u.title) + '</strong><br><span class="meta">' + escHtml(u.verificationEvidence) + '</span></td></tr>'
    ).join('');
    const body = '<div class="cert cert-list">' +
      '<p class="meta">PORTLAND ADULT EDUCATION · LEARNING LAB TAKE-HOME ASSIGNMENT SLIP</p>' +
      '<h1>' + escHtml(spec.title) + '</h1>' +
      '<div class="qr-pair">' +
      '<div class="qr-border">' + qrMarkup + '</div>' +
      '<div><p><strong>Share Code:</strong> <span class="badge">' + escHtml(spec.shareCode) + '</span></p>' +
      '<p><strong>Study link</strong> <code>' + escHtml(link) + '</code></p>' +
      '<p>' + escHtml(t('practiceOnly')) + ' · ' + escHtml(todayIso()) + '</p>' +
      '<p class="meta">' + escHtml(spec.coachNote) + '</p></div></div>' +
      '<h2>Weekly Learning Lab Checklist</h2>' +
      '<table aria-label="Weekly Learning Lab checklist"><thead><tr><th scope="col">Done</th><th scope="col">Assigned unit and practice prompt</th></tr></thead><tbody>' + unitRows + '</tbody></table>' +
      '<p class="meta">Open the study link on Wi-Fi. Download the full library and check that it is ready before leaving.</p>' +
      '</div>';
    downloadZeroScriptHtml('PAE-Assignment-Slip-' + spec.shareCode + '-' + todayIso() + '.html', 'Student Assignment Slip · ' + spec.shareCode, body);
  }

  function initPlaylistDrawer() {
    if (!diagnosticTvm?.cohortPlaylists || !$('playlist-lab')) return;
    $('playlist-preset-select').replaceChildren();
    $('playlist-preset-cards').replaceChildren();
    for (const pl of diagnosticTvm.cohortPlaylists) {
      $('playlist-preset-select').append(new Option(pl.shareCode + ' — ' + pl.title, pl.id));
      const card = button('', () => {
        activePlaylistId = pl.id;
        customPlaylistUnitIds = null;
        $('playlist-preset-select').value = pl.id;
        renderPlaylistDrawer();
      });
      card.className = 'doc-pick-btn';
      card.dataset.presetId = pl.id;
      card.dataset.shareCode = pl.shareCode;
      card.append(el('strong', pl.shareCode + ' · ' + pl.unitIds.length + ' units'), el('small', pl.title));
      $('playlist-preset-cards').append(card);
    }
    $('playlist-preset-select').value = activePlaylistId;
    $('playlist-preset-select').onchange = () => {
      activePlaylistId = $('playlist-preset-select').value;
      customPlaylistUnitIds = null;
      renderPlaylistDrawer();
    };

    $('playlist-custom-units').replaceChildren();
    for (const u of diagnosticTvm.tvmCatalog.units) {
      const lab = el('label', undefined, 'auto');
      const cb = el('input');
      cb.type = 'checkbox';
      cb.value = u.unitId;
      cb.onchange = () => {
        const picked = Array.from($('playlist-custom-units').querySelectorAll('input:checked')).map(elCb => elCb.value);
        customPlaylistUnitIds = picked.length ? new Set(picked) : null;
        renderPlaylistDrawer();
      };
      lab.append(cb, el('span', u.title));
      $('playlist-custom-units').append(lab);
    }

    $('playlist-copy-btn').onclick = async () => {
      const spec = currentPlaylistSpec();
      if (!spec) return;
      const shareText = 'PAE Weekly Playlist ' + spec.shareCode + ' · ' + publicStudyLink(spec.hashRef);
      try {
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(shareText);
          notify('Copied playlist share link & code (' + spec.shareCode + ') to clipboard.');
          return;
        }
      } catch (_) {}
      notify('Share code ready: ' + spec.shareCode + ' (pae-study.html' + spec.hashRef + ').');
    };
    $('playlist-print-slip').onclick = downloadStudentAssignmentSlip;
    $('playlist-preview-btn').onclick = () => {
      const spec = currentPlaylistSpec();
      if (!spec) return;
      activeAssignedPlaylist = spec;
      renderAssignedPlaylistBanner();
      if (spec.units[0] && STUDIO_TABS.includes(spec.units[0].tabTarget)) {
        setStudioTab(spec.units[0].tabTarget, { scrollTop: true });
      }
      notify('Previewing learner weekly playlist banner for ' + spec.shareCode + '.');
    };
    if ($('assigned-playlist-dismiss')) {
      $('assigned-playlist-dismiss').onclick = () => {
        activeAssignedPlaylist = null;
        renderAssignedPlaylistBanner();
      };
    }
    renderPlaylistDrawer();
  }

  // ==================== WAVE G: OPT-IN OFFLINE HOME SERVICE WORKER ====================
  // Strictly opt-in: NEVER registers pae-offline-sw.js automatically on page load.
  // All same-origin caching happens inside pae-offline-sw.js via postMessage so connect-src 'none' stays intact.
  let offlineSwBusy = false;
  let offlineSwReady = false;
  let offlineSwReg = null;

  function getSwApi() {
    if (!/^https?:$/.test(location.protocol) || window.isSecureContext === false) return null;
    try { return navigator.serviceWorker || null; }
    catch (_) { return null; }
  }

  function offlineCheckingText() {
    return uiLang === 'en' ? 'Verifying saved offline files…' : t('offlineChecking');
  }

  function trackDownloadBytes(id) {
    return Number(offlineTrackSizes[id]) || Number(paeBankData.offlineSizes?.[uiLang]?.trackSizes?.[id]) || 0;
  }

  function setOfflineStatus(text, tone, report = false) {
    const statusEl = $('pae-offline-status');
    if (!statusEl) return;
    statusEl.textContent = text || '';
    statusEl.className = 'small pae-offline-status' + (tone ? ' ' + tone : '');
    // The inline result is already a live region. A duplicate floating
    // notice would cover the next track on a small screen.
    if (report) {
      const box = statusEl.getBoundingClientRect();
      if (!box.height || box.bottom <= 0 || box.top >= window.innerHeight) notify(text);
    }
  }

  function setOfflineProgress(visible, cached, total) {
    const bar = $('pae-offline-progress');
    if (!bar) return;
    bar.hidden = !visible;
    if (visible) {
      bar.max = Math.max(1, Number(total) || 1);
      bar.value = Math.max(0, Math.min(bar.max, Number(cached) || 0));
    }
  }

  function waitForOfflineWorker(reg) {
    if (!reg) return Promise.reject(new Error('Service worker registration unavailable.'));
    const pending = reg.installing || reg.waiting || reg.active;
    if (!pending) return Promise.reject(new Error('Service worker instance unavailable.'));
    if (pending.state === 'activated' || typeof pending.addEventListener !== 'function') {
      return Promise.resolve(pending);
    }
    return new Promise((resolve, reject) => {
      let settled = false;
      const done = (ok, val) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        if (ok) resolve(val);
        else reject(val);
      };
      const timer = setTimeout(() => done(false, new Error('Worker timeout')), 20000);
      pending.addEventListener('statechange', () => {
        if (pending.state === 'activated') done(true, reg.active || pending);
        else if (pending.state === 'redundant') done(false, new Error('Offline service worker stopped before activating.'));
      });
    });
  }

  function isPaeOfflineRegistration(reg) {
    if (!reg) return false;
    const worker = reg.active || reg.waiting || reg.installing;
    return !!(worker && worker.scriptURL === new URL('./pae-offline-sw.js', location.href).href &&
      reg.scope === new URL('./pae-', location.href).href);
  }

  // A different study tab may change this shared download. Look up the
  // current registration without registering or starting a new download.
  async function refreshOfflineHome() {
    const api = getSwApi();
    if (offlineSwBusy || !api?.getRegistration) return;
    try {
      const reg = await api.getRegistration(location.href);
      if (offlineSwBusy) return;
      if (isPaeOfflineRegistration(reg)) {
        offlineSwReg = reg;
        const worker = reg.active || reg.waiting || reg.installing;
        worker.postMessage({ type: 'CHECK_PAE_OFFLINE', homeLang: uiLang });
        return;
      }
    } catch (_) { /* The browser may have evicted the registration. */ }
    if (offlineSwReg && !offlineSwBusy) {
      offlineSwReg = null;
      handleOfflineSwMessage({ data: { type: 'PAE_OFFLINE_STATUS', ready: false } });
    }
  }

  let offlineSwVerifying = false;
  let offlineSwRemoving = false;
  let offlineSavedLangs = [];
  let offlineLangBytes = Object.create(null);
  let offlineCachedBytes = 0;
  let offlineStorageUsed = 0;
  let offlineStorageQuota = 0;
  let removeOfflineLangHandler = null;
  const OFFLINE_TRACK_IDS = ['esol', 'hiset', 'uscis', 'workforce', 'diglit'];
  let offlineSavedTracks = [];
  let offlineTrackSizes = Object.create(null);
  let offlineFullLibraryBytes = 0;
  let offlineGuidedBytes = 0;
  let saveOfflineTrackHandler = null;
  let removeOfflineTrackHandler = null;

  function offlineTrackLabel(trackId) {
    const keyMap = {
      esol: ['offlineTrackEsol', 'ESOL & Phonics'],
      hiset: ['offlineTrackHiset', 'HiSET & College'],
      uscis: ['offlineTrackUscis', 'USCIS Citizenship'],
      workforce: ['offlineTrackWorkforce', 'Workforce & Career'],
      diglit: ['offlineTrackDiglit', 'Digital Skills'],
    };
    const pair = keyMap[trackId];
    return pair ? t(pair[0], pair[1]) : trackId;
  }

  function renderOfflineFullButtonLabel() {
    const base = t('offlineHomeSaveBtn', 'Save for Offline Home Use');
    const bytes = Number(offlineFullLibraryBytes) || Number(paeBankData.offlineSizes?.[uiLang]?.fullLibraryBytes) || 0;
    for (const id of ['pae-offline-save-btn', 'pae-offline-home-shortcut']) {
      const btn = $(id);
      if (!btn) continue;
      if (id === 'pae-offline-home-shortcut' && offlineSwReady) {
        btn.textContent = t('dashOfflinePackHeading');
        continue;
      }
      if (bytes > 0) {
        const sizeNode = el('bdi', ' (~' + formatOfflineMb(bytes) + ' MB)');
        sizeNode.setAttribute('dir', 'ltr');
        btn.replaceChildren(document.createTextNode(base), sizeNode);
      } else {
        btn.textContent = base;
      }
    }
  }

  function formatOfflineMb(bytes) {
    const n = Number(bytes) || 0;
    if (n <= 0) return '0';
    return n >= 1e7 ? String(Math.round(n / 1e6)) : String(Math.ceil(n / 1e5) / 10);
  }

  function offlineQuotaMessage() {
    const size = offlineGuidedBytes > 0 ? ' (~' + formatOfflineMb(offlineGuidedBytes) + ' MB)' : '';
    return 'Browser storage is full. Free space on this device or download the smaller Guided pack' + size + ' instead.';
  }

  function renderOfflineStorageReadout() {
    if (typeof document === 'undefined' || !document) return;
    const out = $('pae-offline-storage-estimate');
    if (!out) return;
    if (offlineStorageQuota > 0) {
      out.hidden = false;
      const bdi = el('bdi', '~' + formatOfflineMb(offlineStorageUsed) + ' MB / ' + formatOfflineMb(offlineStorageQuota) + ' MB');
      bdi.setAttribute('dir', 'ltr');
      out.replaceChildren(document.createTextNode(t('offlineStorageUsed', 'Browser storage used') + ': '), bdi);
    } else if (offlineCachedBytes > 0) {
      out.hidden = false;
      const bdi = el('bdi', '~' + formatOfflineMb(offlineCachedBytes) + ' MB');
      bdi.setAttribute('dir', 'ltr');
      out.replaceChildren(document.createTextNode(t('offlineStorageUsed', 'Browser storage used') + ': '), bdi);
    } else {
      out.hidden = true;
      out.replaceChildren();
    }
  }

  function refreshOfflineStorageEstimate() {
    if (typeof document === 'undefined' || !document) return;
    try {
      if (typeof navigator === 'undefined' || !navigator.storage || typeof navigator.storage.estimate !== 'function') {
        renderOfflineStorageReadout();
        return;
      }
      Promise.resolve(navigator.storage.estimate()).then(est => {
        if (typeof document === 'undefined' || !document) return;
        if (est && typeof est === 'object') {
          offlineStorageUsed = Number(est.usage) || 0;
          offlineStorageQuota = Number(est.quota) || 0;
        }
        renderOfflineStorageReadout();
      }).catch(() => {
        if (typeof document === 'undefined' || !document) return;
        renderOfflineStorageReadout();
      });
    } catch (_) {
      if (typeof document !== 'undefined' && document) renderOfflineStorageReadout();
    }
  }

  function syncOfflineLangMeta(msg) {
    const langs = Array.isArray(msg.savedLangs)
      ? msg.savedLangs
      : (Array.isArray(msg.available) ? msg.available : null);
    if (langs) {
      offlineSavedLangs = langs.filter(code => typeof code === 'string' && /^[a-z]{2}$/.test(code));
    }
    if (msg.langBytes && typeof msg.langBytes === 'object') {
      const next = Object.create(null);
      for (const [k, v] of Object.entries(msg.langBytes)) {
        if (/^[a-z]{2}$/.test(k)) next[k] = Number(v) || 0;
      }
      offlineLangBytes = next;
    }
    if (typeof msg.cachedBytes === 'number' && msg.cachedBytes >= 0) {
      offlineCachedBytes = msg.cachedBytes;
    }
    if (msg.lang && msg.lang !== uiLang) return;
    if (Array.isArray(msg.savedTracks)) {
      offlineSavedTracks = msg.savedTracks.filter(tr => OFFLINE_TRACK_IDS.includes(tr));
    }
    if (msg.trackSizes && typeof msg.trackSizes === 'object') {
      const nextTracks = Object.create(null);
      for (const tr of OFFLINE_TRACK_IDS) {
        const val = Number(msg.trackSizes[tr]);
        if (val > 0) nextTracks[tr] = val;
      }
      offlineTrackSizes = nextTracks;
    }
    if (typeof msg.fullLibraryBytes === 'number' && msg.fullLibraryBytes > 0) {
      offlineFullLibraryBytes = msg.fullLibraryBytes;
    }
    if (typeof msg.guidedBytes === 'number' && msg.guidedBytes > 0) {
      offlineGuidedBytes = msg.guidedBytes;
    }
  }

  function renderOfflineTrackControls() {
    const btnsWrap = $('pae-offline-track-buttons');
    if (btnsWrap) {
      btnsWrap.replaceChildren();
      for (const trackId of OFFLINE_TRACK_IDS) {
        const saved = offlineSavedTracks.includes(trackId);
        const bytes = trackDownloadBytes(trackId);
        const label = offlineTrackLabel(trackId);
        const btn = button('', () => {
          if (typeof saveOfflineTrackHandler === 'function') saveOfflineTrackHandler(trackId);
        }, label + (bytes > 0 ? (' (~' + formatOfflineMb(bytes) + ' MB)') : ''));
        btn.className = 'pae-offline-track-btn' + (saved ? ' is-saved' : '');
        btn.dataset.offlineTrack = trackId;
        btn.setAttribute('aria-pressed', String(saved));
        btn.disabled = offlineSwBusy;
        btn.append(el('span', label));
        if (bytes > 0) {
          const sizeNode = el('bdi', '(~' + formatOfflineMb(bytes) + ' MB)', 'small');
          sizeNode.setAttribute('dir', 'ltr');
          btn.append(sizeNode);
        }
        btnsWrap.append(btn);
      }
    }
    const savedWrap = $('pae-offline-saved-tracks');
    const chipsList = $('pae-offline-track-chips');
    if (!savedWrap || !chipsList) return;
    chipsList.replaceChildren();
    if (!offlineSavedTracks.length) {
      savedWrap.hidden = true;
      return;
    }
    savedWrap.hidden = false;
    const removeLbl = t('offlineRemoveTrack', 'Remove track');
    for (const trackId of offlineSavedTracks) {
      const label = offlineTrackLabel(trackId);
      const chip = el('span', undefined, 'pae-offline-lang-chip');
      chip.setAttribute('role', 'listitem');
      chip.dataset.savedTrack = trackId;
      chip.append(el('span', label));
      const bytes = trackDownloadBytes(trackId);
      if (bytes > 0) {
        const sizeNode = el('bdi', '(~' + formatOfflineMb(bytes) + ' MB)', 'small');
        sizeNode.setAttribute('dir', 'ltr');
        chip.append(sizeNode);
      }
      const rmBtn = button('×', () => {
        if (typeof removeOfflineTrackHandler === 'function') removeOfflineTrackHandler(trackId);
      }, removeLbl + ' · ' + label);
      rmBtn.className = 'pae-offline-chip-remove';
      rmBtn.dataset.removeTrack = trackId;
      rmBtn.disabled = offlineSwBusy;
      chip.append(rmBtn);
      chipsList.append(chip);
    }
  }

  function renderOfflineSavedLangChips() {
    const wrap = $('pae-offline-saved-langs');
    const list = $('pae-offline-lang-chips');
    if (!wrap || !list) return;
    list.replaceChildren();
    if (!offlineSavedLangs.length) {
      wrap.hidden = true;
      return;
    }
    wrap.hidden = false;
    const removeLabel = t('offlineRemoveLang', 'Remove language');
    const coreLabel = t('offlineCoreProtected', 'Core (always kept)');
    for (const code of offlineSavedLangs) {
      const meta = i18n?.languages?.[code] || { nativeName: code.toUpperCase(), label: code.toUpperCase() };
      const isCore = code === 'en';
      const chip = el('span', undefined, 'pae-offline-lang-chip' + (isCore ? ' is-core' : ''));
      chip.setAttribute('role', 'listitem');
      chip.dataset.savedLang = code;
      const nameNode = el('bdi', meta.nativeName || meta.label || code);
      nameNode.setAttribute('lang', code);
      chip.append(nameNode);
      if (isCore) {
        chip.append(el('span', coreLabel, 'pae-offline-core-tag'));
      } else {
        const bytes = Number(offlineLangBytes[code]) || 0;
        if (bytes > 0) {
          const sizeNode = el('bdi', '(~' + formatOfflineMb(bytes) + ' MB)', 'small');
          sizeNode.setAttribute('dir', 'ltr');
          chip.append(sizeNode);
        }
        const rmBtn = button('×', () => {
          if (typeof removeOfflineLangHandler === 'function') removeOfflineLangHandler(code);
        }, removeLabel + ' · ' + (meta.nativeName || meta.label || code));
        rmBtn.className = 'pae-offline-chip-remove';
        rmBtn.dataset.removeLang = code;
        rmBtn.disabled = offlineSwBusy;
        chip.append(rmBtn);
      }
      list.append(chip);
    }
  }

  function setOfflineControlsDisabled(disabled) {
    for (const id of ['pae-offline-home-shortcut', 'pae-offline-save-btn', 'pae-offline-verify-btn', 'pae-offline-clear-btn']) {
      if ($(id)) $(id).disabled = disabled;
    }
    const list = $('pae-offline-lang-chips');
    if (list) {
      for (const btn of list.querySelectorAll('button[data-remove-lang]')) {
        btn.disabled = disabled;
      }
    }
    for (const wrapId of ['pae-offline-track-buttons', 'pae-offline-track-chips']) {
      const wrap = $(wrapId);
      if (!wrap) continue;
      for (const btn of wrap.querySelectorAll('button')) {
        btn.disabled = disabled;
      }
    }
  }

  function handleOfflineSwMessage(event) {
    if (!event || !event.data || typeof event.data !== 'object') return;
    if (event.origin && window.location && window.location.origin && window.location.origin !== 'null' && event.origin !== window.location.origin) {
      return;
    }
    const msg = event.data;
    if (event.source && event.source.scriptURL !== new URL('./pae-offline-sw.js', location.href).href) return;
    if (msg.type === 'PAE_OFFLINE_CHANGED' && event.source) return refreshOfflineHome();
    const saveBtn = $('pae-offline-save-btn');
    const clearBtn = $('pae-offline-clear-btn');
    const verifyBtn = $('pae-offline-verify-btn');
    if (msg.type === 'PAE_OFFLINE_STATUS' && (msg.removed || msg.removedTrack || msg.protected || offlineSwRemoving)) {
      offlineSwBusy = false;
      offlineSwRemoving = false;
      offlineSwVerifying = false;
      setOfflineProgress(false, 0, 1);
      setOfflineControlsDisabled(false);
      if (!msg.lang || msg.lang === uiLang) offlineSwReady = !!(msg.ready || msg.savedTracks?.length);
      syncOfflineLangMeta(msg);
      renderOfflineSavedLangChips();
      renderOfflineTrackControls();
      renderOfflineFullButtonLabel();
      refreshOfflineStorageEstimate();
      const hasSaved = Boolean(msg.ready || msg.present || (Number(msg.cached) || 0) > 0 || offlineSavedLangs.length > 0 || offlineSavedTracks.length > 0);
      if (clearBtn) clearBtn.hidden = !hasSaved;
      if (verifyBtn) verifyBtn.hidden = !hasSaved;
      if (msg.removed) {
        const rmText = msg.removedTrack
          ? t('offlineTrackRemoved', 'Track removed. Core study files and remaining saved tracks stay available offline.')
          : t('offlineLangRemoved', 'Language pack removed. English and remaining saved languages stay available offline.');
        setOfflineStatus(rmText, 'is-ready', true);
      }
      if (msg.lang && msg.lang !== uiLang) {
        offlineSwReg?.active?.postMessage({ type: 'CHECK_PAE_OFFLINE', homeLang: uiLang });
      }
      return;
    }
    if (msg.lang && msg.lang !== uiLang) {
      if (msg.type === 'PAE_OFFLINE_READY' || msg.type === 'PAE_OFFLINE_ERROR' || (msg.type === 'PAE_OFFLINE_STATUS' && (msg.verify || offlineSwVerifying))) {
        offlineSwBusy = false;
        offlineSwVerifying = false;
        offlineSwRemoving = false;
        setOfflineControlsDisabled(false);
        setOfflineProgress(false, 0, 1);
        syncOfflineLangMeta(msg);
        renderOfflineSavedLangChips();
        renderOfflineTrackControls();
        renderOfflineFullButtonLabel();
        refreshOfflineStorageEstimate();
        offlineSwReg?.active?.postMessage({ type: 'CHECK_PAE_OFFLINE', homeLang: uiLang });
      }
      return;
    }
    if (msg.type === 'PAE_OFFLINE_PROGRESS') {
      const cached = Number(msg.cached) || 0;
      const total = Number(msg.total) || 0;
      const verifying = Boolean(msg.verify || offlineSwVerifying);
      setOfflineProgress(true, cached, total);
      setOfflineStatus(
        (verifying ? offlineCheckingText() : t('offlineHomeDownloading', 'Saving for offline home use…')) +
        (total ? ' (' + cached + ' / ' + total + ')' : '')
      );
    } else if (msg.type === 'PAE_OFFLINE_READY') {
      const cached = Number(msg.cached) || 0;
      const total = Number(msg.total) || 0;
      offlineSwBusy = false;
      offlineSwVerifying = false;
      offlineSwRemoving = false;
      offlineSwReady = true;
      setOfflineProgress(false, cached, total);
      setOfflineControlsDisabled(false);
      if (clearBtn) clearBtn.hidden = false;
      if (verifyBtn) verifyBtn.hidden = false;
      syncOfflineLangMeta(msg);
      renderOfflineSavedLangChips();
      renderOfflineTrackControls();
      renderOfflineFullButtonLabel();
      refreshOfflineStorageEstimate();
      try {
        if (navigator.storage?.persist) Promise.resolve(navigator.storage.persist()).catch(() => {});
      } catch (_) { /* The download still works without persistent storage. */ }
      const readyText = (msg.track && OFFLINE_TRACK_IDS.includes(msg.track) ? (offlineTrackLabel(msg.track) + ' · ') : '') +
        t('offlineHomeReady', 'Ready for offline home use! All study tools and studio audio clips are saved on this browser.') +
        (total ? ' (' + cached + ' / ' + total + ')' : '');
      setOfflineStatus(readyText, 'is-ready', true);
    } else if (msg.type === 'PAE_OFFLINE_ERROR') {
      offlineSwBusy = false;
      offlineSwVerifying = false;
      offlineSwRemoving = false;
      setOfflineControlsDisabled(false);
      if (clearBtn) clearBtn.hidden = false;
      if (verifyBtn) verifyBtn.hidden = false;
      setOfflineProgress(false, 0, 1);
      const errText = msg.quota === true
        ? offlineQuotaMessage()
        : t('offlineHomeError', 'Could not finish saving for offline use. Check your connection and try again.') +
          (msg.message ? ' ' + String(msg.message) : '');
      setOfflineStatus(errText, 'is-error', true);
    } else if (msg.type === 'PAE_OFFLINE_CLEARED') {
      offlineSwBusy = false;
      offlineSwVerifying = false;
      offlineSwRemoving = false;
      offlineSwReady = false;
      offlineSavedLangs = [];
      offlineSavedTracks = [];
      offlineLangBytes = Object.create(null);
      offlineCachedBytes = 0;
      offlineFullLibraryBytes = (typeof msg.fullLibraryBytes === 'number' && msg.fullLibraryBytes > 0) ? msg.fullLibraryBytes : 0;
      setOfflineProgress(false, 0, 1);
      setOfflineControlsDisabled(false);
      if (clearBtn) clearBtn.hidden = true;
      if (verifyBtn) verifyBtn.hidden = true;
      renderOfflineSavedLangChips();
      renderOfflineTrackControls();
      renderOfflineFullButtonLabel();
      refreshOfflineStorageEstimate();
      const clearedText = t('offlineHomeCleared', 'Offline home copy removed from this browser.');
      setOfflineStatus(clearedText, '', true);
    } else if (msg.type === 'PAE_OFFLINE_STATUS') {
      const wasVerifying = Boolean(msg.verify || offlineSwVerifying);
      if (offlineSwBusy && !wasVerifying) return;
      // A complete selection is usable even when the full library was never
      // requested. Keep its scope visible in both verification and repair.
      const selection = !msg.stale && !msg.ready ? msg.selection : null;
      const cached = Number(selection?.cached ?? msg.cached) || 0;
      const total = Number(selection?.total ?? msg.total) || 0;
      const complete = msg.ready || Boolean(selection && total > 0 && cached === total);
      const labels = [];
      if (selection?.guided && (complete || !msg.savedLangs?.includes(uiLang))) labels.push(t('offlineGuideName'));
      if (Array.isArray(selection?.tracks)) {
        for (const id of selection.tracks) {
          if (OFFLINE_TRACK_IDS.includes(id) && (complete || !msg.savedTracks?.includes(id))) labels.push(offlineTrackLabel(id));
        }
      }
      const scope = labels.length ? labels.join(' · ') + ' · ' : '';
      const count = total ? ' (' + cached + ' / ' + total + ')' : '';
      if (wasVerifying) {
        offlineSwBusy = false;
        offlineSwVerifying = false;
        setOfflineProgress(false, cached, total);
        setOfflineControlsDisabled(false);
      }
      offlineSwReady = !!(complete || msg.libraryReady || (Array.isArray(msg.savedTracks) && msg.savedTracks.length > 0));
      syncOfflineLangMeta(msg);
      renderOfflineSavedLangChips();
      renderOfflineTrackControls();
      renderOfflineFullButtonLabel();
      refreshOfflineStorageEstimate();
      const hasSaved = Boolean(msg.ready || msg.present || cached > 0 || offlineSavedLangs.length > 0 || offlineSavedTracks.length > 0);
      if (clearBtn) clearBtn.hidden = !hasSaved;
      if (verifyBtn) verifyBtn.hidden = !hasSaved;
      if (complete) {
        const ready = wasVerifying && uiLang === 'en'
          ? 'Verified saved offline files' : t('offlineHomeReady', 'Ready offline');
        const text = scope + ready + count;
        setOfflineStatus(text, 'is-ready', wasVerifying);
      } else if (wasVerifying || msg.present || cached > 0) {
        const text = scope + t(msg.stale ? 'oldVersion' : 'missing') + (scope || wasVerifying ? count : '');
        setOfflineStatus(text, wasVerifying ? 'is-error' : '', wasVerifying);
      } else {
        setOfflineStatus('');
      }
    }
  }

  function initOfflineHomeSw() {
    const saveBtn = $('pae-offline-save-btn');
    const clearBtn = $('pae-offline-clear-btn');
    const verifyBtn = $('pae-offline-verify-btn');
    const shortcutBtn = $('pae-offline-home-shortcut');
    if (!saveBtn || !clearBtn) return;

    const swApi = getSwApi();
    if (typeof swApi?.register !== 'function') {
      // A downloaded HTML file can save private progress, but it cannot
      // install browser audio packs. Keep the guidance and backup reachable.
      saveBtn.hidden = true;
      if (shortcutBtn) shortcutBtn.hidden = true;
      $('pae-offline-tracks-box').hidden = true;
      const hint = $('pae-offline-home-panel').querySelector('[data-i18n="offlineHomeHint"]');
      hint.dataset.i18n = 'offlineHomeUnsupported';
      hint.textContent = t('offlineHomeUnsupported');
      const backup = $('pae-offline-progress-link');
      backup.hidden = false;
      backup.onclick = () => {
        $('save-bottom').scrollIntoView?.({ block: 'center' });
        focusAccessibleTarget($('save-bottom'));
      };
    }
    if (swApi && typeof swApi.addEventListener === 'function') {
      swApi.addEventListener('message', handleOfflineSwMessage);
    }

    if (swApi) {
      refreshOfflineHome();
      document.addEventListener('visibilitychange', () => {
        if (!document.hidden) refreshOfflineHome();
      });
    }

    const startOfflineHomeSave = async () => {
      if (offlineSwBusy) return;
      revealAncestorDetails($('pae-offline-home-panel'));
      const api = getSwApi();
      if (typeof api?.register !== 'function') {
        const msg = t('offlineHomeUnsupported');
        setOfflineStatus(msg, '', true);
        return;
      }
      offlineSwBusy = true;
      offlineSwVerifying = false;
      offlineSwRemoving = false;
      setOfflineControlsDisabled(true);
      setOfflineStatus(t('offlineHomeDownloading', 'Saving for offline home use…'));
      try {
        const reg = await api.register('./pae-offline-sw.js', { scope: './pae-', updateViaCache: 'none' });
        offlineSwReg = reg;
        const worker = await waitForOfflineWorker(reg);
        if (!worker || typeof worker.postMessage !== 'function') {
          throw new Error('Offline worker could not accept messages.');
        }
        const cachePayload = (uiLang && uiLang !== 'en')
          ? { type: 'CACHE_PAE_OFFLINE', homeLang: uiLang }
          : { type: 'CACHE_PAE_OFFLINE' };
        worker.postMessage(cachePayload);
      } catch (err) {
        offlineSwBusy = false;
        offlineSwVerifying = false;
        offlineSwRemoving = false;
        setOfflineControlsDisabled(false);
        setOfflineProgress(false, 0, 1);
        const isQuota = Boolean(err && (err.name === 'QuotaExceededError' || /quota/i.test(String(err.message || err))));
        const errText = isQuota
          ? offlineQuotaMessage()
          : t('offlineHomeError', 'Could not finish saving for offline use. Check your connection and try again.') +
            (err && err.message ? ' ' + String(err.message) : '');
        setOfflineStatus(errText, 'is-error', true);
      }
    };

    const verifyOfflineHomeCopy = async () => {
      if (offlineSwBusy) return;
      offlineSwBusy = true;
      offlineSwVerifying = true;
      offlineSwRemoving = false;
      setOfflineControlsDisabled(true);
      setOfflineStatus(offlineCheckingText());
      try {
        const reg = offlineSwReg || await getSwApi()?.getRegistration(location.href);
        if (!isPaeOfflineRegistration(reg) || !reg.active) throw Error('Unavailable');
        offlineSwReg = reg;
        reg.active.postMessage({ type: 'CHECK_PAE_OFFLINE', mode: 'library', homeLang: uiLang, verify: true });
      } catch (_) {
        handleOfflineSwMessage({ data: { type: 'PAE_OFFLINE_ERROR' } });
      }
    };

    const removeOfflineLanguage = async code => {
      const safeCode = normalizeLangCode(code);
      if (!safeCode || safeCode === 'en' || offlineSwBusy) return;
      const name = i18n.languages[safeCode]?.nativeName || safeCode;
      if (!window.confirm(t('offlineRemoveLang') + ' · ' + name + '?')) return;
      offlineSwBusy = true;
      offlineSwVerifying = false;
      offlineSwRemoving = true;
      setOfflineControlsDisabled(true);
      setOfflineStatus(t('offlineRemoveLang', 'Remove language') + '…');
      try {
        const reg = offlineSwReg || await getSwApi()?.getRegistration(location.href);
        if (!isPaeOfflineRegistration(reg) || !reg.active) throw Error('Unavailable');
        offlineSwReg = reg;
        reg.active.postMessage({ type: 'REMOVE_PAE_LANG', homeLang: safeCode, mode: 'library' });
      } catch (_) {
        handleOfflineSwMessage({ data: { type: 'PAE_OFFLINE_ERROR' } });
      }
    };
    removeOfflineLangHandler = removeOfflineLanguage;

    const saveOfflineTrack = async trackId => {
      if (!OFFLINE_TRACK_IDS.includes(trackId) || offlineSwBusy) return;
      revealAncestorDetails($('pae-offline-home-panel'));
      const api = getSwApi();
      if (typeof api?.register !== 'function') {
        const msg = t('offlineHomeUnsupported');
        setOfflineStatus(msg, '', true);
        return;
      }
      offlineSwBusy = true;
      offlineSwVerifying = false;
      offlineSwRemoving = false;
      setOfflineControlsDisabled(true);
      setOfflineStatus(t('offlineHomeDownloading', 'Saving for offline home use…') + ' · ' + offlineTrackLabel(trackId));
      try {
        const reg = offlineSwReg || await api.register('./pae-offline-sw.js', { scope: './pae-', updateViaCache: 'none' });
        offlineSwReg = reg;
        const worker = await waitForOfflineWorker(reg);
        if (!worker || typeof worker.postMessage !== 'function') {
          throw new Error('Offline worker could not accept messages.');
        }
        worker.postMessage({ type: 'SAVE_PAE_OFFLINE', mode: 'library', homeLang: uiLang, track: trackId });
      } catch (err) {
        offlineSwBusy = false;
        offlineSwVerifying = false;
        offlineSwRemoving = false;
        setOfflineControlsDisabled(false);
        setOfflineProgress(false, 0, 1);
        const isQuota = Boolean(err && (err.name === 'QuotaExceededError' || /quota/i.test(String(err.message || err))));
        const errText = isQuota
          ? offlineQuotaMessage()
          : t('offlineHomeError', 'Could not finish saving for offline use. Check your connection and try again.') +
            (err && err.message ? ' ' + String(err.message) : '');
        setOfflineStatus(errText, 'is-error', true);
      }
    };
    saveOfflineTrackHandler = saveOfflineTrack;

    const removeOfflineTrack = async trackId => {
      if (!OFFLINE_TRACK_IDS.includes(trackId) || offlineSwBusy) return;
      if (!window.confirm(t('offlineRemoveTrack') + ' · ' + offlineTrackLabel(trackId) + '?')) return;
      offlineSwBusy = true;
      offlineSwVerifying = false;
      offlineSwRemoving = true;
      setOfflineControlsDisabled(true);
      setOfflineStatus(t('offlineRemoveTrack', 'Remove track') + '…');
      try {
        const reg = offlineSwReg || await getSwApi()?.getRegistration(location.href);
        if (!isPaeOfflineRegistration(reg) || !reg.active) throw Error('Unavailable');
        offlineSwReg = reg;
        reg.active.postMessage({ type: 'REMOVE_PAE_TRACK', homeLang: uiLang, track: trackId });
      } catch (_) {
        handleOfflineSwMessage({ data: { type: 'PAE_OFFLINE_ERROR' } });
      }
    };
    removeOfflineTrackHandler = removeOfflineTrack;
    renderOfflineTrackControls();

    const clearOfflineHomeCopy = async () => {
      if (!window.confirm(t('clearAll'))) return;
      offlineSwBusy = true;
      offlineSwVerifying = false;
      offlineSwRemoving = false;
      setOfflineControlsDisabled(true);
      try {
        const reg = offlineSwReg || await getSwApi()?.getRegistration(location.href);
        if (!isPaeOfflineRegistration(reg) || !reg.active) throw Error('Unavailable');
        reg.active.postMessage({ type: 'CLEAR_PAE_OFFLINE' });
      } catch (_) {
        handleOfflineSwMessage({ data: { type: 'PAE_OFFLINE_ERROR' } });
      }
    };

    saveBtn.onclick = startOfflineHomeSave;
    clearBtn.onclick = clearOfflineHomeCopy;
    if (verifyBtn) verifyBtn.onclick = verifyOfflineHomeCopy;
    if (shortcutBtn) {
      shortcutBtn.onclick = () => {
        revealAncestorDetails($('pae-offline-home-panel'));
        if (typeof $('pae-offline-home-panel').scrollIntoView === 'function') {
          $('pae-offline-home-panel').scrollIntoView({ behavior: 'auto', block: 'nearest' });
        }
        if (!offlineSwReady && !offlineSwBusy) {
          startOfflineHomeSave();
        } else if (verifyBtn && !verifyBtn.hidden) {
          verifyBtn.focus();
        } else {
          saveBtn.focus();
        }
      };
    }
  }

  // ==================== PAE v4 FLAGSHIP UPGRADES (#1–#6) ====================
  function waitlistShareUrlFor(code) {
    const safe = normalizeLangCode(code) || 'en';
    return publicStudyLink('?lang=' + safe);
  }

  function renderWaitlistWelcomeCard() {
    if (!waitlistWelcome || !$('waitlist-welcome-card')) return;
    const entry = waitlistWelcome.languages?.[wlWelcomeLang] || waitlistWelcome.languages?.en;
    if (!entry) return;
    const shareUrl = waitlistShareUrlFor(entry.code);
    const dir = entry.dir === 'rtl' ? 'rtl' : 'ltr';
    if ($('waitlist-welcome-lang-badge')) $('waitlist-welcome-lang-badge').textContent = entry.nativeName;
    if ($('waitlist-welcome-preview')) {
      $('waitlist-welcome-preview').setAttribute('lang', entry.code);
      $('waitlist-welcome-preview').setAttribute('dir', dir);
    }
    if ($('waitlist-welcome-title')) $('waitlist-welcome-title').textContent = entry.title;
    if ($('waitlist-welcome-subtitle')) $('waitlist-welcome-subtitle').textContent = entry.subtitle;
    if ($('waitlist-welcome-steps')) {
      $('waitlist-welcome-steps').replaceChildren();
      for (const step of (entry.steps || [])) {
        $('waitlist-welcome-steps').append(el('li', step));
      }
    }
    if ($('waitlist-welcome-intake-note')) {
      $('waitlist-welcome-intake-note').textContent = entry.intakeReturnNote;
    }
    if ($('waitlist-welcome-qr')) {
      $('waitlist-welcome-qr').replaceChildren(renderQrSvg(shareUrl, 'Waitlist welcome QR code for ' + entry.label));
    }
    if ($('waitlist-welcome-url')) $('waitlist-welcome-url').textContent = shareUrl;
    if ($('waitlist-welcome-sms-preview') && v4Addons && typeof v4Addons.buildSmsShareText === 'function') {
      $('waitlist-welcome-sms-preview').textContent = v4Addons.buildSmsShareText(entry.code, waitlistWelcome, shareUrl);
    }
  }

  function initWaitlistWelcomeCard() {
    if (!waitlistWelcome || !v4Addons || !$('waitlist-welcome-card')) return;
    const sel = $('waitlist-welcome-lang');
    if (sel) {
      sel.replaceChildren();
      for (const code of (waitlistWelcome.order || [])) {
        const langObj = waitlistWelcome.languages?.[code];
        if (!langObj) continue;
        sel.append(new Option(langObj.nativeName + ' (' + langObj.label + ')', code));
      }
      sel.value = wlWelcomeLang;
      sel.onchange = () => {
        wlWelcomeLangManual = true;
        wlWelcomeLang = sel.value;
        renderWaitlistWelcomeCard();
      };
    }
    if ($('waitlist-welcome-print')) {
      $('waitlist-welcome-print').onclick = () => {
        const shareUrl = waitlistShareUrlFor(wlWelcomeLang);
        const qrMarkup = renderQrSvgMarkup(shareUrl);
        const html = v4Addons.buildWaitlistWelcomeHtml(wlWelcomeLang, waitlistWelcome, qrMarkup, shareUrl);
        const link = el('a');
        try {
          link.href = URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' }));
          link.download = 'PAE-Waitlist-Welcome-' + wlWelcomeLang + '-' + todayIso() + '.html';
          document.body.append(link);
          link.click();
          notify('Downloaded 1-page Waitlist Welcome Packet (' + wlWelcomeLang.toUpperCase() + ').');
        } catch (_) {
          notify('This browser could not download the Waitlist Welcome Packet.');
        } finally {
          link.remove();
          if (link.href) setTimeout(() => URL.revokeObjectURL(link.href), 5000);
        }
      };
    }
    if ($('waitlist-welcome-copy-sms')) {
      $('waitlist-welcome-copy-sms').onclick = async () => {
        const shareUrl = waitlistShareUrlFor(wlWelcomeLang);
        const smsText = v4Addons.buildSmsShareText(wlWelcomeLang, waitlistWelcome, shareUrl);
        if ($('waitlist-welcome-sms-preview')) $('waitlist-welcome-sms-preview').textContent = smsText;
        try {
          if (navigator.clipboard?.writeText) {
            await navigator.clipboard.writeText(smsText);
            notify('Copied WhatsApp / SMS waitlist link (' + wlWelcomeLang.toUpperCase() + ') to clipboard.');
            return;
          }
        } catch (_) {}
        notify('WhatsApp / SMS message ready below for ' + wlWelcomeLang.toUpperCase() + '.');
      };
    }
    renderWaitlistWelcomeCard();
  }

  function initMobileAudioBar() {
    if (!v4Addons || typeof v4Addons.createMobileAudioBar !== 'function' || !$('pae-mobile-audio-bar')) return;
    mobileAudioBar = v4Addons.createMobileAudioBar($('pae-mobile-audio-bar'), {
      onPlay: () => {
        if (companionAudioContext) {
          if (companionAudioContext.state === 'suspended') {
            try { companionAudioContext.resume?.()?.catch?.(() => {}); } catch (_) {}
          }
          return;
        }
        if (companionAudio && companionAudio.paused) {
          try { companionAudio.play(); } catch (_) {}
          return;
        }
        if (typeof lastMobileAudioReplay === 'function') lastMobileAudioReplay();
      },
      onPause: () => {
        if (companionAudioContext) {
          if (companionAudioContext.state === 'running') {
            try { companionAudioContext.suspend?.()?.catch?.(() => {}); } catch (_) {}
          }
        } else if (companionAudio) {
          try { companionAudio.pause(); } catch (_) {}
        }
        if (utterance) {
          try { window.speechSynthesis?.pause?.(); } catch (_) {}
        }
      },
      onStop: () => {
        stopPlayback();
      },
    });
  }

  function mountRoleplayVoiceSim() {
    if (!v4Addons || typeof v4Addons.createVoiceSimulator !== 'function' || !$('rp-voice-sim-mount') || !activeRp) return;
    if (rpVoiceSim && typeof rpVoiceSim.destroy === 'function') rpVoiceSim.destroy();
    const safeRpId = String(activeRp.id || '').replace(/[^a-z0-9_-]/gi, '');
    const enrichedRp = {
      ...activeRp,
      turns: (activeRp.turns || []).map(t => ({
        ...t,
        modelAudioUrl: './pae_bridge_audio/rp-model-' + safeRpId + '-' + String(t.turnId || '').replace(/[^a-z0-9_-]/gi, '') + '.mp3',
      })),
    };
    rpVoiceSim = v4Addons.createVoiceSimulator($('rp-voice-sim-mount'), {
      mode: 'roleplay',
      roleplay: enrichedRp,
      roleplayId: activeRp.id,
      audioBase: './pae_audio/',
      title: 'Turn-by-Turn Voice Simulator · ' + activeRp.title,
      speakFallback: (text, opts) => speak(text, opts && opts.slow ? 0.75 : 1, 'rp-audio-stop', 'rp-audio-note'),
    });
  }

  function mountNmrcVoiceSim() {
    if (!v4Addons || typeof v4Addons.createVoiceSimulator !== 'function' || !$('nmrc-voice-sim-mount') || !nmrc) return;
    if (nmrcVoiceSim && typeof nmrcVoiceSim.destroy === 'function') nmrcVoiceSim.destroy();
    const list = visibleNmrcQuestions().map(q => ({
      ...q,
      modelAudioUrl: './pae_bridge_audio/nmrc-ans-' + String(q.id || '').replace(/[^a-z0-9_-]/gi, '') + '.mp3',
    }));
    nmrcVoiceSim = v4Addons.createVoiceSimulator($('nmrc-voice-sim-mount'), {
      mode: 'nmrc',
      questions: list,
      audioBase: './pae_audio/',
      title: 'NMRC Turn-by-Turn Job Interview Voice Simulator',
      speakFallback: (text, opts) => speak(text, opts && opts.slow ? 0.75 : 1, 'nmrc-audio-stop', 'nmrc-audio-note'),
    });
  }

  function mountN400VoiceSim(list) {
    if (!v4Addons || typeof v4Addons.createVoiceSimulator !== 'function' || !$('n400-voice-sim-mount') || !uscisPrep) return;
    if (n400VoiceSim && typeof n400VoiceSim.destroy === 'function') n400VoiceSim.destroy();
    const items = (Array.isArray(list) ? list : uscisPrep.n400Practice).map(item => {
      const safeId = String(item.id || '').replace(/[^a-z0-9_-]/gi, '');
      return {
        ...item,
        audioUrl: './pae_bridge_audio/uscis-' + safeId + '.mp3',
        modelAudioUrl: './pae_bridge_audio/uscis-ans-' + safeId + '.mp3',
      };
    });
    n400VoiceSim = v4Addons.createVoiceSimulator($('n400-voice-sim-mount'), {
      mode: 'n400',
      n400Practice: items,
      title: 'USCIS N-400 Turn-by-Turn Officer Interview Simulator',
      speakFallback: (text, opts) => speak(text, opts && opts.slow ? 0.75 : 1, 'uscis-audio-stop', 'uscis-audio-note'),
    });
  }

  function setCareerV4ExamTab(which) {
    ensureTabMounted('tab-career');
    stopPlayback();
    const active = which === 'cdl' ? 'cdl' : 'cna';
    for (const key of ['cna', 'cdl']) {
      const btn = $('v4-exam-tab-' + key);
      const panel = $(key + '-timed-exam-mount');
      const isOn = key === active;
      if (btn) {
        btn.setAttribute('aria-selected', String(isOn));
      }
      if (panel) panel.hidden = !isOn;
    }
  }

  function initGuidedPathsEngine() {
    if (!guidedPathsMod || typeof guidedPathsMod.mountGuidedPaths !== 'function' || !guidedPaths || !$('pae-guided-paths-mount')) return;
    guidedCtrl = guidedPathsMod.mountGuidedPaths($('pae-guided-paths-mount'), {
      pathsData: guidedPaths,
      paeData: paeBankData,
      lang: uiLang,
      nativeLang: DEFAULT_GLOSS_LANGUAGE,
      savedProgress: initial.guided,
      onStateChange: updateSaveButtonLabels,
      playAudio: (url, fallbackText, lang) => playGuidedAudioUrl(url, fallbackText, lang),
      onJumpToTab: (tabId, context) => {
        if ($('dashboard').hidden) view('dashboard');
        if (STUDIO_TABS.includes(tabId)) {
          setStudioTab(tabId, { scrollTop: !context?.targetSection });
        }
        const secId = context && context.targetSection ? String(context.targetSection) : '';
        const targetEl = secId ? $(secId) : null;
        if (targetEl) {
          revealAncestorDetails(targetEl);
          if (typeof targetEl.scrollIntoView === 'function') {
            targetEl.scrollIntoView({ behavior: 'auto', block: 'start' });
          }
          const focusEl = targetEl.matches('h1, h2, h3, [tabindex]')
            ? targetEl
            : (targetEl.querySelector('h2[tabindex], h2, h1') || targetEl);
          if (focusEl && typeof focusEl.focus === 'function') focusEl.focus({ preventScroll: true });
        }
      },
      onBrowseAllTabs: () => {
        if ($('dashboard').hidden) view('dashboard');
        const tabsBar = $('studio-tabs');
        if (tabsBar) {
          focusGoalMode = false;
          applyGoalFocusUi();
          showStudioActivities(false);
          showStudioAreas(true);
          if (typeof tabsBar.scrollIntoView === 'function') {
            tabsBar.scrollIntoView({ behavior: 'auto', block: 'start' });
          }
          const focusTab = $('studio-tab-esol') || tabsBar.querySelector('button[role="tab"]');
          if (focusTab && typeof focusTab.focus === 'function') focusTab.focus({ preventScroll: true });
        }
        notify('All 8 Learning Lab studio tabs are ready above.');
      },
      onCompleteLesson: () => {
        renderTvmTable();
        updateSaveButtonLabels();
      },
      onPrintSlip: htmlString => {
        const link = el('a');
        const filename = 'AlloFlow-Guided-Practice-' + uiLang + '-' + todayIso() + '.html';
        try {
          link.href = URL.createObjectURL(new Blob([String(htmlString || '')], { type: 'text/html;charset=utf-8' }));
          link.download = filename;
          document.body.append(link);
          link.click();
          notify('Downloaded printable 1-page practice summary: ' + filename + ' (zero scripts).');
        } catch (_) {
          notify('This browser could not download the practice summary.');
        } finally {
          link.remove();
          if (link.href) setTimeout(() => URL.revokeObjectURL(link.href), 5000);
        }
      },
    });
  }

  function initBootV4Engines() {
    initGuidedPathsEngine();
    if (!v4Addons) return;
    if (typeof v4Addons.setTranslator === 'function') v4Addons.setTranslator(t, () => uiLang);
    initMobileAudioBar();
    mountRoleplayVoiceSim();
    mountNmrcVoiceSim();
    mountN400VoiceSim();
    if ($('lesson-toolkit-mount') && typeof v4Addons.mountExamToolkit === 'function') {
      lessonToolkit = v4Addons.mountExamToolkit($('lesson-toolkit-mount'), hisetWorkforceTools?.hisetFormulaSheet);
    }
  }

  function mountEsolV4Engines() {
    if (!v4Addons) return;
    const practiceChanged = (_, id) => {
      if (id) notePracticeQuestion(id);
      if (mountedStudioTabs.has('tab-hours')) renderWaitlistSummarySlip();
      else renderTodaysGoalAndMilestones();
      renderPersonalStudyPlan();
      updateSaveButtonLabels();
    };
    if ($('prelit-numeracy-mount') && Array.isArray(prelitPhonics?.survivalNumeracy) && typeof v4Addons.mountSurvivalNumeracy === 'function') {
      numeracyCtrl = v4Addons.mountSurvivalNumeracy(
        $('prelit-numeracy-mount'),
        prelitPhonics.survivalNumeracy,
        {
          picks: exerciseProgress.numbers,
          t,
          getUiLang: () => uiLang,
          playItemAudio: (url, text, opts) => playGuidedAudioUrl(url, text, opts?.lang || 'en', opts?.rate || (opts?.slow ? 0.75 : 1), 'prelit-audio-stop', 'prelit-audio-note', opts?.onEnd),
          stopItemAudio: stopPlayback,
          onChange: practiceChanged,
        },
      );
    }
    if ($('pron-lab-mount') && Array.isArray(esolLab?.minimalPairs) && typeof v4Addons.mountPronunciationLab === 'function') {
      pronLabCtrl = v4Addons.mountPronunciationLab(
        $('pron-lab-mount'),
        esolLab.minimalPairs,
        {
          earMarks: exerciseProgress.ears,
          isTourPreview: () => directorTourActive,
          playItemAudio: (url, text, opts) => playGuidedAudioUrl(url, text, 'en', opts?.rate || (opts?.slow ? 0.75 : 1), 'pron-audio-stop', 'pron-audio-note', opts?.onEnd),
          stopItemAudio: stopPlayback,
          onChange: practiceChanged,
        },
      );
    }
    if ($('sent-gram-lab-mount') && esolLab && typeof v4Addons.mountSentenceAndGrammarStudio === 'function') {
      sentGramCtrl = v4Addons.mountSentenceAndGrammarStudio(
        $('sent-gram-lab-mount'),
        esolLab,
        {
          sentences: exerciseProgress.sentences,
          grammar: exerciseProgress.grammar,
          playItemAudio: (url, text, opts) => playGuidedAudioUrl(url, text, 'en', opts?.rate || (opts?.slow ? 0.75 : 1), 'sg-audio-stop', 'sg-audio-note', opts?.onEnd),
          stopItemAudio: stopPlayback,
          onChange: practiceChanged,
        },
      );
    }
    if ($('read-along-lab-mount') && readAlongStories && typeof v4Addons.mountReadAlongStudio === 'function') {
      readAlongCtrl = v4Addons.mountReadAlongStudio(
        $('read-along-lab-mount'),
        readAlongStories,
        {
          initialDone: storiesDone,
          isTourPreview: () => directorTourActive,
          playItemAudio: (url, text, opts) => playGuidedAudioUrl(url, text, 'en', opts?.rate || (opts?.slow ? 0.75 : 1), 'ra-audio-stop', 'ra-audio-note', opts?.onEnd),
          stopItemAudio: stopPlayback,
          speakWord: word => {
            const slug = String(word || '').trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
            if (slug) return playGuidedAudioUrl('./pae_bridge_audio/story-vocab-' + slug + '.mp3', word, 'en', 0.9, 'ra-audio-stop', 'ra-audio-note');
            return speak(word, 0.9, 'ra-audio-stop', 'ra-audio-note');
          },
          onChange: st => {
            Object.keys(storiesDone).forEach(k => delete storiesDone[k]);
            if (st && st.storiesDone) {
              for (const [k, v] of Object.entries(st.storiesDone)) {
                if (v === true) storiesDone[k] = true;
              }
            }
            if (mountedStudioTabs.has('tab-hours')) renderWaitlistSummarySlip();
            else renderTodaysGoalAndMilestones();
            renderPersonalStudyPlan();
            updateSaveButtonLabels();
          },
        },
      );
    }
    if ($('vocab-flashcard-mount') && vocabFlashcards && typeof v4Addons.mountVocabFlashcardStudio === 'function') {
      vocabFlashcardCtrl = v4Addons.mountVocabFlashcardStudio(
        $('vocab-flashcard-mount'),
        vocabFlashcards,
        {
          initialMastered: vocabMastered,
          playItemAudio: (url, text, opts) => playGuidedAudioUrl(url, text, 'en', opts?.rate || (opts?.slow ? 0.75 : 1), 'vocab-audio-stop', 'vocab-audio-note', opts?.onEnd),
          stopItemAudio: stopPlayback,
          onChange: st => {
            Object.keys(vocabMastered).forEach(k => delete vocabMastered[k]);
            if (st && st.vocabMastered) {
              for (const [k, v] of Object.entries(st.vocabMastered)) {
                if (v === true) vocabMastered[k] = true;
              }
            }
            updateSaveButtonLabels();
          },
        },
      );
    }
    if (typeof v4Addons.createVoiceCompareWidget === 'function') {
      if ($('rp-voice-compare-mount')) {
        rpVoiceCompare = v4Addons.createVoiceCompareWidget($('rp-voice-compare-mount'), {
          label: 'Roleplay Spoken Model',
          playModel: onDone => {
            const turn = activeRp?.turns?.[rpTurnIdx];
            if (!turn) { if (typeof onDone === 'function') onDone(); return; }
            const rpModelUrl = './pae_bridge_audio/rp-model-' + String(activeRp.id || '').replace(/[^a-z0-9_-]/gi, '') + '-' + String(turn.turnId || '').replace(/[^a-z0-9_-]/gi, '') + '.mp3';
            playGuidedAudioUrl(rpModelUrl, turn.idealSpokenModel, 'en', 1, 'rp-audio-stop', 'rp-audio-note', onDone);
          },
        });
      }
      if ($('shadow-voice-compare-mount')) {
        shadowVoiceCompare = v4Addons.createVoiceCompareWidget($('shadow-voice-compare-mount'), {
          label: 'Shadowing Studio Model',
          playModel: onDone => {
            const first = esolRoleplays?.shadowingDrills?.find(d => shadowCatFilter === 'all' || d.category === shadowCatFilter) || esolRoleplays?.shadowingDrills?.[0];
            if (!first) { if (typeof onDone === 'function') onDone(); return; }
            playGuidedAudioUrl('./pae_bridge_audio/shadow-' + String(first.id || '').replace(/[^a-z0-9_-]/gi, '') + '.mp3', first.phrase, 'en', 1, 'rp-audio-stop', 'rp-audio-note', onDone);
          },
        });
      }
      if ($('pb-voice-compare-mount')) {
        pbVoiceCompare = v4Addons.createVoiceCompareWidget($('pb-voice-compare-mount'), {
          label: 'Phrasebook Studio Model',
          playModel: onDone => {
            const first = phrasebook?.phrases?.find(p => pbCatFilter === 'all' || p.category === pbCatFilter) || phrasebook?.phrases?.[0];
            if (!first) { if (typeof onDone === 'function') onDone(); return; }
            playGuidedAudioUrl('./pae_bridge_audio/pb-' + String(first.id || '').replace(/[^a-z0-9_-]/gi, '') + '-en.mp3', first.en, 'en', 1, 'pb-audio-stop', 'pb-audio-note', onDone);
          },
        });
      }
    }
  }

  function mountHisetV4Engines() {
    if (!v4Addons) return;
    if ($('hiset-v4-calc-mount') && typeof v4Addons.mountScientificCalculator === 'function') {
      hisetCalc = v4Addons.mountScientificCalculator($('hiset-v4-calc-mount'), hisetWorkforceTools?.hisetFormulaSheet);
    }
    if ($('hiset-exam-toolkit-mount') && typeof v4Addons.mountExamToolkit === 'function') {
      hisetExamToolkit = v4Addons.mountExamToolkit($('hiset-exam-toolkit-mount'), hisetWorkforceTools?.hisetFormulaSheet);
    }
    if ($('hiset-chart-lab-mount') && hisetLabs && typeof v4Addons.mountHisetChartLab === 'function') {
      hisetChartLabCtrl = v4Addons.mountHisetChartLab(
        $('hiset-chart-lab-mount'),
        hisetLabs,
        {
          playItemAudio: (url, text, opts) => playGuidedAudioUrl(url, text, 'en', opts?.rate || (opts?.slow ? 0.75 : 1), 'hiset-lab-audio-stop', 'hiset-lab-audio-note', opts?.onEnd),
          stopItemAudio: stopPlayback,
        },
      );
    }
    if ($('hiset-model-essays-mount') && Array.isArray(hisetWriting?.modelEssays) && hisetWriting.modelEssays.length && typeof v4Addons.mountHisetModelEssays === 'function') {
      hisetModelEssaysCtrl = v4Addons.mountHisetModelEssays(
        $('hiset-model-essays-mount'),
        hisetWriting.modelEssays,
      );
    }
  }

  function mountCasasV4Engines() {
    if (!v4Addons) return;
    if ($('casas-v4-sim-mount') && casasPractice && typeof v4Addons.mountCasasSimulator === 'function') {
      casasSim = v4Addons.mountCasasSimulator($('casas-v4-sim-mount'), casasPractice, {
        isTourPreview: () => directorTourActive,
        formulaSheet: hisetWorkforceTools?.hisetFormulaSheet,
        speakText: (text, opts) => speak(text, opts && opts.slow ? 0.75 : 1, 'casas-audio-stop', 'casas-audio-note'),
        playItemAudio: (url, text, opts) => playGuidedAudioUrl(url, text, 'en', opts && opts.slow ? 0.75 : 1, 'casas-audio-stop', 'casas-audio-note', opts?.onEnd),
        onSelectPlaylist: playlistId => {
          const resolved = resolvePlaylistFromCode(playlistId);
          if (!resolved) return;
          setPaeViewMode('learner', { silent: true });
          activeAssignedPlaylist = resolved;
          renderAssignedPlaylistBanner();
          const firstUnit = resolved.units[0];
          if (firstUnit && STUDIO_TABS.includes(firstUnit.tabTarget)) {
            setStudioTab(firstUnit.tabTarget, { scrollTop: true });
          }
          notify('Opened recommended cohort playlist: ' + resolved.title + ' (' + resolved.shareCode + ').');
        },
      });
    }
    if ($('casas-listening-mount') && casasListening && typeof v4Addons.mountCasasListeningSteps === 'function') {
      casasListenCtrl = v4Addons.mountCasasListeningSteps(
        $('casas-listening-mount'),
        casasListening,
        {
          playItemAudio: (url, text, opts) => playGuidedAudioUrl(url, text, 'en', opts?.rate || (opts?.slow ? 0.75 : 1), 'casas-listen-audio-stop', 'casas-listen-audio-note', opts?.onEnd),
          stopItemAudio: stopPlayback,
        },
      );
    }
  }

  function mountUscisV4Engines() {
    if (!v4Addons) return;
    if ($('uscis-v4-dictation-mount') && uscisPrep?.writingSentences && typeof v4Addons.mountUscisDictationPad === 'function') {
      uscisDictationPad = v4Addons.mountUscisDictationPad(
        $('uscis-v4-dictation-mount'),
        uscisPrep.writingSentences,
        (item, opts) => speakOrPlayAudio('uscis-write-' + item.id, item.sentence, opts && opts.slow ? 0.75 : 1, 'uscis-audio-stop', 'uscis-audio-note'),
      );
    }
    if ($('uscis-officer-mount') && Array.isArray(civics) && civics.length && typeof v4Addons.mountUscisOfficerMock === 'function') {
      uscisOfficerCtrl = v4Addons.mountUscisOfficerMock(
        $('uscis-officer-mount'),
        civics,
        {
          t, canSpeak: () => Boolean(localVoice()),
          playItemAudio: (url, text, opts) => playGuidedAudioUrl(url, text, 'en', opts?.rate || (opts?.slow ? 0.75 : 1), 'uscis-audio-stop', 'uscis-audio-note', opts?.onEnd),
          stopItemAudio: stopPlayback,
        },
      );
      uscisOfficerCtrl.setMode(civicsVersion, civicsSpecial, civicsPool);
    }
  }

  function mountDigLitV4Engines() {
    if (!v4Addons) return;
    if ($('pps-parent-bridge-mount') && ppsParentBridge && typeof v4Addons.mountPpsParentBridge === 'function') {
      ppsParentBridgeCtrl = v4Addons.mountPpsParentBridge($('pps-parent-bridge-mount'), ppsParentBridge, {
        t,
        playItemAudio: (url, text, opts) => playGuidedAudioUrl(url, text, 'en', opts?.rate || (opts?.slow ? 0.75 : 1), 'pps-audio-stop', 'pps-audio-note', opts?.onEnd),
        stopItemAudio: stopPlayback,
      });
    }
    if ($('pae-maine-forms-mount') && typeof v4Addons.mountMaineFormsLab === 'function') {
      maineFormsCtrl = v4Addons.mountMaineFormsLab($('pae-maine-forms-mount'), {
        t,
        speakText: text => speak(text, 0.9, 'diglit-audio-stop', 'diglit-audio-note'),
      });
    }
  }

  function collectMissedItemsForPacket() {
    const out = [];
    const seen = new Set();
    const pushIfNew = (item, trackTitle) => {
      if (!item || !item.id || seen.has(item.id)) return;
      seen.add(item.id);
      out.push({ ...item, trackTitle });
    };
    for (const trk of bank) {
      for (const item of (trk.items || [])) {
        if (marks[item.id] === false || (spacedReview[item.id] && spacedReview[item.id].box === 1)) {
          pushIfNew(item, trk.title || 'Practice');
        }
      }
    }
    for (const trk of credentials) {
      for (const item of (trk.items || [])) {
        if (credMarks[item.id] === false || (spacedReview[item.id] && spacedReview[item.id].box === 1)) {
          pushIfNew(item, trk.title || 'Career');
        }
      }
    }
    if (casasDocs && Array.isArray(casasDocs.documents)) {
      for (const docItem of casasDocs.documents) {
        for (const q of (docItem.questions || [])) {
          if (casasMarks[q.id] === false) {
            pushIfNew(q, docItem.title || 'CASAS Document');
          }
        }
      }
    }
    return out;
  }

  function mountHoursV4Engines() {
    if (!v4Addons) return;
    if ($('pae-takehome-packet-mount') && typeof v4Addons.mountTakeHomePacketBuilder === 'function') {
      takeHomePacketCtrl = v4Addons.mountTakeHomePacketBuilder(
        $('pae-takehome-packet-mount'),
        { bank, credentials, esol, esolLab, readAlongStories, casasDocs, civics, diglit, ppsParentBridge, prelitPhonics },
        {
          t,
          getMissedItems: collectMissedItemsForPacket,
          onPrint: () => {
            window.print();
          },
        },
      );
    }
  }

  function mountCareerV4Engines() {
    if ($('career-v4-exam-tabs')) {
      for (const btn of $('career-v4-exam-tabs').children) {
        btn.onclick = () => setCareerV4ExamTab(btn.dataset.v4ExamTab);
      }
      setCareerV4ExamTab('cna');
    }
    if (!v4Addons) return;
    if ($('cna-timed-exam-mount') && hisetWorkforceTools?.timedCredentialExams?.maineCna && typeof v4Addons.mountTimedCredentialExam === 'function') {
      cnaTimedExam = v4Addons.mountTimedCredentialExam(
        $('cna-timed-exam-mount'),
        hisetWorkforceTools.timedCredentialExams.maineCna,
        {
          isTourPreview: () => directorTourActive,
          audioPrefix: 'cna-exam-',
          formulaSheet: hisetWorkforceTools?.hisetFormulaSheet,
          playItemAudio: (url, text, opts) => playGuidedAudioUrl(url, text, 'en', 1, 'cred-exam-audio-stop', 'cred-exam-audio-note', opts?.onEnd),
          stopItemAudio: stopPlayback,
          onComplete: sum => notify('Maine CNA Timed Practice Exam: ' + sum.correct + '/' + sum.total + ' (' + sum.pct + '%).'),
        },
      );
    }
    if ($('cdl-timed-exam-mount') && hisetWorkforceTools?.timedCredentialExams?.maineCdl && typeof v4Addons.mountTimedCredentialExam === 'function') {
      cdlTimedExam = v4Addons.mountTimedCredentialExam(
        $('cdl-timed-exam-mount'),
        hisetWorkforceTools.timedCredentialExams.maineCdl,
        {
          isTourPreview: () => directorTourActive,
          audioPrefix: 'cdl-exam-',
          formulaSheet: hisetWorkforceTools?.hisetFormulaSheet,
          playItemAudio: (url, text, opts) => playGuidedAudioUrl(url, text, 'en', 1, 'cred-exam-audio-stop', 'cred-exam-audio-note', opts?.onEnd),
          stopItemAudio: stopPlayback,
          onComplete: sum => notify('Maine CDL-B Timed Practice Exam: ' + sum.correct + '/' + sum.total + ' (' + sum.pct + '%).'),
        },
      );
    }
    if ($('career-resume-mount') && careerResumeTemplates && typeof v4Addons.mountCareerResumeWorkshop === 'function') {
      careerResumeCtrl = v4Addons.mountCareerResumeWorkshop(
        $('career-resume-mount'),
        careerResumeTemplates,
        {
          onPrint: (draft, mode) => {
            lastResumePrint = { draft, mode };
            printMode = 'resume';
            printCareerResumeDraft(draft, mode);
            window.print();
          },
          onDownloadTxt: (txt, mode) => {
            const link = el('a');
            try {
              const name = mode === 'cover' ? ('AlloFlow-Maine-Cover-Letter-' + todayIso() + '.txt') : ('AlloFlow-Maine-Resume-' + todayIso() + '.txt');
              link.href = URL.createObjectURL(new Blob([String(txt || '') + '\n'], { type: 'text/plain;charset=utf-8' }));
              link.download = name;
              document.body.append(link);
              link.click();
              notify('Downloaded plain-text ATS draft: ' + name + ' (nothing saved in browser storage).');
            } catch (_) {
              notify('Could not download the draft text file.');
            } finally {
              link.remove();
              if (link.href) setTimeout(() => URL.revokeObjectURL(link.href), 5000);
            }
          },
        },
      );
    }
    if ($('maine-budget-mount') && typeof v4Addons.mountMaineBudgetLab === 'function') {
      maineBudgetCtrl = v4Addons.mountMaineBudgetLab($('maine-budget-mount'), { t });
    }
  }

  const TAB_MOUNTERS = {
    'tab-dashboard': () => {},
    'tab-esol': () => {
      initPrelitPhonics();
      mountEsolV4Engines();
      initTapSpeakCards();
      initRoleplaysAndShadowing();
      renderL1PhonologyAndCognates();
    },
    'tab-hiset': () => {
      initHisetExam();
      mountHisetV4Engines();
    },
    'tab-casas': () => {
      mountCasasV4Engines();
    },
    'tab-uscis': () => {
      if ($('civics-search')) {
        $('civics-search').oninput = () => {
          civicsSearchQuery = $('civics-search').value;
          renderCivicsDeck();
        };
      }
      if ($('civics-search-clear')) {
        $('civics-search-clear').onclick = () => {
          civicsSearchQuery = '';
          if ($('civics-search')) $('civics-search').value = '';
          renderCivicsDeck();
          $('civics-search')?.focus?.();
        };
      }
      renderCivicsDeckFilters();
      renderCivicsDeck();
      renderReadingCard();
      renderWritingCard();
      renderN400Filters();
      renderN400List();
      mountUscisV4Engines();
    },
    'tab-diglit': () => {
      initDigLitSandboxes();
      initDigLitTypingSandbox();
      mountDigLitV4Engines();
    },
    'tab-career': () => {
      initJobTasks();
      initRoadSigns();
      initClinicalMath();
      mountCareerV4Engines();
    },
    'tab-hours': () => {
      initTvmLab();
      initPlaylistDrawer();
      initWaitlistWelcomeCard();
      initCoachRollup();
      renderWaitlistSummarySlip();
      mountHoursV4Engines();
    },
  };

  function cleanupV4Engines(opts = {}) {
    const doReset = Boolean(opts && opts.reset);
    for (const sim of [rpVoiceSim, nmrcVoiceSim, n400VoiceSim]) {
      if (!sim) continue;
      try {
        if (doReset && typeof sim.reset === 'function') sim.reset();
        else if (typeof sim.cleanup === 'function') sim.cleanup();
      } catch (_) {}
    }
    if (uscisDictationPad && doReset && typeof uscisDictationPad.reset === 'function') {
      try { uscisDictationPad.reset(); } catch (_) {}
    }
    if (hisetCalc && doReset && typeof hisetCalc.clear === 'function') {
      try { hisetCalc.clear(); } catch (_) {}
    }
    for (const tk of [lessonToolkit, hisetExamToolkit]) {
      if (tk && doReset && typeof tk.reset === 'function') {
        try { tk.reset(); } catch (_) {}
      }
    }
    for (const vc of [rpVoiceCompare, shadowVoiceCompare, pbVoiceCompare]) {
      if (!vc) continue;
      try {
        if (doReset && typeof vc.reset === 'function') vc.reset();
        else if (typeof vc.erase === 'function') vc.erase();
      } catch (_) {}
    }
    for (const runner of [casasSim, cnaTimedExam, cdlTimedExam, numeracyCtrl, pronLabCtrl, sentGramCtrl, readAlongCtrl, vocabFlashcardCtrl, careerResumeCtrl, uscisOfficerCtrl, casasListenCtrl, hisetChartLabCtrl, hisetModelEssaysCtrl, maineBudgetCtrl, ppsParentBridgeCtrl, takeHomePacketCtrl, maineFormsCtrl, nmrcMockCtrl]) {
      if (!runner) continue;
      try {
        if (doReset && typeof runner.reset === 'function') runner.reset();
        else if (typeof runner.cleanup === 'function') runner.cleanup();
      } catch (_) {}
    }
    if (guidedCtrl && doReset && typeof guidedCtrl.reset === 'function') {
      try { guidedCtrl.reset(opts.nextStudent ? 'en' : uiLang); } catch (_) {}
    }
    if (doReset && $('studio-tabs')) {
      showStudioAreas(false);
    }
    hideMobileAudioBar();
  }

  let applyQuietComfort = null;
  // Keep reading comfort controls in memory (zero browser storage) and honor host UDL events.
  function initReadingComfort() {
    const doc = document.documentElement;
    const quiet = $('pae-sr-quiet');
    const contrast = $('pae-contrast');
    if (!quiet || !contrast) return;
    const readerQuiet = () => doc.dataset.udlSrQuiet === '1' || doc.dataset.alloSrQuiet === '1';
    const host = window.AlloPacketUdl;
    if (!host) window.AlloPacketUdl = { isScreenReaderQuiet: readerQuiet };
    function setQuiet(value) {
      if (value) doc.dataset.udlSrQuiet = '1';
      else delete doc.dataset.udlSrQuiet;
      quiet.setAttribute('aria-pressed', String(readerQuiet()));
      if (readerQuiet()) {
        $('auto').checked = false;
        stopPlayback();
        for (const sim of [rpVoiceSim, nmrcVoiceSim, n400VoiceSim]) sim?.stopPlayback?.();
        window.speechSynthesis?.cancel?.();
      }
      refreshVoice();
      window.AlloPacketGuidedReader?.syncSrQuiet?.();
      syncGuidedReaderButtonLocale();
      syncGuidedReturnLinks();
    }
    applyQuietComfort = setQuiet;
    const fromHost = event => {
      const value = event.detail?.srQuiet ?? event.detail?.prefs?.srQuiet ?? host?.isScreenReaderQuiet?.();
      if (typeof value === 'boolean') setQuiet(value);
    };
    window.addEventListener('alloflow:udl-change', fromHost);
    window.addEventListener('alloflow-udl-change', fromHost);
    quiet.onclick = () => setQuiet(!readerQuiet());
    contrast.onclick = () => {
      setColorTheme(activeColorTheme === 'contrast' ? 'light' : 'contrast', { silent: true });
    };
    for (const key of ['light', 'warm', 'night', 'contrast']) {
      const btn = $('pae-theme-' + key);
      if (btn) btn.onclick = () => setColorTheme(key);
    }
    if ($('pae-ruler-toggle')) $('pae-ruler-toggle').onclick = () => setReadingRuler(!readingRulerOn);
    if ($('pae-dyslexia-toggle')) $('pae-dyslexia-toggle').onclick = () => setDyslexiaSpacing(!dyslexiaSpacingOn);
    if ($('pae-large-text-toggle')) $('pae-large-text-toggle').onclick = () => setLargeText(!largeTextOn);
    const updateRulerFromY = clientY => {
      if (!readingRulerOn || !$('pae-reading-ruler')) return;
      const vh = window.innerHeight || 800;
      const band = Math.max(0, Math.min(19, Math.floor((clientY / vh) * 20)));
      $('pae-reading-ruler').dataset.rulerBand = String(band);
    };
    document.addEventListener('pointermove', ev => updateRulerFromY(ev.clientY), { passive: true });
    document.addEventListener('focusin', ev => {
      if (!readingRulerOn || !ev.target || typeof ev.target.getBoundingClientRect !== 'function') return;
      const r = ev.target.getBoundingClientRect();
      if (r && r.height > 0) updateRulerFromY(r.top + r.height / 2);
    });
    setQuiet(readerQuiet() || initial.srQuiet === true || host?.isScreenReaderQuiet?.());
    syncGuidedReaderButtonLocale();
    if (typeof MutationObserver === 'function' && $('udl-comfort-bar')) {
      const grObserver = new MutationObserver(() => syncGuidedReaderButtonLocale());
      grObserver.observe($('udl-comfort-bar'), {
        childList: true,
        subtree: true,
        characterData: true,
        attributes: true,
        attributeFilter: ['aria-pressed'],
      });
    }
    document.addEventListener('DOMContentLoaded', syncGuidedReaderButtonLocale, { once: true });
    Promise.resolve().then(syncGuidedReaderButtonLocale);
  }

  function applyBridgeHandoffParams() {
    const searchParams = new URLSearchParams(String(window.location?.search || ''));
    const rawHash = String(window.location?.hash || '').replace(/^#/, '');
    const hashParams = new URLSearchParams(rawHash);
    const readParam = key => {
      const fromSearch = searchParams.get(key);
      if (fromSearch !== null && fromSearch !== '') return String(fromSearch).trim().toLowerCase();
      const fromHash = hashParams.get(key);
      return (fromHash !== null && fromHash !== '') ? String(fromHash).trim().toLowerCase() : '';
    };
    const themeParam = readParam('theme');
    if (themeParam === 'light' || themeParam === 'warm' || themeParam === 'night' || themeParam === 'contrast') {
      setColorTheme(themeParam, { silent: true });
    }
    const largeParam = readParam('large');
    if (largeParam === '1' || largeParam === 'true') {
      setLargeText(true, { silent: true });
    }
    const quietParam = readParam('quiet');
    if ((quietParam === '1' || quietParam === 'true') && typeof applyQuietComfort === 'function') {
      applyQuietComfort(true);
    }
    const hasExplicitHashNav = /(?:^|[&?;])(?:tab|sub|lesson|tour|playlist|path)=|^coach(?:[&?;]|$)|(?:[&?;])coach(?:[&?;]|$)/i.test(rawHash)
      || studioAnchor(rawHash) || searchParams.get('tour') === '1';
    if (!hasExplicitHashNav) {
      const goalParam = readParam('goal');
      if (goalParam === 'english') {
        selectStudyGoal('english', { silent: true });
        setStudioTab('tab-esol', { scrollTop: false });
      } else if (goalParam === 'school') {
        selectStudyGoal('hiset', { silent: true });
        setStudioTab('tab-hiset', { scrollTop: false });
      } else if (goalParam === 'citizen') {
        selectStudyGoal('citizenship', { silent: true });
        setStudioTab('tab-uscis', { scrollTop: false });
      } else if (goalParam === 'drive') {
        selectStudyGoal('jobs', { silent: true });
        setStudioTab('tab-career', { scrollTop: false });
        setCareerV4ExamTab('cdl');
      } else if (goalParam === 'health') {
        selectStudyGoal('jobs', { silent: true });
        setStudioTab('tab-career', { scrollTop: false });
        setCareerV4ExamTab('cna');
      } else if (goalParam === 'job') {
        selectStudyGoal('jobs', { silent: true });
        setStudioTab('tab-career', { scrollTop: false });
      }
      // Only navigate to known learning cards. Station fragments take
      // precedence and query values are never treated as DOM selectors.
      const activity = readParam('activity');
      if (['read-along-stories', 'diglit-typing', 'uscis-civics', 'career-road-signs',
           'maine-forms-lab', 'career-nmrc-interview'].includes(activity)) {
        const target = QUICK_FIND_INDEX.find(item => item.id === activity)?.jump();
        if (target) {
          const back = el('a');
          back.id = 'pae-activity-return';
          back.className = 'coach-jump-pill';
          target.prepend(back);
          target.scrollIntoView?.({ block: 'start', behavior: 'auto' });
        }
      }
    }
    syncGuidedReturnLinks();
  }

  // ==================== PHASE 17 #1: INSTANT QUICK-FIND ACTIVITY SEARCH ====================
  function jumpToQuickFindSection(tabId, focusId, opts = {}) {
    home();
    setStudioTab(tabId, { scrollTop: false });
    if (opts.detailsId && $(opts.detailsId)) $(opts.detailsId).open = true;
    if (typeof opts.afterTab === 'function') opts.afterTab();
    const scrollTarget = $(opts.scrollId || focusId);
    revealAncestorDetails(scrollTarget);
    scrollTarget?.scrollIntoView?.({ behavior: 'auto', block: 'start' });
    const focusTarget = $(focusId);
    if (focusTarget) {
      focusAccessibleTarget(focusTarget);
      announcePolite(focusTarget.textContent || '');
    }
    return scrollTarget;
  }

  const QUICK_FIND_INDEX = [
    {
      id: 'job-tasks',
      title: 'Try a job task · Career & Technical Lab Shelf',
      badge: 'Career & Jobs',
      desc: 'Choose from seven short tasks, check your answer and try a related activity.',
      keywords: 'auto repair tires welding measure roadready road signs papertrail form typing keyboard career compass kitchen food safety labels workplace trades',
      jump: () => jumpToQuickFindSection('tab-career', 'job-tasks-title', { detailsId: 'job-tasks', scrollId: 'job-tasks' }),
    },
    {
      id: 'career-resume',
      title: 'Maine Career Resume & Cover Letter Workshop',
      badge: 'Career & Jobs',
      desc: 'Build a 1-page ATS resume & Maine cover letter in memory only.',
      keywords: 'resume cover letter cv job application ats print career work portfolio currículo رزومه 简历 سيرة',
      jump: () => jumpToQuickFindSection('tab-career', 'career-resume-title', { scrollId: 'career-resume-lab' }),
    },
    {
      id: 'maine-budget',
      title: 'Maine Paycheck, Overtime & Monthly Budget Simulator',
      badge: 'Career & Jobs',
      desc: 'Estimate gross/net paystub, 1.5x overtime, and Portland rent & groceries.',
      keywords: 'paystub paycheck budget overtime wage hourly gross net rent groceries money finance tax salario mushahar 工资 راتب',
      jump: () => jumpToQuickFindSection('tab-career', 'maine-budget-title', { scrollId: 'maine-budget-lab' }),
    },
    {
      id: 'visual-math-manipulatives',
      title: 'Visual Math Manipulatives & HiSET Math Quick Lesson',
      badge: 'HiSET Prep',
      desc: 'Interactive Algebra Balance Scale, Fraction & % Bars, Double Number Line & Slope.',
      keywords: 'balance scale fraction percent double number line coordinate plane slope algebra math manipulative visual graph equation balanza ترازو 天平 cân',
      jump: query => {
        openQuickLesson('hiset-math', false);
        const q = String(query || '').toLowerCase();
        const toolKey = /fraction|percent|\bbar/.test(q) ? 'bars'
          : /slope|coordinate|intercept/.test(q) ? 'slope'
          : /double|ratio|rate/.test(q) ? 'doubleline'
          : 'balance';
        const tabBtn = $('ql-visual-math-mount')?.querySelector('[data-vmath-tab="' + toolKey + '"]');
        if (tabBtn) tabBtn.click();
        $('ql-visual-math-mount')?.scrollIntoView?.({ behavior: 'auto', block: 'start' });
      },
    },
    {
      id: 'casas-listening',
      title: 'CASAS Listening STEPS Audio-First Studio',
      badge: 'CASAS Docs',
      desc: '24 audio-first Maine workplace, clinic & transit listening drills.',
      keywords: 'listening casas steps audio voicemail announcement clinic metro bus schedule workplace escucha écoute شنیداری 听力',
      jump: () => jumpToQuickFindSection('tab-casas', 'casas-listening-title', { scrollId: 'casas-listening-lab' }),
    },
    {
      id: 'casas-docs',
      title: 'Authentic Everyday Portland Documents (CASAS)',
      badge: 'CASAS Docs',
      desc: '12 real-world Maine documents: METRO bus schedule, paystub, clinic & lease.',
      keywords: 'casas documents bus metro schedule paystub lease notice utility bill clinic portland everyday reading',
      jump: () => jumpToQuickFindSection('tab-casas', 'casas-docs-title', { scrollId: 'casas-docs-lab' }),
    },
    {
      id: 'casas-sim',
      title: 'CASAS STEPS & GOALS Practice Simulator',
      badge: 'CASAS Docs',
      desc: 'Timed EFL-leveled CASAS reading & math practice items.',
      keywords: 'casas steps goals simulator practice reading math efl test',
      jump: () => jumpToQuickFindSection('tab-casas', 'casas-v4-sim-heading', { scrollId: 'casas-v4-sim-lab' }),
    },
    {
      id: 'uscis-n400',
      title: 'USCIS N-400 Application Vocabulary',
      badge: 'USCIS Civics',
      desc: 'Plain-language definitions & audio for N-400 interview words.',
      keywords: 'n-400 n400 naturalization application vocabulary form interview definitions citizenship',
      jump: () => jumpToQuickFindSection('tab-uscis', 'uscis-tab-n400', {
        scrollId: 'uscis-suite',
        afterTab: () => setUscisTab('n400'),
      }),
    },
    {
      id: 'uscis-civics',
      title: 'USCIS Civics Flashcards · 2008 and 2025',
      badge: 'USCIS Civics',
      desc: 'Recorded general practice and two study versions, each with its own 20-card 65/20 list.',
      keywords: 'civics citizenship 100 128 questions history government constitution 65/20 oral uscis',
      jump: () => jumpToQuickFindSection('tab-uscis', 'uscis-suite-title', {
        scrollId: 'uscis-suite',
        afterTab: () => setUscisTab('civics'),
      }),
    },
    {
      id: 'uscis-officer-mock',
      title: 'USCIS Oral Officer Practice · 2008 and 2025',
      badge: 'USCIS Civics',
      desc: 'Self-rated practice with different stopping points for 2008, 2025 and 65/20.',
      keywords: 'officer mock oral interview 6/10 12/20 civics simulation citizenship test',
      jump: () => jumpToQuickFindSection('tab-uscis', 'uscis-officer-title', { scrollId: 'uscis-mock-officer' }),
    },
    {
      id: 'uscis-officeholders',
      title: 'Maine & Federal Current Officeholders Prep Card',
      badge: 'USCIS Civics',
      desc: 'Study sheet for Maine Governor, U.S. Senators, Representatives & Capitol.',
      keywords: 'officeholders governor senator representative president vice president maine augusta portland civics',
      jump: () => jumpToQuickFindSection('tab-uscis', 'uscis-officeholders-title', { scrollId: 'uscis-maine-officeholders' }),
    },
    {
      id: 'uscis-reading-writing',
      title: 'USCIS Reading & Writing Dictation Test',
      badge: 'USCIS Civics',
      desc: 'Practice official-style citizenship reading aloud & writing dictation.',
      keywords: 'uscis reading dictation writing test sentences citizenship naturalization',
      jump: () => jumpToQuickFindSection('tab-uscis', 'uscis-tab-reading', {
        scrollId: 'uscis-suite',
        afterTab: () => setUscisTab('reading'),
      }),
    },
    {
      id: 'pronunciation-lab',
      title: 'Pronunciation & Voice Lab (20 Minimal Pairs)',
      badge: 'ESOL Practice',
      desc: '20 sound-contrast pairs, L1 tips in 15 languages & private voice comparison.',
      keywords: 'pronunciation minimal pairs speaking voice record compare sounds l1 phonology accent esol',
      jump: () => jumpToQuickFindSection('tab-esol', 'pron-lab-title', { scrollId: 'pronunciation-lab' }),
    },
    {
      id: 'sentence-grammar',
      title: 'Sentence Builder & Workplace Grammar',
      badge: 'ESOL Practice',
      desc: '20 word-order tile drills and 25 workplace grammar cloze items.',
      keywords: 'sentence builder grammar cloze tiles verbs tense workplace english writing esol',
      jump: () => jumpToQuickFindSection('tab-esol', 'sent-gram-lab-title', { scrollId: 'esol-sentence-grammar-lab' }),
    },
    {
      id: 'read-along-stories',
      title: 'Leveled Read-Along Portland Stories (EFL 1–4)',
      badge: 'ESOL Practice',
      desc: '12 Maine everyday stories with narration, Follow Mode & tap-to-define words.',
      keywords: 'stories read-along read along reading portland bus metro clinic library follow mode audio cognates histoires historias قصص 故事',
      jump: () => jumpToQuickFindSection('tab-esol', 'read-along-title', { scrollId: 'read-along-lab' }),
    },
    {
      id: 'vocab-flashcards',
      title: '60-Term Track Vocabulary Flashcards',
      badge: 'ESOL Practice',
      desc: 'Flip & mark mastered across ESOL, HiSET, USCIS, CNA & CDL tracks.',
      keywords: 'flashcards vocab vocabulary terms definitions study cards esol hiset civics cna cdl',
      jump: () => jumpToQuickFindSection('tab-esol', 'vocab-flashcards-title', { scrollId: 'vocab-flashcard-lab' }),
    },
    {
      id: 'survival-numeracy',
      title: 'LESLLA Survival Numeracy (Money, Clock, Dosage)',
      badge: 'ESOL Practice',
      desc: '25 visual SVG drills for U.S. money, analog clocks, medicine dosage & calendars.',
      keywords: 'numeracy money coins bills change clock time thermometer dosage pill bottle calendar temperature leslla math',
      jump: () => jumpToQuickFindSection('tab-esol', 'prelit-numeracy-heading', {
        scrollId: 'prelit-panel-numeracy',
        afterTab: () => setPrelitTab('numeracy'),
      }),
    },
    {
      id: 'prelit-phonics',
      title: 'Pre-Literate Alphabet, Sight Words & Survival Signs',
      badge: 'ESOL Practice',
      desc: '26 letter sounds, 30 sight words, 18 everyday signs & 12 spoken drills.',
      keywords: 'alphabet phonics letters sight words survival signs pre-literate efl 1 beginner esol',
      jump: () => jumpToQuickFindSection('tab-esol', 'prelit-title', {
        scrollId: 'prelit-lab',
        afterTab: () => setPrelitTab('alpha'),
      }),
    },
    {
      id: 'esol-phrasebook',
      title: '16-Language Portland Survival Phrasebook & Role-Play',
      badge: 'ESOL Practice',
      desc: 'Spoken phrases in 16 languages plus clinic, work & landlord role-plays.',
      keywords: 'phrasebook roleplay role-play shadowing 16 languages clinic pharmacy landlord school bus translate',
      jump: () => jumpToQuickFindSection('tab-esol', 'phrasebook-title', {
        scrollId: 'phrasebook-lab',
        detailsId: 'more-tools-esol',
      }),
    },
    {
      id: 'hiset-calc',
      title: 'HiSET Scientific Calculator & Formula Reference Sheet',
      badge: 'HiSET Prep',
      desc: 'Interactive scientific calculator & official-style geometry/algebra formulas.',
      keywords: 'calculator formula sheet scientific math geometry area volume quadratic pythagorean hiset',
      jump: () => jumpToQuickFindSection('tab-hiset', 'hiset-v4-calc-heading', { scrollId: 'hiset-v4-calc-lab' }),
    },
    {
      id: 'hiset-charts',
      title: 'HiSET Science & Social Studies Chart & Experiment Lab',
      badge: 'HiSET Prep',
      desc: '12 SVG bar/line graphs, tables & controlled experiment drills.',
      keywords: 'chart graph table experiment data science social studies hypothesis bar line hiset',
      jump: () => jumpToQuickFindSection('tab-hiset', 'hiset-chart-lab-title', { scrollId: 'hiset-chart-lab' }),
    },
    {
      id: 'hiset-model-essays',
      title: 'HiSET Annotated Model Essays (Score 2 vs 4 vs 6)',
      badge: 'HiSET Prep',
      desc: 'Compare annotated rubric strengths and gaps on the Maine transit prompt.',
      keywords: 'model essay score 2 4 6 rubric annotated sample writing transit hiset',
      jump: () => jumpToQuickFindSection('tab-hiset', 'hiset-model-essays-title', {
        scrollId: 'hiset-model-essays',
        detailsId: 'more-tools-hiset',
      }),
    },
    {
      id: 'hiset-essay-workshop',
      title: 'HiSET Writing & Essay Workshop',
      badge: 'HiSET Prep',
      desc: 'Timed 45-min draft editor, 5-part outline, transitions & 6-point self-check.',
      keywords: 'essay writing draft outline transition words rubric timer hiset',
      jump: () => jumpToQuickFindSection('tab-hiset', 'hiset-writing-title', {
        scrollId: 'hiset-writing-lab',
        detailsId: 'more-tools-hiset',
      }),
    },
    {
      id: 'hiset-exam',
      title: 'Timed HiSET Simulated Exam',
      badge: 'HiSET Prep',
      desc: 'Timed practice subtests with question palette, flagging & coach report.',
      keywords: 'hiset simulated exam timed test diploma ged reading math science social studies writing',
      jump: () => jumpToQuickFindSection('tab-hiset', 'hiset-exam-heading', { scrollId: 'hiset-exam-lab' }),
    },
    {
      id: 'career-cna-cdl',
      title: 'Maine CNA, Driver/CDL-B & ACCUPLACER Prep',
      badge: 'Career & Jobs',
      desc: 'Practice banks & timed credential exams for CNA, CDL-B & college placement.',
      keywords: 'cna cdl cdl-b driver license accuplacer nursing assistant commercial credential exam maine',
      jump: () => jumpToQuickFindSection('tab-career', 'cred-title', { scrollId: 'cred-lab' }),
    },
    {
      id: 'career-road-signs',
      title: 'Maine Road Signs Visual Studio',
      badge: 'Career & Jobs',
      desc: 'Interactive SVG road signs quiz for Maine permit & CDL-B prep.',
      keywords: 'road signs traffic driving dmv bmv permit stop yield speed limit cdl maine',
      jump: () => jumpToQuickFindSection('tab-career', 'road-signs-title', {
        scrollId: 'road-signs-lab',
        detailsId: 'more-tools-career',
      }),
    },
    {
      id: 'career-clinical-math',
      title: 'CNA Clinical & Paycheck Math Drills',
      badge: 'Career & Jobs',
      desc: 'Hands-on dosage, intake/output & shift wage calculations.',
      keywords: 'clinical math dosage intake output ml cc cna nursing healthcare paycheck',
      jump: () => jumpToQuickFindSection('tab-career', 'clinical-math-title', {
        scrollId: 'clinical-math-lab',
        detailsId: 'more-tools-career',
      }),
    },
    {
      id: 'career-nmrc-interview',
      title: 'NMRC Job Interview Simulator',
      badge: 'Career & Jobs',
      desc: 'Practice Maine employer interview answers using the STAR method.',
      keywords: 'nmrc job interview star method hiring employer questions practice career',
      jump: () => jumpToQuickFindSection('tab-career', 'nmrc-interview-title', {
        scrollId: 'nmrc-interview-lab',
        detailsId: 'more-tools-career',
      }),
    },
    {
      id: 'diglit-typing',
      title: 'Offline Keyboard & Typing Practice Drill',
      badge: 'Digital Skills',
      desc: '6 practical Maine form, phone, email & shift-reply typing drills.',
      keywords: 'typing keyboard practice wpm speed accuracy shift symbols email address digital literacy',
      jump: () => jumpToQuickFindSection('tab-diglit', 'diglit-typing-title', { scrollId: 'diglit-typing-sandbox' }),
    },
    {
      id: 'diglit-email-scam',
      title: 'Email & Phishing Scam Inbox Sandbox',
      badge: 'Digital Skills',
      desc: 'Spot phishing scams, check passwords & organize files safely offline.',
      keywords: 'email scam phishing inbox spam safety password job portal folders files northstar digital',
      jump: () => jumpToQuickFindSection('tab-diglit', 'sandboxes-title', {
        scrollId: 'diglit-sandboxes-lab',
        detailsId: 'more-tools-diglit',
        afterTab: () => setSandboxTab('email'),
      }),
    },
    {
      id: 'pps-parent-bridge',
      title: 'PPS Parent & Family Digital Bridge',
      badge: 'Digital Skills',
      desc: 'Practice Infinite Campus attendance, missing grades, bus/nurse info & teacher messages.',
      keywords: 'parent family infinite campus classroom absence grades missing assignment teacher message school nurse pps portland',
      jump: () => jumpToQuickFindSection('tab-diglit', 'pps-parent-bridge-title', { scrollId: 'pps-parent-bridge' }),
    },
    {
      id: 'maine-forms-lab',
      title: 'Maine Everyday Forms & Community Lab',
      badge: 'Digital Skills',
      desc: 'Practice U.S. MM/DD/YYYY clinic, job & rental forms with a fictional character + Portland 211 & Interpreter Rights.',
      keywords: 'forms clinic intake job application rental repair 211 interpreter portland maine date mm/dd/yyyy phone 207 tenant community',
      jump: () => jumpToQuickFindSection('tab-diglit', 'pae-maine-forms-title', { scrollId: 'pae-maine-forms-lab' }),
    },
    {
      id: 'tap-speak-cards',
      title: 'Point, Tap & Speak Communication Cards',
      badge: 'ESOL Practice',
      desc: 'Show screen or play audio in English + 15 home languages at a school desk, clinic or bus.',
      keywords: 'point tap speak interpreter school desk clinic bus work housing communication cards bilingual translate',
      jump: () => jumpToQuickFindSection('tab-esol', 'tap-speak-title', { scrollId: 'tap-speak-cards' }),
    },
    {
      id: 'hours-slip-qr',
      title: 'Waitlist Study Summary Slip & 1-Scan QR',
      badge: 'Study Hours',
      desc: 'Optional practice summary with scores, minutes and a QR code. Leave out your name.',
      keywords: 'slip qr code intake waitlist summary print json verification study hours log',
      jump: () => jumpToQuickFindSection('tab-hours', 'waitlist-slip-title', { scrollId: 'waitlist-slip-card' }),
    },
    {
      id: 'takehome-packet',
      title: 'Take-Home Practice Packet (Paper & Tutor Key)',
      badge: 'Study Hours',
      desc: 'Print a offline worksheet, 16pt large print & detachable Page 2 tutor answer key.',
      keywords: 'packet worksheet paper print take-home tutor answer key offline large print 16pt missed review zero-tech handout',
      jump: () => jumpToQuickFindSection('tab-hours', 'pae-packet-title', { scrollId: 'pae-takehome-packet' }),
    },
    {
      id: 'hours-certificate',
      title: 'Printable Milestone Certificate',
      badge: 'Study Hours',
      desc: 'Printable achievement certificate with unlocked adult milestones.',
      keywords: 'certificate milestone award print achievement record study hours',
      jump: () => jumpToQuickFindSection('tab-hours', 'milestone-cert-title', { scrollId: 'milestone-cert-card' }),
    },
    {
      id: 'offline-home',
      title: 'Save for Offline Home Use & Track Packs',
      badge: 'Offline',
      desc: 'Check the size for your language. Save a track or the full library for offline use.',
      keywords: 'offline download save home wifi phone cache track pack backup',
      jump: () => jumpToQuickFindSection('tab-dashboard', 'files-title', {
        scrollId: 'pae-offline-home-panel',
        detailsId: 'more-tools-offline',
      }),
    },
    {
      id: 'diagnostic-check',
      title: 'Practice checks and study plan',
      badge: 'Dashboard',
      desc: 'Try 15 questions, see which skills need practice, then try a second set.',
      keywords: 'diagnostic placement pre-test post-test self-check level start',
      jump: () => jumpToQuickFindSection('tab-dashboard', 'diagnostic-title', {
        scrollId: 'diagnostic-lab',
        detailsId: 'more-tools-diagnostic',
      }),
    },
  ];

  // The same localized topic labels power tap targets, advertised searches and their ranking.
  const quickFindTopics = {
    'career-resume': ['findResume', '📄'],
    'visual-math-manipulatives': ['findBalance', '⚖️', 'findMath'],
    'casas-listening': ['findListening', '🎧'],
    'uscis-n400': ['findN400', '📋'],
    'maine-budget': ['findPay', '💵'],
    'read-along-stories': ['findStories', '📖'],
    'career-nmrc-interview': ['findJob', '💼'],
    'diglit-typing': ['findTyping', '⌨️'],
  };
  function normalizeSearch(value) {
    return String(value || '').trim().toLowerCase().normalize('NFKD')
      .replace(/[\u0300-\u036f\u064b-\u065f\u0670\u0640]/g, '')
      .replace(/[\u200c\u200d\s]+/g, ' ').replace(/[‐‑‒–—]/g, '-');
  }
  function openQuickFindHit(entry, query) {
    clearQuickFind({ keepFocus: false });
    lastOverlayTrigger = $('pae-quick-find-input');
    lastOverlayTriggerLocator = () => $('pae-quick-find-input');
    entry.jump(query);
    const topic = quickFindTopics[entry.id];
    notify(topic ? t(topic[0]) : entry.title);
  }
  function renderQuickFindTopics() {
    const box = $('pae-quick-find-topics');
    box.replaceChildren();
    for (const [id, [key, icon]] of Object.entries(quickFindTopics)) {
      const dest = QUICK_FIND_INDEX.find(item => item.id === id);
      const label = t(key);
      const btn = button(label, () => openQuickFindHit(dest, label));
      const glyph = el('span', icon);
      glyph.setAttribute('aria-hidden', 'true');
      btn.dataset.topic = id;
      btn.prepend(glyph);
      box.append(btn);
    }
    $('pae-quick-find-results').setAttribute('aria-label', t('findCount'));
  }
  function scoreQuickFindEntry(entry, normQuery, tokens) {
    const topic = quickFindTopics[entry.id];
    const labels = topic ? [topic[0], topic[2]].filter(Boolean).map(k => normalizeSearch(t(k))) : [];
    if (labels.includes(normQuery)) return 1000;
    const titleLow = normalizeSearch(entry.title);
    const badgeLow = normalizeSearch(entry.badge);
    const descLow = normalizeSearch(entry.desc);
    const kwLow = normalizeSearch(entry.keywords) + ' ' + labels.join(' ');
    const hay = titleLow + ' ' + badgeLow + ' ' + descLow + ' ' + kwLow;
    for (const tok of tokens) {
      if (!hay.includes(tok)) return 0;
    }
    let score = 0;
    if (titleLow.includes(normQuery)) score += 120;
    if (kwLow.includes(normQuery)) score += 90;
    if (titleLow.startsWith(normQuery)) score += 40;
    const titleWords = titleLow.split(/[\s/()&,-]+/);
    const kwWords = kwLow.split(/[\s/()&,-]+/);
    for (const tok of tokens) {
      if (titleWords.some(w => w.startsWith(tok))) score += 30;
      else if (titleLow.includes(tok)) score += 15;
      if (kwWords.some(w => w.startsWith(tok))) score += 20;
      else if (kwLow.includes(tok)) score += 10;
      if (descLow.includes(tok) || badgeLow.includes(tok)) score += 6;
    }
    return score;
  }

  function clearQuickFind(opts = {}) {
    const input = $('pae-quick-find-input');
    const clearBtn = $('pae-quick-find-clear');
    const resultsBox = $('pae-quick-find-results');
    const list = $('pae-quick-find-list');
    const status = $('pae-quick-find-status');
    if (input) input.value = '';
    if (clearBtn) clearBtn.hidden = true;
    if (resultsBox) resultsBox.hidden = true;
    if (list) list.replaceChildren();
    if (status) status.textContent = '';
    if (opts.keepFocus && input) input.focus();
  }

  function renderQuickFindResults(rawQuery) {
    const clearBtn = $('pae-quick-find-clear');
    const resultsBox = $('pae-quick-find-results');
    const list = $('pae-quick-find-list');
    const status = $('pae-quick-find-status');
    if (!resultsBox || !list) return [];
    const norm = normalizeSearch(rawQuery);
    if (!norm) {
      if (clearBtn) clearBtn.hidden = true;
      resultsBox.hidden = true;
      list.replaceChildren();
      if (status) status.textContent = '';
      return [];
    }
    if (clearBtn) clearBtn.hidden = false;
    const tokens = norm.split(' ').filter(Boolean);
    const hits = QUICK_FIND_INDEX
      .map((entry, idx) => ({ entry, idx, score: scoreQuickFindEntry(entry, norm, tokens) }))
      .filter(item => item.score > 0)
      .sort((a, b) => (b.score - a.score) || (a.idx - b.idx))
      .slice(0, 6);

    list.replaceChildren();
    resultsBox.hidden = false;
    if (!hits.length) {
      const emptyLi = el('li');
      emptyLi.append(el('p', t('quickFindEmpty', 'No matching activity found. Try: resume, listening, math, N-400, stories, or offline.'), 'quick-find-empty'));
      list.append(emptyLi);
      const noMatches = t('findCount') + ' · 0';
      if (status) status.textContent = noMatches;
      announcePolite(noMatches + '. ' + t('quickFindEmpty'));
      return [];
    }
    const matchMsg = t('findCount') + ' · ' + hits.length;
    if (status) status.textContent = matchMsg;
    announcePolite(matchMsg);
    for (const { entry } of hits) {
      const li = el('li');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'quick-find-hit';
      btn.dataset.quickFindId = entry.id;
      const top = el('span', null, 'quick-find-hit-top');
      const topic = uiLang !== 'en' && quickFindTopics[entry.id];
      top.append(
        el('span', topic ? t(topic[0]) : entry.title, 'quick-find-hit-title'),
        el('span', entry.badge, 'quick-find-hit-badge')
      );
      const desc = el('span', topic ? entry.title : entry.desc, 'quick-find-hit-desc');
      for (const n of [desc, top.lastElementChild, !topic && top.firstElementChild]) {
        if (n) { n.lang = 'en'; n.dir = 'ltr'; }
      }
      btn.append(top, desc);
      btn.onclick = () => openQuickFindHit(entry, $('pae-quick-find-input')?.value || rawQuery);
      li.append(btn);
      list.append(li);
    }
    return hits;
  }

  function initQuickFindSearch() {
    const input = $('pae-quick-find-input');
    const clearBtn = $('pae-quick-find-clear');
    const list = $('pae-quick-find-list');
    if (!input) return;
    input.oninput = () => renderQuickFindResults(input.value);
    input.addEventListener('keydown', ev => {
      if (ev.key === 'Escape') {
        if (input.value || !$('pae-quick-find-results')?.hidden) {
          ev.preventDefault();
          ev.stopPropagation();
          clearQuickFind({ keepFocus: true });
        }
      } else if (ev.key === 'ArrowDown') {
        const firstHit = list?.querySelector('button.quick-find-hit');
        if (firstHit) {
          ev.preventDefault();
          firstHit.focus();
        }
      } else if (ev.key === 'Enter') {
        const firstHit = list?.querySelector('button.quick-find-hit');
        if (firstHit) {
          ev.preventDefault();
          firstHit.click();
        }
      }
    });
    if (list) {
      list.addEventListener('keydown', ev => {
        const buttons = Array.from(list.querySelectorAll('button.quick-find-hit'));
        const idx = buttons.indexOf(document.activeElement);
        if (ev.key === 'Escape') {
          ev.preventDefault();
          ev.stopPropagation();
          clearQuickFind({ keepFocus: true });
        } else if (ev.key === 'ArrowDown' && idx >= 0 && idx < buttons.length - 1) {
          ev.preventDefault();
          buttons[idx + 1].focus();
        } else if (ev.key === 'ArrowUp') {
          ev.preventDefault();
          if (idx > 0) buttons[idx - 1].focus();
          else input.focus();
        }
      });
    }
    if (clearBtn) {
      clearBtn.onclick = () => clearQuickFind({ keepFocus: true });
    }
  }

  // ==================== PHASE 18 & 19: SPOKEN HOME-LANGUAGE ORIENTATION & POINT-TAP-SPEAK CARDS ====================
  const HOME_GUIDE_KEY_MAP = {
    welcome: 'libGuideWelcome',
    esol: 'libGuideEsol',
    hiset: 'libGuideHiset',
    casas: 'libGuideCasas',
    uscis: 'libGuideUscis',
    diglit: 'libGuideDiglit',
    career: 'libGuideCareer',
    hours: 'libGuideHours',
  };

  function homeGuideAudioUrl(guideKey, langCode) {
    const safeKey = Object.prototype.hasOwnProperty.call(HOME_GUIDE_KEY_MAP, guideKey) ? guideKey : 'welcome';
    const safeLang = normalizeLangCode(langCode || uiLang) || 'en';
    return safeLang === 'en'
      ? ('./pae_bridge_audio/lib-guide-' + safeKey + '.mp3')
      : ('./pae_bridge_audio/' + safeLang + '/lib-guide-' + safeKey + '.mp3');
  }

  function initHomeLanguageGuides() {
    for (const btn of document.querySelectorAll('button.pae-home-guide-btn[data-guide-key]')) {
      const key = btn.dataset.guideKey;
      const i18nKey = HOME_GUIDE_KEY_MAP[key];
      if (!i18nKey) continue;
      const stopId = 'pae-home-guide-stop-' + key;
      const noteId = 'pae-home-guide-note-' + key;
      if ($(stopId)) $(stopId).onclick = stopPlayback;
      btn.onclick = () => {
        const activeLang = normalizeLangCode(uiLang) || 'en';
        const url = homeGuideAudioUrl(key, activeLang);
        const fallbackText = t(i18nKey, t('listenInHomeLang', 'Hear guide in English'));
        playGuidedAudioUrl(url, fallbackText, activeLang, 1, stopId, noteId);
      };
    }
  }

  const TAP_SPEAK_CATS = [
    { id: 'school', label: 'School', pbCat: 'learning-lab' },
    { id: 'clinic', label: 'Clinic', pbCat: 'health-clinic' },
    { id: 'bus', label: 'Bus', pbCat: 'housing-city', busOnly: true },
    { id: 'work', label: 'Work', pbCat: 'work-jobs' },
    { id: 'housing', label: 'Housing', pbCat: 'housing-city', housingOnly: true },
  ];

  function renderTapSpeakCards() {
    const catRow = $('tap-speak-cats');
    const grid = $('tap-speak-grid');
    if (!catRow || !grid || !phrasebook || !Array.isArray(phrasebook.phrases)) return;

    catRow.replaceChildren();
    for (const c of TAP_SPEAK_CATS) {
      const b = button(c.label, () => {
        tapSpeakCat = c.id;
        renderTapSpeakCards();
      });
      b.dataset.tapSpeakCat = c.id;
      b.setAttribute('aria-pressed', String(tapSpeakCat === c.id));
      catRow.append(b);
    }

    const activeCat = TAP_SPEAK_CATS.find(c => c.id === tapSpeakCat) || TAP_SPEAK_CATS[0];
    const items = phrasebook.phrases.filter(ph => {
      if (ph.category !== activeCat.pbCat) return false;
      const enLow = String(ph.text?.en || '').toLowerCase();
      if (activeCat.busOnly) return /\b(bus|metro|stop|transfer|fare|ride|route)\b/.test(enLow);
      if (activeCat.housingOnly) return !/\b(bus|metro|stop|transfer|fare|ride|route)\b/.test(enLow);
      return true;
    }).slice(0, 6);

    const homeCode = (phrasebook.languages.includes(tapSpeakLang) && tapSpeakLang !== 'en') ? tapSpeakLang : 'fr';
    const homeMeta = i18n?.languages?.[homeCode] || { nativeName: homeCode.toUpperCase(), label: homeCode.toUpperCase() };
    const homeRtl = isRtlLang(homeCode);

    grid.replaceChildren();
    for (const ph of items) {
      const card = el('article', undefined, 'tap-speak-card');
      card.dataset.tapSpeakPhrase = ph.id;

      const top = el('div', undefined, 'tap-speak-half is-en');
      top.setAttribute('lang', 'en');
      top.setAttribute('dir', 'ltr');
      const enText = el('p', ph.text?.en || '', 'tap-speak-phrase-en');
      const enBtn = button('🔊 Play English', () => playPhrasebookAudio('en', ph.id, ph.text?.en || '', 1, 'tap-speak-audio-stop', 'tap-speak-audio-note'));
      enBtn.className = 'primary tap-speak-play-btn';
      enBtn.dataset.tapSpeakAudio = 'en:' + ph.id;
      top.append(enText, enBtn);

      const bot = el('div', undefined, 'tap-speak-half is-home');
      bot.setAttribute('lang', homeCode);
      bot.setAttribute('dir', homeRtl ? 'rtl' : 'ltr');
      const homeText = el('p', ph.text?.[homeCode] || ph.text?.en || '', 'tap-speak-phrase-home');
      const homeBtn = button('🔊 Play ' + homeMeta.nativeName, () => playPhrasebookAudio(homeCode, ph.id, ph.text?.[homeCode] || '', 1, 'tap-speak-audio-stop', 'tap-speak-audio-note'));
      homeBtn.className = 'tap-speak-play-btn';
      homeBtn.dataset.tapSpeakAudio = homeCode + ':' + ph.id;
      bot.append(homeText, homeBtn);

      card.append(top, bot);
      grid.append(card);
    }
  }

  function initTapSpeakCards() {
    const sel = $('tap-speak-lang');
    if ($('tap-speak-audio-stop')) $('tap-speak-audio-stop').onclick = stopPlayback;
    if (sel && phrasebook && Array.isArray(phrasebook.languages)) {
      sel.replaceChildren();
      for (const code of phrasebook.languages) {
        if (code === 'en') continue;
        const meta = i18n?.languages?.[code];
        const label = meta ? (meta.nativeName + ' (' + meta.label + ')') : code.toUpperCase();
        sel.append(new Option(label, code));
      }
      if (!phrasebook.languages.includes(tapSpeakLang) || tapSpeakLang === 'en') tapSpeakLang = 'fr';
      sel.value = tapSpeakLang;
      sel.onchange = () => {
        tapSpeakLangManual = true;
        tapSpeakLang = sel.value;
        renderTapSpeakCards();
      };
    }
    renderTapSpeakCards();
  }

  // Initial render (Phase 20: only #tab-dashboard mounts eagerly; inactive studio tabs mount on demand)
  ensureTabMounted('tab-dashboard');
  initStudioTabs();
  initViewModeSwitch();
  initLanguageSwitcher();
  initQuickFindSearch();
  initHomeLanguageGuides();
  initTypingLinkOfflineInterceptor();
  renderWaitlist();
  renderDigLitAreaFilters();
  renderCasasFilters();
  renderCasasList();
  renderCasasStage();
  initDiagnosticEngine();
  initHisetWorkshop();
  initPhrasebook();
  renderNmrcFilters();
  renderNmrcSelector();
  renderNmrcStage();
  renderAssignedPlaylistBanner();
  renderTutorGuides();
  initOfflineHomeSw();
  initBootV4Engines();
  if (Object.keys(reviewNotes).length > 0 || activeAssignedPlaylist || Object.keys(assignedUnitDone).length > 0) {
    ensureTabMounted('tab-hours');
  }
  initActiveStudyTimer();
  updateTimerDisplay();
  refreshVoice();
  renderBoard();
  applyUiLang(uiLang, { isBoot: true });
  initReadingComfort();
  applyBridgeHandoffParams();
  applyPlaylistFromHash();
  applyDeepLinkFromHash();
  syncGuidedReturnLinks();
  window.addEventListener('hashchange', () => {
    applyLangFromLocationChange();
    applyPlaylistFromHash();
    applyDeepLinkFromHash();
  });
})();
