/* PAE Learning Lab v4 Guided 3-Path Daily Learner Stepper (UMD / Browser global: window.PaeGuidedPaths)
 * Pure-DOM node construction, zero inline styles, zero browser storage, zero external network calls,
 * zero dynamic code execution. Safe for strict SHA-256 Content-Security-Policy embedding.
 */
((root, factory) => {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  if (root && typeof root === 'object') {
    root.PaeGuidedPaths = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : this), () => {
  'use strict';

  const NON_EN_LANGS = ['fr', 'pt', 'es', 'ar', 'so', 'sw', 'ht', 'vi', 'zh', 'ln', 'rw', 'km', 'rn', 'ps', 'fa'];
  const RTL_LANGS = new Set(['ar', 'ps', 'fa']);
  const EXTRA_BRIDGE_LANGS = new Set(['km', 'rn', 'ps', 'fa']);
  const DEFAULT_STRINGS = {
    sectionTitle: 'Guided Daily Learning Path',
    sectionSubtitle: 'Pick one path and follow one calm 15-minute lesson each day.',
    tagline: '15 min/day · Works offline on your phone',
    startLesson: 'Start Lesson',
    continueLesson: 'Continue Lesson',
    stepOf4: 'Step {step} of 4',
    back: 'Back',
    nextStep: 'Next Step',
    completeLesson: 'Complete Lesson',
    lessonComplete: 'Lesson Complete!',
    browseAllTabs: 'Browse All 8 Studio Tabs',
    printProgressSlip: 'Print my record',
    openFullActivity: 'Open Full Activity',
    dayLabel: 'Day {n}',
    statusCompleted: 'Completed',
    statusCurrent: 'Current',
    statusUpNext: 'Up Next',
    listenEnglish: 'Listen (English)',
    listenNative: 'Listen ({lang})',
    minutesShort: '~{min} min',
    tvmUnitLabel: 'Practice topics',
    intakeSignOff: 'For help, visit the Learning Lab in Room 2 at 14 Locust St. Share only if you choose.',
    practiceOnly: 'This personal practice record does not grant attendance or academic credit.',
    paths: {
      'newcomer-starter': {
        title: 'Newcomer & Waitlist Starter',
        summary: 'Audio-first letters, survival words, signs, and everyday Portland phrases.',
        levelBadge: 'Pre-Lit / EFL 1–2',
      },
      'work-portland-life': {
        title: 'Work & Portland Life',
        summary: 'Real Portland conversations, everyday documents, digital safety, and job interviews.',
        levelBadge: 'ESOL / EFL 3–4',
      },
      'citizenship-driving': {
        title: 'Citizenship & Maine Driving',
        summary: 'USCIS 100 civics questions, reading/writing, N-400 practice, and Maine road signs.',
        levelBadge: 'USCIS + Maine BMV',
      },
    },
  };

  let uidSeq = 0;
  function nextUid(prefix) {
    uidSeq += 1;
    return String(prefix || 'pae-gp') + '-' + uidSeq;
  }

  function getDoc(container) {
    if (container && container.ownerDocument) return container.ownerDocument;
    if (typeof document !== 'undefined') return document;
    return null;
  }

  function getWin(container) {
    const doc = getDoc(container);
    if (doc && doc.defaultView) return doc.defaultView;
    if (typeof window !== 'undefined') return window;
    return null;
  }

  function mk(doc, tag, text, className) {
    const node = doc.createElement(tag);
    if (text !== undefined && text !== null) node.textContent = String(text);
    if (className) node.className = className;
    return node;
  }

  // The activities teach English inside a translated interface. Keep the
  // surrounding controls and the translated examples in their own languages.
  function englishText(node) {
    node.lang = 'en';
    node.dir = 'ltr';
    return node;
  }

  function mkBtn(doc, text, onClick, opts) {
    const btn = mk(doc, 'button', text, opts && opts.className);
    btn.type = 'button';
    if (opts && opts.ariaLabel) btn.setAttribute('aria-label', opts.ariaLabel);
    if (opts && opts.ariaPressed !== undefined) btn.setAttribute('aria-pressed', String(Boolean(opts.ariaPressed)));
    if (opts && opts.ariaCurrent) btn.setAttribute('aria-current', opts.ariaCurrent);
    if (opts && opts.disabled) btn.disabled = true;
    if (opts && opts.id) btn.id = opts.id;
    if (opts && opts.dataAttrs) {
      for (const [k, v] of Object.entries(opts.dataAttrs)) {
        if (v !== undefined && v !== null) btn.setAttribute('data-' + k, String(v));
      }
    }
    if (typeof onClick === 'function') btn.addEventListener('click', onClick);
    return btn;
  }

  function escHtml(raw) {
    return String(raw == null ? '' : raw)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function normalizeLangCode(raw) {
    const trimmed = String(raw || '').trim().toLowerCase();
    if (!trimmed) return 'en';
    const base = trimmed.split(/[-_]/)[0];
    return /^[a-z]{2}$/.test(base) ? base : 'en';
  }

  function fmt(template, vars) {
    let out = String(template || '');
    if (!vars || typeof vars !== 'object') return out;
    for (const [key, val] of Object.entries(vars)) {
      out = out.split('{' + key + '}').join(String(val == null ? '' : val));
    }
    return out;
  }

  function safeSlug(raw) {
    return String(raw || '').replace(/[^a-zA-Z0-9_-]/g, '');
  }

  function stripDayPrefix(rawTitle) {
    const raw = String(rawTitle || '').trim();
    const stripped = raw.replace(/^Day\s+\d+\s*[:\u00b7\u2014-]\s*/i, '').trim();
    return stripped || raw;
  }

  function resolveGuidedI18n(langCode, pathsData) {
    const data = (pathsData && typeof pathsData === 'object') ? pathsData : {};
    const table = (data.i18n && typeof data.i18n === 'object') ? data.i18n : {};
    const requested = normalizeLangCode(langCode);
    const fallbackCode = normalizeLangCode(data.defaultLang || 'en');
    const enEntry = table.en || {};
    const entry = table[requested] || table[fallbackCode] || enEntry;
    const code = normalizeLangCode(entry.code || requested);
    const dir = (entry.dir === 'rtl' || RTL_LANGS.has(code)) ? 'rtl' : 'ltr';
    const enStrings = (enEntry.strings && typeof enEntry.strings === 'object') ? enEntry.strings : {};
    const rawStrings = (entry.strings && typeof entry.strings === 'object') ? entry.strings : {};
    const mergedPaths = Object.assign(
      {},
      DEFAULT_STRINGS.paths,
      enStrings.paths || {},
      rawStrings.paths || {}
    );
    const strings = Object.assign({}, DEFAULT_STRINGS, enStrings, rawStrings, { paths: mergedPaths });
    return {
      code,
      dir,
      nativeName: String(entry.nativeName || entry.label || code.toUpperCase()),
      intakeAddress: String(data.intakeAddress || '14 Locust St, Portland, ME 04101'),
      honestTranslationNote: String(data.honestTranslationNote || ''),
      strings,
    };
  }

  function getLangDisplayName(code, pathsData, paeData) {
    const norm = normalizeLangCode(code);
    if (pathsData && pathsData.i18n && pathsData.i18n[norm] && pathsData.i18n[norm].nativeName) {
      return String(pathsData.i18n[norm].nativeName);
    }
    if (paeData && paeData.i18n && paeData.i18n.languages && paeData.i18n.languages[norm]) {
      return String(paeData.i18n.languages[norm].nativeName || paeData.i18n.languages[norm].label || norm.toUpperCase());
    }
    return norm.toUpperCase();
  }

  function resolveExtraBridgeUrl(id, lang, extraBridgeAudio) {
    if (!id || !EXTRA_BRIDGE_LANGS.has(lang) || !extraBridgeAudio || typeof extraBridgeAudio !== 'object') return '';
    const tpl = Object.prototype.hasOwnProperty.call(extraBridgeAudio, id) ? extraBridgeAudio[id] : '';
    return typeof tpl === 'string' && tpl.includes('@') ? tpl.replace('@', lang) : '';
  }

  function getAudioUrlsForItem(kind, item, langCode, extraBridgeAudio) {
    const lang = normalizeLangCode(langCode);
    const id = item && (item.id || item.audioId) ? safeSlug(item.id || item.audioId) : '';
    const audioId = item && item.audioId ? safeSlug(item.audioId) : id;
    if (kind === 'sightWord' || kind === 'survivalSign') {
      const extraNative = resolveExtraBridgeUrl(id, lang, extraBridgeAudio);
      return {
        enUrl: audioId ? ('./pae_audio/' + audioId + '.mp3') : '',
        nativeUrl: (id && lang !== 'en')
          ? (EXTRA_BRIDGE_LANGS.has(lang) ? extraNative : ('./pae_prelit_audio/' + lang + '/' + id + '.mp3'))
          : '',
      };
    }
    if (kind === 'alphabet' || kind === 'drill') {
      return {
        enUrl: audioId ? ('./pae_audio/' + audioId + '.mp3') : '',
        nativeUrl: '',
      };
    }
    if (kind === 'phrase') {
      const extraNative = resolveExtraBridgeUrl(id, lang, extraBridgeAudio);
      return {
        enUrl: id ? ('./pae_multilingual_audio/en/' + id + '.mp3') : '',
        nativeUrl: (id && lang !== 'en')
          ? (EXTRA_BRIDGE_LANGS.has(lang) ? extraNative : ('./pae_multilingual_audio/' + lang + '/' + id + '.mp3'))
          : '',
      };
    }
    if (kind === 'shadowing') {
      return {
        enUrl: id ? ('./pae_audio/shadow-' + id + '.mp3') : '',
        nativeUrl: '',
      };
    }
    if (kind === 'casasDoc') {
      return {
        enUrl: id ? ('./pae_audio/casas-' + id + '.mp3') : '',
        nativeUrl: '',
      };
    }
    if (kind === 'nmrc') {
      return {
        enUrl: id ? ('./pae_audio/nmrc-' + id + '.mp3') : '',
        nativeUrl: '',
      };
    }
    if (kind === 'uscisReading') {
      return {
        enUrl: id ? ('./pae_audio/uscis-read-' + id + '.mp3') : '',
        nativeUrl: '',
      };
    }
    if (kind === 'uscisWriting') {
      return {
        enUrl: id ? ('./pae_audio/uscis-write-' + id + '.mp3') : '',
        nativeUrl: '',
      };
    }
    return { enUrl: '', nativeUrl: '' };
  }

  function buildDataIndex(paeData) {
    const src = (paeData && typeof paeData === 'object') ? paeData : {};
    const indexById = (arr) => {
      const map = new Map();
      if (Array.isArray(arr)) {
        for (const item of arr) {
          if (item && item.id !== undefined && item.id !== null) {
            map.set(String(item.id), item);
          }
        }
      }
      return map;
    };
    const tvmMap = new Map();
    const tvmUnits = src.diagnosticTvm && src.diagnosticTvm.tvmCatalog && src.diagnosticTvm.tvmCatalog.units;
    if (Array.isArray(tvmUnits)) {
      for (const u of tvmUnits) {
        if (u && u.unitId) tvmMap.set(String(u.unitId), u);
      }
    }
    return {
      alphabet: indexById(src.prelitPhonics && src.prelitPhonics.alphabet),
      sightWords: indexById(src.prelitPhonics && src.prelitPhonics.sightWords),
      survivalSigns: indexById(src.prelitPhonics && src.prelitPhonics.survivalSigns),
      drills: indexById(src.prelitPhonics && src.prelitPhonics.audioMatchDrills),
      phrases: indexById(src.phrasebook && src.phrasebook.phrases),
      roleplays: indexById(src.esolRoleplays && src.esolRoleplays.roleplays),
      shadowing: indexById(src.esolRoleplays && src.esolRoleplays.shadowingDrills),
      casasDocs: indexById(src.casasDocs && src.casasDocs.documents),
      diglitModules: indexById(src.diglit && src.diglit.modules),
      diglitSandboxes: src.diglitSandboxes || {},
      nmrcQuestions: indexById(src.nmrc && src.nmrc.questions),
      civics: indexById(src.civics),
      uscisReading: indexById(src.uscisPrep && src.uscisPrep.readingSentences),
      uscisWriting: indexById(src.uscisPrep && src.uscisPrep.writingSentences),
      n400: indexById(src.uscisPrep && src.uscisPrep.n400Practice),
      roadSigns: indexById(src.workforceSpecials && src.workforceSpecials.roadSigns),
      tvmUnits: tvmMap,
    };
  }

  function resolvePathCopy(pathObj, i18nInfo) {
    const localized = i18nInfo.strings.paths && i18nInfo.strings.paths[pathObj.id];
    return {
      title: String((localized && localized.title) || pathObj.title || pathObj.id),
      summary: String((localized && localized.summary) || pathObj.summary || ''),
      levelBadge: String((localized && localized.levelBadge) || pathObj.levelLabel || ''),
    };
  }

  const activeFallbackAudioByWin = new WeakMap();

  function resolvePracticeRecordings(win) {
    if (
      win &&
      win.practiceRecordings &&
      typeof win.practiceRecordings.create === 'function' &&
      typeof win.practiceRecordings.play === 'function'
    ) {
      return win.practiceRecordings;
    }
    if (
      (!win || typeof window === 'undefined' || win === window) &&
      typeof practiceRecordings !== 'undefined' &&
      practiceRecordings &&
      typeof practiceRecordings.create === 'function' &&
      typeof practiceRecordings.play === 'function'
    ) {
      return practiceRecordings;
    }
    return null;
  }

  function stopFallbackAudioForWin(win) {
    if (!win || (typeof win !== 'object' && typeof win !== 'function')) return;
    const prev = activeFallbackAudioByWin.get(win);
    if (!prev) return;
    activeFallbackAudioByWin.delete(win);
    prev.cancel();
  }

  function fallbackPlayAudio(win, url, fallbackText, langCode) {
    if (!win) return Promise.resolve(false);
    stopFallbackAudioForWin(win);
    const speak = () => {
      const spoken = String(fallbackText || '').trim();
      if (!spoken) return Promise.resolve(false);
      try {
        const synth = win.speechSynthesis;
        const Utter = win.SpeechSynthesisUtterance;
        if (synth && typeof synth.speak === 'function' && typeof Utter === 'function') {
          if (typeof synth.cancel === 'function') synth.cancel();
          const u = new Utter(spoken);
          u.lang = normalizeLangCode(langCode) === 'en' ? 'en-US' : normalizeLangCode(langCode);
          synth.speak(u);
          return Promise.resolve(true);
        }
      } catch (_) {
        return Promise.resolve(false);
      }
      return Promise.resolve(false);
    };
    const cleanUrl = String(url || '').trim();
    const recordings = resolvePracticeRecordings(win);
    if (cleanUrl && recordings) {
      return new Promise(resolve => {
        let active = true;
        let settled = false;
        let usedBuffered = false;
        let audio = null;
        let context = null;
        let source = null;

        const releaseBuffer = () => {
          if (source) {
            source.onended = null;
            try { source.stop(); } catch (_) {}
            try { source.disconnect(); } catch (_) {}
            source = null;
          }
          if (context) {
            const ctx = context;
            context = null;
            try {
              const closeRes = ctx.close();
              if (closeRes && typeof closeRes.catch === 'function') closeRes.catch(() => {});
            } catch (_) {}
          }
        };

        const cleanupEntry = () => {
          if (activeFallbackAudioByWin.get(win) === entry) {
            activeFallbackAudioByWin.delete(win);
          }
        };

        const settle = ok => {
          if (!settled) {
            settled = true;
            resolve(ok);
          }
        };

        const failAndSpeak = () => {
          if (!active) return;
          active = false;
          releaseBuffer();
          if (audio) {
            audio.onended = null;
            audio.onerror = null;
            try { audio.pause(); } catch (_) {}
          }
          cleanupEntry();
          if (settled) return;
          settled = true;
          Promise.resolve(speak()).then(resolve, () => resolve(false));
        };

        const entry = {
          cancel: () => {
            active = false;
            releaseBuffer();
            if (audio) {
              audio.onended = null;
              audio.onerror = null;
              try { audio.pause(); } catch (_) {}
              try { audio.removeAttribute && audio.removeAttribute('src'); } catch (_) {}
            }
            cleanupEntry();
            settle(false);
          },
        };
        activeFallbackAudioByWin.set(win, entry);

        const isActive = () => active;
        const buffered = async blob => {
          const AudioEngine = win.AudioContext || win.webkitAudioContext;
          if (!AudioEngine || !isActive()) throw new Error('Decoder unavailable');
          const engine = new AudioEngine();
          context = engine;
          try {
            if (engine.state === 'suspended' && typeof engine.resume === 'function') {
              await engine.resume();
            }
            if (!isActive()) {
              if (engine === context) releaseBuffer();
              return;
            }
            const rawBytes = blob && typeof blob.arrayBuffer === 'function'
              ? await blob.arrayBuffer()
              : blob;
            const data = await engine.decodeAudioData(rawBytes);
            if (!isActive()) {
              if (engine === context) releaseBuffer();
              return;
            }
            if (!data || !(data.duration > 0) || (engine.state && engine.state !== 'running')) {
              throw new Error('Decoder unavailable');
            }
            const node = engine.createBufferSource();
            source = node;
            node.buffer = data;
            if (node.playbackRate && typeof node.playbackRate === 'object') {
              node.playbackRate.value = 1;
            }
            node.connect(engine.destination);
            node.onended = () => {
              if (engine === context) releaseBuffer();
              active = false;
              cleanupEntry();
              settle(true);
            };
            usedBuffered = true;
            node.start();
          } catch (error) {
            usedBuffered = false;
            if (engine === context) releaseBuffer();
            throw error;
          }
        };

        try {
          audio = recordings.create(cleanUrl);
          audio.defaultPlaybackRate = audio.playbackRate = 1;
          audio.preservesPitch = true;
          audio.onended = () => {
            active = false;
            cleanupEntry();
            settle(true);
          };
          audio.onerror = () => {
            if (!usedBuffered) failAndSpeak();
          };
          const res = recordings.play(audio, isActive, { buffered });
          if (res && typeof res.then === 'function') {
            res.then(() => {
              if (usedBuffered || !isActive()) return;
              settle(true);
            }).catch(() => {
              if (!usedBuffered) failAndSpeak();
            });
          } else if (!usedBuffered) {
            settle(true);
          }
        } catch (_) {
          failAndSpeak();
        }
      });
    }
    if (cleanUrl && typeof win.Audio === 'function') {
      try {
        const audio = new win.Audio(cleanUrl);
        const entry = {
          cancel: () => {
            audio.onended = null;
            audio.onerror = null;
            try { audio.pause(); } catch (_) {}
            try { audio.removeAttribute && audio.removeAttribute('src'); } catch (_) {}
          },
        };
        activeFallbackAudioByWin.set(win, entry);
        audio.onended = () => {
          if (activeFallbackAudioByWin.get(win) === entry) activeFallbackAudioByWin.delete(win);
        };
        const res = audio.play();
        if (res && typeof res.catch === 'function') {
          return res.then(() => true).catch(() => {
            if (activeFallbackAudioByWin.get(win) === entry) activeFallbackAudioByWin.delete(win);
            return speak();
          });
        }
        return Promise.resolve(true);
      } catch (_) {
        return speak();
      }
    }
    return speak();
  }

  // Printable record for the selected path. A lesson may cover just part of an assignment.

  function buildGuidedProgressSlipHtml(state, pathsData, langCode, paeData) {
    const st = (state && typeof state === 'object') ? state : {};
    const data = (pathsData && typeof pathsData === 'object') ? pathsData : {};
    const paths = Array.isArray(data.paths) ? data.paths : [];
    const info = resolveGuidedI18n(langCode || st.lang || data.defaultLang || 'en', data);
    const s = info.strings;
    const idx = buildDataIndex(paeData);

    const activePath = paths.find(p => p && p.id === st.activePathId) || paths[0] || {
      id: 'newcomer-starter',
      title: 'Guided Learning Path',
      levelLabel: '',
      lessons: [],
    };
    const activeCopy = resolvePathCopy(activePath, info);

    const completedSet = new Set();
    if (Array.isArray(st.completedLessonIds)) {
      for (const id of st.completedLessonIds) completedSet.add(String(id));
    }
    if (st.completedLessonsByPath && typeof st.completedLessonsByPath === 'object') {
      for (const list of Object.values(st.completedLessonsByPath)) {
        if (Array.isArray(list)) {
          for (const id of list) completedSet.add(String(id));
        }
      }
    }

    const activeLessons = Array.isArray(activePath.lessons) ? activePath.lessons : [];
    const completedRows = activeLessons.filter(l => completedSet.has(String(l.id)));
    const activeCompletedCount = completedRows.length;
    const totalLessonsInPath = activeLessons.length;
    const topics = new Set(completedRows.map(l => idx.tvmUnits.get(l.tvmUnitId)?.category).filter(Boolean));

    const openStyle = '<' + 'style>';
    const closeStyle = '<' + '/style>';
    const css = [
      '@page{size:letter portrait;margin:10mm}',
      '*{box-sizing:border-box}',
      'body{margin:0;padding:12px 16px;font:9.5pt/1.36 system-ui,-apple-system,"Segoe UI",sans-serif;color:#162f39;background:#ffffff}',
      '.slip{max-width:7.4in;margin:0 auto;border:2px solid #005f59;border-radius:10px;padding:13px 16px;page-break-inside:avoid;break-inside:avoid}',
      '.top{display:flex;justify-content:space-between;align-items:flex-start;gap:10px;border-bottom:2px solid #cbdad9;padding-bottom:8px;margin-bottom:9px}',
      '.org{margin:0;font-size:8.2pt;font-weight:750;letter-spacing:.05em;text-transform:uppercase;color:#005f59}',
      'h1{margin:3px 0 2px;font-size:14.5pt;line-height:1.2;color:#162f39}',
      '.sub{margin:0;font-size:9.2pt;color:#415b63}',
      '.pill{display:inline-block;padding:2px 9px;border-radius:999px;background:#e9f6f2;border:1px solid #005f59;color:#005f59;font-size:8.2pt;font-weight:700;white-space:nowrap}',
      '.summary-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:9px}',
      '.stat{border:1px solid #a5c9c1;border-radius:7px;padding:6px 8px;background:#f4faf8}',
      '.stat-k{display:block;font-size:7.6pt;text-transform:uppercase;letter-spacing:.04em;color:#415b63;font-weight:700}',
      '.stat-v{display:block;font-size:10.5pt;font-weight:750;color:#162f39;margin-top:2px}',
      'h2{margin:8px 0 4px;font-size:10.5pt;color:#005f59}',
      'table{width:100%;border-collapse:collapse;font-size:8.5pt;margin-bottom:8px}',
      'th,td{border:1px solid #9bb7b5;padding:4px 6px;text-align:start;vertical-align:top}',
      'th{background:#e9f6f2;color:#162f39;font-weight:700}',
      '.signoff{padding:8px 10px;border-radius:7px;background:#fffbeb;border:1.5px solid #d69e2e;margin-bottom:7px}',
      '.signoff p{margin:0 0 5px;font-size:8.8pt;color:#162f39}',
      '.foot{font-size:7.6pt;color:#415b63;display:grid;gap:2px}',
      '.foot p{margin:0}',
      '@media print{body{padding:0}.slip{border-width:1.5px;max-width:none}}',
    ].join('');

    const rowsHtml = (completedRows.length ? completedRows : activeLessons).map(lesson => (
      '<tr>' +
      '<td>' + (completedRows.length ? '✓ ' : '[ ] ') + escHtml(fmt(s.dayLabel, { n: lesson.day })) + '</td>' +
      '<td lang="en" dir="ltr">' + escHtml(stripDayPrefix(lesson.title)) + '</td>' +
      '<td lang="en" dir="ltr">' + escHtml(idx.tvmUnits.get(lesson.tvmUnitId)?.category || lesson.focus || '') + '</td>' +
      '</tr>'
    )).join('');

    const translationNoteHtml = (info.code !== 'en' && info.honestTranslationNote)
      ? '<p>' + escHtml(info.honestTranslationNote) + '</p>'
      : '';

    return (
      '<!doctype html>\n' +
      '<html lang="' + escHtml(info.code) + '" dir="' + info.dir + '">\n' +
      '<head>\n' +
      '<meta charset="utf-8">\n' +
      '<meta name="viewport" content="width=device-width,initial-scale=1">\n' +
      '<meta name="referrer" content="no-referrer">\n' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; connect-src \'none\'; base-uri \'none\'; form-action \'none\'; object-src \'none\'; style-src \'unsafe-inline\'">\n' +
      '<title>' + escHtml(s.printProgressSlip) + ' · PAE</title>\n' +
      openStyle + css + closeStyle + '\n' +
      '</head>\n' +
      '<body>\n' +
      '<main class="slip">\n' +
      '  <div class="top">\n' +
      '    <div>\n' +
      '      <p class="org">Portland Adult Education · Learning Lab</p>\n' +
      '      <h1>' + escHtml(s.printProgressSlip) + '</h1>\n' +
      '      <p class="sub">' + escHtml(activeCopy.title) + (activeCopy.levelBadge ? (' · ' + escHtml(activeCopy.levelBadge)) : '') + '</p>\n' +
      '    </div>\n' +
      '    <span class="pill">' + escHtml(info.nativeName) + '</span>\n' +
      '  </div>\n' +
      '  <section class="summary-grid" aria-label="Progress summary">\n' +
      '    <div class="stat"><span class="stat-k">' + escHtml(s.sectionTitle) + '</span><span class="stat-v">' + escHtml(activeCopy.title) + '</span></div>\n' +
      '    <div class="stat"><span class="stat-k">' + escHtml(s.statusCompleted) + '</span><span class="stat-v">' + escHtml(String(activeCompletedCount) + ' / ' + String(totalLessonsInPath)) + '</span></div>\n' +
      '    <div class="stat"><span class="stat-k">' + escHtml(s.tvmUnitLabel) + '</span><span class="stat-v">' + escHtml(String(topics.size)) + '</span></div>\n' +
      '  </section>\n' +
      '  <section aria-label="Practice lessons">\n' +
      '    <h2>' + escHtml(completedRows.length > 0 ? s.statusCompleted : activeCopy.title) + '</h2>\n' +
      '    <table aria-label="Guided practice lessons">\n' +
      '      <thead><tr><th scope="col" lang="en">Day</th><th scope="col" lang="en">Lesson</th><th scope="col">' + escHtml(s.tvmUnitLabel) + '</th></tr></thead>\n' +
      '      <tbody>' + rowsHtml + '</tbody>\n' +
      '    </table>\n' +
      '  </section>\n' +
      '  <section class="signoff" aria-label="Personal practice">\n' +
      '    <p>' + escHtml(s.practiceOnly) + '</p>\n' +
      '    <p>' + escHtml(s.intakeSignOff) + '</p>\n' +
      '  </section>\n' +
      '  <footer class="foot" lang="en" dir="ltr">\n' +
      '    ' + translationNoteHtml + '\n' +
      '  </footer>\n' +
      '</main>\n' +
      '</body>\n' +
      '</html>\n'
    );
  }

  // ==================== MAIN GUIDED 3-PATH STEPPER MOUNT ENGINE ====================

  function mountGuidedPaths(container, config) {
    if (!container) throw new Error('mountGuidedPaths requires a container element.');
    const doc = getDoc(container);
    const win = getWin(container);
    const cfg = (config && typeof config === 'object') ? config : {};
    const paeData = (cfg.paeData && typeof cfg.paeData === 'object') ? cfg.paeData : {};
    const pathsData = (cfg.pathsData && typeof cfg.pathsData === 'object')
      ? cfg.pathsData
      : ((paeData.guidedPaths && typeof paeData.guidedPaths === 'object') ? paeData.guidedPaths : { paths: [] });
    const paths = Array.isArray(pathsData.paths) ? pathsData.paths : [];
    const dataIdx = buildDataIndex(paeData);

    const defaultPathId = (cfg.initialPathId && paths.some(p => p.id === cfg.initialPathId))
      ? cfg.initialPathId
      : (paths[0] ? paths[0].id : '');

    let currentLang = normalizeLangCode(cfg.lang || pathsData.defaultLang || 'en');
    const nativeLang = normalizeLangCode(cfg.nativeLang || '');
    const defaultGloss = NON_EN_LANGS.includes(nativeLang) ? nativeLang : 'es';
    let glossLang = currentLang === 'en' ? defaultGloss : currentLang;

    let activePathId = defaultPathId;
    const lessonIndexByPath = Object.create(null);
    const completedByPath = Object.create(null);
    const completedTvmUnits = new Set();
    const stepIndexByPath = Object.create(null);
    let runnerOpen = cfg.startOpen !== false;
    let statusMessage = '';
    const drillFeedbackByKey = Object.create(null);
    let destroyed = false;

    function initPathPointers() {
      for (const p of paths) {
        lessonIndexByPath[p.id] = 0;
        stepIndexByPath[p.id] = 0;
        completedByPath[p.id] = new Set();
      }
      if (defaultPathId && Number.isInteger(cfg.initialLessonIndex)) {
        const pObj = paths.find(p => p.id === defaultPathId);
        const maxIdx = pObj && Array.isArray(pObj.lessons) ? Math.max(0, pObj.lessons.length - 1) : 0;
        lessonIndexByPath[defaultPathId] = Math.max(0, Math.min(maxIdx, cfg.initialLessonIndex));
      }
    }
    initPathPointers();

    // Restore only identifiers present in this curriculum. A shared-device reset starts fresh.
    const saved = cfg.savedProgress;
    if (saved && typeof saved === 'object') {
      const completed = new Set(Array.isArray(saved.completedLessonIds) ? saved.completedLessonIds : []);
      if (paths.some(p => p.id === saved.activePathId)) activePathId = saved.activePathId;
      for (const p of paths) {
        const index = saved.lessonIndexByPath?.[p.id];
        const validLesson = Number.isInteger(index) && !!p.lessons[index];
        if (validLesson) lessonIndexByPath[p.id] = index;
        // Older copies stored a single step for the path that was open.
        const step = saved.stepIndexByPath?.[p.id] ?? (p.id === saved.activePathId ? saved.activeStepIndex : undefined);
        if ((validLesson || index === undefined) && Number.isInteger(step) && p.lessons[lessonIndexByPath[p.id]]?.steps?.[step]) {
          stepIndexByPath[p.id] = step;
        }
        for (const lesson of p.lessons) {
          if (!completed.has(lesson.id)) continue;
          completedByPath[p.id].add(lesson.id);
          if (lesson.tvmUnitId) completedTvmUnits.add(lesson.tvmUnitId);
        }
      }
    }

    function getActivePath() {
      return paths.find(p => p.id === activePathId) || paths[0] || null;
    }

    function getActiveLesson() {
      const p = getActivePath();
      if (!p || !Array.isArray(p.lessons) || !p.lessons.length) return null;
      const idx = Math.max(0, Math.min(p.lessons.length - 1, lessonIndexByPath[p.id] || 0));
      lessonIndexByPath[p.id] = idx;
      return p.lessons[idx];
    }

    function getActiveStep() {
      const lesson = getActiveLesson();
      if (!lesson || !Array.isArray(lesson.steps) || !lesson.steps.length) return null;
      const idx = Math.max(0, Math.min(lesson.steps.length - 1, stepIndexByPath[activePathId] || 0));
      stepIndexByPath[activePathId] = idx;
      return lesson.steps[idx];
    }

    function getStateSnapshot() {
      const completedLessonsByPath = {};
      const allCompleted = [];
      for (const p of paths) {
        const arr = Array.from(completedByPath[p.id] || []);
        completedLessonsByPath[p.id] = arr;
        for (const id of arr) allCompleted.push(id);
      }
      const info = resolveGuidedI18n(currentLang, pathsData);
      return {
        lang: info.code,
        dir: info.dir,
        glossLang,
        activePathId,
        activeLessonIndex: lessonIndexByPath[activePathId] || 0,
        activeStepIndex: stepIndexByPath[activePathId] || 0,
        stepIndexByPath: Object.assign({}, stepIndexByPath),
        lessonIndexByPath: Object.assign({}, lessonIndexByPath),
        completedLessonsByPath,
        completedLessonIds: allCompleted,
        completedTvmUnitIds: Array.from(completedTvmUnits),
        totalCompletedCount: allCompleted.length,
        runnerOpen,
      };
    }

    function notifyStateChange() {
      if (typeof cfg.onStateChange === 'function') {
        cfg.onStateChange(getStateSnapshot());
      }
    }

    function invokeAudio(url, fallbackText, lang) {
      const cleanLang = normalizeLangCode(lang || 'en');
      if (typeof cfg.playAudio === 'function') {
        return cfg.playAudio(String(url || ''), String(fallbackText || ''), cleanLang);
      }
      return fallbackPlayAudio(win, url, fallbackText, cleanLang);
    }

    function invokeJumpToTab(step, lesson, pathObj) {
      if (!step || !step.targetTab) return;
      if (typeof cfg.onJumpToTab === 'function') {
        cfg.onJumpToTab(step.targetTab, {
          pathId: pathObj ? pathObj.id : '',
          lessonId: lesson ? lesson.id : '',
          lessonNumber: lesson ? lesson.day : 1,
          stepNumber: step.stepNumber || ((stepIndexByPath[activePathId] || 0) + 1),
          kind: step.kind || '',
          targetSection: step.targetSection || '',
          roleplayId: step.roleplayId || '',
          casasDocId: step.casasDocId || '',
          northstarModuleId: step.northstarModuleId || '',
          sandboxKind: step.sandboxKind || '',
          tvmUnitId: lesson ? (lesson.tvmUnitId || '') : '',
        });
      }
    }

    function handleCompleteLesson() {
      const pathObj = getActivePath();
      const lesson = getActiveLesson();
      if (!pathObj || !lesson) return;
      const doneSet = completedByPath[pathObj.id] || new Set();
      completedByPath[pathObj.id] = doneSet;
      doneSet.add(String(lesson.id));
      if (lesson.tvmUnitId) completedTvmUnits.add(String(lesson.tvmUnitId));

      const i18nInfo = resolveGuidedI18n(currentLang, pathsData);
      const s = i18nInfo.strings;
      const payload = {
        pathId: pathObj.id,
        lessonId: lesson.id,
        lessonNumber: lesson.day,
        day: lesson.day,
        tvmUnitId: lesson.tvmUnitId || '',
        title: lesson.title || '',
        estimatedMinutes: lesson.estimatedMinutes || 15,
      };

      const totalLessons = Array.isArray(pathObj.lessons) ? pathObj.lessons.length : 0;
      const curIdx = lessonIndexByPath[pathObj.id] || 0;
      const nextIdx = curIdx + 1 < totalLessons ? curIdx + 1 : curIdx;
      lessonIndexByPath[pathObj.id] = nextIdx;
      stepIndexByPath[pathObj.id] = 0;

      const dayDoneLabel = fmt(s.dayLabel, { n: lesson.day });
      const nextLesson = pathObj.lessons && pathObj.lessons[nextIdx];
      statusMessage = nextIdx !== curIdx && nextLesson
        ? (s.lessonComplete + ' ' + dayDoneLabel + ' · ' + fmt(s.dayLabel, { n: nextLesson.day }))
        : (s.lessonComplete + ' ' + dayDoneLabel);

      if (typeof cfg.onCompleteLesson === 'function') {
        cfg.onCompleteLesson(payload);
      }
      render('.pae-gp-runner-title');
      notifyStateChange();
    }

    function handlePrintSlip() {
      const snap = getStateSnapshot();
      const html = buildGuidedProgressSlipHtml(snap, pathsData, currentLang, paeData);
      if (typeof cfg.onPrintSlip === 'function') {
        cfg.onPrintSlip(html, snap);
        return html;
      }
      if (win && win.Blob && win.URL && typeof win.URL.createObjectURL === 'function' && typeof win.open === 'function') {
        try {
          const blob = new win.Blob([html], { type: 'text/html;charset=utf-8' });
          const url = win.URL.createObjectURL(blob);
          const popup = win.open(url, '_blank', 'noopener,noreferrer');
          if (!popup) win.URL.revokeObjectURL(url);
        } catch (_) {
          // Non-blocking in headless / popup-blocked contexts.
        }
      }
      return html;
    }

    // ==================== STEP CONTENT RENDERERS (PURE DOM) ====================

    function renderListenPair(parent, enUrl, enText, nativeUrl, nativeText, activeGlossLang, s) {
      const row = mk(doc, 'div', null, 'pae-gp-audio-row');
      const enBtn = mkBtn(doc, s.listenEnglish, () => {
        invokeAudio(enUrl, enText, 'en');
      }, {
        className: 'pae-gp-btn pae-gp-listen-btn pae-gp-listen-en',
        ariaLabel: s.listenEnglish + ': ' + enText,
        dataAttrs: { 'audio-url': enUrl, 'audio-lang': 'en' },
      });
      row.append(enBtn);

      if (nativeUrl && nativeText && activeGlossLang && activeGlossLang !== 'en') {
        const langName = getLangDisplayName(activeGlossLang, pathsData, paeData);
        const nativeLabel = fmt(s.listenNative, { lang: langName });
        const natBtn = mkBtn(doc, nativeLabel, () => {
          invokeAudio(nativeUrl, nativeText, activeGlossLang);
        }, {
          className: 'pae-gp-btn pae-gp-listen-btn pae-gp-listen-native',
          ariaLabel: nativeLabel + ': ' + nativeText,
          dataAttrs: { 'audio-url': nativeUrl, 'audio-lang': activeGlossLang },
        });
        row.append(natBtn);
      }
      parent.append(row);
    }

    function renderInteractiveQuiz(parent, key, promptText, choices, answerIndex, feedbackOk, audioUrl, spokenText, s) {
      const box = mk(doc, 'div', null, 'pae-gp-quiz-card');
      const headerRow = mk(doc, 'div', null, 'pae-gp-quiz-head');
      headerRow.append(mk(doc, 'p', promptText, 'pae-gp-quiz-prompt'));
      if (audioUrl || spokenText) {
        headerRow.append(mkBtn(doc, s.listenEnglish, () => {
          invokeAudio(audioUrl || '', spokenText || promptText, 'en');
        }, {
          className: 'pae-gp-btn pae-gp-listen-btn pae-gp-listen-en',
          ariaLabel: s.listenEnglish + ': ' + promptText,
          dataAttrs: { 'audio-url': audioUrl || '', 'audio-lang': 'en' },
        }));
      }
      box.append(headerRow);

      const choiceList = mk(doc, 'div', null, 'pae-gp-choice-grid');
      const fb = mk(doc, 'p', '', 'pae-gp-quiz-feedback');
      fb.setAttribute('role', 'status');
      fb.setAttribute('aria-live', 'polite');
      fb.setAttribute('aria-atomic', 'true');
      // Leave the buttons and status node mounted when a learner answers.
      // This keeps keyboard focus, expanded hints and the reading position.
      function showChoice() {
        const selected = drillFeedbackByKey[key];
        Array.from(choiceList.children).forEach((btn, index) => {
          const picked = Boolean(selected && selected.idx === index);
          btn.setAttribute('aria-pressed', String(picked));
          btn.classList.toggle('is-correct', picked && selected.correct);
          btn.classList.toggle('is-retry', picked && !selected.correct);
        });
        if (selected) {
          fb.classList.toggle('is-correct', selected.correct);
          fb.classList.toggle('is-retry', !selected.correct);
          fb.textContent = selected.message;
        }
      }
      choices.forEach((choice, idx) => {
        const labelText = typeof choice === 'string' ? choice : String(choice && choice.label ? choice.label : '');
        const isRight = idx === answerIndex;
        const cBtn = mkBtn(doc, labelText, () => {
          drillFeedbackByKey[key] = {
            idx,
            correct: isRight,
            message: isRight ? (feedbackOk || 'Correct!') : 'Try listening once more and pick another choice.',
          };
          showChoice();
        }, {
          className: 'pae-gp-btn pae-gp-choice-btn',
          dataAttrs: { 'quiz-key': key, 'choice-index': idx },
        });
        choiceList.append(cBtn);
      });
      box.append(choiceList, fb);
      showChoice();
      parent.append(box);
    }

    function renderStepBody(bodyEl, step, lesson, pathObj, i18nInfo) {
      const s = i18nInfo.strings;
      const activeGloss = currentLang !== 'en' ? currentLang : glossLang;

      // 1. Alphabet cards
      if (Array.isArray(step.alphabetIds) && step.alphabetIds.length) {
        const group = mk(doc, 'div', null, 'pae-gp-card-grid');
        for (const id of step.alphabetIds) {
          const item = dataIdx.alphabet.get(String(id));
          if (!item) continue;
          const card = mk(doc, 'article', null, 'pae-gp-item-card pae-gp-alpha-card');
          card.setAttribute('data-item-id', item.id);
          const urls = getAudioUrlsForItem('alphabet', item, activeGloss);
          card.append(
            mk(doc, 'h4', item.upper + ' ' + item.lower + ' · ' + item.keyword, 'pae-gp-item-title'),
            mk(doc, 'p', item.phonemeCue, 'pae-gp-item-meta')
          );
          renderListenPair(card, urls.enUrl, item.spokenScript || item.keyword, '', '', activeGloss, s);
          group.append(card);
        }
        if (group.childNodes.length) bodyEl.append(group);
      }

      // 2. Sight Words (with English + 15-lang native gloss MP3s!)
      if (Array.isArray(step.sightWordIds) && step.sightWordIds.length) {
        const group = mk(doc, 'div', null, 'pae-gp-card-grid');
        for (const id of step.sightWordIds) {
          const item = dataIdx.sightWords.get(String(id));
          if (!item) continue;
          const card = mk(doc, 'article', null, 'pae-gp-item-card pae-gp-sight-card');
          card.setAttribute('data-item-id', item.id);
          const urls = getAudioUrlsForItem('sightWord', item, activeGloss, paeData && paeData.extraBridgeAudio);
          const glossText = item.translations && item.translations[activeGloss] ? item.translations[activeGloss] : '';
          card.append(
            mk(doc, 'h4', item.word, 'pae-gp-item-title'),
            mk(doc, 'p', item.sentence, 'pae-gp-item-sentence')
          );
          if (glossText) {
            const glossEl = mk(doc, 'p', glossText, 'pae-gp-item-gloss');
            glossEl.setAttribute('lang', activeGloss);
            glossEl.setAttribute('dir', RTL_LANGS.has(activeGloss) ? 'rtl' : 'ltr');
            card.append(glossEl);
          }
          renderListenPair(card, urls.enUrl, item.spokenScript || item.word, urls.nativeUrl, glossText, activeGloss, s);
          group.append(card);
        }
        if (group.childNodes.length) bodyEl.append(group);
      }

      // 3. Survival Signs (with English + 15-lang native gloss MP3s!)
      if (Array.isArray(step.survivalSignIds) && step.survivalSignIds.length) {
        const group = mk(doc, 'div', null, 'pae-gp-card-grid');
        for (const id of step.survivalSignIds) {
          const item = dataIdx.survivalSigns.get(String(id));
          if (!item) continue;
          const card = mk(doc, 'article', null, 'pae-gp-item-card pae-gp-sign-card');
          card.setAttribute('data-item-id', item.id);
          const urls = getAudioUrlsForItem('survivalSign', item, activeGloss, paeData && paeData.extraBridgeAudio);
          const glossText = item.translations && item.translations[activeGloss] ? item.translations[activeGloss] : '';
          card.append(
            mk(doc, 'h4', item.label, 'pae-gp-item-title pae-gp-sign-badge'),
            mk(doc, 'p', item.meaning, 'pae-gp-item-sentence')
          );
          if (glossText) {
            const glossEl = mk(doc, 'p', glossText, 'pae-gp-item-gloss');
            glossEl.setAttribute('lang', activeGloss);
            glossEl.setAttribute('dir', RTL_LANGS.has(activeGloss) ? 'rtl' : 'ltr');
            card.append(glossEl);
          }
          if (item.portlandTip) {
            card.append(mk(doc, 'p', item.portlandTip, 'pae-gp-item-tip'));
          }
          renderListenPair(card, urls.enUrl, item.spokenScript || item.label, urls.nativeUrl, glossText, activeGloss, s);
          group.append(card);
        }
        if (group.childNodes.length) bodyEl.append(group);
      }

      // 4. Phrasebook Phrases (with English + 16-language MP3s!)
      if (Array.isArray(step.phraseIds) && step.phraseIds.length) {
        const group = mk(doc, 'div', null, 'pae-gp-card-list');
        for (const id of step.phraseIds) {
          const item = dataIdx.phrases.get(String(id));
          if (!item || !item.text) continue;
          const card = mk(doc, 'article', null, 'pae-gp-item-card pae-gp-phrase-card');
          card.setAttribute('data-item-id', item.id);
          const urls = getAudioUrlsForItem('phrase', item, activeGloss, paeData && paeData.extraBridgeAudio);
          const enText = item.text.en || '';
          const natText = item.text[activeGloss] || '';
          card.append(mk(doc, 'h4', enText, 'pae-gp-item-title'));
          if (item.phonetic) {
            card.append(mk(doc, 'p', item.phonetic, 'pae-gp-item-phonetic'));
          }
          if (natText && activeGloss !== 'en') {
            const natEl = mk(doc, 'p', natText, 'pae-gp-item-gloss');
            natEl.setAttribute('lang', activeGloss);
            natEl.setAttribute('dir', RTL_LANGS.has(activeGloss) ? 'rtl' : 'ltr');
            card.append(natEl);
          }
          renderListenPair(card, urls.enUrl, enText, urls.nativeUrl, natText, activeGloss, s);
          group.append(card);
        }
        if (group.childNodes.length) bodyEl.append(group);
      }

      // 5. Audio Match Drills (interactive tap check)
      if (Array.isArray(step.drillIds) && step.drillIds.length) {
        const group = mk(doc, 'div', null, 'pae-gp-card-list');
        for (const id of step.drillIds) {
          const drill = dataIdx.drills.get(String(id));
          if (!drill) continue;
          const urls = getAudioUrlsForItem('drill', drill, 'en');
          renderInteractiveQuiz(
            group,
            lesson.id + ':' + step.stepNumber + ':' + drill.id,
            drill.prompt,
            Array.isArray(drill.choices) ? drill.choices : [],
            drill.answerIndex,
            drill.feedback,
            urls.enUrl,
            drill.spokenScript || drill.prompt,
            s
          );
        }
        if (group.childNodes.length) bodyEl.append(group);
      }

      // 6. Voice Shadowing Drills
      if (Array.isArray(step.shadowingIds) && step.shadowingIds.length) {
        const group = mk(doc, 'div', null, 'pae-gp-card-list');
        for (const id of step.shadowingIds) {
          const drill = dataIdx.shadowing.get(String(id));
          if (!drill) continue;
          const card = mk(doc, 'article', null, 'pae-gp-item-card pae-gp-shadow-card');
          card.setAttribute('data-item-id', drill.id);
          const urls = getAudioUrlsForItem('shadowing', drill, 'en');
          card.append(
            mk(doc, 'h4', drill.phrase, 'pae-gp-item-title'),
            mk(doc, 'p', drill.stressGuide + ' · ' + drill.focusSound, 'pae-gp-item-meta'),
            mk(doc, 'p', drill.tip, 'pae-gp-item-tip')
          );
          renderListenPair(card, urls.enUrl, drill.phrase, '', '', activeGloss, s);
          group.append(card);
        }
        if (group.childNodes.length) bodyEl.append(group);
      }

      // 7. ESOL Role-Play Preview Card
      if (step.roleplayId) {
        const rp = dataIdx.roleplays.get(String(step.roleplayId));
        if (rp) {
          const card = mk(doc, 'article', null, 'pae-gp-item-card pae-gp-roleplay-card');
          card.setAttribute('data-item-id', rp.id);
          card.append(
            mk(doc, 'h4', rp.title + (rp.level ? (' · ' + rp.level) : ''), 'pae-gp-item-title'),
            mk(doc, 'p', rp.setting, 'pae-gp-item-meta'),
            mk(doc, 'p', rp.goal, 'pae-gp-item-sentence')
          );
          const firstTurn = Array.isArray(rp.turns) && rp.turns[0];
          if (firstTurn) {
            const turnUrl = './pae_audio/roleplay-' + safeSlug(rp.id) + '-' + safeSlug(firstTurn.turnId) + '.mp3';
            card.append(mk(doc, 'p', firstTurn.speaker + ': "' + firstTurn.partnerLine + '"', 'pae-gp-quote'));
            renderListenPair(card, turnUrl, firstTurn.partnerLine, '', '', activeGloss, s);
            if (firstTurn.idealSpokenModel) {
              const det = mk(doc, 'details', null, 'pae-gp-details');
              det.append(
                mk(doc, 'summary', 'Sample spoken reply & cultural tip'),
                mk(doc, 'p', firstTurn.idealSpokenModel),
                mk(doc, 'p', firstTurn.culturalTip || '', 'pae-gp-item-tip')
              );
              card.append(det);
            }
          }
          bodyEl.append(card);
        }
      }

      // 8. CASAS Authentic Portland Document Preview
      if (step.casasDocId) {
        const docItem = dataIdx.casasDocs.get(String(step.casasDocId));
        if (docItem) {
          const card = mk(doc, 'article', null, 'pae-gp-item-card pae-gp-casas-card');
          card.setAttribute('data-item-id', docItem.id);
          const urls = getAudioUrlsForItem('casasDoc', docItem, 'en');
          card.append(
            mk(doc, 'h4', docItem.title + ' · ' + docItem.efl, 'pae-gp-item-title'),
            mk(doc, 'p', (docItem.header && docItem.header.org ? docItem.header.org : '') + (docItem.header && docItem.header.subtitle ? (' — ' + docItem.header.subtitle) : ''), 'pae-gp-item-meta')
          );
          if (Array.isArray(docItem.fields) && docItem.fields.length) {
            const dl = mk(doc, 'dl', null, 'pae-gp-doc-fields');
            for (const pair of docItem.fields.slice(0, 4)) {
              if (!Array.isArray(pair) || pair.length < 2) continue;
              dl.append(mk(doc, 'dt', pair[0]), mk(doc, 'dd', pair[1]));
            }
            card.append(dl);
          }
          renderListenPair(card, urls.enUrl, docItem.audioScript || docItem.title, '', '', activeGloss, s);
          const q0 = Array.isArray(docItem.questions) && docItem.questions[0];
          if (q0) {
            renderInteractiveQuiz(
              card,
              lesson.id + ':' + step.stepNumber + ':' + q0.id,
              q0.prompt,
              q0.choices || [],
              q0.answer,
              q0.explanation,
              '',
              '',
              s
            );
          }
          bodyEl.append(card);
        }
      }

      // 9. Digital Literacy (Northstar Module + Sandbox Preview)
      if (step.northstarModuleId) {
        const mod = dataIdx.diglitModules.get(String(step.northstarModuleId));
        if (mod) {
          const card = mk(doc, 'article', null, 'pae-gp-item-card pae-gp-diglit-card');
          card.setAttribute('data-item-id', mod.id);
          card.append(
            mk(doc, 'h4', mod.title + (mod.level ? (' · ' + mod.level) : ''), 'pae-gp-item-title'),
            mk(doc, 'p', mod.summary, 'pae-gp-item-sentence')
          );
          if (Array.isArray(mod.checklist) && mod.checklist.length) {
            const ul = mk(doc, 'ul', null, 'pae-gp-checklist');
            for (const line of mod.checklist.slice(0, 3)) {
              ul.append(mk(doc, 'li', line));
            }
            card.append(ul);
          }
          const t0 = Array.isArray(mod.tasks) && mod.tasks[0];
          if (t0) {
            renderInteractiveQuiz(
              card,
              lesson.id + ':' + step.stepNumber + ':' + mod.id + ':t0',
              t0.prompt,
              t0.choices || [],
              t0.answerIndex,
              t0.explanation,
              '',
              '',
              s
            );
          }
          bodyEl.append(card);
        }
      }

      if (step.sandboxKind) {
        const sb = dataIdx.diglitSandboxes || {};
        const sbMap = {
          email: sb.emailInbox,
          portal: sb.portalForms,
          files: sb.fileOrganizer,
        };
        const chosen = sbMap[String(step.sandboxKind)];
        if (chosen && chosen.title) {
          const card = mk(doc, 'article', null, 'pae-gp-item-card pae-gp-sandbox-card');
          card.append(
            mk(doc, 'h4', chosen.title, 'pae-gp-item-title'),
            mk(doc, 'p', chosen.instructions || chosen.summary || 'Practice hands-on digital skills safely offline.', 'pae-gp-item-sentence')
          );
          bodyEl.append(card);
        }
      }

      // 10. NMRC Job Interview Questions
      if (Array.isArray(step.nmrcQuestionIds) && step.nmrcQuestionIds.length) {
        const group = mk(doc, 'div', null, 'pae-gp-card-list');
        for (const id of step.nmrcQuestionIds) {
          const q = dataIdx.nmrcQuestions.get(String(id));
          if (!q) continue;
          const card = mk(doc, 'article', null, 'pae-gp-item-card pae-gp-nmrc-card');
          card.setAttribute('data-item-id', q.id);
          const urls = getAudioUrlsForItem('nmrc', q, 'en');
          card.append(
            mk(doc, 'h4', q.question, 'pae-gp-item-title'),
            mk(doc, 'p', q.sector + ' · ' + q.whyEmployersAsk, 'pae-gp-item-meta')
          );
          renderListenPair(card, urls.enUrl, q.question, '', '', activeGloss, s);
          const det = mk(doc, 'details', null, 'pae-gp-details');
          det.append(
            mk(doc, 'summary', 'Sample STAR answer & Maine hiring tip'),
            mk(doc, 'p', q.sampleAnswer || ''),
            mk(doc, 'p', q.maineContextTip || '', 'pae-gp-item-tip')
          );
          card.append(det);
          group.append(card);
        }
        if (group.childNodes.length) bodyEl.append(group);
      }

      // General recorded cards have local numbers. Version-specific lists live in the civics studio.
      if (Array.isArray(step.civicsIds) && step.civicsIds.length) {
        const group = mk(doc, 'div', null, 'pae-gp-card-list');
        for (const id of step.civicsIds) {
          const item = dataIdx.civics.get(String(id));
          if (!item) continue;
          const card = mk(doc, 'article', null, 'pae-gp-item-card pae-gp-civics-card');
          card.setAttribute('data-item-id', 'civics-' + item.id);
          card.append(
            mk(doc, 'h4', item.q, 'pae-gp-item-title'),
            mk(doc, 'p', 'General civics · ' + item.topic, 'pae-gp-item-meta')
          );
          renderListenPair(card, '', item.q + ' ' + item.a, '', '', activeGloss, s);
          const det = mk(doc, 'details', null, 'pae-gp-details');
          det.append(mk(doc, 'summary', 'Show example answer'), mk(doc, 'p', item.a));
          card.append(det);
          group.append(card);
        }
        if (group.childNodes.length) bodyEl.append(group);
      }

      // 12. USCIS Reading & Writing Sentences
      if (Array.isArray(step.uscisReadingIds) && step.uscisReadingIds.length) {
        const group = mk(doc, 'div', null, 'pae-gp-card-list');
        for (const id of step.uscisReadingIds) {
          const item = dataIdx.uscisReading.get(String(id));
          if (!item) continue;
          const card = mk(doc, 'article', null, 'pae-gp-item-card pae-gp-uscis-read-card');
          card.setAttribute('data-item-id', item.id);
          const urls = getAudioUrlsForItem('uscisReading', item, 'en');
          card.append(
            mk(doc, 'h4', item.sentence, 'pae-gp-item-title'),
            mk(doc, 'p', item.tip, 'pae-gp-item-tip')
          );
          renderListenPair(card, urls.enUrl, item.sentence, '', '', activeGloss, s);
          group.append(card);
        }
        if (group.childNodes.length) bodyEl.append(group);
      }

      if (Array.isArray(step.uscisWritingIds) && step.uscisWritingIds.length) {
        const group = mk(doc, 'div', null, 'pae-gp-card-list');
        for (const id of step.uscisWritingIds) {
          const item = dataIdx.uscisWriting.get(String(id));
          if (!item) continue;
          const card = mk(doc, 'article', null, 'pae-gp-item-card pae-gp-uscis-write-card');
          card.setAttribute('data-item-id', item.id);
          const urls = getAudioUrlsForItem('uscisWriting', item, 'en');
          card.append(
            mk(doc, 'h4', 'Dictation Sentence · ' + item.id, 'pae-gp-item-title'),
            mk(doc, 'p', item.spellingTip, 'pae-gp-item-tip')
          );
          renderListenPair(card, urls.enUrl, item.sentence, '', '', activeGloss, s);
          const det = mk(doc, 'details', null, 'pae-gp-details');
          det.append(mk(doc, 'summary', 'Check sentence spelling'), mk(doc, 'p', item.sentence));
          card.append(det);
          group.append(card);
        }
        if (group.childNodes.length) bodyEl.append(group);
      }

      // 13. USCIS N-400 Interview Practice
      if (Array.isArray(step.n400Ids) && step.n400Ids.length) {
        const group = mk(doc, 'div', null, 'pae-gp-card-list');
        for (const id of step.n400Ids) {
          const item = dataIdx.n400.get(String(id));
          if (!item) continue;
          const card = mk(doc, 'article', null, 'pae-gp-item-card pae-gp-n400-card');
          card.setAttribute('data-item-id', item.id);
          card.append(
            mk(doc, 'h4', item.officerPrompt, 'pae-gp-item-title'),
            mk(doc, 'p', item.section + ' · Key term: ' + item.keyTerm, 'pae-gp-item-meta'),
            mk(doc, 'p', item.plainMeaning, 'pae-gp-item-sentence')
          );
          renderListenPair(card, '', item.officerPrompt, '', '', activeGloss, s);
          const det = mk(doc, 'details', null, 'pae-gp-details');
          det.append(mk(doc, 'summary', 'Sample safe response'), mk(doc, 'p', item.sampleSafeResponse));
          card.append(det);
          group.append(card);
        }
        if (group.childNodes.length) bodyEl.append(group);
      }

      // 14. Maine BMV Road Signs (with interactive quiz!)
      if (Array.isArray(step.roadSignIds) && step.roadSignIds.length) {
        const group = mk(doc, 'div', null, 'pae-gp-card-list');
        for (const id of step.roadSignIds) {
          const sign = dataIdx.roadSigns.get(String(id));
          if (!sign) continue;
          const card = mk(doc, 'article', null, 'pae-gp-item-card pae-gp-roadsign-card');
          card.setAttribute('data-item-id', sign.id);
          card.append(
            mk(doc, 'h4', sign.name + ' (' + sign.category + ' · ' + sign.shape + ')', 'pae-gp-item-title'),
            mk(doc, 'p', sign.maineRule, 'pae-gp-item-sentence')
          );
          renderListenPair(card, '', sign.name + '. ' + sign.maineRule, '', '', activeGloss, s);
          if (sign.quiz) {
            renderInteractiveQuiz(
              card,
              lesson.id + ':' + step.stepNumber + ':' + sign.id,
              sign.quiz.prompt,
              sign.quiz.choices || [],
              sign.quiz.answer,
              sign.quiz.explanation,
              '',
              '',
              s
            );
          }
          group.append(card);
        }
        if (group.childNodes.length) bodyEl.append(group);
      }
    }

    // ==================== SHELL & RENDER ====================

    const shell = mk(doc, 'section', null, 'pae-gp-shell');
    const headingId = nextUid('pae-gp-heading');
    shell.setAttribute('aria-labelledby', headingId);
    container.replaceChildren(shell);

    function render(focusSelector) {
      if (destroyed) return;
      const i18nInfo = resolveGuidedI18n(currentLang, pathsData);
      const s = i18nInfo.strings;
      const activePath = getActivePath();
      const activeLesson = getActiveLesson();
      const activeStep = getActiveStep();
      const activeStepIndex = stepIndexByPath[activePathId] || 0;

      shell.setAttribute('lang', i18nInfo.code);
      shell.setAttribute('dir', i18nInfo.dir);
      shell.setAttribute('data-gp-lang', i18nInfo.code);
      shell.setAttribute('data-gp-dir', i18nInfo.dir);

      const frag = doc.createDocumentFragment();

      // 1. Header bar
      const topBar = mk(doc, 'div', null, 'pae-gp-header');
      const titleWrap = mk(doc, 'div', null, 'pae-gp-title-wrap');
      const h2 = mk(doc, 'h2', s.sectionTitle, 'pae-gp-heading');
      h2.id = headingId;
      titleWrap.append(
        h2,
        mk(doc, 'p', s.sectionSubtitle, 'pae-gp-subtitle'),
        mk(doc, 'p', s.tagline, 'pae-gp-tagline')
      );

      const utilityActions = mk(doc, 'div', null, 'pae-gp-utility-actions');
      const browseBtn = mkBtn(doc, s.browseAllTabs, () => {
        if (typeof cfg.onBrowseAllTabs === 'function') cfg.onBrowseAllTabs();
      }, {
        className: 'pae-gp-btn pae-gp-link-btn',
        dataAttrs: { 'gp-action': 'browse-all-tabs' },
      });
      const printBtn = mkBtn(doc, s.printProgressSlip, () => {
        handlePrintSlip();
      }, {
        className: 'pae-gp-btn pae-gp-secondary-btn',
        dataAttrs: { 'gp-action': 'print-slip' },
      });
      utilityActions.append(browseBtn, printBtn);
      topBar.append(titleWrap, utilityActions);
      frag.append(topBar);

      // 2. 3-Path Selector Strip
      const selectorRegion = mk(doc, 'div', null, 'pae-gp-selector-strip');
      selectorRegion.setAttribute('role', 'group');
      selectorRegion.setAttribute('aria-label', s.sectionTitle);

      for (const pathObj of paths) {
        const isSelected = Boolean(activePath && pathObj.id === activePath.id);
        const copy = resolvePathCopy(pathObj, i18nInfo);
        const doneCount = (completedByPath[pathObj.id] && completedByPath[pathObj.id].size) || 0;
        const totalCount = Array.isArray(pathObj.lessons) ? pathObj.lessons.length : 12;

        const cardBtn = mkBtn(doc, null, () => {
          if (activePathId !== pathObj.id) {
            activePathId = pathObj.id;
            statusMessage = '';
            render('.pae-gp-path-card.is-selected');
            notifyStateChange();
          }
        }, {
          className: 'pae-gp-path-card' + (isSelected ? ' is-selected' : ''),
          ariaPressed: isSelected,
          dataAttrs: { 'gp-path-id': pathObj.id },
        });
        cardBtn.append(
          mk(doc, 'span', copy.levelBadge, 'pae-gp-level-badge'),
          mk(doc, 'strong', copy.title, 'pae-gp-path-title'),
          mk(doc, 'span', copy.summary, 'pae-gp-path-summary'),
          mk(doc, 'span', doneCount + ' / ' + totalCount + ' ' + s.statusCompleted, 'pae-gp-path-progress')
        );
        selectorRegion.append(cardBtn);
      }
      frag.append(selectorRegion);

      // Primary Start / Continue CTA + Optional Home-Language Audio Gloss Selector (when UI is English)
      if (activePath && activeLesson) {
        const activeDoneSet = completedByPath[activePath.id] || new Set();
        const isContinuing = activeDoneSet.size > 0 || activeStepIndex > 0;
        const ctaPrefix = isContinuing ? s.continueLesson : s.startLesson;
        const minLabel = fmt(s.minutesShort, { min: activeLesson.estimatedMinutes || 15 });
        const ctaText = ctaPrefix + ' ' + activeLesson.day + ' (' + minLabel + ')';

        const ctaBar = mk(doc, 'div', null, 'pae-gp-cta-bar');
        const startContinueBtn = mkBtn(doc, ctaText, () => {
          runnerOpen = true;
          render('.pae-gp-runner-title');
          notifyStateChange();
        }, {
          className: 'pae-gp-btn pae-gp-btn-primary pae-gp-cta-btn',
          dataAttrs: { 'gp-action': 'start-continue' },
        });
        ctaBar.append(startContinueBtn);

        if (currentLang === 'en') {
          const glossWrap = mk(doc, 'div', null, 'pae-gp-gloss-picker');
          const selectId = nextUid('pae-gp-gloss');
          const glossLabel = mk(doc, 'label', 'Home language audio');
          glossLabel.setAttribute('for', selectId);
          const glossSelect = mk(doc, 'select', null, 'pae-gp-select');
          glossSelect.id = selectId;
          for (const code of NON_EN_LANGS) {
            const opt = mk(doc, 'option', getLangDisplayName(code, pathsData, paeData));
            opt.value = code;
            if (code === glossLang) opt.selected = true;
            glossSelect.append(opt);
          }
          glossSelect.addEventListener('change', () => {
            glossLang = normalizeLangCode(glossSelect.value);
            render('.pae-gp-select');
            notifyStateChange();
          });
          glossWrap.append(glossLabel, glossSelect);
          ctaBar.append(glossWrap);
        }
        frag.append(ctaBar);
      }

      // Live status banner (e.g., Lesson Complete!)
      const statusEl = mk(doc, 'p', statusMessage, 'pae-gp-status' + (statusMessage ? ' is-visible' : ''));
      statusEl.setAttribute('role', 'status');
      statusEl.setAttribute('aria-live', 'polite');
      statusEl.id = nextUid('pae-gp-status');
      frag.append(statusEl);

      // 3. 12-Lesson Progress Rail (Day 1 - Day 12)
      if (activePath && Array.isArray(activePath.lessons) && activePath.lessons.length) {
        const railHeadingId = nextUid('pae-gp-rail-heading');
        const railSection = mk(doc, 'div', null, 'pae-gp-rail-section');
        const railHeading = mk(doc, 'h3', resolvePathCopy(activePath, i18nInfo).title + ' · 1–' + activePath.lessons.length, 'pae-gp-subheading');
        railHeading.id = railHeadingId;
        const railNav = mk(doc, 'div', null, 'pae-gp-rail');
        railNav.setAttribute('role', 'group');
        railNav.setAttribute('aria-labelledby', railHeadingId);

        const doneSet = completedByPath[activePath.id] || new Set();
        const currentIdx = lessonIndexByPath[activePath.id] || 0;

        activePath.lessons.forEach((lesson, idx) => {
          const isCompleted = doneSet.has(String(lesson.id));
          const isCurrent = idx === currentIdx;
          const stateKey = isCompleted ? 'completed' : (isCurrent ? 'current' : 'upcoming');
          const stateLabel = isCompleted ? (s.statusCompleted + ' ✓') : (isCurrent ? s.statusCurrent : s.statusUpNext);
          const dayTxt = fmt(s.dayLabel, { n: lesson.day });

          const dayBtn = mkBtn(doc, null, () => {
            if (lessonIndexByPath[activePath.id] !== idx) stepIndexByPath[activePath.id] = 0;
            lessonIndexByPath[activePath.id] = idx;
            runnerOpen = true;
            statusMessage = '';
            render('.pae-gp-runner-title');
            notifyStateChange();
          }, {
            className: 'pae-gp-btn pae-gp-day-btn is-' + stateKey,
            ariaCurrent: isCurrent ? 'step' : undefined,
            ariaLabel: dayTxt + ' — ' + stripDayPrefix(lesson.title) + ' (' + stateLabel + ')',
            dataAttrs: {
              'lesson-index': idx,
              'lesson-id': lesson.id,
              'lesson-state': stateKey,
            },
          });

          dayBtn.addEventListener('keydown', (ev) => {
            const buttons = Array.from(railNav.querySelectorAll('.pae-gp-day-btn'));
            const pos = buttons.indexOf(dayBtn);
            if (pos < 0) return;
            let nextPos = -1;
            const forward = i18nInfo.dir === 'rtl' ? 'ArrowLeft' : 'ArrowRight';
            if (ev.key === forward) nextPos = (pos + 1) % buttons.length;
            else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight') nextPos = (pos - 1 + buttons.length) % buttons.length;
            else if (ev.key === 'Home') nextPos = 0;
            else if (ev.key === 'End') nextPos = buttons.length - 1;
            if (nextPos >= 0 && buttons[nextPos]) {
              ev.preventDefault();
              buttons[nextPos].focus();
            }
          });

          dayBtn.append(
            mk(doc, 'span', dayTxt, 'pae-gp-day-num'),
            mk(doc, 'span', stateLabel, 'pae-gp-day-state')
          );
          railNav.append(dayBtn);
        });

        railSection.append(railHeading, railNav);
        frag.append(railSection);
      }

      // 4. 4-Step Linear "Today's Lesson" Runner
      if (runnerOpen && activePath && activeLesson && activeStep) {
        const runner = mk(doc, 'section', null, 'pae-gp-runner');
        const runnerTitleId = nextUid('pae-gp-runner-title');
        runner.setAttribute('aria-labelledby', runnerTitleId);

        const runnerHead = mk(doc, 'div', null, 'pae-gp-runner-head');
        const runnerTitle = mk(
          doc,
          'h3',
          fmt(s.dayLabel, { n: activeLesson.day }) + ' · ',
          'pae-gp-runner-title'
        );
        runnerTitle.append(englishText(mk(doc, 'bdi', stripDayPrefix(activeLesson.title))));
        runnerTitle.id = runnerTitleId;
        runnerTitle.tabIndex = -1;
        if (statusMessage) runnerTitle.setAttribute('aria-describedby', statusEl.id);

        const stepNum = activeStep.stepNumber || (activeStepIndex + 1);
        const stepBadge = mk(doc, 'span', fmt(s.stepOf4, { step: stepNum }), 'pae-gp-step-badge');
        stepBadge.setAttribute('data-gp-step-number', String(stepNum));
        stepBadge.id = nextUid('pae-gp-step-count');
        runnerHead.append(runnerTitle, stepBadge);

        const metaBar = mk(doc, 'div', null, 'pae-gp-runner-meta');
        metaBar.append(
          englishText(mk(doc, 'span', activeLesson.focus, 'pae-gp-focus-text')),
          englishText(mk(doc, 'span', dataIdx.tvmUnits.get(activeLesson.tvmUnitId)?.category || activePath.title, 'pae-gp-tvm-pill'))
        );

        // Mini 4-step indicator bar
        const stepDots = mk(doc, 'div', null, 'pae-gp-step-dots');
        stepDots.setAttribute('role', 'group');
        stepDots.setAttribute('aria-label', fmt(s.stepOf4, { step: stepNum }));
        const totalSteps = activeLesson.steps.length;
        activeLesson.steps.forEach((stItem, idx) => {
          const isCur = idx === activeStepIndex;
          const isPrev = idx < activeStepIndex;
          const dotBtn = mkBtn(doc, String(stItem.stepNumber || (idx + 1)), () => {
            stepIndexByPath[activePath.id] = idx;
            render('.pae-gp-step-title');
            notifyStateChange();
          }, {
            className: 'pae-gp-step-dot' + (isCur ? ' is-current' : (isPrev ? ' is-done' : '')),
            ariaCurrent: isCur ? 'step' : undefined,
            ariaLabel: fmt(s.stepOf4, { step: stItem.stepNumber || (idx + 1) }) + ': ' + stItem.title,
            dataAttrs: { 'step-dot-index': idx },
          });
          stepDots.append(dotBtn);
        });

        const stepHeader = englishText(mk(doc, 'div', null, 'pae-gp-step-header'));
        const stepHeading = mk(doc, 'h4', activeStep.title, 'pae-gp-step-title');
        stepHeading.tabIndex = -1;
        stepHeading.setAttribute('aria-describedby', stepBadge.id);
        stepHeader.append(
          stepHeading,
          mk(doc, 'p', activeStep.prompt, 'pae-gp-step-prompt')
        );

        const stepBody = mk(doc, 'div', null, 'pae-gp-step-body');
        renderStepBody(stepBody, activeStep, activeLesson, activePath, i18nInfo);
        // Mark text only. Reversing the card grid would change the order of choices.
        stepBody.querySelectorAll('h4, p:not([lang]), details, dl, ul, .pae-gp-choice-btn').forEach(englishText);

        // Open Full Activity 1-tap button
        const activityBar = mk(doc, 'div', null, 'pae-gp-activity-bar');
        if (activeStep.targetTab) {
          const openFullBtn = mkBtn(doc, s.openFullActivity + ' →', () => {
            invokeJumpToTab(activeStep, activeLesson, activePath);
          }, {
            className: 'pae-gp-btn pae-gp-open-activity-btn',
            dataAttrs: {
              'gp-action': 'open-activity',
              'target-tab': activeStep.targetTab,
            },
          });
          activityBar.append(openFullBtn);
        }

        // Back / Next Step / Complete Lesson footer
        const navFooter = mk(doc, 'div', null, 'pae-gp-nav-footer');
        const backBtn = mkBtn(doc, s.back, () => {
          if (activeStepIndex > 0) {
            stepIndexByPath[activePath.id] = activeStepIndex - 1;
            render('.pae-gp-step-title');
            notifyStateChange();
          }
        }, {
          className: 'pae-gp-btn pae-gp-nav-btn pae-gp-back-btn',
          disabled: activeStepIndex === 0,
          dataAttrs: { 'gp-action': 'back-step' },
        });
        navFooter.append(backBtn);

        if (activeStepIndex < totalSteps - 1) {
          const nextBtn = mkBtn(doc, s.nextStep + ' →', () => {
            stepIndexByPath[activePath.id] = activeStepIndex + 1;
            render('.pae-gp-step-title');
            notifyStateChange();
          }, {
            className: 'pae-gp-btn pae-gp-btn-primary pae-gp-nav-btn pae-gp-next-btn',
            dataAttrs: { 'gp-action': 'next-step' },
          });
          navFooter.append(nextBtn);
        } else {
          const completeBtn = mkBtn(doc, s.completeLesson + ' ✓', () => {
            handleCompleteLesson();
          }, {
            className: 'pae-gp-btn pae-gp-btn-complete pae-gp-nav-btn pae-gp-complete-btn',
            dataAttrs: { 'gp-action': 'complete-lesson' },
          });
          navFooter.append(completeBtn);
        }

        runner.append(runnerHead, metaBar, stepDots, stepHeader, stepBody, activityBar, navFooter);
        frag.append(runner);
      }

      shell.replaceChildren(frag);
      // Initial load and programmatic updates must leave focus with the caller.
      if (focusSelector) shell.querySelector(focusSelector)?.focus();
    }

    function selectPath(pathId, lessonIndex) {
      const target = paths.find(p => p && p.id === pathId);
      if (!target) return false;
      activePathId = target.id;
      if (Number.isInteger(lessonIndex) && Array.isArray(target.lessons) && target.lessons.length) {
        const idx = Math.max(0, Math.min(target.lessons.length - 1, lessonIndex));
        if (lessonIndexByPath[target.id] !== idx) stepIndexByPath[target.id] = 0;
        lessonIndexByPath[target.id] = idx;
      }
      runnerOpen = true;
      statusMessage = '';
      render();
      notifyStateChange();
      return true;
    }

    function setLanguage(langCode) {
      currentLang = normalizeLangCode(langCode);
      if (currentLang !== 'en' && NON_EN_LANGS.includes(currentLang)) {
        glossLang = currentLang;
      }
      render();
      notifyStateChange();
    }

    function reset(langCode = currentLang) {
      currentLang = normalizeLangCode(langCode);
      glossLang = currentLang === 'en' ? defaultGloss : currentLang;
      activePathId = defaultPathId;
      runnerOpen = cfg.startOpen !== false;
      statusMessage = '';
      completedTvmUnits.clear();
      for (const k of Object.keys(drillFeedbackByKey)) {
        delete drillFeedbackByKey[k];
      }
      initPathPointers();
      render();
      notifyStateChange();
    }

    function destroy() {
      destroyed = true;
      stopFallbackAudioForWin(win);
      shell.remove();
    }

    render();

    return {
      selectPath,
      setLanguage,
      reset,
      getState: getStateSnapshot,
      buildProgressSlipHtml: () => buildGuidedProgressSlipHtml(getStateSnapshot(), pathsData, currentLang, paeData),
      destroy,
      element: shell,
    };
  }

  return {
    mountGuidedPaths,
    buildGuidedProgressSlipHtml,
    resolveGuidedI18n,
    getAudioUrlsForItem,
    fallbackPlayAudio,
  };
});
