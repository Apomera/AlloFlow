// Educator UI for packets-compile.html (Compile Main-App Activity JSON to Offline Packet).
// Browser-local, deterministic, zero DOM markup from strings, zero network requests.
(function () {
  'use strict';

  var STORE_KEY = 'alloflow-packets-compile:v1';
  var loader = window.AlloWordSoundsTakeHome;
  var compiler = window.AlloPacketCompiler;
  var choiceBuilder = window.AlloPacketChoice;
  var choiceAdapters = window.AlloPacketSortWriteAdapters;
  var verify = window.AlloPacketVerify;
  var bilingual = window.AlloPacketStationBilingual;
  var qrCrypto = window.AlloPacketQrCrypto;
  var handoff = window.AlloPacketHandoff;
  var zipLib = window.AlloPacketZip;

  function studioHelpers() {
    return (typeof window !== 'undefined' && window.AlloPacketStudioHelpers) ? window.AlloPacketStudioHelpers : null;
  }
  function parseJsonSafe(raw, fallback) {
    var sh = studioHelpers();
    if (sh && typeof sh.safeJsonParse === 'function') return sh.safeJsonParse(raw, { fallback: fallback });
    if (typeof raw !== 'string' || !raw) return fallback;
    try {
      return JSON.parse(raw, function (k, v) {
        return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v;
      });
    } catch (_) {
      return fallback;
    }
  }
  function fileWithinLimit(file, maxBytes) {
    var sh = studioHelpers();
    if (sh && typeof sh.isFileWithinLimit === 'function') return sh.isFileWithinLimit(file, maxBytes);
    return !!(file && typeof file.size === 'number' && Number.isFinite(file.size) && file.size >= 0 && file.size <= maxBytes);
  }

  var KIND_LABELS = {
    quiz: 'Quiz (Multiple-Choice & Short Answer)',
    math_set: 'Math Problem Set (Formatted Math & Worked Steps)',
    cloze: 'Cloze (Fill in the Blanks)',
    concept_sort: 'Concept Sort',
    timeline: 'Timeline Sequence',
    writing: 'Sentence Frames / DBQ Writing',
    adventure: 'Branching Adventure / Escape Room',
    anchor_chart: 'Anchor Chart Study Guide',
  };

  var $ = function (id) { return document.getElementById(id); };
  var el = function (tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = String(text);
    return node;
  };

  var state = null;
  var currentStep = 1;
  var lastInspected = null;
  var builtResult = null;
  var builtAllowReadAloud = false;
  var previewUrl = '';
  var previewSession = null;
  var batchNames = [];

  var SHARED_UDL_KEY = 'alloflow-packets-packs-udl/1';
  var WS_CSP = "default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; form-action 'none'; base-uri 'none'; object-src 'none'";
  var WS_PRINT_FONTS = {
    arial: { id: 'arial', label: 'Arial (Default)', css: 'Arial, Helvetica, sans-serif', docx: 'Arial' },
    lexend: { id: 'lexend', label: 'Lexend', css: 'Lexend, "Atkinson Hyperlegible", Verdana, sans-serif', docx: 'Lexend' },
    atkinson: { id: 'atkinson', label: 'Atkinson Hyperlegible', css: '"Atkinson Hyperlegible", Verdana, sans-serif', docx: 'Atkinson Hyperlegible' },
    opendyslexic: { id: 'opendyslexic', label: 'OpenDyslexic', css: 'OpenDyslexic, "Comic Sans MS", Arial, sans-serif', docx: 'OpenDyslexic' },
    andika: { id: 'andika', label: 'Andika (SIL)', css: 'Andika, Verdana, sans-serif', docx: 'Andika' }
  };
  var WS_BILINGUAL_CODES = ['es', 'fr', 'zh', 'ar', 'vi', 'pt', 'so', 'ht', 'sw', 'fa', 'ln', 'rw', 'rn', 'ps', 'uk', 'ru', 'hi', 'bn', 'ur', 'ne', 'ko', 'tl'];
  var WS_BILINGUAL_FALLBACK = {
    es: { code: 'es', name: 'Spanish', nativeName: 'Espa\u00f1ol', dir: 'ltr', directionsHeading: 'Instrucciones (Espa\u00f1ol)', directionsText: 'Lee con atenci\u00f3n y completa cada actividad. Puedes tomar tu tiempo y revisar tu trabajo.' },
    fr: { code: 'fr', name: 'French', nativeName: 'Fran\u00e7ais', dir: 'ltr', directionsHeading: 'Consignes (Fran\u00e7ais)', directionsText: 'Lis attentivement et compl\u00e8te chaque activit\u00e9. Tu peux prendre ton temps et v\u00e9rifier ton travail.' },
    zh: { code: 'zh', name: 'Simplified Chinese', nativeName: '\u7b80\u4f53\u4e2d\u6587', dir: 'ltr', directionsHeading: '\u7ec3\u4e60\u8bf4\u660e\uff08\u7b80\u4f53\u4e2d\u6587\uff09', directionsText: '\u8bf7\u4ed4\u7ec6\u9605\u8bfb\u5e76\u5b8c\u6210\u6bcf\u4e00\u9879\u4efb\u52a1\u3002\u4f60\u53ef\u4ee5\u6162\u6162\u6765\uff0c\u4e5f\u53ef\u4ee5\u68c0\u67e5\u7b54\u6848\u3002' },
    ar: { code: 'ar', name: 'Arabic', nativeName: '\u0627\u0644\u0639\u0631\u0628\u064a\u0629', dir: 'rtl', directionsHeading: '\u0627\u0644\u062a\u0639\u0644\u064a\u0645\u0627\u062a (\u0627\u0644\u0639\u0631\u0628\u064a\u0629)', directionsText: '\u0627\u0642\u0631\u0623 \u0628\u0639\u0646\u0627\u064a\u0629 \u0648\u0623\u0643\u0645\u0644 \u0643\u0644 \u0646\u0634\u0627\u0637. \u064a\u0645\u0643\u0646\u0643 \u0623\u062e\u0630 \u0648\u0642\u062a\u0643 \u0648\u0645\u0631\u0627\u062c\u0639\u0629 \u0639\u0645\u0644\u0643.' },
    vi: { code: 'vi', name: 'Vietnamese', nativeName: 'Ti\u1ebfng Vi\u1ec7t', dir: 'ltr', directionsHeading: 'H\u01b0\u1edbng d\u1eabn (Ti\u1ebfng Vi\u1ec7t)', directionsText: 'H\u00e3y \u0111\u1ecdc k\u1ef9 v\u00e0 ho\u00e0n th\u00e0nh t\u1eebng ho\u1ea1t \u0111\u1ed9ng. Em c\u00f3 th\u1ec3 l\u00e0m t\u1eeb t\u1eeb v\u00e0 ki\u1ec3m tra l\u1ea1i b\u00e0i.' },
    pt: { code: 'pt', name: 'Portuguese', nativeName: 'Portugu\u00eas', dir: 'ltr', directionsHeading: 'Instru\u00e7\u00f5es (Portugu\u00eas)', directionsText: 'Leia com aten\u00e7\u00e3o e complete cada atividade. Voc\u00ea pode levar o tempo que precisar e revisar seu trabalho.' },
    so: { code: 'so', name: 'Somali', nativeName: 'Soomaali', dir: 'ltr', directionsHeading: 'Tilmaamaha (Soomaali)', directionsText: 'Si taxaddar leh u akhri oo dhammee hawl kasta. Waqti qaado oo dib u eeg shaqadaada.' },
    ht: { code: 'ht', name: 'Haitian Creole', nativeName: 'Krey\u00f2l Ayisyen', dir: 'ltr', directionsHeading: 'Enstriksyon (Krey\u00f2l Ayisyen)', directionsText: 'Li ak atansyon epi konplete chak aktivite. Ou ka pran tan ou epi verifye travay ou.' },
    sw: { code: 'sw', name: 'Swahili', nativeName: 'Kiswahili', dir: 'ltr', directionsHeading: 'Maelekezo (Kiswahili)', directionsText: 'Soma kwa makini na ukamilishe kila zoezi. Unaweza kuchukua muda wako na kukagua kazi yako.' },
    fa: { code: 'fa', name: 'Farsi / Dari', nativeName: '\u0641\u0627\u0631\u0633\u06cc / \u062f\u0631\u06cc', dir: 'rtl', directionsHeading: '\u0631\u0627\u0647\u0646\u0645\u0627 (\u0641\u0627\u0631\u0633\u06cc / \u062f\u0631\u06cc)', directionsText: '\u0628\u0627 \u062f\u0642\u062a \u0628\u062e\u0648\u0627\u0646\u06cc\u062f \u0648 \u0647\u0631 \u0641\u0639\u0627\u0644\u06cc\u062a \u0631\u0627 \u06a9\u0627\u0645\u0644 \u06a9\u0646\u06cc\u062f. \u0645\u06cc\u200c\u062a\u0648\u0627\u0646\u06cc\u062f \u0628\u0627 \u0622\u0631\u0627\u0645\u0634 \u06a9\u0627\u0631 \u06a9\u0646\u06cc\u062f \u0648 \u06a9\u0627\u0631 \u062e\u0648\u062f \u0631\u0627 \u0628\u0631\u0631\u0633\u06cc \u06a9\u0646\u06cc\u062f.' },
    ln: { code: 'ln', name: 'Lingala', nativeName: 'Ling\u00e1la', dir: 'ltr', directionsHeading: 'Malako (Ling\u00e1la)', directionsText: 'T\u00e1ng\u00e1 mal\u00e1mu mpe silis\u00e1 mosala mokomoko. Okoki kozwa nt\u00e1ngo na yo mpe kotala mosala na yo lisusu.' },
    rw: { code: 'rw', name: 'Kinyarwanda', nativeName: 'Ikinyarwanda', dir: 'ltr', directionsHeading: 'Amabwiriza (Ikinyarwanda)', directionsText: 'Soma witonze, maze urangize buri gikorwa. Ushobora gufata umwanya wawe no gusubiramo umukoro wawe.' },
    rn: { code: 'rn', name: 'Kirundi', nativeName: 'Ikirundi', dir: 'ltr', directionsHeading: 'Amabwirizwa (Ikirundi)', directionsText: 'Soma witonze, maze uheze igikorwa cose. Urashobora gufata umwanya wawe no gusubiramwo igikorwa cawe.' },
    ps: { code: 'ps', name: 'Pashto', nativeName: '\u067e\u069a\u062a\u0648', dir: 'rtl', directionsHeading: '\u0644\u0627\u0631\u069a\u0648\u0648\u0646\u06d0 (\u067e\u069a\u062a\u0648)', directionsText: '\u067e\u0647 \u067e\u0627\u0645 \u0633\u0631\u0647 \u0648\u0644\u0648\u0644\u0626 \u0627\u0648 \u0647\u0631 \u0641\u0639\u0627\u0644\u06cc\u062a \u0628\u0634\u067e\u0693 \u06a9\u0693\u0626. \u062a\u0627\u0633\u0648 \u06a9\u0648\u0644\u06cc \u0634\u0626 \u062e\u067e\u0644 \u0648\u062e\u062a \u0648\u0627\u062e\u0644\u0626 \u0627\u0648 \u062e\u067e\u0644 \u06a9\u0627\u0631 \u0628\u06cc\u0627 \u0648\u06ab\u0648\u0631\u0626.' },
    uk: { code: 'uk', name: "Ukrainian", nativeName: "Українська", dir: 'ltr', directionsHeading: "Вказівки (Українська)", directionsText: "Уважно читай і виконуй кожне завдання. Можеш не поспішати й перевіряти свою роботу." },
    ru: { code: 'ru', name: "Russian", nativeName: "Русский", dir: 'ltr', directionsHeading: "Инструкции (Русский)", directionsText: "Внимательно читай и выполняй каждое задание. Можно не спешить и проверять свою работу." },
    hi: { code: 'hi', name: "Hindi", nativeName: "हिन्दी", dir: 'ltr', directionsHeading: "निर्देश (हिन्दी)", directionsText: "ध्यान से पढ़ो और हर गतिविधि पूरी करो। तुम अपना समय ले सकते हो और अपना काम जाँच सकते हो।" },
    bn: { code: 'bn', name: "Bengali", nativeName: "বাংলা", dir: 'ltr', directionsHeading: "নির্দেশনা (বাংলা)", directionsText: "মন দিয়ে পড়ো এবং প্রতিটি কাজ সম্পূর্ণ করো। তুমি সময় নিয়ে নিজের কাজ যাচাই করতে পারো।" },
    ur: { code: 'ur', name: "Urdu", nativeName: "اردو", dir: 'rtl', directionsHeading: "ہدایات (اردو)", directionsText: "غور سے پڑھو اور ہر سرگرمی مکمل کرو۔ تم اپنا وقت لے سکتے ہو اور اپنا کام جانچ سکتے ہو۔" },
    ne: { code: 'ne', name: "Nepali", nativeName: "नेपाली", dir: 'ltr', directionsHeading: "निर्देशन (नेपाली)", directionsText: "ध्यान दिएर पढ अनि हरेक क्रियाकलाप पूरा गर। तिमी आफ्नै समय लिएर आफ्नो काम जाँच्न सक्छौ।" },
    ko: { code: 'ko', name: "Korean", nativeName: "한국어", dir: 'ltr', directionsHeading: "안내 (한국어)", directionsText: "주의 깊게 읽고 각 활동을 완성해 보세요. 천천히 풀고 답을 확인해도 됩니다." },
    tl: { code: 'tl', name: "Tagalog", nativeName: "Tagalog", dir: 'ltr', directionsHeading: "Mga tagubilin (Tagalog)", directionsText: "Magbasa nang mabuti at tapusin ang bawat gawain. Maaari kang maglaan ng oras at suriin ang iyong gawa." }
  };

  function wsEsc(val) {
    var sh = studioHelpers();
    if (sh && typeof sh.escHtml === 'function') return sh.escHtml(val);
    return String(val == null ? '' : val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
  function wsNormalizeFontFamily(value) {
    var s = String(value == null ? '' : value).trim().toLowerCase().replace(/[\s_-]+/g, '');
    if (s === 'lexend') return 'lexend';
    if (s === 'atkinson' || s === 'atkinsonhyperlegible') return 'atkinson';
    if (s === 'opendyslexic') return 'opendyslexic';
    if (s === 'andika' || s === 'andikasil') return 'andika';
    return 'arial';
  }
  function wsFontEntry(value) {
    return WS_PRINT_FONTS[wsNormalizeFontFamily(value)] || WS_PRINT_FONTS.arial;
  }
  function wsNormalizePageSize(value) {
    return String(value == null ? '' : value).trim().toLowerCase() === 'a4' ? 'a4' : 'letter';
  }
  function wsNormalizeBilingualLang(value) {
    var s = String(value == null ? '' : value).trim().toLowerCase().slice(0, 8);
    if (s.indexOf('-') > 0) s = s.split('-')[0];
    return WS_BILINGUAL_CODES.indexOf(s) >= 0 ? s : '';
  }
  function wsBilingualPack(langCode, isCheckArg) {
    var code = wsNormalizeBilingualLang(langCode);
    if (!code) return null;
    var fb = WS_BILINGUAL_FALLBACK[code];
    var mod = bilingual || (window && (window.AlloPacketStationBilingual || window.AlloStationBilingual));
    var src = mod && ((typeof mod.getLanguagePack === 'function' && mod.getLanguagePack(code)) || (mod.LANGUAGES && mod.LANGUAGES[code])) || null;
    var str = src && src.strings ? src.strings : null;
    var isCheck = typeof isCheckArg === 'boolean' ? isCheckArg : !!(state && (state.mode === 'probe' || state.mode === 'check'));
    var checkIntro = (str && str.intro_check) || (mod && mod.CHECK_INTROS && mod.CHECK_INTROS[code]) || '';
    return {
      code: code,
      name: (src && src.name) || (fb && fb.name) || code,
      nativeName: (src && src.nativeName) || (fb && fb.nativeName) || code,
      dir: (src && src.dir === 'rtl') || (fb && fb.dir === 'rtl') ? 'rtl' : 'ltr',
      directionsHeading: (str && str.directions_heading) || (fb && fb.directionsHeading) || 'Directions',
      directionsText: isCheck
        ? (checkIntro || (fb && fb.directionsText) || '')
        : ((str && str.intro) || (fb && fb.directionsText) || '')
    };
  }
  function readSharedUdlDefaults() {
    var empty = { fontFamily: '', pageSize: '', bilingualLang: '' };
    try {
      var sh = studioHelpers();
      var winRef = typeof window !== 'undefined' ? window : null;
      var raw = '';
      if (sh && typeof sh.readStorageItem === 'function' && winRef) {
        raw = sh.readStorageItem(winRef, SHARED_UDL_KEY, '') || '';
      } else {
        var ls = winRef ? winRef.localStorage : (typeof localStorage !== 'undefined' ? localStorage : null);
        if (!ls || typeof ls.getItem !== 'function') return empty;
        raw = ls.getItem(SHARED_UDL_KEY);
      }
      if (!raw) return empty;
      var parsed = parseJsonSafe(raw, null);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return empty;
      var f = typeof parsed.fontFamily === 'string' ? parsed.fontFamily.trim().toLowerCase() : '';
      var p = typeof parsed.pageSize === 'string' ? parsed.pageSize.trim().toLowerCase() : '';
      var bi = typeof parsed.bilingualLang === 'string' ? parsed.bilingualLang.trim().toLowerCase() : '';
      return {
        fontFamily: (f === 'arial' || f === 'lexend' || f === 'atkinson' || f === 'opendyslexic' || f === 'andika') ? f : '',
        pageSize: (p === 'letter' || p === 'a4') ? p : '',
        bilingualLang: wsNormalizeBilingualLang(bi),
      };
    } catch (_) {
      return empty;
    }
  }
  function applySharedUdlDefaults(base) {
    var udl = readSharedUdlDefaults();
    if (udl.fontFamily) base.wsFont = wsNormalizeFontFamily(udl.fontFamily);
    if (udl.pageSize) base.wsPageSize = wsNormalizePageSize(udl.pageSize);
    if (udl.bilingualLang) base.homeLanguages = [udl.bilingualLang];
    return base;
  }

  function stopPreview() {
    if (previewSession && typeof previewSession.stop === 'function') {
      try { previewSession.stop(); } catch (_) {}
    }
    previewSession = null;
    if (previewUrl) {
      try { URL.revokeObjectURL(previewUrl); } catch (_) {}
      previewUrl = '';
    }
  }

  function ensureSrStatus() {
    var node = $('compile-sr-status');
    if (!node && typeof document !== 'undefined' && document.body) {
      node = document.createElement('div');
      node.id = 'compile-sr-status';
      node.className = 'sr-only';
      node.setAttribute('role', 'status');
      node.setAttribute('aria-live', 'polite');
      node.setAttribute('aria-atomic', 'true');
      document.body.appendChild(node);
    }
    return node;
  }

  function announce(msg) {
    var text = msg == null ? '' : String(msg);
    var sr = ensureSrStatus();
    if (sr) sr.textContent = text;
    var live = $('live-status');
    if (live) live.textContent = text;
  }

  function prefersReducedMotion() {
    try {
      return !!(typeof window !== 'undefined' && typeof window.matchMedia === 'function'
        && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (_) {
      return false;
    }
  }

  function scrollIntoViewRespectingMotion(node, opts) {
    if (!node || typeof node.scrollIntoView !== 'function') return;
    var behavior = prefersReducedMotion() ? 'auto' : ((opts && opts.behavior) || 'smooth');
    var block = (opts && opts.block) || 'nearest';
    try {
      node.scrollIntoView({ behavior: behavior, block: block });
    } catch (_) {
      try { node.scrollIntoView(); } catch (__) {}
    }
  }

  function isEditableTarget(target) {
    if (!target) return false;
    var tag = target.tagName;
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || !!target.isContentEditable;
  }

  var COMPILE_KIND_CUES = {
    quiz: '\u2713',
    cloze: '\u25A2',
    concept_sort: '\u25A3',
    timeline: '\u2195',
    writing: '\u270E',
    adventure: '\u2726',
    anchor_chart: '\u25C6',
  };

  function applyCvdPalette(on) {
    var active = !!on;
    if (typeof document !== 'undefined' && document.documentElement) {
      if (active) document.documentElement.setAttribute('data-cvd-palette', 'okabe-ito');
      else document.documentElement.removeAttribute('data-cvd-palette');
    }
    var btn = $('compile-cvd-toggle');
    if (btn) {
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      btn.textContent = active ? 'Colorblind palette: On' : 'Colorblind palette';
    }
  }

  function toggleCvdPalette() {
    if (!state) return;
    state.cvdPalette = !state.cvdPalette;
    applyCvdPalette(state.cvdPalette);
    remember();
    if (builtResult && lastInspected) drawPaperSheet(builtResult, lastInspected);
    announce(state.cvdPalette ? 'Okabe-Ito colorblind palette turned on.' : 'Okabe-Ito colorblind palette turned off.');
  }

  function mountCvdPaletteToggle() {
    if ($('compile-cvd-toggle') || typeof document === 'undefined') return $('compile-cvd-toggle');
    var host = ($('reopen') && $('reopen').querySelector('.reopen-row')) || $('step-1');
    if (!host) return null;
    var btn = el('button', 'btn btn-small', state && state.cvdPalette ? 'Colorblind palette: On' : 'Colorblind palette');
    btn.type = 'button';
    btn.id = 'compile-cvd-toggle';
    btn.setAttribute('data-cvd-toggle', '1');
    btn.setAttribute('aria-pressed', state && state.cvdPalette ? 'true' : 'false');
    btn.addEventListener('click', toggleCvdPalette);
    host.appendChild(btn);
    applyCvdPalette(!!(state && state.cvdPalette));
    return btn;
  }

  function formatGlossaryText(map) {
    if (!map || typeof map !== 'object') return '';
    return Object.keys(map).map(function (term) {
      var row = map[term] || {};
      var pairs = Object.keys(row).map(function (code) { return code + ':' + row[code]; });
      return pairs.length ? (term + ' | ' + pairs.join(' | ')) : '';
    }).filter(Boolean).join('\n');
  }

  function parseGlossaryText(text) {
    var out = Object.create(null);
    var isProto = function (k) { return k === '__proto__' || k === 'constructor' || k === 'prototype'; };
    String(text || '').split(/\r?\n/).map(function (l) { return l.trim(); }).filter(Boolean).forEach(function (line) {
      var parts = line.split('|').map(function (s) { return s.trim(); });
      var term = String(parts[0] || '').trim();
      if (!term || isProto(term)) return;
      var entry = Object.create(null);
      parts.slice(1).forEach(function (seg) {
        var c = seg.indexOf(':');
        if (c > 0) {
          var code = seg.slice(0, c).trim().toLowerCase().split(/[-_]/)[0];
          var val = seg.slice(c + 1).trim();
          if (code && !isProto(code) && /^[a-z]{2,8}$/.test(code) && val) entry[code] = val;
        }
      });
      if (Object.keys(entry).length) out[term] = entry;
    });
    return out;
  }

  function defaultState() {
    var first = compiler.sampleById('sample_quiz');
    return {
      sampleId: first.id,
      jsonText: JSON.stringify(first.artifact, null, 2),
      kindOverride: 'auto',
      bundleResourceIndex: 0,
      bundleDomainId: 'all',
      bundleMaxItems: 20,
      title: first.artifact.title,
      mode: 'practice',
      form: 'Form A',
      timeMin: '',
      allowReadAloudInCheck: false,
      homeLanguages: [],
      glossaryText: '',
      stationMode: false,
      qrPublicKey: '',
      wsFont: 'arial',
      wsPageSize: 'letter',
      wsReflection: false,
      cvdPalette: false,
    };
  }

  var drafts = null;
  function remember() {
    if (drafts) return drafts.saveLocal();
    try {
      var copy = Object.assign({}, state);
      if (copy.jsonText && copy.jsonText.length > 200000) copy.jsonText = '';
      var serialized = JSON.stringify(copy);
      var sh = studioHelpers();
      if (sh && typeof sh.writeStorageItem === 'function' && typeof window !== 'undefined') {
        sh.writeStorageItem(window, STORE_KEY, serialized);
      } else {
        localStorage.setItem(STORE_KEY, serialized);
      }
    } catch (_) {}
  }

  function recall() {
    var base = defaultState();
    try {
      var sh = studioHelpers();
      var raw = (sh && typeof sh.readStorageItem === 'function' && typeof window !== 'undefined')
        ? sh.readStorageItem(window, STORE_KEY, '')
        : localStorage.getItem(STORE_KEY);
      if (!raw) return applySharedUdlDefaults(base);
      var parsed = parseJsonSafe(raw, null);
      if (!parsed || typeof parsed !== 'object') return base;
      return Object.assign(base, parsed, {
        allowReadAloudInCheck: !!parsed.allowReadAloudInCheck,
        wsFont: wsNormalizeFontFamily(parsed.wsFont),
        wsPageSize: wsNormalizePageSize(parsed.wsPageSize),
        wsReflection: !!parsed.wsReflection,
        cvdPalette: !!parsed.cvdPalette,
        homeLanguages: Array.isArray(parsed.homeLanguages) ? parsed.homeLanguages : [],
      });
    } catch (_) {
      return base;
    }
  }

  function drawSamples() {
    var host = $('sample-list');
    if (!host) return;
    host.textContent = '';
    compiler.samples().forEach(function (s) {
      var btn = el('button', 'template-card');
      btn.type = 'button';
      btn.setAttribute('data-sample-id', s.id);
      btn.setAttribute('data-compile-kind-cue', s.kind || 'activity');
      btn.setAttribute('data-cvd-cue', s.kind || 'activity');
      btn.setAttribute('aria-pressed', state.sampleId === s.id ? 'true' : 'false');
      var meta = el('span', 'template-meta');
      var kSym = COMPILE_KIND_CUES[s.kind] || '\u25CF';
      var tagEl = el('span', 'template-tag');
      var cueEl = el('span', 'compile-cue', kSym + ' ');
      cueEl.setAttribute('aria-hidden', 'true');
      tagEl.appendChild(cueEl);
      tagEl.appendChild(document.createTextNode(KIND_LABELS[s.kind] || s.kind));
      meta.appendChild(tagEl);
      btn.appendChild(meta);
      btn.appendChild(el('span', 'template-name', s.name));
      btn.appendChild(el('span', 'template-summary', s.summary));
      btn.addEventListener('click', function () {
        state.sampleId = s.id;
        state.kindOverride = 'auto';
        state.bundleResourceIndex = 0;
        state.bundleDomainId = 'all';
        state.bundleMaxItems = 20;
        state.jsonText = JSON.stringify(s.artifact, null, 2);
        if ($('f-json')) $('f-json').value = state.jsonText;
        var insp = inspectLive();
        state.title = (insp && insp.ok && insp.title) ? insp.title : (s.artifact.title || s.name);
        remember();
        drawSamples();
        announce('Loaded sample activity: ' + s.name);
      });
      host.appendChild(btn);
    });
  }

  function renderBundlePicker(insp) {
    var panel = $('bundle-picker');
    var heading = $('bundle-heading');
    var packRow = $('bundle-allopack-row');
    var tpRow = $('bundle-testprep-row');
    var resSel = $('f-bundle-resource');
    var domSel = $('f-bundle-domain');
    var limSel = $('f-bundle-limit');
    if (!panel) return;
    var b = insp && insp.bundle ? insp.bundle : null;
    if (!b) {
      panel.hidden = true;
      if (packRow) packRow.hidden = true;
      if (tpRow) tpRow.hidden = true;
      return;
    }
    panel.hidden = false;
    if (b.bundleKind === 'allopack') {
      if (heading) heading.textContent = 'AlloPack bundle: "' + b.packTitle + '" (' + b.resources.length + ' compilable resources).';
      if (packRow) packRow.hidden = false;
      if (tpRow) tpRow.hidden = true;
      if (resSel) {
        resSel.textContent = '';
        (b.resources || []).forEach(function (r) {
          var opt = el('option', '', (r.index + 1) + '. ' + (KIND_LABELS[r.kind] || r.kind) + ' — ' + r.title + ' (' + r.unitCount + ')');
          opt.value = String(r.index);
          if (r.index === b.selectedIndex) opt.selected = true;
          resSel.appendChild(opt);
        });
        resSel.value = String(b.selectedIndex || 0);
      }
    } else if (b.bundleKind === 'test_prep') {
      if (heading) heading.textContent = 'Test Prep question bank: "' + b.packTitle + '" (' + b.totalItems + ' total questions across ' + (b.domains || []).length + ' domains).';
      if (packRow) packRow.hidden = true;
      if (tpRow) tpRow.hidden = false;
      if (domSel) {
        domSel.textContent = '';
        var allOpt = el('option', '', 'All domains (' + b.totalItems + ' questions)');
        allOpt.value = 'all';
        domSel.appendChild(allOpt);
        (b.domains || []).forEach(function (d) {
          var opt = el('option', '', d.label + ' (' + d.count + ')');
          opt.value = d.id;
          domSel.appendChild(opt);
        });
        domSel.value = b.selectedDomain || 'all';
      }
      if (limSel) limSel.value = String(b.maxItems || 20);
    }
  }

  function inspectLive() {
    var forced = state.kindOverride && state.kindOverride !== 'auto' ? state.kindOverride : '';
    lastInspected = compiler.inspectArtifact(state.jsonText, forced, {
      resourceIndex: Number(state.bundleResourceIndex) || 0,
      domainId: state.bundleDomainId || 'all',
      maxItems: Number(state.bundleMaxItems) || 20,
    });
    renderBundlePicker(lastInspected);
    var det = $('step-1-detect');
    if (det) {
      if (lastInspected.ok) {
        det.setAttribute('data-cvd-cue', 'ready');
        det.textContent = 'Detected: ' + (KIND_LABELS[lastInspected.kind] || lastInspected.kind)
          + ' — "' + lastInspected.title + '" (' + lastInspected.unitCount + ' items/parts).';
      } else {
        det.setAttribute('data-cvd-cue', 'error');
        det.textContent = lastInspected.error || 'Waiting for valid activity JSON.';
      }
    }
    return lastInspected;
  }

  function renderStripReport(insp) {
    var head = $('strip-headline');
    var badges = $('strip-counts');
    var notes = $('strip-notes');
    if (!head || !badges || !notes) return;
    badges.textContent = '';
    notes.textContent = '';
    if (!insp || !insp.ok) {
      head.setAttribute('data-cvd-cue', 'error');
      head.textContent = (insp && insp.error) || 'No valid activity loaded yet.';
      return;
    }
    var sr = insp.stripReport;
    head.setAttribute('data-cvd-cue', 'ready');
    head.textContent = 'Ready to compile as ' + (KIND_LABELS[insp.kind] || insp.kind) + ' (' + insp.unitCount + ' items/parts).';
    var pairs = [
      ['Prompt/model fields stripped', sr.promptFieldsStripped.length],
      ['Web addresses stripped', sr.urlsStripped],
      ['External images converted', sr.externalImagesConverted],
      ['Emails redacted', sr.emailsStripped],
      ['Markup tags cleaned', sr.htmlTagsStripped],
    ];
    pairs.forEach(function (pair) {
      var badge = el('span', 'strip-badge');
      var stripped = Number(pair[1]) > 0;
      badge.setAttribute('data-cvd-cue', stripped ? 'stripped' : 'clean');
      badge.setAttribute('data-compile-strip-cue', stripped ? 'stripped' : 'clean');
      var sym = el('span', 'compile-cue', stripped ? '\u25B2 ' : '\u2713 ');
      sym.setAttribute('aria-hidden', 'true');
      badge.appendChild(sym);
      badge.appendChild(document.createTextNode(pair[0] + ': ' + pair[1]));
      badges.appendChild(badge);
    });
    (sr.notes || []).forEach(function (line) {
      notes.appendChild(el('li', '', line));
    });
  }

  function drawBilingualPills() {
    var host = $('bilingual-langs');
    if (!host) return;
    host.textContent = '';
    var codes = bilingual && Array.isArray(bilingual.ALL_LANGUAGES)
      ? bilingual.ALL_LANGUAGES
      : (bilingual && Array.isArray(bilingual.SUPPORTED_LANGUAGES)
        ? bilingual.SUPPORTED_LANGUAGES
        : ['es', 'pt', 'fr', 'ar', 'vi', 'zh', 'so', 'ht', 'sw', 'fa', 'ln', 'rw', 'rn', 'ps', 'uk', 'ru', 'hi', 'bn', 'ur', 'ne', 'ko', 'tl']);
    var map = (bilingual && bilingual.LANGUAGES) || {};
    codes.forEach(function (code) {
      var info = (bilingual && typeof bilingual.getLanguagePack === 'function' ? bilingual.getLanguagePack(code) : null) || map[code] || WS_BILINGUAL_FALLBACK[code] || { code: code, name: code.toUpperCase(), nativeName: '' };
      var lbl = el('label', 'pill');
      var cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.value = code;
      cb.setAttribute('data-lang-code', code);
      cb.checked = state.homeLanguages.indexOf(code) >= 0;
      cb.addEventListener('change', function () {
        if (cb.checked) {
          if (state.homeLanguages.indexOf(code) < 0) state.homeLanguages.push(code);
        } else {
          state.homeLanguages = state.homeLanguages.filter(function (c) { return c !== code; });
        }
        remember();
        updateSupportsNow();
        if (bilingual && typeof bilingual.renderBilingualPreview === 'function') bilingual.renderBilingualPreview(document, host, state.homeLanguages, { allLanguages: true });
      });
      lbl.appendChild(cb);
      lbl.appendChild(el('span', '', info.name + (info.nativeName ? ' (' + info.nativeName + ')' : '')));
      host.appendChild(lbl);
    });
    updateSupportsNow();
    if (bilingual && typeof bilingual.renderBilingualPreview === 'function') bilingual.renderBilingualPreview(document, host, state.homeLanguages, { allLanguages: true });
  }

  function updateSupportsNow() {
    var parts = [];
    if (state.homeLanguages.length) parts.push('Languages: ' + state.homeLanguages.join(', ').toUpperCase());
    var glossCount = Object.keys(parseGlossaryText(state.glossaryText)).length;
    if (glossCount) parts.push('Glossary: ' + glossCount + (glossCount === 1 ? ' term' : ' terms'));
    if (state.stationMode) parts.push('Station Mode');
    if (String(state.qrPublicKey || '').trim()) parts.push('Sealed QR');
    if ($('supports-now')) $('supports-now').textContent = parts.length ? parts.join(' + ') : 'English only';
  }

  function syncModeUi() {
    var canCheck = !!(lastInspected && lastInspected.ok && lastInspected.checkCapable);
    var probeRadio = $('mode-probe');
    if (probeRadio) probeRadio.disabled = !canCheck;
    if (!canCheck && state.mode === 'probe') state.mode = 'practice';
    document.querySelectorAll('input[name="mode"]').forEach(function (r) {
      r.checked = r.value === state.mode;
    });
    if ($('mode-note')) {
      $('mode-note').textContent = canCheck
        ? 'Check mode scrambles answers and gives one try per item.'
        : 'This activity type runs in Practice / exploration mode (not scored as a Check).';
    }
    if ($('check-opts')) $('check-opts').hidden = state.mode !== 'probe' || !canCheck;
    if ($('f-form')) $('f-form').value = state.form || 'Form A';
    if ($('f-time-min')) $('f-time-min').value = state.timeMin || '';
    if ($('f-check-read-aloud')) $('f-check-read-aloud').checked = !!state.allowReadAloudInCheck;
    if ($('compile-preteach-links') && state.mode === 'probe') $('compile-preteach-links').hidden = true;
  }

  function syncPrintOptionControls() {
    if ($('f-ws-font')) $('f-ws-font').value = wsNormalizeFontFamily(state && state.wsFont);
    if ($('f-ws-page-size')) $('f-ws-page-size').value = wsNormalizePageSize(state && state.wsPageSize);
    if ($('f-ws-reflection')) $('f-ws-reflection').checked = !!(state && state.wsReflection);
  }

  function syncStep2() {
    var insp = inspectLive();
    renderStripReport(insp);
    var kindSel = $('f-kind-override');
    if (kindSel) {
      if (!kindSel.querySelector('option[value="math_set"]')) {
        var mathOpt = el('option', '', KIND_LABELS.math_set);
        mathOpt.value = 'math_set';
        var quizOpt = kindSel.querySelector('option[value="quiz"]');
        if (quizOpt && quizOpt.nextSibling) kindSel.insertBefore(mathOpt, quizOpt.nextSibling);
        else kindSel.appendChild(mathOpt);
      }
      kindSel.value = state.kindOverride || 'auto';
    }
    if (insp.ok && (!state.title || state.title === 'Offline Activity')) state.title = insp.title;
    if ($('f-step2-title')) $('f-step2-title').value = state.title || (insp.ok ? insp.title : '');
    syncModeUi();
    drawBilingualPills();
    if ($('f-glossary')) $('f-glossary').value = state.glossaryText || '';
    var ho = window.AlloPacketHandoff || handoff;
    if ($('f-glossary') && ho && typeof ho.mountGlossaryEditor === 'function') ho.mountGlossaryEditor($('f-glossary'));
    if ($('f-station-mode')) $('f-station-mode').checked = !!state.stationMode;
    if ($('f-qr-key')) $('f-qr-key').value = state.qrPublicKey || '';
    if ($('f-qr-key') && ho && typeof ho.mountQrKeyHelper === 'function') ho.mountQrKeyHelper($('f-qr-key'), { qrCrypto: window.AlloPacketQrCrypto || qrCrypto });
    updateSupportsNow();
  }

  function validateStep1() {
    var insp = inspectLive();
    if (!insp.ok) return insp.error || 'Enter valid activity JSON first.';
    return '';
  }

  function validateStep2() {
    var p1 = validateStep1();
    if (p1) return p1;
    var tc = String(($('f-teacher-code') && $('f-teacher-code').value) || '').trim();
    if (state.mode === 'probe' && tc && (tc.length < 4 || tc.length > 64)) {
      return 'The teacher code must be 4 to 64 characters (or leave it empty).';
    }
    var qrKey = String(state.qrPublicKey || '').trim();
    if (qrKey && qrCrypto && !qrCrypto.parsePublicKey(qrKey)) {
      return 'That Sealed QR key is not valid. Leave it blank, or turn on Show QR code at end in the last step and pick a QR password.';
    }
    return '';
  }

  function appendCompChoices(parent, choices) {
    var ul = el('ul', 'paper-comp-choices');
    (Array.isArray(choices) ? choices : []).forEach(function (ch) {
      var li = el('li');
      var bx = el('span', 'paper-comp-box');
      bx.setAttribute('aria-hidden', 'true');
      li.appendChild(bx);
      li.appendChild(el('span', '', ch));
      ul.appendChild(li);
    });
    parent.appendChild(ul);
  }

  function appendCompLines(parent, n) {
    var box = el('div', 'paper-comp-lines');
    for (var i = 0; i < n; i++) box.appendChild(el('div', 'paper-comp-line'));
    parent.appendChild(box);
  }

  function mixForPaper(list) {
    var src = Array.isArray(list) ? list.slice() : [];
    if (src.length < 2) return src;
    var out = [];
    for (var s = 0; s < 2; s++) {
      for (var i = s; i < src.length; i += 2) out.push(src[i]);
    }
    if (out.length > 2 && out[0] === src[0]) out.push(out.shift());
    return out;
  }

  function getCompilePrintOpts(overrides) {
    var o = overrides && typeof overrides === 'object' ? overrides : {};
    var fontSel = $('f-ws-font');
    var pageSel = $('f-ws-page-size');
    var keyBox = $('f-paper-comp-key');
    var refBox = $('f-ws-reflection');
    var fontId = wsNormalizeFontFamily(o.fontFamily !== undefined ? o.fontFamily : (o.font !== undefined ? o.font : (fontSel ? fontSel.value : (state && state.wsFont))));
    var pageSize = wsNormalizePageSize(o.pageSize !== undefined ? o.pageSize : (pageSel ? pageSel.value : (state && state.wsPageSize)));
    var answerKey = o.answerKey !== undefined ? !!o.answerKey : (o.answerKeyOn !== undefined ? !!o.answerKeyOn : (!keyBox || !!keyBox.checked));
    var selfReflection = o.selfReflection !== undefined ? !!o.selfReflection : (refBox ? !!refBox.checked : !!(state && state.wsReflection));
    var rawLangs = [];
    if (Array.isArray(o.homeLanguages)) rawLangs = o.homeLanguages.slice();
    else if (o.bilingualLang) rawLangs = [o.bilingualLang];
    else if (state && Array.isArray(state.homeLanguages)) rawLangs = state.homeLanguages.slice();
    var bilingualLangs = [];
    rawLangs.forEach(function (c) {
      var norm = wsNormalizeBilingualLang(c);
      if (norm && bilingualLangs.indexOf(norm) < 0) bilingualLangs.push(norm);
    });
    var resolvedMode = o.mode !== undefined ? o.mode : (state && state.mode);
    var isCheckMode = resolvedMode === 'probe' || resolvedMode === 'check';
    var bilingualPacks = bilingualLangs.map(function (c) { return wsBilingualPack(c, isCheckMode); }).filter(Boolean);
    return {
      fontId: fontId,
      font: wsFontEntry(fontId),
      pageSize: pageSize,
      answerKey: answerKey,
      selfReflection: isCheckMode ? false : selfReflection,
      bilingualLangs: bilingualLangs,
      bilingualPacks: bilingualPacks,
      bilingualLang: bilingualPacks.length ? bilingualPacks[0].code : '',
      bilingual: bilingualPacks.length ? bilingualPacks[0] : null
    };
  }

  function wsSelfReflectionHtml(enabled) {
    if (!enabled) return '';
    return '<aside class="ws-self-reflect" data-self-reflection="true" aria-label="Student self-reflection">'
      + '<p class="ws-self-reflect-head">How did this feel?</p>'
      + '<div class="ws-self-reflect-checks">'
      + '<span class="ws-check-item"><span class="ws-checkbox" aria-hidden="true"></span> Felt confident</span>'
      + '<span class="ws-check-item"><span class="ws-checkbox" aria-hidden="true"></span> Needed a little help</span>'
      + '<span class="ws-check-item"><span class="ws-checkbox" aria-hidden="true"></span> Want more practice</span>'
      + '</div>'
      + '<p class="ws-self-reflect-prompt">One thing I noticed or want to ask:</p>'
      + '<div class="ws-self-reflect-line" aria-label="writing line"></div>'
      + '</aside>';
  }

  function collectCompileWorkedExamples(res, insp) {
    var activeMode = (res && res.mode) || (state && state.mode) || 'practice';
    if (activeMode === 'probe' || activeMode === 'check') return [];
    var items = (insp && Array.isArray(insp.items)) ? insp.items : [];
    var raw = [];
    items.forEach(function (it, idx) {
      if (!it || typeof it !== 'object') return;
      if (it.workedExample) raw.push({ label: it.word || ('Item ' + (idx + 1)), text: it.workedExample });
      if (Array.isArray(it.sections)) {
        it.sections.forEach(function (sec) {
          if (sec && sec.example) raw.push({ label: sec.heading || 'Example', text: sec.example });
        });
      }
    });
    if (window.AlloPacketHandoff && typeof window.AlloPacketHandoff.normalizePaperWorkedExamples === 'function') {
      return window.AlloPacketHandoff.normalizePaperWorkedExamples(raw, { mode: activeMode, max: 3 });
    }
    return raw.slice(0, 3);
  }

  function appendSelfReflectionDom(host) {
    if (!host) return;
    var aside = el('aside', 'ws-self-reflect');
    aside.setAttribute('data-self-reflection', 'true');
    aside.setAttribute('aria-label', 'Student self-reflection');
    aside.appendChild(el('p', 'ws-self-reflect-head', 'How did this feel?'));
    var checks = el('div', 'ws-self-reflect-checks');
    ['Felt confident', 'Needed a little help', 'Want more practice'].forEach(function (lbl) {
      var ci = el('span', 'ws-check-item');
      var cb = el('span', 'ws-checkbox');
      cb.setAttribute('aria-hidden', 'true');
      ci.appendChild(cb);
      ci.appendChild(document.createTextNode(' ' + lbl));
      checks.appendChild(ci);
    });
    aside.appendChild(checks);
    aside.appendChild(el('p', 'ws-self-reflect-prompt', 'One thing I noticed or want to ask:'));
    var line = el('div', 'ws-self-reflect-line');
    line.setAttribute('aria-label', 'writing line');
    aside.appendChild(line);
    host.appendChild(aside);
  }

  function drawPaperSheet(res, insp) {
    var sheet = $('paper-comp-sheet');
    var fold = $('paper-comp-fold');
    var docxBtn = $('download-docx');
    var wsBtn = $('download-worksheet');
    var bundleBtn = $('download-bundle');
    if (!sheet) return;
    sheet.textContent = '';
    if (!res || !insp || !insp.ok || !Array.isArray(insp.items) || !insp.items.length) {
      sheet.setAttribute('data-ready', '0');
      sheet.hidden = true;
      if (docxBtn) docxBtn.hidden = true;
      if (wsBtn) wsBtn.hidden = true;
      if (bundleBtn) bundleBtn.hidden = true;
      if ($('compile-preteach-links')) $('compile-preteach-links').hidden = true;
      return;
    }

    var opts = getCompilePrintOpts({ mode: (res && res.mode) || (state && state.mode) || 'practice' });
    sheet.setAttribute('data-font', opts.fontId);
    sheet.setAttribute('data-page-size', opts.pageSize);
    sheet.setAttribute('data-self-reflection', opts.selfReflection ? 'true' : 'false');
    if (opts.bilingualLang) sheet.setAttribute('data-bilingual-lang', opts.bilingualLang);
    else sheet.removeAttribute('data-bilingual-lang');

    var titleText = state.title || insp.title || 'Offline Activity';
    var header = el('div', 'paper-comp-header');
    header.appendChild(el('h4', 'paper-comp-title', titleText));
    header.appendChild(el('p', 'paper-comp-fields', 'Name: ________________________   Date: ______________'));
    sheet.appendChild(header);

    opts.bilingualPacks.forEach(function (pack) {
      var biBox = el('div', 'paper-comp-card');
      biBox.setAttribute('lang', pack.code);
      biBox.setAttribute('dir', pack.dir);
      biBox.setAttribute('data-bilingual-lang', pack.code);
      biBox.appendChild(el('p', 'paper-comp-sub', pack.directionsHeading));
      biBox.appendChild(el('p', '', pack.directionsText));
      sheet.appendChild(biBox);
    });
    var activeSheetMode = (res && res.mode) || (state && state.mode) || 'practice';
    var isCheckSheet = activeSheetMode === 'probe' || activeSheetMode === 'check';
    var compPaperGloss = isCheckSheet ? {} : parseGlossaryText(state && state.glossaryText);
    if (!isCheckSheet && window.AlloPacketHandoff && typeof window.AlloPacketHandoff.renderPaperGlossaryCard === 'function') {
      var compGlossCard = window.AlloPacketHandoff.renderPaperGlossaryCard(document, compPaperGloss, { homeLanguages: state && state.homeLanguages, bilingualLang: opts.bilingualLang });
      if (compGlossCard) sheet.appendChild(compGlossCard);
    }
    var compPaperEx = collectCompileWorkedExamples(res, insp);
    if (compPaperEx.length && window.AlloPacketHandoff && typeof window.AlloPacketHandoff.renderPaperWorkedExamplesCard === 'function') {
      var compExCard = window.AlloPacketHandoff.renderPaperWorkedExamplesCard(document, compPaperEx, { mode: activeSheetMode, max: 3 });
      if (compExCard) sheet.appendChild(compExCard);
    }

    var kind = res.kind;
    var items = insp.items;
    var keyEntries = [];

    if (kind === 'quiz' || kind === 'math_set') {
      var fmtPlain = (compiler && typeof compiler.formatMathPlain === 'function')
        ? compiler.formatMathPlain
        : function (v) { return String(v == null ? '' : v); };
      var ol = el('ol', 'paper-comp-qs');
      var lastSec = '';
      items.forEach(function (it, idx) {
        var li = el('li', 'paper-comp-q');
        if (kind === 'math_set' && it.sectionLabel && it.sectionLabel !== lastSec) {
          lastSec = it.sectionLabel;
          li.appendChild(el('p', 'paper-comp-sub', it.sectionLabel));
        }
        var pTxt = kind === 'math_set' ? fmtPlain(it.prompt || '') : (it.prompt || '');
        li.appendChild(el('span', '', pTxt));
        if (kind === 'math_set' && it.expression) {
          li.appendChild(el('p', 'paper-comp-prompt', fmtPlain(it.expression)));
        }
        if (Array.isArray(it.choices) && it.choices.length) {
          appendCompChoices(li, kind === 'math_set' ? it.choices.map(fmtPlain) : it.choices);
        } else {
          appendCompLines(li, 2);
        }
        ol.appendChild(li);
        if (it.answer) keyEntries.push((kind === 'math_set' ? 'Problem ' : 'Item ') + (idx + 1) + ': ' + (kind === 'math_set' ? fmtPlain(it.answer) : it.answer));
      });
      sheet.appendChild(ol);
    } else if (kind === 'cloze') {
      var cl = items[0];
      if (cl.prompt) sheet.appendChild(el('p', 'paper-comp-prompt', cl.prompt));
      if (!isCheckSheet && Array.isArray(cl.wordBank) && cl.wordBank.length) {
        var wb = el('div', 'paper-comp-bank');
        wb.appendChild(el('p', 'paper-comp-sub', 'Word Bank'));
        var chips = el('ul', 'paper-comp-chips');
        cl.wordBank.forEach(function (w) { chips.appendChild(el('li', '', w)); });
        wb.appendChild(chips);
        sheet.appendChild(wb);
      }
      var body = el('p', 'paper-comp-body');
      (Array.isArray(cl.segments) ? cl.segments : []).forEach(function (seg) {
        if (seg.type === 'blank') body.appendChild(document.createTextNode(' (' + (seg.blankIndex + 1) + ') ______________ '));
        else body.appendChild(document.createTextNode(seg.text || ''));
      });
      sheet.appendChild(body);
      (Array.isArray(cl.blanks) ? cl.blanks : []).forEach(function (b, idx) {
        if (b && b.answer) keyEntries.push('Blank ' + (idx + 1) + ': ' + b.answer);
      });
    } else if (kind === 'concept_sort') {
      var cs = items[0];
      if (cs.prompt) sheet.appendChild(el('p', 'paper-comp-prompt', cs.prompt));
      var cats = Array.isArray(cs.categories) ? cs.categories : [];
      var cards = Array.isArray(cs.cards) ? cs.cards : [];
      var catNames = Object.create(null);
      var grid = el('div', 'paper-comp-grid');
      cats.forEach(function (c) {
        catNames[c.id] = c.label;
        var box = el('div', 'paper-comp-card');
        box.appendChild(el('p', 'paper-comp-sub', c.label));
        appendCompLines(box, 4);
        grid.appendChild(box);
      });
      sheet.appendChild(grid);
      if (cards.length) {
        var cBank = el('div', 'paper-comp-bank');
        cBank.appendChild(el('p', 'paper-comp-sub', 'Cards to sort'));
        var cUl = el('ul', 'paper-comp-chips');
        mixForPaper(cards).forEach(function (cd) { cUl.appendChild(el('li', '', cd.text)); });
        cBank.appendChild(cUl);
        sheet.appendChild(cBank);
        cards.forEach(function (cd) { keyEntries.push(cd.text + ' \u2192 ' + (catNames[cd.category] || cd.category)); });
      }
    } else if (kind === 'timeline') {
      var sq = items[0];
      if (sq.prompt) sheet.appendChild(el('p', 'paper-comp-prompt', sq.prompt));
      var steps = Array.isArray(sq.steps) ? sq.steps : [];
      steps.forEach(function (_, idx) {
        var row = el('div', 'paper-comp-seq-row');
        row.appendChild(el('span', '', (idx + 1) + '.'));
        row.appendChild(el('span', 'paper-comp-line'));
        sheet.appendChild(row);
      });
      if (steps.length) {
        var sBank = el('div', 'paper-comp-bank');
        sBank.appendChild(el('p', 'paper-comp-sub', 'Events / steps to order'));
        var sUl = el('ul', 'paper-comp-chips');
        mixForPaper(steps).forEach(function (st, idx) {
          sUl.appendChild(el('li', '', String.fromCharCode(65 + (idx % 26)) + '. ' + (st.label ? st.label + ': ' : '') + st.text));
        });
        sBank.appendChild(sUl);
        sheet.appendChild(sBank);
        steps.forEach(function (st, idx) { keyEntries.push((idx + 1) + '. ' + (st.label ? st.label + ': ' : '') + st.text); });
      }
    } else if (kind === 'writing') {
      var tw = items[0];
      if (tw.passage) {
        var pBox = el('div', 'paper-comp-passage');
        if (tw.passageTitle) pBox.appendChild(el('p', 'paper-comp-sub', tw.passageTitle));
        pBox.appendChild(document.createTextNode(tw.passage));
        sheet.appendChild(pBox);
      }
      if (tw.prompt) sheet.appendChild(el('p', 'paper-comp-prompt', tw.prompt));
      if (Array.isArray(tw.wordBank) && tw.wordBank.length) {
        var twb = el('div', 'paper-comp-bank');
        twb.appendChild(el('p', 'paper-comp-sub', 'Word Bank'));
        var twc = el('ul', 'paper-comp-chips');
        tw.wordBank.forEach(function (w) { twc.appendChild(el('li', '', w)); });
        twb.appendChild(twc);
        sheet.appendChild(twb);
      }
      if (Array.isArray(tw.frames) && tw.frames.length) {
        var fr = el('div', 'paper-comp-card');
        fr.appendChild(el('p', 'paper-comp-sub', 'Optional Sentence Frames'));
        var ful = el('ul');
        tw.frames.forEach(function (f) { ful.appendChild(el('li', '', f)); });
        fr.appendChild(ful);
        sheet.appendChild(fr);
      }
      appendCompLines(sheet, 8);
      if (Array.isArray(tw.checklist) && tw.checklist.length) {
        sheet.appendChild(el('p', 'paper-comp-sub', 'Self-Check Rubric'));
        appendCompChoices(sheet, tw.checklist);
      }
    } else if (kind === 'anchor_chart') {
      var ac = items[0];
      (Array.isArray(ac.sections) ? ac.sections : []).forEach(function (sec) {
        var card = el('div', 'paper-comp-card');
        card.appendChild(el('p', 'paper-comp-sub', sec.heading));
        if (sec.summary) card.appendChild(el('p', '', sec.summary));
        if (Array.isArray(sec.bullets) && sec.bullets.length) {
          var bul = el('ul');
          sec.bullets.forEach(function (b) { bul.appendChild(el('li', '', b)); });
          card.appendChild(bul);
        }
        if (sec.example) card.appendChild(el('p', '', 'Example: ' + sec.example));
        if (sec.takeaway) card.appendChild(el('p', '', 'Key takeaway: ' + sec.takeaway));
        sheet.appendChild(card);
      });
      var checks = Array.isArray(ac.selfCheck) ? ac.selfCheck : [];
      if (checks.length) {
        sheet.appendChild(el('p', 'paper-comp-sub', 'Quick Self-Check'));
        var qol = el('ol', 'paper-comp-qs');
        checks.forEach(function (q, idx) {
          var li = el('li', 'paper-comp-q');
          li.appendChild(el('span', '', q.prompt));
          if (Array.isArray(q.choices) && q.choices.length) appendCompChoices(li, q.choices);
          qol.appendChild(li);
          if (q.answer) keyEntries.push('Check ' + (idx + 1) + ': ' + q.answer);
        });
        sheet.appendChild(qol);
      }
    } else if (kind === 'adventure') {
      var adv = items[0];
      (Array.isArray(adv.scenes) ? adv.scenes : []).forEach(function (sc, idx) {
        var scCard = el('div', 'paper-comp-card');
        scCard.appendChild(el('p', 'paper-comp-sub', 'Scene ' + (idx + 1) + ': ' + sc.title));
        if (sc.text) scCard.appendChild(el('p', '', sc.text));
        if (sc.puzzle && sc.puzzle.prompt) {
          scCard.appendChild(el('p', 'paper-comp-prompt', 'Challenge: ' + sc.puzzle.prompt));
          if (Array.isArray(sc.puzzle.choices) && sc.puzzle.choices.length) appendCompChoices(scCard, sc.puzzle.choices);
          else appendCompLines(scCard, 1);
          if (sc.puzzle.answer) keyEntries.push('Scene ' + (idx + 1) + ' (' + sc.title + '): ' + sc.puzzle.answer);
        }
        if (Array.isArray(sc.choices) && sc.choices.length) {
          appendCompChoices(scCard, sc.choices.map(function (c) { return c.label || c.text || ''; }).filter(Boolean));
        }
        sheet.appendChild(scCard);
      });
    }

    if (opts.selfReflection) appendSelfReflectionDom(sheet);

    if (keyEntries.length && opts.answerKey) {
      var keySec = el('div', 'paper-comp-key');
      keySec.appendChild(el('h4', '', 'Teacher Answer Key \u2014 ' + titleText));
      var kul = el('ul', 'paper-comp-key-list');
      keyEntries.forEach(function (line) { kul.appendChild(el('li', '', line)); });
      keySec.appendChild(kul);
      sheet.appendChild(keySec);
    }

    sheet.setAttribute('data-ready', '1');
    sheet.hidden = !(fold && fold.open);
    var isCheckModePaper = !!(res && (res.mode === 'probe' || res.mode === 'check')) || (state && (state.mode === 'probe' || state.mode === 'check'));
    if (docxBtn) docxBtn.hidden = false;
    if (wsBtn) wsBtn.hidden = false;
    if ($('view-di-script')) $('view-di-script').hidden = isCheckModePaper;
    if ($('download-di-script')) $('download-di-script').hidden = isCheckModePaper;
    syncCompilePreteachLinks(res, insp, isCheckModePaper);
    if (bundleBtn) bundleBtn.hidden = !((window.AlloPacketZip || zipLib) && typeof (window.AlloPacketZip || zipLib).create === 'function');
  }

  function syncCompilePreteachLinks(res, insp, isCheck) {
    var anchor = $('download-di-script') || $('view-di-script');
    if (!anchor || !anchor.parentNode) return;
    var bar = $('compile-preteach-links');
    var terms = [];
    var seen = Object.create(null);
    var pushTerm = function (raw) {
      var clean = String(raw || '').trim().replace(/\s+/g, ' ');
      if (!clean || clean.split(' ').length > 3 || !/^[A-Za-z][A-Za-z' -]{1,30}$/.test(clean)) return;
      var low = clean.toLowerCase();
      if (seen[low] || terms.length >= 16) return;
      seen[low] = true;
      terms.push(clean);
    };
    if (!isCheck && res && insp && Array.isArray(insp.items)) {
      var kind = String(res.kind || '').trim().toLowerCase();
      insp.items.forEach(function (it) {
        if (!it || typeof it !== 'object') return;
        if (Array.isArray(it.wordBank)) it.wordBank.forEach(pushTerm);
        if (kind === 'concept_sort' && Array.isArray(it.cards)) {
          it.cards.forEach(function (cd) { pushTerm(cd && cd.text); });
        }
        if (kind === 'cloze' && Array.isArray(it.blanks)) {
          it.blanks.forEach(function (bl) { pushTerm(bl && bl.answer); });
        }
        if (kind === 'vocabulary' || kind === 'flashcards' || kind === 'matching' || kind === 'word_wall') {
          pushTerm(it.word || it.term || it.left);
        }
      });
      var compGloss = typeof parseGlossaryText === 'function' ? parseGlossaryText(state && state.glossaryText) : null;
      if (compGloss && typeof compGloss === 'object') Object.keys(compGloss).forEach(pushTerm);
    }
    var kindNorm = String((res && res.kind) || '').trim().toLowerCase();
    var hasWriting = kindNorm === 'writing' || kindNorm === 'tiered_writing';
    if (isCheck || (!terms.length && !hasWriting)) {
      if (bar) bar.hidden = true;
      return;
    }
    if (!bar) {
      bar = el('span', 'compile-preteach-links no-print');
      bar.id = 'compile-preteach-links';
      bar.setAttribute('data-compile-preteach', '1');
      if (anchor.nextSibling) anchor.parentNode.insertBefore(bar, anchor.nextSibling);
      else anchor.parentNode.appendChild(bar);
    }
    bar.hidden = false;
    bar.textContent = '';
    var mkLink = function (label, href, attr) {
      var a = el('a', 'btn btn-small', label);
      a.href = href;
      a.target = '_blank';
      a.rel = 'noopener';
      a.setAttribute(attr, '1');
      return a;
    };
    if (terms.length) {
      bar.appendChild(mkLink('Word-Card DI drill', 'packets-present-export.html#words=' + encodeURIComponent(terms.join(',')) + '&script=1', 'data-compile-preteach-cards'));
      bar.appendChild(mkLink('Vocab Teacher script', 'packets-vocab.html#rehearse=' + encodeURIComponent(terms.join(',')) + '&script=1', 'data-compile-preteach-vocab'));
      var singleTerms = terms.filter(function (wTxt) { return /^[A-Za-z][A-Za-z'-]{1,23}$/.test(wTxt); }).slice(0, 12);
      if (singleTerms.length) {
        bar.appendChild(mkLink('Teach vocab live', 'packets-vocab-teach.html#words=' + encodeURIComponent(singleTerms.join(',')), 'data-compile-preteach-vocab-live'));
        bar.appendChild(mkLink('Teach & blend terms', 'packets-make.html#rehearse=' + encodeURIComponent(singleTerms.join(',')) + '&teach=words', 'data-compile-preteach-blend'));
        if (singleTerms.some(function (wTxt) { return wTxt.length >= 6; })) {
          bar.appendChild(mkLink('Peel morphemes live', 'packets-morphology-teach.html#words=' + encodeURIComponent(singleTerms.join(',')), 'data-compile-preteach-morphology'));
        }
      }
    }
    if (hasWriting) {
      bar.appendChild(mkLink('Teach sentences live', 'packets-sentence-teach.html', 'data-compile-preteach-sentence'));
    }
    var cpLbTitle = String((state && state.title) || 'Compiled Activity Lesson Block').replace(/\|/g, '-').slice(0, 90);
    var cpSingle = terms.filter(function (wTxt) { return /^[A-Za-z][A-Za-z'-]{1,23}$/.test(wTxt); }).slice(0, 12);
    var cpLbSteps = hasWriting
      ? ['5 | Pre-Teach Unit Terms | vocab | Model key vocabulary aloud', '8 | Guided Sentence Building | sentence | Practice written response structures']
      : ['6 | Explicit Pre-Teach Terms | vocab | Define and test with non-examples', '6 | Connected Reading & Check | fluency | Read and summarize key concepts'];
    var cpLbHref = 'packets-lesson-block.html#title=' + encodeURIComponent(cpLbTitle) + '&steps=' + encodeURIComponent(cpLbSteps.join('\n'))
      + (cpSingle.length ? ('&words=' + encodeURIComponent(cpSingle.join(','))) : '');
    bar.appendChild(mkLink('Launch Lesson Block', cpLbHref, 'data-compile-preteach-lesson-block'));
    if (terms.length) {
      var cpOqLines = terms.slice(0, 10).map(function (tTxt) {
        return 'Explain "' + String(tTxt || '').replace(/\|/g, '-') + '" in your own words or give one example.';
      }).join('\n');
      var cpOqHref = 'packets-quiz-export.html#form-title=' + encodeURIComponent(cpLbTitle + ' Exit Ticket') + '&form-lines=' + encodeURIComponent(cpOqLines);
      bar.appendChild(mkLink('Offline / paper exit ticket', cpOqHref, 'data-compile-preteach-offline-quiz'));
    }
  }

  function buildPrintableCompileHtml(res, insp, overrides) {
    if (!res || !insp || !insp.ok || !Array.isArray(insp.items) || !insp.items.length) return '';
    var opts = getCompilePrintOpts(Object.assign({ mode: (res && res.mode) || (state && state.mode) || 'practice' }, overrides || {}));
    var useCvd = !!(overrides && overrides.cvdPalette != null ? overrides.cvdPalette : (state && state.cvdPalette));
    var titleText = state.title || insp.title || 'Offline Activity';
    var kind = res.kind;
    var items = insp.items;
    var keyEntries = [];

    var pageRule = '@page { size: ' + (opts.pageSize === 'a4' ? 'A4' : 'letter') + '; margin: 12mm; }';
    var extraSpacing = opts.fontId === 'opendyslexic'
      ? 'letter-spacing: 0.03em; word-spacing: 0.1em; line-height: 1.55;'
      : 'line-height: 1.45;';
    var cssLines = [
      pageRule,
      ':root { color-scheme: light; print-color-adjust: exact; -webkit-print-color-adjust: exact; }',
      '* { box-sizing: border-box; }',
      'body { margin: 0; padding: 12mm; font-family: ' + opts.font.css + '; font-size: 14px; ' + extraSpacing + ' color: #000000; background: #ffffff; }',
      ':focus-visible { outline: 3px solid #000000; outline-offset: 2px; }',
      '.ws-head { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: baseline; gap: 6px 14px; border-bottom: 2px solid #000000; padding-bottom: 8px; margin-bottom: 12px; }',
      '.ws-title { margin: 0; font-size: 1.4em; font-weight: 700; color: #000000; }',
      '.ws-fields { margin: 0; font-size: 0.92em; font-weight: 600; color: #000000; }',
      '.ws-bilingual-box { margin: 8px 0 10px; padding: 8px 10px; border: 1.5px solid #000000; border-left: 4px solid #000000; background: #ffffff; color: #000000; break-inside: avoid; }',
      '.ws-bilingual-box[dir="rtl"] { direction: rtl; text-align: right; border-left: 1.5px solid #000000; border-right: 4px solid #000000; }',
      '.ws-bilingual-head { margin: 0 0 3px; font-weight: 700; font-size: 0.92em; color: #000000; }',
      '.ws-bilingual-text { margin: 0; font-size: 0.92em; color: #000000; }',
      '.paper-glossary, .paper-examples { margin: 8px 0 10px; padding: 8px 10px; border: 1.5px solid #000000; background: #ffffff; color: #000000; break-inside: avoid; }',
      '.paper-glossary-head, .paper-examples-head { margin: 0 0 4px; font-weight: 700; font-size: 0.92em; color: #000000; }',
      '.paper-glossary-grid { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 4px 14px; font-size: 0.88em; }',
      '.paper-examples-list { margin: 0; padding-left: 18px; display: grid; gap: 4px; font-size: 0.88em; }',
      '.ws-prompt { margin: 8px 0 6px; font-weight: 700; color: #000000; }',
      '.ws-sub { margin: 8px 0 4px; font-weight: 700; font-size: 0.95em; color: #000000; }',
      '.ws-body { margin: 8px 0 0; line-height: 1.85; white-space: pre-wrap; color: #000000; }',
      '.ws-bank { margin-top: 10px; padding: 8px 10px; border: 1.5px dashed #000000; background: #ffffff; break-inside: avoid; }',
      '.ws-chips { display: flex; flex-wrap: wrap; gap: 6px; margin: 6px 0 0; padding: 0; list-style: none; }',
      '.ws-chips li { padding: 3px 8px; border: 1px solid #000000; background: #ffffff; color: #000000; font-weight: 600; font-size: 0.92em; }',
      '.ws-qs { margin: 8px 0 0; padding-left: 20px; display: grid; gap: 10px; }',
      '.ws-q { break-inside: avoid; }',
      '.ws-choices { margin: 5px 0 0; padding: 0; list-style: none; display: grid; gap: 4px; }',
      '.ws-choices li { display: flex; align-items: flex-start; gap: 6px; }',
      '.ws-box { display: inline-block; width: 13px; height: 13px; margin-top: 2px; border: 1.5px solid #000000; background: #ffffff; flex: none; }',
      '.ws-card { margin-top: 10px; padding: 8px 10px; border: 1.5px solid #000000; background: #ffffff; break-inside: avoid; }',
      '.ws-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; margin-top: 8px; }',
      '.ws-lines { display: grid; gap: 10px; margin-top: 8px; }',
      '.ws-line { border-bottom: 1.5px solid #000000; height: 22px; }',
      '.ws-seq-row { display: grid; grid-template-columns: 24px 1fr; gap: 6px; align-items: end; margin-top: 6px; }',
      '.ws-passage { margin: 8px 0; padding: 8px 10px; border: 1px solid #000000; background: #ffffff; white-space: pre-wrap; color: #000000; }',
      '.ws-key { break-before: page; page-break-before: always; padding-top: 4px; }',
      '.ws-key h2 { margin: 0 0 6px; font-size: 1.2em; border-bottom: 2px solid #000000; padding-bottom: 4px; color: #000000; }',
      '.ws-key-note { margin: 0 0 8px; font-size: 0.86em; color: #000000; }',
      '.ws-key-list { margin: 0; padding-left: 20px; display: grid; gap: 4px; }',
      '.ws-self-reflect { margin: 16px 0 12px; padding: 10px 12px; border: 1.5px solid #000000; border-radius: 6px; background: #ffffff; color: #000000; break-inside: avoid; page-break-inside: avoid; }',
      '.ws-self-reflect-head { margin: 0 0 6px; font-size: 13.5px; font-weight: 700; color: #000000; }',
      '.ws-self-reflect-checks { display: flex; flex-wrap: wrap; gap: 8px 18px; font-size: 13px; color: #000000; margin-bottom: 8px; }',
      '.ws-check-item { display: inline-flex; align-items: center; gap: 6px; }',
      '.ws-checkbox { display: inline-block; width: 15px; height: 15px; border: 1.5px solid #000000; background: #ffffff; }',
      '.ws-self-reflect-prompt { margin: 0 0 4px; font-size: 12.5px; font-weight: 700; color: #000000; }',
      '.ws-self-reflect-line { height: 24px; border-bottom: 1.5px solid #000000; }',
      '.mth-frac { display: inline-flex; flex-direction: column; align-items: center; vertical-align: middle; margin: 0 2px; line-height: 1.1; font-size: 0.92em; }',
      '.mth-num { padding: 0 2px 1px; } .mth-bar { display: block; width: 100%; min-width: 1em; height: 1.5px; background: #000000; } .mth-den { padding: 1px 2px 0; }',
      '.mth-sqrt { display: inline-flex; align-items: baseline; } .mth-radicand { border-top: 1.5px solid #000000; padding: 0 2px; }',
      '@media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important; } }',
      '@media (forced-colors: active) { body, .ws-card, .ws-bank, .ws-bilingual-box, .ws-self-reflect, .ws-passage, .paper-glossary, .paper-examples { background: Canvas; color: CanvasText; border-color: CanvasText; } .ws-head, .ws-key h2, .ws-line, .ws-box, .ws-checkbox, .ws-self-reflect-line, .ws-chips li { border-color: CanvasText; } }',
      '@media print { body { padding: 0; } }'
    ];
    if (useCvd) {
      cssLines.push(
        ':root[data-cvd-palette="okabe-ito"] { --cvd-blue: #0072B2; --cvd-orange: #E69F00; --cvd-vermillion: #D55E00; --cvd-green: #009E73; --cvd-sky: #56B4E9; --cvd-purple: #CC79A7; }',
        ':root[data-cvd-palette="okabe-ito"] :focus-visible { outline: 3px solid #0072B2; outline-offset: 2px; }',
        ':root[data-cvd-palette="okabe-ito"] .ws-head { border-bottom: 3px solid #0072B2; }',
        ':root[data-cvd-palette="okabe-ito"] .ws-card { border: 2px solid #0072B2; border-left: 5px solid #009E73; }',
        ':root[data-cvd-palette="okabe-ito"] .ws-bilingual-box { border-color: #0072B2; border-left: 5px solid #D55E00; background: #F5FAFD; }',
        ':root[data-cvd-palette="okabe-ito"] .ws-bank { border: 2px dashed #0072B2; background: #F5FAFD; }'
      );
    }
    var css = cssLines.join('\n');

    var writeLinesHtml = function (n) {
      var arr = ['<div class="ws-lines">'];
      for (var i = 0; i < n; i++) arr.push('<div class="ws-line"></div>');
      arr.push('</div>');
      return arr.join('');
    };
    var choicesHtml = function (choices) {
      var arr = ['<ul class="ws-choices">'];
      (Array.isArray(choices) ? choices : []).forEach(function (ch) {
        arr.push('<li><span class="ws-box" aria-hidden="true"></span><span>' + wsEsc(ch) + '</span></li>');
      });
      arr.push('</ul>');
      return arr.join('');
    };

    var body = [];
    body.push('<main class="ws-sheet" data-font="' + wsEsc(opts.fontId) + '" data-page-size="' + wsEsc(opts.pageSize) + '"' + (opts.bilingualLang ? ' data-bilingual-lang="' + wsEsc(opts.bilingualLang) + '"' : '') + '>');
    body.push('<header class="ws-head"><h1 class="ws-title">' + wsEsc(titleText) + '</h1><p class="ws-fields">Name: ________________________ &nbsp; Date: ______________</p></header>');

    opts.bilingualPacks.forEach(function (pack) {
      body.push('<div class="ws-bilingual-box" lang="' + wsEsc(pack.code) + '" dir="' + wsEsc(pack.dir) + '" data-bilingual-lang="' + wsEsc(pack.code) + '">');
      body.push('<p class="ws-bilingual-head">' + wsEsc(pack.directionsHeading) + '</p>');
      body.push('<p class="ws-bilingual-text">' + wsEsc(pack.directionsText) + '</p>');
      body.push('</div>');
    });
    var activeWsMode = (res && res.mode) || (state && state.mode) || 'practice';
    var isCheckWs = activeWsMode === 'probe' || activeWsMode === 'check';
    var compWsGloss = isCheckWs ? {} : parseGlossaryText(state && state.glossaryText);
    if (!isCheckWs && window.AlloPacketHandoff && typeof window.AlloPacketHandoff.renderPaperGlossaryHtml === 'function') {
      var compWsGlossHtml = window.AlloPacketHandoff.renderPaperGlossaryHtml(compWsGloss, { homeLanguages: state && state.homeLanguages, bilingualLang: opts.bilingualLang });
      if (compWsGlossHtml) body.push(compWsGlossHtml);
    }
    var compWsEx = collectCompileWorkedExamples(res, insp);
    if (compWsEx.length && window.AlloPacketHandoff && typeof window.AlloPacketHandoff.renderPaperWorkedExamplesHtml === 'function') {
      var compWsExHtml = window.AlloPacketHandoff.renderPaperWorkedExamplesHtml(compWsEx, { mode: activeWsMode, max: 3 });
      if (compWsExHtml) body.push(compWsExHtml);
    }

    if (kind === 'quiz') {
      body.push('<ol class="ws-qs">');
      items.forEach(function (it, idx) {
        body.push('<li class="ws-q"><span>' + wsEsc(it.prompt || '') + '</span>');
        if (Array.isArray(it.choices) && it.choices.length) body.push(choicesHtml(it.choices));
        else body.push(writeLinesHtml(2));
        body.push('</li>');
        if (it.answer) keyEntries.push('Item ' + (idx + 1) + ': ' + it.answer);
      });
      body.push('</ol>');
    } else if (kind === 'math_set') {
      var fmtHtml = (compiler && typeof compiler.formatMathHtml === 'function')
        ? compiler.formatMathHtml
        : wsEsc;
      var fmtPlainWs = (compiler && typeof compiler.formatMathPlain === 'function')
        ? compiler.formatMathPlain
        : function (v) { return String(v == null ? '' : v); };
      body.push('<ol class="ws-qs">');
      var lastWsSec = '';
      items.forEach(function (it, idx) {
        body.push('<li class="ws-q">');
        if (it.sectionLabel && it.sectionLabel !== lastWsSec) {
          lastWsSec = it.sectionLabel;
          body.push('<p class="ws-sub">' + wsEsc(it.sectionLabel) + '</p>');
        }
        body.push('<span>' + fmtHtml(it.prompt || '') + '</span>');
        if (it.expression) body.push('<p class="ws-prompt">' + fmtHtml(it.expression) + '</p>');
        if (Array.isArray(it.choices) && it.choices.length) {
          body.push('<ul class="ws-choices">');
          it.choices.forEach(function (ch) {
            body.push('<li><span class="ws-box" aria-hidden="true"></span><span>' + fmtHtml(ch) + '</span></li>');
          });
          body.push('</ul>');
        } else {
          body.push(writeLinesHtml(2));
        }
        body.push('</li>');
        if (it.answer) {
          var stepNote = '';
          if (Array.isArray(it.steps) && it.steps.length) {
            stepNote = ' (' + it.steps.map(function (st) {
              var a = st.expression ? fmtPlainWs(st.expression) : '';
              var b = st.explanation ? fmtPlainWs(st.explanation) : '';
              return a && b ? (a + ' - ' + b) : (a || b);
            }).filter(Boolean).join(' ; ') + ')';
          }
          keyEntries.push('Problem ' + (idx + 1) + ': ' + fmtPlainWs(it.answer) + stepNote);
        }
      });
      body.push('</ol>');
    } else if (kind === 'cloze') {
      var cl = items[0];
      if (cl.prompt) body.push('<p class="ws-prompt">' + wsEsc(cl.prompt) + '</p>');
      if (!isCheckWs && Array.isArray(cl.wordBank) && cl.wordBank.length) {
        body.push('<div class="ws-bank"><p class="ws-sub">Word Bank</p><ul class="ws-chips">');
        cl.wordBank.forEach(function (w) { body.push('<li>' + wsEsc(w) + '</li>'); });
        body.push('</ul></div>');
      }
      var segText = (Array.isArray(cl.segments) ? cl.segments : []).map(function (seg) {
        return seg.type === 'blank' ? (' (' + (seg.blankIndex + 1) + ') ______________ ') : wsEsc(seg.text || '');
      }).join('');
      body.push('<p class="ws-body">' + segText + '</p>');
      (Array.isArray(cl.blanks) ? cl.blanks : []).forEach(function (b, idx) {
        if (b && b.answer) keyEntries.push('Blank ' + (idx + 1) + ': ' + b.answer);
      });
    } else if (kind === 'concept_sort') {
      var cs = items[0];
      if (cs.prompt) body.push('<p class="ws-prompt">' + wsEsc(cs.prompt) + '</p>');
      var cats = Array.isArray(cs.categories) ? cs.categories : [];
      var cards = Array.isArray(cs.cards) ? cs.cards : [];
      var catNames = Object.create(null);
      body.push('<div class="ws-grid">');
      cats.forEach(function (c) {
        catNames[c.id] = c.label;
        body.push('<div class="ws-card"><p class="ws-sub">' + wsEsc(c.label) + '</p>' + writeLinesHtml(4) + '</div>');
      });
      body.push('</div>');
      if (cards.length) {
        body.push('<div class="ws-bank"><p class="ws-sub">Cards to sort</p><ul class="ws-chips">');
        mixForPaper(cards).forEach(function (cd) { body.push('<li>' + wsEsc(cd.text) + '</li>'); });
        body.push('</ul></div>');
        cards.forEach(function (cd) { keyEntries.push(cd.text + ' \u2192 ' + (catNames[cd.category] || cd.category)); });
      }
    } else if (kind === 'timeline') {
      var sq = items[0];
      if (sq.prompt) body.push('<p class="ws-prompt">' + wsEsc(sq.prompt) + '</p>');
      var steps = Array.isArray(sq.steps) ? sq.steps : [];
      steps.forEach(function (_, idx) {
        body.push('<div class="ws-seq-row"><span><strong>' + (idx + 1) + '.</strong></span><span class="ws-line"></span></div>');
      });
      if (steps.length) {
        body.push('<div class="ws-bank"><p class="ws-sub">Events / steps to order</p><ul class="ws-chips">');
        mixForPaper(steps).forEach(function (st, idx) {
          body.push('<li>' + wsEsc(String.fromCharCode(65 + (idx % 26)) + '. ' + (st.label ? st.label + ': ' : '') + st.text) + '</li>');
        });
        body.push('</ul></div>');
        steps.forEach(function (st, idx) { keyEntries.push((idx + 1) + '. ' + (st.label ? st.label + ': ' : '') + st.text); });
      }
    } else if (kind === 'writing') {
      var tw = items[0];
      if (tw.passage) {
        body.push('<div class="ws-passage">');
        if (tw.passageTitle) body.push('<p class="ws-sub">' + wsEsc(tw.passageTitle) + '</p>');
        body.push(wsEsc(tw.passage) + '</div>');
      }
      if (tw.prompt) body.push('<p class="ws-prompt">' + wsEsc(tw.prompt) + '</p>');
      if (Array.isArray(tw.wordBank) && tw.wordBank.length) {
        body.push('<div class="ws-bank"><p class="ws-sub">Word Bank</p><ul class="ws-chips">');
        tw.wordBank.forEach(function (w) { body.push('<li>' + wsEsc(w) + '</li>'); });
        body.push('</ul></div>');
      }
      if (Array.isArray(tw.frames) && tw.frames.length) {
        body.push('<div class="ws-card"><p class="ws-sub">Optional Sentence Frames</p><ul>');
        tw.frames.forEach(function (f) { body.push('<li>' + wsEsc(f) + '</li>'); });
        body.push('</ul></div>');
      }
      body.push(writeLinesHtml(8));
      if (Array.isArray(tw.checklist) && tw.checklist.length) {
        body.push('<p class="ws-sub">Self-Check Rubric</p>' + choicesHtml(tw.checklist));
      }
    } else if (kind === 'anchor_chart') {
      var ac = items[0];
      (Array.isArray(ac.sections) ? ac.sections : []).forEach(function (sec) {
        body.push('<div class="ws-card"><p class="ws-sub">' + wsEsc(sec.heading) + '</p>');
        if (sec.summary) body.push('<p>' + wsEsc(sec.summary) + '</p>');
        if (Array.isArray(sec.bullets) && sec.bullets.length) {
          body.push('<ul>');
          sec.bullets.forEach(function (b) { body.push('<li>' + wsEsc(b) + '</li>'); });
          body.push('</ul>');
        }
        if (sec.example) body.push('<p>Example: ' + wsEsc(sec.example) + '</p>');
        if (sec.takeaway) body.push('<p>Key takeaway: ' + wsEsc(sec.takeaway) + '</p>');
        body.push('</div>');
      });
      var checks = Array.isArray(ac.selfCheck) ? ac.selfCheck : [];
      if (checks.length) {
        body.push('<p class="ws-sub">Quick Self-Check</p><ol class="ws-qs">');
        checks.forEach(function (q, idx) {
          body.push('<li class="ws-q"><span>' + wsEsc(q.prompt) + '</span>');
          if (Array.isArray(q.choices) && q.choices.length) body.push(choicesHtml(q.choices));
          body.push('</li>');
          if (q.answer) keyEntries.push('Check ' + (idx + 1) + ': ' + q.answer);
        });
        body.push('</ol>');
      }
    } else if (kind === 'adventure') {
      var adv = items[0];
      (Array.isArray(adv.scenes) ? adv.scenes : []).forEach(function (sc, idx) {
        body.push('<div class="ws-card"><p class="ws-sub">Scene ' + (idx + 1) + ': ' + wsEsc(sc.title) + '</p>');
        if (sc.text) body.push('<p>' + wsEsc(sc.text) + '</p>');
        if (sc.puzzle && sc.puzzle.prompt) {
          body.push('<p class="ws-prompt">Challenge: ' + wsEsc(sc.puzzle.prompt) + '</p>');
          if (Array.isArray(sc.puzzle.choices) && sc.puzzle.choices.length) body.push(choicesHtml(sc.puzzle.choices));
          else body.push(writeLinesHtml(1));
          if (sc.puzzle.answer) keyEntries.push('Scene ' + (idx + 1) + ' (' + sc.title + '): ' + sc.puzzle.answer);
        }
        if (Array.isArray(sc.choices) && sc.choices.length) {
          body.push(choicesHtml(sc.choices.map(function (c) { return c.label || c.text || ''; }).filter(Boolean)));
        }
        body.push('</div>');
      });
    }

    if (opts.selfReflection) body.push(wsSelfReflectionHtml(true));

    if (opts.answerKey && keyEntries.length) {
      body.push('<section class="ws-key"><h2>Teacher Answer Key \u2014 ' + wsEsc(titleText) + '</h2>');
      body.push('<p class="ws-key-note">For the teacher \u2014 keep apart from the student copy.</p><ul class="ws-key-list">');
      keyEntries.forEach(function (line) { body.push('<li>' + wsEsc(line) + '</li>'); });
      body.push('</ul></section>');
    }
    body.push('</main>');

    return '<!doctype html>\n<html lang="en"' + (useCvd ? ' data-cvd-palette="okabe-ito"' : '') + '>\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n'
      + '<meta http-equiv="Content-Security-Policy" content="' + WS_CSP + '">\n'
      + '<meta name="referrer" content="no-referrer">\n'
      + '<title>' + wsEsc(titleText) + '</title>\n'
      + '<style>\n' + css + '\n</style>\n</head>\n<body>\n' + body.join('\n') + '\n</body>\n</html>\n';
  }

  var lazyScriptPromises = Object.create(null);
  function loadLocalScript(file, attr, isReady) {
    if (isReady()) return Promise.resolve(true);
    if (lazyScriptPromises[file]) return lazyScriptPromises[file];
    if (!document || typeof document.createElement !== 'function') return Promise.resolve(false);
    lazyScriptPromises[file] = new Promise(function (resolve) {
      var settled = false;
      var sc = null;
      var timer = 0;
      var finish = function () {
        if (settled) return;
        settled = true;
        if (timer) { try { window.clearTimeout(timer); } catch (_) {} timer = 0; }
        var ok = !!isReady();
        if (!ok) {
          delete lazyScriptPromises[file];
          try { if (sc && sc.parentNode) sc.parentNode.removeChild(sc); } catch (_) {}
        }
        resolve(ok);
      };
      try {
        var existing = document.querySelector && document.querySelector('script[' + attr + '="1"]');
        if (existing) {
          sc = existing;
          existing.addEventListener('load', finish);
          existing.addEventListener('error', finish);
          if (typeof window.setTimeout === 'function') timer = window.setTimeout(finish, 4000);
          return;
        }
        sc = document.createElement('script');
        sc.setAttribute('src', file);
        sc.async = true;
        sc.setAttribute(attr, '1');
        sc.onload = finish;
        sc.onerror = finish;
        if (typeof window.setTimeout === 'function') timer = window.setTimeout(finish, 12000);
        (document.head || document.documentElement || document.body).appendChild(sc);
      } catch (_) {
        finish();
      }
    });
    return lazyScriptPromises[file];
  }

  function ensureDocxTools() {
    var hasZip = function () {
      return !!(window.AlloPacketZip && typeof window.AlloPacketZip.create === 'function');
    };
    var hasDocx = function () {
      return !!(window.AlloPacketDocx
        && typeof window.AlloPacketDocx.buildGeneralHandoutDocx === 'function'
        && typeof window.AlloPacketDocx.downloadDocx === 'function');
    };
    return loadLocalScript('packets_zip.js', 'data-allo-zip', hasZip).then(function (zipOk) {
      if (!zipOk) return null;
      return loadLocalScript('packets_docx.js', 'data-allo-docx', hasDocx).then(function (docxOk) {
        return docxOk ? window.AlloPacketDocx : null;
      });
    });
  }

  function buildCompileDocxOptions(overrides) {
    var activeMode = (builtResult && builtResult.mode) || (state && state.mode) || 'practice';
    var opts = getCompilePrintOpts(Object.assign({ mode: activeMode }, overrides || {}));
    var isCheckMode = activeMode === 'probe' || activeMode === 'check';
    var glossObj = isCheckMode ? {} : parseGlossaryText(state && state.glossaryText);
    return {
      zip: window.AlloPacketZip,
      mode: activeMode,
      fontFamily: opts.font.docx,
      pageSize: opts.pageSize,
      bilingualLang: opts.bilingualLang,
      bilingual: opts.bilingual,
      homeLanguages: Array.isArray(state && state.homeLanguages) ? state.homeLanguages.slice() : [],
      bilingualGlossary: Object.keys(glossObj).length ? glossObj : undefined,
      selfReflection: opts.selfReflection
    };
  }

  function buildCompileDocxPayload(res, insp, overrides) {
    if (!res || !insp || !insp.ok || !Array.isArray(insp.items) || !insp.items.length) return null;
    var activeDocxMode = (res && res.mode) || (state && state.mode) || 'practice';
    var isCheckDocx = activeDocxMode === 'probe' || activeDocxMode === 'check';
    var opts = getCompilePrintOpts(Object.assign({ mode: activeDocxMode }, overrides || {}));
    var answerKeyOn = opts.answerKey;
    var titleText = state.title || insp.title || 'Offline Activity';
    var kind = res.kind;
    var items = insp.items;
    var sections = [];
    var keyEntries = [];

    if (opts.bilingualPacks.length) {
      sections.push({
        heading: 'Home-Language Directions',
        type: 'boxes',
        columns: 1,
        items: opts.bilingualPacks.map(function (p) {
          return { title: p.directionsHeading, detail: p.directionsText };
        }),
      });
    }

    if (kind === 'quiz' || kind === 'math_set') {
      var fmtDocxPlain = (kind === 'math_set' && compiler && typeof compiler.formatMathPlain === 'function')
        ? compiler.formatMathPlain
        : function (v) { return String(v == null ? '' : v); };
      sections.push({
        heading: kind === 'math_set' ? 'Math Problems' : 'Questions',
        directions: kind === 'math_set' ? 'Show your steps and write each answer clearly.' : 'Answer each question below.',
        type: 'questions',
        items: items.map(function (it, idx) {
          if (it.answer) keyEntries.push((kind === 'math_set' ? 'Problem ' : 'Item ') + (idx + 1) + ': ' + fmtDocxPlain(it.answer));
          var promptOut = (it.sectionLabel ? ('[' + it.sectionLabel + '] ') : '')
            + fmtDocxPlain(it.prompt || '')
            + (it.expression ? ('  ' + fmtDocxPlain(it.expression)) : '');
          return {
            prompt: promptOut,
            expression: it.expression || undefined,
            answer: it.answer || undefined,
            steps: Array.isArray(it.steps) ? it.steps : undefined,
            hint: it.hint || undefined,
            choices: Array.isArray(it.choices) && it.choices.length ? it.choices.map(fmtDocxPlain) : undefined,
            writeLines: 2,
          };
        }),
      });
    } else if (kind === 'cloze') {
      var cl = items[0];
      var blanked = (Array.isArray(cl.segments) ? cl.segments : []).map(function (seg) {
        return seg.type === 'blank' ? (' (' + (seg.blankIndex + 1) + ') ______________ ') : (seg.text || '');
      }).join('');
      var clParas = blanked.replace(/\r\n?/g, '\n').split(/\n+/).map(function (s) { return s.trim(); }).filter(Boolean);
      sections.push({
        heading: 'Fill in the Blanks',
        directions: cl.prompt || (isCheckDocx ? 'Complete each numbered blank.' : 'Complete each numbered blank using the Word Bank.'),
        type: 'cloze',
        wordBank: isCheckDocx ? [] : (Array.isArray(cl.wordBank) ? cl.wordBank.slice() : []),
        items: clParas.length ? clParas : [blanked || 'Complete the passage.'],
      });
      (Array.isArray(cl.blanks) ? cl.blanks : []).forEach(function (b, idx) {
        if (b && b.answer) keyEntries.push('Blank ' + (idx + 1) + ': ' + b.answer);
      });
    } else if (kind === 'concept_sort') {
      var cs = items[0];
      var cats = Array.isArray(cs.categories) ? cs.categories : [];
      var cards = Array.isArray(cs.cards) ? cs.cards : [];
      var catNames = Object.create(null);
      cats.forEach(function (c) { catNames[c.id] = c.label; });
      if (cats.length) {
        sections.push({
          heading: 'Categories',
          directions: cs.prompt || 'Sort each card into the matching category below.',
          type: 'boxes',
          columns: cats.length === 1 ? 1 : 2,
          items: cats.map(function (c) { return { title: c.label || '', writeLines: 4 }; }),
        });
      }
      if (cards.length) {
        sections.push({
          heading: 'Cards to Sort',
          type: 'checklist',
          items: mixForPaper(cards).map(function (cd) { return cd.text || ''; }),
        });
        cards.forEach(function (cd) { keyEntries.push((cd.text || '') + ' \u2192 ' + (catNames[cd.category] || cd.category)); });
      }
    } else if (kind === 'timeline') {
      var sq = items[0];
      var steps = Array.isArray(sq.steps) ? sq.steps : [];
      if (steps.length) {
        sections.push({
          heading: 'Sequence Order',
          directions: sq.prompt || 'Write the letter or event in order from first to last.',
          type: 'table',
          columns: ['Order', 'Event / Step'],
          rows: steps.map(function (_, idx) { return [(idx + 1) + '.', '']; }),
        });
        sections.push({
          heading: 'Events / Steps to Order',
          type: 'checklist',
          items: mixForPaper(steps).map(function (st, idx) {
            return String.fromCharCode(65 + (idx % 26)) + '. ' + (st.label ? st.label + ': ' : '') + (st.text || '');
          }),
        });
        steps.forEach(function (st, idx) {
          keyEntries.push((idx + 1) + '. ' + (st.label ? st.label + ': ' : '') + (st.text || ''));
        });
      }
    } else if (kind === 'writing') {
      var tw = items[0];
      if (tw.passage) {
        sections.push({
          heading: tw.passageTitle || 'Reading Passage',
          type: 'boxes',
          columns: 1,
          items: [{ title: tw.passageTitle || 'Source Text', detail: tw.passage }],
        });
      }
      if (Array.isArray(tw.wordBank) && tw.wordBank.length) {
        sections.push({
          heading: 'Word Bank',
          type: 'boxes',
          columns: 1,
          items: [{ title: 'Key Vocabulary', detail: tw.wordBank.join('  \u2022  ') }],
        });
      }
      if (Array.isArray(tw.frames) && tw.frames.length) {
        sections.push({
          heading: 'Optional Sentence Frames',
          type: 'checklist',
          items: tw.frames.slice(),
        });
      }
      sections.push({
        heading: 'Written Response',
        directions: tw.prompt || 'Write your response on the lines below.',
        type: 'lines',
        writeLines: 8,
      });
      if (Array.isArray(tw.checklist) && tw.checklist.length) {
        sections.push({
          heading: 'Self-Check Rubric',
          type: 'checklist',
          items: tw.checklist.slice(),
        });
      }
    } else if (kind === 'anchor_chart') {
      var ac = items[0];
      var acSecs = Array.isArray(ac.sections) ? ac.sections : [];
      if (acSecs.length) {
        sections.push({
          heading: 'Anchor Chart Study Guide',
          type: 'boxes',
          columns: acSecs.length >= 2 ? 2 : 1,
          items: acSecs.map(function (sec) {
            var details = [];
            if (sec.summary) details.push(sec.summary);
            if (Array.isArray(sec.bullets) && sec.bullets.length) details.push(sec.bullets.map(function (b) { return '\u2022 ' + b; }).join('  '));
            if (sec.example) details.push('Example: ' + sec.example);
            if (sec.takeaway) details.push('Key takeaway: ' + sec.takeaway);
            return { title: sec.heading || 'Key Concept', detail: details.join(' | ') };
          }),
        });
      }
      var checks = Array.isArray(ac.selfCheck) ? ac.selfCheck : [];
      if (checks.length) {
        sections.push({
          heading: 'Quick Self-Check',
          type: 'questions',
          items: checks.map(function (q, idx) {
            if (q.answer) keyEntries.push('Check ' + (idx + 1) + ': ' + q.answer);
            return {
              prompt: q.prompt || '',
              choices: Array.isArray(q.choices) && q.choices.length ? q.choices.slice() : undefined,
              writeLines: 2,
            };
          }),
        });
      }
    } else if (kind === 'adventure') {
      var adv = items[0];
      var scenes = Array.isArray(adv.scenes) ? adv.scenes : [];
      var sceneLabelById = Object.create(null);
      scenes.forEach(function (sc, idx) {
        if (sc && sc.id) sceneLabelById[String(sc.id)] = 'Scene ' + (idx + 1) + (sc.title ? (': ' + sc.title) : '');
      });
      if (scenes.length) {
        sections.push({
          heading: 'Adventure & Challenge Log',
          directions: 'Read each scene, solve the challenge, and check the path you choose.',
          type: 'questions',
          items: scenes.map(function (sc, idx) {
            var parts = ['Scene ' + (idx + 1) + ': ' + (sc.title || '')];
            if (sc.text) parts.push(sc.text);
            if (sc.puzzle && sc.puzzle.prompt) parts.push('Challenge: ' + sc.puzzle.prompt);
            if (sc.puzzle && sc.puzzle.answer) keyEntries.push('Scene ' + (idx + 1) + ' (' + (sc.title || '') + '): ' + sc.puzzle.answer);
            var puzzleChoices = (sc.puzzle && Array.isArray(sc.puzzle.choices) && sc.puzzle.choices.length)
              ? sc.puzzle.choices.slice()
              : [];
            var branchChoices = Array.isArray(sc.choices)
              ? sc.choices.map(function (c) {
                var lbl = String((c && (c.label || c.text)) || '').trim();
                if (!lbl) return '';
                var dest = c && (c.to || c.next || c.nextSceneId || c.target) ? String(c.to || c.next || c.nextSceneId || c.target) : '';
                var destLabel = dest ? (sceneLabelById[dest] || dest) : '';
                return destLabel ? (lbl + ' \u2192 ' + destLabel) : lbl;
              }).filter(Boolean)
              : [];
            var combinedChoices = [];
            if (puzzleChoices.length && branchChoices.length) {
              puzzleChoices.forEach(function (pc) { combinedChoices.push('Answer: ' + pc); });
              branchChoices.forEach(function (bc) { combinedChoices.push('Path: ' + bc); });
            } else if (puzzleChoices.length) {
              combinedChoices = puzzleChoices;
            } else if (branchChoices.length) {
              combinedChoices = branchChoices;
            }
            return {
              prompt: parts.join(' — '),
              choices: combinedChoices.length ? combinedChoices : undefined,
              writeLines: 2,
            };
          }),
        });
      }
    }

    if (opts.selfReflection && !isCheckDocx) {
      sections.push({
        heading: 'How did this feel?',
        type: 'boxes',
        columns: 1,
        items: [{
          title: '\u2610 Felt confident    \u2610 Needed a little help    \u2610 Want more practice',
          detail: 'One thing I noticed or want to ask:',
          writeLines: 1,
        }],
      });
    }

    var compDocxGloss = isCheckDocx ? {} : parseGlossaryText(state && state.glossaryText);
    var compDocxExamples = isCheckDocx ? [] : collectCompileWorkedExamples(res, insp);
    return {
      title: titleText,
      subtitle: KIND_LABELS[kind] || kind || '',
      kind: kind || 'compiled',
      mode: activeDocxMode,
      fontFamily: opts.font.docx,
      pageSize: opts.pageSize,
      bilingualLang: opts.bilingualLang,
      bilingual: opts.bilingual,
      homeLanguages: Array.isArray(state && state.homeLanguages) ? state.homeLanguages.slice() : [],
      bilingualGlossary: Object.keys(compDocxGloss).length ? compDocxGloss : undefined,
      workedExamples: compDocxExamples.length ? compDocxExamples : undefined,
      sections: sections,
      answerKey: keyEntries.length ? [{ heading: 'Answers', lines: keyEntries }] : [],
      answerKeyOn: answerKeyOn,
      selfReflection: opts.selfReflection,
    };
  }

  function downloadCompileWorksheetHtml() {
    if (!builtResult) buildPacket();
    var html = buildPrintableCompileHtml(builtResult, lastInspected);
    if (!html) {
      announce('Compile an activity first to download a printable worksheet.');
      return false;
    }
    var fname = fileStem(state.title, '') + '-worksheet.html';
    triggerDownload(fname, html, 'text/html;charset=utf-8');
    announce('Downloaded ' + fname + '.');
    return true;
  }

  function downloadCompileDocx() {
    if (!builtResult) buildPacket();
    var payload = buildCompileDocxPayload(builtResult, lastInspected);
    if (!payload) {
      announce('Compile an activity first to download a Word handout.');
      return Promise.resolve(false);
    }
    var btn = $('download-docx');
    if (btn) btn.disabled = true;
    announce('Preparing Word handout (.docx)...');
    return ensureDocxTools().then(function (docxLib) {
      if (!docxLib || !window.AlloPacketZip) {
        announce('Could not load the Word handout builder. Load the page again.');
        return false;
      }
      var docxOpts = buildCompileDocxOptions();
      var res = (builtResult && builtResult.kind === 'math_set' && typeof docxLib.buildVisualMathDocx === 'function')
        ? docxLib.buildVisualMathDocx({
          title: payload.title,
          subtitle: payload.subtitle,
          mode: payload.mode,
          directions: 'Show your steps and write each answer clearly.',
          items: Array.isArray(lastInspected && lastInspected.items) ? lastInspected.items : [],
          bilingualLang: payload.bilingualLang,
          homeLanguages: payload.homeLanguages,
          bilingualGlossary: payload.bilingualGlossary,
          answerKeyOn: payload.answerKeyOn,
          selfReflection: payload.selfReflection
        }, docxOpts)
        : docxLib.buildGeneralHandoutDocx(payload, docxOpts);
      if (docxLib.downloadDocx(res, window, document)) {
        announce('Downloaded ' + res.filename + '.');
        return true;
      }
      announce('This browser could not save the Word file.');
      return false;
    }).catch(function () {
      announce('Could not create the Word handout.');
      return false;
    }).then(function (ok) {
      if (btn) btn.disabled = false;
      return ok;
    });
  }

  function downloadCompileClassroomBundle() {
    if (!builtResult || builtAllowReadAloud !== Boolean(state.allowReadAloudInCheck)) buildPacket();
    if (!builtResult || !builtResult.html || !lastInspected || !lastInspected.ok) {
      announce('Compile an activity first to download a classroom bundle.');
      return Promise.resolve(false);
    }
    var btn = $('download-bundle');
    if (btn) btn.disabled = true;
    announce('Preparing classroom bundle (.zip)...');
    var finishBundle = function (docxEntry) {
      var activeZip = window.AlloPacketZip || zipLib;
      if (!activeZip || typeof activeZip.create !== 'function') {
        announce('The zip helper did not load. Load the page again.');
        return false;
      }
      try {
        var zip = activeZip.create();
        var enc = new TextEncoder();
        var studentHtml = buildPrintableCompileHtml(builtResult, lastInspected, { answerKey: false });
        var teacherHtml = buildPrintableCompileHtml(builtResult, lastInspected, { answerKey: true });
        var cOpts = getCompilePrintOpts();
        var bundleFiles = [
          { name: '01-Interactive-Packet.html', role: 'Student digital', note: 'Offline compiled student packet (open in any browser)' },
          { name: '02-Worksheet-Student.html', role: 'Student paper', note: 'Printable student worksheet (no answer key)' },
          { name: '03-Worksheet-With-Key.html', role: 'Teacher only', note: 'Printable worksheet with Teacher Answer Key' },
        ];
        zip.add('01-Interactive-Packet.html', enc.encode(builtResult.html));
        zip.add('02-Worksheet-Student.html', enc.encode(studentHtml));
        zip.add('03-Worksheet-With-Key.html', enc.encode(teacherHtml));
        if (docxEntry && docxEntry.bytes) {
          zip.add(docxEntry.name, docxEntry.bytes);
          bundleFiles.push({ name: docxEntry.name, role: 'Editable Word', note: 'Editable Word handout (.docx)' });
        }
        var isCheckBundle = !!(state && (state.mode === 'probe' || state.mode === 'check')) || !!(builtResult && (builtResult.mode === 'probe' || builtResult.mode === 'check'));
        if (!isCheckBundle && window.AlloPacketHandoff && typeof window.AlloPacketHandoff.buildCompileDiScriptHtml === 'function') {
          var compDiHtml = window.AlloPacketHandoff.buildCompileDiScriptHtml({
            title: state.title || (lastInspected && lastInspected.title) || 'Compiled Activity',
            kind: (builtResult && builtResult.kind) || (lastInspected && lastInspected.kind) || 'activity',
            mode: state.mode || 'practice',
            items: (lastInspected && Array.isArray(lastInspected.items)) ? lastInspected.items : [],
            homeLanguages: Array.isArray(state && state.homeLanguages) ? state.homeLanguages.slice() : [],
          });
          if (compDiHtml) {
            zip.add('05-Teacher-DI-Script.html', enc.encode(compDiHtml));
            bundleFiles.push({ name: '05-Teacher-DI-Script.html', role: 'Teacher script', note: 'Direct Instruction Teacher launch guide (Practice only)' });
          }
        }
        if (window.AlloPacketHandoff && typeof window.AlloPacketHandoff.buildBundleReadme === 'function') {
          zip.add('00-README.txt', enc.encode(window.AlloPacketHandoff.buildBundleReadme({
            title: state.title || 'Compiled Activity Packet',
            maker: 'AlloFlow Activity Compiler',
            mode: state.mode || 'practice',
            fontFamily: cOpts && cOpts.font ? cOpts.font.docx : '',
            pageSize: cOpts ? cOpts.pageSize : 'letter',
            homeLanguages: state && state.homeLanguages,
            stationMode: !!(state && state.stationMode),
            files: bundleFiles,
          })));
        }
        var parts = zip.finish();
        var zname = fileStem(state.title, '') + '-classroom-bundle.zip';
        triggerDownload(zname, new Blob(parts, { type: 'application/zip' }), 'application/zip');
        announce('Downloaded ' + zname + '.');
        return true;
      } catch (_) {
        announce('Could not create the classroom bundle.');
        return false;
      }
    };
    return ensureDocxTools().then(function (docxLib) {
      if (!docxLib) return finishBundle(null);
      var payload = buildCompileDocxPayload(builtResult, lastInspected);
      var docxOpts = Object.assign(buildCompileDocxOptions(), { filename: '04-Worksheet-Editable.docx' });
      var docxRes = payload
        ? ((builtResult && builtResult.kind === 'math_set' && typeof docxLib.buildVisualMathDocx === 'function')
          ? docxLib.buildVisualMathDocx({
            title: payload.title,
            subtitle: payload.subtitle,
            mode: payload.mode,
            directions: 'Show your steps and write each answer clearly.',
            items: Array.isArray(lastInspected && lastInspected.items) ? lastInspected.items : [],
            bilingualLang: payload.bilingualLang,
            homeLanguages: payload.homeLanguages,
            bilingualGlossary: payload.bilingualGlossary,
            answerKeyOn: payload.answerKeyOn,
            selfReflection: payload.selfReflection
          }, docxOpts)
          : docxLib.buildGeneralHandoutDocx(payload, docxOpts))
        : null;
      return finishBundle(docxRes ? { name: '04-Worksheet-Editable.docx', bytes: docxRes.bytes } : null);
    }).catch(function () {
      return finishBundle(null);
    }).then(function (ok) {
      if (btn) btn.disabled = false;
      return ok;
    });
  }

  window.AlloCompilePrint = {
    getPrintOpts: getCompilePrintOpts,
    buildPrintableHtml: function (overrides) { return buildPrintableCompileHtml(builtResult, lastInspected, overrides); },
    buildDocxPayload: function (overrides) { return buildCompileDocxPayload(builtResult, lastInspected, overrides); },
    buildDocxOptions: buildCompileDocxOptions,
    downloadWorksheetHtml: downloadCompileWorksheetHtml,
    downloadClassroomBundle: downloadCompileClassroomBundle
  };

  function buildPacket() {
    var prob = $('build-problem');
    var sum = $('summary');
    var making = $('making');
    if (prob) prob.hidden = true;
    if (sum) sum.hidden = true;
    drawPaperSheet(null, null);
    if (making) {
      making.hidden = false;
      $('making-line').textContent = 'Compiling your zero-network offline student packet...';
    }
    try {
      var gloss = parseGlossaryText(state.glossaryText);
      var mins = Number(state.timeMin);
      var teacherCode = String(($('f-teacher-code') && $('f-teacher-code').value) || '').trim();
      var singleName = batchNames.length === 1 ? batchNames[0] : '';
      var allowCheckReadAloud = Boolean(state.allowReadAloudInCheck);
      var effectiveChoiceBuilder = choiceBuilder && typeof choiceBuilder.buildChoicePacket === 'function'
        ? Object.assign({}, choiceBuilder, {
          buildChoicePacket: function (cfg) {
            return choiceBuilder.buildChoicePacket(Object.assign({}, cfg, {
              allowReadAloudInCheck: allowCheckReadAloud,
            }));
          },
        })
        : choiceBuilder;
      var effectiveLoader = loader && typeof loader.buildHtml === 'function'
        ? Object.assign({}, loader, {
          buildHtml: function (lesson, buildOpts) {
            if (lesson && lesson.mode === 'probe') {
              var nextLesson = Object.assign({}, lesson);
              var nextCheck = Object.assign({}, lesson.check || {});
              var nextOpts = Object.assign({}, buildOpts || {});
              if (allowCheckReadAloud) {
                nextCheck.readAloudAccommodation = true;
                nextOpts.readAloud = true;
              } else {
                delete nextCheck.readAloudAccommodation;
                nextOpts.readAloud = false;
              }
              nextLesson.check = nextCheck;
              return loader.buildHtml(nextLesson, nextOpts);
            }
            return loader.buildHtml(lesson, buildOpts);
          },
        })
        : loader;
      builtResult = compiler.compileActivityPacket({
        artifact: state.jsonText,
        kind: state.kindOverride !== 'auto' ? state.kindOverride : undefined,
        resourceIndex: Number(state.bundleResourceIndex) || 0,
        domainId: state.bundleDomainId || 'all',
        maxItems: Number(state.bundleMaxItems) || 20,
        title: state.title || undefined,
        mode: state.mode,
        form: state.form || 'Form A',
        timeLimitS: state.mode === 'probe' && mins > 0 ? Math.round(mins * 60) : null,
        teacherCode: state.mode === 'probe' && teacherCode ? teacherCode : undefined,
        allowReadAloudInCheck: allowCheckReadAloud,
        homeLanguages: state.homeLanguages.length ? state.homeLanguages.slice() : undefined,
        bilingualGlossary: (state.mode !== 'probe' && state.mode !== 'check' && Object.keys(gloss).length) ? gloss : undefined,
        stationMode: !!state.stationMode,
        qrPublicKey: String(state.qrPublicKey || '').trim() || undefined,
        learner: singleName || undefined,
        loader: effectiveLoader,
        choiceBuilder: effectiveChoiceBuilder,
        choiceAdapters: choiceAdapters,
        qrCrypto: qrCrypto,
        stationBilingual: bilingual,
      });
      builtAllowReadAloud = allowCheckReadAloud;

      if (making) making.hidden = true;
      var report = verify && typeof verify.verifyPacket === 'function' ? verify.verifyPacket(builtResult.html) : null;
      var kb = Math.max(1, Math.round(builtResult.html.length / 1024));
      var sr = builtResult.stripReport;
      var strippedTotal = sr.promptFieldsStripped.length + sr.urlsStripped + sr.emailsStripped + sr.htmlTagsStripped;
      var facts = (KIND_LABELS[builtResult.kind] || builtResult.kind) + ' (' + builtResult.unitCount + ' items/parts, '
        + (builtResult.mode === 'probe' ? 'Check mode' : 'Practice mode') + ', ' + kb + ' KB). '
        + (strippedTotal > 0 ? 'Stripped ' + strippedTotal + ' external/metadata item(s). ' : '')
        + (report && report.result === 'closed' ? 'Verified offline: 0 network connections.' : 'Ready to save.');
      if ($('summary-facts')) $('summary-facts').textContent = facts;
      sizeWarning(builtResult.html.length);
      if (sum) sum.hidden = false;

      if (previewUrl) { try { URL.revokeObjectURL(previewUrl); } catch (_) {} previewUrl = ''; }
      if (typeof Blob !== 'undefined' && typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
        previewUrl = URL.createObjectURL(new Blob([builtResult.html], { type: 'text/html;charset=utf-8' }));
        var tryLink = $('try');
        if (tryLink) {
          tryLink.href = 'packets-try.html#' + previewUrl;
          tryLink.hidden = false;
        }
        var ho = window.AlloPacketHandoff || handoff;
        if (ho && typeof ho.hostPreview === 'function') {
          if (previewSession && typeof previewSession.update === 'function') {
            previewSession.update({ url: previewUrl, html: builtResult.html });
          } else {
            previewSession = ho.hostPreview({ url: previewUrl, html: builtResult.html });
          }
        }
      }
      if ($('save')) $('save').hidden = false;
      var actionsRow = document.querySelector('#step-3 .actions-file');
      var hoPl = window.AlloPacketHandoff || handoff;
      if (actionsRow && hoPl && typeof hoPl.mountAddToPlaylistButton === 'function') {
        var plBtn = hoPl.mountAddToPlaylistButton(actionsRow, function () {
          if (!builtResult || !builtResult.html) return null;
          return {
            name: fileStem(state.title, '') + '.html',
            bytes: toArrayBuffer(null, builtResult.html),
          };
        });
        if (plBtn) plBtn.hidden = false;
      }
      if (actionsRow && hoPl && typeof hoPl.renderReadinessBar === 'function') {
        var byteLen = (builtResult && typeof builtResult.bytes === 'number' && builtResult.bytes > 0)
          ? builtResult.bytes
          : (builtResult && builtResult.html
            ? (typeof TextEncoder === 'function' ? new TextEncoder().encode(builtResult.html).length : builtResult.html.length)
            : 0);
        var modeChip = builtResult && builtResult.mode === 'probe' ? 'Check' : 'Practice';
        var itemCount = builtResult && typeof builtResult.unitCount === 'number' ? builtResult.unitCount : 0;
        var extraChip = itemCount
          ? (itemCount + ' ' + (itemCount === 1 ? 'item' : 'items') + ' \u00b7 ' + modeChip)
          : modeChip;
        hoPl.renderReadinessBar(actionsRow, {
          bytes: byteLen,
          extra: extraChip,
          homeLanguages: state.homeLanguages,
          stationMode: !!state.stationMode,
          qrSealed: !!(state.qrPublicKey && state.qrPublicKey.trim()),
        });
      }
      renderSummaryRows();
      mountCompileCopyButton();
      drawPaperSheet(builtResult, lastInspected);
      if ($('making-said')) $('making-said').textContent = 'The offline packet is ready.';
      announce('Built compiled offline packet: ' + (state.title || builtResult.title || 'Offline Activity') + '.');
    } catch (err) {
      if (making) making.hidden = true;
      buildProblem(err);
    }
  }

  function formatCompileSummaryText() {
    if (!builtResult) return '';
    var sr = builtResult.stripReport || { promptFieldsStripped: [], urlsStripped: 0, externalImagesConverted: 0 };
    var kb = Math.max(1, Math.round((builtResult.html ? builtResult.html.length : 0) / 1024));
    var lines = [];
    lines.push('AlloFlow Compiled Offline Packet \u2014 ' + (state.title || builtResult.title || 'Offline Activity'));
    lines.push('Activity: ' + (KIND_LABELS[builtResult.kind] || builtResult.kind) + ' (' + builtResult.unitCount + ' items/parts)');
    lines.push('Mode: ' + (builtResult.mode === 'probe' ? 'Check (scrambled answers, one try)' : 'Practice / exploration'));
    lines.push('File size: ~' + kb + ' KB (single offline .html, 0 network connections)');
    lines.push('Sanitizer: ' + (sr.promptFieldsStripped ? sr.promptFieldsStripped.length : 0) + ' prompt/model fields stripped, ' + (sr.urlsStripped || 0) + ' web addresses stripped, ' + (sr.externalImagesConverted || 0) + ' external images converted');
    var isCheckSummary = builtResult.mode === 'probe' || builtResult.mode === 'check';
    var glossN = isCheckSummary ? 0 : Object.keys(parseGlossaryText(state.glossaryText)).length;
    lines.push('Languages: ' + (state.homeLanguages.length ? ('English + ' + state.homeLanguages.join(', ').toUpperCase()) : 'English') + (glossN ? (' \u00b7 Glossary: ' + glossN + (glossN === 1 ? ' term' : ' terms')) : ''));
    if (isCheckSummary) {
      lines.push('Check integrity: hints, worked examples, and bilingual glossary omitted in Check mode.');
    } else {
      var exList = collectCompileWorkedExamples(builtResult, lastInspected);
      if (exList.length) {
        lines.push('Scaffolds: ' + exList.length + (exList.length === 1 ? ' worked example' : ' worked examples') + ' included in Practice mode.');
      }
    }
    lines.push('Options: ' + (state.stationMode ? 'Station Mode on' : 'Standard') + (String(state.qrPublicKey || '').trim() ? ' + Sealed QR enabled' : ''));
    return lines.join('\n');
  }

  function mountCompileCopyButton() {
    var dl = $('summary-rows');
    if (!dl || !dl.parentNode || $('compile-copy-summary')) return;
    var wrap = el('p', 'row');
    wrap.id = 'compile-copy-row';
    var btn = el('button', 'btn btn-text btn-small', 'Copy compile summary');
    btn.type = 'button';
    btn.id = 'compile-copy-summary';
    btn.setAttribute('data-copy-compile-summary', '1');
    var said = el('span', 'hint', '');
    said.id = 'compile-copy-said';
    said.setAttribute('role', 'status');
    btn.addEventListener('click', function () {
      var text = formatCompileSummaryText();
      if (!text) return;
      var onCopied = function () {
        btn.textContent = 'Copied';
        window.setTimeout(function () { btn.textContent = 'Copy compile summary'; }, 2000);
        said.textContent = 'Copied compile summary to clipboard.';
        announce('Copied compile summary to clipboard.');
      };
      var onFail = function () {
        said.textContent = 'Could not copy compile summary on this browser.';
      };
      var sh = studioHelpers();
      if (sh && typeof sh.copyTextSafe === 'function') {
        sh.copyTextSafe(text, document, window, { onOk: onCopied, onFail: onFail });
        return;
      }
      var execFallback = function () {
        var prevFocus = document && document.activeElement;
        var ta = null;
        var ok = false;
        try {
          if (document.body && typeof document.execCommand === 'function') {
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
        onFail();
      };
      try {
        if (window.navigator && window.navigator.clipboard && typeof window.navigator.clipboard.writeText === 'function') {
          window.navigator.clipboard.writeText(text).then(onCopied, execFallback);
        } else {
          execFallback();
        }
      } catch (_) { execFallback(); }
    });
    wrap.appendChild(btn);
    wrap.appendChild(said);
    dl.parentNode.insertBefore(wrap, dl.nextSibling);
  }

  function renderSummaryRows() {
    var dl = $('summary-rows');
    if (!dl || !builtResult) return;
    dl.textContent = '';
    var sr = builtResult.stripReport;
    var rows = [
      ['Compiled activity', KIND_LABELS[builtResult.kind] || builtResult.kind],
      ['Mode', builtResult.mode === 'probe' ? 'Check (scrambled answers, one try)' : 'Practice / exploration'],
    ];
    if (builtResult.mode === 'probe') {
      rows.push(['Read aloud (Check)', state.allowReadAloudInCheck ? 'Allowed (accommodation recorded in results)' : 'Off']);
    }
    rows.push(
      ['Items / parts', String(builtResult.unitCount)],
      ['Sanitizer strip summary', sr.promptFieldsStripped.length + ' prompt/model fields, ' + sr.urlsStripped + ' web addresses, ' + sr.externalImagesConverted + ' external images converted'],
      ['Languages', state.homeLanguages.length ? 'English + ' + state.homeLanguages.join(', ').toUpperCase() : 'English'],
      ['Station Mode & Sealed QR', (state.stationMode ? 'Station Mode on' : 'Standard') + (String(state.qrPublicKey || '').trim() ? ' + Sealed QR enabled' : '')]
    );
    rows.forEach(function (pair) {
      dl.appendChild(el('dt', '', pair[0]));
      dl.appendChild(el('dd', '', pair[1]));
    });
  }

  function fileStem(title, learner) {
    var base = String(title || 'offline-activity').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 48) || 'offline-activity';
    var who = String(learner || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 24);
    return who ? (base + '__' + who) : base;
  }

  // Step 3 helpers shared with the other newer makers (packets_handoff.js): a plain message when the file cannot be
  // made or saved, the same large-file warning the older makers show, and the "Show QR code at end" switch. The
  // switch fills the Sealed QR box in step 2 and the box is what goes into the file, so the two cannot disagree.
  var CANNOT_SAVE_SAID = 'This browser cannot save files from a page. Open this page in Chrome, Edge, Firefox or Safari.';
  function buildProblem(err, said) {
    var ho = window.AlloPacketHandoff;
    if (ho && typeof ho.showBuildProblem === 'function') { ho.showBuildProblem(document, err, said); return; }
    if ($('build-problem')) $('build-problem').hidden = false;
    if ($('build-problem-text')) $('build-problem-text').textContent = said || 'The file could not be made. Press Try again.';
  }
  function sizeWarning(bytes) {
    var ho = window.AlloPacketHandoff;
    if (ho && typeof ho.showSizeWarning === 'function') ho.showSizeWarning(document, bytes);
  }
  function syncQrSwitch() {
    var ho = window.AlloPacketHandoff;
    if (!ho || ho.QR_SWITCH_LINKS_BOX !== true || typeof ho.mountStep3AutoQrToggle !== 'function' || !$('batch') || !$('f-qr-key')) return;
    var sw = ho.mountStep3AutoQrToggle($('batch'), {
      qrCrypto: window.AlloPacketQrCrypto,
      input: $('f-qr-key'),
      onChange: function () { if (currentStep === 3) buildPacket(); },
    });
    if (sw && typeof sw.sync === 'function') sw.sync(String((state && state.qrPublicKey) || ''));
  }

  function triggerDownload(name, content, mime) {
    var ho = window.AlloPacketHandoff;
    if (ho && typeof ho.startDownload === 'function') {
      if (!ho.startDownload(document, content, name, mime)) throw new Error(CANNOT_SAVE_SAID);
      return;
    }
    var sh = studioHelpers();
    if (sh && typeof sh.downloadBlob === 'function' && window.URL && typeof window.URL.createObjectURL === 'function') {
      if (!sh.downloadBlob(document, window, name, content, mime, { revokeMs: 60000 })) throw new Error(CANNOT_SAVE_SAID);
      return;
    }
    var blob = content instanceof Blob ? content : new Blob([content], { type: mime });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = name;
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

  function parseBatchNames(raw) {
    var seen = Object.create(null);
    return String(raw || '').split(/\r?\n/).map(function (s) { return s.trim().slice(0, 60); }).filter(function (s) {
      if (!s) return false;
      var k = s.toLowerCase();
      if (seen[k]) return false;
      seen[k] = true;
      return true;
    }).slice(0, 40);
  }

  function updateBatchUi() {
    var ta = $('f-batch-names');
    if (!ta) return;
    batchNames = parseBatchNames(ta.value);
    var said = $('batch-said');
    var btn = $('batch-make');
    if (batchNames.length === 0) {
      if (said) said.textContent = '';
      if (btn) btn.hidden = true;
    } else if (batchNames.length === 1) {
      if (said) said.textContent = '1 code name (' + batchNames[0] + ') will be placed inside the saved packet file.';
      if (btn) btn.hidden = true;
    } else {
      if (said) said.textContent = batchNames.length + ' student files ready to package in one .zip.';
      if (btn) btn.hidden = false;
    }
    if (currentStep === 3 && builtResult) buildPacket();
  }

  function goStep(step, focusHeading) {
    if (step >= 2) {
      var err1 = validateStep1();
      if (err1) {
        if ($('step-1-problem')) $('step-1-problem').textContent = err1;
        step = 1;
      } else if ($('step-1-problem')) {
        $('step-1-problem').textContent = '';
      }
    }
    if (step >= 3) {
      var err2 = validateStep2();
      if (err2) {
        if ($('step-2-problem')) $('step-2-problem').textContent = err2;
        step = 2;
      } else if ($('step-2-problem')) {
        $('step-2-problem').textContent = '';
      }
    }
    currentStep = step;
    syncQrSwitch();
    [1, 2, 3].forEach(function (n) {
      var sec = $('step-' + n);
      if (sec) sec.hidden = n !== step;
      var tab = document.querySelector('.step-tab[data-go="' + n + '"]');
      if (tab) {
        if (n === step) tab.setAttribute('aria-current', 'step');
        else tab.removeAttribute('aria-current');
      }
    });
    if (step === 1) {
      drawSamples();
      if ($('f-json')) $('f-json').value = state.jsonText || '';
      inspectLive();
    }
    if (step === 2) syncStep2();
    if (step === 3) {
      if ($('f-title')) $('f-title').value = state.title || (lastInspected && lastInspected.title) || 'Offline Activity';
      buildPacket();
    }
    if (focusHeading) {
      scrollIntoViewRespectingMotion($('step-' + step), { block: 'start' });
      var h = $('step-' + step + '-title');
      if (h && typeof h.focus === 'function') h.focus();
    }
  }

  function loadJsonFile(file) {
    if (!file) return;
    if (typeof file.size === 'number' && !fileWithinLimit(file, 10 * 1024 * 1024)) {
      announce('That JSON file is over 10 MB. Choose a smaller activity JSON file.');
      return;
    }
    var reader = new FileReader();
    reader.onerror = function () {
      announce('Could not read that JSON file. Check file permissions and try again.');
    };
    reader.onload = function () {
      state.sampleId = '';
      state.kindOverride = 'auto';
      state.bundleResourceIndex = 0;
      state.bundleDomainId = 'all';
      state.jsonText = String(reader.result || '');
      if ($('f-json')) $('f-json').value = state.jsonText;
      var insp = inspectLive();
      if (insp.ok) state.title = insp.title;
      remember();
      drawSamples();
      announce('Loaded JSON file: ' + (file.name || 'activity.json'));
    };
    reader.readAsText(file);
  }

  var reopenPending = null;

  function decodeBytes(bytes) {
    if (typeof bytes === 'string') return bytes;
    var u8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
    if (typeof TextDecoder === 'function') return new TextDecoder('utf-8').decode(u8);
    var out = '';
    for (var i = 0; i < u8.length; i++) out += String.fromCharCode(u8[i]);
    return out;
  }

  function toArrayBuffer(bytes, fallbackText) {
    if (bytes instanceof ArrayBuffer) return bytes;
    if (bytes instanceof Uint8Array) return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
    if (typeof TextEncoder === 'function') return new TextEncoder().encode(String(fallbackText || '')).buffer;
    return null;
  }

  function handleReopenText(text, fileName, rawBytes) {
    var verifyCore = window.AlloPacketVerify || verify;
    var res = compiler.readCompiledPacket(text, verifyCore);
    var note = $('reopen-note');
    var line = $('reopen-line');
    var list = $('reopen-list');
    var link = $('reopen-page');
    if (!res.ok) {
      var ho = window.AlloPacketHandoff || handoff;
      var owner = ho && typeof ho.ownerPage === 'function' ? ho.ownerPage(rawBytes || text, verifyCore) : null;
      var targetPage = (owner && owner.href !== 'packets-compile.html') ? owner : null;
      var buf = targetPage ? toArrayBuffer(rawBytes, text) : null;
      if (targetPage && targetPage.href && targetPage.href !== 'packets.html' && buf) {
        reopenPending = {
          file: { name: String(fileName || 'packet.html').slice(0, 120), bytes: buf },
          href: targetPage.href,
          hash: targetPage.hash || (targetPage.href === 'packets-results.html' ? ((ho && ho.RESULTS_HASH) || '#import-results') : ((ho && ho.HASH) || '#open-file')),
        };
      } else {
        reopenPending = null;
      }
      if (line) line.textContent = res.error || 'Could not open that file as a compiled packet.';
      if (list) list.textContent = '';
      if (link) {
        if (targetPage && targetPage.href) {
          link.href = targetPage.href;
          link.textContent = 'Open ' + (targetPage.name || 'that page');
          link.hidden = false;
        } else {
          link.hidden = true;
        }
      }
      if (note) { note.hidden = false; note.focus(); }
      return;
    }
    reopenPending = null;
    if (link) link.hidden = true;
    var reopenParts = verifyCore && typeof verifyCore.readParts === 'function' ? verifyCore.readParts(text) : null;
    var reopenReadAloud = !!(reopenParts && reopenParts.manifest && reopenParts.manifest.check && reopenParts.manifest.check.readAloudAccommodation === true);
    state = {
      sampleId: '',
      jsonText: res.artifact ? JSON.stringify(res.artifact, null, 2) : '',
      kindOverride: res.kind || 'auto',
      bundleResourceIndex: 0,
      bundleDomainId: 'all',
      bundleMaxItems: 20,
      title: res.title,
      mode: res.mode,
      form: res.form || 'Form A',
      timeMin: res.timeLimitS ? String(Math.round(res.timeLimitS / 60)) : '',
      allowReadAloudInCheck: reopenReadAloud,
      homeLanguages: res.homeLanguages || [],
      glossaryText: formatGlossaryText(res.bilingualGlossary),
      stationMode: !!res.stationMode,
      qrPublicKey: res.qrPublicKey || '',
      wsFont: state ? wsNormalizeFontFamily(state.wsFont) : 'arial',
      wsPageSize: state ? wsNormalizePageSize(state.wsPageSize) : 'letter',
      wsReflection: state ? !!state.wsReflection : false,
      cvdPalette: state ? !!state.cvdPalette : false,
    };
    if ($('f-batch-names')) $('f-batch-names').value = res.learner || '';
    batchNames = parseBatchNames(res.learner || '');
    if ($('f-teacher-code')) $('f-teacher-code').value = '';
    remember();
    if (line) line.textContent = 'Loaded "' + state.title + '" (' + (KIND_LABELS[res.kind] || res.kind) + ').';
    if (list) {
      list.textContent = '';
      (res.notes || []).forEach(function (n) { list.appendChild(el('li', '', n)); });
    }
    if (note) note.hidden = false;
    goStep(2, false);
    announce('Loaded existing compiled packet: ' + state.title);
  }

  function handleReopenFile(file) {
    if (!file) return;
    if (typeof file.size === 'number' && !fileWithinLimit(file, 10 * 1024 * 1024)) {
      reopenPending = null;
      if ($('reopen-line')) $('reopen-line').textContent = 'That packet file is over 10 MB. Choose a smaller compiled packet HTML file.';
      if ($('reopen-list')) $('reopen-list').textContent = '';
      if ($('reopen-page')) $('reopen-page').hidden = true;
      if ($('reopen-note')) $('reopen-note').hidden = false;
      announce('That packet file is over 10 MB. Choose a smaller compiled packet HTML file.');
      return;
    }
    if (typeof file.text === 'function') {
      file.text().then(function (txt) {
        handleReopenText(String(txt || ''), file.name, null);
      }, function () {});
      return;
    }
    var reader = new FileReader();
    reader.onerror = function () {
      reopenPending = null;
      if ($('reopen-line')) $('reopen-line').textContent = 'Could not read that packet file. Check file permissions and try again.';
      if ($('reopen-list')) $('reopen-list').textContent = '';
      if ($('reopen-page')) $('reopen-page').hidden = true;
      if ($('reopen-note')) { $('reopen-note').hidden = false; $('reopen-note').focus(); }
      announce('Could not read that packet file.');
    };
    reader.onload = function () {
      handleReopenText(String(reader.result || ''), file.name, null);
    };
    reader.readAsText(file);
  }

  function checkHandoffDraft() {
    var ho = window.AlloPacketHandoff || handoff;
    var sh = window.AlloStudioHelpers || window.AlloPacketStudioHelpers || null;
    var hash = window.location ? String(window.location.hash || '') : '';
    var cKind = '', cScript = false, cLearners = [];
    if (sh && typeof sh.parseLearnersHash === 'function') {
      cLearners = sh.parseLearnersHash(hash);
    }
    if (hash && hash.charAt(0) === '#') {
      hash.slice(1).split('&').forEach(function (seg) {
        var low = String(seg || '').trim().toLowerCase();
        if (low === 'check-mode') cKind = 'check';
        else if (low === 'practice-mode' && cKind !== 'check') cKind = 'practice';
        else if (low === 'script=1') cScript = true;
      });
    }
    if (cLearners.length) {
      if (sh && typeof sh.mountLearnersRibbon === 'function') {
        sh.mountLearnersRibbon(document, { learners: cLearners, label: 'Small-group learners' });
      }
      if ($('f-batch-names') && !String($('f-batch-names').value || '').trim()) {
        $('f-batch-names').value = cLearners.join('\n');
        updateBatchUi();
      }
      try {
        if (window.history && typeof window.history.replaceState === 'function') {
          window.history.replaceState(null, '', window.location.pathname + window.location.search);
        }
      } catch (_) {}
    }
    if (cKind || cScript) {
      try {
        if (window.history && typeof window.history.replaceState === 'function') {
          window.history.replaceState(null, '', window.location.pathname + window.location.search);
        }
      } catch (_) {}
      if (cKind === 'check') {
        state.mode = (lastInspected && lastInspected.ok && lastInspected.checkCapable) ? 'probe' : 'practice';
        remember();
        syncModeUi();
        return;
      }
      if (cKind === 'practice') {
        state.mode = 'practice';
        remember();
        syncModeUi();
      }
      var isChkHash = !!(state && (state.mode === 'probe' || state.mode === 'check'));
      if (cScript && !isChkHash) {
        goStep(3, false);
        if ($('view-di-script') && !$('view-di-script').hidden) $('view-di-script').click();
      }
      return;
    }
    if (!ho) return;
    if (hash === (ho.DRAFT_HASH || '#import-draft') && typeof ho.takeDraft === 'function') {
      ho.takeDraft().then(function (draft) {
        if (!draft || typeof draft !== 'object') return;
        var payload = (draft.artifact && typeof draft.artifact === 'object') ? draft.artifact : draft;
        state.sampleId = '';
        state.kindOverride = 'auto';
        state.bundleResourceIndex = 0;
        state.bundleDomainId = 'all';
        state.jsonText = JSON.stringify(payload, null, 2);
        var insp = inspectLive();
        if (insp.ok) state.title = draft.title || insp.title;
        remember();
        if ($('import-banner') && $('import-banner-text')) {
          $('import-banner-text').textContent = 'Imported activity draft: "' + (state.title || 'Activity') + '". Review the strip report below.';
          $('import-banner').hidden = false;
        }
        try {
          if (window.history && typeof window.history.replaceState === 'function') {
            window.history.replaceState(null, '', window.location.pathname + window.location.search);
          }
        } catch (_) {}
        goStep(insp.ok ? 2 : 1, false);
      }, function () {});
    } else if (hash === (ho.HASH || '#open-file') && typeof ho.take === 'function') {
      try {
        if (window.history && typeof window.history.replaceState === 'function') {
          window.history.replaceState(null, '', window.location.pathname + window.location.search);
        }
      } catch (_) {}
      ho.take().then(function (file) {
        if (file && file.bytes) {
          var wantHandedScript = file.openScript === true;
          handleReopenText(decodeBytes(file.bytes), file.name, file.bytes);
          var isChkReopen = !!(state && (state.mode === 'probe' || state.mode === 'check'));
          if (wantHandedScript && !isChkReopen && lastInspected) {
            goStep(3, false);
            if ($('view-di-script') && !$('view-di-script').hidden) $('view-di-script').click();
          }
        }
      }, function () {});
    }
  }

  var initialized = false;
  function init() {
    if (initialized) return;
    initialized = true;
    if (!loader || !compiler) {
      if ($('loading')) $('loading').hidden = true;
      if ($('load-problem')) $('load-problem').hidden = false;
      return;
    }

    state = recall();
    ensureSrStatus();
    var helper = window.AlloPacketTeacherDrafts;
    if (helper) drafts = helper.stateEditor({
      editor: 'compile', initial: defaultState(), get: function () { return state; },
      fields: 'f-paper-comp-key',
      note: 'Pasted source text is included. Remove private details before saving.',
      validate: function (s, media, auto) {
        helper.check(!auto || s.jsonText.length <= 200000, 'The pasted activity is too large for automatic saving. Choose Save Complete Draft.');
        helper.check(!/"(?:teacher(?:Code|Password|Pin)|learner(?:Id|Code|Name)?|student(?:Id|Code|Name)|roster|accessToken|secretKey|mailbox)"\s*:/i.test(s.jsonText)
          && !/alloflow-(?:take-home-(?:result|submission)|packets-(?:class|lesson-draft))|#practice=|AFSK1\./i.test(s.jsonText),
          'Remove private fields, class information and credentials from the pasted activity before saving.');
        return true;
      },
      apply: function (next, startup) {
        state = next;
        if (startup) return;
        builtResult = null;
        batchNames = [];
        drawBilingualPills();
        syncPrintOptionControls();
        goStep(1, true);
      }
    });
    if (drafts) drafts.loadLocal();
    syncPrintOptionControls();
    drawBilingualPills();
    if ($('loading')) $('loading').hidden = true;
    if ($('reopen')) $('reopen').hidden = false;
    mountCvdPaletteToggle();

    var stepTabs = document.querySelectorAll('.step-tab');
    stepTabs.forEach(function (tab, idx) {
      tab.addEventListener('click', function () { goStep(Number(tab.getAttribute('data-go')) || 1, true); });
      tab.addEventListener('keydown', function (ev) {
        if (ev.key !== 'ArrowRight' && ev.key !== 'ArrowLeft' && ev.key !== 'Home' && ev.key !== 'End') return;
        ev.preventDefault();
        var targetIdx = ev.key === 'Home' ? 0 : ev.key === 'End' ? stepTabs.length - 1 : (idx + (ev.key === 'ArrowRight' ? 1 : -1) + stepTabs.length) % stepTabs.length;
        if (stepTabs[targetIdx] && typeof stepTabs[targetIdx].focus === 'function') stepTabs[targetIdx].focus();
      });
    });

    if ($('f-json')) $('f-json').addEventListener('input', function () {
      state.sampleId = '';
      state.bundleResourceIndex = 0;
      state.bundleDomainId = 'all';
      state.jsonText = $('f-json').value;
      var insp = inspectLive();
      if (insp.ok) state.title = insp.title;
      remember();
      drawSamples();
    });
    if ($('f-bundle-resource')) $('f-bundle-resource').addEventListener('change', function () {
      state.bundleResourceIndex = Math.max(0, Number($('f-bundle-resource').value) || 0);
      state.kindOverride = 'auto';
      var insp = inspectLive();
      if (insp.ok) state.title = insp.title;
      remember();
    });
    if ($('f-bundle-domain')) $('f-bundle-domain').addEventListener('change', function () {
      state.bundleDomainId = $('f-bundle-domain').value || 'all';
      var insp = inspectLive();
      if (insp.ok) state.title = insp.title;
      remember();
    });
    if ($('f-bundle-limit')) $('f-bundle-limit').addEventListener('change', function () {
      state.bundleMaxItems = Math.max(1, Math.min(30, Number($('f-bundle-limit').value) || 20));
      var insp = inspectLive();
      if (insp.ok) state.title = insp.title;
      remember();
    });

    if ($('json-choose') && $('json-file')) {
      $('json-choose').addEventListener('click', function () { $('json-file').click(); });
      $('json-file').addEventListener('change', function () {
        var f = $('json-file').files && $('json-file').files[0];
        $('json-file').value = '';
        if (f) loadJsonFile(f);
      });
    }
    if ($('json-drop')) {
      $('json-drop').addEventListener('dragover', function (e) { e.preventDefault(); $('json-drop').classList.add('is-over'); });
      $('json-drop').addEventListener('dragleave', function () { $('json-drop').classList.remove('is-over'); });
      $('json-drop').addEventListener('drop', function (e) {
        e.preventDefault();
        $('json-drop').classList.remove('is-over');
        var f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
        if (f) loadJsonFile(f);
      });
    }

    if ($('next-1')) $('next-1').addEventListener('click', function () { goStep(2, true); });

    if ($('f-kind-override')) $('f-kind-override').addEventListener('change', function () {
      state.kindOverride = $('f-kind-override').value;
      remember();
      syncStep2();
      announce('Selected compiler: ' + (KIND_LABELS[state.kindOverride] || 'Auto-detect') + '.');
    });
    if ($('f-step2-title')) $('f-step2-title').addEventListener('input', function () {
      state.title = $('f-step2-title').value.trim().slice(0, 80);
      remember();
    });
    document.querySelectorAll('input[name="mode"]').forEach(function (r) {
      r.addEventListener('change', function () {
        if (r.checked) {
          state.mode = r.value === 'probe' ? 'probe' : 'practice';
          remember();
          syncModeUi();
        }
      });
    });
    if ($('f-form')) $('f-form').addEventListener('input', function () { state.form = $('f-form').value.trim().slice(0, 40) || 'Form A'; remember(); });
    if ($('f-time-min')) $('f-time-min').addEventListener('input', function () { state.timeMin = $('f-time-min').value; remember(); });
    if ($('f-check-read-aloud')) $('f-check-read-aloud').addEventListener('change', function () {
      state.allowReadAloudInCheck = !!$('f-check-read-aloud').checked;
      remember();
      if (currentStep === 3 && builtResult) buildPacket();
    });
    if ($('f-glossary')) $('f-glossary').addEventListener('input', function () { state.glossaryText = $('f-glossary').value; remember(); updateSupportsNow(); });
    if ($('f-station-mode')) $('f-station-mode').addEventListener('change', function () { state.stationMode = $('f-station-mode').checked; remember(); updateSupportsNow(); });
    if ($('f-qr-key')) $('f-qr-key').addEventListener('input', function () { state.qrPublicKey = $('f-qr-key').value.trim(); remember(); updateSupportsNow(); });

    if ($('back-2')) $('back-2').addEventListener('click', function () { goStep(1, true); });
    if ($('next-2')) $('next-2').addEventListener('click', function () { goStep(3, true); });

    if ($('back-3')) $('back-3').addEventListener('click', function () { goStep(2, true); });
    if ($('fix-choices')) $('fix-choices').addEventListener('click', function () { goStep(2, true); });
    if ($('retry')) $('retry').addEventListener('click', buildPacket);
    if ($('f-title')) $('f-title').addEventListener('input', function () {
      state.title = $('f-title').value.trim().slice(0, 80) || 'Offline Activity';
      remember();
      buildPacket();
    });
    if ($('save')) $('save').addEventListener('click', function () {
      if (!builtResult) return;
      var who = batchNames.length === 1 ? batchNames[0] : '';
      try {
        triggerDownload(fileStem(state.title, who) + '.html', builtResult.html, 'text/html;charset=utf-8');
      } catch (_) {
        if ($('after-save')) $('after-save').hidden = true;
        buildProblem(null, CANNOT_SAVE_SAID);
        announce(CANNOT_SAVE_SAID);
        return;
      }
      if ($('after-save')) { $('after-save').hidden = false; $('after-save').focus(); }
      announce('Saved ' + fileStem(state.title, who) + '.html.');
    });

    var paperFold = $('paper-comp-fold');
    if (paperFold) {
      paperFold.addEventListener('toggle', function () {
        var sheet = $('paper-comp-sheet');
        if (sheet) sheet.hidden = !(paperFold.open && sheet.getAttribute('data-ready') === '1');
      });
    }
    var paperKey = $('f-paper-comp-key');
    if (paperKey) {
      paperKey.addEventListener('change', function () {
        if (builtResult && lastInspected) drawPaperSheet(builtResult, lastInspected);
      });
    }
    var onPrintOptChange = function () {
      if ($('f-ws-font')) state.wsFont = wsNormalizeFontFamily($('f-ws-font').value);
      if ($('f-ws-page-size')) state.wsPageSize = wsNormalizePageSize($('f-ws-page-size').value);
      if ($('f-ws-reflection')) state.wsReflection = !!$('f-ws-reflection').checked;
      remember();
      if (builtResult && lastInspected) drawPaperSheet(builtResult, lastInspected);
    };
    if ($('f-ws-font')) $('f-ws-font').addEventListener('change', onPrintOptChange);
    if ($('f-ws-page-size')) $('f-ws-page-size').addEventListener('change', onPrintOptChange);
    if ($('f-ws-reflection')) $('f-ws-reflection').addEventListener('change', onPrintOptChange);
    var paperBtn = $('print-paper-comp');
    if (paperBtn) {
      paperBtn.addEventListener('click', function () {
        if (!builtResult) buildPacket();
        var sheet = $('paper-comp-sheet');
        if (!sheet || sheet.getAttribute('data-ready') !== '1') return;
        if (paperFold) paperFold.open = true;
        sheet.hidden = false;
        announce('Opening print dialog for the compiled paper worksheet.');
        try { window.print(); } catch (_) {}
      });
    }
    var wsBtn = $('download-worksheet');
    if (wsBtn) {
      wsBtn.addEventListener('click', function () { downloadCompileWorksheetHtml(); });
    }
    var viewCompDiBtn = $('view-di-script');
    if (viewCompDiBtn) {
      viewCompDiBtn.addEventListener('click', function () {
        if (!builtResult) buildPacket();
        var isChk = !!(state && (state.mode === 'probe' || state.mode === 'check')) || !!(builtResult && (builtResult.mode === 'probe' || builtResult.mode === 'check'));
        if (isChk || !builtResult || !lastInspected) return;
        var ho = window.AlloPacketHandoff;
        var payload = {
          title: state.title || lastInspected.title || 'Compiled Activity',
          kind: builtResult.kind || lastInspected.kind || 'activity',
          mode: state.mode || 'practice',
          items: Array.isArray(lastInspected.items) ? lastInspected.items : [],
          homeLanguages: Array.isArray(state && state.homeLanguages) ? state.homeLanguages.slice() : [],
        };
        var openWith = function (pc) {
          if (pc && typeof pc.openCompileDiScript === 'function') { pc.openCompileDiScript(payload); return true; }
          return false;
        };
        if (openWith(window.AlloPacketPrintCards)) return;
        if (ho && typeof ho.ensurePrintCards === 'function') {
          ho.ensurePrintCards(document, window).then(function (pc) {
            if (!openWith(pc) && $('download-di-script')) $('download-di-script').click();
          }, function () {
            if ($('download-di-script')) $('download-di-script').click();
          });
        } else if ($('download-di-script')) {
          $('download-di-script').click();
        }
      });
    }
    var dlCompDiBtn = $('download-di-script');
    if (dlCompDiBtn) {
      dlCompDiBtn.addEventListener('click', function () {
        if (!builtResult) buildPacket();
        var isChk = !!(state && (state.mode === 'probe' || state.mode === 'check')) || !!(builtResult && (builtResult.mode === 'probe' || builtResult.mode === 'check'));
        if (isChk || !builtResult || !lastInspected) return;
        var ho = window.AlloPacketHandoff;
        if (!ho || typeof ho.buildCompileDiScriptHtml !== 'function') return;
        var html = ho.buildCompileDiScriptHtml({
          title: state.title || lastInspected.title || 'Compiled Activity',
          kind: builtResult.kind || lastInspected.kind || 'activity',
          mode: state.mode || 'practice',
          items: Array.isArray(lastInspected.items) ? lastInspected.items : [],
          homeLanguages: Array.isArray(state && state.homeLanguages) ? state.homeLanguages.slice() : [],
        });
        if (!html) return;
        triggerDownload(fileStem(state.title, '') + '-teacher-di-script.html', html, 'text/html;charset=utf-8');
        announce('Downloaded Teacher DI script.');
      });
    }
    var docxBtn = $('download-docx');
    if (docxBtn) {
      docxBtn.addEventListener('click', function () { downloadCompileDocx(); });
    }
    var bundleBtn = $('download-bundle');
    if (bundleBtn) {
      bundleBtn.addEventListener('click', function () { downloadCompileClassroomBundle(); });
    }

    if ($('f-batch-names')) {
      $('f-batch-names').addEventListener('input', updateBatchUi);
      if (window.AlloPacketHandoff && typeof window.AlloPacketHandoff.mountBatchListHelper === 'function') {
        window.AlloPacketHandoff.mountBatchListHelper($('f-batch-names'), { maxNames: 40, announce: announce });
      }
    }
    if ($('batch-make')) $('batch-make').addEventListener('click', function () {
      var activeBatchZip = window.AlloPacketZip || zipLib;
      if (!builtResult || batchNames.length < 2 || !activeBatchZip || typeof activeBatchZip.create !== 'function') return;
      try {
        var zip = activeBatchZip.create();
        var usedNames = Object.create(null);
        var baseOnly = fileStem(state.title, '');
        batchNames.forEach(function (name, idx) {
          var stem = fileStem(state.title, name);
          if (stem === baseOnly) stem = baseOnly + '__student-' + (idx + 1);
          var candidate = stem;
          var n = 2;
          while (usedNames[candidate.toLowerCase()]) {
            candidate = stem + '-' + (n++);
          }
          usedNames[candidate.toLowerCase()] = true;
          zip.add(candidate + '.html', compiler.withCodeName(builtResult.html, name));
        });
        var parts = zip.finish();
        triggerDownload(fileStem(state.title, '') + '__packets.zip', new Blob(parts, { type: 'application/zip' }), 'application/zip');
        if ($('batch-problem')) $('batch-problem').textContent = '';
        announce('Saved ' + fileStem(state.title, '') + '__packets.zip.');
      } catch (err) {
        if ($('batch-problem')) $('batch-problem').textContent = (err && err.message) || 'Could not make the .zip file.';
      }
    });

    if ($('reopen-choose') && $('reopen-file')) {
      $('reopen-choose').addEventListener('click', function () { $('reopen-file').click(); });
      $('reopen-file').addEventListener('change', function () {
        var f = $('reopen-file').files && $('reopen-file').files[0];
        $('reopen-file').value = '';
        if (f) handleReopenFile(f);
      });
    }
    if ($('reopen-close') && $('reopen-note')) {
      $('reopen-close').addEventListener('click', function () { reopenPending = null; $('reopen-note').hidden = true; });
    }
    if ($('reopen-page')) {
      $('reopen-page').addEventListener('click', function (event) {
        var ho = window.AlloPacketHandoff || handoff;
        if (!reopenPending || !ho || typeof ho.redirect !== 'function') return;
        event.preventDefault();
        var target = reopenPending;
        reopenPending = null;
        ho.redirect(target.file, target.href, target.hash).catch(function () { window.location.href = target.href; });
      });
    }
    if ($('reopen')) {
      $('reopen').addEventListener('dragover', function (e) { e.preventDefault(); });
      $('reopen').addEventListener('drop', function (e) {
        e.preventDefault();
        var f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
        if (f) handleReopenFile(f);
      });
    }

    if ($('forget')) $('forget').addEventListener('click', function () {
      try { localStorage.removeItem(STORE_KEY); } catch (_) {}
      var ho = window.AlloPacketHandoff || handoff;
      if (ho && typeof ho.clearSavedQrPublicKey === 'function') ho.clearSavedQrPublicKey();
      stopPreview();
      state = defaultState();
      applyCvdPalette(false);
      syncPrintOptionControls();
      drawBilingualPills();
      syncModeUi();
      if ($('f-qr-key') && $('f-qr-key')._alloQrHelper) $('f-qr-key')._alloQrHelper.sync('');
      if ($('f-batch-names')) $('f-batch-names').value = '';
      batchNames = [];
      if ($('f-teacher-code')) $('f-teacher-code').value = '';
      goStep(1, false);
      if ($('forget-said')) $('forget-said').textContent = 'Saved choices removed from this browser.';
      announce('Saved choices removed from this browser.');
    });

    window.addEventListener('pagehide', stopPreview);
    document.addEventListener('keydown', function (ev) {
      if (!ev || ev.repeat || ev.isComposing || ev.keyCode === 229 || ev.altKey || ev.ctrlKey || ev.metaKey) return;
      if (ev.target && ev.target.closest && ev.target.closest('[role="dialog"]')) return;
      if (ev.key === 'Escape') {
        var noteEl = $('reopen-note');
        if (noteEl && !noteEl.hidden) {
          ev.preventDefault();
          reopenPending = null;
          noteEl.hidden = true;
          if ($('reopen-choose') && typeof $('reopen-choose').focus === 'function') $('reopen-choose').focus();
          announce('Closed file notice.');
          return;
        }
        var bannerEl = $('import-banner');
        if (bannerEl && !bannerEl.hidden) {
          ev.preventDefault();
          bannerEl.hidden = true;
          announce('Dismissed import notice.');
          return;
        }
        var active = document.activeElement;
        var fold = active && typeof active.closest === 'function' ? active.closest('details[open]') : null;
        if (fold) {
          ev.preventDefault();
          fold.open = false;
          var sum = fold.querySelector('summary');
          if (sum && typeof sum.focus === 'function') sum.focus();
          announce('Collapsed section.');
        }
        return;
      }
      if ((ev.key === 'c' || ev.key === 'C') && !isEditableTarget(ev.target)) {
        ev.preventDefault();
        toggleCvdPalette();
      }
    });
    goStep(1, false);
    syncModeUi();
    checkHandoffDraft();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
