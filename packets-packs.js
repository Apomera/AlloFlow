// Controller for packets-packs.html (Remixable OER Starter Packet Library).
// Zero network, zero cookies, zero markup sinks, deterministic in-browser packet assembly.
(function () {
  'use strict';

  var TRY_PAGE = 'packets-try.html';
  var UDL_STORE_KEY = 'alloflow-packets-packs-udl/1';
  var WS_CSP = "default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; form-action 'none'; base-uri 'none'; object-src 'none'";
  var $ = function (id) { return document.getElementById(id); };
  var catalog = null;
  var activePreviewSession = null;
  var activePreviewUrl = '';
  var highlightedPackId = '';
  var activeReadingBand = '9-12';
  var activeMathBand = '6-8';
  // 2026-12-10: which packs have More options open. It survives a change of filter, "Show all details" fills it,
  // and a pack reached by its own link starts in it.
  var openPackIds = Object.create(null);

  var PRINT_FONTS = {
    arial: { id: 'arial', label: 'Default Arial', css: 'Arial, Helvetica, sans-serif', docx: 'Arial' },
    lexend: { id: 'lexend', label: 'Lexend', css: 'Lexend, "Atkinson Hyperlegible", Verdana, sans-serif', docx: 'Lexend' },
    atkinson: { id: 'atkinson', label: 'Atkinson Hyperlegible', css: '"Atkinson Hyperlegible", Verdana, sans-serif', docx: 'Atkinson Hyperlegible' },
    opendyslexic: { id: 'opendyslexic', label: 'OpenDyslexic', css: 'OpenDyslexic, "Comic Sans MS", Arial, sans-serif', docx: 'OpenDyslexic' },
    andika: { id: 'andika', label: 'Andika', css: 'Andika, Verdana, sans-serif', docx: 'Andika' },
  };

  var BILINGUAL_CODES = ['es', 'fr', 'zh', 'ar', 'vi', 'pt', 'so', 'ht', 'sw', 'fa', 'ln', 'rw', 'rn', 'ps', 'uk', 'ru', 'hi', 'bn', 'ur', 'ne', 'ko', 'tl'];

  var BILINGUAL_FALLBACK = {
    es: {
      code: 'es', name: 'Spanish', nativeName: 'Espa\u00f1ol', dir: 'ltr',
      directionsHeading: 'Instrucciones (Espa\u00f1ol)',
      directionsText: 'Escucha o lee con atenci\u00f3n y responde cada pregunta. Puedes tomar tu tiempo y revisar tu trabajo.',
      familyNoteHeading: 'Nota para la familia',
      familyNote: 'Practiquen juntos en casa leyendo o diciendo las palabras en voz alta. Su hijo o hija puede tomar su tiempo y volver a intentarlo.',
    },
    fr: {
      code: 'fr', name: 'French', nativeName: 'Fran\u00e7ais', dir: 'ltr',
      directionsHeading: 'Consignes (Fran\u00e7ais)',
      directionsText: '\u00c9coute ou lis attentivement et r\u00e9ponds \u00e0 chaque question. Tu peux prendre ton temps et v\u00e9rifier ton travail.',
      familyNoteHeading: 'Note pour la famille',
      familyNote: 'Pratiquez ensemble \u00e0 la maison en lisant ou en disant les mots \u00e0 voix haute. Votre enfant peut avancer \u00e0 son rythme.',
    },
    zh: {
      code: 'zh', name: 'Chinese', nativeName: '\u7b80\u4f53\u4e2d\u6587', dir: 'ltr',
      directionsHeading: '\u7ec3\u4e60\u8bf4\u660e\uff08\u7b80\u4f53\u4e2d\u6587\uff09',
      directionsText: '\u8bf7\u4ed4\u7ec6\u542c\u6216\u9605\u8bfb\uff0c\u7136\u540e\u56de\u7b54\u6bcf\u4e00\u9898\u3002\u4f60\u53ef\u4ee5\u6162\u6162\u6765\uff0c\u4e5f\u53ef\u4ee5\u68c0\u67e5\u4f60\u7684\u7b54\u6848\u3002',
      familyNoteHeading: '\u5bb6\u957f\u8bf4\u660e',
      familyNote: '\u8bf7\u5728\u5bb6\u4e0e\u5b69\u5b50\u4e00\u8d77\u5927\u58f0\u6717\u8bfb\u6216\u7ec3\u4e60\u8fd9\u4e9b\u8bcd\u8bed\u3002\u5b69\u5b50\u53ef\u4ee5\u6309\u81ea\u5df1\u7684\u8282\u594f\u5b8c\u6210\u3002',
    },
    ar: {
      code: 'ar', name: 'Arabic', nativeName: '\u0627\u0644\u0639\u0631\u0628\u064a\u0629', dir: 'rtl',
      directionsHeading: '\u0627\u0644\u062a\u0639\u0644\u064a\u0645\u0627\u062a (\u0627\u0644\u0639\u0631\u0628\u064a\u0629)',
      directionsText: '\u0627\u0633\u062a\u0645\u0639 \u0623\u0648 \u0627\u0642\u0631\u0623 \u0628\u0639\u0646\u0627\u064a\u0629 \u062b\u0645 \u0623\u062c\u0628 \u0639\u0646 \u0643\u0644 \u0633\u0624\u0627\u0644. \u064a\u0645\u0643\u0646\u0643 \u0623\u062e\u0630 \u0648\u0642\u062a\u0643 \u0648\u0645\u0631\u0627\u062c\u0639\u0629 \u0639\u0645\u0644\u0643.',
      familyNoteHeading: '\u0645\u0644\u0627\u062d\u0638\u0629 \u0644\u0644\u0623\u0633\u0631\u0629',
      familyNote: '\u062a\u062f\u0631\u0628\u0648\u0627 \u0645\u0639\u064b\u0627 \u0641\u064a \u0627\u0644\u0645\u0646\u0632\u0644 \u0628\u0642\u0631\u0627\u0621\u0629 \u0623\u0648 \u0646\u0637\u0642 \u0627\u0644\u0643\u0644\u0645\u0627\u062a \u0628\u0635\u0648\u062a \u0645\u0631\u062a\u0641\u0639. \u064a\u0645\u0643\u0646 \u0644\u0637\u0641\u0644\u0643 \u0623\u062e\u0630 \u0648\u0642\u062a\u0647.',
    },
    vi: {
      code: 'vi', name: 'Vietnamese', nativeName: 'Ti\u1ebfng Vi\u1ec7t', dir: 'ltr',
      directionsHeading: 'H\u01b0\u1edbng d\u1eabn (Ti\u1ebfng Vi\u1ec7t)',
      directionsText: 'H\u00e3y nghe ho\u1eb7c \u0111\u1ecdc k\u1ef9 v\u00e0 tr\u1ea3 l\u1eddi t\u1eebng c\u00e2u h\u1ecfi. Em c\u00f3 th\u1ec3 l\u00e0m t\u1eeb t\u1eeb v\u00e0 ki\u1ec3m tra l\u1ea1i b\u00e0i.',
      familyNoteHeading: 'Ghi ch\u00fa cho gia \u0111\u00ecnh',
      familyNote: 'H\u00e3y c\u00f9ng con luy\u1ec7n t\u1eadp \u1edf nh\u00e0 b\u1eb1ng c\u00e1ch \u0111\u1ecdc to c\u00e1c t\u1eeb. Con c\u00f3 th\u1ec3 l\u00e0m theo nh\u1ecbp ri\u00eang.',
    },
    pt: {
      code: 'pt', name: 'Portuguese', nativeName: 'Portugu\u00eas', dir: 'ltr',
      directionsHeading: 'Instru\u00e7\u00f5es (Portugu\u00eas)',
      directionsText: 'Ou\u00e7a ou leia com aten\u00e7\u00e3o e responda a cada pergunta. Voc\u00ea pode levar o tempo que precisar e revisar seu trabalho.',
      familyNoteHeading: 'Nota para a fam\u00edlia',
      familyNote: 'Pratiquem juntos em casa lendo ou dizendo as palavras em voz alta. A crian\u00e7a pode trabalhar no pr\u00f3prio ritmo.',
    },
    so: {
      code: 'so', name: 'Somali', nativeName: 'Soomaali', dir: 'ltr',
      directionsHeading: 'Tilmaamaha (Soomaali)',
      directionsText: 'Si taxaddar leh u dhagayso ama u akhri oo ka jawaab su\u2019aal kasta. Waqti qaado oo dib u eeg shaqadaada.',
      familyNoteHeading: 'Qoraal loogu talagalay qoyska',
      familyNote: 'Guriga ku wada tababarta idinkoo kor u akhrinaya erayada. Ilmahaagu waqti wuu qaadan karaa.',
    },
    ht: {
      code: 'ht', name: 'Haitian Creole', nativeName: 'Krey\u00f2l Ayisyen', dir: 'ltr',
      directionsHeading: 'Enstriksyon (Krey\u00f2l Ayisyen)',
      directionsText: 'Koute oswa li ak atansyon epi reponn chak kesyon. Ou ka pran tan ou epi verifye travay ou.',
      familyNoteHeading: 'N\u00f2t pou fanmi an',
      familyNote: 'Pratike ansanm lakay ou l\u00e8 w ap li oswa di mo yo awotvwa. Pitit ou a ka travay nan ritm pa li.',
    },
    sw: {
      code: 'sw', name: 'Swahili', nativeName: 'Kiswahili', dir: 'ltr',
      directionsHeading: 'Maelekezo (Kiswahili)',
      directionsText: 'Sikiliza au soma kwa makini kisha ujibu kila swali. Unaweza kuchukua muda wako na kukagua kazi yako.',
      familyNoteHeading: 'Ujumbe kwa familia',
      familyNote: 'Fanyeni mazoezi pamoja nyumbani kwa kusoma au kutamka maneno kwa sauti. Mtoto wako anaweza kufanya kwa kasi yake.',
    },
    fa: {
      code: 'fa', name: 'Farsi / Dari', nativeName: '\u0641\u0627\u0631\u0633\u06cc / \u062f\u0631\u06cc', dir: 'rtl',
      directionsHeading: '\u0631\u0627\u0647\u0646\u0645\u0627 (\u0641\u0627\u0631\u0633\u06cc / \u062f\u0631\u06cc)',
      directionsText: '\u0628\u0627 \u062f\u0642\u062a \u06af\u0648\u0634 \u062f\u0647\u06cc\u062f \u06cc\u0627 \u0628\u062e\u0648\u0627\u0646\u06cc\u062f \u0648 \u0628\u0647 \u0647\u0631 \u0633\u0648\u0627\u0644 \u067e\u0627\u0633\u062e \u062f\u0647\u06cc\u062f. \u0645\u06cc\u200c\u062a\u0648\u0627\u0646\u06cc\u062f \u0628\u0627 \u0622\u0631\u0627\u0645\u0634 \u06a9\u0627\u0631 \u06a9\u0646\u06cc\u062f \u0648 \u06a9\u0627\u0631 \u062e\u0648\u062f \u0631\u0627 \u0628\u0631\u0631\u0633\u06cc \u06a9\u0646\u06cc\u062f.',
      familyNoteHeading: '\u06cc\u0627\u062f\u062f\u0627\u0634\u062a \u0628\u0631\u0627\u06cc \u062e\u0627\u0646\u0648\u0627\u062f\u0647',
      familyNote: '\u062f\u0631 \u062e\u0627\u0646\u0647 \u0628\u0627 \u0647\u0645 \u0628\u0627 \u0635\u062f\u0627\u06cc \u0628\u0644\u0646\u062f \u062e\u0648\u0627\u0646\u062f\u0646 \u0648\u0627\u0698\u0647\u200c\u0647\u0627 \u062a\u0645\u0631\u06cc\u0646 \u06a9\u0646\u06cc\u062f. \u0641\u0631\u0632\u0646\u062f \u0634\u0645\u0627 \u0645\u06cc\u200c\u062a\u0648\u0627\u0646\u062f \u0628\u0627 \u0622\u0631\u0627\u0645\u0634 \u067e\u06cc\u0634 \u0628\u0631\u0648\u062f.',
    },
    ln: {
      code: 'ln',
      name: 'Lingala',
      nativeName: 'Ling\u00e1la',
      dir: 'ltr',
      directionsHeading: 'Malako (Ling\u00e1la)',
      directionsText: 'Yok\u00e1 to t\u00e1ng\u00e1 mal\u00e1mu mpe yanol\u00e1 motuna mokomoko. Okoki kozwa nt\u00e1ngo na yo mpe kotala mosala na yo lisusu.',
      familyNoteHeading: 'Maloba mpo na libota',
      familyNote: 'B\u00f3mesana elongo na nd\u00e1ko na kot\u00e1ngaka to na kolobaka maloba na mongongo makasi. Mwana na yo akoki kosala mal\u025bmb\u025b na ye.'
    },
    rw: {
      code: 'rw',
      name: 'Kinyarwanda',
      nativeName: 'Ikinyarwanda',
      dir: 'ltr',
      directionsHeading: 'Amabwiriza (Ikinyarwanda)',
      directionsText: 'Umva cyangwa usome witonze, maze usubize buri kibazo. Ushobora gufata umwanya wawe no gusubiramo umukoro wawe.',
      familyNoteHeading: 'Ubutumwa bugenewe umuryango',
      familyNote: 'Mwitoze hamwe mu rugo musoma cyangwa muvuga amagambo mu ijwi riranguruye. Umwana wanyu ashobora gufata umwanya we no kongera kugerageza.'
    },
    rn: {
      code: 'rn',
      name: 'Kirundi',
      nativeName: 'Ikirundi',
      dir: 'ltr',
      directionsHeading: 'Amabwirizwa (Ikirundi)',
      directionsText: 'Umviriza canke usome witonze, maze wishure ikibazo cose. Urashobora gufata umwanya wawe no gusubiramwo igikorwa cawe.',
      familyNoteHeading: 'Ubutumwa bwagenewe umuryango',
      familyNote: 'Mwimenyereze hamwe muhira musoma canke muvuga amajambo n\'ijwi rirenga. Umwana wanyu arashobora gufata umwanya wiwe no kongera kugerageza.'
    },
    ps: {
      code: 'ps',
      name: 'Pashto',
      nativeName: '\u067e\u069a\u062a\u0648',
      dir: 'rtl',
      directionsHeading: '\u0644\u0627\u0631\u069a\u0648\u0648\u0646\u06d0 (\u067e\u069a\u062a\u0648)',
      directionsText: '\u067e\u0647 \u067e\u0627\u0645 \u0633\u0631\u0647 \u0648\u0627\u0648\u0631\u0626 \u06cc\u0627 \u0648\u0644\u0648\u0644\u0626 \u0627\u0648 \u0647\u0631\u06d0 \u067e\u0648\u069a\u062a\u0646\u06d0 \u062a\u0647 \u0681\u0648\u0627\u0628 \u0648\u0631\u06a9\u0693\u0626. \u062a\u0627\u0633\u0648 \u06a9\u0648\u0644\u06cc \u0634\u0626 \u062e\u067e\u0644 \u0648\u062e\u062a \u0648\u0627\u062e\u0644\u0626 \u0627\u0648 \u062e\u067e\u0644 \u06a9\u0627\u0631 \u0628\u06cc\u0627 \u0648\u06ab\u0648\u0631\u0626.',
      familyNoteHeading: '\u06a9\u0648\u0631\u0646\u06cd \u062a\u0647 \u06cc\u0627\u062f\u069a\u062a',
      familyNote: '\u067e\u0647 \u06a9\u0648\u0631 \u06a9\u06d0 \u06cc\u0648\u0681\u0627\u06cc \u062a\u0645\u0631\u06cc\u0646 \u0648\u06a9\u0693\u0626: \u06a9\u0644\u0645\u06d0 \u0648\u0644\u0648\u0644\u0626 \u06cc\u0627 \u06cc\u06d0 \u067e\u0647 \u0644\u0648\u0693 \u063a\u0696 \u0648\u0648\u0627\u06cc\u0627\u0633\u062a. \u0633\u062a\u0627\u0633\u0648 \u0645\u0627\u0634\u0648\u0645 \u06a9\u0648\u0644\u06cc \u0634\u064a \u062e\u067e\u0644 \u0648\u062e\u062a \u0648\u0627\u062e\u0644\u064a \u0627\u0648 \u0628\u06cc\u0627 \u0647\u0685\u0647 \u0648\u06a9\u0693\u064a.'
    },
    uk: {
      code: 'uk', name: "Ukrainian", nativeName: "Українська", dir: 'ltr',
      directionsHeading: "Вказівки (Українська)",
      directionsText: "Уважно слухай або читай і відповідай на кожне запитання. Можеш не поспішати й перевірити свою роботу.",
      familyNoteHeading: "Примітка для родини",
      familyNote: "Тренуйтеся разом удома, читаючи або вимовляючи слова вголос. Дитина може не поспішати й спробувати ще раз.",
    },
    ru: {
      code: 'ru', name: "Russian", nativeName: "Русский", dir: 'ltr',
      directionsHeading: "Инструкции (Русский)",
      directionsText: "Внимательно слушай или читай и отвечай на каждый вопрос. Можно не спешить и проверить свою работу.",
      familyNoteHeading: "Заметка для семьи",
      familyNote: "Занимайтесь вместе дома, читая или произнося слова вслух. Ребёнок может не спешить и попробовать снова.",
    },
    hi: {
      code: 'hi', name: "Hindi", nativeName: "हिन्दी", dir: 'ltr',
      directionsHeading: "निर्देश (हिन्दी)",
      directionsText: "ध्यान से सुनो या पढ़ो और हर सवाल का जवाब दो। तुम अपना समय ले सकते हो और अपना काम जाँच सकते हो।",
      familyNoteHeading: "परिवार के लिए नोट",
      familyNote: "घर पर शब्दों को ज़ोर से पढ़कर या बोलकर साथ अभ्यास करें। बच्चा अपनी गति से फिर कोशिश कर सकता है।",
    },
    bn: {
      code: 'bn', name: "Bengali", nativeName: "বাংলা", dir: 'ltr',
      directionsHeading: "নির্দেশনা (বাংলা)",
      directionsText: "মন দিয়ে শোনো বা পড়ো এবং প্রতিটি প্রশ্নের উত্তর দাও। তুমি সময় নিয়ে নিজের কাজ যাচাই করতে পারো।",
      familyNoteHeading: "পরিবারের জন্য বার্তা",
      familyNote: "বাড়িতে শব্দগুলো জোরে পড়ে বা বলে একসঙ্গে অনুশীলন করুন। শিশু সময় নিয়ে আবার চেষ্টা করতে পারবে।",
    },
    ur: {
      code: 'ur', name: "Urdu", nativeName: "اردو", dir: 'rtl',
      directionsHeading: "ہدایات (اردو)",
      directionsText: "غور سے سنو یا پڑھو اور ہر سوال کا جواب دو۔ تم اپنا وقت لے سکتے ہو اور اپنا کام جانچ سکتے ہو۔",
      familyNoteHeading: "خاندان کے لیے نوٹ",
      familyNote: "گھر پر الفاظ بلند آواز میں پڑھ کر یا بول کر ساتھ مشق کریں۔ بچہ اپنا وقت لے کر دوبارہ کوشش کر سکتا ہے۔",
    },
    ne: {
      code: 'ne', name: "Nepali", nativeName: "नेपाली", dir: 'ltr',
      directionsHeading: "निर्देशन (नेपाली)",
      directionsText: "ध्यान दिएर सुन वा पढ अनि हरेक प्रश्नको उत्तर देऊ। तिमी आफ्नै समय लिएर आफ्नो काम जाँच्न सक्छौ।",
      familyNoteHeading: "परिवारका लागि सन्देश",
      familyNote: "घरमा शब्दहरू ठूलो स्वरमा पढेर वा बोलेर सँगै अभ्यास गर्नुहोस्। बच्चाले आफ्नै समय लिएर फेरि प्रयास गर्न सक्छन्।",
    },
    ko: {
      code: 'ko', name: "Korean", nativeName: "한국어", dir: 'ltr',
      directionsHeading: "안내 (한국어)",
      directionsText: "잘 듣거나 읽고 각 질문에 답해 보세요. 천천히 풀고 답을 확인해도 됩니다.",
      familyNoteHeading: "가족 안내",
      familyNote: "가정에서 낱말을 소리 내어 읽거나 말하며 함께 연습해 보세요. 아이가 천천히 다시 시도할 수 있습니다.",
    },
    tl: {
      code: 'tl', name: "Tagalog", nativeName: "Tagalog", dir: 'ltr',
      directionsHeading: "Mga tagubilin (Tagalog)",
      directionsText: "Makinig o magbasa nang mabuti at sagutin ang bawat tanong. Maaari kang maglaan ng oras at suriin ang gawa mo.",
      familyNoteHeading: "Paalala para sa pamilya",
      familyNote: "Magsanay nang magkasama sa bahay sa pagbabasa o pagbigkas ng mga salita nang malakas. Maaaring maglaan ng oras ang bata at sumubok ulit.",
    },
  };

  var filters = {
    subject: 'All',
    gradeBand: 'All',
    features: [],
    query: '',
  };

  var udlDefaults = {
    fontFamily: 'arial',
    pageSize: 'letter',
    form: 'A',
    bilingualLang: '',
    selfReflection: false,
    deviceVoice: false,
  };

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function prefersReducedMotion() {
    try { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (_) { return false; }
  }

  function safeScrollIntoView(node, opts) {
    if (!node || typeof node.scrollIntoView !== 'function') return;
    var merged = Object.assign({ block: 'start' }, opts || {});
    if (prefersReducedMotion()) merged.behavior = 'auto';
    try { node.scrollIntoView(merged); } catch (_) { try { node.scrollIntoView(true); } catch (__) {} }
  }

  function ensureSrStatus() {
    var node = $('packs-sr-status');
    if (!node && document && document.body) {
      node = document.createElement('div');
      node.id = 'packs-sr-status';
      node.className = 'sr-only';
      ($('main') || document.body).appendChild(node);
    }
    if (node) {
      node.setAttribute('role', 'status');
      node.setAttribute('aria-live', 'polite');
      node.setAttribute('aria-atomic', 'true');
    }
    return node;
  }

  function announce(msg) {
    var sr = ensureSrStatus();
    if (sr) sr.textContent = String(msg == null ? '' : msg);
  }

  var cvdOn = !!(document && document.documentElement && document.documentElement.getAttribute('data-cvd-palette') === 'okabe-ito');
  function applyCvdPalette(on) {
    cvdOn = !!on;
    if (document && document.documentElement) {
      if (cvdOn) document.documentElement.setAttribute('data-cvd-palette', 'okabe-ito');
      else document.documentElement.removeAttribute('data-cvd-palette');
    }
    var btn = $('packs-cvd-toggle');
    if (btn) {
      btn.setAttribute('aria-pressed', cvdOn ? 'true' : 'false');
      btn.textContent = cvdOn ? 'Colorblind palette: On' : 'Colorblind palette';
    }
  }

  function toggleCvdPalette() {
    applyCvdPalette(!cvdOn);
    announce(cvdOn ? 'Okabe-Ito colorblind palette turned on.' : 'Okabe-Ito colorblind palette turned off.');
  }

  function wireRovingBar(container, selector) {
    if (!container || container.getAttribute('data-packs-roving') === '1') return;
    container.setAttribute('data-packs-roving', '1');
    container.addEventListener('keydown', function (ev) {
      if (!ev || ev.ctrlKey || ev.metaKey || ev.altKey || ev.isComposing || ev.keyCode === 229) return;
      var k = ev.key;
      if (k !== 'ArrowRight' && k !== 'ArrowLeft' && k !== 'Home' && k !== 'End') return;
      var list = Array.prototype.slice.call(container.querySelectorAll(selector)).filter(function (n) {
        return !n.hidden && !n.disabled && !(n.closest && n.closest('[hidden]'));
      });
      if (list.length < 2) return;
      var idx = list.indexOf(document.activeElement);
      if (idx < 0 && ev.target) idx = list.indexOf(ev.target);
      if (idx < 0) return;
      ev.preventDefault();
      var next = k === 'Home' ? 0 : k === 'End' ? list.length - 1 : (idx + (k === 'ArrowRight' ? 1 : -1) + list.length) % list.length;
      if (list[next] && typeof list[next].focus === 'function') list[next].focus();
    });
  }

  function cueSlug(val) {
    return String(val || 'item').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'item';
  }

  function escHtml(value) {
    var _h = typeof window !== 'undefined' && window.AlloPacketStudioHelpers;
    if (_h && typeof _h.escHtml === 'function') return _h.escHtml(value);
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function normalizeFontFamily(value) {
    var s = String(value == null ? '' : value).trim().toLowerCase().replace(/[\s_-]+/g, '');
    if (s === 'lexend') return 'lexend';
    if (s === 'atkinson' || s === 'atkinsonhyperlegible') return 'atkinson';
    if (s === 'opendyslexic') return 'opendyslexic';
    if (s === 'andika' || s === 'andikasil') return 'andika';
    return 'arial';
  }

  function normalizePageSize(value) {
    return String(value == null ? '' : value).trim().toLowerCase() === 'a4' ? 'a4' : 'letter';
  }

  function normalizeForm(value) {
    var s = String(value == null ? '' : value).trim().toLowerCase();
    if (s === 'b' || s === 'form b') return 'B';
    if (s === 'c' || s === 'form c') return 'C';
    if (s === 'mix' || s === 'mixed' || s === 'form mix') return 'mix';
    return 'A';
  }

  function formBadgeLabel(form) {
    var f = normalizeForm(form);
    if (f === 'B') return 'Form B';
    if (f === 'C') return 'Form C';
    if (f === 'mix') return 'Form Mix';
    return '';
  }

  function formDisplayLabel(form) {
    var f = normalizeForm(form);
    if (f === 'mix') return 'Mix';
    return 'Form ' + f;
  }

  function normalizeBilingualLang(value) {
    var s = String(value == null ? '' : value).trim().toLowerCase().slice(0, 8);
    if (s.indexOf('-') > 0) s = s.split('-')[0];
    return BILINGUAL_CODES.indexOf(s) >= 0 ? s : '';
  }

  function resolveBilingualPack(langCode, isCheck) {
    var code = normalizeBilingualLang(langCode);
    if (!code) return null;
    var fb = BILINGUAL_FALLBACK[code];
    var mod = window.AlloPacketStationBilingual || window.AlloStationBilingual || null;
    var src = mod && ((typeof mod.getLanguagePack === 'function' && mod.getLanguagePack(code)) || (mod.LANGUAGES && mod.LANGUAGES[code])) || null;
    var str = src && src.strings ? src.strings : null;
    var checkIntro = (str && str.intro_check) || (mod && mod.CHECK_INTROS && mod.CHECK_INTROS[code]) || '';
    return {
      code: code,
      name: (src && src.name) || (fb && fb.name) || code,
      nativeName: (src && src.nativeName) || (fb && fb.nativeName) || code,
      dir: (src && src.dir === 'rtl') || (fb && fb.dir === 'rtl') ? 'rtl' : 'ltr',
      directionsHeading: (str && str.directions_heading) || (fb && fb.directionsHeading) || 'Directions',
      directionsText: isCheck
        ? (checkIntro || (fb && fb.directionsText) || '')
        : ((str && str.intro) || (fb && fb.directionsText) || ''),
      familyNoteHeading: (str && str.family_note_heading) || (fb && fb.familyNoteHeading) || 'Family note',
      familyNote: isCheck ? '' : ((fb && fb.familyNote) || (str && str.family_note) || ''),
    };
  }

  function normalizeUdlDefaults(raw) {
    var src = raw && typeof raw === 'object' ? raw : {};
    var rawLang = src.bilingualLang != null ? src.bilingualLang
      : (src.lang != null ? src.lang
        : (Array.isArray(src.homeLanguages) && src.homeLanguages.length ? src.homeLanguages[0] : ''));
    var bi = normalizeBilingualLang(rawLang);
    var out = {
      fontFamily: normalizeFontFamily(src.fontFamily || src.font),
      pageSize: normalizePageSize(src.pageSize),
      form: normalizeForm(src.form),
      bilingualLang: bi,
      homeLanguages: bi ? [bi] : [],
    };
    if (src.selfReflection === true) out.selfReflection = true;
    if (src.deviceVoice === true) out.deviceVoice = true;
    return out;
  }

  function isDefaultUdl(d) {
    var cur = d || udlDefaults;
    return cur.fontFamily === 'arial' && cur.pageSize === 'letter' && cur.form === 'A' && !cur.bilingualLang && !cur.selfReflection && !cur.deviceVoice;
  }

  function loadUdlDefaults() {
    var fallback = normalizeUdlDefaults({});
    try {
      if (!window.localStorage) return fallback;
      var _h = window.AlloPacketStudioHelpers;
      var raw = _h && typeof _h.readStorageItem === 'function' ? _h.readStorageItem(window, UDL_STORE_KEY, null) : window.localStorage.getItem(UDL_STORE_KEY);
      if (!raw) return fallback;
      var parsed = _h && typeof _h.safeJsonParse === 'function'
        ? _h.safeJsonParse(raw, { fallback: null })
        : JSON.parse(raw, function (k, v) { return k === '__proto__' || k === 'constructor' || k === 'prototype' ? undefined : v; });
      return normalizeUdlDefaults(parsed);
    } catch (_) {
      return fallback;
    }
  }

  function saveUdlDefaults() {
    try {
      if (!window.localStorage) return;
      if (isDefaultUdl(udlDefaults)) {
        window.localStorage.removeItem(UDL_STORE_KEY);
      } else {
        var payload = {
          fontFamily: udlDefaults.fontFamily,
          pageSize: udlDefaults.pageSize,
          form: udlDefaults.form,
          bilingualLang: udlDefaults.bilingualLang,
        };
        if (udlDefaults.selfReflection) payload.selfReflection = true;
        if (udlDefaults.deviceVoice) payload.deviceVoice = true;
        window.localStorage.setItem(UDL_STORE_KEY, JSON.stringify(payload));
      }
    } catch (_) {}
  }

  function udlSummaryText(d) {
    var cur = normalizeUdlDefaults(d || udlDefaults);
    var fontEntry = PRINT_FONTS[cur.fontFamily] || PRINT_FONTS.arial;
    var pageLabel = cur.pageSize === 'a4' ? 'A4' : 'US Letter';
    var formLabel = formDisplayLabel(cur.form);
    var langPack = cur.bilingualLang ? resolveBilingualPack(cur.bilingualLang) : null;
    var langLabel = langPack ? (langPack.name + ' (' + langPack.nativeName + ')') : 'English only';
    return fontEntry.label + ', ' + pageLabel + ', ' + formLabel + ', ' + langLabel
      + (cur.selfReflection ? ', Self-reflection' : '')
      + (cur.deviceVoice ? ', Device voice' : '');
  }

  function syncUdlControls() {
    if ($('f-packs-font')) $('f-packs-font').value = udlDefaults.fontFamily;
    if ($('f-packs-page-size')) $('f-packs-page-size').value = udlDefaults.pageSize;
    if ($('f-packs-form')) $('f-packs-form').value = udlDefaults.form;
    if ($('f-packs-lang')) $('f-packs-lang').value = udlDefaults.bilingualLang;
    var refEl = $('f-packs-reflection');
    if (refEl) {
      refEl.checked = !!udlDefaults.selfReflection;
      if (refEl.parentElement && refEl.parentElement.classList) {
        refEl.parentElement.classList.toggle('is-on', !!udlDefaults.selfReflection);
      }
    }
    var dvEl = $('packs-device-voice');
    if (dvEl) {
      dvEl.checked = !!udlDefaults.deviceVoice;
      if (dvEl.parentElement && dvEl.parentElement.classList) {
        dvEl.parentElement.classList.toggle('is-on', !!udlDefaults.deviceVoice);
      }
    }
    var sum = $('packs-udl-summary');
    var sumTxt = udlSummaryText(udlDefaults);
    if (sum) sum.textContent = 'Using classroom defaults: ' + sumTxt + '.';
    var now = $('packs-udl-now');
    if (now) now.textContent = sumTxt;
    var resetBtn = $('btn-reset-udl-defaults');
    if (resetBtn) resetBtn.disabled = isDefaultUdl(udlDefaults);
    var sb = window.AlloPacketStationBilingual;
    var udlBox = $('packs-udl-defaults');
    if (udlBox && sb && typeof sb.renderBilingualPreview === 'function') {
      sb.renderBilingualPreview(document, udlBox, udlDefaults.bilingualLang ? [udlDefaults.bilingualLang] : [], { allLanguages: true });
    }
  }

  function getUdlDefaults(overrides) {
    var merged = Object.assign({}, udlDefaults, overrides && typeof overrides === 'object' ? overrides : {});
    return normalizeUdlDefaults(merged);
  }

  function setUdlDefaults(partial) {
    if (!partial || typeof partial !== 'object') return getUdlDefaults();
    var next = normalizeUdlDefaults(Object.assign({}, udlDefaults, partial));
    udlDefaults.fontFamily = next.fontFamily;
    udlDefaults.pageSize = next.pageSize;
    udlDefaults.form = next.form;
    udlDefaults.bilingualLang = next.bilingualLang;
    udlDefaults.selfReflection = !!next.selfReflection;
    udlDefaults.deviceVoice = !!next.deviceVoice;
    saveUdlDefaults();
    syncUdlControls();
    return getUdlDefaults();
  }

  function resetUdlDefaults() {
    udlDefaults.fontFamily = 'arial';
    udlDefaults.pageSize = 'letter';
    udlDefaults.form = 'A';
    udlDefaults.bilingualLang = '';
    udlDefaults.selfReflection = false;
    udlDefaults.deviceVoice = false;
    saveUdlDefaults();
    syncUdlControls();
    return getUdlDefaults();
  }

  function hash32(str) {
    var h = 2166136261;
    var s = String(str || '');
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function seededShuffle(items, seedKey) {
    var arr = Array.isArray(items) ? items.slice() : [];
    if (arr.length < 2) return arr;
    var rng = mulberry32(hash32(seedKey));
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    // Guarantee non-trivial order change when deterministic shuffle collides with identity on small lists
    var same = true;
    for (var k = 0; k < arr.length; k++) {
      if (arr[k] !== items[k]) { same = false; break; }
    }
    if (same) arr = arr.slice(1).concat(arr[0]);
    return arr;
  }

  function applyFormOrder(items, form, packId, formSeed) {
    var list = Array.isArray(items) ? items.slice() : [];
    var f = normalizeForm(form);
    if (f === 'A' || list.length < 2) return list;
    var key = f === 'mix'
      ? ('form:mix:' + String(formSeed || '1') + ':' + String(packId || 'pack'))
      : ('form:' + f + ':' + String(packId || 'pack'));
    return seededShuffle(list, key);
  }

  function fileSize(bytes) {
    if (!(bytes > 0)) return '0 KB';
    return bytes >= 1048576 ? (bytes / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(bytes / 1024)) + ' KB';
  }

  function showStatus(msg) {
    var box = $('pack-action-status');
    if (box) {
      box.textContent = msg || '';
      box.hidden = !msg;
    }
    if (msg) announce(msg);
  }

  function clearPreview() {
    if (activePreviewSession && typeof activePreviewSession.stop === 'function') {
      try { activePreviewSession.stop(); } catch (_) {}
    }
    activePreviewSession = null;
    if (activePreviewUrl) {
      try { URL.revokeObjectURL(activePreviewUrl); } catch (_) {}
      activePreviewUrl = '';
    }
  }

  function downloadBlob(blob, filename) {
    var _h = window.AlloPacketStudioHelpers;
    if (_h && typeof _h.downloadBlob === 'function') {
      _h.downloadBlob(document, window, filename, blob, '', { revokeMs: 60000 });
      return;
    }
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    var ok = false;
    try {
      document.body.appendChild(a);
      a.click();
      ok = true;
    } finally {
      if (a.parentNode) a.parentNode.removeChild(a);
      setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, ok ? 60000 : 0);
    }
  }

  function loadLocalScript(src, markerAttr, readyCheck) {
    if (typeof readyCheck === 'function' && readyCheck()) return Promise.resolve(true);
    return new Promise(function (resolve) {
      var cleanDead = function (node) {
        try { if (node && node.parentNode) node.parentNode.removeChild(node); } catch (_) {}
      };
      var existing = document.querySelector('script[' + markerAttr + ']');
      var settled = false, timer = 0;
      var finish = function (node, ok) {
        if (settled) return;
        settled = true;
        if (timer) { try { window.clearTimeout(timer); } catch (_) {} timer = 0; }
        var good = !!ok && (typeof readyCheck !== 'function' || !!readyCheck());
        if (!good) cleanDead(node);
        resolve(good);
      };
      if (existing) {
        if (typeof readyCheck === 'function' && readyCheck()) { resolve(true); return; }
        existing.addEventListener('load', function () { finish(existing, true); }, { once: true });
        existing.addEventListener('error', function () { finish(existing, false); }, { once: true });
        if (typeof window.setTimeout === 'function') timer = window.setTimeout(function () { finish(existing, false); }, 12000);
        return;
      }
      var sc = document.createElement('script');
      sc.src = src;
      sc.setAttribute(markerAttr, '1');
      sc.addEventListener('load', function () { finish(sc, true); }, { once: true });
      sc.addEventListener('error', function () { finish(sc, false); }, { once: true });
      if (typeof window.setTimeout === 'function') timer = window.setTimeout(function () { finish(sc, false); }, 12000);
      (document.head || document.documentElement).appendChild(sc);
    });
  }

  var READ_ALOUD_CLIP_SCRIPTS = {
    manipulatives: { src: 'packets_read_aloud_manipulatives.js', attr: 'data-allo-ra-manip', key: 'manipulatives' },
    stem_lab: { src: 'packets_read_aloud_stem_lab.js', attr: 'data-allo-ra-stem', key: 'stem_lab' },
    life_skills: { src: 'packets_read_aloud_life_skills.js', attr: 'data-allo-ra-life', key: 'life_skills' },
    sel: { src: 'packets_read_aloud_sel.js', attr: 'data-allo-ra-sel', key: 'sel' },
    choice: { src: 'packets_read_aloud_choice.js', attr: 'data-allo-ra-choice', key: 'choice' },
  };

  var CORE_PACK_BUILDER_SCRIPTS = {
    math_practice: [{ src: 'packet_math_practice_builder.js', attr: 'data-allo-math-practice', check: function () { return !!window.AlloPacketMathPractice; } }],
    choice: [
      { src: 'packet_sort_write_adapters.js', attr: 'data-allo-sort-write', check: function () { return !!window.AlloSortWriteAdapters; } },
      { src: 'packet_choice_builder.js', attr: 'data-allo-choice-builder', check: function () { return !!window.AlloPacketChoice; } },
    ],
    maze: [{ src: 'packet_maze_builder.js', attr: 'data-allo-maze-builder', check: function () { return !!window.AlloPacketMaze; } }],
    manipulatives: [{ src: 'packet_manipulative_builder.js', attr: 'data-allo-manip-builder', check: function () { return !!window.AlloPacketManipulatives; } }],
    stem_lab: [{ src: 'packet_stem_lab_builder.js', attr: 'data-allo-stem-builder', check: function () { return !!window.AlloPacketStemLab; } }],
    life_skills: [{ src: 'packet_life_skills_builder.js', attr: 'data-allo-life-builder', check: function () { return !!window.AlloPacketLifeSkills; } }],
    aac: [{ src: 'packet_aac_builder.js', attr: 'data-allo-aac-builder', check: function () { return !!window.AlloPacketAac; } }],
    sel: [{ src: 'packet_sel_builder.js', attr: 'data-allo-sel-builder', check: function () { return !!window.AlloPacketSel; } }],
    playlist: [
      { src: 'packet_math_practice_builder.js', attr: 'data-allo-math-practice', check: function () { return !!window.AlloPacketMathPractice; } },
      { src: 'packet_sort_write_adapters.js', attr: 'data-allo-sort-write', check: function () { return !!window.AlloSortWriteAdapters; } },
      { src: 'packet_choice_builder.js', attr: 'data-allo-choice-builder', check: function () { return !!window.AlloPacketChoice; } },
      { src: 'packet_maze_builder.js', attr: 'data-allo-maze-builder', check: function () { return !!window.AlloPacketMaze; } },
      { src: 'packet_manipulative_builder.js', attr: 'data-allo-manip-builder', check: function () { return !!window.AlloPacketManipulatives; } },
      { src: 'packet_stem_lab_builder.js', attr: 'data-allo-stem-builder', check: function () { return !!window.AlloPacketStemLab; } },
      { src: 'packet_life_skills_builder.js', attr: 'data-allo-life-builder', check: function () { return !!window.AlloPacketLifeSkills; } },
      { src: 'packet_aac_builder.js', attr: 'data-allo-aac-builder', check: function () { return !!window.AlloPacketAac; } },
      { src: 'packet_sel_builder.js', attr: 'data-allo-sel-builder', check: function () { return !!window.AlloPacketSel; } },
      { src: 'packet_playlist_builder.js', attr: 'data-allo-playlist-builder', check: function () { return !!window.AlloPacketPlaylist; } },
    ],
  };

  function ensureCorePackBuilders(kinds) {
    var queue = [];
    var seen = Object.create(null);
    var pushSpec = function (spec) {
      if (!spec || seen[spec.src]) return;
      seen[spec.src] = true;
      if (typeof spec.check === 'function' && spec.check()) return;
      queue.push(spec);
    };
    pushSpec({ src: 'word_sounds_take_home_loader.js', attr: 'data-allo-take-home', check: function () { return !!window.AlloWordSoundsTakeHome; } });
    (Array.isArray(kinds) ? kinds : [kinds]).forEach(function (raw) {
      var k = String(raw || '').toLowerCase();
      var specs = CORE_PACK_BUILDER_SCRIPTS[k];
      if (Array.isArray(specs)) specs.forEach(pushSpec);
    });
    if (!queue.length) return null;
    return queue.reduce(function (chain, spec) {
      return chain.then(function () {
        return loadLocalScript(spec.src, spec.attr, spec.check);
      });
    }, Promise.resolve(true));
  }

  function ensureAllDepsForPacks(packList, opts) {
    var list = Array.isArray(packList) ? packList : (packList ? [packList] : []);
    var kinds = list.map(function (p) { return p && p.buildKind; }).filter(Boolean);
    var tasks = [];
    var coreWait = ensureCorePackBuilders(kinds);
    if (coreWait) tasks.push(coreWait);
    var needHs = (opts && opts.forceHs) || list.some(packNeedsHsBuilders);
    if (needHs) {
      var hsWait = ensureHsReadingBuilders(list.length === 1 ? list[0] : null);
      if (hsWait) tasks.push(hsWait);
    }
    var needMathPlace = typeof packNeedsMathPlacementBuilder === 'function' && list.some(packNeedsMathPlacementBuilder);
    if (needMathPlace && typeof ensureMathPlacementBuilder === 'function') {
      var mpWait = ensureMathPlacementBuilder();
      if (mpWait) tasks.push(mpWait);
    }
    var raWait = ensureReadAloudClipsForKinds(kinds);
    if (raWait) tasks.push(raWait);
    return tasks.length ? Promise.all(tasks) : null;
  }

  function ensureReadAloudClipsForKinds(kinds) {
    var ua = (typeof navigator !== 'undefined' && navigator && navigator.userAgent) ? String(navigator.userAgent) : '';
    if (/jsdom/i.test(ua)) return null;
    var needed = [];
    var seen = Object.create(null);
    (Array.isArray(kinds) ? kinds : [kinds]).forEach(function (k) {
      var list = k === 'playlist' ? ['manipulatives', 'stem_lab', 'life_skills', 'sel', 'choice'] : [k];
      list.forEach(function (item) {
        if (!READ_ALOUD_CLIP_SCRIPTS[item] || seen[item]) return;
        seen[item] = true;
        var spec = READ_ALOUD_CLIP_SCRIPTS[item];
        var ready = !!(window.AlloPacketReadAloudClips && window.AlloPacketReadAloudClips[spec.key]);
        if (!ready) needed.push(spec);
      });
    });
    if (!needed.length) return null;
    return Promise.all(needed.map(function (spec) {
      return new Promise(function (resolve) {
        var settled = false;
        var finish = function () { if (!settled) { settled = true; resolve(true); } };
        var timer = setTimeout(finish, 3000);
        loadLocalScript(spec.src, spec.attr, function () {
          return !!(window.AlloPacketReadAloudClips && window.AlloPacketReadAloudClips[spec.key]);
        }).then(function () { clearTimeout(timer); finish(); }, function () { clearTimeout(timer); finish(); });
      });
    }));
  }

  function gramZonesForPack(pack) {
    if (!pack) return ['elem', 'bridge', 'builder', 'advanced'];
    var stages = pack.buildConfig && Array.isArray(pack.buildConfig.stages) ? pack.buildConfig.stages : [];
    var gramStages = stages.filter(function (st) {
      return st && /^gram_/.test(String(st.activity || ''));
    });
    if (!gramStages.length) return [];
    var bank = window.AlloGrammarBank;
    var byId = Object.create(null);
    if (bank && Array.isArray(bank.UNITS)) {
      bank.UNITS.forEach(function (u) {
        if (u && u.id && u.zone) byId[u.id] = String(u.zone).toLowerCase();
      });
    }
    var seen = Object.create(null);
    var out = [];
    var unknown = false;
    gramStages.forEach(function (st) {
      var uid = st.unitId || st.gramUnitId || st.starterId || (st.params && st.params.unitId) || '';
      var z = uid && byId[uid] ? byId[uid] : '';
      if (!/^(elem|bridge|builder|advanced)$/.test(z)) { unknown = true; return; }
      if (!seen[z]) { seen[z] = true; out.push(z); }
    });
    return unknown || !out.length ? ['elem', 'bridge', 'builder', 'advanced'] : out;
  }

  function ensureHsReadingBuilders(pack) {
    var ua = (typeof navigator !== 'undefined' && navigator && navigator.userAgent) ? String(navigator.userAgent) : '';
    var coreLoaderWait = window.AlloWordSoundsTakeHome ? null : loadLocalScript('word_sounds_take_home_loader.js', 'data-allo-take-home', function () { return !!window.AlloWordSoundsTakeHome; });
    if (/jsdom/i.test(ua)) return coreLoaderWait;
    var readyAll = !!(window.AlloWordSoundsTakeHome && window.AlloPacketMorphology && window.AlloPacketComprehension && window.AlloPacketGrammar && window.AlloPacketHsPlacement);
    var recordings = {
      elem: 'packets_gram_audio_shards/elem.js',
      bridge: 'packets_gram_audio_shards/bridge.js',
      builder: 'packets_gram_audio_shards/builder.js',
      advanced: 'packets_gram_audio_shards/advanced.js',
    };
    var zoneReady = function (zone) {
      var audio = window.AlloGramModelAudio;
      return !!(audio && audio.loadedZones && audio.loadedZones[zone]);
    };
    if (readyAll && gramZonesForPack(pack).every(zoneReady) && window.AlloMorphContextAudio) return null;
    var loadSeq = function (bankSrc, bankAttr, bankCheck, builderSrc, builderAttr, builderCheck) {
      return loadLocalScript(bankSrc, bankAttr, bankCheck).then(function () {
        return loadLocalScript(builderSrc, builderAttr, builderCheck);
      });
    };
    return Promise.all([
      coreLoaderWait || Promise.resolve(true),
      loadSeq('packets_morphology_bank.js', 'data-allo-morph-bank', function () { return !!window.AlloMorphologyBank; },
        'packet_morphology_builder.js', 'data-allo-morph-builder', function () { return !!window.AlloPacketMorphology; }),
      loadSeq('packets_comp_passages.js', 'data-allo-comp-bank', function () { return !!window.AlloCompPassages; },
        'packet_comprehension_builder.js', 'data-allo-comp-builder', function () { return !!window.AlloPacketComprehension; }),
      loadSeq('packets_grammar_bank.js', 'data-allo-gram-bank', function () { return !!window.AlloGrammarBank; },
        'packet_grammar_builder.js', 'data-allo-gram-builder', function () { return !!window.AlloPacketGrammar; }).then(function () {
          var zones = gramZonesForPack(pack);
          return Promise.all(zones.map(function (z) {
            return loadLocalScript(recordings[z], 'data-allo-gram-shard-' + z, function () {
              return zoneReady(z);
            }).catch(function () {});
          }));
        }),
      loadLocalScript('packets_morph_context_audio.js', 'data-allo-morph-ctx-audio', function () { return !!window.AlloMorphContextAudio; }).catch(function () {}),
      loadLocalScript('packet_hs_placement_builder.js', 'data-allo-hs-place', function () { return !!window.AlloPacketHsPlacement; }),
    ]);
  }

  function packNeedsHsBuilders(pack) {
    if (!pack) return false;
    if (pack.buildKind === 'hs_placement' || pack.hsTrack || pack.msTrack) return true;
    var stages = pack.buildConfig && Array.isArray(pack.buildConfig.stages) ? pack.buildConfig.stages : [];
    return stages.some(function (st) {
      var a = String((st && st.activity) || '');
      return /^(morph_|comp_|gram_)/.test(a);
    });
  }

  function ensureMathPlacementBuilder() {
    var ua = (typeof navigator !== 'undefined' && navigator && navigator.userAgent) ? String(navigator.userAgent) : '';
    if (/jsdom/i.test(ua)) return null;
    var secLoader = window.AlloPacketReadAloudMathSecondaryLoader;
    var secStore = window.AlloPacketReadAloudClips && window.AlloPacketReadAloudClips.math_secondary;
    var hasAllSecShards = !!(secStore && (!secLoader || !Array.isArray(secLoader.shards)
      || secLoader.shards.every(function (s) { return !!(secStore.loadedShards && secStore.loadedShards[s.id]); })));
    if (window.AlloPacketMathPlacement && window.AlloPacketMathSecondary && window.AlloPacketMathRender && hasAllSecShards) return null;
    return Promise.all([
      loadLocalScript('packets_math_render.js', 'data-allo-math-render', function () { return !!window.AlloPacketMathRender; }).catch(function () {}),
      loadLocalScript('packets_math_secondary_audio_shards/index.js', 'data-allo-math-sec-audio', function () {
        return !!window.AlloPacketReadAloudMathSecondaryLoader;
      }).then(function () {
        var ldr = window.AlloPacketReadAloudMathSecondaryLoader;
        return (ldr && typeof ldr.ensureAll === 'function') ? ldr.ensureAll() : null;
      }).catch(function () {}),
      loadLocalScript('packet_math_placement_builder.js', 'data-allo-math-place', function () { return !!window.AlloPacketMathPlacement; }),
      loadLocalScript('packet_math_secondary_builder.js', 'data-allo-math-sec', function () { return !!window.AlloPacketMathSecondary; }),
    ]);
  }

  function packNeedsMathPlacementBuilder(pack) {
    if (!pack) return false;
    if (pack.buildKind === 'math_placement' || pack.buildKind === 'math_secondary_practice' || pack.buildKind === 'math_secondary' || pack.mathTrack || pack.mathWeeklyTrack || pack.mathBand) return true;
    var cfg = pack.buildConfig || {};
    if (cfg.arcId && /^arc_math_/.test(String(cfg.arcId))) return true;
    if (Array.isArray(cfg.stages) && cfg.stages.some(function (st) { return st && (st.source === 'mathSecondary' || /^math_sec_/.test(String(st.activity || ''))); })) return true;
    return false;
  }

  function ensureDocxTools() {
    var hasZip = function () {
      return !!(window.AlloPacketZip && typeof window.AlloPacketZip.create === 'function');
    };
    var hasDocx = function () {
      return !!(window.AlloPacketDocx
        && typeof window.AlloPacketDocx.buildGeneralHandoutDocx === 'function');
    };
    return loadLocalScript('packets_zip.js', 'data-allo-zip', hasZip).then(function (zipOk) {
      if (!zipOk) return null;
      return loadLocalScript('packets_docx.js', 'data-allo-docx', hasDocx).then(function (docxOk) {
        return docxOk ? window.AlloPacketDocx : null;
      });
    });
  }

  function resolvePack(packOrId) {
    if (!catalog) catalog = window.AlloPacketStarterPacks || null;
    if (!packOrId) return null;
    if (typeof packOrId === 'string') {
      return catalog && typeof catalog.packById === 'function' ? catalog.packById(packOrId) : null;
    }
    return packOrId;
  }

  function buildPackPacket(packOrId, overrides) {
    var pack = resolvePack(packOrId);
    if (!pack) throw new Error('Unknown starter pack.');
    if (!catalog || typeof catalog.buildPackFile !== 'function') {
      throw new Error('Starter pack catalog is not loaded.');
    }
    var udl = getUdlDefaults(overrides);
    var baseLoader = window.AlloWordSoundsTakeHome;
    if (!baseLoader || typeof baseLoader.buildHtml !== 'function') {
      return catalog.buildPackFile(pack);
    }

    var packCopy = JSON.parse(JSON.stringify(pack));
    if (!packCopy.buildConfig) packCopy.buildConfig = {};
    if (udl.bilingualLang) {
      var prevLangs = Array.isArray(packCopy.buildConfig.homeLanguages) ? packCopy.buildConfig.homeLanguages : [];
      packCopy.buildConfig.homeLanguages = [udl.bilingualLang].concat(prevLangs.filter(function (c) { return c !== udl.bilingualLang; })).slice(0, 22);
    }
    if (udl.deviceVoice === true) {
      packCopy.buildConfig.deviceVoice = true;
    }
    if (udl.form !== 'A' && !packCopy.canonicalBenchmark) {
      packCopy.buildConfig.form = udl.form === 'mix' ? 'Form Mix' : ('Form ' + udl.form);
    }

    var wrappedLoader = Object.assign({}, baseLoader, {
      buildHtml: function (lesson, opts) {
        var nextLesson = lesson && typeof lesson === 'object' ? Object.assign({}, lesson) : lesson;
        var nextOpts = opts && typeof opts === 'object' ? Object.assign({}, opts) : {};
        if (udl.bilingualLang && nextLesson && typeof nextLesson === 'object') {
          var existing = Array.isArray(nextOpts.homeLanguages) ? nextOpts.homeLanguages
            : (Array.isArray(nextLesson.homeLanguages) ? nextLesson.homeLanguages : []);
          var merged = [udl.bilingualLang].concat(existing.filter(function (c) { return c !== udl.bilingualLang; })).slice(0, 22);
          nextLesson.homeLanguages = merged;
          nextOpts.homeLanguages = merged;
          if (!nextOpts.stationBilingual && window.AlloPacketStationBilingual) {
            nextOpts.stationBilingual = window.AlloPacketStationBilingual;
          }
        }
        if (udl.form !== 'A' && nextLesson && typeof nextLesson === 'object' && !pack.canonicalBenchmark) {
          if (!nextLesson.form) nextLesson.form = formBadgeLabel(udl.form);
        }
        return baseLoader.buildHtml(nextLesson, nextOpts);
      },
    });

    var mathSecClips = packNeedsMathPlacementBuilder(packCopy)
      ? ((window.AlloPacketReadAloudClips && window.AlloPacketReadAloudClips.math_secondary) || null)
      : null;

    return catalog.buildPackFile(packCopy, {
      loader: wrappedLoader,
      stationBilingual: window.AlloPacketStationBilingual || null,
      morphology: window.AlloPacketMorphology || null,
      comprehension: window.AlloPacketComprehension || null,
      grammar: window.AlloPacketGrammar || null,
      hsPlacement: window.AlloPacketHsPlacement || null,
      mathPlacement: window.AlloPacketMathPlacement || null,
      mathSecondary: window.AlloPacketMathSecondary || null,
      mathRender: window.AlloPacketMathRender || null,
      readAloudClips: mathSecClips || undefined,
    });
  }

  function extractPackWorksheetData(pack, udl) {
    var cfg = pack.buildConfig || {};
    var kind = pack.buildKind || (pack.draft && pack.draft.kind) || 'general';
    var directions = 'Read each prompt carefully and write or circle your best answer.';
    var rawItems = [];
    var nonScored = Array.isArray(pack.features) && pack.features.indexOf('Non-Scored Support') >= 0;
    var isCheckPack = (cfg && (cfg.mode === 'probe' || cfg.mode === 'check'))
      || (pack.draft && (pack.draft.mode === 'probe' || pack.draft.mode === 'check' || (pack.draft.helpPlan && pack.draft.helpPlan.mode === 'check')))
      || (Array.isArray(pack.features) && pack.features.indexOf('Check') >= 0 && pack.features.indexOf('Practice') < 0);
    var effectiveForm = pack.canonicalBenchmark
      ? normalizeForm((pack.canonicalBenchmark && pack.canonicalBenchmark.form) || (cfg && cfg.form) || 'A')
      : normalizeForm(udl && udl.form);
    var preserveOrder = !!pack.canonicalBenchmark;
    var workedExamples = [];
    var seenExamples = Object.create(null);
    var pushWorkedExample = function (label, text) {
      if (isCheckPack || workedExamples.length >= 3) return;
      var cleanText = String(text || '').replace(/\s+/g, ' ').trim().slice(0, 280);
      if (!cleanText) return;
      var key = cleanText.toLowerCase();
      if (seenExamples[key]) return;
      seenExamples[key] = true;
      workedExamples.push({ label: String(label || '').replace(/\s+/g, ' ').trim().slice(0, 60), text: cleanText });
    };

    if (pack.draft && pack.draft.kind === 'word_sounds' && Array.isArray(pack.draft.words)) {
      directions = 'Say each word aloud, fill in the missing vowel, and write the full word on the line.';
      pushWorkedExample('Tap & blend sounds', 'Say each sound slowly, slide them together, and check the vowel. Example: /m/ /a/ /p/ \u2192 map (m_p \u2192 map).');
      rawItems = pack.draft.words.map(function (w) {
        var word = String(w || '').trim();
        var masked = word.replace(/[aeiou]/i, '_');
        return { prompt: 'Complete the word: ' + masked + '   (word sounds practice)', answer: word, writeLines: 1 };
      });
    } else if (pack.draft && pack.draft.kind === 'vocab' && Array.isArray(pack.draft.entries)) {
      directions = isCheckPack
        ? 'Write the meaning of each vocabulary word or use it in one clear sentence.'
        : 'Study each vocabulary word and meaning, then write one clear sentence using the word.';
      pushWorkedExample('Context clue check', 'Read the meaning, connect it to a familiar word or picture, then write one clear sentence that shows what the word means.');
      rawItems = pack.draft.entries.map(function (e) {
        return {
          prompt: isCheckPack
            ? String(e.word || '').trim()
            : (e.word + ' — ' + e.meaning + (e.example ? (' (Example: ' + e.example + ')') : '')),
          answer: e.word + ': ' + e.meaning,
          writeLines: 1,
        };
      });
    } else if (pack.draft && pack.draft.kind === 'sound_check' && Array.isArray(pack.draft.samplePrompts)) {
      directions = 'Adult-led sound check recording sheet: read each prompt aloud and circle Quick (< 2 s), Slow (2+ s), or Missed.';
      rawItems = pack.draft.samplePrompts.map(function (p) {
        return {
          prompt: p.level + ' — ' + p.prompt + '   [ Quick   Slow   Missed ]',
          answer: p.answer,
          writeLines: 0,
        };
      });
    } else if (pack.draft && pack.draft.kind === 'word_reading_cat' && Array.isArray(pack.draft.samplePrompts)) {
      directions = 'Adult-led decoding check recording sheet: have the student read each word aloud and circle Quick (< 2.5 s), Slow (2.5+ s), or Missed.';
      rawItems = pack.draft.samplePrompts.map(function (p) {
        return {
          prompt: p.tier + ' — ' + p.word + '   [ Quick   Slow   Missed ]',
          answer: p.word + ' (' + p.tier + ')',
          writeLines: 0,
        };
      });
    } else if (pack.draft && pack.draft.kind === 'math_check' && Array.isArray(pack.draft.sampleProblems)) {
      directions = 'Solve each problem neatly and write the answer on the line.';
      rawItems = pack.draft.sampleProblems.map(function (prob) {
        return {
          prompt: String(prob.expr || prob) + ' ______',
          answer: prob.answer != null ? String(prob.answer) : '',
          writeLines: 1,
        };
      });
    } else if (pack.draft && pack.draft.kind === 'cbm_lnf_ran' && Array.isArray(pack.draft.symbols)) {
      directions = 'Point to each letter from left to right and say its name aloud as accurately and steadily as you can.';
      var syms = pack.draft.symbols.slice();
      for (var si = 0; si < syms.length; si += 4) {
        var rowSyms = syms.slice(si, si + 4);
        rawItems.push({
          prompt: rowSyms.join('      '),
          answer: rowSyms.join(', '),
          writeLines: 0,
        });
      }
    } else if (pack.draft && pack.draft.kind === 'read_along' && typeof pack.draft.text === 'string') {
      directions = 'Read each paragraph aloud, underline one key detail, and answer the reflection prompt at the bottom.';
      pushWorkedExample('Read-Along routine', 'Track each sentence from left to right, pause at periods, underline one key fact per paragraph, and retell the main idea in your own words.');
      var paras = pack.draft.text.split(/\n\s*\n/).map(function (s) { return s.trim(); }).filter(Boolean);
      rawItems = paras.map(function (para, pi) {
        return {
          prompt: 'Part ' + (pi + 1) + ': ' + para,
          answer: 'Fluency read-aloud check',
          writeLines: 1,
        };
      });
    } else if (kind === 'math_practice' && window.AlloPacketMathPractice && typeof window.AlloPacketMathPractice.lessonFromMathPractice === 'function') {
      directions = 'Solve each math fact and write the answer on the line.';
      var mpLesson = window.AlloPacketMathPractice.lessonFromMathPractice(Object.assign({}, cfg, {
        loader: window.AlloWordSoundsTakeHome || null,
      }));
      var mpItems = mpLesson && mpLesson.blocks && mpLesson.blocks[0] && Array.isArray(mpLesson.blocks[0].items)
        ? mpLesson.blocks[0].items : [];
      rawItems = mpItems.slice(0, 16).map(function (it) {
        var expr = it.prompt || it.word || (it.display || '');
        var ans = it.answer != null ? String(it.answer) : (it.target != null ? String(it.target) : '');
        return { prompt: String(expr) + ' = ______', answer: ans, writeLines: 1 };
      });
      if (!isCheckPack) {
        if (window.AlloMathWorksheet && typeof window.AlloMathWorksheet.workedExamplesForMathFacts === 'function') {
          window.AlloMathWorksheet.workedExamplesForMathFacts(mpItems.map(function (it) { return it.word || it.prompt || ''; })).forEach(function (ex) {
            pushWorkedExample(ex.label, ex.text);
          });
        } else if (cfg.factSet === 'add-make-10') {
          pushWorkedExample('Make 10', '6 + 4 = 10. Picture a full ten-frame with two parts making 10.');
        } else if (cfg.factSet && /^mul-/.test(cfg.factSet)) {
          pushWorkedExample('Split into friendly facts', '6 \u00d7 3 -> (5 \u00d7 3) + (1 \u00d7 3) = 15 + 3 = 18.');
        } else {
          pushWorkedExample('Fact strategy', 'Use a friendly anchor fact (Make 10, Doubles, or \u00d7 5) and adjust by 1 group.');
        }
      }
    } else if (kind === 'manipulatives' && window.AlloPacketManipulatives && (typeof window.AlloPacketManipulatives.findStarter === 'function' || typeof window.AlloPacketManipulatives.starterById === 'function')) {
      directions = 'Use visual models or draw sketches to solve each math problem.';
      var mnLookup = typeof window.AlloPacketManipulatives.findStarter === 'function' ? window.AlloPacketManipulatives.findStarter : window.AlloPacketManipulatives.starterById;
      var mnSt = mnLookup(cfg.starterId);
      if (mnSt && Array.isArray(mnSt.items)) {
        rawItems = mnSt.items.map(function (it, idx) {
          pushWorkedExample(it.word || ('Problem ' + (idx + 1)), it.workedExample);
          return {
            prompt: String(it.prompt || it.word || ''),
            answer: it.target != null ? String(it.target) : (it.targetValue != null ? String(it.targetValue) : ''),
            writeLines: 2,
          };
        });
      }
    } else if (kind === 'maze' && window.AlloPacketMaze && typeof window.AlloPacketMaze.passageById === 'function') {
      directions = 'Read the passage and circle the word that fits best in each blank.';
      if (!isCheckPack) {
        pushWorkedExample('Read past the blank', 'Read the whole sentence before and after the blank, test all three choices aloud, and circle the one that makes sense. Example: "The bird built a (nest / cloud / lamp) in the tree." \u2192 nest.');
      }
      var psg = window.AlloPacketMaze.passageById(cfg.passageId);
      if (psg && typeof window.AlloPacketMaze.generateMaze === 'function') {
        var mzBuilt = window.AlloPacketMaze.generateMaze(psg.passage, { everyN: psg.everyN || 7 });
        var blanks = mzBuilt && Array.isArray(mzBuilt.items) ? mzBuilt.items : [];
        rawItems = blanks.slice(0, 15).map(function (b, idx) {
          var choices = Array.isArray(b.choices) ? b.choices.slice() : [];
          if (!pack.canonicalBenchmark && effectiveForm !== 'A' && choices.length > 1) {
            choices = seededShuffle(choices, 'maze-ch:' + effectiveForm + ':' + pack.id + ':' + idx);
          }
          var lead = String(b.before || '').trim();
          var trail = String(b.after || '').trim();
          if (lead.length > 110) lead = '...' + lead.slice(lead.length - 105).replace(/^\S*\s+/, '');
          if (trail.length > 60) trail = trail.slice(0, 55).replace(/\s+\S*$/, '') + '...';
          var ctx = (lead || trail) ? (lead + ' ______ ' + trail).trim() : ('Blank #' + (idx + 1) + ': Choose the word that fits the sentence.');
          return {
            prompt: ctx,
            choices: choices,
            answer: b.answer || b.target || '',
          };
        });
      }
      if (!rawItems.length && psg && psg.passage) {
        var sents = String(psg.passage).split(/(?<=[.!?])\s+/).filter(Boolean).slice(0, 8);
        rawItems = sents.map(function (s, idx) {
          return { prompt: 'Sentence ' + (idx + 1) + ': ' + s, answer: '', writeLines: 1 };
        });
      }
    } else if (kind === 'choice' && window.AlloPacketChoice && typeof window.AlloPacketChoice.templateById === 'function') {
      var tpl = window.AlloPacketChoice.templateById(cfg.templateId);
      var item = tpl && tpl.item ? tpl.item : null;
      if (item && item.workedExample) pushWorkedExample(item.word || pack.title, item.workedExample);
      if (item && Array.isArray(item.pathways)) {
        item.pathways.forEach(function (pw) {
          if (pw && pw.data && pw.data.workedExample) pushWorkedExample(pw.title || pw.kind, pw.data.workedExample);
        });
      }
      if (item && Array.isArray(item.cards) && item.cards.length) {
        directions = 'Sort each card into the matching category.';
        var catNames = Object.create(null);
        (item.categories || []).forEach(function (c) { catNames[c.id] = c.label; });
        var catList = (item.categories || []).map(function (c) { return c.label; });
        rawItems = item.cards.map(function (c) {
          return {
            prompt: c.text + (c.detail ? (' (' + c.detail + ')') : ''),
            choices: catList,
            answer: catNames[c.category] || c.category || '',
          };
        });
      } else if (item && Array.isArray(item.steps) && item.steps.length) {
        directions = 'Number the steps in the correct sequence from first to last.';
        rawItems = item.steps.map(function (s, idx) {
          return {
            prompt: (s.label ? (s.label + ': ') : '') + s.text,
            answer: 'Step ' + (idx + 1),
            writeLines: 1,
          };
        });
        if (rawItems.length > 1) {
          rawItems = seededShuffle(rawItems, 'seq:' + effectiveForm + ':' + pack.id + ':' + String((udl && udl.formSeed) || '1'));
        }
        preserveOrder = true;
      } else if (item && Array.isArray(item.pathways) && item.pathways.length) {
        directions = 'Choose one UDL pathway below (Sort, Sequence, or Writing Frame) to show what you know.';
        rawItems = item.pathways.map(function (pw) {
          var detail = pw.prompt || (pw.data && pw.data.prompt) || pw.title || '';
          return {
            prompt: (pw.title || 'Pathway') + ': ' + detail,
            answer: pw.kind === 'tiered_writing' ? 'Open response' : (pw.title || 'Completed pathway'),
            writeLines: 3,
          };
        });
      } else if (item && (item.prompt || Array.isArray(item.frames))) {
        var frames = Array.isArray(item.frames) ? item.frames : (Array.isArray(item.sentenceFrames) ? item.sentenceFrames : []);
        directions = (item.prompt ? (String(item.prompt).trim() + ' ') : '')
          + (isCheckPack ? 'Read the prompt carefully and write your own response.' : 'Use the source note, word bank, and sentence frames below to draft your response.');
        if (item.passage) {
          rawItems.push({
            prompt: (item.passageTitle ? (item.passageTitle + ' — ') : 'Source passage — ') + String(item.passage).trim(),
            answer: '',
            writeLines: 0,
          });
        }
        if (!isCheckPack && Array.isArray(item.wordBank) && item.wordBank.length) {
          rawItems.push({
            prompt: 'Word bank: ' + item.wordBank.join(', '),
            answer: '',
            writeLines: 0,
          });
        }
        if (!isCheckPack && frames.length) {
          frames.forEach(function (fr) {
            rawItems.push({ prompt: typeof fr === 'string' ? fr : (fr.label || fr.text || fr.starter || ''), answer: 'Student response', writeLines: 3 });
          });
        } else {
          rawItems.push({ prompt: item.prompt || pack.summary, answer: 'Student response', writeLines: 4 });
        }
        preserveOrder = true;
      }
    } else if (kind === 'stem_lab' && window.AlloPacketStemLab && typeof window.AlloPacketStemLab.starterById === 'function') {
      directions = 'Use the lab model or data table to answer each STEM investigation question.';
      var slSt = window.AlloPacketStemLab.starterById(cfg.starterId);
      if (slSt && Array.isArray(slSt.items)) {
        rawItems = slSt.items.map(function (it, idx) {
          pushWorkedExample(it.word || ('Item ' + (idx + 1)), it.workedExample);
          var ch = Array.isArray(it.choices) ? it.choices.slice() : (Array.isArray(it.options) ? it.options.slice() : []);
          return {
            prompt: String(it.prompt || it.question || it.word || ''),
            choices: ch,
            answer: it.answer != null ? String(it.answer) : (it.target != null ? String(it.target) : ''),
            writeLines: ch.length ? 0 : 2,
          };
        });
      }
    } else if (kind === 'life_skills' && window.AlloPacketLifeSkills && (typeof window.AlloPacketLifeSkills.findStarter === 'function' || typeof window.AlloPacketLifeSkills.starterById === 'function' || typeof window.AlloPacketLifeSkills.lessonFromLifeSkills === 'function')) {
      directions = 'Read each everyday community or transition scenario and choose or write the safest answer.';
      var lsLookup = typeof window.AlloPacketLifeSkills.findStarter === 'function' ? window.AlloPacketLifeSkills.findStarter : window.AlloPacketLifeSkills.starterById;
      var lsSt = typeof lsLookup === 'function' ? lsLookup(cfg.starterId) : null;
      var lsItems = lsSt && Array.isArray(lsSt.items) ? lsSt.items : [];
      if (!lsItems.length && typeof window.AlloPacketLifeSkills.lessonFromLifeSkills === 'function') {
        var lsLesson = window.AlloPacketLifeSkills.lessonFromLifeSkills(Object.assign({}, cfg, { loader: window.AlloWordSoundsTakeHome || null }));
        if (lsLesson && Array.isArray(lsLesson.blocks)) {
          lsLesson.blocks.forEach(function (b) {
            if (Array.isArray(b.items)) lsItems = lsItems.concat(b.items);
          });
        }
      }
      rawItems = lsItems.slice(0, 12).map(function (it, idx) {
        pushWorkedExample(it.word || ('Scenario ' + (idx + 1)), it.workedExample);
        var ch = Array.isArray(it.choices) ? it.choices.map(function (c) { return typeof c === 'string' ? c : (c.label || c.text || ''); }) : [];
        return {
          prompt: String(it.prompt || it.question || it.word || ''),
          choices: ch.filter(Boolean),
          answer: it.answer != null ? String(it.answer) : (it.target != null ? String(it.target) : ''),
          writeLines: ch.length ? 0 : 2,
        };
      });
    } else if (kind === 'aac' && window.AlloPacketAac && typeof window.AlloPacketAac.starterById === 'function') {
      directions = 'Paper communication board backup. Point to or circle symbols to build messages.';
      nonScored = true;
      pushWorkedExample('How to model on paper', 'Point to 1\u20132 core symbols while speaking naturally (for example, "MORE + HELP" or "WANT + BREAK"), then pause calmly for a response.');
      var aacSt = window.AlloPacketAac.starterById(cfg.starterId);
      var folders = aacSt && Array.isArray(aacSt.folders) ? aacSt.folders : [];
      folders.forEach(function (f) {
        var tiles = Array.isArray(f.tiles) ? f.tiles : (Array.isArray(f.buttons) ? f.buttons : []);
        var labels = tiles.map(function (t) { return t.label || t.text || ''; }).filter(Boolean);
        if (labels.length) {
          rawItems.push({ prompt: (f.name || f.label || f.title || 'Board') + ': ' + labels.join('  |  '), answer: '', writeLines: 1 });
        }
      });
    } else if (kind === 'sel' && window.AlloPacketSel && (typeof window.AlloPacketSel.findStarter === 'function' || typeof window.AlloPacketSel.starterById === 'function' || typeof window.AlloPacketSel.lessonFromSel === 'function')) {
      directions = 'Non-scored focus and regulation checklist. Notes stay private.';
      nonScored = true;
      pushWorkedExample('How to use this toolkit', 'Choose one calm-down or focus step first, check off each small step as you finish it, and keep personal reflection notes private unless you choose to share.');
      var selLookup = typeof window.AlloPacketSel.findStarter === 'function' ? window.AlloPacketSel.findStarter : window.AlloPacketSel.starterById;
      var selSt = typeof selLookup === 'function' ? selLookup(cfg.starterId) : null;
      var selSteps = (selSt && (selSt.items || selSt.steps || selSt.cards)) || [];
      if (!selSteps.length && typeof window.AlloPacketSel.lessonFromSel === 'function') {
        var selLesson = window.AlloPacketSel.lessonFromSel(Object.assign({}, cfg, { loader: window.AlloWordSoundsTakeHome || null }));
        if (selLesson && Array.isArray(selLesson.blocks)) {
          selLesson.blocks.forEach(function (b) {
            (b.items || []).forEach(function (it) {
              if (!it) return;
              var head = (it.word ? (it.word + ': ') : '') + String(it.prompt || '');
              if (head.trim()) selSteps.push(head.trim());
              if (Array.isArray(it.steps)) {
                it.steps.forEach(function (st) {
                  var txt = typeof st === 'string' ? st : (st && (st.label || st.text || st.title));
                  if (txt) selSteps.push('[ ] ' + txt);
                });
              }
            });
          });
        }
      }
      rawItems = selSteps.slice(0, 12).map(function (s) {
        return {
          prompt: typeof s === 'string' ? s : String(s.prompt || s.title || s.label || s.text || ''),
          answer: '',
          writeLines: 2,
        };
      });
    } else if (kind === 'playlist' && window.AlloPacketPlaylist) {
      directions = 'Follow each stage in your unit roadmap and check off each stage when finished.';
      pushWorkedExample('How to follow a unit playlist', 'Work through one stage at a time in order, check off the completed stage box, and take a brief reset before moving to the next stage.');
      var arc = typeof window.AlloPacketPlaylist.arcById === 'function' ? window.AlloPacketPlaylist.arcById(cfg.arcId) : null;
      var stageList = arc && Array.isArray(arc.stages) && arc.stages.length
        ? arc.stages
        : (arc && Array.isArray(arc.stageIds)
          ? arc.stageIds.map(function (sid) {
            return typeof window.AlloPacketPlaylist.stageById === 'function' ? (window.AlloPacketPlaylist.stageById(sid) || sid) : sid;
          })
          : []);
      rawItems = stageList.map(function (st, idx) {
        var label = typeof st === 'string' ? st : (st.title || st.label || st.stageId || st.id || ('Stage ' + (idx + 1)));
        var detail = (st && typeof st === 'object' && st.summary) ? (' — ' + st.summary) : '';
        return { prompt: 'Stage ' + (idx + 1) + ': ' + label + detail, answer: 'Stage complete', writeLines: 2 };
      });
    }

    if (!rawItems.length) {
      rawItems = [
        { prompt: pack.title + ' — Main idea or problem 1', answer: '', writeLines: 2 },
        { prompt: pack.title + ' — Practice item 2', answer: '', writeLines: 2 },
        { prompt: pack.title + ' — Reflection or check 3', answer: '', writeLines: 2 },
      ];
    }

    var draftKind = pack.draft && pack.draft.kind ? pack.draft.kind : '';
    var isSequentialKind = preserveOrder
      || kind === 'maze' || kind === 'read_along' || kind === 'playlist' || kind === 'aac' || kind === 'cbm_lnf_ran' || kind === 'sel'
      || draftKind === 'read_along' || draftKind === 'cbm_lnf_ran';
    var orderedItems = isSequentialKind ? rawItems : applyFormOrder(rawItems, effectiveForm, pack.id, udl.formSeed);
    return {
      title: pack.title,
      directions: directions,
      nonScored: nonScored,
      workedExamples: isCheckPack ? [] : workedExamples,
      items: orderedItems,
    };
  }

  function collectPackGlossaryEntries(pack, udl) {
    if (!pack || !catalog || typeof catalog.resolvePackGlossary !== 'function') return [];
    var cfg = pack.buildConfig || {};
    var isCheckPack = (cfg && (cfg.mode === 'probe' || cfg.mode === 'check'))
      || (pack.draft && (pack.draft.mode === 'probe' || pack.draft.mode === 'check'))
      || (Array.isArray(pack.features) && pack.features.indexOf('Check') >= 0 && pack.features.indexOf('Practice') < 0);
    if (isCheckPack) return [];
    var reqLangs = udl && udl.bilingualLang ? [udl.bilingualLang] : [];
    var resolved = catalog.resolvePackGlossary(pack, reqLangs);
    if (!resolved || !resolved.glossary || typeof resolved.glossary !== 'object') return [];
    var packLangs = [];
    var pushPackLang = function (c) {
      var n = normalizeBilingualLang(c);
      if (n && packLangs.indexOf(n) < 0) packLangs.push(n);
    };
    if (Array.isArray(cfg.homeLanguages)) cfg.homeLanguages.forEach(pushPackLang);
    if (pack.draft && Array.isArray(pack.draft.homeLanguages)) pack.draft.homeLanguages.forEach(pushPackLang);
    var preferred = reqLangs.length ? reqLangs.slice() : packLangs;
    var out = [];
    Object.keys(resolved.glossary).slice(0, 24).forEach(function (term) {
      var map = resolved.glossary[term];
      if (!map || typeof map !== 'object' || Array.isArray(map)) return;
      var codes = Object.keys(map).filter(function (c) { return typeof map[c] === 'string' && map[c].trim(); });
      if (!codes.length) return;
      var chosen = preferred.length
        ? preferred.filter(function (c) { return codes.indexOf(c) >= 0; }).slice(0, 3)
        : [];
      var useCodes = chosen.length ? chosen : codes.slice(0, 3);
      var pairs = useCodes.map(function (c) {
        var meta = resolveBilingualPack(c);
        return {
          code: c,
          dir: meta && meta.dir === 'rtl' ? 'rtl' : 'ltr',
          label: meta ? meta.nativeName : c.toUpperCase(),
          value: map[c].trim(),
        };
      });
      out.push({
        term: term,
        pairs: pairs,
        translationsText: pairs.map(function (p) { return p.code.toUpperCase() + ': ' + p.value; }).join('  \u00b7  '),
      });
    });
    return out;
  }

  function renderWorksheetGlossaryHtml(entries) {
    if (!Array.isArray(entries) || !entries.length) return '';
    var items = entries.map(function (entry) {
      var vals = entry.pairs.map(function (p) {
        return '<span class="ws-gloss-val" lang="' + escHtml(p.code) + '"' + (p.dir === 'rtl' ? ' dir="rtl"' : '') + '>'
          + escHtml(p.value) + '</span>';
      }).join(' <span aria-hidden="true">/</span> ');
      return '<li class="ws-gloss-item"><strong>' + escHtml(entry.term) + '</strong> \u2014 ' + vals + '</li>';
    }).join('');
    return '<aside class="ws-glossary" data-bilingual-glossary="1" aria-label="Key vocabulary glossary">'
      + '<p class="ws-bilingual-head">Key Vocabulary / Bilingual Glossary</p>'
      + '<ul class="ws-gloss-grid">' + items + '</ul>'
      + '</aside>';
  }

  function renderWorksheetExamplesHtml(entries) {
    if (!Array.isArray(entries) || !entries.length) return '';
    var items = entries.map(function (entry) {
      return '<li class="ws-examples-item">'
        + (entry.label ? ('<strong>' + escHtml(entry.label) + ': </strong>') : '')
        + escHtml(entry.text) + '</li>';
    }).join('');
    return '<aside class="ws-examples" data-paper-examples="1" aria-label="Worked example reference">'
      + '<p class="ws-bilingual-head">Worked Example Reference (Practice)</p>'
      + '<ul class="ws-examples-list">' + items + '</ul>'
      + '</aside>';
  }

  function buildPackWorksheetHtml(packOrId, overrides) {
    var pack = resolvePack(packOrId);
    if (!pack) throw new Error('Unknown starter pack.');
    var udl = getUdlDefaults(overrides);
    var formSeed = overrides && overrides.formSeed != null ? overrides.formSeed : '1';
    var fontEntry = PRINT_FONTS[udl.fontFamily] || PRINT_FONTS.arial;
    var packCfg = pack.buildConfig || {};
    var effectiveForm = pack.canonicalBenchmark
      ? normalizeForm((pack.canonicalBenchmark && pack.canonicalBenchmark.form) || (packCfg && packCfg.form) || 'A')
      : udl.form;
    var badge = formBadgeLabel(effectiveForm);
    var isCheckPack = (packCfg && (packCfg.mode === 'probe' || packCfg.mode === 'check'))
      || (pack.draft && (pack.draft.mode === 'probe' || pack.draft.mode === 'check' || (pack.draft.helpPlan && pack.draft.helpPlan.mode === 'check')))
      || (Array.isArray(pack.features) && pack.features.indexOf('Check') >= 0 && pack.features.indexOf('Practice') < 0);
    var wantSelfReflect = !isCheckPack && !!udl.selfReflection;
    var packLangs = [];
    var addPackLang = function (code) {
      var norm = normalizeBilingualLang(code);
      if (norm && packLangs.indexOf(norm) < 0) packLangs.push(norm);
    };
    if (Array.isArray(packCfg.homeLanguages)) packCfg.homeLanguages.forEach(addPackLang);
    if (pack.draft && Array.isArray(pack.draft.homeLanguages)) pack.draft.homeLanguages.forEach(addPackLang);
    if (overrides && Array.isArray(overrides.homeLanguages)) overrides.homeLanguages.forEach(addPackLang);
    var effectiveHomeLangs = (overrides && Array.isArray(overrides.homeLanguages) && overrides.homeLanguages.length)
      ? overrides.homeLanguages.map(normalizeBilingualLang).filter(Boolean)
      : (udl.bilingualLang ? [udl.bilingualLang] : packLangs);
    var effectiveLang = udl.bilingualLang || (effectiveHomeLangs[0] || '');
    var biPack = effectiveLang ? resolveBilingualPack(effectiveLang, isCheckPack) : null;
    var glossEntries = isCheckPack ? [] : collectPackGlossaryEntries(pack, udl);
    var glossBoxHtml = isCheckPack ? '' : renderWorksheetGlossaryHtml(glossEntries);

    // Use AlloPacketPrintCards directly for Vocabulary drafts when present
    if (pack.draft && pack.draft.kind === 'vocab'
      && window.AlloPacketPrintCards
      && typeof window.AlloPacketPrintCards.buildVocabWorksheetHtml === 'function') {
      var vocHtml = window.AlloPacketPrintCards.buildVocabWorksheetHtml(
        { title: pack.title, entries: pack.draft.entries, mode: isCheckPack ? 'probe' : 'practice' },
        {
          mode: isCheckPack ? 'probe' : 'practice',
          fontFamily: udl.fontFamily,
          pageSize: udl.pageSize,
          form: effectiveForm,
          formSeed: formSeed,
          bilingualLang: effectiveLang,
          homeLanguages: effectiveHomeLangs.length ? effectiveHomeLangs : udl.homeLanguages,
          selfReflection: wantSelfReflect,
          answerKey: true,
          pictures: false,
        }
      );
      var vocExHtml = (!isCheckPack && typeof vocHtml === 'string' && vocHtml.indexOf('data-paper-examples') < 0)
        ? renderWorksheetExamplesHtml([{
          label: 'Context clue check',
          text: 'Read the meaning, connect it to a familiar word or picture, then write one clear sentence that shows what the word means.',
        }])
        : '';
      var extraBlocks = [];
      if (glossBoxHtml && typeof vocHtml === 'string' && vocHtml.indexOf('data-bilingual-glossary') < 0) extraBlocks.push(glossBoxHtml);
      if (vocExHtml) extraBlocks.push(vocExHtml);
      if (extraBlocks.length && typeof vocHtml === 'string') {
        var extraCss = '.ws-glossary,.ws-examples{margin:10px 0 14px;padding:8px 10px;border:1.5px solid #000000;background:#ffffff;color:#000000;break-inside:avoid;}'
          + '.ws-glossary .ws-bilingual-head,.ws-examples .ws-bilingual-head{margin:0 0 6px;font-weight:700;font-size:max(12pt,1em);line-height:1.5;overflow-wrap:anywhere;}'
          + '.ws-gloss-grid{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px 14px;font-size:max(12pt,1em);line-height:1.5;overflow-wrap:anywhere;}'
          + '.ws-gloss-item,.ws-examples-item{margin:0;break-inside:avoid;}'
          + '.ws-examples-list{margin:4px 0 0;padding-left:1.3em;display:grid;gap:4px;font-size:.9em;}';
        if (vocHtml.indexOf('</style>') >= 0) vocHtml = vocHtml.replace('</style>', '\n' + extraCss + '\n</style>');
        var injected = extraBlocks.join('\n');
        var keyIdx = vocHtml.indexOf('<section class="ws-key"');
        if (keyIdx >= 0) vocHtml = vocHtml.slice(0, keyIdx) + injected + '\n' + vocHtml.slice(keyIdx);
        else if (vocHtml.indexOf('</body>') >= 0) vocHtml = vocHtml.replace('</body>', injected + '\n</body>');
      }
      return vocHtml;
    }

    var useCvd = !!(overrides && overrides.cvdPalette === true) || (!(overrides && overrides.cvdPalette === false) && cvdOn);
    var cvdCss = useCvd
      ? ':root[data-cvd-palette="okabe-ito"] { --cvd-blue: #0072B2; --cvd-vermillion: #D55E00; --cvd-green: #009E73; --cvd-amber: #E69F00; --cvd-purple: #CC79A7; }\n.ws-head { border-bottom-color: var(--cvd-blue); }\n.ws-form-badge { border-color: var(--cvd-blue); color: var(--cvd-blue); }\n.ws-bilingual-box, .ws-family-note { border-left-color: var(--cvd-green); }'
      : '';
    var data = extractPackWorksheetData(pack, Object.assign({}, udl, { form: effectiveForm, formSeed: formSeed }));
    var pageRule = '@page { size: ' + (udl.pageSize === 'a4' ? 'A4' : 'letter') + '; margin: 12mm; }';
    var extraSpacing = udl.fontFamily === 'opendyslexic'
      ? 'letter-spacing: 0.03em; word-spacing: 0.1em; line-height: 1.55;'
      : 'line-height: 1.45;';
    var css = [
      ':root { color-scheme: light; }',
      pageRule,
      '* { box-sizing: border-box; }',
      'body { margin: 0; padding: 12mm; font-family: ' + fontEntry.css + '; font-size: 14px; ' + extraSpacing + ' color: #000000; background: #ffffff; }',
      '.ws-head { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: baseline; gap: 6px 14px; border-bottom: 2px solid #000000; padding-bottom: 8px; margin-bottom: 12px; }',
      '.ws-title-row { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }',
      '.ws-title { margin: 0; font-size: 1.35em; font-weight: 700; color: #000000; }',
      '.ws-form-badge { display: inline-block; padding: 2px 8px; border: 1.5px solid #000000; font-weight: 700; font-size: 0.9em; background: #ffffff; color: #000000; }',
      '.ws-fields { margin: 0; font-size: 0.92em; font-weight: 600; color: #000000; }',
      '.ws-dir { margin: 0 0 10px; font-style: italic; color: #000000; }',
      '.ws-bilingual-box, .ws-family-note { margin: 8px 0 12px; padding: 8px 10px; border: 1.5px solid #000000; border-left: 4px solid #000000; background: #ffffff; color: #000000; break-inside: avoid; }',
      '.ws-bilingual-box[dir="rtl"], .ws-family-note[dir="rtl"] { border-left: 1.5px solid #000000; border-right: 4px solid #000000; text-align: right; }',
      '.ws-bilingual-head { margin: 0 0 3px; font-weight: 700; font-size: 0.92em; color: #000000; }',
      '.ws-bilingual-text { margin: 0; font-size: 0.94em; color: #000000; }',
      '.ws-glossary { margin: 8px 0 12px; padding: 8px 10px; border: 1.5px solid #000000; background: #ffffff; color: #000000; break-inside: avoid; }',
      '.ws-gloss-grid { list-style: none; margin: 4px 0 0; padding: 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 4px 14px; font-size: 0.92em; }',
      '.ws-gloss-item { margin: 0; break-inside: avoid; }',
      '.ws-examples { margin: 8px 0 12px; padding: 8px 10px; border: 1.5px solid #000000; background: #ffffff; color: #000000; break-inside: avoid; }',
      '.ws-examples-list { margin: 4px 0 0; padding-left: 1.3em; display: grid; gap: 4px; font-size: 0.9em; }',
      '.ws-examples-item { margin: 0; break-inside: avoid; }',
      '.ws-list { margin: 10px 0 0; padding-left: 1.4em; }',
      '.ws-item { margin: 0 0 12px; break-inside: avoid; }',
      '.ws-prompt { margin: 0 0 4px; font-weight: 600; color: #000000; }',
      '.ws-choices { list-style: none; margin: 4px 0 0; padding: 0; display: flex; flex-wrap: wrap; gap: 6px 14px; }',
      '.ws-choice { display: inline-flex; align-items: center; gap: 5px; }',
      '.ws-box { display: inline-block; width: 13px; height: 13px; border: 1.5px solid #000000; background: #ffffff; }',
      '.ws-line { height: 22px; border-bottom: 1px solid #808080; margin-top: 4px; }',
      '.ws-self-reflect { margin: 12px 0 10px; padding: 8px 10px; border: 1.5px solid #000000; background: #ffffff; color: #000000; break-inside: avoid; }',
      '.ws-self-reflect-head { margin: 0 0 6px; font-weight: 700; font-size: 0.94em; color: #000000; }',
      '.ws-self-reflect-checks { display: flex; flex-wrap: wrap; gap: 6px 14px; margin: 0 0 6px; font-size: 0.9em; }',
      '.ws-check-item { display: inline-flex; align-items: center; gap: 5px; }',
      '.ws-checkbox { display: inline-block; width: 13px; height: 13px; border: 1.5px solid #000000; background: #ffffff; }',
      '.ws-self-reflect-prompt { margin: 0 0 4px; font-size: 0.9em; color: #000000; }',
      '.ws-self-reflect-line { height: 22px; border-bottom: 1px solid #808080; }',
      '.ws-key { page-break-before: always; break-before: page; border-top: 2px solid #000000; padding-top: 10px; margin-top: 18px; }',
      '.ws-key h2 { margin: 0 0 4px; font-size: 1.15em; color: #000000; }',
      '.ws-key-note { margin: 0 0 8px; font-size: 0.88em; color: #000000; }',
      '.ws-key ol { margin: 0; padding-left: 1.4em; }',
      '.ws-key li { margin: 0 0 4px; }',
      cvdCss,
      ':focus-visible { outline: 3px solid ' + (useCvd ? '#0072B2' : '#000000') + '; outline-offset: 2px; }',
      '@media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation: none; transition: none; scroll-behavior: auto; } }',
      '@media (forced-colors: active) { body, .ws-form-badge, .ws-bilingual-box, .ws-family-note, .ws-glossary, .ws-examples, .ws-box, .ws-checkbox, .ws-self-reflect { background: Canvas; color: CanvasText; border-color: CanvasText; } }',
      '@media print { body { padding: 0; color: #000000; background: #ffffff; } .ws-head, .ws-form-badge, .ws-bilingual-box, .ws-family-note { border-color: #000000; color: #000000; } }',
    ].filter(Boolean).join('\n');

    var biHeaderHtml = biPack
      ? ('<div class="ws-bilingual-box" lang="' + escHtml(biPack.code) + '" dir="' + escHtml(biPack.dir) + '" data-bilingual-lang="' + escHtml(biPack.code) + '">'
        + '<p class="ws-bilingual-head">' + escHtml(biPack.directionsHeading) + '</p>'
        + '<p class="ws-bilingual-text">' + escHtml(biPack.directionsText) + '</p>'
        + '</div>')
      : '';
    var biFamilyHtml = !isCheckPack && biPack && biPack.familyNote
      ? ('<aside class="ws-family-note" lang="' + escHtml(biPack.code) + '" dir="' + escHtml(biPack.dir) + '" data-bilingual-family="' + escHtml(biPack.code) + '">'
        + '<p class="ws-bilingual-head">' + escHtml(biPack.familyNoteHeading) + '</p>'
        + '<p class="ws-bilingual-text">' + escHtml(biPack.familyNote) + '</p>'
        + '</aside>')
      : '';

    var selfReflectHtml = wantSelfReflect
      ? ('<aside class="ws-self-reflect" data-self-reflection="true" aria-label="Student self-reflection">'
        + '<p class="ws-self-reflect-head">How did this feel?</p>'
        + '<div class="ws-self-reflect-checks">'
        + '<span class="ws-check-item"><span class="ws-checkbox" aria-hidden="true"></span> Felt confident</span>'
        + '<span class="ws-check-item"><span class="ws-checkbox" aria-hidden="true"></span> Needed a little help</span>'
        + '<span class="ws-check-item"><span class="ws-checkbox" aria-hidden="true"></span> Want more practice</span>'
        + '</div>'
        + '<p class="ws-self-reflect-prompt">One thing I noticed or want to ask:</p>'
        + '<div class="ws-self-reflect-line" aria-label="writing line"></div>'
        + '</aside>')
      : '';

    var keyLines = [];
    var itemsHtml = data.items.map(function (it) {
      var bodyParts = ['<p class="ws-prompt">' + escHtml(it.prompt) + '</p>'];
      if (Array.isArray(it.choices) && it.choices.length) {
        bodyParts.push('<ul class="ws-choices">' + it.choices.map(function (c) {
          return '<li class="ws-choice"><span class="ws-box" aria-hidden="true"></span><span>' + escHtml(c) + '</span></li>';
        }).join('') + '</ul>');
      } else {
        var lineCount = it.writeLines === 0 ? 0 : Math.max(1, Math.min(4, Number(it.writeLines) || 1));
        for (var l = 0; l < lineCount; l++) bodyParts.push('<div class="ws-line"></div>');
      }
      if (it.answer && !data.nonScored) {
        keyLines.push('<li>' + escHtml(it.prompt) + ' \u2014 <strong>' + escHtml(it.answer) + '</strong></li>');
      }
      return '<li class="ws-item">' + bodyParts.join('') + '</li>';
    }).join('\n');

    var keyHtml = keyLines.length
      ? ('<section class="ws-key" aria-label="Teacher answer key">'
        + '<h2>Teacher Answer Key \u2014 ' + escHtml(data.title) + (badge ? (' (' + escHtml(badge) + ')') : '') + '</h2>'
        + '<p class="ws-key-note">For the teacher \u2014 keep apart from the student copy.</p>'
        + '<ol>' + keyLines.join('') + '</ol>'
        + '</section>')
      : '';

    return [
      '<!doctype html>',
      '<html lang="en"' + (useCvd ? ' data-cvd-palette="okabe-ito"' : '') + '>',
      '<head>',
      '<meta charset="utf-8">',
      '<meta name="viewport" content="width=device-width, initial-scale=1">',
      '<meta http-equiv="Content-Security-Policy" content="' + WS_CSP + '">',
      '<meta name="referrer" content="no-referrer">',
      '<title>' + escHtml(data.title) + (badge ? (' (' + escHtml(badge) + ')') : '') + ' \u2014 Printable Worksheet</title>',
      '<style>' + css + '</style>',
      '</head>',
      '<body data-pack-id="' + escHtml(pack.id) + '" data-ws-form="' + escHtml(effectiveForm) + '" data-ws-font="' + escHtml(udl.fontFamily) + '" data-ws-page-size="' + escHtml(udl.pageSize) + '"' + (biPack ? (' data-bilingual-lang="' + escHtml(biPack.code) + '"') : '') + '>',
      '<header class="ws-head">',
      '<div class="ws-title-row"><h1 class="ws-title">' + escHtml(data.title) + '</h1>' + (badge ? ('<span class="ws-form-badge">' + escHtml(badge) + '</span>') : '') + '</div>',
      '<p class="ws-fields">Name: ________________________ &nbsp;&nbsp; Date: ______________</p>',
      '</header>',
      '<main>',
      '<p class="ws-dir">' + escHtml(data.directions) + '</p>',
      biHeaderHtml,
      glossBoxHtml,
      isCheckPack ? '' : renderWorksheetExamplesHtml(data.workedExamples),
      '<ol class="ws-list">' + itemsHtml + '</ol>',
      selfReflectHtml,
      biFamilyHtml,
      keyHtml,
      '</main>',
      '</body>',
      '</html>',
    ].join('\n');
  }

  function buildPackDocx(packOrId, overrides) {
    var pack = resolvePack(packOrId);
    if (!pack) return Promise.reject(new Error('Unknown starter pack.'));
    var udl = getUdlDefaults(overrides);
    var formSeed = overrides && overrides.formSeed != null ? overrides.formSeed : '1';
    var fontEntry = PRINT_FONTS[udl.fontFamily] || PRINT_FONTS.arial;
    var packCfg = pack.buildConfig || {};
    var effectiveForm = pack.canonicalBenchmark
      ? normalizeForm((pack.canonicalBenchmark && pack.canonicalBenchmark.form) || (packCfg && packCfg.form) || 'A')
      : udl.form;
    var badge = formBadgeLabel(effectiveForm);
    var isCheckPack = (packCfg && (packCfg.mode === 'probe' || packCfg.mode === 'check'))
      || (pack.draft && (pack.draft.mode === 'probe' || pack.draft.mode === 'check' || (pack.draft.helpPlan && pack.draft.helpPlan.mode === 'check')))
      || (Array.isArray(pack.features) && pack.features.indexOf('Check') >= 0 && pack.features.indexOf('Practice') < 0);
    var wantSelfReflect = !isCheckPack && !!udl.selfReflection;
    var packLangs = [];
    var addPackLang = function (code) {
      var norm = normalizeBilingualLang(code);
      if (norm && packLangs.indexOf(norm) < 0) packLangs.push(norm);
    };
    if (Array.isArray(packCfg.homeLanguages)) packCfg.homeLanguages.forEach(addPackLang);
    if (pack.draft && Array.isArray(pack.draft.homeLanguages)) pack.draft.homeLanguages.forEach(addPackLang);
    if (overrides && Array.isArray(overrides.homeLanguages)) overrides.homeLanguages.forEach(addPackLang);
    var effectiveHomeLangs = (overrides && Array.isArray(overrides.homeLanguages) && overrides.homeLanguages.length)
      ? overrides.homeLanguages.map(normalizeBilingualLang).filter(Boolean)
      : (udl.bilingualLang ? [udl.bilingualLang] : packLangs);
    var resolvedDocxBiLang = udl.bilingualLang || (effectiveHomeLangs[0] || '');
    var biPack = resolvedDocxBiLang ? resolveBilingualPack(resolvedDocxBiLang, isCheckPack) : null;
    var packGlossaryObj = null;
    if (!isCheckPack && catalog && typeof catalog.resolvePackGlossary === 'function') {
      var reqGlossLangs = udl.bilingualLang ? [udl.bilingualLang] : [];
      var resolvedGloss = catalog.resolvePackGlossary(pack, reqGlossLangs);
      if (resolvedGloss && resolvedGloss.glossary && typeof resolvedGloss.glossary === 'object' && Object.keys(resolvedGloss.glossary).length) {
        packGlossaryObj = resolvedGloss.glossary;
      }
    }
    var data = extractPackWorksheetData(pack, Object.assign({}, udl, { form: effectiveForm, formSeed: formSeed }));

    return ensureDocxTools().then(function (docxLib) {
      if (!docxLib || !window.AlloPacketZip) {
        throw new Error('Could not load the Word worksheet builder. Load the page again.');
      }
      var sections = [];
      sections.push({
        heading: data.title,
        type: 'questions',
        items: data.items.map(function (it) {
          return {
            prompt: it.prompt,
            choices: Array.isArray(it.choices) && it.choices.length ? it.choices : undefined,
            answer: data.nonScored ? '' : (it.answer || ''),
            writeLines: it.writeLines === 0 ? 0 : (it.writeLines || 1),
          };
        }),
      });
      if (!isCheckPack && biPack && biPack.familyNote) {
        sections.push({
          heading: biPack.familyNoteHeading,
          type: 'boxes',
          columns: 1,
          rtl: biPack.dir === 'rtl',
          items: [{ title: biPack.familyNoteHeading, detail: biPack.familyNote, rtl: biPack.dir === 'rtl' }],
        });
      }

      var docxMode = isCheckPack ? 'probe' : 'practice';
      var docxExamples = (!isCheckPack && Array.isArray(data.workedExamples) && data.workedExamples.length)
        ? data.workedExamples
        : undefined;
      var docxModel = {
        title: data.title,
        subtitle: badge,
        mode: docxMode,
        directions: data.directions,
        fontFamily: fontEntry.docx,
        pageSize: udl.pageSize,
        form: effectiveForm,
        formLabel: badge,
        bilingualLang: resolvedDocxBiLang,
        homeLanguages: effectiveHomeLangs,
        bilingualGlossary: packGlossaryObj || undefined,
        workedExamples: docxExamples,
        selfReflection: wantSelfReflect,
        answerKeyOn: !data.nonScored,
        sections: sections,
      };
      var docxOpts = {
        zip: window.AlloPacketZip,
        mode: docxMode,
        fontFamily: fontEntry.docx,
        pageSize: udl.pageSize,
        form: effectiveForm,
        formLabel: badge,
        bilingualLang: resolvedDocxBiLang,
        homeLanguages: effectiveHomeLangs,
        bilingualGlossary: packGlossaryObj || undefined,
        selfReflection: wantSelfReflect,
        answerKeyOn: !data.nonScored,
      };
      var out = docxLib.buildGeneralHandoutDocx(docxModel, docxOpts);
      var baseSlug = slugPart(pack.title) || slugPart(pack.id) || 'starter-pack';
      var formSlug = effectiveForm !== 'A' ? ('-form-' + effectiveForm.toLowerCase()) : '';
      var fname = baseSlug + formSlug + '-worksheet.docx';
      var bytes = out instanceof Uint8Array ? out : (out && out.bytes ? out.bytes : out);
      return {
        packId: pack.id,
        title: pack.title,
        name: fname,
        bytes: bytes,
        options: docxOpts,
      };
    });
  }

  function isCheckStarterPack(pack) {
    if (!pack || typeof pack !== 'object') return false;
    var cfg = pack.buildConfig || {};
    var feats = Array.isArray(pack.features) ? pack.features : [];
    return (cfg.mode === 'probe' || cfg.mode === 'check')
      || (pack.draft && (pack.draft.mode === 'probe' || pack.draft.mode === 'check' || (pack.draft.helpPlan && pack.draft.helpPlan.mode === 'check')))
      || (feats.indexOf('Check') >= 0 && feats.indexOf('Practice') < 0);
  }

  function buildPackDiScriptHtml(packOrId) {
    var pack = resolvePack(packOrId);
    if (!pack || isCheckStarterPack(pack)) return '';
    var ho = window.AlloPacketHandoff;
    if (ho && typeof ho.buildPackDiScriptHtml === 'function') {
      return ho.buildPackDiScriptHtml(pack);
    }
    return '';
  }

  function buildPackDiScriptSpec(packOrId) {
    var pack = resolvePack(packOrId);
    if (!pack || isCheckStarterPack(pack)) return null;
    var cfg = pack.buildConfig || {};
    var draft = (pack.draft && typeof pack.draft === 'object') ? pack.draft : {};
    var kind = String(pack.buildKind || draft.kind || '').toLowerCase();
    var rawItems = [];
    if (Array.isArray(draft.entries) && draft.entries.length) {
      rawItems = draft.entries.map(function (e) {
        var w = String((e && (e.word || e.term)) || '').trim();
        var def = String((e && (e.def || e.meaning)) || '').trim();
        var ex = String((e && e.example) || '').trim();
        return { primary: w, secondary: (def || 'Give a student-friendly meaning and example sentence') + (ex ? (' \u00b7 "' + ex + '"') : '') };
      });
    } else if (Array.isArray(draft.words) && draft.words.length) {
      rawItems = draft.words.map(function (w) {
        var word = typeof w === 'string' ? w.trim() : String((w && (w.word || w.term)) || '').trim();
        var cue = typeof w === 'object' && w && (w.meaning || w.def)
          ? String(w.meaning || w.def)
          : 'Clip sounds cleanly, blend or map left-to-right, then read the whole word';
        return { primary: word, secondary: cue };
      });
    } else if (typeof draft.text === 'string' && draft.text.trim()) {
      var sents = (draft.text.replace(/\s+/g, ' ').trim().match(/[^.!?]+[.!?]*/g) || []).map(function (s) { return s.trim(); }).filter(Boolean);
      rawItems = sents.slice(0, 8).map(function (s, idx) {
        return { primary: 'Sentence ' + (idx + 1) + ': ' + s.slice(0, 88) + (s.length > 88 ? '\u2026' : ''), secondary: 'Model fluent phrasing first, echo-read together, then point to key evidence words' };
      });
    } else if (Array.isArray(draft.symbols) && draft.symbols.length) {
      rawItems = draft.symbols.slice(0, 14).map(function (sym) {
        return { primary: String(sym), secondary: 'Model crisp name or sound immediately, echo together, then fold back after 2 known items' };
      });
    } else if (kind === 'maze' && cfg.passageId && window.AlloPacketMaze && typeof window.AlloPacketMaze.passages === 'function') {
      var mMatch = window.AlloPacketMaze.passages().filter(function (p) { return p && p.id === cfg.passageId; })[0] || null;
      if (mMatch && typeof mMatch.passage === 'string') {
        var mSents = (mMatch.passage.replace(/\s+/g, ' ').trim().match(/[^.!?]+[.!?]*/g) || []).map(function (s) { return s.trim(); }).filter(Boolean);
        rawItems = mSents.slice(0, 6).map(function (s, idx) {
          return { primary: 'Line ' + (idx + 1) + ': ' + s.slice(0, 88) + (s.length > 88 ? '\u2026' : ''), secondary: 'Read through the blank, test all 3 choices aloud, and confirm meaning + grammar' };
        });
      }
    } else if (kind === 'choice' && cfg.templateId && window.AlloPacketChoice && typeof window.AlloPacketChoice.templateById === 'function') {
      var cTpl = window.AlloPacketChoice.templateById(cfg.templateId);
      if (cTpl) {
        var cList = Array.isArray(cTpl.cards) ? cTpl.cards : (Array.isArray(cTpl.steps) ? cTpl.steps : (Array.isArray(cTpl.prompts) ? cTpl.prompts : (Array.isArray(cTpl.options) ? cTpl.options : [])));
        rawItems = cList.slice(0, 12).map(function (it, i) {
          var label = typeof it === 'string' ? it : String((it && (it.text || it.label || it.title || it.stem || it.prompt)) || ('Item ' + (i + 1)));
          return { primary: label.slice(0, 80), secondary: 'State the rule or goal aloud, model one example together, then release to independent try' };
        });
      }
    } else if (kind === 'playlist' && (cfg.arcId || draft.arcId) && window.AlloPacketPlaylist && typeof window.AlloPacketPlaylist.arcById === 'function') {
      var arc = window.AlloPacketPlaylist.arcById(cfg.arcId || draft.arcId);
      if (arc && Array.isArray(arc.stages)) {
        rawItems = arc.stages.slice(0, 10).map(function (st, i) {
          return { primary: 'Stage ' + (i + 1) + ': ' + String((st && (st.label || st.title)) || 'Stage'), secondary: 'Preview the goal, model the opening item, and check before moving to the next stage' };
        });
      }
    } else if (Array.isArray(cfg.words)) rawItems = cfg.words.map(function (w) { return typeof w === 'string' ? { primary: w, secondary: 'Say, model, and practice in context' } : { primary: String(w.word || w.term || ''), secondary: String(w.meaning || w.def || '') }; });
    else if (Array.isArray(cfg.facts)) rawItems = cfg.facts.map(function (f) { return { primary: String(f), secondary: 'Model derived strategy (Make 10 / Split at 5 / Double) before recalling' }; });
    else if (Array.isArray(cfg.items)) rawItems = cfg.items.map(function (it, i) { return { primary: String((it && (it.prompt || it.word || it.title || it.label)) || ('Item ' + (i + 1))).slice(0, 72), secondary: String((it && (it.hint || it.workedExample)) || 'I Do parallel example -> We Do first step -> You Do try').slice(0, 100) }; });
    else if (Array.isArray(cfg.steps)) rawItems = cfg.steps.map(function (st, i) { return { primary: 'Step ' + (i + 1) + ': ' + String(typeof st === 'string' ? st : (st && (st.label || st.title)) || ''), secondary: 'Model calmly, rehearse together, then fade prompt' }; });
    else if (Array.isArray(cfg.cells)) rawItems = cfg.cells.slice(0, 10).map(function (c) { return { primary: String(c.label || c.speak || ''), secondary: 'Model core word on board (ALS) while speaking naturally' }; });
    if (!rawItems.length) {
      rawItems = [
        { primary: '1. Model (I Do)', secondary: 'Demonstrate one parallel example aloud before students open the file.' },
        { primary: '2. Guide (We Do)', secondary: 'Complete the opening item together and ask students to explain their first move.' },
        { primary: '3. Independent & Review (You Do)', secondary: 'Monitor independent attempts, fix misses immediately, and revisit flagged items.' },
      ];
    }
    var iDo = kind === 'word_sounds'
      ? 'Say each target word cleanly, clip individual sounds without adding "uh", and model blending or tapping sound boxes on the first two words.'
      : kind === 'vocab'
        ? 'Pronounce each word clearly, give its student-friendly meaning and example sentence, contrast a non-example, and check understanding before practice.'
        : kind === 'read_along'
          ? 'Preview any key or glossary words first, model smooth fluent phrasing on the opening lines, then echo-read together before checking comprehension.'
          : kind === 'maze'
            ? 'Model reading right past the first blank aloud, trying all 3 choices in the sentence, and naming why only one choice fits both grammar and meaning.'
            : kind === 'cbm_lnf_ran' || kind === 'symbol_runner'
              ? 'Model 2 unfamiliar symbols with crisp, immediate naming (no guessing), echo together, then fold each back between 2 known symbols.'
              : kind.indexOf('aac') >= 0
                ? 'Point to 2 to 3 core words on the board while speaking a natural sentence (Aided Language Stimulation), then pause 5 seconds.'
                : kind.indexOf('sel') >= 0
                  ? 'Teach this toolkit during a calm moment: model the first concrete step aloud before asking the student to rehearse.'
                  : kind.indexOf('math') >= 0 || kind.indexOf('manip') >= 0
                    ? 'Model one parallel problem with different numbers on the board using visual representations before students begin.'
                    : 'Pre-teach 2 to 3 key words or sounds aloud and model the first step using a parallel example.';
    var weDo = kind === 'word_sounds'
      ? 'Say and blend (or tap) the opening words together in unison until every student responds accurately.'
      : kind === 'vocab'
        ? 'Choral-read each word and meaning together, then have partners share a quick thumbs-up/down example check.'
        : kind === 'read_along'
          ? 'Echo-read the first paragraph together and point directly to the sentence that answers the first check-in question.'
          : kind === 'maze'
            ? 'Read the next blank together and ask students to explain aloud why the two distractors do not fit the sentence.'
            : 'Work through the opening prompt together. Ask students to name their first move aloud before locking in an answer.';
    var misconceptions = kind === 'word_sounds'
      ? [
          ['Adding "uh" (schwa) to stop sounds or splitting digraphs', 'Clip the sound cleanly (/t/, not "tuh"), treat digraphs like sh/ch/th as 1 sound box, echo together, and retry.'],
          ['Missed word recurring', 'Flag with Ask again (\u2212) and fold back after 2 known words before closing the lesson.'],
        ]
      : kind === 'vocab'
        ? [
            ['Confusing look-alike or related words', 'Give the exact plain meaning, contrast a clear non-example, ask the student to use the word in a short sentence, and revisit later.'],
            ['Missed word recurring', 'Flag with Ask again (\u2212) and fold back after 2 known words before closing.'],
          ]
        : kind === 'read_along' || kind === 'maze'
          ? [
              ['Guessing without rereading the surrounding sentence', 'Read the full sentence before and after the target spot aloud, point to the exact context clue, echo together, and confirm.'],
              ['Hesitation or phrasing breakdown', 'Model the phrase cleanly, echo-read once together, then have the student reread the sentence smoothly.'],
            ]
          : [
              ['Rushing or guessing without checking', 'Pause, model the target rule or strategy on a parallel example, echo together, then retry immediately.'],
              ['Missed item recurring', 'Flag with Ask again (\u2212) and fold back after 2 known items before closing the lesson.'],
            ];
    var packLangs = [];
    var pushLang = function (code) {
      var c = String(code || '').trim().toLowerCase();
      if (/^[a-z]{2,8}$/.test(c) && packLangs.indexOf(c) < 0) packLangs.push(c);
    };
    if (Array.isArray(cfg.homeLanguages)) cfg.homeLanguages.forEach(pushLang);
    if (Array.isArray(draft.homeLanguages)) draft.homeLanguages.forEach(pushLang);
    try {
      var udlNow = typeof readUdl === 'function' ? readUdl() : null;
      if (udlNow && Array.isArray(udlNow.homeLanguages)) udlNow.homeLanguages.forEach(pushLang);
    } catch (_) {}
    return {
      scriptTitle: 'Starter pack Teacher DI script',
      packetTitle: String(pack.title || 'Starter Pack'),
      subtitle: [pack.subjectLabel || pack.subject || '', pack.gradeLabel || pack.gradeBand || '', pack.makerName || ''].filter(Boolean).join(' \u00b7 '),
      objective: String(pack.summary || pack.tagline || 'Run explicit I Do -> We Do -> You Do direct instruction before independent packet practice.'),
      isCheckMode: false,
      iDo: iDo,
      weDo: weDo,
      youDo: 'Release students to complete the remaining items independently; immediately model and re-check any missed item.',
      misconceptions: misconceptions,
      items: rawItems.filter(function (it) { return it && it.primary; }).slice(0, 14),
      homeLanguages: packLangs,
    };
  }

  function openPackDiScript(pack) {
    var resolved = resolvePack(pack) || pack;
    if (!resolved || isCheckStarterPack(resolved)) return false;
    var spec = buildPackDiScriptSpec(resolved);
    if (!spec) return downloadPackDiScript(resolved);
    var ho = window.AlloPacketHandoff;
    var openWith = function (pc) {
      if (pc && typeof pc.openCustomDiScript === 'function') {
        pc.openCustomDiScript(spec);
        showStatus('Opened live Teacher DI script for "' + resolved.title + '".');
        return true;
      }
      return false;
    };
    if (openWith(window.AlloPacketPrintCards)) return true;
    if (ho && typeof ho.ensurePrintCards === 'function') {
      ho.ensurePrintCards().then(function (pc) {
        if (!openWith(pc)) downloadPackDiScript(resolved);
      }, function () { downloadPackDiScript(resolved); });
      return true;
    }
    return downloadPackDiScript(resolved);
  }

  // 2026-12-13 (Wave 21): Literacy live-teaching launch helper for non-Check Starter Packs
  // (parity with Math starter packs' "Teach live on screen" button).
  function packLitTeachAction(packOrId) {
    var pack = resolvePack(packOrId) || packOrId;
    if (!pack || isCheckStarterPack(pack)) return null;
    var cfg = pack.buildConfig || {};
    var draft = (pack.draft && typeof pack.draft === 'object') ? pack.draft : {};
    var kind = String(pack.buildKind || draft.kind || '').toLowerCase();
    var words = [];
    var seenW = Object.create(null);
    var pushWord = function (raw) {
      var clean = String(raw || '').replace(/\s+/g, ' ').trim();
      var low = clean.toLowerCase();
      if (!clean || clean.length > 36 || seenW[low] || words.length >= 12) return;
      seenW[low] = true;
      words.push(clean);
    };
    if (Array.isArray(draft.entries)) draft.entries.forEach(function (e) { if (e) pushWord(e.word || e.term); });
    if (Array.isArray(draft.words)) draft.words.forEach(function (w) { pushWord(typeof w === 'string' ? w : (w && (w.word || w.term))); });
    if (Array.isArray(cfg.words)) cfg.words.forEach(function (w) { pushWord(typeof w === 'string' ? w : (w && (w.word || w.term))); });
    if (Array.isArray(draft.previewWords)) draft.previewWords.forEach(function (pw) { pushWord(typeof pw === 'string' ? pw : (pw && (pw.w || pw.word))); });
    if (draft.glossary && typeof draft.glossary === 'object') Object.keys(draft.glossary).forEach(pushWord);

    var syms = [];
    var seenS = Object.create(null);
    var pushSym = function (raw) {
      var clean = String(raw || '').trim();
      var low = clean.toLowerCase();
      if (!/^[A-Za-z0-9]{1,16}$/.test(clean) || seenS[low] || syms.length >= 12) return;
      seenS[low] = true;
      syms.push(clean);
    };
    if (Array.isArray(draft.symbols)) draft.symbols.forEach(pushSym);
    if (Array.isArray(cfg.symbols)) cfg.symbols.forEach(pushSym);

    if (kind === 'word_sounds') {
      var singleW = words.filter(function (w) { return /^[A-Za-z][A-Za-z'-]{0,23}$/.test(w); });
      return {
        label: 'Teach & blend live',
        href: singleW.length
          ? ('packets-make.html#rehearse=' + encodeURIComponent(singleW.join(',')) + '&teach=words')
          : 'packets-make.html#teach=1',
      };
    }
    if (kind === 'vocab') {
      return {
        label: 'Word-Card DI drill',
        href: words.length
          ? ('packets-present-export.html#words=' + encodeURIComponent(words.join(',')) + '&script=1')
          : 'packets-present-export.html#script=1',
      };
    }
    if (kind === 'symbol_runner' || kind === 'cbm_lnf_ran') {
      var srHref = syms.length >= 2
        ? ('packets-symbol-runner.html#symbols=' + encodeURIComponent(syms.join(',')) + '&script=1')
        : (cfg.mode
          ? ('packets-symbol-runner.html#mode=' + encodeURIComponent(String(cfg.mode)) + '&script=1')
          : 'packets-symbol-runner.html#script=1');
      return { label: 'Quick Naming DI script', href: srHref };
    }
    if (kind === 'read_along') {
      return words.length
        ? { label: 'Word-Card DI drill', href: 'packets-present-export.html#words=' + encodeURIComponent(words.join(',')) + '&script=1' }
        : { label: 'Read-Along DI script', href: 'packets-read-along.html#practice-mode&script=1' };
    }
    if (kind === 'maze') {
      return { label: 'Maze DI script', href: 'packets-maze.html#practice-mode&script=1' };
    }
    return null;
  }

  function packLitLiveStudioAction(packOrId) {
    var pack = resolvePack(packOrId) || packOrId;
    if (!pack || isCheckStarterPack(pack)) return null;
    var cfg = pack.buildConfig || {};
    var draft = (pack.draft && typeof pack.draft === 'object') ? pack.draft : {};
    var kind = String(pack.buildKind || draft.kind || '').toLowerCase();
    var act = String(cfg.activity || '').toLowerCase();
    var words = [];
    var seenW = Object.create(null);
    var pushWord = function (raw) {
      var clean = String(raw || '').replace(/\s+/g, ' ').trim();
      var low = clean.toLowerCase();
      if (!clean || clean.length > 36 || seenW[low] || words.length >= 12) return;
      seenW[low] = true;
      words.push(clean);
    };
    if (Array.isArray(draft.entries)) draft.entries.forEach(function (e) { if (e) pushWord(e.word || e.term); });
    if (Array.isArray(draft.words)) draft.words.forEach(function (w) { pushWord(typeof w === 'string' ? w : (w && (w.word || w.term))); });
    if (Array.isArray(cfg.words)) cfg.words.forEach(function (w) { pushWord(typeof w === 'string' ? w : (w && (w.word || w.term))); });
    if (kind === 'vocab') {
      return {
        label: 'Teach vocab live on screen',
        href: words.length ? ('packets-vocab-teach.html#words=' + encodeURIComponent(words.join(','))) : 'packets-vocab-teach.html',
      };
    }
    if (kind === 'word_sounds') {
      var singleW = words.filter(function (w) { return /^[A-Za-z][A-Za-z'-]{0,23}$/.test(w); });
      var wsActs = []
        .concat(Array.isArray(draft.activities) ? draft.activities : [])
        .concat(Array.isArray(cfg.activities) ? cfg.activities : [])
        .concat(act ? [act] : [])
        .map(function (a) { return String(a || '').toLowerCase(); });
      if (wsActs.indexOf('syllable_blending') >= 0 || wsActs.indexOf('syllable_counting') >= 0) {
        return {
          label: 'Peel morphemes live on screen',
          href: singleW.length ? ('packets-morphology-teach.html#words=' + encodeURIComponent(singleW.join(','))) : 'packets-morphology-teach.html',
        };
      }
      return {
        label: 'Teach spelling live on screen',
        href: singleW.length ? ('packets-spelling-teach.html#words=' + encodeURIComponent(singleW.join(','))) : 'packets-spelling-teach.html',
      };
    }
    if (kind === 'read_along' || kind === 'maze') {
      return { label: 'Teach fluency live on screen', href: 'packets-fluency-teach.html' };
    }
    if (kind === 'choice' && act === 'tiered_writing') {
      return { label: 'Teach sentences live on screen', href: 'packets-sentence-teach.html' };
    }
    return null;
  }

  function packLessonBlockHref(packOrId) {
    var pack = resolvePack(packOrId) || packOrId;
    if (!pack || isCheckStarterPack(pack)) return '';
    var cfg = pack.buildConfig || {};
    var draft = (pack.draft && typeof pack.draft === 'object') ? pack.draft : {};
    var kind = String(pack.buildKind || draft.kind || '').toLowerCase();
    var act = String(cfg.activity || '').toLowerCase();
    var wsActs = []
      .concat(Array.isArray(draft.activities) ? draft.activities : [])
      .concat(Array.isArray(cfg.activities) ? cfg.activities : [])
      .concat(act ? [act] : [])
      .map(function (a) { return String(a || '').toLowerCase(); });
    var words = [];
    var seenW = Object.create(null);
    var pushWord = function (raw) {
      var clean = String(raw || '').replace(/\s+/g, ' ').trim();
      var low = clean.toLowerCase();
      if (!clean || !/^[A-Za-z][A-Za-z'-]{1,23}$/.test(clean) || seenW[low] || words.length >= 16) return;
      seenW[low] = true;
      words.push(clean);
    };
    if (Array.isArray(draft.entries)) draft.entries.forEach(function (e) { if (e) pushWord(e.word || e.term); });
    if (Array.isArray(draft.words)) draft.words.forEach(function (w) { pushWord(typeof w === 'string' ? w : (w && (w.word || w.term))); });
    if (Array.isArray(cfg.words)) cfg.words.forEach(function (w) { pushWord(typeof w === 'string' ? w : (w && (w.word || w.term))); });

    var steps = [];
    if (kind === 'math_practice') {
      steps = [
        '5 | On-Screen Math Fact Strategy Teaching | math | Model derived strategy + 3s Cover & Ask',
        '5 | Concrete Visual Model | number_line | Build facts visually before fluency practice',
        '5 | 1-Minute Math Quick Check | math_check | Independent fluency check on today\'s facts'
      ];
    } else if (kind === 'manipulatives') {
      var mKey = act === 'manip_base_ten' ? 'place_value'
        : act === 'manip_area_model' ? 'area_model'
        : act === 'manip_fraction_bars' ? 'fractions'
        : act === 'manip_clock' ? 'time'
        : act === 'manip_balance_scale' ? 'balance'
        : act === 'manip_number_line' ? 'number_line'
        : 'manipulatives';
      steps = [
        '8 | Live Visual Math Studio | ' + mKey + ' | Concrete-to-abstract modeling with group tally',
        '4 | Math Fact Warm-Up | math | Connect visual model to fast fact retrieval',
        '3 | 1-Minute Math Quick Check | math_check | Quick fluency check to close'
      ];
    } else if (kind === 'stem_lab' || kind === 'life_skills') {
      var slKey = (act === 'life_calendar' || act === 'life_transit') ? 'time'
        : act === 'life_kitchen' ? 'fractions'
        : act === 'stem_geometry_grid' ? 'area_model'
        : 'word_problem';
      steps = [
        '8 | Live Applied Math Modeling | ' + slKey + ' | Step through real-world problem schema aloud',
        '5 | Related Math Fact Firm-Up | math | Firm up supporting arithmetic facts'
      ];
    } else if (kind === 'vocab') {
      steps = [
        '6 | Explicit Vocabulary Teaching | vocab | Say & see -> partner talk -> 3s meaning check',
        '5 | Morpheme & Word-Part Peel | morphology | Connect prefixes, roots, and suffixes',
        '4 | Sentence Application | sentence | Use target words in complete oral & written sentences'
      ];
    } else if (kind === 'word_sounds') {
      var isMorph = wsActs.indexOf('syllable_blending') >= 0 || wsActs.indexOf('syllable_counting') >= 0;
      steps = isMorph
        ? [
          '6 | Multisyllabic & Morpheme Peel | morphology | Peel word parts and blend syllables smoothly',
          '5 | Elkonin Sound-Box Dictation | spelling | Map & spell multisyllabic words cleanly',
          '4 | Connected Fluency Read | fluency | Read target words smoothly in context'
        ]
        : [
          '5 | Sound-by-Sound Word Chaining | chain | Tap & swap phonemes smoothly',
          '6 | Elkonin Sound-Box Dictation | spelling | Map sounds and write from memory',
          '4 | Fluency & Echo Reading | fluency | Transfer decodable words to connected text'
        ];
    } else if (kind === 'read_along' || kind === 'maze') {
      steps = [
        '5 | Explicit Pre-Teach Vocabulary | vocab | Preview key passage words aloud',
        '6 | Model & Echo Fluency Read | fluency | Echo read with prosody & look-back',
        '5 | Evidence & Sentence Response | sentence | Connect key ideas in complete sentences'
      ];
    } else if (kind === 'choice' && act === 'tiered_writing') {
      steps = [
        '5 | Key Vocabulary Review | vocab | Model target content vocabulary first',
        '8 | Sentence Expansion & Combining | sentence | Oral partner rehearsal then independent writing'
      ];
    } else {
      return '';
    }
    var blockTitle = String(pack.title || 'Starter Pack Lesson Block').replace(/\|/g, '-').replace(/\s+/g, ' ').trim().slice(0, 100);
    var parts = [
      'title=' + encodeURIComponent(blockTitle),
      'steps=' + encodeURIComponent(steps.join('\n'))
    ];
    if (words.length && (kind === 'vocab' || kind === 'word_sounds' || kind === 'read_along' || kind === 'maze')) {
      parts.push('words=' + encodeURIComponent(words.join(',')));
    }
    return 'packets-lesson-block.html#' + parts.join('&');
  }

  function packOfflineQuizHref(packOrId) {
    var pack = resolvePack(packOrId) || packOrId;
    if (!pack || isCheckStarterPack(pack)) return '';
    var cfg = pack.buildConfig || {};
    var draft = (pack.draft && typeof pack.draft === 'object') ? pack.draft : {};
    var kind = String(pack.buildKind || draft.kind || '').toLowerCase();
    var lines = [];
    var cleanPipe = function (s) {
      return String(s || '').replace(/\|/g, '-').replace(/[\r\n\t]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 180);
    };
    var vocabItems = Array.isArray(cfg.items) ? cfg.items : (Array.isArray(draft.items) ? draft.items : []);
    if (kind === 'vocab' && vocabItems.length >= 2) {
      var vList = vocabItems.filter(function (it) { return it && it.word && (it.meaning || it.def); }).slice(0, 6);
      vList.forEach(function (entry, idx) {
        var w = cleanPipe(entry.word);
        var right = cleanPipe(entry.meaning || entry.def);
        var dist = [];
        for (var s = 1; s < vList.length && dist.length < 3; s++) {
          var cand = cleanPipe(vList[(idx + s) % vList.length].meaning || vList[(idx + s) % vList.length].def);
          if (cand && cand.toLowerCase() !== right.toLowerCase() && dist.indexOf(cand) < 0) dist.push(cand);
        }
        if (dist.length) lines.push('What does "' + w + '" mean? | *' + right + ' | ' + dist.join(' | '));
      });
    }
    if (!lines.length && (kind === 'math_practice' || kind === 'math')) {
      var rawFacts = Array.isArray(cfg.facts) ? cfg.facts : (Array.isArray(draft.facts) ? draft.facts : []);
      rawFacts.slice(0, 6).forEach(function (f) {
        var str = typeof f === 'string' ? f : (f && f.a != null && f.b != null && f.op ? (f.a + ' ' + f.op + ' ' + f.b) : '');
        var m = /^(\d{1,3})\s*([+\-\u2212\u00D7xX*\u00F7/])\s*(\d{1,3})$/.exec(String(str).trim());
        if (!m) return;
        var a = Number(m[1]), op = m[2], b = Number(m[3]);
        var ans = op === '+' ? (a + b) : (op === '-' || op === '\u2212') ? (a - b) : (op === '\u00F7' || op === '/') ? (b ? Math.round(a / b) : NaN) : (a * b);
        if (!isFinite(ans)) return;
        var d1 = Math.max(0, ans + 1), d2 = Math.max(0, ans === 0 ? 2 : ans - 1), d3 = ans + (ans >= 10 ? 10 : 2);
        lines.push('Solve: ' + cleanPipe(str) + ' | *' + ans + ' | ' + d1 + ' | ' + d2 + ' | ' + d3);
      });
    }
    if (!lines.length) {
      var words = [];
      var pushW = function (w) {
        var c = cleanPipe(w);
        if (c && /^[A-Za-z][A-Za-z' -]{1,28}$/.test(c) && words.indexOf(c) < 0 && words.length < 6) words.push(c);
      };
      if (Array.isArray(cfg.words)) cfg.words.forEach(pushW);
      if (Array.isArray(draft.words)) draft.words.forEach(pushW);
      vocabItems.forEach(function (it) { if (it && it.word) pushW(it.word); });
      if (words.length) {
        words.forEach(function (w) {
          lines.push('Read and write "' + w + '" carefully, then explain its sounds, parts, or meaning.');
        });
      } else {
        var t = cleanPipe(pack.title || 'today’s practice');
        lines.push('Show your work on one key problem or idea from "' + t + '".');
        lines.push('Which strategy helped you most during "' + t + '"? Explain in 1–2 sentences.');
        lines.push('Write one question or example of your own that matches "' + t + '".');
      }
    }
    var qTitle = cleanPipe((pack.title || 'Starter Pack') + ' Exit Ticket').slice(0, 110);
    var encLines = encodeURIComponent(lines.join('\n'));
    if (!encLines || encLines.length > 11000) return '';
    return 'packets-quiz-export.html#form-title=' + encodeURIComponent(qTitle) + '&form-lines=' + encLines;
  }

  function downloadPackDiScript(pack) {
    var resolved = resolvePack(pack) || pack;
    if (!resolved || isCheckStarterPack(resolved)) return false;
    var html = buildPackDiScriptHtml(resolved);
    if (!html) {
      showStatus('Could not build a Teacher script for "' + (resolved.title || 'that starter pack') + '".');
      return false;
    }
    var fname = (slugPart(resolved.title) || slugPart(resolved.id) || 'starter-pack') + '-teacher-di-script.html';
    downloadBlob(new Blob([html], { type: 'text/html;charset=utf-8' }), fname);
    showStatus('Saved ' + fname + ' (Teacher Direct Instruction guide for "' + resolved.title + '").');
    return true;
  }

  function downloadPackWorksheet(pack) {
    var run = function () {
      try {
        var udl = getUdlDefaults();
        var resolvedPack = resolvePack(pack) || pack;
        var packCfg = (resolvedPack && resolvedPack.buildConfig) || {};
        var effectiveForm = resolvedPack && resolvedPack.canonicalBenchmark
          ? normalizeForm((resolvedPack.canonicalBenchmark && resolvedPack.canonicalBenchmark.form) || (packCfg && packCfg.form) || 'A')
          : udl.form;
        var html = buildPackWorksheetHtml(pack);
        var baseSlug = slugPart(pack.title) || slugPart(pack.id) || 'starter-pack';
        var formSlug = effectiveForm !== 'A' ? ('-form-' + effectiveForm.toLowerCase()) : '';
        var fname = baseSlug + formSlug + '-worksheet.html';
        var blob = new Blob([html], { type: 'text/html;charset=utf-8' });
        downloadBlob(blob, fname);
        showStatus('Saved printable worksheet ' + fname + ' (' + udlSummaryText(udl) + ').');
      } catch (err) {
        showStatus((err && err.message) || 'Could not build that printable worksheet.');
      }
    };
    var wait = ensureCorePackBuilders(pack && pack.buildKind);
    if (wait) { showStatus('Loading worksheet builder for "' + pack.title + '"...'); wait.then(run); }
    else run();
  }

  function downloadPackDocx(pack) {
    showStatus('Preparing Word worksheet (.docx) for "' + pack.title + '"...');
    var coreWait = ensureCorePackBuilders(pack && pack.buildKind);
    return Promise.resolve(coreWait).then(function () {
      return buildPackDocx(pack);
    }).then(function (res) {
      var udl = getUdlDefaults();
      var savedOk = false;
      if (window.AlloPacketDocx && typeof window.AlloPacketDocx.downloadDocx === 'function') {
        savedOk = !!window.AlloPacketDocx.downloadDocx({ bytes: res.bytes, filename: res.name }, window, document);
      }
      if (!savedOk) {
        downloadBlob(new Blob([res.bytes], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }), res.name);
      }
      showStatus('Saved ' + res.name + ' (' + udlSummaryText(udl) + ').');
      return res;
    }).catch(function (err) {
      showStatus((err && err.message) || 'Could not build that Word worksheet.');
      return null;
    });
  }

  function hasActiveFilters() {
    return filters.subject !== 'All' || filters.gradeBand !== 'All' || filters.features.length > 0 || !!filters.query.trim();
  }

  function clearAllFilters(focusSubject) {
    highlightedPackId = '';
    filters.subject = 'All';
    filters.gradeBand = 'All';
    filters.features = [];
    filters.query = '';
    if ($('f-subject')) $('f-subject').value = 'All';
    if ($('f-grade')) $('f-grade').value = 'All';
    if ($('f-search')) $('f-search').value = '';
    drawFeaturePills();
    drawGrid();
    if (focusSubject && $('f-subject')) {
      try { $('f-subject').focus(); } catch (_) {}
    }
  }

  function populateSelect(sel, values, allLabel) {
    sel.textContent = '';
    var allOpt = document.createElement('option');
    allOpt.value = 'All';
    allOpt.textContent = allLabel;
    sel.appendChild(allOpt);
    values.forEach(function (v) {
      var o = document.createElement('option');
      o.value = v;
      o.textContent = v;
      sel.appendChild(o);
    });
  }

  function syncDropdownCounts() {
    if (!catalog || typeof catalog.filterPacks !== 'function') return;
    var subjSel = $('f-subject');
    if (subjSel) {
      Array.prototype.forEach.call(subjSel.options, function (opt) {
        var val = opt.value;
        var n = catalog.filterPacks({
          subject: val,
          gradeBand: filters.gradeBand,
          features: filters.features,
          query: filters.query,
        }).length;
        opt.textContent = (val === 'All' ? 'All subjects' : val) + ' (' + n + ')';
      });
    }
    var gradeSel = $('f-grade');
    if (gradeSel) {
      Array.prototype.forEach.call(gradeSel.options, function (opt) {
        var val = opt.value;
        var n = catalog.filterPacks({
          subject: filters.subject,
          gradeBand: val,
          features: filters.features,
          query: filters.query,
        }).length;
        opt.textContent = (val === 'All' ? 'All grade bands' : val) + ' (' + n + ')';
      });
    }
  }

  function copyPlainText(text, onCopied, onFallback) {
    var execFallback = function () {
      var prevFocus = typeof document !== 'undefined' && document.activeElement;
      var ta = null;
      var ok = false;
      try {
        if (typeof document !== 'undefined' && document.body && typeof document.execCommand === 'function') {
          ta = document.createElement('textarea');
          ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.top = '0'; ta.style.left = '-9999px'; ta.style.opacity = '0';
          document.body.appendChild(ta); ta.focus(); ta.select();
          ok = document.execCommand('copy');
        }
      } catch (_) {
      } finally {
        if (ta && ta.parentNode) ta.parentNode.removeChild(ta);
        try { if (prevFocus && prevFocus !== document.body && typeof prevFocus.focus === 'function') prevFocus.focus(); } catch (_) {}
      }
      if (ok) { onCopied(); return; }
      if (typeof onFallback === 'function') onFallback();
    };
    var _h = window.AlloPacketStudioHelpers;
    if (_h && typeof _h.copyTextSafe === 'function') {
      _h.copyTextSafe(text, document, window, { onOk: onCopied, onFail: function () { if (typeof onFallback === 'function') onFallback(); } });
      return;
    }
    try {
      if (window.navigator && window.navigator.clipboard && typeof window.navigator.clipboard.writeText === 'function') {
        window.navigator.clipboard.writeText(text).then(onCopied, execFallback);
      } else {
        execFallback();
      }
    } catch (_) { execFallback(); }
  }

  function formatPathwaySummary(pw, packs) {
    var list = Array.isArray(packs) ? packs : [];
    var lines = [];
    lines.push('AlloFlow Packets \u2014 ' + pw.label + ' (' + list.length + ' starter ' + (list.length === 1 ? 'pack' : 'packs') + ')');
    if (pw.standards) lines.push('Standards: ' + pw.standards);
    if (pw.focus) lines.push('Focus: ' + pw.focus);
    lines.push('');
    list.forEach(function (p, idx) {
      lines.push((idx + 1) + '. ' + p.title + ' \u2014 ' + p.subject + ' (' + p.makerName + '; ' + (p.directDownload ? 'Direct offline .html' : 'Customize in maker') + (p.standards ? ('; ' + p.standards) : '') + ')');
    });
    lines.push('');
    lines.push('Student files stay grade-label free and run offline with zero AI.');
    return lines.join('\n');
  }

  function copyPathwayList(pw, packs, btn) {
    var list = Array.isArray(packs) ? packs : [];
    var payload = formatPathwaySummary(pw, list);
    copyPlainText(payload, function () {
      if (btn) {
        btn.textContent = 'Copied';
        window.setTimeout(function () { btn.textContent = 'Copy pathway list'; }, 2000);
      }
      showStatus('Copied ' + pw.label + ' pathway list (' + list.length + ' starter ' + (list.length === 1 ? 'pack' : 'packs') + ') to clipboard.');
    }, function () {
      showStatus('Could not copy the ' + pw.label + ' pathway list on this browser.');
    });
  }

  // The reading weeks live outside the general starter grid. Resolve the
  // exact list on the card for both Copy and ZIP, including the shared check.
  function readingCardPacks(pw) {
    if (!pw.isMsReadingPathway && !pw.isHsReadingPathway) return null;
    var list = (pw.packIds || []).map(function (id) {
      var pack = catalog.packById(id);
      if (!pack) return null;
      return pack.buildKind === 'hs_placement' ? Object.assign({}, pack, { gradeBand: pw.gradeBand }) : pack;
    });
    if (!list.length || list.some(function (p) { return !p || !p.directDownload; })) return [];
    return list;
  }

  // The pathway cards sit well above the filtered results on narrow screens.
  // Move both the viewport and keyboard focus, including on a repeated selection.
  var lastPackPathway = null;
  function revealPathwayTarget(node) {
    if (!node) return;
    try { node.focus({ preventScroll: true }); } catch (_) { node.focus(); }
    safeScrollIntoView(node, { block: 'start', behavior: prefersReducedMotion() ? 'auto' : 'instant' });
  }

  function drawPathways() {
    var grid = $('pathway-grid');
    if (!grid || !catalog || !Array.isArray(catalog.SCOPE_PATHWAYS)) return;
    grid.textContent = '';
    catalog.SCOPE_PATHWAYS.forEach(function (pw) {
      var card = el('article', 'pathway-card');
      card.setAttribute('data-pathway-id', pw.id);
      card.setAttribute('data-cvd-cue', 'pathway-' + cueSlug(pw.id));
      card.appendChild(el('p', 'pathway-title', pw.label));
      if (pw.standards) card.appendChild(el('p', 'pathway-std', pw.standards));
      card.appendChild(el('p', 'pathway-focus', pw.focus));
      var row = el('div', 'pathway-actions');
      var reading = readingCardPacks(pw);
      var btn = el('button', 'btn btn-primary btn-small', reading ? 'Show reading weeks' : 'Show ' + pw.gradeBand + ' packs');
      btn.type = 'button';
      btn.setAttribute('data-apply-pathway', pw.gradeBand);
      btn.setAttribute('aria-controls', reading ? 'hs-reading-pathway' : 'packs-count packs-grid');
      if (reading) btn.setAttribute('aria-label', 'Show ' + pw.label);
      btn.addEventListener('click', function () {
        if (reading) {
          activeReadingBand = pw.gradeBand;
          drawHsReadingPathway();
          var title = $('hs-reading-title');
          if (title) { title.tabIndex = -1; revealPathwayTarget(title); }
          showStatus('Opened ' + pw.label + '. Choose a starter or an individual week.');
          return;
        }
        highlightedPackId = '';
        filters.subject = 'All';
        filters.gradeBand = pw.gradeBand;
        filters.features = [];
        filters.query = '';
        if ($('f-subject')) $('f-subject').value = 'All';
        if ($('f-grade')) $('f-grade').value = pw.gradeBand;
        if ($('f-search')) $('f-search').value = '';
        if (pw.isElemReadingPathway || pw.id === 'path_25_reading' || pw.isMsReadingPathway || pw.isHsReadingPathway) {
          activeReadingBand = (pw.isElemReadingPathway || pw.id === 'path_25_reading') ? '2-5' : (pw.isMsReadingPathway ? '6-8' : '9-12');
          drawHsReadingPathway();
        }
        if (pw.isMathPathway && pw.mathBand) {
          activeMathBand = pw.mathBand;
          drawMathPathway();
        }
        drawFeaturePills();
        drawGrid();
        lastPackPathway = btn;
        if ($('btn-back-pathways')) $('btn-back-pathways').hidden = false;
        showStatus('Student files stay grade-label free.');
        revealPathwayTarget($('packs-count'));
      });
      row.appendChild(btn);
      var pwAll = reading || catalog.filterPacks({ subject: 'All', gradeBand: pw.gradeBand, features: [], query: '' });
      var pwDirect = pwAll.filter(function (p) { return p.directDownload; });
      if (pwDirect.length && window.AlloPacketZip && typeof window.AlloPacketZip.create === 'function') {
        var zipBtn = el('button', 'btn btn-small', 'Download ' + pw.gradeBand + ' ZIP (' + pwDirect.length + ')');
        zipBtn.type = 'button';
        zipBtn.setAttribute('data-pathway-zip', pw.gradeBand);
        if (reading) {
          zipBtn.textContent = 'Reading ZIP (' + pwDirect.length + ')';
          zipBtn.setAttribute('aria-label', 'Download ' + pw.label + ' ZIP with the starting check and reading weeks');
        }
        zipBtn.addEventListener('click', function () { downloadPathwayZip(pw); });
        row.appendChild(zipBtn);
      }
      if (pw.benchmarkLink && pw.benchmarkLink.href) {
        var bm = el('a', 'btn btn-small', pw.benchmarkLink.label);
        bm.href = pw.benchmarkLink.href;
        row.appendChild(bm);
      }
      var copyPwBtn = el('button', 'btn btn-text btn-small', 'Copy pathway list');
      copyPwBtn.type = 'button';
      copyPwBtn.setAttribute('data-pathway-copy', pw.gradeBand);
      if (reading && !reading.length) {
        copyPwBtn.disabled = true;
        card.appendChild(el('p', 'pathway-focus', 'The full weekly list is missing. Choose individual weeks under Show reading weeks.'));
      }
      copyPwBtn.setAttribute('aria-label', 'Copy ' + pw.label + ' starter pack list');
      copyPwBtn.addEventListener('click', function () { copyPathwayList(pw, pwAll, copyPwBtn); });
      row.appendChild(copyPwBtn);
      card.appendChild(row);
      grid.appendChild(card);
    });
    drawHsReadingPathway();
    drawMathPathway();
  }

  function downloadMathTrackZip(trackId) {
    var run = function () {
      try {
        if (!catalog || typeof catalog.buildMathTrackZip !== 'function') {
          showStatus('Math pathway track bundler is not loaded.');
          return;
        }
        var zipApi = window.AlloPacketZip;
        if (!zipApi || typeof zipApi.create !== 'function') {
          showStatus('ZIP bundler did not load. Download individual math files below.');
          return;
        }
        var res = catalog.buildMathTrackZip(trackId, zipApi, {
          loader: window.AlloWordSoundsTakeHome || null,
          stationBilingual: window.AlloPacketStationBilingual || null,
          mathPlacement: window.AlloPacketMathPlacement || null,
          mathSecondary: window.AlloPacketMathSecondary || null,
        });
        downloadBlob(new Blob(res.parts, { type: 'application/zip' }), res.zipName);
        showStatus('Saved ' + res.zipName + ' (' + fileSize(res.bytes) + ') with ' + res.files.length + ' offline math files and START_HERE.txt.');
      } catch (err) {
        showStatus((err && err.message) || 'Could not build that Math Pathway ZIP bundle.');
      }
    };
    var wait = ensureMathPlacementBuilder();
    if (wait) { showStatus('Loading Math Pathway builders for your bundle...'); wait.then(run); }
    else run();
  }

  function downloadMathWeeklyTrackZip(trackId) {
    var ua = (typeof navigator !== 'undefined' && navigator && navigator.userAgent) ? String(navigator.userAgent) : '';
    var isJsdom = /jsdom/i.test(ua);
    var run = function (docxLib) {
      try {
        if (!catalog || (typeof catalog.buildMathWeeklyTrackZipAsync !== 'function' && typeof catalog.buildMathWeeklyTrackZip !== 'function')) {
          showStatus('Weekly math track bundler is not loaded.');
          return Promise.resolve(false);
        }
        var zipApi = window.AlloPacketZip;
        if (!zipApi || typeof zipApi.create !== 'function') {
          showStatus('ZIP bundler did not load. Download individual weekly math files below.');
          return Promise.resolve(false);
        }
        var udl = getUdlDefaults();
        var fontEntry = PRINT_FONTS[udl.fontFamily] || PRINT_FONTS.arial;
        var deps = {
          loader: window.AlloWordSoundsTakeHome || null,
          stationBilingual: window.AlloPacketStationBilingual || null,
          mathPlacement: window.AlloPacketMathPlacement || null,
          mathSecondary: window.AlloPacketMathSecondary || null,
          mathRender: window.AlloPacketMathRender || null,
          docx: docxLib || window.AlloPacketDocx || null,
          readAloudClips: (window.AlloPacketReadAloudClips && window.AlloPacketReadAloudClips.math_secondary) || null,
          fontFamily: fontEntry.docx,
          fontCss: fontEntry.css,
          pageSize: udl.pageSize,
          bilingualLang: udl.bilingualLang || '',
          homeLanguages: udl.bilingualLang ? [udl.bilingualLang] : [],
          win: window,
          doc: document,
        };
        var buildP = typeof catalog.buildMathWeeklyTrackZipAsync === 'function'
          ? Promise.resolve(catalog.buildMathWeeklyTrackZipAsync(trackId, zipApi, deps))
          : Promise.resolve(catalog.buildMathWeeklyTrackZip(trackId, zipApi, deps));
        return buildP.then(function (res) {
          downloadBlob(new Blob(res.parts, { type: 'application/zip' }), res.zipName);
          var docxNote = res.docxCount > 0 ? (', ' + res.docxCount + ' editable Word handouts + answer keys') : '';
          showStatus('Saved ' + res.zipName + ' (' + fileSize(res.bytes) + ') with 8-Week Pacing Guide, 3-Strand Math Check, 8 weekly playlists' + docxNote + ', and START_HERE.txt.');
          return res;
        }).catch(function (err) {
          showStatus((err && err.message) || 'Could not build that 8-week math track bundle.');
          return false;
        });
      } catch (err) {
        showStatus((err && err.message) || 'Could not build that 8-week math track bundle.');
        return Promise.resolve(false);
      }
    };
    var buildersWait = ensureMathPlacementBuilder() || Promise.resolve(true);
    var docxWait = (isJsdom && !window.AlloPacketDocx)
      ? Promise.resolve(null)
      : ensureDocxTools().catch(function () { return null; });
    showStatus('Loading Secondary Math builders and editable Word handout tools for your 8-week bundle...');
    return Promise.all([buildersWait, docxWait]).then(function (pair) {
      return run(pair[1]);
    });
  }

  function drawMathPathway() {
    var body = document.querySelector('#scope-pathways .scope-panel-body');
    if (!body || !catalog || !Array.isArray(catalog.MATH_PATHWAY_TRACKS) || !catalog.MATH_PLACEMENT_PACK) return;
    var existing = $('math-pathway-panel');
    if (existing && existing.parentNode) existing.parentNode.removeChild(existing);

    var tracks = catalog.MATH_PATHWAY_TRACKS;
    var activeTrack = tracks.filter(function (t) { return t.band === activeMathBand; })[0] || tracks[1] || tracks[0];

    var panel = el('section', 'hs-reading-panel');
    panel.id = 'math-pathway-panel';
    panel.setAttribute('aria-labelledby', 'math-pathway-title');
    panel.setAttribute('data-math-band-active', activeTrack.band);

    var head = el('div', 'hs-reading-head');
    var title = el('h3', 'hs-reading-title', 'Self-Paced Math Pathways (Grades 3\u20135, 6\u20138 & 9\u201312)');
    title.id = 'math-pathway-title';
    head.appendChild(title);
    head.appendChild(el('p', 'hs-reading-note', 'Informal practice, visual routines, and a 3-strand placement check \u2014 not a standardized test. Every file runs offline with zero AI and no accounts. Student screens stay grade-label free.'));

    var switcher = el('div', 'hs-band-switch');
    switcher.setAttribute('role', 'group');
    switcher.setAttribute('aria-label', 'Choose math pathway grade band');
    [
      { band: '3-5', label: 'Upper Elementary (Grades 3\u20135)' },
      { band: '6-8', label: 'Middle School (Grades 6\u20138)' },
      { band: '9-12', label: 'High School (Grades 9\u201312)' },
    ].forEach(function (opt) {
      var bBtn = el('button', 'hs-band-btn', opt.label);
      bBtn.type = 'button';
      bBtn.setAttribute('data-math-band', opt.band);
      bBtn.setAttribute('aria-pressed', activeTrack.band === opt.band ? 'true' : 'false');
      bBtn.addEventListener('click', function () {
        if (activeMathBand === opt.band) return;
        activeMathBand = opt.band;
        drawMathPathway();
        var targetBtn = document.querySelector('#math-pathway-panel [data-math-band="' + opt.band + '"]');
        if (targetBtn && typeof targetBtn.focus === 'function') {
          try { targetBtn.focus(); } catch (_) {}
        }
        showStatus('Switched to Self-Paced Math Pathway (' + opt.label + ').');
      });
      switcher.appendChild(bBtn);
    });
    head.appendChild(switcher);
    panel.appendChild(head);

    var ribbon = el('nav', 'sec-ribbon no-print');
    ribbon.setAttribute('aria-label', 'Math workspace');
    ribbon.appendChild(el('span', 'sec-ribbon-label', 'Math workspace'));
    [
      { label: 'Math Pathways', href: 'packets-packs.html#path=path_' + activeTrack.band.replace('-', '') + '_math', cur: true },
      { label: 'Math Placement Check', href: 'packets-math-placement.html', cur: false },
      { label: 'Secondary Math Maker', href: 'packets-math-secondary.html', cur: false },
      { label: 'Visual Math Lessons', href: 'packets-math-routines.html', cur: false },
      { label: 'Math Intervention Studio', href: 'packets-math-studio.html', cur: false },
      { label: 'My Progress', href: 'packets-my-progress.html#main', cur: false },
      { label: 'Add up results', href: 'packets-results.html', cur: false },
    ].forEach(function (lnk) {
      var a = el('a', '', lnk.label);
      a.href = lnk.href;
      if (lnk.cur) a.setAttribute('aria-current', 'page');
      ribbon.appendChild(a);
    });
    panel.appendChild(ribbon);

    var step1 = el('div', 'hs-reading-step');
    step1.id = 'math-placement-step';
    step1.appendChild(el('p', 'hs-step-title', 'Step 1 (Grades 6\u201312): Take the 3-Strand Math Practice-Track Check (~10\u201312 min)'));
    step1.appendChild(el('p', 'hs-step-desc', 'Samples Rational Numbers & Integers (8), Proportions & Algebra (8), and Linear, Geometry & Data (8) to suggest an independent Bridge, Builder, or Stretch track per strand.'));
    var s1Row = el('div', 'pathway-actions');
    var placePack = catalog.MATH_PLACEMENT_PACK;
    var placeDl = el('button', 'btn btn-primary btn-small', 'Download Math Placement Check (.html)');
    placeDl.type = 'button';
    placeDl.setAttribute('data-math-placement-download', placePack.id);
    placeDl.addEventListener('click', function () { downloadPack(placePack); });
    s1Row.appendChild(placeDl);
    var placeTry = el('button', 'btn btn-small', 'Try Math Placement Check');
    placeTry.type = 'button';
    placeTry.setAttribute('data-math-placement-try', placePack.id);
    placeTry.addEventListener('click', function () { previewPack(placePack); });
    s1Row.appendChild(placeTry);
    var liveLink = el('a', 'btn btn-small', 'Open Live Check & Printable Key');
    liveLink.href = 'packets-math-placement.html';
    s1Row.appendChild(liveLink);
    var progLink = el('a', 'btn btn-small', 'Track My Learning Progress');
    progLink.href = 'packets-my-progress.html';
    s1Row.appendChild(progLink);
    step1.appendChild(s1Row);
    panel.appendChild(step1);

    var tracksWrap = el('div', 'hs-tracks-grid');
    [activeTrack].forEach(function (track) {
      var tCard = el('article', 'hs-track-card');
      tCard.setAttribute('data-math-track', track.id);
      tCard.appendChild(el('h4', 'hs-track-title', track.label));
      tCard.appendChild(el('p', 'hs-track-summary', track.summary));

      var tActions = el('div', 'pathway-actions hs-track-zips');
      var zipBtn = el('button', 'btn btn-primary btn-small', 'Download ' + track.shortLabel + ' Bundle (.zip)');
      zipBtn.type = 'button';
      zipBtn.setAttribute('data-math-track-zip', track.id);
      zipBtn.addEventListener('click', function () { downloadMathTrackZip(track.id); });
      tActions.appendChild(zipBtn);
      tCard.appendChild(tActions);

      var allIds = (track.packIds || []).concat(track.draftPackIds || []);
      var fold = el('details', 'hs-weeks-fold');
      fold.open = true;
      fold.appendChild(el('summary', '', 'Included Math Starter Packs & Unit Playlist (' + allIds.length + ' files)'));
      var ul = el('ul', 'hs-weeks-list');
      allIds.forEach(function (pid) {
        var unit = catalog.packById(pid);
        if (!unit) return;
        var li = el('li', 'hs-week-item');
        li.appendChild(el('span', 'hs-week-name', unit.title));
        var wBtns = el('span', 'hs-week-actions');
        if (unit.directDownload) {
          var dlW = el('button', 'btn btn-small', 'Download');
          dlW.type = 'button';
          dlW.setAttribute('aria-label', 'Download ' + unit.title);
          dlW.setAttribute('data-math-unit-download', unit.id);
          dlW.addEventListener('click', function () { downloadPack(unit); });
          var tryW = el('button', 'btn btn-text btn-small', 'Try');
          tryW.type = 'button';
          tryW.setAttribute('aria-label', 'Try ' + unit.title);
          tryW.setAttribute('data-math-unit-try', unit.id);
          tryW.addEventListener('click', function () { previewPack(unit); });
          wBtns.appendChild(dlW);
          wBtns.appendChild(tryW);
        } else {
          var custW = el('button', 'btn btn-small', 'Customize in ' + unit.makerName);
          custW.type = 'button';
          custW.setAttribute('data-math-unit-customize', unit.id);
          custW.addEventListener('click', function () { customizePack(unit); });
          wBtns.appendChild(custW);
        }
        li.appendChild(wBtns);
        ul.appendChild(li);
      });
      fold.appendChild(ul);
      tCard.appendChild(fold);
      tracksWrap.appendChild(tCard);
    });
    panel.appendChild(tracksWrap);

    if ((activeTrack.band === '6-8' || activeTrack.band === '9-12') && Array.isArray(catalog.MATH_WEEKLY_TRACKS) && catalog.MATH_WEEKLY_TRACKS.length) {
      var wkHead = el('h4', 'hs-step-title', 'Step 2 (Grades 6\u201312): 8-Week Interactive 3-Strand Math Tracks (Bridge, Builder & Stretch)');
      panel.appendChild(wkHead);
      var wkGrid = el('div', 'hs-tracks-grid');
      wkGrid.setAttribute('data-math-weekly-tracks', '1');
      catalog.MATH_WEEKLY_TRACKS.forEach(function (wTrack) {
        var wCard = el('article', 'hs-track-card');
        wCard.setAttribute('data-math-weekly-track', wTrack.id);
        wCard.appendChild(el('h4', 'hs-track-title', wTrack.label));
        wCard.appendChild(el('p', 'hs-track-summary', wTrack.summary));
        var wActs = el('div', 'pathway-actions hs-track-zips');
        var wZipBtn = el('button', 'btn btn-primary btn-small', 'Download 8-Week ' + wTrack.shortLabel + ' (.zip)');
        wZipBtn.type = 'button';
        wZipBtn.setAttribute('data-math-weekly-zip', wTrack.id);
        wZipBtn.addEventListener('click', function () { downloadMathWeeklyTrackZip(wTrack.id); });
        wActs.appendChild(wZipBtn);
        var wMaker = el('a', 'btn btn-small', 'Customize in Secondary Math Maker');
        wMaker.href = 'packets-math-secondary.html#track=' + wTrack.zone;
        wActs.appendChild(wMaker);
        wCard.appendChild(wActs);

        var wFold = el('details', 'hs-weeks-fold');
        wFold.appendChild(el('summary', '', 'Individual Weekly 3-Strand Playlists (' + (wTrack.packIds ? wTrack.packIds.length : 0) + ' weeks)'));
        var wUl = el('ul', 'hs-weeks-list');
        (wTrack.packIds || []).forEach(function (pid) {
          var wkPack = catalog.packById(pid);
          if (!wkPack) return;
          var li = el('li', 'hs-week-item');
          li.appendChild(el('span', 'hs-week-name', wkPack.title));
          var btns = el('span', 'hs-week-actions');
          var dlBtn = el('button', 'btn btn-small', 'Download');
          dlBtn.type = 'button';
          dlBtn.setAttribute('data-math-weekly-unit-download', wkPack.id);
          dlBtn.addEventListener('click', function () { downloadPack(wkPack); });
          var tryBtn = el('button', 'btn btn-text btn-small', 'Try');
          tryBtn.type = 'button';
          tryBtn.setAttribute('data-math-weekly-unit-try', wkPack.id);
          tryBtn.addEventListener('click', function () { previewPack(wkPack); });
          btns.appendChild(dlBtn);
          btns.appendChild(tryBtn);
          li.appendChild(btns);
          wUl.appendChild(li);
        });
        wFold.appendChild(wUl);
        wCard.appendChild(wFold);
        wkGrid.appendChild(wCard);
      });
      panel.appendChild(wkGrid);
    }

    body.appendChild(panel);
  }

  function downloadHsTrackZip(trackId, semester) {
    var sem = Number(semester) === 2 ? 2 : 1;
    var wkText = sem === 2 ? 'Weeks 7 to 12' : 'Weeks 1 to 6';
    var run = function () {
      try {
        if (!catalog || typeof catalog.buildHsTrackZip !== 'function') {
          showStatus('High School Reading track bundler is not loaded.');
          return;
        }
        var zipApi = window.AlloPacketZip;
        if (!zipApi || typeof zipApi.create !== 'function') {
          showStatus('ZIP bundler did not load. Download individual weekly files below.');
          return;
        }
        var res = catalog.buildHsTrackZip(trackId, zipApi, {
          loader: window.AlloWordSoundsTakeHome || null,
          stationBilingual: window.AlloPacketStationBilingual || null,
          morphology: window.AlloPacketMorphology || null,
          comprehension: window.AlloPacketComprehension || null,
          grammar: window.AlloPacketGrammar || null,
          hsPlacement: window.AlloPacketHsPlacement || null,
        }, { semester: sem });
        downloadBlob(new Blob(res.parts, { type: 'application/zip' }), res.zipName);
        showStatus('Saved ' + res.zipName + ' (' + fileSize(res.bytes) + ') with the 3-Strand Placement Check, ' + wkText + ', and START_HERE.txt.');
      } catch (err) {
        showStatus((err && err.message) || 'Could not build that 6-week reading bundle.');
      }
    };
    var wait = ensureHsReadingBuilders();
    if (wait) { showStatus('Loading High School Reading builders for your Semester ' + sem + ' bundle...'); wait.then(run); }
    else run();
  }

  function downloadMsTrackZip(trackId, semester) {
    var sem = Number(semester) === 2 ? 2 : 1;
    var wkText = sem === 2 ? 'Weeks 7 to 12' : 'Weeks 1 to 6';
    var run = function () {
      try {
        if (!catalog || typeof catalog.buildMsTrackZip !== 'function') {
          showStatus('Middle School Reading track bundler is not loaded.');
          return;
        }
        var zipApi = window.AlloPacketZip;
        if (!zipApi || typeof zipApi.create !== 'function') {
          showStatus('ZIP bundler did not load. Download individual weekly files below.');
          return;
        }
        var res = catalog.buildMsTrackZip(trackId, zipApi, {
          loader: window.AlloWordSoundsTakeHome || null,
          stationBilingual: window.AlloPacketStationBilingual || null,
          morphology: window.AlloPacketMorphology || null,
          comprehension: window.AlloPacketComprehension || null,
          grammar: window.AlloPacketGrammar || null,
          hsPlacement: window.AlloPacketHsPlacement || null,
        }, { semester: sem });
        downloadBlob(new Blob(res.parts, { type: 'application/zip' }), res.zipName);
        showStatus('Saved ' + res.zipName + ' (' + fileSize(res.bytes) + ') with the 3-Strand Placement Check, ' + wkText + ', and START_HERE.txt.');
      } catch (err) {
        showStatus((err && err.message) || 'Could not build that 6-week reading bundle.');
      }
    };
    var wait = ensureHsReadingBuilders();
    if (wait) { showStatus('Loading Middle School Reading builders for your Semester ' + sem + ' bundle...'); wait.then(run); }
    else run();
  }

  function downloadElemTrackZip(trackId) {
    var run = function () {
      try {
        if (!catalog || typeof catalog.buildElemTrackZip !== 'function') {
          showStatus('Elementary Reading track bundler is not loaded.');
          return;
        }
        var zipApi = window.AlloPacketZip;
        if (!zipApi || typeof zipApi.create !== 'function') {
          showStatus('ZIP bundler did not load. Download individual weekly files below.');
          return;
        }
        var res = catalog.buildElemTrackZip(trackId, zipApi, {
          loader: window.AlloWordSoundsTakeHome || null,
          stationBilingual: window.AlloPacketStationBilingual || null,
          morphology: window.AlloPacketMorphology || null,
          comprehension: window.AlloPacketComprehension || null,
          grammar: window.AlloPacketGrammar || null,
        });
        downloadBlob(new Blob(res.parts, { type: 'application/zip' }), res.zipName);
        showStatus('Saved ' + res.zipName + ' (' + fileSize(res.bytes) + ') with 6 weekly Elementary Reading files and START_HERE.txt.');
      } catch (err) {
        showStatus((err && err.message) || 'Could not build that 6-week elementary reading bundle.');
      }
    };
    var wait = ensureHsReadingBuilders();
    if (wait) { showStatus('Loading Elementary Reading builders for your 6-week bundle...'); wait.then(run); }
    else run();
  }

  function drawHsReadingPathway() {
    var body = document.querySelector('#scope-pathways .scope-panel-body');
    if (!body || !catalog || !Array.isArray(catalog.HS_READING_TRACKS) || !catalog.HS_READING_PLACEMENT) return;
    var existing = $('hs-reading-pathway');
    if (existing && existing.parentNode) existing.parentNode.removeChild(existing);

    var hasElem = Array.isArray(catalog.ELEM_READING_TRACKS) && catalog.ELEM_READING_TRACKS.length > 0;
    var hasMs = Array.isArray(catalog.MS_READING_TRACKS) && catalog.MS_READING_TRACKS.length > 0;
    var isElem = hasElem && activeReadingBand === '2-5';
    var isMs = !isElem && hasMs && activeReadingBand === '6-8';
    var tracks = isElem ? catalog.ELEM_READING_TRACKS : (isMs ? catalog.MS_READING_TRACKS : catalog.HS_READING_TRACKS);

    var panel = el('section', 'hs-reading-panel');
    panel.id = 'hs-reading-pathway';
    panel.setAttribute('aria-labelledby', 'hs-reading-title');
    panel.setAttribute('data-reading-band-active', isElem ? '2-5' : (isMs ? '6-8' : '9-12'));

    var head = el('div', 'hs-reading-head');
    var headingText = isElem
      ? 'Self-Paced Elementary Reading Pathway (Grades 2\u20135, 2 Tracks \u00d7 6 Weeks)'
      : (isMs
        ? 'Self-Paced Middle School Reading Pathway (Grades 6\u20138, 3 Tracks \u00d7 12 Weeks)'
        : 'Self-Paced High School Reading Pathway (Grades 9\u201312, 3 Tracks \u00d7 12 Weeks)');
    var title = el('h3', 'hs-reading-title', headingText);
    title.id = 'hs-reading-title';
    head.appendChild(title);
    head.appendChild(el('p', 'hs-reading-note', 'Informal practice and starting check \u2014 not a standardized test. Every file runs offline with zero AI and no accounts. Student screens stay grade-label free.'));

    if (hasMs || hasElem) {
      var switcher = el('div', 'hs-band-switch');
      switcher.setAttribute('role', 'group');
      switcher.setAttribute('aria-label', 'Choose reading pathway grade band');
      var bandOpts = [];
      if (hasElem) bandOpts.push({ band: '2-5', label: 'Elementary (Grades 2\u20135)' });
      if (hasMs) bandOpts.push({ band: '6-8', label: 'Middle School (Grades 6\u20138)' });
      bandOpts.push({ band: '9-12', label: 'High School (Grades 9\u201312)' });
      var activeBandNow = isElem ? '2-5' : (isMs ? '6-8' : '9-12');
      bandOpts.forEach(function (opt) {
        var bBtn = el('button', 'hs-band-btn', opt.label);
        bBtn.type = 'button';
        bBtn.setAttribute('data-reading-band', opt.band);
        bBtn.setAttribute('aria-pressed', activeBandNow === opt.band ? 'true' : 'false');
        bBtn.addEventListener('click', function () {
          if (activeReadingBand === opt.band) return;
          activeReadingBand = opt.band;
          drawHsReadingPathway();
          var targetBtn = document.querySelector('#hs-reading-pathway [data-reading-band="' + opt.band + '"]');
          if (targetBtn && typeof targetBtn.focus === 'function') {
            try { targetBtn.focus(); } catch (_) {}
          }
          showStatus(opt.band === '2-5'
            ? 'Switched to Self-Paced Elementary Reading Pathway (Grades 2-5).'
            : (opt.band === '6-8'
              ? 'Switched to Self-Paced Middle School Reading Pathway (Grades 6-8).'
              : 'Switched to Self-Paced High School Reading Pathway (Grades 9-12).'));
        });
        switcher.appendChild(bBtn);
      });
      head.appendChild(switcher);
    }
    panel.appendChild(head);

    var ribbon = el('nav', 'sec-ribbon no-print');
    ribbon.setAttribute('aria-label', 'Reading workspace');
    ribbon.appendChild(el('span', 'sec-ribbon-label', 'Reading workspace'));
    [
      { label: 'Reading Pathways (72)', href: 'packets-packs.html#path=' + (isElem ? 'path_25_reading' : (isMs ? 'path_68_reading' : 'path_912_reading')), cur: true },
      { label: 'Teacher reading plans', href: 'packets-reading-plan.html', cur: false },
      { label: 'My Progress', href: 'packets-my-progress.html#main', cur: false },
      { label: 'Word Study', href: 'packets-morphology.html', cur: false },
      { label: 'Grammar & Syntax', href: 'packets-grammar.html', cur: false },
      { label: 'Comprehension', href: 'packets-comprehension.html', cur: false },
      { label: 'Add up results', href: 'packets-results.html', cur: false },
    ].forEach(function (lnk) {
      var a = el('a', '', lnk.label);
      a.href = lnk.href;
      if (lnk.cur) a.setAttribute('aria-current', 'page');
      ribbon.appendChild(a);
    });
    panel.appendChild(ribbon);

    if (!isElem) {
      var compareBox = el('div', 'hs-reading-step');
      compareBox.id = 'hs-reading-compare-callout';
      compareBox.setAttribute('data-reading-compare-callout', '1');
      compareBox.appendChild(el('p', 'hs-step-title', 'Guided Reading Pathway vs. Weekly Offline Packs (Grades 6\u201312)'));
      compareBox.appendChild(el('p', 'hs-step-desc', 'Use Guided Reading Pathway (Steps 11\u201316) for daily adaptive browser practice with interactive scaffolding and live progress tracking. Use the 36 Weekly Offline/Printable Packs below when you need standalone zero-internet files, sub plans, print packets, or Drive assignments.'));
      var cmpRow = el('div', 'pathway-actions');
      var pwLink = el('a', 'btn btn-primary btn-small', 'Open Guided Reading Pathway (Steps 11\u201316)');
      pwLink.href = 'packets-pathway.html#step=11';
      pwLink.setAttribute('data-reading-compare-pathway', '1');
      cmpRow.appendChild(pwLink);
      compareBox.appendChild(cmpRow);
      panel.appendChild(compareBox);
    }

    var step1 = el('div', 'hs-reading-step');
    step1.id = 'hs-reading-placement-step';
    step1.appendChild(el('p', 'hs-step-title', 'Step 1 · Optional 3-Strand Reading Placement Check'));
    step1.appendChild(el('p', 'hs-step-desc', 'Try eight questions each in word study, grammar and comprehension. Confirm each suggestion with a new example before changing groups. Save the other form for a later check.'));
    var s1Row = el('div', 'pathway-actions');
    var placePack = catalog.HS_READING_PLACEMENT;
    function readingCheck(form) {
      return Object.assign({}, placePack, {
        buildConfig: Object.assign({}, placePack.buildConfig, { placementForm: form })
      });
    }
    var placeDl = el('button', 'btn btn-primary btn-small', 'Download Placement Check · A (.html)');
    placeDl.type = 'button';
    placeDl.setAttribute('data-hs-placement-download', placePack.id);
    placeDl.addEventListener('click', function () { downloadPack(readingCheck('A')); });
    s1Row.appendChild(placeDl);
    var later = el('button', 'btn btn-small', 'Download different questions · B (.html)');
    later.type = 'button';
    later.setAttribute('data-check-form', 'B');
    later.addEventListener('click', function () { downloadPack(readingCheck('B')); });
    s1Row.appendChild(later);
    var placeTry = el('button', 'btn btn-small', 'Try Placement Check · A');
    placeTry.type = 'button';
    placeTry.setAttribute('data-hs-placement-try', placePack.id);
    placeTry.addEventListener('click', function () { previewPack(readingCheck('A')); });
    s1Row.appendChild(placeTry);
    var catLink = el('a', 'btn btn-small', 'Word Reading Check (decoding screen)');
    catLink.href = 'packets-cat.html';
    s1Row.appendChild(catLink);
    var progressLink = el('a', 'btn btn-small', 'Track My Reading Progress');
    progressLink.href = 'packets-my-progress.html';
    s1Row.appendChild(progressLink);
    step1.appendChild(s1Row);
    panel.appendChild(step1);

    var tracksWrap = el('div', 'hs-tracks-grid');
    tracks.forEach(function (track) {
      var tCard = el('article', 'hs-track-card');
      tCard.setAttribute(isElem ? 'data-elem-track' : (isMs ? 'data-ms-track' : 'data-hs-track'), track.id);
      tCard.appendChild(el('h4', 'hs-track-title', track.label));
      tCard.appendChild(el('p', 'hs-track-summary', track.summary));

      var tActions = el('div', 'pathway-actions hs-track-zips');
      var elemWeekRange = track.trackNum === 2 ? 'Weeks 7\u201312' : 'Weeks 1\u20136';
      var zipBtn = el('button', 'btn btn-primary btn-small', isElem ? ('6-Week Elementary Bundle (' + elemWeekRange + ' .zip)') : 'Semester 1 Bundle (Weeks 1\u20136 .zip)');
      zipBtn.type = 'button';
      zipBtn.setAttribute(isElem ? 'data-elem-track-zip' : (isMs ? 'data-ms-track-zip' : 'data-hs-track-zip'), track.id);
      zipBtn.addEventListener('click', function () {
        if (isElem) downloadElemTrackZip(track.id);
        else if (isMs) downloadMsTrackZip(track.id, 1);
        else downloadHsTrackZip(track.id, 1);
      });
      tActions.appendChild(zipBtn);

      var sem2Ids = Array.isArray(track.sem2PackIds) ? track.sem2PackIds : [];
      if (sem2Ids.length) {
        var zipBtn2 = el('button', 'btn btn-small', 'Semester 2 Bundle (Weeks 7\u201312 .zip)');
        zipBtn2.type = 'button';
        zipBtn2.setAttribute(isMs ? 'data-ms-track-zip-s2' : 'data-hs-track-zip-s2', track.id);
        zipBtn2.addEventListener('click', function () {
          if (isMs) downloadMsTrackZip(track.id, 2);
          else downloadHsTrackZip(track.id, 2);
        });
        tActions.appendChild(zipBtn2);
      }
      tCard.appendChild(tActions);

      var renderWeekFold = function (summaryText, ids, semNum) {
        if (!Array.isArray(ids) || !ids.length) return;
        var weeksFold = el('details', 'hs-weeks-fold');
        weeksFold.setAttribute('data-semester-fold', String(semNum));
        weeksFold.appendChild(el('summary', '', summaryText));
        var ul = el('ul', 'hs-weeks-list');
        ids.forEach(function (pid) {
          var unit = catalog.packById(pid);
          if (!unit) return;
          var li = el('li', 'hs-week-item');
          li.appendChild(el('span', 'hs-week-name', unit.title));
          var wBtns = el('span', 'hs-week-actions');
          var dlW = el('button', 'btn btn-small', 'Download');
          dlW.type = 'button';
          dlW.setAttribute('aria-label', 'Download ' + unit.title);
          dlW.setAttribute(isElem ? 'data-elem-unit-download' : (isMs ? 'data-ms-unit-download' : 'data-hs-unit-download'), unit.id);
          dlW.setAttribute('data-unit-semester', String(semNum));
          dlW.addEventListener('click', function () { downloadPack(unit); });
          var tryW = el('button', 'btn btn-text btn-small', 'Try');
          tryW.type = 'button';
          tryW.setAttribute('aria-label', 'Try ' + unit.title);
          tryW.setAttribute(isElem ? 'data-elem-unit-try' : (isMs ? 'data-ms-unit-try' : 'data-hs-unit-try'), unit.id);
          tryW.addEventListener('click', function () { previewPack(unit); });
          wBtns.appendChild(dlW);
          wBtns.appendChild(tryW);
          li.appendChild(wBtns);
          ul.appendChild(li);
        });
        weeksFold.appendChild(ul);
        tCard.appendChild(weeksFold);
      };

      var sem1Ids = Array.isArray(track.sem1PackIds) ? track.sem1PackIds : track.packIds;
      var elemSemNum = isElem && track.trackNum === 2 ? 2 : 1;
      renderWeekFold(isElem ? ('Elementary weekly files (' + elemWeekRange + ')') : 'Semester 1 weekly files (Weeks 1\u20136)', sem1Ids, elemSemNum);
      if (sem2Ids.length) {
        renderWeekFold('Semester 2 weekly files (Weeks 7\u201312)', sem2Ids, 2);
      }
      tracksWrap.appendChild(tCard);
    });
    panel.appendChild(tracksWrap);
    body.appendChild(panel);
  }

  var QUICK_GOALS = [
    { id: 'early_literacy', label: 'Early Literacy (K\u20132)', subject: 'Literacy', gradeBand: 'K-2', features: [] },
    { id: 'math_visuals', label: 'Math & Visuals', subject: 'Math', gradeBand: 'All', features: [] },
    { id: 'stem_labs', label: 'STEM Labs', subject: 'STEM', gradeBand: 'All', features: [] },
    { id: 'udl_choice', label: 'UDL Choice', subject: 'All', gradeBand: 'All', features: ['UDL Choice'] },
    { id: 'switch_access', label: 'Switch-Accessible', subject: 'All', gradeBand: 'All', features: ['Switch-Accessible'] },
    { id: 'bilingual_kits', label: 'Bilingual Family Kits', subject: 'All', gradeBand: 'All', features: ['Bilingual Family Kit'] },
    { id: 'unit_playlists', label: 'Unit Playlists', subject: 'Unit Playlist', gradeBand: 'All', features: [] },
  ];

  function isQuickGoalActive(goal) {
    if (!goal) return false;
    var feats = Array.isArray(goal.features) ? goal.features : [];
    return filters.subject === goal.subject
      && filters.gradeBand === goal.gradeBand
      && !filters.query.trim()
      && filters.features.length === feats.length
      && feats.every(function (ft) { return filters.features.indexOf(ft) >= 0; });
  }

  function syncQuickGoals() {
    var host = $('quick-goals');
    if (!host) return;
    QUICK_GOALS.forEach(function (goal) {
      var btn = host.querySelector('[data-quick-goal="' + goal.id + '"]');
      if (btn) btn.setAttribute('aria-pressed', isQuickGoalActive(goal) ? 'true' : 'false');
    });
    var resetChip = $('btn-quick-reset');
    if (resetChip) resetChip.hidden = !hasActiveFilters();
  }

  function drawQuickGoals() {
    var filterBar = document.querySelector('#library .filter-bar');
    if (!filterBar || !filterBar.parentNode || !catalog) return;
    var host = $('quick-goals');
    if (!host) {
      host = el('div', 'quick-goals');
      host.id = 'quick-goals';
      host.setAttribute('role', 'group');
      host.setAttribute('aria-label', 'Quick teacher-goal filters');
      filterBar.parentNode.insertBefore(host, filterBar);
    }
    host.textContent = '';
    host.appendChild(el('span', 'quick-goals-label', 'Quick filters:'));
    QUICK_GOALS.forEach(function (goal) {
      var count = catalog.filterPacks({
        subject: goal.subject,
        gradeBand: goal.gradeBand,
        features: goal.features,
        query: '',
      }).length;
      var btn = el('button', 'feature-pill');
      btn.type = 'button';
      btn.setAttribute('data-quick-goal', goal.id);
      btn.setAttribute('aria-pressed', isQuickGoalActive(goal) ? 'true' : 'false');
      btn.appendChild(document.createTextNode(goal.label));
      btn.appendChild(el('span', 'pill-count', '(' + count + ')'));
      btn.addEventListener('click', function () {
        highlightedPackId = '';
        if (isQuickGoalActive(goal)) {
          filters.subject = 'All';
          filters.gradeBand = 'All';
          filters.features = [];
          filters.query = '';
        } else {
          filters.subject = goal.subject;
          filters.gradeBand = goal.gradeBand;
          filters.features = goal.features.slice();
          filters.query = '';
        }
        if ($('f-subject')) $('f-subject').value = filters.subject;
        if ($('f-grade')) $('f-grade').value = filters.gradeBand;
        if ($('f-search')) $('f-search').value = '';
        drawFeaturePills();
        drawGrid();
      });
      host.appendChild(btn);
    });
    var resetChip = el('button', 'btn btn-text btn-small', 'Reset filters');
    resetChip.type = 'button';
    resetChip.id = 'btn-quick-reset';
    resetChip.setAttribute('data-quick-reset', '1');
    resetChip.hidden = !hasActiveFilters();
    resetChip.addEventListener('click', function () { clearAllFilters(true); });
    host.appendChild(resetChip);
  }

  function drawFeaturePills() {
    var box = $('feature-pills');
    if (!box) return;
    catalog.FEATURES.forEach(function (feat) {
      var active = filters.features.indexOf(feat) >= 0;
      var probeFeatures = active ? filters.features.slice() : filters.features.concat([feat]);
      var matchCount = catalog.filterPacks({
        subject: filters.subject,
        gradeBand: filters.gradeBand,
        features: probeFeatures,
        query: filters.query,
      }).length;
      var existing = box.querySelector('[data-feature="' + feat.replace(/"/g, '\\"') + '"]');
      if (existing) {
        existing.setAttribute('aria-pressed', active ? 'true' : 'false');
        var cntNode = existing.querySelector('.pill-count');
        if (cntNode) cntNode.textContent = '(' + matchCount + ')';
        return;
      }
      var btn = el('button', 'feature-pill');
      btn.type = 'button';
      btn.setAttribute('data-feature', feat);
      btn.setAttribute('data-cvd-cue', 'feature-' + cueSlug(feat));
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      btn.appendChild(document.createTextNode(feat));
      btn.appendChild(el('span', 'pill-count', '(' + matchCount + ')'));
      btn.addEventListener('click', function () {
        highlightedPackId = '';
        var idx = filters.features.indexOf(feat);
        if (idx >= 0) filters.features.splice(idx, 1);
        else filters.features.push(feat);
        drawFeaturePills();
        drawGrid();
        announce((idx >= 0 ? 'Removed filter: ' : 'Added filter: ') + feat + '.');
      });
      box.appendChild(btn);
    });
    wireRovingBar(box, 'button.feature-pill');
  }

  function buildFilterUrl() {
    var parts = [];
    if (filters.subject !== 'All') parts.push('subject=' + encodeURIComponent(filters.subject));
    if (filters.gradeBand !== 'All') parts.push('grade=' + encodeURIComponent(filters.gradeBand));
    if (filters.features.length) parts.push('feature=' + encodeURIComponent(filters.features.join(',')));
    var q = filters.query.trim();
    if (q) parts.push('q=' + encodeURIComponent(q));
    var base = String((window.location && window.location.href) || 'packets-packs.html').split('#')[0];
    return parts.length ? (base + '#' + parts.join('&')) : base;
  }

  function buildPackUrl(packId) {
    var base = String((window.location && window.location.href) || 'packets-packs.html').split('#')[0];
    return base + '#pack=' + encodeURIComponent(String(packId || ''));
  }

  function copyPackLink(pack) {
    var url = buildPackUrl(pack.id);
    copyPlainText(url, function () {
      showStatus('Copied direct link for "' + pack.title + '" to clipboard.');
    }, function () {
      showStatus('Direct link ready to copy: ' + url);
    });
  }

  function resolveSubjectFromHash(rawVal) {
    var clean = String(rawVal == null ? '' : rawVal).trim();
    if (!clean || !catalog || !Array.isArray(catalog.SUBJECTS)) return '';
    if (catalog.SUBJECTS.indexOf(clean) >= 0) return clean;
    var low = clean.toLowerCase();
    if (low === 'all') return 'All';
    var aliases = {
      reading: 'Literacy',
      literacy: 'Literacy',
      ela: 'Literacy',
      math: 'Math',
      mathematics: 'Math',
      stem: 'STEM',
      science: 'Science',
      'social studies': 'Social Studies',
      civics: 'Social Studies',
      'life skills': 'Life Skills',
      aac: 'AAC & Access',
      sel: 'SEL & Focus',
      playlist: 'Unit Playlist',
      playlists: 'Unit Playlist',
    };
    if (Object.prototype.hasOwnProperty.call(aliases, low) && catalog.SUBJECTS.indexOf(aliases[low]) >= 0) {
      return aliases[low];
    }
    for (var i = 0; i < catalog.SUBJECTS.length; i++) {
      if (String(catalog.SUBJECTS[i]).toLowerCase() === low) return catalog.SUBJECTS[i];
    }
    return '';
  }

  function applyHashFilters() {
    var raw = String((window.location && window.location.hash) || '').replace(/^#/, '').trim();
    if (!raw) return false;
    var applied = false;
    var nextSubject = 'All';
    var nextGrade = 'All';
    var nextFeatures = [];
    var nextQuery = '';
    var nextPack = '';
    var nextPath = '';
    var autoTarget = '';
    var autoWeek = 0;
    var autoTrack = '';
    raw.split('&').forEach(function (pair) {
      var eq = pair.indexOf('=');
      if (eq <= 0) return;
      var key = pair.slice(0, eq).trim().toLowerCase();
      var val = '';
      try { val = decodeURIComponent(pair.slice(eq + 1).replace(/\+/g, ' ')).trim(); } catch (_) { val = ''; }
      if (!val) return;
      if (key === 'auto') {
        autoTarget = val.toLowerCase();
        applied = true;
      } else if (key === 'week') {
        var wkNum = /^(?:[1-9]|1[0-2])$/.test(val) ? Number(val) : 0;
        if (isFinite(wkNum) && wkNum >= 1 && wkNum <= 12) { autoWeek = wkNum; applied = true; }
      } else if (key === 'track' && /^(bridge|builder|advanced|elem_early_bridge|elem_upper_builder|early_bridge|upper_builder)$/i.test(val)) {
        autoTrack = val.toLowerCase();
      } else if (key === 'path' || key === 'pathway') {
        var matchedPw = (catalog.SCOPE_PATHWAYS || []).filter(function (pw) { return pw.id === val; })[0];
        if (!matchedPw && val === 'path_25_reading' && Array.isArray(catalog.ELEM_READING_TRACKS) && catalog.ELEM_READING_TRACKS.length) {
          matchedPw = { id: 'path_25_reading', gradeBand: '3-5', isElemReadingPathway: true };
        }
        if (matchedPw) { nextPath = matchedPw.id; applied = true; }
      } else if (key === 'pack') {
        var found = catalog.packById ? catalog.packById(val) : catalog.PACKS.filter(function (p) { return p.id === val; })[0];
        if (found) { nextPack = found.id; applied = true; }
      } else if (key === 'subject') {
        var resolvedSubj = resolveSubjectFromHash(val);
        if (resolvedSubj) { nextSubject = resolvedSubj; applied = true; }
      } else if (key === 'grade' && catalog.GRADE_BANDS.indexOf(val) >= 0) { nextGrade = val; applied = true; }
      else if (key === 'feature' || key === 'features') {
        val.split(',').forEach(function (item) {
          var clean = item.trim();
          if (catalog.FEATURES.indexOf(clean) >= 0 && nextFeatures.indexOf(clean) < 0) {
            nextFeatures.push(clean);
            applied = true;
          }
        });
      } else if (key === 'q' || key === 'search') {
        nextQuery = val.slice(0, 60);
        applied = true;
      }
    });
    if (!applied) return false;
    highlightedPackId = nextPack;
    if (nextPack) {
      openPackIds[nextPack] = true;
      nextSubject = 'All';
      nextGrade = 'All';
      nextFeatures = [];
      nextQuery = '';
    }
    filters.subject = nextSubject;
    filters.gradeBand = nextGrade;
    filters.features = nextFeatures;
    filters.query = nextQuery;
    if ($('f-subject')) $('f-subject').value = nextSubject;
    if ($('f-grade')) $('f-grade').value = nextGrade;
    if ($('f-search')) $('f-search').value = nextQuery;
    if (nextPath) {
      var scopeDetails = $('scope-pathways');
      if (scopeDetails) scopeDetails.open = true;
      var matched = (catalog.SCOPE_PATHWAYS || []).filter(function (pw) { return pw.id === nextPath; })[0];
      if (!matched && nextPath === 'path_25_reading' && Array.isArray(catalog.ELEM_READING_TRACKS) && catalog.ELEM_READING_TRACKS.length) {
        matched = { id: 'path_25_reading', gradeBand: '3-5', isElemReadingPathway: true };
      }
      if (matched && (matched.id === 'path_912_reading' || matched.id === 'path_68_reading' || matched.id === 'path_25_reading')) {
        var isElemPath = matched.id === 'path_25_reading';
        var isMsPath = matched.id === 'path_68_reading';
        activeReadingBand = isElemPath ? '2-5' : (isMsPath ? '6-8' : '9-12');
        var filterBand = isElemPath ? (catalog.GRADE_BANDS.indexOf('3-5') >= 0 ? '3-5' : 'All') : activeReadingBand;
        filters.gradeBand = filterBand;
        if ($('f-grade')) $('f-grade').value = filterBand;
        showStatus(isElemPath
          ? 'Opened Self-Paced Elementary Reading Pathway (Grades 2-5). Choose Track 1 (Weeks 1-6) or Track 2 (Weeks 7-12) to try or download weekly bundles.'
          : (isMsPath
            ? 'Opened Self-Paced Middle School Reading Pathway (Grades 6-8). Start with the 3-Strand Placement Check, then download your 6-week track bundle.'
            : 'Opened Self-Paced High School Reading Pathway. Start with the 3-Strand Placement Check, then download your 6-week track bundle.'));
        if (typeof window.setTimeout === 'function') {
          window.setTimeout(function () {
            var targetEl = autoTarget === 'placement' ? ($('hs-reading-placement-step') || $('hs-reading-pathway')) : $('hs-reading-pathway');
            safeScrollIntoView(targetEl, { block: 'start' });
            if (autoTarget === 'placement') {
              var tryBtn = document.querySelector('#hs-reading-pathway [data-hs-placement-try]');
              if (tryBtn && typeof tryBtn.focus === 'function') {
                try { tryBtn.focus(); } catch (_) {}
              }
              showStatus('3-Strand Reading Placement Check ready: press Try Placement Check to start in this browser, or Download Placement Check (.html) to run offline.');
            } else if (autoTarget === 'week' && autoWeek >= 1 && autoWeek <= 12) {
              var semNum = autoWeek <= 6 ? '1' : '2';
              var trackAttr = isElemPath ? 'data-elem-track' : (isMsPath ? 'data-ms-track' : 'data-hs-track');
              var trackId = '';
              if (autoTrack) {
                if (isElemPath) {
                  trackId = (autoTrack === 'elem_early_bridge' || autoTrack === 'early_bridge' || autoTrack === 'bridge')
                    ? 'elem_early_bridge'
                    : ((autoTrack === 'elem_upper_builder' || autoTrack === 'upper_builder' || autoTrack === 'builder') ? 'elem_upper_builder' : '');
                } else {
                  trackId = (isMsPath ? 'ms_' : '') + autoTrack;
                }
              }
              var scope = '#hs-reading-pathway' + (trackId ? ' [' + trackAttr + '="' + trackId + '"]' : '');
              Array.prototype.forEach.call(document.querySelectorAll(scope + ' details[data-semester-fold="' + semNum + '"]'), function (det) {
                det.open = true;
              });
              var weekTryAttr = isElemPath ? 'data-elem-unit-try' : (isMsPath ? 'data-ms-unit-try' : 'data-hs-unit-try');
              var matchBtn = document.querySelector(scope + ' [' + weekTryAttr + '$="_w' + autoWeek + '"]');
              if (matchBtn) {
                safeScrollIntoView(matchBtn, { block: 'center' });
                try { if (typeof matchBtn.focus === 'function') matchBtn.focus(); } catch (_) {}
                var trackLabel = autoTrack ? autoTrack.charAt(0).toUpperCase() + autoTrack.slice(1) + ' · ' : '';
                showStatus(trackLabel + (isElemPath ? 'Elementary' : ('Semester ' + semNum)) + ' · Week ' + autoWeek + '. Press Try to start or Download to practice offline.');
              } else {
                showStatus('Choose a track to open the weekly files for ' + (isElemPath ? ('Week ' + autoWeek) : ('Semester ' + semNum)) + '.');
              }
            }
          }, 0);
        }
      } else if (matched && matched.isMathPathway && matched.mathBand) {
        activeMathBand = matched.mathBand;
        filters.gradeBand = matched.gradeBand;
        if ($('f-grade')) $('f-grade').value = matched.gradeBand;
        showStatus('Opened Self-Paced Math Pathway (Grades ' + matched.mathBand + ').');
        if (typeof window.setTimeout === 'function') {
          window.setTimeout(function () {
            var targetEl = $('math-pathway-panel');
            if (targetEl) {
              safeScrollIntoView(targetEl, { block: 'start' });
            }
          }, 0);
        }
      } else if (matched && matched.gradeBand) {
        filters.gradeBand = matched.gradeBand;
        if ($('f-grade')) $('f-grade').value = matched.gradeBand;
        showStatus('Opened ' + matched.label + ' pathway.');
      }
    }
    return true;
  }

  function encodeUtf8Buffer(text) {
    if (typeof TextEncoder === 'function') {
      var u8 = new TextEncoder().encode(String(text || ''));
      return u8.buffer.slice(u8.byteOffset, u8.byteOffset + u8.byteLength);
    }
    var str = String(text || '');
    var out = new Uint8Array(str.length);
    for (var i = 0; i < str.length; i++) out[i] = str.charCodeAt(i) & 0xff;
    return out.buffer;
  }

  function customizePack(pack, event) {
    var handoff = window.AlloPacketHandoff;
    var udl = getUdlDefaults();
    if (pack.draft && handoff && typeof handoff.redirectDraft === 'function') {
      if (event && typeof event.preventDefault === 'function') event.preventDefault();
      var draftCopy = JSON.parse(JSON.stringify(pack.draft));
      if (!isDefaultUdl(udl)) {
        draftCopy.fontFamily = udl.fontFamily;
        draftCopy.pageSize = udl.pageSize;
        draftCopy.form = udl.form;
        if (udl.bilingualLang) {
          draftCopy.bilingualLang = udl.bilingualLang;
          var prev = Array.isArray(draftCopy.homeLanguages) ? draftCopy.homeLanguages : [];
          draftCopy.homeLanguages = [udl.bilingualLang].concat(prev.filter(function (c) { return c !== udl.bilingualLang; })).slice(0, 14);
        }
        if (udl.selfReflection) {
          draftCopy.selfReflection = true;
        }
        if (udl.deviceVoice) {
          draftCopy.deviceVoice = true;
        }
      }
      showStatus('Handing "' + pack.title + '" over to ' + pack.makerName + '...');
      handoff.redirectDraft(draftCopy, pack.makerHref).catch(function () {
        window.location.href = pack.makerHref;
      });
      return;
    }
    if (pack.directDownload && handoff && typeof handoff.redirect === 'function') {
      if (event && (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button)) return;
      if (event && typeof event.preventDefault === 'function') event.preventDefault();
      var handOffBuilt = function () {
        try {
          var built = buildPackPacket(pack);
          showStatus('Handing "' + pack.title + '" over to ' + pack.makerName + '...');
          handoff.redirect({ name: built.name, bytes: encodeUtf8Buffer(built.html) }, pack.makerHref, handoff.HASH || '#open-file').catch(function () {
            window.location.href = pack.makerHref;
          });
        } catch (_) {
          window.location.href = pack.makerHref;
        }
      };
      var preWait = ensureAllDepsForPacks([pack]);
      if (preWait) { showStatus('Loading builders for "' + pack.title + '"...'); preWait.then(handOffBuilt, function () { window.location.href = pack.makerHref; }); }
      else handOffBuilt();
      return;
    }
    if (!event) window.location.href = pack.makerHref;
  }

  function downloadPack(pack) {
    var run = function () {
      try {
        var built = buildPackPacket(pack);
        downloadBlob(new Blob([built.html], { type: 'text/html;charset=utf-8' }), built.name);
        showStatus('Saved ' + built.name + ' (' + fileSize(built.bytes) + '). Send this single offline file to students or open it in ' + pack.makerName + ' to customize.');
      } catch (err) {
        showStatus((err && err.message) || 'Could not build that starter packet.');
      }
    };
    var wait = ensureAllDepsForPacks([pack]);
    if (wait) { showStatus('Loading builders for "' + pack.title + '"...'); wait.then(run); }
    else run();
  }

  function sendPackToDrive(pack) {
    var handoff = window.AlloPacketHandoff;
    if (!handoff || typeof handoff.sendToDrive !== 'function') {
      showStatus('Google Drive handoff is not available right now. Download the file and open Send to Google Drive.');
      return;
    }
    var run = function () {
      try {
        var built = buildPackPacket(pack);
        showStatus('Handing "' + pack.title + '" to Send to Google Drive...');
        handoff.sendToDrive({ name: built.name, bytes: encodeUtf8Buffer(built.html) }).catch(function (err) {
          showStatus((err && err.message) || 'Could not hand that starter packet to Send to Google Drive.');
        });
      } catch (err) {
        showStatus((err && err.message) || 'Could not build that starter packet for Send to Google Drive.');
      }
    };
    var wait = ensureAllDepsForPacks([pack]);
    if (wait) { showStatus('Loading builders for "' + pack.title + '"...'); wait.then(run); }
    else run();
  }

  function sendPackToPlaylist(pack) {
    var handoff = window.AlloPacketHandoff;
    if (!handoff || typeof handoff.sendToPlaylist !== 'function') {
      showStatus('Playlist handoff is not available right now. Download the file and add it on Unit Playlists.');
      return;
    }
    var run = function () {
      try {
        var built = buildPackPacket(pack);
        showStatus('Adding "' + pack.title + '" to Unit Playlists...');
        handoff.sendToPlaylist({ name: built.name, bytes: encodeUtf8Buffer(built.html) }).catch(function (err) {
          showStatus((err && err.message) || 'Could not hand that starter packet to Unit Playlists.');
        });
      } catch (err) {
        showStatus((err && err.message) || 'Could not build that starter packet for Unit Playlists.');
      }
    };
    var wait = ensureAllDepsForPacks([pack]);
    if (wait) { showStatus('Loading builders for "' + pack.title + '"...'); wait.then(run); }
    else run();
  }

  function slugPart(text) {
    return String(text || '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 24);
  }

  function buildZipName(directCount, activeFilters) {
    var f = activeFilters || filters;
    var parts = [];
    if (f.subject !== 'All') parts.push(slugPart(f.subject));
    if (f.gradeBand !== 'All') parts.push(slugPart(f.gradeBand));
    if (Array.isArray(f.features) && f.features.length) {
      parts.push(f.features.slice(0, 2).map(slugPart).filter(Boolean).join('-'));
    }
    if (f.query && f.query.trim()) parts.push(slugPart(f.query.trim()));
    parts = parts.filter(Boolean);
    if (!parts.length) return 'alloflow-starter-packs__all-' + directCount + '.zip';
    return 'alloflow-starter-packs__' + parts.join('__') + '.zip';
  }

  function concatZipParts(parts) {
    var total = 0;
    for (var i = 0; i < parts.length; i++) total += parts[i].byteLength;
    var out = new Uint8Array(total), pos = 0;
    for (var j = 0; j < parts.length; j++) {
      var chunk = parts[j] instanceof Uint8Array ? parts[j] : new Uint8Array(parts[j]);
      out.set(chunk, pos);
      pos += chunk.byteLength;
    }
    return out.buffer;
  }

  function buildFilteredZipBundle(customFilters, pathwayLabel, opts) {
    var f = customFilters || filters;
    var reading = opts && opts.readingPacks;
    var matches = reading || catalog.filterPacks(f);
    var direct = matches.filter(function (p) { return p.directDownload; });
    var draftOnly = matches.filter(function (p) { return !p.directDownload; });
    if (!direct.length) {
      showStatus('No direct-download packs match the current filters.');
      return null;
    }
    var zipApi = window.AlloPacketZip;
    if (!zipApi || typeof zipApi.create !== 'function') {
      showStatus('ZIP bundler did not load. Download individual packs below or reload this page.');
      return null;
    }
    var wantScripts = !!(opts && opts.includeScripts === true)
      || !!($('f-zip-include-scripts') && $('f-zip-include-scripts').checked);
    var udl = getUdlDefaults();
    var zip = zipApi.create();
    var added = [];
    var scriptFiles = [];
    direct.forEach(function (pack) {
      var built = buildPackPacket(pack);
      var name = built.name;
      if (reading) {
        var track = String(pack.msTrack || pack.hsTrack || '').replace(/^ms_/, '');
        var week = pack.msWeek || pack.hsWeek;
        if (pack.buildKind === 'hs_placement') name = 'Reading-starter-' + (udl.form === 'B' ? 'B' : 'A') + '.html';
        else {
          if (!track || !week) throw new Error('Missing reading track or week. Open an individual week.');
          name = (track === 'advanced' ? 'stretch' : track) + '-week-' + String(week).padStart(2, '0') + '.html';
        }
      }
      zip.add(name, built.html);
      added.push({ name: name, pack: pack });
      if (wantScripts && !isCheckStarterPack(pack)) {
        try {
          var diHtml = buildPackDiScriptHtml(pack);
          if (diHtml) {
            var sName = 'Teacher-Scripts/' + (slugPart(pack.title) || slugPart(pack.id) || 'starter-pack') + '-teacher-di-script.html';
            zip.add(sName, diHtml);
            scriptFiles.push(sName);
          }
        } catch (_) {}
      }
    });
    var filterNotes = [];
    if (pathwayLabel) filterNotes.push('Pathway: ' + pathwayLabel);
    if (f.subject !== 'All') filterNotes.push('Subject: ' + f.subject);
    if (f.gradeBand !== 'All') filterNotes.push('Suggested grade band: ' + f.gradeBand);
    if (Array.isArray(f.features) && f.features.length) filterNotes.push('Features: ' + f.features.join(', '));
    if (f.query && f.query.trim()) filterNotes.push('Keywords: ' + f.query.trim());
    var readme = [
      'AlloFlow Packets - Offline Starter Pack Bundle',
      '==============================================',
      '',
      'Included direct-download student files: ' + added.length,
      'Filters: ' + (filterNotes.length ? filterNotes.join(' | ') : 'All direct-download starter packs'),
      'Classroom UDL defaults: ' + udlSummaryText(udl),
      '',
      'How to use these files:',
      '- Every .html file runs completely offline in Chrome, Edge, Safari, or Firefox.',
      '- Zero AI, no accounts, no cookies, and no internet connections inside the student files.',
      '- Student files stay grade-label free; suggested grade bands below are for teacher planning only.',
      '- Inspect any file on packets-verify.html ("Look inside a file") or reopen it in its maker to customize.',
      '',
      'Included student files:',
    ];
    if (reading) readme.splice(7, 0,
      'Teacher library. Keep the full folder with staff. Share only the selected learner file.',
      'Reading 3.2. Weekly revisions start with r3-. The same starter letter is the same form in both grade bands.',
      'Includes one informal starter and three sets of twelve weekly choices. Start with one week.',
      'Start with a code. A reading file keeps work in the open tab. Save a pause file before closing.',
      'Open the same activity, enter the same code and choose Continue from a pause file. Save the finished result for your teacher.',
      'Keep all downloads private. Clear this turn before sharing a device. Old versions can retain work in the browser.',
      'The included starter is Form ' + (udl.form === 'B' ? 'B' : 'A') + '. Only A and B are available. Reserve the other form for a different day.',
      'Confirm each starting point on new work. Check oral reading separately with a listener.',
      'Use feedback during practice. Check the same skill on an unfamiliar example later.',
      'Use Teacher reading plans for mixed goals, a learner sheet, a delayed check and return tracking.', '');
    var effectivePackLangLabel = function (pack, udlOpt) {
      var info = packLangBadgeInfo(pack);
      var langs = [];
      if (udlOpt && udlOpt.bilingualLang) langs.push(String(udlOpt.bilingualLang).trim().toLowerCase());
      if (info && Array.isArray(info.langs)) {
        info.langs.forEach(function (c) { if (c && langs.indexOf(c) < 0) langs.push(c); });
      }
      if (!langs.length) return '';
      var hasRtl = langs.some(function (c) { return c === 'ar' || c === 'fa' || c === 'ps' || c === 'ur'; });
      return (langs.length <= 3
        ? langs.map(function (c) { return c.toUpperCase(); }).join(' + ')
        : (langs.length + ' home languages')) + (hasRtl ? ' (RTL)' : '');
    };
    var packModeLabel = function (pack) {
      var cfg = (pack && pack.buildConfig) || {};
      var feats = Array.isArray(pack && pack.features) ? pack.features : [];
      var isChk = (cfg.mode === 'probe' || cfg.mode === 'check')
        || (feats.indexOf('Check') >= 0 && feats.indexOf('Practice') < 0);
      if (isChk) return { isCheck: true, text: 'Check (zero hints, worked examples, or glossaries)' };
      if (feats.indexOf('Non-Scored Support') >= 0) return { isCheck: false, text: 'Non-scored UDL support' };
      return { isCheck: false, text: 'Practice (scaffolds enabled)' };
    };
    added.forEach(function (entry, idx) {
      var p = entry.pack;
      var mInfo = packModeLabel(p);
      var langLabel = effectivePackLangLabel(p, udl);
      readme.push((idx + 1) + '. ' + entry.name + ' - ' + p.title + ' (' + p.makerName + '; ' + p.subject + '; typical Grades ' + p.gradeBand + (p.standards ? '; ' + p.standards : '') + ')');
      readme.push('   Mode: ' + mInfo.text + (langLabel ? (' | Home languages: ' + langLabel + (mInfo.isCheck ? ' (directions only; glossary omitted in Check mode)' : '')) : ''));
      if (Array.isArray(p.features) && p.features.length) {
        readme.push('   Features: ' + p.features.join(', '));
      }
    });
    if (draftOnly.length) {
      readme.push('');
      readme.push('Matched maker-only starter drafts (not bundled as standalone .html because recordings or pictures are chosen in the maker):');
      draftOnly.forEach(function (p) {
        var langLabel = effectivePackLangLabel(p, udl);
        readme.push('- ' + p.title + (langLabel ? (' [' + langLabel + ']') : '') + ' -> open ' + p.makerName + ' (' + p.makerHref + ')');
      });
    }
    if (scriptFiles.length) {
      readme.push('');
      readme.push('Included Teacher DI scripts (Practice packs only; keep apart from student copies):');
      scriptFiles.forEach(function (sn) { readme.push('- ' + sn); });
    }
    zip.add('README-starter-packs.txt', readme.join('\r\n') + '\r\n');
    var parts = zip.finish();
    return {
      parts: parts,
      bytes: zip.bytes,
      zipName: reading ? 'packets-reading-library-' + f.gradeBand + '-3.2.zip' : buildZipName(added.length, f),
      direct: direct,
      draftOnly: draftOnly,
      scriptsAdded: scriptFiles.length,
    };
  }

  function downloadPathwayZip(pw) {
    if (!pw || !pw.gradeBand) return;
    var pwFilters = { subject: 'All', gradeBand: pw.gradeBand, features: [], query: '' };
    var reading = readingCardPacks(pw);
    var run = function () {
      try {
        var bundle = buildFilteredZipBundle(pwFilters, pw.label, { readingPacks: reading });
        if (!bundle) return;
        downloadBlob(new Blob(bundle.parts, { type: 'application/zip' }), bundle.zipName);
        var msg = 'Saved ' + bundle.zipName + ' (' + fileSize(bundle.bytes) + ') for ' + pw.label + ' with ' + bundle.direct.length + ' offline student ' + (bundle.direct.length === 1 ? 'file' : 'files') + ' and README-starter-packs.txt.';
        if (bundle.draftOnly.length) {
          msg += ' ' + bundle.draftOnly.length + ' maker-only draft ' + (bundle.draftOnly.length === 1 ? 'pack was' : 'packs were') + ' listed in the README.';
        }
        showStatus(msg);
      } catch (err) {
        showStatus((err && err.message) || 'Could not build that pathway ZIP.');
      }
    };
    if (reading) {
      var builders = ensureHsReadingBuilders();
      if (builders) {
        showStatus('Loading the reading activities for this library...');
        var retry = function () { showStatus('The reading activities could not load. Reload the full page or open a saved library.'); };
        builders.then(function () {
          if (!window.AlloPacketHsPlacement || !window.AlloPacketGrammar || !window.AlloGrammarBank ||
              !window.AlloPacketMorphology || !window.AlloMorphologyBank || !window.AlloPacketComprehension || !window.AlloCompPassages) retry();
          else run();
        }, retry);
      }
      else run();
      return;
    }
    var directPacks = catalog.filterPacks(pwFilters).filter(function (p) { return p.directDownload; });
    var wait = ensureAllDepsForPacks(directPacks);
    if (wait) { showStatus('Loading builders for ' + pw.label + '...'); wait.then(run); }
    else run();
  }

  function downloadFilteredZip() {
    var run = function () {
      try {
        var bundle = buildFilteredZipBundle();
        if (!bundle) return;
        downloadBlob(new Blob(bundle.parts, { type: 'application/zip' }), bundle.zipName);
        var msg = 'Saved ' + bundle.zipName + ' (' + fileSize(bundle.bytes) + ') with ' + bundle.direct.length + ' offline student ' + (bundle.direct.length === 1 ? 'file' : 'files')
          + (bundle.scriptsAdded ? (', ' + bundle.scriptsAdded + ' Teacher DI ' + (bundle.scriptsAdded === 1 ? 'script' : 'scripts')) : '')
          + ' and README-starter-packs.txt.';
        if (bundle.draftOnly.length) {
          msg += ' ' + bundle.draftOnly.length + ' maker-only draft ' + (bundle.draftOnly.length === 1 ? 'pack was' : 'packs were') + ' listed in the README.';
        }
        showStatus(msg);
      } catch (err) {
        showStatus((err && err.message) || 'Could not build the starter pack ZIP.');
      }
    };
    var directPacks = catalog.filterPacks(filters).filter(function (p) { return p.directDownload; });
    var wait = ensureAllDepsForPacks(directPacks);
    if (wait) { showStatus('Loading builders for filtered packs...'); wait.then(run); }
    else run();
  }

  function sealFilteredZip() {
    var run = function () {
      var handoff = window.AlloPacketHandoff;
      try {
        var bundle = buildFilteredZipBundle();
        if (!bundle) return;
        if (!handoff || typeof handoff.redirect !== 'function') {
          downloadBlob(new Blob(bundle.parts, { type: 'application/zip' }), bundle.zipName);
          showStatus('Saved ' + bundle.zipName + '. Drop it on Collect by sealed QR (packets-qr.html) to attach your class key.');
          return;
        }
        showStatus('Handing ' + bundle.direct.length + ' ' + (bundle.direct.length === 1 ? 'pack' : 'packs') + ' over to Collect by sealed QR...');
        handoff.redirect({ name: bundle.zipName, bytes: concatZipParts(bundle.parts) }, 'packets-qr.html', '#seal-batch').catch(function () {
          downloadBlob(new Blob(bundle.parts, { type: 'application/zip' }), bundle.zipName);
          showStatus('Saved ' + bundle.zipName + '. Drop it on Collect by sealed QR (packets-qr.html) to attach your class key.');
        });
      } catch (err) {
        showStatus((err && err.message) || 'Could not prepare the starter packs for Collect by sealed QR.');
      }
    };
    var directPacks = catalog.filterPacks(filters).filter(function (p) { return p.directDownload; });
    var wait = ensureAllDepsForPacks(directPacks);
    if (wait) { showStatus('Loading builders for filtered packs...'); wait.then(run); }
    else run();
  }

  function previewPack(pack) {
    var run = function () {
      try {
        clearPreview();
        var built = buildPackPacket(pack);
        if (typeof Blob === 'function' && typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
          activePreviewUrl = URL.createObjectURL(new Blob([built.html], { type: 'text/html;charset=utf-8' }));
          if (window.AlloPacketHandoff && typeof window.AlloPacketHandoff.hostPreview === 'function') {
            activePreviewSession = window.AlloPacketHandoff.hostPreview({ url: activePreviewUrl, html: built.html });
          }
          var winRef = window.open(TRY_PAGE + '#' + activePreviewUrl, '_blank');
          if (winRef) {
            try { winRef.opener = null; } catch (_) {}
            showStatus('Opened preview for "' + pack.title + '" in a new tab.');
          } else {
            showStatus('Your browser blocked the preview tab for "' + pack.title + '". Allow pop-ups for this page or download the packet to open it.');
          }
        }
      } catch (err) {
        showStatus((err && err.message) || 'Could not open preview.');
      }
    };
    var wait = ensureAllDepsForPacks([pack]);
    if (wait) { showStatus('Loading builders for "' + pack.title + '"...'); wait.then(run); }
    else run();
  }

  function packLangBadgeInfo(pack) {
    var rawPackLangs = (pack && pack.buildConfig && Array.isArray(pack.buildConfig.homeLanguages) && pack.buildConfig.homeLanguages)
      || (pack && pack.draft && Array.isArray(pack.draft.homeLanguages) && pack.draft.homeLanguages)
      || [];
    var packLangs = [];
    rawPackLangs.forEach(function (c) {
      var code = String(c || '').trim().toLowerCase();
      if (code && packLangs.indexOf(code) < 0) packLangs.push(code);
    });
    if (!packLangs.length) return null;
    var hasRtl = packLangs.some(function (c) { return c === 'ar' || c === 'fa' || c === 'ps' || c === 'ur'; });
    var label = packLangs.length <= 3
      ? (packLangs.map(function (c) { return c.toUpperCase(); }).join(' + ') + (hasRtl ? ' (RTL)' : ''))
      : (packLangs.length + ' home languages' + (hasRtl ? ' (RTL)' : ''));
    return { langs: packLangs, hasRtl: hasRtl, label: label };
  }

  function formatFilteredPackList(matches) {
    var list = Array.isArray(matches) ? matches : [];
    var parts = [];
    if (filters.subject !== 'All') parts.push('Subject: ' + filters.subject);
    if (filters.gradeBand !== 'All') parts.push('Grade band: ' + filters.gradeBand);
    if (filters.features.length) parts.push('Features: ' + filters.features.join(', '));
    if (filters.query && filters.query.trim()) parts.push('Search: ' + filters.query.trim());
    var lines = [];
    lines.push('AlloFlow Packets \u2014 Starter Pack List (' + list.length + ' starter ' + (list.length === 1 ? 'pack' : 'packs') + ')');
    lines.push('Filters: ' + (parts.length ? parts.join(' | ') : 'All starter packs'));
    lines.push('Classroom UDL defaults: ' + udlSummaryText(getUdlDefaults()));
    lines.push('');
    list.forEach(function (p, idx) {
      var langCue = packLangBadgeInfo(p);
      lines.push((idx + 1) + '. ' + p.title + ' \u2014 ' + p.subject + ' (' + p.makerName + '; typical Grades ' + p.gradeBand + '; ' + (p.directDownload ? 'Direct offline .html' : 'Customize in maker') + (langCue ? ('; ' + langCue.label) : '') + (p.standards ? ('; ' + p.standards) : '') + ')');
    });
    lines.push('');
    lines.push('Student files stay grade-label free and run offline with zero AI.');
    return lines.join('\n');
  }

  function mountCopyFilterListButton() {
    var copyLinkBtn = $('btn-copy-filter-link');
    if (!copyLinkBtn || !copyLinkBtn.parentNode || $('btn-copy-filter-list')) return $('btn-copy-filter-list');
    var btn = el('button', 'btn btn-small', 'Copy filtered list');
    btn.type = 'button';
    btn.id = 'btn-copy-filter-list';
    btn.setAttribute('data-copy-filter-list', '1');
    btn.addEventListener('click', function () {
      var curMatches = catalog ? catalog.filterPacks(filters) : [];
      if (!curMatches.length) return;
      copyPlainText(formatFilteredPackList(curMatches), function () {
        btn.textContent = 'Copied';
        window.setTimeout(function () { btn.textContent = 'Copy filtered list'; }, 2000);
        showStatus('Copied list of ' + curMatches.length + ' starter ' + (curMatches.length === 1 ? 'pack' : 'packs') + ' to clipboard.');
      }, function () {
        showStatus('Could not copy the filtered starter pack list on this browser.');
      });
    });
    copyLinkBtn.parentNode.insertBefore(btn, copyLinkBtn.nextSibling);
    return btn;
  }

  var PACK_MORE_LABEL = 'More options';
  var PACK_LESS_LABEL = 'Fewer options';
  function syncDetailsButton() {
    var btn = $('btn-toggle-details');
    if (!btn) return;
    var cards = document.querySelectorAll('#packs-grid .pack-card');
    var open = document.querySelectorAll('#packs-grid .pack-card[data-pack-open="true"]').length;
    var all = cards.length > 0 && open === cards.length;
    btn.disabled = cards.length === 0;
    btn.setAttribute('aria-pressed', all ? 'true' : 'false');
    btn.textContent = all ? 'Hide all details' : 'Show all details';
  }
  function toggleAllDetails() {
    var cards = Array.prototype.slice.call(document.querySelectorAll('#packs-grid .pack-card'));
    var open = cards.filter(function (card) { return card.getAttribute('data-pack-open') === 'true'; }).length;
    var openAll = !(cards.length > 0 && open === cards.length);
    cards.forEach(function (card) {
      var id = card.getAttribute('data-pack-id');
      if (openAll) openPackIds[id] = true; else delete openPackIds[id];
    });
    drawGrid();
  }

  function drawGrid() {
    syncQuickGoals();
    syncDropdownCounts();
    var matches = catalog.filterPacks(filters);
    var total = catalog.PACKS.length;
    var directCount = matches.filter(function (p) { return p.directDownload; }).length;
    var countEl = $('packs-count');
    if (countEl) {
      var band = filters.gradeBand === 'All' ? '' : ' for grades ' + filters.gradeBand.replace('-', '\u2013');
      countEl.textContent = 'Showing ' + matches.length + ' of ' + total + ' starter ' + (total === 1 ? 'pack' : 'packs') + band + '.' +
        (band && directCount && directCount < matches.length ? ' ' + directCount + ' available in the ZIP.' : '');
    }
    var clearBtn = $('btn-clear-filters');
    var copyBtn = $('btn-copy-filter-link');
    var copyListBtn = mountCopyFilterListButton();
    var zipBtn = $('btn-download-zip');
    var sealBtn = $('btn-seal-zip');
    var active = hasActiveFilters();
    if (zipBtn) {
      zipBtn.disabled = directCount === 0;
      zipBtn.textContent = directCount
        ? ('Download ' + directCount + ' ' + (directCount === 1 ? 'pack' : 'packs') + ' (.zip)')
        : 'No direct packs to zip';
    }
    if (sealBtn) {
      sealBtn.disabled = directCount === 0;
      sealBtn.textContent = directCount
        ? ('Seal ' + directCount + ' ' + (directCount === 1 ? 'pack' : 'packs') + ' with QR')
        : 'Seal filtered packs with QR';
    }
    if (copyBtn) copyBtn.disabled = !active;
    if (copyListBtn) copyListBtn.disabled = matches.length === 0;
    var bulkNow = $('packs-bulk-now');
    if (bulkNow) {
      bulkNow.textContent = directCount
        ? ('Download ' + directCount + ' ' + (directCount === 1 ? 'pack' : 'packs') + ' as one .zip, seal with QR, copy a link or the list')
        : (matches.length ? 'Copy a link or the list' : 'Nothing in the list yet');
    }
    if (clearBtn) {
      var hadFocus = document.activeElement === clearBtn;
      clearBtn.disabled = !active;
      if (!active && hadFocus && $('f-subject')) {
        try { $('f-subject').focus(); } catch (_) {}
      }
    }

    var grid = $('packs-grid');
    var empty = $('packs-empty');
    grid.textContent = '';
    empty.hidden = matches.length > 0;
    if (empty && !$('btn-empty-reset')) {
      var emptyWrap = el('p', 'actions');
      var emptyBtn = el('button', 'btn btn-small', 'Reset all filters');
      emptyBtn.type = 'button';
      emptyBtn.id = 'btn-empty-reset';
      emptyBtn.setAttribute('data-packs-empty-reset', '1');
      emptyBtn.addEventListener('click', function () { clearAllFilters(true); });
      emptyWrap.appendChild(emptyBtn);
      empty.appendChild(emptyWrap);
    }

    var highlightedNode = null;
    var highlightedPack = null;
    var renderPackCard = function (pack) {
      var isHighlighted = !!highlightedPackId && pack.id === highlightedPackId;
      var card = el('article', 'pack-card' + (isHighlighted ? ' is-highlighted' : ''));
      card.setAttribute('data-pack-id', pack.id);
      card.setAttribute('data-cvd-cue', pack.directDownload ? 'readiness-direct' : 'readiness-maker');
      card.setAttribute('data-pack-category-cue', 'category-' + cueSlug(pack.subject));
      if (isHighlighted) {
        card.setAttribute('data-pack-highlighted', 'true');
        highlightedNode = card;
        highlightedPack = pack;
      }

      var meta = el('div', 'pack-meta');
      var tagEl = el('span', 'pack-tag', pack.subject);
      tagEl.setAttribute('data-cvd-cue', 'category-' + cueSlug(pack.subject));
      meta.appendChild(tagEl);
      meta.appendChild(el('span', '', 'Typical: Grades ' + pack.gradeBand));
      meta.appendChild(el('span', '', '\u00b7 ' + pack.makerName));
      if (pack.standards) meta.appendChild(el('span', 'pack-std', pack.standards));
      card.appendChild(meta);

      card.appendChild(el('h3', 'pack-title', pack.title));
      card.appendChild(el('p', 'pack-summary', pack.summary));

      // 2026-12-10: a pack starts as a short card: what it is, its main button, and "More options". The features, the
      // note and the other buttons are all still here, in the part that More options opens. Sixty-seven full cards
      // ran to about 58 screens on a phone.
      var isOpen = openPackIds[pack.id] === true;
      card.setAttribute('data-pack-open', isOpen ? 'true' : 'false');
      var actions = el('div', 'pack-actions');
      var more = el('div', 'pack-more-body');
      more.id = 'pack-more-' + pack.id;
      more.hidden = !isOpen;
      var moreActions = el('div', 'pack-actions');

      var featUl = el('ul', 'pack-features');
      featUl.setAttribute('aria-label', 'Included features');
      pack.features.forEach(function (ft) {
        featUl.appendChild(el('li', 'pack-feat', ft));
      });
      var glossObj = (pack.buildConfig && pack.buildConfig.bilingualGlossary) || (pack.draft && pack.draft.bilingualGlossary) || null;
      var glossCount = glossObj && typeof glossObj === 'object' ? Object.keys(glossObj).length : 0;
      if (glossCount > 0) {
        var gLi = el('li', 'pack-feat', glossCount + '-term glossary');
        gLi.setAttribute('data-pack-glossary-cue', String(glossCount));
        featUl.appendChild(gLi);
      }
      var langInfo = packLangBadgeInfo(pack);
      if (langInfo) {
        var lLi = el('li', 'pack-feat', langInfo.label);
        lLi.setAttribute('data-pack-langs-cue', langInfo.langs.join(','));
        if (langInfo.hasRtl) lLi.setAttribute('data-pack-rtl', '1');
        featUl.appendChild(lLi);
      }
      more.appendChild(featUl);

      if (!pack.directDownload && pack.handoffReason) {
        more.appendChild(el('p', 'pack-note', pack.handoffReason));
      }

      if (pack.directDownload) {
        var dlBtn = el('button', 'btn btn-primary btn-small', 'Download Student File (.html)');
        dlBtn.type = 'button';
        dlBtn.setAttribute('data-pack-download', pack.id);
        dlBtn.addEventListener('click', function () { downloadPack(pack); });
        actions.appendChild(dlBtn);

        var tryBtn = el('button', 'btn btn-small', 'Try it');
        tryBtn.type = 'button';
        tryBtn.setAttribute('data-pack-try', pack.id);
        tryBtn.addEventListener('click', function () { previewPack(pack); });
        actions.appendChild(tryBtn);

        if (pack.buildKind !== 'playlist' && window.AlloPacketHandoff && typeof window.AlloPacketHandoff.sendToPlaylist === 'function') {
          var plBtn = el('button', 'btn btn-small', 'Add to Unit Playlist');
          plBtn.type = 'button';
          plBtn.setAttribute('data-pack-playlist', pack.id);
          plBtn.addEventListener('click', function () { sendPackToPlaylist(pack); });
          moreActions.appendChild(plBtn);
        }
        if (window.AlloPacketHandoff && typeof window.AlloPacketHandoff.sendToDrive === 'function') {
          var driveBtn = el('button', 'btn btn-small', 'Send to Google Drive');
          driveBtn.type = 'button';
          driveBtn.setAttribute('data-pack-drive', pack.id);
          driveBtn.addEventListener('click', function () { sendPackToDrive(pack); });
          moreActions.appendChild(driveBtn);
        }
      }

      var wsBtn = el('button', 'btn btn-small', 'Printable worksheet (.html)');
      wsBtn.type = 'button';
      wsBtn.setAttribute('data-pack-worksheet', pack.id);
      wsBtn.addEventListener('click', function () { downloadPackWorksheet(pack); });
      moreActions.appendChild(wsBtn);

      var docxBtn = el('button', 'btn btn-small', 'Word worksheet (.docx)');
      docxBtn.type = 'button';
      docxBtn.setAttribute('data-pack-docx', pack.id);
      docxBtn.addEventListener('click', function () { downloadPackDocx(pack); });
      moreActions.appendChild(docxBtn);

      if (!isCheckStarterPack(pack) && window.AlloPacketHandoff && typeof window.AlloPacketHandoff.buildPackDiScriptHtml === 'function') {
        var diPreviewBtn = el('button', 'btn btn-small', 'Live Teacher DI script');
        diPreviewBtn.type = 'button';
        diPreviewBtn.setAttribute('data-pack-di-preview', pack.id);
        diPreviewBtn.addEventListener('click', function () { openPackDiScript(pack); });
        moreActions.appendChild(diPreviewBtn);

        var diScriptBtn = el('button', 'btn btn-small', 'Teacher script (.html)');
        diScriptBtn.type = 'button';
        diScriptBtn.setAttribute('data-pack-di-script', pack.id);
        diScriptBtn.addEventListener('click', function () { downloadPackDiScript(pack); });
        moreActions.appendChild(diScriptBtn);

        if (pack.buildKind === 'math_practice') {
          var pCfg = pack.buildConfig || {};
          var liveMathHref = pCfg.factSet
            ? ('packets-math-teach.html#family=' + encodeURIComponent(String(pCfg.factSet)))
            : (Array.isArray(pCfg.facts) && pCfg.facts.length
              ? ('packets-math-teach.html#rehearse=' + encodeURIComponent(pCfg.facts.slice(0, 12).join(',')))
              : 'packets-math-teach.html');
          var mathLiveBtn = el('a', 'btn btn-small', 'Teach live on screen');
          mathLiveBtn.href = liveMathHref;
          mathLiveBtn.target = '_blank';
          mathLiveBtn.rel = 'noopener';
          mathLiveBtn.setAttribute('data-pack-math-teach-live', pack.id);
          moreActions.appendChild(mathLiveBtn);
        } else if (pack.buildKind === 'manipulatives') {
          var mCfg = pack.buildConfig || {};
          var mAct = String(mCfg.activity || '');
          var mLiveHref = mAct === 'manip_fraction_bars' ? 'packets-fraction-teach.html'
            : (mAct === 'manip_area_model' ? 'packets-area-model-teach.html'
              : (mAct === 'manip_base_ten' ? 'packets-place-value-teach.html'
                : (mAct === 'manip_clock' ? 'packets-time-teach.html'
                  : (mAct === 'manip_balance_scale' ? 'packets-balance-teach.html'
                    : (mAct === 'manip_number_line' ? 'packets-number-line-teach.html' : 'packets-math-teach.html')))));
          var mLiveLabel = mAct === 'manip_fraction_bars' ? 'Teach fractions live on screen'
            : (mAct === 'manip_area_model' ? 'Teach area model live on screen'
              : (mAct === 'manip_base_ten' ? 'Teach place value live on screen'
                : (mAct === 'manip_clock' ? 'Teach time live on screen'
                  : (mAct === 'manip_balance_scale' ? 'Teach equations live on screen'
                    : (mAct === 'manip_number_line' ? 'Teach number line live on screen' : 'Teach math facts live')))));
          var mLiveBtn = el('a', 'btn btn-small', mLiveLabel);
          mLiveBtn.href = mLiveHref;
          mLiveBtn.target = '_blank';
          mLiveBtn.rel = 'noopener';
          mLiveBtn.setAttribute('data-pack-math-teach-live', pack.id);
          moreActions.appendChild(mLiveBtn);
        } else if (pack.buildKind === 'stem_lab' || pack.buildKind === 'life_skills') {
          var slCfg = pack.buildConfig || {};
          var slAct = String(slCfg.activity || '');
          var slHref = slAct === 'stem_geometry_grid' ? 'packets-math-teach.html#family=mul-6'
            : (slAct === 'life_kitchen' ? 'packets-fraction-teach.html'
              : ((slAct === 'life_calendar' || slAct === 'life_transit') ? 'packets-time-teach.html'
                : ((slAct === 'life_money' || /^stem_/i.test(slAct))
                  ? 'packets-word-problem-teach.html' : '')));
          if (slHref) {
            var slLabel = slAct === 'stem_geometry_grid' ? 'Teach multiplication facts live'
              : (slAct === 'life_kitchen' ? 'Teach fractions live on screen'
                : ((slAct === 'life_calendar' || slAct === 'life_transit') ? 'Teach time & schedules live' : 'Teach word-problem schemas live'));
            var slLiveBtn = el('a', 'btn btn-small', slLabel);
            slLiveBtn.href = slHref;
            slLiveBtn.target = '_blank';
            slLiveBtn.rel = 'noopener';
            slLiveBtn.setAttribute('data-pack-math-teach-live', pack.id);
            moreActions.appendChild(slLiveBtn);
          }
        } else {
          var litLive = packLitTeachAction(pack);
          if (litLive) {
            var litLiveBtn = el('a', 'btn btn-small', litLive.label);
            litLiveBtn.href = litLive.href;
            litLiveBtn.target = '_blank';
            litLiveBtn.rel = 'noopener';
            litLiveBtn.setAttribute('data-pack-lit-teach-live', pack.id);
            moreActions.appendChild(litLiveBtn);
          }
          var litStudio = packLitLiveStudioAction(pack);
          if (litStudio) {
            var litStudioBtn = el('a', 'btn btn-small', litStudio.label);
            litStudioBtn.href = litStudio.href;
            litStudioBtn.target = '_blank';
            litStudioBtn.rel = 'noopener';
            litStudioBtn.setAttribute('data-pack-lit-studio-live', pack.id);
            moreActions.appendChild(litStudioBtn);
          }
        }
        var packLbHref = packLessonBlockHref(pack);
        if (packLbHref) {
          var packLbBtn = el('a', 'btn btn-small', 'Run as live Lesson Block');
          packLbBtn.href = packLbHref;
          packLbBtn.target = '_blank';
          packLbBtn.rel = 'noopener';
          packLbBtn.setAttribute('data-pack-lesson-block', pack.id);
          moreActions.appendChild(packLbBtn);
        }
        var packOqHref = packOfflineQuizHref(pack);
        if (packOqHref) {
          var packOqBtn = el('a', 'btn btn-small', 'Offline / paper exit ticket');
          packOqBtn.href = packOqHref;
          packOqBtn.target = '_blank';
          packOqBtn.rel = 'noopener';
          packOqBtn.setAttribute('data-pack-offline-quiz', pack.id);
          moreActions.appendChild(packOqBtn);
        }
      }

      // A pack that opens in its maker has Customize as its main button; a pack that downloads has it under More options.
      var customizeHome = pack.directDownload ? moreActions : actions;
      if (pack.draft) {
        var custBtn = el('button', pack.directDownload ? 'btn btn-small' : 'btn btn-primary btn-small', 'Customize in ' + pack.makerName);
        custBtn.type = 'button';
        custBtn.setAttribute('data-pack-customize', pack.id);
        custBtn.addEventListener('click', function () { customizePack(pack); });
        customizeHome.appendChild(custBtn);
      } else {
        var link = el('a', 'btn btn-small', 'Customize in ' + pack.makerName);
        link.href = pack.makerHref;
        link.setAttribute('data-pack-customize', pack.id);
        if (pack.directDownload) {
          link.addEventListener('click', function (ev) { customizePack(pack, ev); });
        }
        customizeHome.appendChild(link);
      }

      var deeperUrl = (pack.goDeeper && pack.goDeeper.url) || pack.appHome || '';
      if (deeperUrl) {
        var deepLink = el('a', 'btn btn-small', (pack.goDeeper && pack.goDeeper.label) || 'Go deeper in AlloFlow');
        deepLink.href = deeperUrl;
        deepLink.target = '_blank';
        deepLink.rel = 'noopener noreferrer';
        deepLink.setAttribute('data-pack-go-deeper', pack.id);
        moreActions.appendChild(deepLink);
      }

      var copyLinkBtn = el('button', 'btn btn-text btn-small', 'Copy link');
      copyLinkBtn.type = 'button';
      copyLinkBtn.setAttribute('data-pack-copy-link', pack.id);
      copyLinkBtn.setAttribute('aria-label', 'Copy direct link for ' + pack.title);
      copyLinkBtn.addEventListener('click', function () { copyPackLink(pack); });
      moreActions.appendChild(copyLinkBtn);

      var toggle = el('button', 'btn btn-text btn-small pack-toggle', isOpen ? PACK_LESS_LABEL : PACK_MORE_LABEL);
      toggle.type = 'button';
      toggle.setAttribute('data-pack-toggle', pack.id);
      toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      toggle.setAttribute('aria-controls', more.id);
      toggle.setAttribute('aria-label', (isOpen ? PACK_LESS_LABEL : PACK_MORE_LABEL) + ' for ' + pack.title);
      toggle.addEventListener('click', function () {
        var open = card.getAttribute('data-pack-open') !== 'true';
        if (open) openPackIds[pack.id] = true; else delete openPackIds[pack.id];
        card.setAttribute('data-pack-open', open ? 'true' : 'false');
        more.hidden = !open;
        toggle.textContent = open ? PACK_LESS_LABEL : PACK_MORE_LABEL;
        toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        toggle.setAttribute('aria-label', (open ? PACK_LESS_LABEL : PACK_MORE_LABEL) + ' for ' + pack.title);
        syncDetailsButton();
      });
      actions.appendChild(toggle);

      more.appendChild(moreActions);
      card.appendChild(actions);
      card.appendChild(more);
      grid.appendChild(card);
    };

    matches.forEach(renderPackCard);
    syncDetailsButton();

    if (highlightedNode && highlightedPack) {
      showStatus('Linked starter pack: "' + highlightedPack.title + '". Download it right away or customize it in ' + highlightedPack.makerName + '.');
      safeScrollIntoView(highlightedNode, { block: 'center' });
    }
  }

  function wireUdlEvents() {
    var fontSel = $('f-packs-font');
    var pageSel = $('f-packs-page-size');
    var formSel = $('f-packs-form');
    var langSel = $('f-packs-lang');
    var refEl = $('f-packs-reflection');
    var dvEl = $('packs-device-voice');
    var resetBtn = $('btn-reset-udl-defaults');
    if (fontSel) {
      fontSel.addEventListener('change', function (e) {
        setUdlDefaults({ fontFamily: e.target.value });
      });
    }
    if (pageSel) {
      pageSel.addEventListener('change', function (e) {
        setUdlDefaults({ pageSize: e.target.value });
      });
    }
    if (formSel) {
      formSel.addEventListener('change', function (e) {
        setUdlDefaults({ form: e.target.value });
      });
    }
    if (langSel) {
      langSel.addEventListener('change', function (e) {
        setUdlDefaults({ bilingualLang: e.target.value });
      });
    }
    if (refEl) {
      refEl.addEventListener('change', function (e) {
        setUdlDefaults({ selfReflection: !!e.target.checked });
      });
    }
    if (dvEl) {
      dvEl.addEventListener('change', function (e) {
        setUdlDefaults({ deviceVoice: !!e.target.checked });
      });
    }
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        resetUdlDefaults();
        showStatus('Reset classroom UDL defaults to Default Arial, US Letter, Form A, English only.');
      });
    }
  }

  function wireEvents() {
    ensureSrStatus();
    var metaActions = document.querySelector('.filter-meta-actions');
    if (metaActions && !$('packs-cvd-toggle')) {
      var cvdBtn = el('button', 'btn btn-small', cvdOn ? 'Colorblind palette: On' : 'Colorblind palette');
      cvdBtn.type = 'button';
      cvdBtn.id = 'packs-cvd-toggle';
      cvdBtn.setAttribute('data-cvd-toggle', '1');
      cvdBtn.setAttribute('aria-pressed', cvdOn ? 'true' : 'false');
      cvdBtn.addEventListener('click', toggleCvdPalette);
      metaActions.appendChild(cvdBtn);
    }
    if (metaActions) wireRovingBar(metaActions, 'button');
    $('f-subject').addEventListener('change', function (e) { highlightedPackId = ''; filters.subject = e.target.value; drawFeaturePills(); drawGrid(); announce('Filtered by subject: ' + e.target.value + '.'); });
    $('f-grade').addEventListener('change', function (e) { highlightedPackId = ''; filters.gradeBand = e.target.value; drawFeaturePills(); drawGrid(); announce('Filtered by grade band: ' + e.target.value + '.'); });
    var searchEl = $('f-search');
    if (searchEl) {
      searchEl.setAttribute('aria-keyshortcuts', '/');
      if (searchEl.placeholder && searchEl.placeholder.indexOf('/') < 0) {
        searchEl.placeholder = searchEl.placeholder + ' (press /)';
      }
      searchEl.addEventListener('input', function (e) { highlightedPackId = ''; filters.query = e.target.value; drawFeaturePills(); drawGrid(); });
      searchEl.addEventListener('keydown', function (ev) {
        if (ev && !ev.isComposing && ev.keyCode !== 229 && ev.key === 'Escape' && searchEl.value) {
          ev.preventDefault();
          highlightedPackId = '';
          filters.query = '';
          searchEl.value = '';
          drawFeaturePills();
          drawGrid();
          return;
        }
        if (ev && !ev.isComposing && ev.keyCode !== 229 && (ev.key === 'ArrowDown' || (ev.key === 'Enter' && searchEl.value.trim()))) {
          var firstAction = document.querySelector('#packs-grid .pack-card:not([hidden]) button, #packs-grid .pack-card:not([hidden]) a[href]');
          if (firstAction && typeof firstAction.focus === 'function') {
            ev.preventDefault();
            firstAction.focus();
          }
        }
      });
      var filterParent = searchEl.closest ? searchEl.closest('.filters, .filter-bar, section, main') : null;
      if (filterParent && !document.getElementById('packs-quick-picks')) {
        var qp = el('div', 'packs-quick-picks');
        qp.id = 'packs-quick-picks';
        qp.setAttribute('role', 'group');
        qp.setAttribute('aria-label', 'Quick-pick starter pack bundles');
        [
          { id: 'k2', label: 'K\u20132 Phonics & Early Math', subject: 'All', gradeBand: 'K-2', query: '' },
          { id: 'g35', label: 'Grades 3\u20135 Fluency & Math', subject: 'All', gradeBand: '3-5', query: '' },
          { id: 'g612', label: 'Grades 6\u201312 Reading', subject: 'All', gradeBand: '6-12', query: '' },
          { id: 'sped', label: 'Special Ed, AAC & Focus', subject: 'All', gradeBand: 'All', query: 'AAC' },
          { id: 'reset', label: 'Reset all', subject: 'All', gradeBand: 'All', query: '' },
        ].forEach(function (preset) {
          var b = el('button', 'btn btn-small', preset.label);
          b.type = 'button';
          b.setAttribute('data-packs-quick-pick', preset.id);
          b.setAttribute('data-cvd-cue', 'quick-' + preset.id);
          b.addEventListener('click', function () {
            highlightedPackId = '';
            filters.subject = preset.subject;
            filters.gradeBand = preset.gradeBand;
            filters.features = [];
            filters.query = preset.query;
            if ($('f-subject')) {
              var hasSubj = Array.prototype.some.call($('f-subject').options, function (o) { return o.value === preset.subject; });
              $('f-subject').value = hasSubj ? preset.subject : 'All';
            }
            if ($('f-grade')) {
              var hasGr = Array.prototype.some.call($('f-grade').options, function (o) { return o.value === preset.gradeBand; });
              $('f-grade').value = hasGr ? preset.gradeBand : 'All';
              if (!hasGr) filters.gradeBand = 'All';
            }
            searchEl.value = preset.query;
            drawFeaturePills();
            drawGrid();
            announce('Applied quick filter: ' + preset.label + '.');
          });
          qp.appendChild(b);
        });
        filterParent.insertBefore(qp, filterParent.firstChild);
        wireRovingBar(qp, 'button');
      }
      document.addEventListener('keydown', function (ev) {
        if (!ev || ev.defaultPrevented || ev.repeat || ev.isComposing || ev.keyCode === 229 || ev.ctrlKey || ev.metaKey || ev.altKey) return;
        var t = ev.target;
        var tag = t && t.tagName ? String(t.tagName).toUpperCase() : '';
        var inField = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || !!(t && t.isContentEditable);
        if (t && t.closest && t.closest('[role="dialog"], dialog[open]')) return;
        var k = String(ev.key || '');
        if (k === '/' && !inField) {
          if (searchEl.disabled || searchEl.hidden || (searchEl.closest && searchEl.closest('[hidden]'))) return;
          ev.preventDefault();
          if (typeof searchEl.focus === 'function') searchEl.focus();
          if (typeof searchEl.select === 'function') searchEl.select();
          return;
        }
        if ((k === 'c' || k === 'C') && !inField) {
          ev.preventDefault();
          toggleCvdPalette();
          return;
        }
        if (k === 'Escape' && !inField) {
          var statusBox = $('pack-action-status');
          if (statusBox && !statusBox.hidden) {
            ev.preventDefault();
            statusBox.hidden = true;
            statusBox.textContent = '';
            announce('Dismissed status notice.');
            return;
          }
          var activeEl = document.activeElement;
          var focusedFold = activeEl && activeEl.closest ? activeEl.closest('#library details[open], #about-page[open]') : null;
          var openFolds = document.querySelectorAll('#library details[open], #about-page[open]');
          var openFold = focusedFold || (openFolds.length ? openFolds[openFolds.length - 1] : null);
          if (openFold) {
            ev.preventDefault();
            openFold.open = false;
            var sum = openFold.querySelector('summary');
            if (sum && typeof sum.focus === 'function') sum.focus();
            announce('Closed expanded panel.');
            return;
          }
          if (Object.keys(openPackIds).length) {
            ev.preventDefault();
            openPackIds = Object.create(null);
            drawGrid();
            announce('Collapsed pack details.');
          }
        }
      });
    }
    wireUdlEvents();
    var zipBtn = $('btn-download-zip');
    if (zipBtn) {
      if (zipBtn.parentNode && !$('f-zip-include-scripts')) {
        var incWrap = el('label', 'radio');
        incWrap.setAttribute('data-zip-scripts-opt', '1');
        var incBox = document.createElement('input');
        incBox.type = 'checkbox';
        incBox.id = 'f-zip-include-scripts';
        incWrap.appendChild(incBox);
        incWrap.appendChild(document.createTextNode(' '));
        incWrap.appendChild(el('span', '', 'Include Teacher DI scripts in ZIP'));
        if (zipBtn.nextSibling) zipBtn.parentNode.insertBefore(incWrap, zipBtn.nextSibling);
        else zipBtn.parentNode.appendChild(incWrap);
      }
      zipBtn.addEventListener('click', function () { downloadFilteredZip(); });
    }
    var sealBtn = $('btn-seal-zip');
    if (sealBtn) {
      sealBtn.addEventListener('click', function () { sealFilteredZip(); });
    }
    var copyBtn = $('btn-copy-filter-link');
    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        var url = buildFilterUrl();
        var onCopied = function () { showStatus('Copied filtered starter library link to clipboard.'); };
        var execFallback = function () {
          var prevFocus = typeof document !== 'undefined' && document.activeElement;
          var ta = null;
          var ok = false;
          try {
            if (typeof document !== 'undefined' && document.body && typeof document.execCommand === 'function') {
              ta = document.createElement('textarea');
              ta.value = url; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.top = '0'; ta.style.left = '-9999px'; ta.style.opacity = '0';
              document.body.appendChild(ta); ta.focus(); ta.select();
              ok = document.execCommand('copy');
            }
          } catch (_) {
          } finally {
            if (ta && ta.parentNode) ta.parentNode.removeChild(ta);
            try { if (prevFocus && prevFocus !== document.body && typeof prevFocus.focus === 'function') prevFocus.focus(); } catch (_) {}
          }
          if (ok) { onCopied(); return; }
          showStatus('Filtered link ready to copy: ' + url);
        };
        var _h = window.AlloPacketStudioHelpers;
        if (_h && typeof _h.copyTextSafe === 'function') {
          _h.copyTextSafe(url, document, window, { onOk: onCopied, onFail: function () { showStatus('Filtered link ready to copy: ' + url); } });
          return;
        }
        try {
          if (window.navigator && window.navigator.clipboard && typeof window.navigator.clipboard.writeText === 'function') {
            window.navigator.clipboard.writeText(url).then(onCopied, execFallback);
          } else {
            execFallback();
          }
        } catch (_) { execFallback(); }
      });
    }
    var back = $('btn-back-pathways');
    if (back) back.addEventListener('click', function () {
      var pathways = $('scope-pathways');
      if (pathways) pathways.open = true;
      revealPathwayTarget(lastPackPathway || document.querySelector('#scope-pathways > summary'));
    });
    $('btn-clear-filters').addEventListener('click', function () {
      clearAllFilters(false);
    });
    var detailsBtn = $('btn-toggle-details');
    if (detailsBtn) detailsBtn.addEventListener('click', toggleAllDetails);
    var deskKitBtn = $('btn-packs-literacy-desk-kit');
    if (deskKitBtn) {
      deskKitBtn.addEventListener('click', function () {
        deskKitBtn.disabled = true;
        showStatus('Building K–12 Printable Literacy Desk Kit (.zip)...');
        Promise.all([
          loadLocalScript('packets_heart_words_en.js', 'data-allo-heart-words', function () { return !!window.AlloPacketHeartWords; }),
          loadLocalScript('packets_cognate_bridge.js', 'data-allo-cognate-bridge', function () { return !!window.AlloPacketCognateBridge; }),
          loadLocalScript('packets_family_note.js', 'data-allo-family-note', function () { return !!window.AlloPacketFamilyNote; }),
          loadLocalScript('packets_sound_wall_card.js', 'data-allo-sound-wall-card', function () { return !!window.AlloPacketSoundWallCard; }),
          loadLocalScript('packets_literacy_desk_cards.js', 'data-allo-lit-desk-cards', function () { return !!window.AlloPacketLiteracyDeskCards; }),
        ]).then(function () {
          var dcApi = window.AlloPacketLiteracyDeskCards;
          var zipApi = window.AlloPacketZip;
          if (!dcApi || typeof dcApi.buildCompleteLiteracyDeskKitZip !== 'function' || !zipApi) {
            throw new Error('Literacy Desk Kit builder did not load.');
          }
          var udlFont = (udlDefaults && udlDefaults.font) || 'arial';
          var lang = (udlDefaults && udlDefaults.homeLang && udlDefaults.homeLang !== 'none') ? udlDefaults.homeLang : 'en';
          var kit = dcApi.buildCompleteLiteracyDeskKitZip({
            zipApi: zipApi,
            soundWallCard: window.AlloPacketSoundWallCard,
            heartWords: window.AlloPacketHeartWords,
            cognateBridge: window.AlloPacketCognateBridge,
            familyNote: window.AlloPacketFamilyNote,
            homeLang: lang,
            font: udlFont,
          });
          var blob = new Blob(kit.parts, { type: 'application/zip' });
          var url = URL.createObjectURL(blob);
          var a = document.createElement('a');
          a.href = url; a.download = kit.fileName;
          document.body.appendChild(a); a.click(); document.body.removeChild(a);
          setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, 1500);
          showStatus('Downloaded ' + kit.fileName + ' (' + kit.files.length + ' print-ready files: Sound-Wall, Heart-Word Flashcards, Elkonin Boxes, Syllable/Morpheme, Writing/Revision, 3-Up Fluency Bookmarks, Frayer Cards, DI Table Card, Family Quick-Guide & Teacher Guide).');
        }).catch(function (err) {
          showStatus('Could not build Literacy Desk Kit: ' + String((err && err.message) || err));
        }).finally(function () { deskKitBtn.disabled = false; });
      });
    }
    var famGuideBtn = $('btn-packs-family-guide');
    if (famGuideBtn) {
      famGuideBtn.addEventListener('click', function () {
        famGuideBtn.disabled = true;
        showStatus('Building Family Literacy Quick-Guide (.html)...');
        Promise.all([
          loadLocalScript('packets_family_note.js', 'data-allo-family-note', function () { return !!window.AlloPacketFamilyNote; }),
          loadLocalScript('packets_literacy_desk_cards.js', 'data-allo-lit-desk-cards', function () { return !!window.AlloPacketLiteracyDeskCards; }),
        ]).then(function () {
          var dcApi = window.AlloPacketLiteracyDeskCards;
          if (!dcApi || typeof dcApi.buildFamilyLiteracyHandbookHtml !== 'function') throw new Error('Family guide builder did not load.');
          var lang = (udlDefaults && udlDefaults.homeLang && udlDefaults.homeLang !== 'none') ? udlDefaults.homeLang : 'en';
          var udlFont = (udlDefaults && udlDefaults.font) || 'arial';
          var res = dcApi.buildFamilyLiteracyHandbookHtml({
            homeLang: lang,
            font: udlFont,
            familyNote: window.AlloPacketFamilyNote,
          });
          var blob = new Blob([res.html], { type: 'text/html;charset=utf-8' });
          var url = URL.createObjectURL(blob);
          var a = document.createElement('a');
          a.href = url; a.download = res.fileName;
          document.body.appendChild(a); a.click(); document.body.removeChild(a);
          setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, 1500);
          showStatus('Downloaded ' + res.fileName + ' (zero-script 7-routine Family Literacy Quick-Guide).');
        }).catch(function (err) {
          showStatus('Could not build Family Literacy Quick-Guide: ' + String((err && err.message) || err));
        }).finally(function () { famGuideBtn.disabled = false; });
      });
    }
    var readLogBtn = $('btn-packs-reading-log');
    if (readLogBtn) {
      readLogBtn.addEventListener('click', function () {
        readLogBtn.disabled = true;
        showStatus('Building 20-Day Independent & Family Reading Log (.html)...');
        loadLocalScript('packets_literacy_desk_cards.js', 'data-allo-lit-desk-cards', function () { return !!window.AlloPacketLiteracyDeskCards; }).then(function () {
          var dcApi = window.AlloPacketLiteracyDeskCards;
          if (!dcApi || typeof dcApi.buildReadingLogTrackerHtml !== 'function') throw new Error('Reading Log builder did not load.');
          var udlFont = (udlDefaults && udlDefaults.font) || 'arial';
          var res = dcApi.buildReadingLogTrackerHtml({ font: udlFont, days: 20 });
          var blob = new Blob([res.html], { type: 'text/html;charset=utf-8' });
          var url = URL.createObjectURL(blob);
          var a = document.createElement('a');
          a.href = url; a.download = res.fileName;
          document.body.appendChild(a); a.click(); document.body.removeChild(a);
          setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, 1500);
          showStatus('Downloaded ' + res.fileName + ' (zero-script printable 20-day K–12 Reading Log).');
        }).catch(function (err) {
          showStatus('Could not build Reading Log: ' + String((err && err.message) || err));
        }).finally(function () { readLogBtn.disabled = false; });
      });
    }
    window.addEventListener('hashchange', function () {
      if (applyHashFilters()) {
        drawHsReadingPathway();
        drawMathPathway();
        drawFeaturePills();
        drawGrid();
      }
    });
    window.addEventListener('pagehide', clearPreview);
  }

  var publicApi = {
    UDL_STORE_KEY: UDL_STORE_KEY,
    PRINT_FONTS: PRINT_FONTS,
    BILINGUAL_CODES: BILINGUAL_CODES,
    getUdlDefaults: getUdlDefaults,
    setUdlDefaults: setUdlDefaults,
    resetUdlDefaults: resetUdlDefaults,
    buildPackPacket: buildPackPacket,
    buildPackWorksheetHtml: buildPackWorksheetHtml,
    buildPackDocx: buildPackDocx,
    buildPackDiScriptSpec: buildPackDiScriptSpec,
    openPackDiScript: openPackDiScript,
    buildPackDiScriptHtml: buildPackDiScriptHtml,
    downloadPackDiScript: downloadPackDiScript,
    packLitTeachAction: packLitTeachAction,
    packLessonBlockHref: packLessonBlockHref,
    packOfflineQuizHref: packOfflineQuizHref,
    downloadHsTrackZip: downloadHsTrackZip,
    downloadMsTrackZip: downloadMsTrackZip,
    downloadElemTrackZip: downloadElemTrackZip,
    downloadMathTrackZip: downloadMathTrackZip,
    downloadMathWeeklyTrackZip: downloadMathWeeklyTrackZip,
    prefersReducedMotion: prefersReducedMotion,
  };
  window.AlloPacketPacks = publicApi;

  var started = false;
  function start() {
    if (started) return;
    started = true;
    var loadedUdl = loadUdlDefaults();
    udlDefaults.fontFamily = loadedUdl.fontFamily;
    udlDefaults.pageSize = loadedUdl.pageSize;
    udlDefaults.form = loadedUdl.form;
    udlDefaults.bilingualLang = loadedUdl.bilingualLang;
    udlDefaults.selfReflection = !!loadedUdl.selfReflection;
    udlDefaults.deviceVoice = !!loadedUdl.deviceVoice;
    syncUdlControls();

    catalog = window.AlloPacketStarterPacks || null;
    $('loading').hidden = true;
    if (!catalog || !Array.isArray(catalog.PACKS)) {
      $('load-problem').hidden = false;
      return;
    }
    $('library').hidden = false;
    populateSelect($('f-subject'), catalog.SUBJECTS, 'All subjects');
    populateSelect($('f-grade'), catalog.GRADE_BANDS, 'All grade bands');
    applyHashFilters();
    drawPathways();
    drawQuickGoals();
    drawFeaturePills();
    wireEvents();
    drawGrid();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
