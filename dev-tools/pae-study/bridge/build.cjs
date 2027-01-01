'use strict';

const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '../../..');
const source = name => fs.readFileSync(path.join(__dirname, name), 'utf8').replace(/\r\n/g, '\n');
const json = value => JSON.stringify(value).replace(/</g, '\\u003c');
const recorded = ['en', 'pt', 'fr', 'ar', 'so', 'sw', 'es', 'ht', 'vi', 'zh', 'ln', 'rw'];
const extraLanguages = ['km', 'rn', 'ps', 'fa'];
const startOrder = [...recorded, ...extraLanguages];
// A cut-out interpreter request needs a label an English-speaking reader
// can recognize after the sheet heading has been removed.
const englishNames = { en:'English', pt:'Portuguese', fr:'French', ar:'Arabic', so:'Somali', sw:'Swahili',
  es:'Spanish', ht:'Haitian Creole', vi:'Vietnamese', zh:'Chinese', ln:'Lingala', rw:'Kinyarwanda',
  km:'Khmer', rn:'Kirundi', ps:'Pashto', fa:'Persian' };
const spoken = ['language', 'goal', 'helpText', 'say', 'intro', 'picture', 'word', 'letter', 'reply', 'check', 'good',
  'again', 'done', 'continue', 'english', 'school', 'citizen', 'drive', 'health', 'job', 'next', 'finish',
  'audioTest', 'audioPlayed', 'audioTips', 'revisitNote', 'privacy', 'personal', 'evidence', 'download', 'verify', 'guest', 'ready',
  'libraryOffline', 'offlineInvite', 'unmute', 'checking', 'reviewLater', 'lab', 'privacyNotice', 'quietText', 'private', 'remember', 'largeText', 'highContrast', 'nightMode'];
// All 45 UI spoken keys (excluding cards.intro, whose UI title uses startintro)
// are recorded across all 15 non-English languages.
const spokenLocal = spoken.filter(key => key !== 'intro');

function loadBridgeContent() {
  const readStudy = name => JSON.parse(fs.readFileSync(path.join(root, 'dev-tools/pae-study', name), 'utf8'));
  const manifest = JSON.parse(fs.readFileSync(path.join(root, 'test_prep/pack_manifest.json'), 'utf8'));
  const loadTrack = (id, title) => {
    const entry = manifest.entries.find(e => e.id === id);
    if (!entry) throw Error('Missing pack entry in pack_manifest.json: ' + id);
    const pack = JSON.parse(fs.readFileSync(path.join(root, entry.packUrl), 'utf8'));
    return { id, title, items: pack.items };
  };
  return {
    civics: readStudy('civics.json'),
    phrasebook: readStudy('phrasebook_12lang.json'),
    prelitPhonics: readStudy('preliterate_phonics.json'),
    esol: readStudy('esol_workforce.json'),
    esolRoleplays: readStudy('esol_roleplays.json'),
    uscisPrep: readStudy('uscis_english_n400.json'),
    workforceSpecials: readStudy('workforce_specials.json'),
    casasDocs: readStudy('casas_authentic_docs.json'),
    casasPractice: readStudy('casas_steps_goals_practice.json'),
    diagnosticTvm: readStudy('diagnostic_and_tvm.json'),
    hisetWriting: readStudy('hiset_writing.json'),
    nmrc: readStudy('nmrc_interview.json'),
    diglit: readStudy('digital_literacy.json'),
    hisetWorkforceTools: readStudy('hiset_workforce_tools.json'),
    domainLessons: readStudy('domain_mini_lessons.json'),
    esolLab: readStudy('esol_pronunciation_grammar.json'),
    readAlongStories: readStudy('read_along_stories.json'),
    vocabFlashcards: readStudy('track_vocab_flashcards.json'),
    casasListening: readStudy('casas_listening_steps.json'),
    hisetLabs: readStudy('hiset_science_social_lab.json'),
    ppsParentBridge: readStudy('pps_parent_bridge.json'),
    i18n: readStudy('ui_i18n.json'),
    bank: [
      loadTrack('hiset-complete-foundation-pilot', 'HiSET'),
      loadTrack('casas-nrs-efl-foundation-pilot', 'CASAS'),
      loadTrack('uscis-citizenship-foundation-pilot', 'USCIS')
    ],
    credentials: [
      loadTrack('maine-cna-medical-foundation-pilot', 'Maine CNA'),
      loadTrack('maine-driver-cdl-b-foundation-pilot', 'Driver & CDL-B'),
      loadTrack('accuplacer-college-transitions-foundation-pilot', 'ACCUPLACER')
    ]
  };
}

function prepareBridgeData(content) {
  const data = content || loadBridgeContent();
  const course = require('./curriculum.cjs')(data);
  const extra = JSON.parse(source('extra-glosses.json'));
  const pageReaderLabels = JSON.parse(source('page-reader.json'));
  const ui = {};
  const languages = startOrder.map(code => {
    const locale = data.i18n.languages[code] || extra[code];
    const strings = JSON.parse(source(code + '.json'));
    const [stepReader, stepFind] = pageReaderLabels[code] || [];
    Object.assign(strings, { stepReader, stepFind });
    const keys = Object.keys(ui.en || strings);
    if (Object.keys(strings).length !== keys.length || keys.some(k => typeof strings[k] !== 'string' || !strings[k].trim())) {
      throw Error('Incomplete PAE bridge translations in ' + code);
    }
    ui[code] = strings;
    if (extra[code]) {
      for (const [key, card] of Object.entries(course.cards)) {
        if (!card.meaning) continue;
        const gloss = extra[code].meaning[key];
        if (!gloss?.trim()) throw Error('Missing ' + code + ' gloss for ' + key);
        card.meaning[code] = gloss;
      }
    }
    const libraryRecorded = recorded.includes(code);
    const extraAudio = extraLanguages.includes(code);
    const previewAudio = libraryRecorded
      ? 'pae_multilingual_audio/' + code + '/pb-pol-09.mp3'
      : 'pae_bridge_audio/' + code + '/card-pol-09.mp3';
    return {
      code, name: locale.nativeName || locale.name, englishName: englishNames[code], dir: locale.dir,
      recorded: true, libraryRecorded, extraAudio, librarySupported: true, previewAudio,
      stories: data.i18n.languages[code].strings.findStories,
      typing: data.i18n.languages[code].strings.findTyping,
      clinicForm: data.i18n.languages[code].strings.formsClinicTab,
      ...(extra[code]?.libraryNote ? { libraryNote: extra[code].libraryNote } : {}),
      voiceNote: extra[code]?.voiceNote
    };
  });
  for (const [key, card] of Object.entries(course.cards)) {
    if (card.meaning) card.extraNative = 'pae_bridge_audio/@/card-' + key + '.mp3';
  }
  const desired = [];
  const seenIds = new Set();
  const seenFiles = new Set();
  const addClip = (id, file, lang, text, category, core = 1) => {
    if (!id || seenIds.has(id) || !/^(?:[a-z]{2}\/)?[a-z0-9_-]+\.mp3$/.test(file) || seenFiles.has(file) ||
        !startOrder.includes(lang) || typeof text !== 'string' || !text.trim() || (core !== 0 && core !== 1)) {
      throw Error('Invalid desired bridge clip ' + String(id) + ' (' + String(file) + ')');
    }
    seenIds.add(id);
    seenFiles.add(file);
    desired.push({ id, file, lang, text, category, core });
  };
  for (const key of spoken) {
    const text = key === 'intro' ? course.cards.intro.en : ui.en[key];
    addClip(key, key.toLowerCase() + '.mp3', 'en', text, 'ui-en', 1);
  }
  addClip('startintro', 'startintro.mp3', 'en', ui.en.intro, 'ui-en', 1);
  addClip('trip', 'trip.mp3', 'en', course.cards.trip.en, 'ui-en', 1);
  // Numbers and words must be audible even on a phone with no English voice.
  // Index by the answer, never the shuffled position of a button.
  const replies = new Set(Object.values(course.sets).flatMap(set => set.options.filter(label => !label.startsWith('@'))));
  course.answerClips = {};
  for (const [key, [label, transcript]] of Object.entries(JSON.parse(source('answer-clips.json')))) {
    if (!/^answer-[0-9]{2}$/.test(key) || !replies.delete(label) || !transcript) throw Error('Unknown spoken choice ' + key);
    course.answerClips[label] = key;
    addClip(key, key + '.mp3', 'en', transcript, 'answer', 1);
  }
  if (replies.size) throw Error('Missing spoken choices: ' + [...replies].join(', '));
  for (const set of Object.values(course.sets)) {
    if (set.audio) {
      const id = path.basename(set.audio, '.mp3');
      addClip(id, id + '.mp3', 'en', set.prompt, 'prompt', 1);
    }
    if (set.questionAudio) {
      const id = path.basename(set.questionAudio, '.mp3');
      addClip(id, id + '.mp3', 'en', set.question, 'question', 1);
    }
  }
  // Keep existing exam recordings available to full-library installations.
  // Short lessons now reuse their own model phrase, so a first-time learner
  // need not download these unrelated exam questions with the guided pack.
  for (const number of ['032', '028', '035', '047', '018', '043', '068', '087', '091', '086', '088']) {
    const id = 'hiset-' + number;
    const item = data.bank.find(track => track.title === 'HiSET').items.find(row => row.id === id);
    addClip('ch-' + id, 'ch-' + id + '.mp3', 'en', item.prompt, 'challenge', 0);
  }
  for (const id of ['sign-school', 'sign-yield', 'sign-speed-35']) {
    const row = data.workforceSpecials.roadSigns.find(item => item.id === id);
    addClip('ch-' + id, 'ch-' + id + '.mp3', 'en', row.quiz.prompt, 'challenge', 0);
  }
  for (const list of Object.values(course.challenge)) {
    for (const row of list) {
      if (row.audio && row.audio.startsWith('pae_bridge_audio/ch-')) {
        const id = path.basename(row.audio, '.mp3');
        addClip(id, id + '.mp3', 'en', row.prompt, 'challenge', 1);
      }
    }
  }
  for (const code of startOrder.slice(1)) {
    for (const key of spokenLocal) {
      addClip(code + '/' + key, code + '/' + key.toLowerCase() + '.mp3', code, ui[code][key], 'ui-local', 1);
    }
    addClip(code + '/startintro', code + '/startintro.mp3', code, ui[code].intro, 'ui-local', 1);
  }
  for (const code of extraLanguages) {
    for (const [key, card] of Object.entries(course.cards)) {
      if (!card.meaning) continue;
      addClip(code + '/card-' + key, code + '/card-' + key + '.mp3', code, card.meaning[code], 'card-local', 1);
    }
  }
  // Library-only USCIS Civics (100) and N-400 Officer prompts (18): core = 0, locale = ''
  // so guided offline downloads add zero bytes while full library downloads cache them offline.
  if (!Array.isArray(data.civics) || data.civics.length !== 100 || !Array.isArray(data.uscisPrep?.n400Practice) || data.uscisPrep.n400Practice.length !== 18) {
    throw Error('Expected 100 civics questions and 18 N-400 officer prompts for library studio clips.');
  }
  for (const row of data.civics) {
    const pad3 = String(row.id).padStart(3, '0');
    addClip('uscis-civics-' + pad3, 'uscis-civics-' + pad3 + '.mp3', 'en', row.q, 'library-uscis-civics', 0);
  }
  for (const row of data.uscisPrep.n400Practice) {
    addClip('uscis-' + row.id, 'uscis-' + row.id + '.mp3', 'en', row.officerPrompt, 'library-uscis-n400', 0);
  }
  // Phase 4 library-only studio audio (core = 0):
  // 1) 168 remaining km/rn/ps/fa phrasebook (24) & pre-lit (18) clips (locale = lang)
  //    plus a complete 108-entry extraBridgeAudio lookup map for pae-library.html.
  const bridgePrelitMap = new Map();
  for (const [cardKey, card] of Object.entries(course.cards)) {
    if (card.native && card.native.startsWith('pae_prelit_audio/@/')) {
      bridgePrelitMap.set(path.basename(card.native, '.mp3'), cardKey);
    }
  }
  const extraBridgeAudio = {};
  for (const row of data.phrasebook.phrases) {
    const shortKey = row.id.replace(/^pb-/, '');
    if (course.cards[shortKey]?.meaning) {
      extraBridgeAudio[row.id] = './pae_bridge_audio/@/card-' + shortKey + '.mp3';
    } else {
      extraBridgeAudio[row.id] = './pae_bridge_audio/@/lib-' + row.id + '.mp3';
      for (const code of extraLanguages) {
        addClip(code + '/lib-' + row.id, code + '/lib-' + row.id + '.mp3', code, row.text[code], 'library-extra-pb', 0);
      }
    }
  }
  for (const row of [...data.prelitPhonics.sightWords, ...data.prelitPhonics.survivalSigns]) {
    const cardKey = bridgePrelitMap.get(row.audioId);
    if (cardKey) {
      extraBridgeAudio[row.id] = './pae_bridge_audio/@/card-' + cardKey + '.mp3';
    } else {
      extraBridgeAudio[row.id] = './pae_bridge_audio/@/lib-' + row.id + '.mp3';
      for (const code of extraLanguages) {
        addClip(code + '/lib-' + row.id, code + '/lib-' + row.id + '.mp3', code, row.translations[code], 'library-extra-prelit', 0);
      }
    }
  }
  // 2) 158 hands-free English library studio clips (core = 0, locale = ''):
  //    100 USCIS Civics answers + 18 Maine BMV Road Signs + 40 CASAS practice items.
  for (const row of data.civics) {
    const pad3 = String(row.id).padStart(3, '0');
    addClip('uscis-civics-ans-' + pad3, 'uscis-civics-ans-' + pad3 + '.mp3', 'en', row.a, 'library-uscis-civics-ans', 0);
  }
  if (!Array.isArray(data.workforceSpecials?.roadSigns) || data.workforceSpecials.roadSigns.length !== 18) {
    throw Error('Expected 18 Maine BMV road signs for library studio clips.');
  }
  for (const row of data.workforceSpecials.roadSigns) {
    addClip('bmv-' + row.id, 'bmv-' + row.id + '.mp3', 'en', row.name + '. ' + row.maineRule, 'library-bmv-sign', 0);
  }
  const casasItems = [
    ...(data.casasPractice?.forms?.formA?.items || []),
    ...(data.casasPractice?.forms?.formB?.items || [])
  ];
  if (casasItems.length !== 40) {
    throw Error('Expected 40 CASAS practice items for library studio clips.');
  }
  for (const row of casasItems) {
    const text = [row.stimulusTitle, ...(row.stimulusLines || []), row.prompt].filter(Boolean).join('. ');
    addClip('casas-prac-' + row.id, 'casas-prac-' + row.id + '.mp3', 'en', text, 'library-casas-prac', 0);
  }
  // Phase 5 library-only English studio audio (core = 0, locale = ''):
  // 30 ESOL roleplay ideal spoken models + 18 USCIS N-400 sample safe responses +
  // 18 Maine CNA clinical math drills + 30 Diagnostic Pre/Post prompts + 6 HiSET Writing prompts.
  const rpModels = [];
  for (const rp of (data.esolRoleplays?.roleplays || [])) {
    for (const turn of (rp.turns || [])) {
      rpModels.push({ rpId: rp.id, turnId: turn.turnId, text: turn.idealSpokenModel });
    }
  }
  if (rpModels.length !== 30) {
    throw Error('Expected 30 ESOL roleplay ideal spoken models for library studio clips.');
  }
  for (const row of rpModels) {
    const id = 'rp-model-' + row.rpId + '-' + row.turnId;
    addClip(id, id + '.mp3', 'en', row.text, 'library-rp-model', 0);
  }
  for (const row of data.uscisPrep.n400Practice) {
    const id = 'uscis-ans-' + row.id;
    addClip(id, id + '.mp3', 'en', row.sampleSafeResponse, 'library-n400-ans', 0);
  }
  if (!Array.isArray(data.workforceSpecials?.clinicalMath) || data.workforceSpecials.clinicalMath.length !== 18) {
    throw Error('Expected 18 Maine CNA clinical math items for library studio clips.');
  }
  for (const row of data.workforceSpecials.clinicalMath) {
    const id = 'cna-math-' + row.id;
    const text = [row.scenario, row.prompt].filter(Boolean).join(' ');
    addClip(id, id + '.mp3', 'en', text, 'library-cna-math', 0);
  }
  const diagItems = [
    ...(data.diagnosticTvm?.diagnostic?.formA || []),
    ...(data.diagnosticTvm?.diagnostic?.formB || [])
  ];
  if (diagItems.length !== 30) {
    throw Error('Expected 30 Diagnostic Pre/Post prompts for library studio clips.');
  }
  for (const row of diagItems) {
    const id = 'diag-' + row.id;
    addClip(id, id + '.mp3', 'en', row.prompt, 'library-diag', 0);
  }
  if (!Array.isArray(data.hisetWriting?.prompts) || data.hisetWriting.prompts.length !== 6) {
    throw Error('Expected 6 HiSET Writing prompts for library studio clips.');
  }
  for (const row of data.hisetWriting.prompts) {
    const id = 'hiset-write-' + row.id;
    addClip(id, id + '.mp3', 'en', row.title + '. ' + row.promptQuestion, 'library-hiset-write', 0);
  }
  // Phase 6 library-only English studio audio (core = 0, locale = ''):
  // 24 NMRC interview sample answers + 14 Northstar Digital Literacy modules +
  // 20 Maine CNA timed exam questions + 20 Maine CDL-B timed exam questions.
  if (!Array.isArray(data.nmrc?.questions) || data.nmrc.questions.length !== 24) {
    throw Error('Expected 24 NMRC interview questions for library studio clips.');
  }
  for (const row of data.nmrc.questions) {
    const id = 'nmrc-ans-' + row.id;
    addClip(id, id + '.mp3', 'en', row.sampleAnswer, 'library-nmrc-ans', 0);
  }
  if (!Array.isArray(data.diglit?.modules) || data.diglit.modules.length !== 14) {
    throw Error('Expected 14 Northstar Digital Literacy modules for library studio clips.');
  }
  for (const row of data.diglit.modules) {
    const id = 'diglit-mod-' + row.id;
    addClip(id, id + '.mp3', 'en', row.title + '. ' + row.summary, 'library-diglit-mod', 0);
  }
  const cnaExamItems = data.hisetWorkforceTools?.timedCredentialExams?.maineCna?.items;
  if (!Array.isArray(cnaExamItems) || cnaExamItems.length !== 20) {
    throw Error('Expected 20 Maine CNA timed exam items for library studio clips.');
  }
  for (const row of cnaExamItems) {
    const id = 'cna-exam-' + row.id;
    addClip(id, id + '.mp3', 'en', row.prompt, 'library-cna-exam', 0);
  }
  const cdlExamItems = data.hisetWorkforceTools?.timedCredentialExams?.maineCdl?.items;
  if (!Array.isArray(cdlExamItems) || cdlExamItems.length !== 20) {
    throw Error('Expected 20 Maine CDL-B timed exam items for library studio clips.');
  }
  for (const row of cdlExamItems) {
    const id = 'cdl-exam-' + row.id;
    addClip(id, id + '.mp3', 'en', row.prompt, 'library-cdl-exam', 0);
  }
  // Phase 7 library-only English studio audio (core = 0, locale = ''):
  // 36 CASAS Authentic Document questions + 50 ESOL/Workforce module questions.
  const casasDocQuestions = [];
  for (const doc of (data.casasDocs?.documents || [])) {
    for (const q of (doc.questions || [])) {
      casasDocQuestions.push({ id: q.id, prompt: q.prompt });
    }
  }
  if (casasDocQuestions.length !== 36) {
    throw Error('Expected 36 CASAS authentic document questions for library studio clips.');
  }
  for (const q of casasDocQuestions) {
    const id = 'casas-doc-q-' + q.id;
    addClip(id, id + '.mp3', 'en', q.prompt, 'library-casas-doc-q', 0);
  }
  const esolQuestions = [];
  for (const mod of (data.esol?.modules || [])) {
    (mod.questions || []).forEach((q, idx) => {
      esolQuestions.push({ modId: mod.id, num: idx + 1, prompt: q.prompt });
    });
  }
  if (esolQuestions.length !== 50) {
    throw Error('Expected 50 ESOL/Workforce module questions for library studio clips.');
  }
  for (const row of esolQuestions) {
    const id = 'esol-q-' + row.modId + '-' + row.num;
    addClip(id, id + '.mp3', 'en', row.prompt, 'library-esol-q', 0);
  }
  // Phase 8 library-only English studio audio (core = 0, locale = ''):
  // 600 core & credential MCQ practice prompts (HiSET/CASAS/USCIS/CNA/CDL-B/ACCUPLACER) +
  // 70 Northstar Digital Literacy task prompts (14 modules x 5) +
  // 12 HiSET Writing source passages (6 prompts x Passage A & B).
  const mcqPrefixCategory = {
    hiset: 'library-mcq-hiset',
    casas: 'library-mcq-casas',
    uscis: 'library-mcq-uscis',
    cna: 'library-mcq-cna',
    cdl: 'library-mcq-cdl',
    acc: 'library-mcq-acc'
  };
  const mcqCounts = { hiset: 0, casas: 0, uscis: 0, cna: 0, cdl: 0, acc: 0 };
  for (const track of [...(data.bank || []), ...(data.credentials || [])]) {
    for (const item of (track?.items || [])) {
      const prefix = String(item?.id || '').split('-')[0];
      const category = mcqPrefixCategory[prefix];
      if (!category) throw Error('Unexpected MCQ track item id for library studio clip: ' + String(item?.id));
      const id = 'mcq-' + item.id;
      addClip(id, id + '.mp3', 'en', item.prompt, category, 0);
      mcqCounts[prefix] += 1;
    }
  }
  for (const [prefix, count] of Object.entries(mcqCounts)) {
    if (count !== 100) {
      throw Error('Expected 100 MCQ practice items for ' + prefix + ' library studio clips, got ' + count);
    }
  }
  const diglitTasks = [];
  for (const mod of (data.diglit?.modules || [])) {
    (mod.tasks || []).forEach((task, idx) => {
      diglitTasks.push({ modId: mod.id, num: idx + 1, prompt: task.prompt });
    });
  }
  if (diglitTasks.length !== 70) {
    throw Error('Expected 70 Northstar Digital Literacy task prompts for library studio clips.');
  }
  for (const row of diglitTasks) {
    const id = 'diglit-task-' + row.modId + '-' + row.num;
    addClip(id, id + '.mp3', 'en', row.prompt, 'library-diglit-task', 0);
  }
  const hisetPassages = [];
  for (const row of (data.hisetWriting?.prompts || [])) {
    for (const [prop, side, label] of [['passageA', 'a', 'Passage A'], ['passageB', 'b', 'Passage B']]) {
      const obj = row[prop];
      if (!obj || !Array.isArray(obj.paragraphs) || !obj.paragraphs.length) {
        throw Error('Missing HiSET writing passage ' + side + ' for ' + String(row.id));
      }
      const text = [label + '.', obj.stance, ...obj.paragraphs].filter(Boolean).join(' ');
      hisetPassages.push({ promptId: row.id, side, text });
    }
  }
  if (hisetPassages.length !== 12) {
    throw Error('Expected 12 HiSET Writing source passages for library studio clips.');
  }
  for (const row of hisetPassages) {
    const id = 'hiset-passage-' + row.promptId + '-' + row.side;
    addClip(id, id + '.mp3', 'en', row.text, 'library-hiset-passage', 0);
  }
  // Phase 10 library-only English studio audio (core = 0, locale = ''):
  // 25 LESLLA Survival Numeracy drills (5 categories x 5 items).
  const numeracyItems = data.prelitPhonics?.survivalNumeracy;
  if (!Array.isArray(numeracyItems) || numeracyItems.length !== 25) {
    throw Error('Expected 25 LESLLA survival numeracy drills for library studio clips.');
  }
  for (const row of numeracyItems) {
    const id = 'leslla-num-' + row.id;
    addClip(id, id + '.mp3', 'en', row.audioText, 'library-leslla-numeracy', 0);
  }
  // Phase 11 library-only English studio audio (core = 0, locale = ''):
  // 30 domain mini-lessons + 20 ESOL minimal pairs + 20 sentence builders + 25 workplace grammar cloze items.
  const domainLessons = data.domainLessons?.lessons;
  if (!Array.isArray(domainLessons) || domainLessons.length !== 30) {
    throw Error('Expected 30 domain mini-lessons for library studio clips.');
  }
  for (const row of domainLessons) {
    const id = 'lesson-' + row.domainId;
    addClip(id, id + '.mp3', 'en', row.audioText, 'library-domain-lesson', 0);
  }
  const minimalPairs = data.esolLab?.minimalPairs;
  if (!Array.isArray(minimalPairs) || minimalPairs.length !== 20) {
    throw Error('Expected 20 ESOL pronunciation minimal pairs for library studio clips.');
  }
  for (const row of minimalPairs) {
    const id = 'pron-' + row.id;
    addClip(id, id + '.mp3', 'en', row.audioText, 'library-pronunciation', 0);
  }
  const sentenceBuilder = data.esolLab?.sentenceBuilder;
  if (!Array.isArray(sentenceBuilder) || sentenceBuilder.length !== 20) {
    throw Error('Expected 20 ESOL sentence builder drills for library studio clips.');
  }
  for (const row of sentenceBuilder) {
    const id = 'esol-' + row.id;
    addClip(id, id + '.mp3', 'en', row.audioText, 'library-esol-sentence', 0);
  }
  const grammarCloze = data.esolLab?.grammarCloze;
  if (!Array.isArray(grammarCloze) || grammarCloze.length !== 25) {
    throw Error('Expected 25 ESOL workplace grammar cloze items for library studio clips.');
  }
  for (const row of grammarCloze) {
    const id = 'esol-' + row.id;
    addClip(id, id + '.mp3', 'en', row.audioText, 'library-esol-grammar', 0);
  }
  // Phase 12 library-only English studio audio (core = 0, locale = ''):
  // 12 Leveled Read-Along Portland Stories (EFL 1-4, 3 per level).
  const readAlong = data.readAlongStories?.stories;
  if (!Array.isArray(readAlong) || readAlong.length !== 12) {
    throw Error('Expected 12 Read-Along Portland stories for library studio clips.');
  }
  for (const row of readAlong) {
    addClip(row.id, row.id + '.mp3', 'en', row.audioText, 'library-read-along', 0);
  }
  // Phase 15 library-only English studio audio (core = 0, locale = ''):
  // 60 Track Vocabulary Flashcards (10 terms x 6 tracks).
  const vocabCards = data.vocabFlashcards?.cards;
  if (!Array.isArray(vocabCards) || vocabCards.length !== 60) {
    throw Error('Expected 60 track vocabulary flashcards for library studio clips.');
  }
  for (const row of vocabCards) {
    addClip(row.id, row.id + '.mp3', 'en', row.audioText, 'library-vocab-card', 0);
  }
  // Phase 16 library-only English studio audio (core = 0, locale = ''):
  // 24 CASAS Listening STEPS drills + 12 HiSET Science & Social Chart/Experiment Labs.
  const casasListeningItems = data.casasListening?.items;
  if (!Array.isArray(casasListeningItems) || casasListeningItems.length !== 24) {
    throw Error('Expected 24 CASAS Listening STEPS items for library studio clips.');
  }
  for (const row of casasListeningItems) {
    addClip(row.id, row.id + '.mp3', 'en', row.audioText, 'library-casas-listening', 0);
  }
  const hisetLabItems = data.hisetLabs?.labs;
  if (!Array.isArray(hisetLabItems) || hisetLabItems.length !== 12) {
    throw Error('Expected 12 HiSET Science & Social labs for library studio clips.');
  }
  for (const row of hisetLabItems) {
    addClip(row.id, row.id + '.mp3', 'en', row.audioText, 'library-hiset-lab', 0);
  }
  // Phase 18 library-only spoken 16-language orientation guides (core = 0):
  // 8 EN shared (locale = '') + 120 non-EN language-scoped (locale = lang) = 128 clips.
  const guidePairs = [
    ['welcome', 'libGuideWelcome'],
    ['esol', 'libGuideEsol'],
    ['hiset', 'libGuideHiset'],
    ['casas', 'libGuideCasas'],
    ['uscis', 'libGuideUscis'],
    ['diglit', 'libGuideDiglit'],
    ['career', 'libGuideCareer'],
    ['hours', 'libGuideHours']
  ];
  for (const [slug, key] of guidePairs) {
    const enText = data.i18n?.languages?.en?.strings?.[key];
    addClip('lib-guide-' + slug, 'lib-guide-' + slug + '.mp3', 'en', enText, 'library-guide-en', 0);
  }
  for (const code of startOrder.slice(1)) {
    for (const [slug, key] of guidePairs) {
      const localText = data.i18n?.languages?.[code]?.strings?.[key];
      addClip(code + '/lib-guide-' + slug, code + '/lib-guide-' + slug + '.mp3', code, localText, 'library-guide-local', 0);
    }
  }
  // Phase 19 library-only 15-language LESLLA Survival Numeracy spoken prompts (core = 0, locale = lang):
  // 15 non-EN languages x 25 drills = 375 clips.
  for (const code of startOrder.slice(1)) {
    for (const row of numeracyItems) {
      const localText = row.localizedAudioText?.[code];
      addClip(code + '/leslla-num-' + row.id, code + '/leslla-num-' + row.id + '.mp3', code, localText, 'library-leslla-local', 0);
    }
  }
  // Phase 21 library-only English studio audio (core = 0, locale = ''):
  // 72 per-sentence Read-Along narrations (<story.id>-s1..s6.mp3) + 11 PPS Parent Bridge clips (pps-portal-1..6, pps-msg-1..5).
  let sentenceClipCount = 0;
  for (const row of readAlong) {
    if (!Array.isArray(row.sentences) || !row.sentences.length) {
      throw Error('Expected sentences array in read-along story ' + String(row.id));
    }
    row.sentences.forEach((sentence, idx) => {
      const id = row.id + '-s' + (idx + 1);
      addClip(id, id + '.mp3', 'en', sentence, 'library-read-along-sentence', 0);
      sentenceClipCount += 1;
    });
  }
  if (sentenceClipCount !== 72) {
    throw Error('Expected 72 per-sentence Read-Along clips, got ' + sentenceClipCount);
  }
  const ppsPortalTasks = data.ppsParentBridge?.campusPortal?.tasks;
  if (!Array.isArray(ppsPortalTasks) || ppsPortalTasks.length !== 6) {
    throw Error('Expected 6 PPS Campus Portal tasks for library studio clips.');
  }
  ppsPortalTasks.forEach((task, idx) => {
    const id = 'pps-portal-' + (idx + 1);
    const spokenText = String(task.prompt || '').trim() + ' ' + String(task.rationale || '').trim();
    addClip(id, id + '.mp3', 'en', spokenText, 'library-pps-portal', 0);
  });
  const ppsMsgScenarios = data.ppsParentBridge?.classroomMessaging?.scenarios;
  if (!Array.isArray(ppsMsgScenarios) || ppsMsgScenarios.length !== 5) {
    throw Error('Expected 5 PPS Classroom Messaging scenarios for library studio clips.');
  }
  ppsMsgScenarios.forEach((sc, idx) => {
    const id = 'pps-msg-' + (idx + 1);
    const modelReply = Array.isArray(sc.choices) && Number.isInteger(sc.answerIndex) ? String(sc.choices[sc.answerIndex] || '').trim() : '';
    const spokenText = [String(sc.context || '').trim() + '.', String(sc.teacherNote || '').trim(), modelReply ? 'Model reply: ' + modelReply : ''].filter(Boolean).join(' ');
    addClip(id, id + '.mp3', 'en', spokenText, 'library-pps-msg', 0);
  });
  // Phase 22 library-only English studio audio (core = 0, locale = ''):
  // 40 dual minimal-pair word clips (pron-pair-01-a..20-b.mp3) + 24 NMRC spoken hiring-manager questions (nmrc-q-*.mp3).
  const formatMinimalPairWord = (rawWord) => {
    const cleaned = String(rawWord || '').replace(/\s*\([^)]*\)\s*/g, '').trim();
    if (!cleaned) return '';
    // Keep normal casing for TTS so stress-marked spellings (e.g. PREsent, fourTEEN, FORty) are not spelled out letter-by-letter.
    const lower = cleaned.toLowerCase();
    return lower.charAt(0).toUpperCase() + lower.slice(1) + '.';
  };
  for (const row of minimalPairs) {
    const idA = 'pron-' + row.id + '-a';
    const idB = 'pron-' + row.id + '-b';
    const textA = row.id === 'pair-17' ? 'A birthday present.' : formatMinimalPairWord(row.wordA);
    const textB = row.id === 'pair-17' ? 'To present a plan.' : formatMinimalPairWord(row.wordB);
    addClip(idA, idA + '.mp3', 'en', textA, 'library-pronunciation-word', 0);
    addClip(idB, idB + '.mp3', 'en', textB, 'library-pronunciation-word', 0);
  }
  for (const row of data.nmrc.questions) {
    const id = 'nmrc-q-' + row.id;
    addClip(id, id + '.mp3', 'en', row.question, 'library-nmrc-question', 0);
  }
  // Phase 23 library-only English studio audio (core = 0, locale = ''):
  // 144 USCIS Civics supplemental Q+A clips (72 unique 2008/2025 supplemental cards x 2) +
  // 52 Read-Along tap-to-define vocabulary words + 75 ESOL/Workforce shadowing phrases = 271 clips.
  const { supplemental: civicsSupplemental, supplementalSlug } = require('../civics_editions.cjs');
  const supEntries = Object.entries(civicsSupplemental || {});
  if (supEntries.length !== 72) {
    throw Error('Expected 72 supplemental USCIS civics cards for Phase 23 studio clips, got ' + supEntries.length);
  }
  for (const [key, pair] of supEntries) {
    const slug = supplementalSlug(key);
    const [qText, aText] = pair || [];
    addClip('uscis-civics-sup-' + slug, 'uscis-civics-sup-' + slug + '.mp3', 'en', qText, 'library-uscis-civics-sup', 0);
    addClip('uscis-civics-sup-ans-' + slug, 'uscis-civics-sup-ans-' + slug + '.mp3', 'en', aText, 'library-uscis-civics-sup-ans', 0);
  }
  const seenStoryVocab = new Map();
  for (const story of readAlong) {
    for (const v of (story.vocab || [])) {
      const raw = String(v?.word || '').trim();
      const slug = raw.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      if (slug && !seenStoryVocab.has(slug)) {
        const spoken = raw.charAt(0).toUpperCase() + raw.slice(1) + '.';
        seenStoryVocab.set(slug, spoken);
      }
    }
  }
  if (seenStoryVocab.size !== 52) {
    throw Error('Expected 52 unique Read-Along vocabulary words for Phase 23 studio clips, got ' + seenStoryVocab.size);
  }
  for (const [slug, spoken] of seenStoryVocab) {
    const id = 'story-vocab-' + slug;
    addClip(id, id + '.mp3', 'en', spoken, 'library-read-along-vocab', 0);
  }
  let esolShadowCount = 0;
  for (const mod of (data.esol?.modules || [])) {
    (mod.shadowing || []).forEach((phrase, idx) => {
      const id = 'esol-shadow-' + mod.id + '-' + (idx + 1);
      addClip(id, id + '.mp3', 'en', phrase, 'library-esol-shadow', 0);
      esolShadowCount += 1;
    });
  }
  if (esolShadowCount !== 75) {
    throw Error('Expected 75 ESOL/Workforce shadowing phrases for Phase 23 studio clips, got ' + esolShadowCount);
  }
  // Phase 24 library-only English studio audio (core = 0, locale = ''):
  // 34 "Math in words" readings (math-read-*.mp3) + 14 Career "Try a job task" lines (job-task-01..07-q/a.mp3) = 48 clips.
  const { math: mathReadings } = require('../question_readings.cjs');
  const mathEntries = Object.entries(mathReadings || {});
  if (mathEntries.length !== 34) {
    throw Error('Expected 34 Math in words entries for Phase 24 studio clips, got ' + mathEntries.length);
  }
  for (const [qId, pair] of mathEntries) {
    const mathReading = Array.isArray(pair) ? String(pair[1] || '').trim() : '';
    const id = 'math-read-' + qId;
    addClip(id, id + '.mp3', 'en', mathReading, 'library-math-reading', 0);
  }
  const decodeHtmlEntities = (raw) => String(raw || '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&ldquo;/g, '\u201c')
    .replace(/&rdquo;/g, '\u201d')
    .replace(/&lsquo;/g, '\u2018')
    .replace(/&rsquo;/g, '\u2019')
    .replace(/&nbsp;/g, ' ')
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/\s+/g, ' ')
    .trim();
  const studyHtml = fs.readFileSync(path.join(__dirname, '..', 'study.html'), 'utf8');
  const shelfMatch = /<section[^>]*class="[^"]*\bjob-shelf\b[^"]*"[^>]*>([\s\S]*?)<\/section>/i.exec(studyHtml);
  if (!shelfMatch) {
    throw Error('Could not locate .job-shelf section in study.html for Phase 24 studio clips.');
  }
  const jobTaskBlocks = shelfMatch[1].split(/<details\s+class="job-task">/i).slice(1);
  if (jobTaskBlocks.length !== 7) {
    throw Error('Expected 7 .job-task blocks in study.html for Phase 24 studio clips, got ' + jobTaskBlocks.length);
  }
  let jobTaskClipCount = 0;
  jobTaskBlocks.forEach((block, idx) => {
    const paragraphs = [...block.matchAll(/<p>([\s\S]*?)<\/p>/gi)].map((m) => decodeHtmlEntities(m[1]));
    if (paragraphs.length !== 2 || !paragraphs[0] || !paragraphs[1]) {
      throw Error('Expected exactly 2 <p> lines (task + answer) in .job-task #' + (idx + 1));
    }
    const pad2 = String(idx + 1).padStart(2, '0');
    const qId = 'job-task-' + pad2 + '-q';
    const aId = 'job-task-' + pad2 + '-a';
    addClip(qId, qId + '.mp3', 'en', paragraphs[0], 'library-job-task', 0);
    addClip(aId, aId + '.mp3', 'en', paragraphs[1], 'library-job-task', 0);
    jobTaskClipCount += 2;
  });
  if (jobTaskClipCount !== 14) {
    throw Error('Expected 14 Career job-task clips for Phase 24 studio clips, got ' + jobTaskClipCount);
  }
  return { course, ui, languages, desiredClips: desired, extraBridgeAudio };
}

function desiredBridgeClips(content) {
  return prepareBridgeData(content).desiredClips;
}

function buildExtraLibraryAudioMap(content) {
  return prepareBridgeData(content).extraBridgeAudio;
}

// Use the same visible text, visibility and language rules as the full
// Packet reader. The bridge already has a local audio player. Building
// only these exports keeps its first visit small and the page self-contained.
function pageReaderText() {
  const reader = fs.readFileSync(path.join(root, 'packets_guided_reader.js'), 'utf8').replace(/\r\n/g, '\n');
  const start = reader.indexOf('  var CATEGORIES = [');
  const end = reader.indexOf('  var api = {', start);
  if (start < 0 || end <= start || !reader.slice(start, end).includes('function resolveElementLang(')) {
    throw Error('Review the shared Guided Reader helpers before rebuilding the guided study page.');
  }
  const source = 'const root = window;\n' + reader.slice(start, end) +
    '\nexport { isElementVisible as visible, visibleText as text, resolveElementLang as lang };';
  const code = require('esbuild').transformSync(source, {
    format: 'iife', globalName: 'stepText', treeShaking: true, minify: true,
    charset: 'utf8', target: 'es2020', legalComments: 'none'
  }).code;
  if (/\blocalStorage\b|\bsessionStorage\b|gr-quick-jump-trigger|speechSynthesis/.test(code)) {
    throw Error('Only stateless text helpers belong in the bridge reader.');
  }
  return code;
}

function buildBridge(content, renderLibrary, digest) {
  const { course, ui, languages, desiredClips } = prepareBridgeData(content);
  const needed = new Set();
  const record = (url, langs = recorded.slice(1)) => {
    if (url.includes('@')) {
      for (const lang of langs) needed.add(url.replace('@', lang));
    } else needed.add(url);
  };
  for (const entry of Object.values(course.cards)) {
    record(entry.audio);
    if (entry.native) record(entry.native, recorded.slice(1));
    if (entry.extraNative) record(entry.extraNative, extraLanguages);
    if (entry.letter) record(entry.letter.audio);
  }
  for (const list of Object.values(course.challenge)) for (const q of list) if (q.audio) record(q.audio);
  const preview = lang => 'pae_multilingual_audio/' + lang + '/pb-pol-09.mp3';
  for (const lang of languages) record(lang.previewAudio);
  const files = {};
  for (const folder of ['pae_audio', 'pae_prelit_audio', 'pae_multilingual_audio']) {
    const clips = JSON.parse(fs.readFileSync(path.join(root, folder, 'manifest.json'), 'utf8')).clips;
    for (const clip of Object.values(clips)) {
      const url = folder + '/' + clip.file;
      const match = /^(?:([a-z]{2})\/)?[a-z0-9_-]+\.mp3$/.exec(clip.file);
      if (!match || files[url] || !/^[0-9a-f]{64}$/.test(clip.sha256) || !Number.isSafeInteger(clip.bytes) || clip.bytes <= 0 ||
          (match[1] && !startOrder.includes(match[1]))) throw Error('Invalid PAE audio entry ' + url);
      const locale = match[1] && match[1] !== 'en' && preview(match[1]) !== url ? match[1] : '';
      files[url] = [Buffer.from(clip.sha256, 'hex').toString('base64'), clip.bytes, Number(needed.has(url)), locale];
    }
  }
  const prompts = { language: 'en', languages: startOrder, source: 'AlloFlow guided practice, synthetic speech', clips: {} };
  for (const clip of desiredClips) {
    const url = 'pae_bridge_audio/' + clip.file;
    const audio = fs.readFileSync(path.join(root, url));
    if (audio.length < 1000 || !(audio.subarray(0, 3).toString() === 'ID3' || audio[0] === 255)) throw Error('Invalid prompt ' + url);
    const isExtraPreview = clip.category === 'card-local' && clip.file.endsWith('/card-pol-09.mp3');
    const locale = clip.lang === 'en' || isExtraPreview ? '' : clip.lang;
    files[url] = [digest(audio, 'base64'), audio.length, clip.core, locale];
    prompts.clips[clip.id] = { file: clip.file, lang: clip.lang, category: clip.category, core: clip.core, text: clip.text, bytes: audio.length, sha256: digest(audio) };
  }
  for (const url of needed) if (!files[url]) throw Error('Missing guided audio ' + url);
  // Compute the audio totals once from the same selectors the worker uses.
  const offlinePacks = require('./offline-packs.cjs');
  const { tracks, sizeSummary } = offlinePacks({ files });
  const sizes = {}, offlineSizes = {};
  for (const code of startOrder) {
    const { guidedBytes, fullLibraryBytes, trackSizes } = sizeSummary(code);
    sizes[code] = { guided: guidedBytes, library: fullLibraryBytes };
    offlineSizes[code] = { fullLibraryBytes, trackSizes };
  }
  const model = require('./learning.cjs').toString().replace(/\r\n/g, '\n');
  const profiles = require('./profiles.cjs').toString().replace(/\r\n/g, '\n');
  const sourceScript = [
    "(() => {\n'use strict';",
    'const course = JSON.parse(document.getElementById("lesson-data").textContent);',
    'const model = (' + model + ')(course);',
    'const profiles = ' + profiles + ';',
    pageReaderText(),
    ...['art.js', 'recording.js', 'sound.js', 'downloads.js', 'page-reader.js', 'app.js'].map(source),
    '})();'
  ].join('\n');
  const { transformSync } = require('esbuild');
  const sourceStyles = source('bridge.css') + '\n' + source('page-reader.css');
  // Preserve the exact media queries and selectors used for touch, focus
  // and print. Compact whitespace without changing their browser targets.
  const styles = transformSync(sourceStyles, {
    loader: 'css', minifyWhitespace: true, charset: 'utf8', legalComments: 'none'
  }).code;
  // Keep the first visit small. The full course data stays readable for the
  // staff tools, and both the original and the shipped script are checked.
  const script = transformSync(sourceScript, {
    target: 'es2020', minify: true, charset: 'utf8', legalComments: 'none'
  }).code;
  // JavaScript's dynamic Function constructor is case-sensitive. esbuild
  // also emits ordinary anonymous functions as lowercase function(...).
  const denied = text => /<\/script|\beval\s*\(|getUserMedia|SpeechRecognition|XMLHttpRequest|WebSocket|sendBeacon|\bfetch\(/i.test(text) ||
    /\bFunction\s*\(/.test(text) || /\b(?:innerHTML|outerHTML|insertAdjacentHTML)\b|\sstyle\s*=/i.test(text);
  if (denied(sourceScript) || denied(script) || /<\/style/i.test(sourceStyles) || /<\/style/i.test(styles)) {
    throw Error('The guided page requires local content, safe rendering, and no microphone access.');
  }
  const template = source('bridge.html')
    .replace('__CSS_HASH__', digest(styles, 'base64')).replace('__JS_HASH__', digest(script, 'base64'))
    .replace('__CSS__', () => styles).replace('__JS__', () => script);
  // The guide, library and every track include the guide. The latter two
  // also include the library. Iterate if embedding an estimate changes
  // the number of digits in either page's byte count.
  let guideBytes = 0, libraryBytes = 0, html, library;
  for (let pass = 0; pass < 5; pass++) {
    html = template.replace('__DATA__', () => json({ ...course, languages, ui, sizes, spoken, spokenLocal }));
    library = renderLibrary(offlineSizes);
    const guideDelta = Buffer.byteLength(html) - guideBytes;
    const libraryDelta = Buffer.byteLength(library) - libraryBytes;
    if (!guideDelta && !libraryDelta) break;
    if (pass === 4) throw Error('Unstable PAE download estimate');
    guideBytes += guideDelta;
    libraryBytes += libraryDelta;
    for (const code of startOrder) {
      sizes[code].guided += guideDelta;
      sizes[code].library += guideDelta + libraryDelta;
      const row = offlineSizes[code];
      row.fullLibraryBytes = sizes[code].library;
      for (const track of tracks) row.trackSizes[track] += guideDelta + libraryDelta;
    }
  }
  if (!html.includes("connect-src 'none'") || !html.includes("worker-src 'self'")) throw Error('Unsafe guided page');
  // District offline builds stamp both pages. Accept those exact bytes as
  // well as the unmodified release, never an arbitrary HTML response.
  for (const [name, body] of [['pae-study.html', html], ['pae-library.html', library]]) {
    const referrer = '<meta name="referrer" content="no-referrer">';
    const stamped = body.replace(referrer, referrer + '\n<meta name="alloflow-offline-only" content="1">');
    files[name] = [digest(body, 'base64'), Buffer.byteLength(body), Number(body === html), '',
      digest(stamped, 'base64'), Buffer.byteLength(stamped)];
  }
  const version = digest(json(files)).slice(0, 20);
  const worker = source('offline-worker.js')
    .replace('__OFFLINE_PACKS__', () => offlinePacks.toString().replace(/\r\n/g, '\n'))
    .replace('__INVENTORY__', () => json({ version, languages: startOrder, files }));
  return { html, library, worker, prompts: JSON.stringify(prompts, null, 2) + '\n' };
}
module.exports = { buildBridge, spoken, spokenLocal, desiredBridgeClips, buildExtraLibraryAudioMap, startOrder, libraryLanguages: recorded, extraLanguages };
