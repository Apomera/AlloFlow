#!/usr/bin/env node
'use strict';

// Build a single file for learners who may not have a connection at home.
// Practice questions are drawn from the same versioned packs as Test Prep Hub.
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { writeGeneratedFile } = require('./write_generated_file.cjs');

const root = path.resolve(__dirname, '..');
const { buildBridge, buildExtraLibraryAudioMap } = require('./pae-study/bridge/build.cjs');
const { questionSupport } = require('./pae-study/question_readings.cjs');
const source = name => fs.readFileSync(path.join(__dirname, 'pae-study', name), 'utf8').replace(/\r\n/g, '\n');
const digest = (data, encoding = 'hex') => createHash('sha256').update(data).digest(encoding);

// Core 3 PAE tracks (order and titles preserved for TestPrepHub & scorecard parity)
const tracks = [
  ['hiset-complete-foundation-pilot', 'HiSET', 'High school equivalency', 'hiset'],
  ['casas-nrs-efl-foundation-pilot', 'CASAS', 'Everyday English and math · EFL 1–6', 'casas'],
  ['uscis-citizenship-foundation-pilot', 'USCIS', 'Civics and interview English', 'uscis'],
];

// Additional 3 PAE Career & College credential packs
const credentialTracks = [
  ['maine-cna-medical-foundation-pilot', 'Maine CNA', 'CNA registry & medical terminology', 'cna'],
  ['maine-driver-cdl-b-foundation-pilot', 'Driver & CDL-B', 'Maine BMV rules, Class B & air brakes', 'cdl'],
  ['accuplacer-college-transitions-foundation-pilot', 'ACCUPLACER', 'College Reading, Writing & Math', 'acc'],
];

function validateChoiceRationales(choiceRationales, expectedLen, label) {
  if (!Array.isArray(choiceRationales) || choiceRationales.length !== expectedLen ||
      choiceRationales.some(r => typeof r !== 'string' || !r.trim())) {
    throw Error('Invalid choiceRationales (' + expectedLen + ' non-empty entries required) for ' + label);
  }
}

function loadVerifiedPacks(manifest, list) {
  return list.map(([id, title, goal, prefix]) => {
    const entry = manifest.entries.find(e => e.id === id);
    if (!entry || entry.loadMode !== 'lazy' || entry.visibility !== 'public' ||
        !/^\.\/test_prep\/[a-z0-9_]+\.json$/.test(entry.packUrl)) throw Error('Missing public pack ' + id);
    const bytes = fs.readFileSync(path.join(root, entry.packUrl));
    const pack = JSON.parse(bytes);
    if (entry.sha256 !== digest(bytes) || pack.id !== id || pack.version !== entry.version ||
        pack.items.length !== entry.itemCount || pack.items.length !== 100 || pack.domains.length !== 5) {
      throw Error('Stale PAE pack or manifest for ' + id);
    }
    const domains = pack.domains.map(({ id: domId, label, itemCount }) => ({
      id: domId, label: label.replace(/^(?:Domain|Subtest) \d+: /, ''), itemCount,
    }));
    const keys = new Set();
    const idRe = new RegExp('^' + prefix + '-(00[1-9]|0[1-9]\\d|100)$');
    const items = pack.items.map(({ id: itemId, domainId, learningSectionLabel, difficulty, learningObjectiveLabel, prompt, choices, answerIndex, rationale, choiceRationales }) => {
      if (keys.has(itemId) || !idRe.test(itemId) ||
          !domains.some(d => d.id === domainId) || !learningSectionLabel ||
          typeof difficulty !== 'string' || !difficulty.trim() ||
          typeof learningObjectiveLabel !== 'string' || !learningObjectiveLabel.trim() ||
          !prompt || !rationale ||
          !Array.isArray(choices) || choices.length !== 4 || new Set(choices).size !== 4 ||
          !Number.isInteger(answerIndex) || !choices[answerIndex]) throw Error('Invalid PAE item ' + itemId);
      validateChoiceRationales(choiceRationales, 4, itemId);
      keys.add(itemId);
      return {
        id: itemId,
        domainId,
        topic: learningSectionLabel,
        difficulty,
        learningObjectiveLabel,
        prompt,
        ...questionSupport(itemId, prompt),
        choices,
        answerIndex,
        rationale,
        choiceRationales,
      };
    });
    domains.forEach(domain => {
      if (items.filter(it => it.domainId === domain.id).length !== domain.itemCount) throw Error('Invalid PAE domain ' + domain.id);
    });
    return { id, title, goal, version: pack.version, sha256: entry.sha256, domains, items };
  });
}

function validateCivics(civics) {
  if (!Array.isArray(civics) || civics.length !== 100) {
    throw Error('Expected 100 spoken civics prompts.');
  }
  const ids = new Set();
  const questions = new Set();
  for (const row of civics) {
    if (!row || typeof row !== 'object' ||
        !Number.isInteger(row.id) || row.id < 1 || row.id > 128 ||
        ids.has(row.id) || !row.q || questions.has(row.q) || !row.a || !row.topic ||
        'is6520' in row) {
      throw Error('Invalid civics prompt entry ' + JSON.stringify(row && row.id));
    }
    ids.add(row.id);
    questions.add(row.q);
  }
  return civics;
}

function validateI18n(i18n) {
  if (!i18n || i18n.defaultLang !== 'en' || !Array.isArray(i18n.order) || i18n.order.length !== 16 || !i18n.languages) {
    throw Error('Expected 16 PAE languages in ui_i18n.json.');
  }
  const enKeys = Object.keys(i18n.languages.en?.strings || {});
  if (enKeys.length < 122) throw Error('Expected >=122 i18n keys in English (including v3 + Wave B + Wave D + Wave G keys).');
  const requiredV3Keys = [
    'tabDashboard', 'tabEsol', 'tabHiset', 'tabCasas', 'tabUscis', 'tabDiglit', 'tabCareer', 'tabHours',
    'hisetExamTitle', 'startSimulatedExam', 'flagForReview', 'mathRefSheet',
    'roleplayTitle', 'recordCompareBtn', 'stopRecordingBtn', 'sandboxesTitle',
    'phrasebookTitle', 'printPocketCard', 'coachRollupTitle', 'dropCsvPrompt',
    'prelitTitle', 'prelitListenBtn', 'northstarCertBtn', 'diagnosticTitle',
    'diagStartPre', 'diagStartPost', 'diagPrintGrowth', 'tvmTitle',
    'tvmPrintSheet', 'tvmExportCsv', 'playlistTitle', 'playlistPrintSlip',
    'viewModeGroupLabel', 'viewModeLearner', 'viewModeCoach',
    'coachBannerTitle', 'coachBannerDesc',
    'welcomeLearnEnglish', 'welcomeHiset', 'welcomeCitizenship', 'welcomeJobComputer',
    'welcomeDiagnosticLink', 'moreToolsGeneric', 'prelitAudioFirstBtn',
    'nextStudentBtn', 'nextStudentCleared',
    'offlineHomeTitle', 'offlineHomeSaveBtn', 'offlineHomeClearBtn',
    'offlineHomeHint', 'offlineHomeDownloading', 'offlineHomeReady',
    'offlineHomeCleared', 'offlineHomeUnsupported', 'offlineHomeError',
    'listenInHomeLang',
    'libGuideWelcome', 'libGuideEsol', 'libGuideHiset', 'libGuideCasas',
    'libGuideUscis', 'libGuideDiglit', 'libGuideCareer', 'libGuideHours',
  ];
  for (const key of requiredV3Keys) {
    if (!enKeys.includes(key)) throw Error('Missing required v3 i18n key: ' + key);
  }
  for (const rtlCode of ['ar', 'ps', 'fa']) {
    if (i18n.languages[rtlCode]?.dir !== 'rtl') throw Error('Expected ' + rtlCode + ' UI language to set dir: "rtl".');
  }
  for (const code of i18n.order) {
    const lang = i18n.languages[code];
    if (!lang || !lang.label || !lang.nativeName || !['ltr', 'rtl'].includes(lang.dir) || !lang.strings) {
      throw Error('Invalid language definition for ' + code);
    }
    for (const key of enKeys) {
      if (typeof lang.strings[key] !== 'string' || !lang.strings[key].trim()) {
        throw Error('Missing i18n key ' + key + ' for language ' + code);
      }
    }
  }
  return i18n;
}

function validateCasasDocs(casasDocs) {
  if (!casasDocs || !Array.isArray(casasDocs.documents) || casasDocs.documents.length !== 12) {
    throw Error('Expected 12 authentic CASAS documents.');
  }
  const docIds = new Set();
  const qIds = new Set();
  let totalQ = 0;
  for (const doc of casasDocs.documents) {
    if (!doc.id || docIds.has(doc.id) || !doc.title || !doc.efl || !doc.docType ||
        !doc.header?.org || !Array.isArray(doc.fields) || !doc.audioScript ||
        !Array.isArray(doc.questions) || doc.questions.length !== 3) {
      throw Error('Invalid CASAS authentic document ' + String(doc.id));
    }
    docIds.add(doc.id);
    for (const q of doc.questions) {
      if (!q.id || qIds.has(q.id) || !['Reading', 'Listening'].includes(q.skill) ||
          !q.prompt || !Array.isArray(q.choices) || q.choices.length !== 4 ||
          !Number.isInteger(q.answer) || !q.choices[q.answer] || !q.explanation) {
        throw Error('Invalid CASAS document question ' + String(q.id));
      }
      validateChoiceRationales(q.choiceRationales, 4, 'CASAS doc ' + q.id);
      qIds.add(q.id);
      totalQ += 1;
    }
  }
  if (totalQ !== 36) throw Error('Expected 36 CASAS authentic document questions.');
  return casasDocs;
}

function validateUscisPrep(uscisPrep) {
  if (!uscisPrep || !Array.isArray(uscisPrep.readingSentences) || uscisPrep.readingSentences.length !== 24 ||
      !Array.isArray(uscisPrep.writingSentences) || uscisPrep.writingSentences.length !== 24 ||
      !Array.isArray(uscisPrep.n400Practice) || uscisPrep.n400Practice.length !== 18) {
    throw Error('Expected 24 reading, 24 writing, and 18 N-400 prompts in uscis_english_n400.json.');
  }
  const ids = new Set();
  for (const r of uscisPrep.readingSentences) {
    if (!r.id || ids.has(r.id) || !r.sentence || !Array.isArray(r.focusWords) || !r.tip) {
      throw Error('Invalid USCIS reading sentence ' + String(r.id));
    }
    ids.add(r.id);
  }
  for (const w of uscisPrep.writingSentences) {
    if (!w.id || ids.has(w.id) || !w.sentence || !Array.isArray(w.focusWords) || !w.spellingTip) {
      throw Error('Invalid USCIS writing sentence ' + String(w.id));
    }
    ids.add(w.id);
  }
  for (const n of uscisPrep.n400Practice) {
    if (!n.id || ids.has(n.id) || !n.section || !n.officerPrompt || !n.plainMeaning || !n.sampleSafeResponse || !n.keyTerm) {
      throw Error('Invalid USCIS N-400 item ' + String(n.id));
    }
    ids.add(n.id);
  }
  return uscisPrep;
}

function validateNmrc(nmrc) {
  if (!nmrc || !Array.isArray(nmrc.sectors) || nmrc.sectors.length !== 4 ||
      !Array.isArray(nmrc.questions) || nmrc.questions.length !== 24) {
    throw Error('Expected 4 Maine hiring sectors and 24 NMRC interview questions.');
  }
  const ids = new Set();
  for (const q of nmrc.questions) {
    if (!q.id || ids.has(q.id) || !nmrc.sectors.includes(q.sector) || !q.question || !q.whyEmployersAsk ||
        !q.starGuide?.situation || !q.starGuide?.task || !q.starGuide?.action || !q.starGuide?.result ||
        !q.sampleAnswer || !Array.isArray(q.keyVocab) || q.keyVocab.length !== 3 || !q.maineContextTip) {
      throw Error('Invalid NMRC interview question ' + String(q.id));
    }
    ids.add(q.id);
  }
  return nmrc;
}

function validateHisetWriting(hw) {
  if (!hw || !Array.isArray(hw.rubricCriteria) || hw.rubricCriteria.length !== 6 ||
      !hw.transitionBank || Object.values(hw.transitionBank).flat().length !== 35 ||
      !Array.isArray(hw.prompts) || hw.prompts.length !== 6 ||
      !Array.isArray(hw.tutorQuickLaunches) || hw.tutorQuickLaunches.length !== 6) {
    throw Error('Expected 6 rubric criteria, 35 transitions, 6 prompts, and 6 tutor guides in hiset_writing.json.');
  }
  const ids = new Set();
  for (const p of hw.prompts) {
    if (!p.id || ids.has(p.id) || !p.title || !p.promptQuestion ||
        !Array.isArray(p.passageA?.paragraphs) || !Array.isArray(p.passageB?.paragraphs) ||
        !p.outlineStems?.claim || !p.outlineStems?.conclusion || !p.modelSnippet) {
      throw Error('Invalid HiSET writing prompt ' + String(p.id));
    }
    ids.add(p.id);
  }
  for (const g of hw.tutorQuickLaunches) {
    if (!g.id || !g.title || !g.targetSection || !Array.isArray(g.steps) || g.steps.length < 3 || !g.encouragementTip) {
      throw Error('Invalid volunteer tutor quick-launch guide ' + String(g.id));
    }
  }
  if (!Array.isArray(hw.modelEssays) || hw.modelEssays.length !== 3) {
    throw Error('Expected 3 annotated modelEssays (scores 2, 4, 6) in hiset_writing.json.');
  }
  const seenScores = new Set();
  const validTags = new Set(['Thesis', 'Evidence', 'Counterclaim', 'Transitions', 'Gap']);
  for (const e of hw.modelEssays) {
    if (!e || ![2, 4, 6].includes(e.score) || seenScores.has(e.score) ||
        typeof e.label !== 'string' || !e.label.trim() ||
        typeof e.summaryVerdict !== 'string' || !e.summaryVerdict.trim() ||
        !Number.isInteger(e.wordCount) || e.wordCount <= 0 ||
        !Array.isArray(e.paragraphs) || e.paragraphs.length < 2 || e.paragraphs.some(p => typeof p !== 'string' || !p.trim()) ||
        !Array.isArray(e.callouts) || e.callouts.length < 3 ||
        e.callouts.some(c => !c || !validTags.has(c.tag) || typeof c.note !== 'string' || !c.note.trim()) ||
        !Array.isArray(e.rubricBreakdown) || e.rubricBreakdown.length !== 6 ||
        e.rubricBreakdown.some(r => !r || typeof r.criterion !== 'string' || !r.criterion.trim() || typeof r.met !== 'boolean' || typeof r.note !== 'string' || !r.note.trim())) {
      throw Error('Invalid HiSET modelEssay entry for score ' + String(e && e.score));
    }
    seenScores.add(e.score);
  }
  return hw;
}

function validateEsol(esol) {
  if (!esol || !Array.isArray(esol.placementFinder) || esol.placementFinder.length !== 5 ||
      !Array.isArray(esol.waitlistChecklist) || esol.waitlistChecklist.length < 4 ||
      !Array.isArray(esol.modules) || esol.modules.length !== 25) {
    throw Error('Expected 25 ESOL/Workforce modules, 5 placement checks, and waitlist checklist.');
  }
  const ids = new Set();
  const levels = new Set();
  const wfTracks = new Set();
  for (const mod of esol.modules) {
    if (!mod.id || ids.has(mod.id) || !mod.title || !mod.passage ||
        !Array.isArray(mod.vocab) || mod.vocab.length < 3 ||
        !Array.isArray(mod.questions) || mod.questions.length < 2 ||
        !Array.isArray(mod.shadowing) || mod.shadowing.length < 3) {
      throw Error('Invalid ESOL/Workforce module ' + String(mod.id));
    }
    ids.add(mod.id);
    if (mod.group === 'esol') levels.add(mod.level);
    if (mod.group === 'workforce') wfTracks.add(mod.trackId);
    for (const q of mod.questions) {
      if (!q.prompt || !Array.isArray(q.choices) || q.choices.length !== 4 || new Set(q.choices).size !== 4 ||
          !Number.isInteger(q.answerIndex) || !q.choices[q.answerIndex] || !q.explanation) {
        throw Error('Invalid ESOL question in ' + mod.id);
      }
      validateChoiceRationales(q.choiceRationales, 4, 'ESOL question in ' + mod.id);
    }
  }
  if (levels.size !== 5 || wfTracks.size !== 5) {
    throw Error('Expected ESOL Levels 1-5 and 5 Workforce English tracks.');
  }
  return esol;
}

function validateDigLit(diglit) {
  if (!diglit || diglit.typingPracticeLink !== '#diglit-typing-input' ||
      !Array.isArray(diglit.modules) || diglit.modules.length !== 14) {
    throw Error('Expected 14 Northstar Digital Literacy modules and clean Typing Practice link.');
  }
  const ids = new Set();
  for (const mod of diglit.modules) {
    if (!mod.id || ids.has(mod.id) || !mod.title || !mod.summary ||
        !mod.northstarStandard || !mod.certificateTitle ||
        !Array.isArray(mod.checklist) || mod.checklist.length < 4 || mod.checklist.length > 5 ||
        !Array.isArray(mod.tasks) || mod.tasks.length !== 5) {
      throw Error('Invalid Digital Literacy module ' + String(mod.id));
    }
    ids.add(mod.id);
    for (const t of mod.tasks) {
      if (!t.prompt || !Array.isArray(t.choices) || t.choices.length !== 4 ||
          !Number.isInteger(t.answerIndex) || !t.choices[t.answerIndex] || !t.explanation) {
        throw Error('Invalid Digital Literacy task in ' + mod.id);
      }
    }
  }
  return diglit;
}

function validatePrelitPhonics(pl) {
  if (!pl || !Array.isArray(pl.alphabet) || pl.alphabet.length !== 26 ||
      !Array.isArray(pl.sightWords) || pl.sightWords.length !== 30 ||
      !Array.isArray(pl.survivalSigns) || pl.survivalSigns.length !== 18 ||
      !Array.isArray(pl.audioMatchDrills) || pl.audioMatchDrills.length !== 12) {
    throw Error('Expected 26 alphabet, 30 sight words, 18 survival signs, and 12 audio drills in preliterate_phonics.json.');
  }
  const requiredLangs = (Array.isArray(pl.translationLanguages) && pl.translationLanguages.length >= 15)
    ? pl.translationLanguages
    : ['pt', 'fr', 'es', 'ar', 'so', 'ln'];
  if (Array.isArray(pl.translationLanguages) && pl.translationLanguages.length < 15) {
    throw Error('Expected translationLanguages.length >= 15 in preliterate_phonics.json.');
  }
  const audioIds = new Set();
  const svgKinds = new Set();
  for (const a of pl.alphabet) {
    if (!a.id || !a.upper || !a.lower || !a.phonemeCue || !a.keyword || !a.spokenScript ||
        !a.audioId || audioIds.has(a.audioId) || !/^prelit-alpha-[a-z]$/.test(a.audioId)) {
      throw Error('Invalid pre-literate alphabet card ' + String(a && a.id));
    }
    audioIds.add(a.audioId);
  }
  for (const w of pl.sightWords) {
    if (!w.id || !w.word || !w.sentence || !w.spokenScript ||
        !w.audioId || audioIds.has(w.audioId) || !/^prelit-sight-\d{2}$/.test(w.audioId) || !w.translations) {
      throw Error('Invalid pre-literate sight word ' + String(w && w.id));
    }
    for (const lang of requiredLangs) {
      if (typeof w.translations[lang] !== 'string' || !w.translations[lang].trim()) {
        throw Error('Missing translation ' + lang + ' for sight word ' + w.id);
      }
    }
    audioIds.add(w.audioId);
  }
  for (const s of pl.survivalSigns) {
    if (!s.id || !s.label || !s.category || !s.svgKind || svgKinds.has(s.svgKind) ||
        !s.meaning || !s.portlandTip || !s.spokenScript ||
        !s.audioId || audioIds.has(s.audioId) || !/^prelit-sign-\d{2}$/.test(s.audioId)) {
      throw Error('Invalid pre-literate survival sign ' + String(s && s.id));
    }
    if (s.translations && typeof s.translations === 'object') {
      for (const lang of requiredLangs) {
        if (typeof s.translations[lang] !== 'string' || !s.translations[lang].trim()) {
          throw Error('Missing translation ' + lang + ' for survival sign ' + s.id);
        }
      }
    }
    svgKinds.add(s.svgKind);
    audioIds.add(s.audioId);
  }
  for (const d of pl.audioMatchDrills) {
    if (!d.id || !d.prompt || !d.spokenScript || !d.audioId || audioIds.has(d.audioId) ||
        !/^prelit-drill-\d{2}$/.test(d.audioId) || !Array.isArray(d.choices) || d.choices.length !== 3 ||
        !Number.isInteger(d.answerIndex) || !d.choices[d.answerIndex] || !d.feedback) {
      throw Error('Invalid pre-literate audio drill ' + String(d && d.id));
    }
    audioIds.add(d.audioId);
  }
  if (audioIds.size !== 86) {
    throw Error('Expected exactly 86 unique audioIds in preliterate_phonics.json, got ' + audioIds.size);
  }
  if (!Array.isArray(pl.survivalNumeracy) || pl.survivalNumeracy.length !== 25) {
    throw Error('Expected 25 LESLLA survivalNumeracy drills in preliterate_phonics.json.');
  }
  const numCats = new Set(['money', 'clock', 'calendar', 'transit', 'dosage']);
  const numCatCounts = { money: 0, clock: 0, calendar: 0, transit: 0, dosage: 0 };
  const numIds = new Set();
  for (const item of pl.survivalNumeracy) {
    if (!item || typeof item !== 'object' ||
        typeof item.id !== 'string' || !/^(?:money|clock|calendar|transit|dosage)-0[1-5]$/.test(item.id) ||
        numIds.has(item.id) || !numCats.has(item.category) || !item.id.startsWith(item.category + '-') ||
        typeof item.title !== 'string' || !item.title.trim() ||
        typeof item.audioText !== 'string' || !item.audioText.trim() ||
        typeof item.prompt !== 'string' || !item.prompt.trim() ||
        typeof item.rationale !== 'string' || !item.rationale.trim() ||
        !item.visual || typeof item.visual !== 'object' || !numCats.has(item.visual.type) || item.visual.type !== item.category ||
        !Array.isArray(item.choices) || item.choices.length !== 4 || new Set(item.choices).size !== 4 ||
        item.choices.some(c => typeof c !== 'string' || !c.trim()) ||
        !Number.isInteger(item.answerIndex) || item.answerIndex < 0 || item.answerIndex > 3) {
      throw Error('Invalid LESLLA survivalNumeracy item ' + String(item && item.id));
    }
    validateChoiceRationales(item.choiceRationales, 4, 'LESLLA numeracy ' + item.id);
    if (!item.localizedAudioText || typeof item.localizedAudioText !== 'object') {
      throw Error('Missing localizedAudioText for LESLLA numeracy ' + item.id);
    }
    for (const lang of requiredLangs) {
      if (typeof item.localizedAudioText[lang] !== 'string' || !item.localizedAudioText[lang].trim()) {
        throw Error('Missing localizedAudioText ' + lang + ' for LESLLA numeracy ' + item.id);
      }
    }
    numIds.add(item.id);
    numCatCounts[item.category] += 1;
  }
  for (const [cat, count] of Object.entries(numCatCounts)) {
    if (count !== 5) {
      throw Error('Expected 5 LESLLA survivalNumeracy items in category ' + cat + ', got ' + count);
    }
  }
  return pl;
}

function validateWaitlistWelcome(ww) {
  if (!ww || ww.defaultLang !== 'en' || !Array.isArray(ww.order) || ww.order.length !== 16 || !ww.languages) {
    throw Error('Expected 16 PAE languages in waitlist_welcome_12lang.json.');
  }
  for (const rtlCode of ['ar', 'ps', 'fa']) {
    if (ww.languages[rtlCode]?.dir !== 'rtl') {
      throw Error('Expected ' + rtlCode + ' waitlist welcome entry to set dir: "rtl".');
    }
  }
  for (const code of ww.order) {
    const entry = ww.languages[code];
    if (!entry || entry.code !== code || !entry.label || !entry.nativeName ||
        !['ltr', 'rtl'].includes(entry.dir) || !entry.title || !entry.subtitle ||
        !Array.isArray(entry.steps) || entry.steps.length !== 3 ||
        !entry.trackerTitle || !Array.isArray(entry.weekLabels) || entry.weekLabels.length !== 4 ||
        !entry.intakeReturnNote || typeof entry.smsShareTemplate !== 'string' ||
        !entry.smsShareTemplate.includes('{URL}') || !entry.privacyNote) {
      throw Error('Invalid waitlist_welcome_12lang.json entry for ' + String(code));
    }
  }
  return ww;
}

function validateCasasPractice(cp) {
  if (!cp || !cp.title || !cp.disclaimer || !Array.isArray(cp.domains) || cp.domains.length < 3 ||
      !Array.isArray(cp.eflBands) || cp.eflBands.length !== 6 ||
      !Array.isArray(cp.forms?.formA?.items) || cp.forms.formA.items.length !== 20 ||
      !Array.isArray(cp.forms?.formB?.items) || cp.forms.formB.items.length !== 20) {
    throw Error('Invalid structure in casas_steps_goals_practice.json (expected 6 EFL bands and 2x20 items).');
  }
  const domIds = new Set(cp.domains.map(d => d.id));
  const ids = new Set();
  for (const fk of ['formA', 'formB']) {
    const form = cp.forms[fk];
    if (!form.id || !form.title || !Number.isFinite(Number(form.timeLimitMin)) || Number(form.timeLimitMin) <= 0) {
      throw Error('Invalid CASAS practice form metadata: ' + fk);
    }
    for (const it of form.items) {
      if (!it.id || ids.has(it.id) || !domIds.has(it.domain) || !it.stimulusTitle ||
          !Array.isArray(it.stimulusLines) || !it.prompt ||
          !Array.isArray(it.choices) || it.choices.length !== 4 || new Set(it.choices).size !== 4 ||
          !Number.isInteger(it.answerIndex) || it.answerIndex < 0 || it.answerIndex > 3 || !it.rationale) {
        throw Error('Invalid CASAS practice item ' + String(it && it.id));
      }
      validateChoiceRationales(it.choiceRationales, 4, 'CASAS practice ' + it.id);
      ids.add(it.id);
    }
  }
  return cp;
}

function validateHisetWorkforceTools(hwt) {
  if (!hwt || !hwt.title || !hwt.disclaimer ||
      !Array.isArray(hwt.hisetFormulaSheet?.sections) || hwt.hisetFormulaSheet.sections.length !== 5 ||
      !hwt.timedCredentialExams?.maineCna || !hwt.timedCredentialExams?.maineCdl) {
    throw Error('Invalid structure in hiset_workforce_tools.json.');
  }
  for (const sec of hwt.hisetFormulaSheet.sections) {
    if (!sec.id || !sec.title || !Array.isArray(sec.formulas) || !sec.formulas.length) {
      throw Error('Invalid HiSET formula section ' + String(sec && sec.id));
    }
    for (const f of sec.formulas) {
      if (!f.name || !f.formula) throw Error('Invalid HiSET formula entry in ' + sec.id);
    }
  }
  const ids = new Set();
  for (const key of ['maineCna', 'maineCdl']) {
    const exam = hwt.timedCredentialExams[key];
    if (!exam.id || !exam.title || !Number.isFinite(Number(exam.timeLimitMin)) || Number(exam.timeLimitMin) <= 0 ||
        !Number.isFinite(Number(exam.passingPct)) || !exam.disclaimer ||
        !Array.isArray(exam.items) || exam.items.length !== 20) {
      throw Error('Invalid timed credential exam ' + key);
    }
    for (const it of exam.items) {
      if (!it.id || ids.has(it.id) || !it.domain || !it.prompt ||
          !Array.isArray(it.choices) || it.choices.length !== 4 || new Set(it.choices).size !== 4 ||
          !Number.isInteger(it.answerIndex) || it.answerIndex < 0 || it.answerIndex > 3 || !it.rationale) {
        throw Error('Invalid timed credential item ' + String(it && it.id));
      }
      validateChoiceRationales(it.choiceRationales, 4, 'timed credential ' + it.id);
      ids.add(it.id);
    }
  }
  return hwt;
}

function validateDiagnosticAndTvm(dt) {
  if (!dt || !dt.diagnostic || !dt.tvmCatalog || !Array.isArray(dt.cohortPlaylists)) {
    throw Error('Invalid root structure in diagnostic_and_tvm.json.');
  }
  const diag = dt.diagnostic;
  if (!Array.isArray(diag.strands) || diag.strands.length !== 5 ||
      !Array.isArray(diag.formA) || diag.formA.length !== 15 ||
      !Array.isArray(diag.formB) || diag.formB.length !== 15 ||
      !diag.studyPlanMap) {
    throw Error('Expected 5 strands, 15 Form A, 15 Form B, and a practice plan.');
  }
  const strandIds = new Set(diag.strands.map(s => s.id));
  for (const sid of strandIds) {
    if (!diag.studyPlanMap[sid] || !Array.isArray(diag.studyPlanMap[sid].actionSteps) || diag.studyPlanMap[sid].actionSteps.length < 2) {
      throw Error('Missing studyPlanMap entry for strand ' + sid);
    }
  }
  const qIds = new Set();
  for (const formName of ['formA', 'formB']) {
    for (const q of diag[formName]) {
      if (!q.id || qIds.has(q.id) || !strandIds.has(q.strand) || !q.prompt ||
          !Array.isArray(q.choices) || q.choices.length !== 4 ||
          !Number.isInteger(q.answerIndex) || !q.choices[q.answerIndex] || !q.explanation) {
        throw Error('Invalid diagnostic item ' + String(q && q.id));
      }
      validateChoiceRationales(q.choiceRationales, 4, 'diagnostic ' + q.id);
      qIds.add(q.id);
    }
  }
  if (!Array.isArray(dt.tvmCatalog.units) || dt.tvmCatalog.units.length !== 26) {
    throw Error('Expected 26 review units in diagnostic_and_tvm.json.');
  }
  const unitMap = new Map();
  for (const u of dt.tvmCatalog.units) {
    if (!u.unitId || unitMap.has(u.unitId) || !u.title || !u.category || !u.tabTarget || !u.sectionTarget ||
        !u.verificationEvidence) {
      throw Error('Invalid review unit ' + String(u && u.unitId));
    }
    unitMap.set(u.unitId, u);
  }
  if (dt.cohortPlaylists.length !== 6) {
    throw Error('Expected 6 Instructor Cohort Playlists in diagnostic_and_tvm.json.');
  }
  const plIds = new Set();
  const shareCodes = new Set();
  for (const pl of dt.cohortPlaylists) {
    if (!pl.id || plIds.has(pl.id) || !pl.title || !pl.shareCode || shareCodes.has(pl.shareCode) ||
        !Array.isArray(pl.unitIds) || !pl.unitIds.length || new Set(pl.unitIds).size !== pl.unitIds.length) {
      throw Error('Invalid cohort playlist ' + String(pl && pl.id));
    }
    for (const uid of pl.unitIds) {
      if (!unitMap.has(uid)) throw Error('Playlist ' + pl.id + ' references unknown review unit ' + uid);
    }
    plIds.add(pl.id);
    shareCodes.add(pl.shareCode);
  }
  return dt;
}

function validateEsolRoleplays(rp) {
  if (!rp || !Array.isArray(rp.roleplays) || rp.roleplays.length !== 6 ||
      !Array.isArray(rp.shadowingDrills) || rp.shadowingDrills.length !== 12) {
    throw Error('Expected 6 ESOL roleplays and 12 shadowing drills in esol_roleplays.json.');
  }
  const ids = new Set();
  for (const scenario of rp.roleplays) {
    if (!scenario.id || ids.has(scenario.id) || !scenario.title || !scenario.setting ||
        !scenario.learnerRole || !scenario.partnerRole || !Array.isArray(scenario.turns) || scenario.turns.length !== 5) {
      throw Error('Invalid ESOL roleplay scenario ' + String(scenario.id));
    }
    ids.add(scenario.id);
    for (const turn of scenario.turns) {
      if (!turn.turnId || !turn.speaker || !turn.partnerLine || !turn.idealSpokenModel || !turn.culturalTip ||
          !Array.isArray(turn.choices) || turn.choices.length !== 3) {
        throw Error('Invalid roleplay turn in ' + scenario.id);
      }
      for (const ch of turn.choices) {
        if (!ch.id || ids.has(ch.id) || !ch.text || !['best', 'ok', 'retry'].includes(ch.quality) || !ch.feedback) {
          throw Error('Invalid roleplay choice in ' + scenario.id);
        }
        ids.add(ch.id);
      }
    }
  }
  for (const drill of rp.shadowingDrills) {
    if (!drill.id || ids.has(drill.id) || !drill.category || !drill.phrase || !drill.stressGuide || !drill.focusSound || !drill.tip) {
      throw Error('Invalid shadowing drill ' + String(drill.id));
    }
    ids.add(drill.id);
  }
  return rp;
}

function validatePhrasebook(pb) {
  if (!pb || !Array.isArray(pb.categories) || pb.categories.length !== 5 ||
      !Array.isArray(pb.languages) || pb.languages.length !== 16 ||
      !Array.isArray(pb.phrases) || pb.phrases.length !== 60) {
    throw Error('Expected 5 categories, 16 languages, and 60 phrases in phrasebook_12lang.json.');
  }
  const catIds = new Set(pb.categories.map(c => c.id));
  const ids = new Set();
  for (const ph of pb.phrases) {
    if (!ph.id || ids.has(ph.id) || !catIds.has(ph.category) || !ph.phonetic || !ph.text) {
      throw Error('Invalid phrasebook entry ' + String(ph.id));
    }
    ids.add(ph.id);
    for (const lang of pb.languages) {
      if (typeof ph.text[lang] !== 'string' || !ph.text[lang].trim()) {
        throw Error('Missing phrasebook translation ' + lang + ' for ' + ph.id);
      }
    }
  }
  return pb;
}

function validateDigLitSandboxes(sb) {
  if (!sb || !Array.isArray(sb.emailInbox?.emails) || sb.emailInbox.emails.length !== 8 ||
      !Array.isArray(sb.emailInbox?.replyTask?.steps) || sb.emailInbox.replyTask.steps.length !== 5 ||
      !Array.isArray(sb.portalForms?.jobApplication?.fields) || sb.portalForms.jobApplication.fields.length !== 6 ||
      !Array.isArray(sb.portalForms?.passwordChallenge?.rules) || sb.portalForms.passwordChallenge.rules.length !== 4 ||
      !Array.isArray(sb.portalForms?.passwordChallenge?.samples) || sb.portalForms.passwordChallenge.samples.length !== 5 ||
      !Array.isArray(sb.fileOrganizer?.folders) || sb.fileOrganizer.folders.length !== 3 ||
      !Array.isArray(sb.fileOrganizer?.files) || sb.fileOrganizer.files.length !== 12 ||
      !Array.isArray(sb.fileOrganizer?.renamingChallenges) || sb.fileOrganizer.renamingChallenges.length !== 3) {
    throw Error('Invalid structure in diglit_sandboxes.json.');
  }
  const phishingCount = sb.emailInbox.emails.filter(e => e.isPhishing).length;
  if (phishingCount !== 4) throw Error('Expected 4 phishing and 4 legitimate emails in diglit_sandboxes.json.');
  return sb;
}

function validateWorkforceSpecials(ws) {
  if (!ws || !Array.isArray(ws.roadSigns) || ws.roadSigns.length !== 18 ||
      !Array.isArray(ws.clinicalMath) || ws.clinicalMath.length !== 18) {
    throw Error('Expected 18 road signs and 18 clinical math drills in workforce_specials.json.');
  }
  const ids = new Set();
  const codes = new Set();
  for (const s of ws.roadSigns) {
    if (!s.id || ids.has(s.id) || !s.symbolCode || codes.has(s.symbolCode) || !s.name || !s.shape || !s.maineRule ||
        !s.quiz || !Array.isArray(s.quiz.choices) || s.quiz.choices.length !== 4 || !Number.isInteger(s.quiz.answer)) {
      throw Error('Invalid road sign ' + String(s.id));
    }
    validateChoiceRationales(s.quiz.choiceRationales, 4, 'road sign ' + s.id);
    ids.add(s.id);
    codes.add(s.symbolCode);
  }
  for (const m of ws.clinicalMath) {
    if (!m.id || ids.has(m.id) || !m.topic || !m.scenario || !m.prompt ||
        !Array.isArray(m.choices) || m.choices.length !== 4 || !Number.isInteger(m.answer) ||
        !Array.isArray(m.workedSteps) || m.workedSteps.length < 2 || !m.workplaceTip) {
      throw Error('Invalid clinical math item ' + String(m.id));
    }
    validateChoiceRationales(m.choiceRationales, 4, 'clinical math ' + m.id);
    ids.add(m.id);
  }
  return ws;
}

function validateGuidedPaths(gp) {
  if (!gp || gp.defaultLang !== 'en' || !Array.isArray(gp.order) || gp.order.length !== 16 ||
      !gp.i18n || !Array.isArray(gp.paths) || gp.paths.length !== 3) {
    throw Error('Expected 3 guided paths and 16 PAE languages in guided_learning_paths.json.');
  }
  for (const rtlCode of ['ar', 'ps', 'fa']) {
    if (gp.i18n[rtlCode]?.dir !== 'rtl') {
      throw Error('Expected ' + rtlCode + ' guided paths i18n entry to set dir: "rtl".');
    }
  }
  const pathIds = gp.paths.map(p => p && p.id);
  for (const code of gp.order) {
    const entry = gp.i18n[code];
    if (!entry || entry.code !== code || !entry.nativeName || !['ltr', 'rtl'].includes(entry.dir) ||
        !entry.strings || !entry.strings.sectionTitle || !entry.strings.paths) {
      throw Error('Invalid guided_learning_paths.json i18n entry for ' + String(code));
    }
    for (const pid of pathIds) {
      if (!entry.strings.paths[pid]?.title || !entry.strings.paths[pid]?.summary) {
        throw Error('Missing guided path translation ' + pid + ' for ' + String(code));
      }
    }
  }
  const lessonIds = new Set();
  for (const p of gp.paths) {
    if (!p || !p.id || !p.title || !p.summary || !Array.isArray(p.lessons) || p.lessons.length !== 12) {
      throw Error('Invalid guided path definition (expected 12 lessons): ' + String(p && p.id));
    }
    p.lessons.forEach((lesson, idx) => {
      if (!lesson || !lesson.id || lessonIds.has(lesson.id) || lesson.day !== idx + 1 ||
          !lesson.title || !lesson.tvmUnitId || !Array.isArray(lesson.steps) || lesson.steps.length !== 4) {
        throw Error('Invalid guided path lesson (expected 4 steps): ' + String(lesson && lesson.id));
      }
      lessonIds.add(lesson.id);
      lesson.steps.forEach((st, sIdx) => {
        if (!st || st.stepNumber !== sIdx + 1 || !st.kind || !st.title || !st.prompt || !st.targetTab || !st.targetSection) {
          throw Error('Invalid guided path step in ' + lesson.id);
        }
      });
    });
  }
  return gp;
}

function validateDomainLessons(dl, allTracks) {
  if (!dl || !Array.isArray(dl.lessons) || dl.lessons.length !== 30) {
    throw Error('Expected 30 domain mini-lessons in domain_mini_lessons.json.');
  }
  const expectedDomains = new Map();
  for (const tr of allTracks) {
    for (const dom of (tr.domains || [])) expectedDomains.set(dom.id, tr.id);
  }
  if (expectedDomains.size !== 30) {
    throw Error('Expected 30 unique foundation pack domains for mini-lesson validation.');
  }
  const seenDomains = new Set();
  for (const l of dl.lessons) {
    const we = l && l.workedExample;
    const gc = l && l.guidedCheck;
    if (!l || typeof l !== 'object' ||
        typeof l.domainId !== 'string' || !expectedDomains.has(l.domainId) || seenDomains.has(l.domainId) ||
        l.id !== 'lesson-' + l.domainId || l.trackId !== expectedDomains.get(l.domainId) ||
        typeof l.title !== 'string' || !l.title.trim() ||
        typeof l.plainSummary !== 'string' || !l.plainSummary.trim() ||
        typeof l.keyRule !== 'string' || !l.keyRule.trim() ||
        typeof l.audioText !== 'string' || !l.audioText.trim() ||
        !we || typeof we.problem !== 'string' || !we.problem.trim() ||
        !Array.isArray(we.steps) || we.steps.length < 3 || we.steps.length > 4 ||
        we.steps.some(s => typeof s !== 'string' || !s.trim()) ||
        typeof we.takeaway !== 'string' || !we.takeaway.trim() ||
        !gc || typeof gc.prompt !== 'string' || !gc.prompt.trim() ||
        !Array.isArray(gc.choices) || gc.choices.length !== 4 || new Set(gc.choices).size !== 4 ||
        gc.choices.some(c => typeof c !== 'string' || !c.trim()) ||
        !Number.isInteger(gc.answerIndex) || gc.answerIndex < 0 || gc.answerIndex > 3 ||
        typeof gc.rationale !== 'string' || !gc.rationale.trim()) {
      throw Error('Invalid domain mini-lesson ' + String(l && (l.id || l.domainId)));
    }
    validateChoiceRationales(gc.choiceRationales, 4, 'domain lesson ' + l.id);
    seenDomains.add(l.domainId);
  }
  if (seenDomains.size !== 30) {
    throw Error('Domain mini-lessons must cover all 30 foundation pack domains.');
  }
  return dl;
}

function validateEsolLab(el) {
  if (!el || !Array.isArray(el.minimalPairs) || el.minimalPairs.length !== 20 ||
      !Array.isArray(el.sentenceBuilder) || el.sentenceBuilder.length !== 20 ||
      !Array.isArray(el.grammarCloze) || el.grammarCloze.length !== 25) {
    throw Error('Expected 20 minimal pairs, 20 sentence builders, and 25 grammar cloze items in esol_pronunciation_grammar.json.');
  }
  const pairIds = new Set();
  for (const p of el.minimalPairs) {
    if (!p || typeof p.id !== 'string' || !/^pair-(?:0[1-9]|1\d|20)$/.test(p.id) || pairIds.has(p.id) ||
        typeof p.contrast !== 'string' || !p.contrast.trim() ||
        typeof p.wordA !== 'string' || !p.wordA.trim() ||
        typeof p.wordB !== 'string' || !p.wordB.trim() ||
        typeof p.tip !== 'string' || !p.tip.trim() ||
        typeof p.sentence !== 'string' || !p.sentence.trim() ||
        typeof p.earPrompt !== 'string' || !p.earPrompt.trim() ||
        !['A', 'B'].includes(p.earTarget) ||
        typeof p.audioText !== 'string' || !p.audioText.trim()) {
      throw Error('Invalid ESOL minimal pair ' + String(p && p.id));
    }
    pairIds.add(p.id);
  }
  const sentIds = new Set();
  for (const s of el.sentenceBuilder) {
    if (!s || typeof s.id !== 'string' || !/^sent-(?:0[1-9]|1\d|20)$/.test(s.id) || sentIds.has(s.id) ||
        typeof s.context !== 'string' || !s.context.trim() ||
        typeof s.prompt !== 'string' || !s.prompt.trim() ||
        !Array.isArray(s.tiles) || s.tiles.length < 5 || s.tiles.length > 9 ||
        s.tiles.some(t => typeof t !== 'string' || !t.trim()) ||
        !Array.isArray(s.distractorTiles) || s.distractorTiles.length > 1 ||
        s.distractorTiles.some(t => typeof t !== 'string' || !t.trim()) ||
        typeof s.targetSentence !== 'string' || s.tiles.join(' ') !== s.targetSentence ||
        typeof s.hint !== 'string' || !s.hint.trim() ||
        typeof s.audioText !== 'string' || !s.audioText.trim()) {
      throw Error('Invalid ESOL sentence builder drill ' + String(s && s.id));
    }
    sentIds.add(s.id);
  }
  const gramCats = new Set(['be_do_have', 'prepositions', 'tenses', 'polite_requests', 'questions_negatives']);
  const gramCatCounts = { be_do_have: 0, prepositions: 0, tenses: 0, polite_requests: 0, questions_negatives: 0 };
  const gramIds = new Set();
  for (const g of el.grammarCloze) {
    if (!g || typeof g.id !== 'string' || !/^gram-(?:0[1-9]|1\d|2[0-5])$/.test(g.id) || gramIds.has(g.id) ||
        !gramCats.has(g.category) ||
        typeof g.title !== 'string' || !g.title.trim() ||
        typeof g.prompt !== 'string' || !g.prompt.trim() ||
        !Array.isArray(g.choices) || g.choices.length !== 4 || new Set(g.choices).size !== 4 ||
        g.choices.some(c => typeof c !== 'string' || !c.trim()) ||
        !Number.isInteger(g.answerIndex) || g.answerIndex < 0 || g.answerIndex > 3 ||
        typeof g.rationale !== 'string' || !g.rationale.trim() ||
        typeof g.audioText !== 'string' || !g.audioText.trim()) {
      throw Error('Invalid ESOL grammar cloze item ' + String(g && g.id));
    }
    validateChoiceRationales(g.choiceRationales, 4, 'ESOL grammar ' + g.id);
    gramIds.add(g.id);
    gramCatCounts[g.category] += 1;
  }
  for (const [cat, count] of Object.entries(gramCatCounts)) {
    if (count !== 5) throw Error('Expected 5 ESOL grammar cloze items in category ' + cat + ', got ' + count);
  }
  return el;
}

function validateReadAlongStories(rs) {
  if (!rs || typeof rs.title !== 'string' || !rs.title.trim() || !Array.isArray(rs.stories) || rs.stories.length !== 12) {
    throw Error('Expected 12 leveled Read-Along stories in read_along_stories.json.');
  }
  const levelCounts = { 1: 0, 2: 0, 3: 0, 4: 0 };
  const storyIds = new Set();
  const qIds = new Set();
  let totalQ = 0;
  for (const s of rs.stories) {
    if (!s || typeof s.id !== 'string' || !/^story-efl[1-4]-[a-z0-9-]+$/.test(s.id) || storyIds.has(s.id) ||
        !Number.isInteger(s.eflLevel) || s.eflLevel < 1 || s.eflLevel > 4 ||
        !s.id.startsWith('story-efl' + s.eflLevel + '-') ||
        typeof s.eflLabel !== 'string' || !s.eflLabel.trim() ||
        typeof s.title !== 'string' || !s.title.trim() ||
        typeof s.setting !== 'string' || !s.setting.trim() ||
        !Array.isArray(s.sentences) || s.sentences.length < 5 || s.sentences.length > 7 ||
        s.sentences.some(line => typeof line !== 'string' || !line.trim()) ||
        typeof s.audioText !== 'string' || s.audioText !== s.title + '. ' + s.sentences.join(' ') ||
        !Array.isArray(s.vocab) || s.vocab.length < 4 || s.vocab.length > 5 ||
        !Array.isArray(s.questions) || s.questions.length !== 2) {
      throw Error('Invalid Read-Along story ' + String(s && s.id));
    }
    const bodyLower = s.sentences.join(' ').toLowerCase();
    const seenWords = new Set();
    for (const v of s.vocab) {
      if (!v || typeof v.word !== 'string' || !v.word.trim() ||
          typeof v.plainDef !== 'string' || !v.plainDef.trim() ||
          typeof v.example !== 'string' || !v.example.trim()) {
        throw Error('Invalid Read-Along vocab entry in ' + s.id);
      }
      const wLower = v.word.trim().toLowerCase();
      if (seenWords.has(wLower) || !bodyLower.includes(wLower)) {
        throw Error('Read-Along vocab word not found verbatim in sentences: ' + v.word + ' (' + s.id + ')');
      }
      seenWords.add(wLower);
    }
    s.questions.forEach((q, idx) => {
      const expectedId = s.id + '-q' + (idx + 1);
      if (!q || q.id !== expectedId || qIds.has(q.id) ||
          typeof q.prompt !== 'string' || !q.prompt.trim() ||
          !Array.isArray(q.choices) || q.choices.length !== 4 || new Set(q.choices).size !== 4 ||
          q.choices.some(c => typeof c !== 'string' || !c.trim()) ||
          !Number.isInteger(q.answerIndex) || q.answerIndex < 0 || q.answerIndex > 3 ||
          typeof q.rationale !== 'string' || !q.rationale.trim()) {
        throw Error('Invalid Read-Along comprehension MCQ ' + String(q && q.id));
      }
      validateChoiceRationales(q.choiceRationales, 4, 'read-along ' + q.id);
      qIds.add(q.id);
      totalQ += 1;
    });
    storyIds.add(s.id);
    levelCounts[s.eflLevel] += 1;
  }
  for (const lvl of [1, 2, 3, 4]) {
    if (levelCounts[lvl] !== 3) throw Error('Expected 3 Read-Along stories for EFL ' + lvl + ', got ' + levelCounts[lvl]);
  }
  if (totalQ !== 24) throw Error('Expected 24 Read-Along comprehension MCQs, got ' + totalQ);
  return rs;
}

function validateL1Bridge(lb, esolLab) {
  const nonEnLangs = ['pt', 'fr', 'ar', 'so', 'sw', 'es', 'ht', 'vi', 'zh', 'ln', 'rw', 'km', 'rn', 'ps', 'fa'];
  if (!lb || typeof lb.title !== 'string' || !lb.title.trim() ||
      !lb.phonologyByLang || typeof lb.phonologyByLang !== 'object' ||
      !lb.cognatesByLang || typeof lb.cognatesByLang !== 'object') {
    throw Error('Invalid root structure in l1_phonology_cognates.json.');
  }
  const serialized = JSON.stringify(lb);
  if (/https?:\/\/|<\/script|\beval\s*\(|\bFunction\s*\(|\sstyle\s*=|\.innerHTML\b|\.outerHTML\s*=|\.insertAdjacentHTML\b|SpeechRecognition|localStorage|sessionStorage|indexedDB|document\.cookie|XMLHttpRequest|WebSocket|sendBeacon|\bfetch\(/i.test(serialized)) {
    throw Error('l1_phonology_cognates.json violated security/privacy/offline invariant.');
  }
  const validPairIds = new Set((esolLab?.minimalPairs || []).map(p => p.id));
  for (const code of nonEnLangs) {
    const phon = lb.phonologyByLang[code];
    if (!phon || typeof phon.languageName !== 'string' || !phon.languageName.trim() ||
        typeof phon.summary !== 'string' || !phon.summary.trim() ||
        !Array.isArray(phon.focusPairs) || phon.focusPairs.length !== 3 ||
        new Set(phon.focusPairs).size !== 3 ||
        phon.focusPairs.some(pid => !validPairIds.has(pid)) ||
        !Array.isArray(phon.tips) || phon.tips.length !== 3 ||
        phon.tips.some(t => !t || typeof t.contrast !== 'string' || !t.contrast.trim() ||
          typeof t.tip !== 'string' || !t.tip.trim() ||
          typeof t.example !== 'string' || !t.example.trim())) {
      throw Error('Invalid L1 phonology entry for ' + code);
    }
    const cog = lb.cognatesByLang[code];
    if (!cog || !['cognates', 'loanwords_and_patterns'].includes(cog.bridgeType) ||
        typeof cog.note !== 'string' || !cog.note.trim() ||
        !Array.isArray(cog.entries) || cog.entries.length < 8 || cog.entries.length > 10) {
      throw Error('Invalid L1 cognate bridge entry for ' + code);
    }
    const seenEng = new Set();
    for (const e of cog.entries) {
      if (!e || typeof e.english !== 'string' || !e.english.trim() ||
          typeof e.homeForm !== 'string' || !e.homeForm.trim() ||
          typeof e.meaningTip !== 'string' || !e.meaningTip.trim()) {
        throw Error('Invalid L1 cognate row for ' + code);
      }
      const key = e.english.trim().toLowerCase();
      if (seenEng.has(key)) throw Error('Duplicate L1 cognate word ' + e.english + ' for ' + code);
      seenEng.add(key);
    }
  }
  return lb;
}

function validateVocabFlashcards(vf) {
  if (!vf || typeof vf.title !== 'string' || !vf.title.trim() || !Array.isArray(vf.cards) || vf.cards.length !== 60) {
    throw Error('Expected 60 track vocabulary flashcards in track_vocab_flashcards.json.');
  }
  const serialized = JSON.stringify(vf);
  if (/https?:\/\/|<\/script|\beval\s*\(|\bFunction\s*\(|\sstyle\s*=|\.innerHTML\b|\.outerHTML\s*=|\.insertAdjacentHTML\b|SpeechRecognition|localStorage|sessionStorage|indexedDB|document\.cookie|XMLHttpRequest|WebSocket|sendBeacon|\bfetch\(/i.test(serialized)) {
    throw Error('track_vocab_flashcards.json violated security/privacy/offline invariant.');
  }
  const tracks = ['hiset', 'casas', 'uscis', 'cna', 'cdl', 'diglit'];
  const trackCounts = Object.fromEntries(tracks.map(t => [t, 0]));
  const ids = new Set();
  for (const c of vf.cards) {
    if (!c || typeof c.id !== 'string' || !/^vocab-(?:hiset|casas|uscis|cna|cdl|diglit)-(?:0[1-9]|10)$/.test(c.id) ||
        ids.has(c.id) || !tracks.includes(c.track) || !c.id.startsWith('vocab-' + c.track + '-') ||
        typeof c.term !== 'string' || !c.term.trim() ||
        typeof c.plainDef !== 'string' || !c.plainDef.trim() ||
        typeof c.example !== 'string' || !c.example.trim() ||
        typeof c.tip !== 'string' || !c.tip.trim() ||
        typeof c.audioText !== 'string' || !c.audioText.trim()) {
      throw Error('Invalid vocabulary flashcard ' + String(c && c.id));
    }
    ids.add(c.id);
    trackCounts[c.track] += 1;
  }
  for (const tr of tracks) {
    if (trackCounts[tr] !== 10) throw Error('Expected 10 vocabulary flashcards for track ' + tr + ', got ' + trackCounts[tr]);
  }
  return vf;
}

function validateCareerResumeTemplates(rt) {
  const expectedIds = ['healthcare_cna', 'hospitality_food', 'trades_cdl_warehouse', 'office_childcare_retail'];
  if (!rt || typeof rt.title !== 'string' || !rt.title.trim() ||
      typeof rt.disclaimer !== 'string' || !rt.disclaimer.trim() ||
      !Array.isArray(rt.industries) || rt.industries.length !== 4) {
    throw Error('Expected 4 Maine career resume industries in career_resume_templates.json.');
  }
  const serialized = JSON.stringify(rt);
  if (/https?:\/\/|<\/script|\beval\s*\(|\bFunction\s*\(|\sstyle\s*=|\.innerHTML\b|\.outerHTML\s*=|\.insertAdjacentHTML\b|SpeechRecognition|localStorage|sessionStorage|indexedDB|document\.cookie|XMLHttpRequest|WebSocket|sendBeacon|\bfetch\(/i.test(serialized)) {
    throw Error('career_resume_templates.json violated security/privacy/offline invariant.');
  }
  const ids = new Set();
  for (const ind of rt.industries) {
    const cl = ind && ind.coverLetter;
    if (!ind || typeof ind.id !== 'string' || !expectedIds.includes(ind.id) || ids.has(ind.id) ||
        typeof ind.label !== 'string' || !ind.label.trim() ||
        typeof ind.summaryTemplate !== 'string' || !ind.summaryTemplate.trim() ||
        !Array.isArray(ind.coreSkills) || ind.coreSkills.length !== 8 || ind.coreSkills.some(s => typeof s !== 'string' || !s.trim()) ||
        !Array.isArray(ind.actionBullets) || ind.actionBullets.length !== 8 || ind.actionBullets.some(s => typeof s !== 'string' || !s.trim()) ||
        !Array.isArray(ind.transferablePrompts) || ind.transferablePrompts.length !== 4 || ind.transferablePrompts.some(s => typeof s !== 'string' || !s.trim()) ||
        !cl || typeof cl.opening !== 'string' || !cl.opening.trim() ||
        typeof cl.body !== 'string' || !cl.body.trim() ||
        typeof cl.closing !== 'string' || !cl.closing.trim()) {
      throw Error('Invalid Maine career resume template industry ' + String(ind && ind.id));
    }
    ids.add(ind.id);
  }
  return rt;
}

function validateCasasListening(cl) {
  if (!cl || typeof cl.title !== 'string' || !cl.title.trim() ||
      typeof cl.disclaimer !== 'string' || !cl.disclaimer.trim() ||
      !Array.isArray(cl.items) || cl.items.length !== 24) {
    throw Error('Expected 24 CASAS Listening STEPS items in casas_listening_steps.json.');
  }
  const serialized = JSON.stringify(cl);
  if (/https?:\/\/|<\/script|\beval\s*\(|\bFunction\s*\(|\sstyle\s*=|\.innerHTML\b|\.outerHTML\s*=|\.insertAdjacentHTML\b|SpeechRecognition|localStorage|sessionStorage|indexedDB|document\.cookie|XMLHttpRequest|WebSocket|sendBeacon|\bfetch\(/i.test(serialized)) {
    throw Error('casas_listening_steps.json violated security/privacy/offline invariant.');
  }
  const eflCounts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 };
  const ids = new Set();
  for (const it of cl.items) {
    if (!it || typeof it.id !== 'string' || !/^casas-listen-(?:0[1-9]|1\d|2[0-4])$/.test(it.id) || ids.has(it.id) ||
        !Number.isInteger(it.eflLevel) || it.eflLevel < 1 || it.eflLevel > 6 ||
        typeof it.context !== 'string' || !it.context.trim() ||
        typeof it.speakerRole !== 'string' || !it.speakerRole.trim() ||
        typeof it.transcript !== 'string' || !it.transcript.trim() ||
        typeof it.audioText !== 'string' || !it.audioText.trim() ||
        typeof it.prompt !== 'string' || !it.prompt.trim() ||
        !Array.isArray(it.choices) || it.choices.length !== 4 || new Set(it.choices).size !== 4 ||
        it.choices.some(c => typeof c !== 'string' || !c.trim()) ||
        !Number.isInteger(it.answerIndex) || it.answerIndex < 0 || it.answerIndex > 3 ||
        typeof it.rationale !== 'string' || !it.rationale.trim()) {
      throw Error('Invalid CASAS Listening STEPS item ' + String(it && it.id));
    }
    validateChoiceRationales(it.choiceRationales, 4, 'CASAS listening ' + it.id);
    ids.add(it.id);
    eflCounts[it.eflLevel] += 1;
  }
  for (const lvl of [1, 2, 3, 4, 5, 6]) {
    if (eflCounts[lvl] !== 4) throw Error('Expected 4 CASAS Listening items for EFL ' + lvl + ', got ' + eflCounts[lvl]);
  }
  return cl;
}

function validateHisetLabs(hl) {
  if (!hl || typeof hl.title !== 'string' || !hl.title.trim() ||
      typeof hl.disclaimer !== 'string' || !hl.disclaimer.trim() ||
      !Array.isArray(hl.labs) || hl.labs.length !== 12) {
    throw Error('Expected 12 HiSET Science & Social labs in hiset_science_social_lab.json.');
  }
  const serialized = JSON.stringify(hl);
  if (/https?:\/\/|<\/script|\beval\s*\(|\bFunction\s*\(|\sstyle\s*=|\.innerHTML\b|\.outerHTML\s*=|\.insertAdjacentHTML\b|SpeechRecognition|localStorage|sessionStorage|indexedDB|document\.cookie|XMLHttpRequest|WebSocket|sendBeacon|\bfetch\(/i.test(serialized)) {
    throw Error('hiset_science_social_lab.json violated security/privacy/offline invariant.');
  }
  const subjCounts = { science: 0, social: 0 };
  const labIds = new Set();
  const qIds = new Set();
  let totalQ = 0;
  for (const lab of hl.labs) {
    if (!lab || typeof lab.id !== 'string' || !/^hiset-lab-(?:0[1-9]|1[0-2])$/.test(lab.id) || labIds.has(lab.id) ||
        !['science', 'social'].includes(lab.subject) ||
        typeof lab.title !== 'string' || !lab.title.trim() ||
        typeof lab.context !== 'string' || !lab.context.trim() ||
        !['bar', 'line', 'table', 'experiment'].includes(lab.chartType) ||
        !lab.chartData || typeof lab.chartData !== 'object' ||
        typeof lab.caption !== 'string' || !lab.caption.trim() ||
        typeof lab.audioText !== 'string' || !lab.audioText.trim() ||
        !Array.isArray(lab.questions) || lab.questions.length !== 2) {
      throw Error('Invalid HiSET Science/Social lab ' + String(lab && lab.id));
    }
    const cd = lab.chartData;
    if (lab.chartType === 'bar' || lab.chartType === 'line') {
      if (!Array.isArray(cd.labels) || !cd.labels.length || !Array.isArray(cd.series) || !cd.series.length ||
          cd.series.some(s => !s || typeof s.name !== 'string' || !Array.isArray(s.values) || s.values.length !== cd.labels.length || s.values.some(v => typeof v !== 'number' || !Number.isFinite(v)))) {
        throw Error('Invalid bar/line chartData in ' + lab.id);
      }
    } else if (lab.chartType === 'table') {
      if (!Array.isArray(cd.headers) || !cd.headers.length || !Array.isArray(cd.rows) || !cd.rows.length ||
          cd.rows.some(r => !Array.isArray(r) || r.length !== cd.headers.length)) {
        throw Error('Invalid table chartData in ' + lab.id);
      }
    } else if (lab.chartType === 'experiment') {
      for (const k of ['hypothesis', 'independentVar', 'dependentVar', 'controlGroup', 'experimentalGroup', 'results']) {
        if (typeof cd[k] !== 'string' || !cd[k].trim()) throw Error('Missing experiment field ' + k + ' in ' + lab.id);
      }
    }
    lab.questions.forEach((q, idx) => {
      const expectedId = lab.id + '-q' + (idx + 1);
      if (!q || q.id !== expectedId || qIds.has(q.id) ||
          typeof q.prompt !== 'string' || !q.prompt.trim() ||
          !Array.isArray(q.choices) || q.choices.length !== 4 || new Set(q.choices).size !== 4 ||
          q.choices.some(c => typeof c !== 'string' || !c.trim()) ||
          !Number.isInteger(q.answerIndex) || q.answerIndex < 0 || q.answerIndex > 3 ||
          typeof q.rationale !== 'string' || !q.rationale.trim()) {
        throw Error('Invalid HiSET lab question ' + String(q && q.id));
      }
      validateChoiceRationales(q.choiceRationales, 4, 'HiSET lab ' + q.id);
      qIds.add(q.id);
      totalQ += 1;
    });
    labIds.add(lab.id);
    subjCounts[lab.subject] += 1;
  }
  if (subjCounts.science !== 6 || subjCounts.social !== 6 || totalQ !== 24) {
    throw Error('Expected 6 science, 6 social labs, and 24 questions in hiset_science_social_lab.json.');
  }
  return hl;
}

function validatePpsParentBridge(pb) {
  if (!pb || typeof pb.title !== 'string' || !pb.title.trim() ||
      typeof pb.disclaimer !== 'string' || !pb.disclaimer.trim() ||
      !pb.campusPortal || !pb.classroomMessaging) {
    throw Error('Invalid root structure in pps_parent_bridge.json.');
  }
  const serialized = JSON.stringify(pb);
  if (/https?:\/\/|<\/script|\beval\s*\(|\bFunction\s*\(|\sstyle\s*=|\.innerHTML\b|\.outerHTML\s*=|\.insertAdjacentHTML\b|SpeechRecognition|localStorage|sessionStorage|indexedDB|document\.cookie|XMLHttpRequest|WebSocket|sendBeacon|\bfetch\(/i.test(serialized)) {
    throw Error('pps_parent_bridge.json violated security/privacy/offline invariant.');
  }
  const cp = pb.campusPortal;
  if (typeof cp.studentLabel !== 'string' || !cp.studentLabel.trim() ||
      !Array.isArray(cp.attendance) || cp.attendance.length !== 4 ||
      !Array.isArray(cp.grades) || cp.grades.length !== 4 ||
      !cp.schoolInfo || typeof cp.schoolInfo.busRoute !== 'string' || !cp.schoolInfo.busRoute.trim() ||
      typeof cp.schoolInfo.nursePhone !== 'string' || !cp.schoolInfo.nursePhone.trim() ||
      typeof cp.schoolInfo.officeHours !== 'string' || !cp.schoolInfo.officeHours.trim() ||
      !Array.isArray(cp.tasks) || cp.tasks.length !== 6) {
    throw Error('Invalid campusPortal structure in pps_parent_bridge.json.');
  }
  const cm = pb.classroomMessaging;
  if (!Array.isArray(cm.scenarios) || cm.scenarios.length !== 5) {
    throw Error('Expected 5 classroomMessaging scenarios in pps_parent_bridge.json.');
  }
  const ids = new Set();
  for (const t of cp.tasks) {
    if (!t || typeof t.id !== 'string' || !t.id.trim() || ids.has(t.id) ||
        typeof t.prompt !== 'string' || !t.prompt.trim() ||
        !Array.isArray(t.choices) || t.choices.length !== 4 || new Set(t.choices).size !== 4 ||
        t.choices.some(c => typeof c !== 'string' || !c.trim()) ||
        !Number.isInteger(t.answerIndex) || t.answerIndex < 0 || t.answerIndex > 3 ||
        typeof t.rationale !== 'string' || !t.rationale.trim()) {
      throw Error('Invalid PPS campusPortal task ' + String(t && t.id));
    }
    validateChoiceRationales(t.choiceRationales, 4, 'PPS campus task ' + t.id);
    ids.add(t.id);
  }
  for (const s of cm.scenarios) {
    if (!s || typeof s.id !== 'string' || !s.id.trim() || ids.has(s.id) ||
        typeof s.context !== 'string' || !s.context.trim() ||
        typeof s.teacherNote !== 'string' || !s.teacherNote.trim() ||
        typeof s.prompt !== 'string' || !s.prompt.trim() ||
        !Array.isArray(s.choices) || s.choices.length !== 4 || new Set(s.choices).size !== 4 ||
        s.choices.some(c => typeof c !== 'string' || !c.trim()) ||
        !Number.isInteger(s.answerIndex) || s.answerIndex < 0 || s.answerIndex > 3 ||
        typeof s.rationale !== 'string' || !s.rationale.trim()) {
      throw Error('Invalid PPS classroomMessaging scenario ' + String(s && s.id));
    }
    validateChoiceRationales(s.choiceRationales, 4, 'PPS classroom scenario ' + s.id);
    ids.add(s.id);
  }
  return pb;
}

// Keep the reader and reflow controls inside the one-file, hash-pinned page.
// Only the browser preference fallback is omitted. The page provides a
// session-only quiet toggle and listens for the host's UDL events.
function embeddedReader() {
  const read = file => fs.readFileSync(path.join(root, file), 'utf8').replace(/\r\n/g, '\n');
  const source = read('packets_guided_reader.js');
  const start = source.indexOf('      var st = root && root.localStorage;');
  const end = source.indexOf('    } catch (_) {}', start);
  if (start < 0 || end <= start || !source.slice(start, end).includes("st.getItem('allo_sr_quiet_mode')")) {
    throw Error('Review Guided Reader preference fallback before embedding it in PAE.');
  }
  const withoutPrefs = source.slice(0, start) + source.slice(end);
  const js = withoutPrefs.replace(/\bfunction\s*\(/g, 'function guidedReaderAction(');
  return { js, css: read('packets-guided-reader.css') };
}
function buildPaeStudy() {
  const manifest = JSON.parse(fs.readFileSync(path.join(root, 'test_prep/pack_manifest.json'), 'utf8'));
  const bank = loadVerifiedPacks(manifest, tracks);
  const credentials = loadVerifiedPacks(manifest, credentialTracks);
  const civics = validateCivics(JSON.parse(source('civics.json')));
  const civicsEditions = require('./pae-study/civics_editions.cjs').buildCivicsEditions(civics);
  const esol = validateEsol(JSON.parse(source('esol_workforce.json')));
  const diglit = validateDigLit(JSON.parse(source('digital_literacy.json')));
  const i18n = validateI18n(JSON.parse(source('ui_i18n.json')));
  for (const code of i18n.order) {
    const texts = JSON.parse(source('bridge/' + code + '.json'));
    Object.assign(i18n.languages[code].strings, {
      returnGuided: texts.guide, clearAll: texts.clearAll, oldVersion: texts.oldVersion, missing: texts.missing,
      offlineHomeSaveBtn: texts.download + ' · ' + texts.library,
      offlineHomeHint: texts.audioPack, offlineHomeReady: texts.ready,
      offlineGuideName: texts.guide,
      offlineChecking: texts.checking
    });
  }
  const casasDocs = validateCasasDocs(JSON.parse(source('casas_authentic_docs.json')));
  const uscisPrep = validateUscisPrep(JSON.parse(source('uscis_english_n400.json')));
  const nmrc = validateNmrc(JSON.parse(source('nmrc_interview.json')));
  const hisetWriting = validateHisetWriting(JSON.parse(source('hiset_writing.json')));
  const esolRoleplays = validateEsolRoleplays(JSON.parse(source('esol_roleplays.json')));
  const phrasebook = validatePhrasebook(JSON.parse(source('phrasebook_12lang.json')));
  const diglitSandboxes = validateDigLitSandboxes(JSON.parse(source('diglit_sandboxes.json')));
  const workforceSpecials = validateWorkforceSpecials(JSON.parse(source('workforce_specials.json')));
  const prelitPhonics = validatePrelitPhonics(JSON.parse(source('preliterate_phonics.json')));
  const diagnosticTvm = validateDiagnosticAndTvm(JSON.parse(source('diagnostic_and_tvm.json')));
  const waitlistWelcome = validateWaitlistWelcome(JSON.parse(source('waitlist_welcome_12lang.json')));
  const casasPractice = validateCasasPractice(JSON.parse(source('casas_steps_goals_practice.json')));
  const hisetWorkforceTools = validateHisetWorkforceTools(JSON.parse(source('hiset_workforce_tools.json')));
  const guidedPaths = validateGuidedPaths(JSON.parse(source('guided_learning_paths.json')));
  const domainLessons = validateDomainLessons(JSON.parse(source('domain_mini_lessons.json')), [...bank, ...credentials]);
  const esolLab = validateEsolLab(JSON.parse(source('esol_pronunciation_grammar.json')));
  const readAlongStories = validateReadAlongStories(JSON.parse(source('read_along_stories.json')));
  const l1Bridge = validateL1Bridge(JSON.parse(source('l1_phonology_cognates.json')), esolLab);
  const vocabFlashcards = validateVocabFlashcards(JSON.parse(source('track_vocab_flashcards.json')));
  const careerResumeTemplates = validateCareerResumeTemplates(JSON.parse(source('career_resume_templates.json')));
  const casasListening = validateCasasListening(JSON.parse(source('casas_listening_steps.json')));
  const hisetLabs = validateHisetLabs(JSON.parse(source('hiset_science_social_lab.json')));
  const ppsParentBridge = validatePpsParentBridge(JSON.parse(source('pps_parent_bridge.json')));
  // Use the bundled Kazuhiko Arase encoder (MIT), excluding its HTML/image
  // renderers. The study library draws its own accessible SVG from the matrix.
  const qr = fs.readFileSync(path.join(root, 'qrcode.js'), 'utf8').replace(/\r\n/g, '\n')
    .replace(/_this\.createTableTag = [\s\S]*?(?=return _this;)/, '')
    .replace(/^\s*\/\/.*https?:\/\/.*$/gm, '');
  const reader = embeddedReader();
  const { transformSync } = require('esbuild');
  const sourceScript = [qr, source('bridge/recording.js'), source('study_v4_addons.js'), source('study_v4_guided_paths.js'), source('study.js'), reader.js].join('\n\n');
  const sourceStyles = [source('study.css'), source('study_v4_mobile.css'), reader.css].join('\n\n');
  // Preserve the exact media queries and selectors used for touch, focus
  // and print. Compact whitespace without changing their browser targets.
  const styles = transformSync(sourceStyles, {
    loader: 'css', minifyWhitespace: true, charset: 'utf8', legalComments: 'none'
  }).code;
  // Keep the offline study library small while checking both raw sources
  // and the shipped minified output against every security/offline invariant.
  // Escape literal <style>/</style> tags that esbuild constant-folds from
  // '<' + 'style>' so inline <style>/<script> CSP scanners never split the JS.
  const script = transformSync(sourceScript, {
    target: 'es2020', minify: true, charset: 'utf8', legalComments: 'none'
  }).code.replace(/<(\/?style\b)/gi, '\\u003c$1');
  const unsafeSinkRe = /\sstyle\s*=|\.innerHTML\b|\.outerHTML\s*=|\.insertAdjacentHTML\b/i;
  const privacyOfflineRe = /SpeechRecognition|localStorage|sessionStorage|indexedDB|document\.cookie|XMLHttpRequest|WebSocket|sendBeacon|<script[^>]+src=|\bfetch\(/i;
  for (const [label, cssText, jsText] of [['source', sourceStyles, sourceScript], ['minified', styles, script]]) {
    if (/<\/script/i.test(jsText) || /<\/?style\b/i.test(jsText) || /<\/style/i.test(cssText)) {
      throw Error('Unsafe inline tag in PAE ' + label + '.');
    }
    if (/\beval\s*\(|\bFunction\s*\(/.test(jsText) || /https?:\/\//i.test(jsText)) {
      throw Error('PAE study.js (' + label + ') violated security/offline invariant (no eval, Function, or external URLs).');
    }
    if (unsafeSinkRe.test(cssText) || unsafeSinkRe.test(jsText)) {
      throw Error('PAE ' + label + ' does not allow inline style attributes or DOM injection sinks.');
    }
    if (privacyOfflineRe.test(cssText) || privacyOfflineRe.test(jsText)) {
      throw Error('PAE ' + label + ' violated privacy/offline invariant (no browser storage, speech recognition, or external fetch/script).');
    }
  }
  if (/https?:\/\//i.test(styles)) {
    throw Error('PAE minified CSS violated offline invariant (no external URLs).');
  }
  const content = {
    bank, credentials, civics, civicsEditions, esol, diglit,
    i18n, casasDocs, uscisPrep, nmrc, hisetWriting,
    esolRoleplays, phrasebook, diglitSandboxes, workforceSpecials,
    prelitPhonics, diagnosticTvm,
    waitlistWelcome, casasPractice, hisetWorkforceTools, guidedPaths,
    domainLessons, esolLab, readAlongStories, l1Bridge,
    vocabFlashcards, careerResumeTemplates, casasListening, hisetLabs,
    ppsParentBridge,
  };
  content.extraBridgeAudio = buildExtraLibraryAudioMap(content);
  const libraryTemplate = source('study.html')
    .replace('__CSS_HASH__', digest(styles, 'base64')).replace('__JS_HASH__', digest(script, 'base64'))
    .replace('__CSS__', () => styles).replace('__JS__', () => script);
  const renderLibrary = offlineSizes => libraryTemplate.replace('__DATA__', () =>
    JSON.stringify({ ...content, offlineSizes }).replace(/</g, '\\u003c'));
  const { html, library, worker, prompts } = buildBridge(content, renderLibrary, digest);
  if (unsafeSinkRe.test(library)) {
    throw Error('PAE does not allow inline style attributes or DOM injection sinks.');
  }
  if (!library.includes("connect-src 'none'") || !library.includes("worker-src 'self'")) {
    throw Error("PAE offline bundle CSP must preserve connect-src 'none' and include worker-src 'self'.");
  }
  if (privacyOfflineRe.test(library)) {
    throw Error('PAE offline bundle violated privacy/offline invariant (no browser storage, speech recognition, or external fetch/script).');
  }
  if (!library.includes('<script id="pae-start" type="application/json">{}</script>') ||
      !library.includes('<meta name="referrer" content="no-referrer">')) {
    throw Error('PAE offline bundle must preserve the pae-start seed tag and no-referrer meta tag.');
  }
  return {
    html,
    sha256: digest(html),
    library,
    librarySha256: digest(library),
    files: { 'pae-study.html': html, 'pae-library.html': library, 'pae-offline-sw.js': worker, 'pae_bridge_audio/manifest.json': prompts },
    tracks: bank.map(({ id, title, version, sha256 }) => ({ id, title, version, sha256 })),
    credentialTracks: credentials.map(({ id, title, version, sha256 }) => ({ id, title, version, sha256 })),
  };
}

if (require.main === module) {
  const args = process.argv.slice(2);
  if (args.some(arg => arg !== '--check')) throw Error('Usage: node dev-tools/build_pae_study.cjs [--check]');
  const { files, html, library } = buildPaeStudy();
  for (const [name, bytes] of Object.entries(files)) {
    if (args.includes('--check')) {
      for (const folder of ['', 'desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build']) {
        if (fs.existsSync(path.join(root, folder)) && fs.readFileSync(path.join(root, folder, name), 'utf8') !== bytes) {
          throw Error(name + ' needs a rebuild or mirror in ' + (folder || 'root'));
        }
      }
    } else {
      writeGeneratedFile(path.join(root, name), bytes);
    }
  }
  console.log('PAE Waitlist Bridge ' + (args.includes('--check') ? 'verified' : 'built') +
    ' · 16 guided languages · 6 goals · guided ' + Buffer.byteLength(html) + ' bytes · full library ' + Buffer.byteLength(library) + ' bytes');
}

module.exports = { buildPaeStudy };
