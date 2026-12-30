(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const paeBankData = JSON.parse($('pae-bank').textContent);
  const {
    bank,
    credentials = [],
    civics = [],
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
  } = paeBankData;
  const v4Addons = (typeof window !== 'undefined' && window.PaeStudyV4Addons) ? window.PaeStudyV4Addons : null;
  const guidedPathsMod = (typeof window !== 'undefined' && window.PaeGuidedPaths) ? window.PaeGuidedPaths : null;
  const initial = JSON.parse($('pae-start').textContent) || {};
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
  const diglitScores = Object.create(null);
  if (diglit && Array.isArray(diglit.modules) && initial.diglitScores) {
    for (const mod of diglit.modules) {
      const sc = initial.diglitScores[mod.id];
      if (sc && Number.isInteger(sc.correct) && Number.isInteger(sc.total) && sc.total > 0) {
        diglitScores[mod.id] = {
          answers: Object.create(null),
          correct: Math.max(0, Math.min(sc.total, sc.correct)),
          total: sc.total,
          pct: Math.round((100 * Math.max(0, Math.min(sc.total, sc.correct))) / sc.total),
        };
      }
    }
  }
  const diagResults = { formA: null, formB: null };
  if (initial.diagResults && typeof initial.diagResults === 'object') {
    for (const fk of ['formA', 'formB']) {
      const r = initial.diagResults[fk];
      if (r && Number.isInteger(r.rawScore) && r.rawScore >= 0 && r.rawScore <= 15 && Number.isInteger(r.nrsEfl)) {
        diagResults[fk] = {
          rawScore: r.rawScore,
          estimatedCasasScale: Number(r.estimatedCasasScale) || 180,
          casasBand: String(r.casasBand || ''),
          nrsEfl: r.nrsEfl,
          eflLabel: String(r.eflLabel || ''),
          hisetReadinessTier: String(r.hisetReadinessTier || ''),
          date: String(r.date || todayIso()).slice(0, 10),
          strands: (r.strands && typeof r.strands === 'object') ? r.strands : {},
        };
      }
    }
  }
  const tvmOverrides = Object.create(null);
  if (diagnosticTvm?.tvmCatalog?.units && initial.tvmOverrides) {
    for (const u of diagnosticTvm.tvmCatalog.units) {
      if (typeof initial.tvmOverrides[u.unitId] === 'boolean') tvmOverrides[u.unitId] = initial.tvmOverrides[u.unitId];
    }
  }

  let studyLog = [];
  if (Array.isArray(initial.studyLog)) {
    studyLog = initial.studyLog
      .filter(r => r && Number.isFinite(Number(r.minutes)) && Number(r.minutes) > 0 && Number(r.minutes) <= 600)
      .slice(0, 200)
      .map(r => ({
        date: String(r.date || '').slice(0, 10) || todayIso(),
        code: sanitizeCode(r.code || ''),
        track: String(r.track || 'Learning Lab').slice(0, 40),
        note: String(r.note || '').slice(0, 80),
        minutes: Math.round(Number(r.minutes)),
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
  function resolveSupportedUiLang(code) {
    const normalized = normalizeLangCode(code);
    return (normalized && i18n && i18n.languages && Object.prototype.hasOwnProperty.call(i18n.languages, normalized))
      ? normalized
      : '';
  }
  let learnerCode = sanitizeCode(initial.learnerCode || '');
  const urlInitialLang = resolveSupportedUiLang(parseLangFromSearch(window.location && window.location.search))
    || resolveSupportedUiLang(parseLangFromHash(window.location && window.location.hash));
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
  let civicsDeckFilter = 'all';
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
  let shadowCapture = null;
  let shadowClip = null;
  let shadowClipOwner = null;

  // Wave B transient UI state
  function prelitGlossLanguages() {
    if (prelitPhonics && Array.isArray(prelitPhonics.translationLanguages) && prelitPhonics.translationLanguages.length) {
      return prelitPhonics.translationLanguages;
    }
    return ['fr', 'pt', 'es', 'ar', 'so', 'sw', 'ht', 'vi', 'zh', 'ln', 'rw'];
  }
  let prelitTab = 'alpha';
  let prelitGlossLang = prelitGlossLanguages().includes(uiLang) ? uiLang : 'pt';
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
  let activeAssignedPlaylist = null;
  const assignedUnitDone = Object.create(null);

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
  let waitlist = null;

  function todayIso() {
    return new Date().toISOString().slice(0, 10);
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
    if (/^[\s]*[=+\-@\t\r]/.test(text)) text = "'" + text;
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
  function notify(text) {
    clearTimeout(noticeTimeout);
    $('status').textContent = text;
    noticeTimeout = setTimeout(() => { $('status').textContent = ''; }, 5500);
  }
  function t(key, fallback) {
    const langObj = i18n?.languages?.[uiLang];
    const enObj = i18n?.languages?.en;
    return (langObj && langObj.strings && langObj.strings[key]) ||
      (enObj && enObj.strings && enObj.strings[key]) ||
      fallback || '';
  }

  function applyUiLang(code, opts = {}) {
    if (!i18n || !i18n.languages) return;
    const isInitialBoot = Boolean(opts && opts.isBoot);
    uiLang = resolveSupportedUiLang(code) || 'en';
    const langObj = i18n.languages[uiLang];
    document.documentElement.lang = uiLang;
    document.documentElement.dir = langObj.dir === 'rtl' ? 'rtl' : 'ltr';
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
    if (!prelitGlossManual && prelitPhonics && prelitGlossLanguages().includes(uiLang)) {
      prelitGlossLang = uiLang;
      if ($('prelit-gloss-lang')) $('prelit-gloss-lang').value = prelitGlossLang;
      if ($('prelit-signs-gloss-lang')) $('prelit-signs-gloss-lang').value = prelitGlossLang;
    }
    if (!wlWelcomeLangManual && waitlistWelcome?.languages?.[uiLang]) {
      const wlChanged = uiLang !== wlWelcomeLang;
      wlWelcomeLang = uiLang;
      if ($('waitlist-welcome-lang')) $('waitlist-welcome-lang').value = wlWelcomeLang;
      if (!isInitialBoot || wlChanged) renderWaitlistWelcomeCard();
    }
    if ($('rp-record-btn')) {
      $('rp-record-btn').textContent = (shadowCapture && shadowCapture.owner === 'roleplay')
        ? t('stopRecordingBtn', 'Stop recording')
        : t('recordCompareBtn', 'Record & compare my voice');
    }
    if ($('pae-view-mode-switch')) {
      $('pae-view-mode-switch').setAttribute('aria-label', t('viewModeGroupLabel', 'View mode'));
    }
    if (prelitPhonics && !isInitialBoot) {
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
    if (!opts.quickStart) waitlist?.setLanguage(uiLang);
    updateSaveButtonLabels();
  }

  function updateSaveButtonLabels() {
    const label = hasAnySavedWork()
      ? (uiLang === 'en' ? 'Save copy with scores' : t('saveOffline', 'Save offline copy'))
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
      const chosen = i18n.languages[uiLang];
      notify((chosen?.nativeName || uiLang) + ' · ' + (chosen?.dir === 'rtl' ? 'RTL' : 'LTR'));
    };
  }

  function view(id, focus) {
    for (const name of ['dashboard', 'lesson', 'esol-view', 'diglit-view', 'summary']) {
      if ($(name)) $(name).hidden = name !== id;
    }
    $('file-actions').hidden = id !== 'dashboard';
    $('status').textContent = '';
    if ($(focus)) $(focus).focus({ preventScroll: true });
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
  function stats(track, scoreMap = marks) {
    return track.domains.map(domain => {
      const pool = track.items.filter(item => item.domainId === domain.id);
      const done = pool.filter(item => typeof scoreMap[item.id] === 'boolean');
      const total = done.length;
      const correct = done.filter(item => scoreMap[item.id]).length;
      const percent = total ? Math.round(100 * correct / total) : null;
      const flag = total < 5 ? '' : correct / total >= .8 ? 'ready' : 'practice';
      const status = flag === 'ready' ? 'Ready for a challenge' : flag === 'practice' ? 'Needs practice' :
        total ? 'Try ' + (5 - total) + ' more' : 'Not started';
      return { ...domain, pool, total, correct, percent, flag, status };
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
  function hasAnySavedWork() {
    return !!(spoken || Object.keys(marks).length || Object.keys(credMarks).length ||
      Object.keys(esolDone).length || Object.keys(diglitDone).length ||
      Object.keys(casasMarks).length || Object.keys(readingDone).length ||
      Object.keys(writingDone).length || hisetDraft.trim() ||
      Object.keys(nmrcNotes).length || studyLog.length || uiLang !== 'en' ||
      Object.keys(rpDone).length || Object.keys(shadowDone).length ||
      Object.keys(signMarks).length || Object.keys(cmMarks).length || lastHisetExam ||
      Object.keys(prelitDrillMarks).length || Object.keys(diglitScores).length ||
      diagResults.formA || diagResults.formB || Object.keys(tvmOverrides).length);
  }

  // Zero-script printable HTML download helper (CSP script-src 'none', zero script tags)
  function downloadZeroScriptHtml(filename, docTitle, bodyHtml, extraCss = '') {
    const baseCss = 'body{font:11pt/1.5 system-ui,-apple-system,"Segoe UI",sans-serif;color:#162f39;max-width:48rem;margin:2rem auto;padding:0 1.25rem}' +
      'h1{font-size:1.55rem;margin:0 0 .35rem;color:#005f59}h2{font-size:1.12rem;margin:1.25rem 0 .4rem;color:#162f39;border-bottom:1px solid #cbdad9;padding-bottom:.25rem}' +
      'p{margin:.4rem 0}.meta{color:#415b63;font-size:.92rem}.box{border:1px solid #cbdad9;border-radius:.6rem;padding:.85rem 1rem;margin:.75rem 0;background:#f8fbfb}' +
      'ul{padding-left:1.3rem}li{margin:.3rem 0}pre.draft{white-space:pre-wrap;font:inherit;margin:0}.badge{display:inline-block;padding:.2rem .65rem;border-radius:999px;background:#e9f6f2;color:#005f59;font-weight:700;border:1px solid #005f59}' +
      '.cert{border:4px double #005f59;border-radius:1rem;padding:2rem;text-align:center;background:#fbfefd}.cert h1{font-size:1.9rem}.cert .code{font-size:1.45rem;font-weight:700;margin:.9rem 0;color:#162f39}' +
      'table{width:100%;border-collapse:collapse;margin:.6rem 0}th,td{text-align:left;padding:.4rem .5rem;border-bottom:1px solid #cbdad9;font-size:.95rem}' +
      '.cert-hours{font-size:1.15rem;margin-top:1rem}.cert-list{text-align:left}.cert-info{margin-top:.85rem}.exam-score{font-size:1.2rem}.pb-rtl{text-align:right}.tvm-sign{margin-top:1rem}' +
      '.qr-pair{display:flex;flex-wrap:wrap;gap:1.25rem;align-items:center;margin:1rem 0}.qr-border{padding:.5rem;border:1px solid #cbdad9;border-radius:.6rem;background:#fff}' +
      '@media print{body{margin:0;max-width:none}.no-print{display:none}}';
    const openStyle = '<' + 'style>';
    const closeStyle = '<' + '/style>';
    const html = '<!doctype html>\n<html lang="en">\n<head>\n' +
      '<meta charset="utf-8">\n' +
      '<meta name="referrer" content="no-referrer">\n' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; connect-src \'none\'; base-uri \'none\'; form-action \'none\'; style-src \'unsafe-inline\'">\n' +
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

  function renderBoard() {
    const rows = stats(pack, marks);
    const answered = rows.reduce((sum, row) => sum + row.total, 0);
    const missed = pack.items.filter(item => marks[item.id] === false).length;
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
        numbers.append(el('strong', row.percent + '%', 'percent'), el('p', row.correct + ' of ' + row.total + ' correct'));
      } else numbers.append(el('p', row.itemCount + ' questions'));
      numbers.append(el('span', row.status, 'flag ' + row.flag));
      info.append(el('h3', row.label), numbers);
      const meter = el('progress');
      meter.max = row.total || 1;
      meter.value = row.correct;
      const description = row.label + (row.total ? ' · ' + row.percent + '% correct' : ' · Not started');
      meter.setAttribute('aria-label', description);
      meter.title = description;
      card.append(info, button('Practice', () => practice({ domain: row.id }), 'Practice ' + row.label), meter);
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
    $('last-oral').hidden = !spoken;
    $('last-oral').textContent = oralNote();
    updateSaveButtonLabels();
    $('reset-check').hidden = true;
    $('clear').setAttribute('aria-expanded', 'false');
    renderCredentials();
    renderEsolGrid();
    renderDigLitGrid();
    renderHoursTracker();
    renderCasasProgress();
    renderUscisProgress();
    renderTvmTable();
  }

  function renderCredentials() {
    if (!credPack) return;
    const rows = stats(credPack, credMarks);
    const answered = rows.reduce((sum, row) => sum + row.total, 0);
    const missed = credPack.items.filter(item => credMarks[item.id] === false).length;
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
        numbers.append(el('strong', row.percent + '%', 'percent'), el('p', row.correct + ' of ' + row.total + ' correct'));
      } else numbers.append(el('p', row.itemCount + ' questions'));
      numbers.append(el('span', row.status, 'flag ' + row.flag));
      info.append(el('h3', row.label), numbers);
      const meter = el('progress');
      meter.max = row.total || 1;
      meter.value = row.correct;
      meter.setAttribute('aria-label', row.label + (row.total ? ' · ' + row.percent + '% correct' : ' · Not started'));
      card.append(info, button('Practice', () => practice({ domain: row.id, credential: true }), 'Practice ' + row.label), meter);
      $('cred-domains').append(card);
    }
    const next = recommend(rows);
    $('cred-practice-btn').onclick = () => practice({ domain: next.id, credential: true });
    $('cred-retry-btn').hidden = !missed;
    $('cred-retry-btn').textContent = 'Review missed ' + credPack.title + ' questions (' + Math.min(missed, 5) + ')';
    $('cred-retry-btn').onclick = () => practice({ missed: true, credential: true });
  }

  // ==================== FULL 4-PART USCIS NATURALIZATION SUITE ====================
  function setUscisTab(tabName) {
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

  function renderCivicsDeckFilters() {
    if (!$('civics-topic-filters')) return;
    const topics = Array.from(new Set(civics.map(c => c.topic)));
    $('civics-topic-filters').replaceChildren();
    const opts = [
      ['all', 'All (' + civics.length + ')'],
      ['6520', '65/20 Core (' + civics.filter(c => c.is6520).length + ')'],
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

  function renderCivicsDeck() {
    if (!$('civics-deck-grid')) return;
    for (const btn of $('civics-topic-filters').children) {
      btn.setAttribute('aria-pressed', String(btn.dataset.civicsFilter === civicsDeckFilter));
    }
    const items = civics.filter(c => {
      if (civicsDeckFilter === 'all') return true;
      if (civicsDeckFilter === '6520') return c.is6520;
      return c.topic === civicsDeckFilter;
    });
    $('civics-deck-count').textContent = 'Showing ' + items.length + ' civics prompt' + (items.length === 1 ? '' : 's') + '.';
    $('civics-deck-grid').replaceChildren();
    for (const item of items) {
      const tile = el('div', undefined, 'mod-tile');
      const meta = el('div', undefined, 'mod-meta');
      meta.append(el('span', '#' + item.id + ' · ' + item.topic), el('span', item.is6520 ? '65/20 Core' : 'Standard'));
      const qEl = el('h3', item.q);
      const det = el('details');
      det.append(el('summary', 'Show example answer'), el('p', item.a));
      const acts = el('div', undefined, 'actions');
      acts.append(
        button('Listen (1.0×)', () => speak(item.q, 1, 'uscis-audio-stop', 'uscis-audio-note'), 'Hear civics question ' + item.id),
        button('Slow (0.75×)', () => speak(item.q, 0.75, 'uscis-audio-stop', 'uscis-audio-note'), 'Hear civics question ' + item.id + ' slowly'),
      );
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
      const det = el('details');
      det.append(el('summary', 'Sample safe response (placeholder only)'), el('p', item.sampleSafeResponse));
      const acts = el('div', undefined, 'actions');
      acts.append(
        button('Listen (1.0×)', () => speak(item.officerPrompt, 1, 'uscis-audio-stop', 'uscis-audio-note')),
        button('Slow (0.75×)', () => speak(item.officerPrompt, 0.75, 'uscis-audio-stop', 'uscis-audio-note')),
        button('Hear sample', () => speak(item.sampleSafeResponse, 0.9, 'uscis-audio-stop', 'uscis-audio-note')),
      );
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
    head.append(headLeft, el('span', doc.efl + ' · ' + doc.docType, 'doc-badge'));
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
          fb.hidden = false;
          fb.className = 'quiz-fb' + (ok ? '' : ' wrong');
          fb.textContent = (ok ? 'Correct · ' : 'Review · ') + q.explanation;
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

  function renderPassageCard(container, label, passage) {
    container.replaceChildren();
    container.append(
      el('p', label + ' · ' + passage.authorRole, 'overline'),
      el('h3', passage.stance),
    );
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
    renderPassageCard($('hiset-passage-a'), 'Passage A', p.passageA);
    renderPassageCard($('hiset-passage-b'), 'Passage B', p.passageB);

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
      '<table><tbody>' +
      '<tr><th>Word count</th><td>' + m.wordCount + ' / ' + m.targetWords + ' target words</td></tr>' +
      '<tr><th>Paragraph count</th><td>' + m.paragraphCount + '</td></tr>' +
      '<tr><th>Academic transitions detected</th><td>' + m.transitionCount + (m.matchedTransitions.length ? ' (' + escHtml(m.matchedTransitions.join(', ')) + ')' : '') + '</td></tr>' +
      '<tr><th>Passage evidence referenced</th><td>Passage A: ' + (m.citesA ? 'Yes' : 'Not yet') + ' · Passage B: ' + (m.citesB ? 'Yes' : 'Not yet') + '</td></tr>' +
      '</tbody></table>' +
      '<h2>6-Point HiSET Rubric Self-Check (For HiSET Coach Review)</h2>' +
      '<table><thead><tr><th>Self</th><th>Criterion &amp; Score-6 Indicator</th></tr></thead><tbody>' + rubricRows + '</tbody></table>' +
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
    $('nmrc-hear-sample').hidden = true;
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
        '<table><tbody>' +
        '<tr><th>Situation</th><td>' + escHtml(st.s || '(Write your notes: ' + q.starGuide.situation + ')') + '</td></tr>' +
        '<tr><th>Task</th><td>' + escHtml(st.t || '(Write your notes: ' + q.starGuide.task + ')') + '</td></tr>' +
        '<tr><th>Action</th><td>' + escHtml(st.a || '(Write your notes: ' + q.starGuide.action + ')') + '</td></tr>' +
        '<tr><th>Result</th><td>' + escHtml(st.r || '(Write your notes: ' + q.starGuide.result + ')') + '</td></tr>' +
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

  // ==================== MILESTONE CERTIFICATE (ZERO-SCRIPT HTML) ====================
  function downloadMilestoneCertificate() {
    const mins = totalStudyMinutes();
    const hrs = (mins / 60).toFixed(2);
    const code = sanitizeCode($('learner-code')?.value) || learnerCode || 'PAE-Learner';
    const tier = mins >= 2400 ? '40-Hour WIOA Post-Test Milestone'
      : mins >= 1200 ? '20-Hour Learning Lab Champion'
      : mins >= 600 ? '10-Hour Learning Lab Milestone'
      : 'Learning Lab Progress Record (Working Toward 10-Hour Milestone)';
    const practiced = new Set(studyLog.map(r => r.track));
    if (Object.keys(esolDone).length) practiced.add('ESOL & Workforce English (' + Object.keys(esolDone).length + ' lessons)');
    if (Object.keys(diglitDone).length) practiced.add('Digital Literacy (' + Object.keys(diglitDone).length + ' modules)');
    if (Object.keys(casasMarks).length) practiced.add('CASAS Authentic Documents (' + Object.keys(casasMarks).length + ' Q)');
    if (spoken) practiced.add('USCIS Oral Civics Mock Interview');
    if (hisetDraft.trim()) practiced.add('HiSET Writing & Essay Workshop');
    if (Object.keys(nmrcNotes).length) practiced.add('NMRC Job Interview Simulator');
    const tracksList = practiced.size ? Array.from(practiced).map(x => '<li>' + escHtml(x) + '</li>').join('') : '<li>General Learning Lab Self-Study</li>';
    const body = '<div class="cert">' +
      '<p class="meta">PORTLAND ADULT EDUCATION · ALLOFLOW LEARNING LAB</p>' +
      '<h1>Learning Lab Milestone Certificate</h1>' +
      '<p>This certificate recognizes dedicated self-paced study by learner code:</p>' +
      '<p class="code">' + escHtml(code) + '</p>' +
      '<p><span class="badge">' + escHtml(tier) + '</span></p>' +
      '<p class="cert-hours"><strong>' + escHtml(hrs) + ' total study hours</strong> (' + mins + ' minutes logged)</p>' +
      '<p class="meta">Issued: ' + escHtml(todayIso()) + '</p>' +
      '<div class="box cert-list"><strong>Tracks &amp; Labs Practiced</strong><ul>' + tracksList + '</ul></div>' +
      '<p class="meta">Informal study-hour recognition generated offline with zero scripts and zero personal information. Official WIOA/NRS attendance verification is maintained by Portland Adult Education staff.</p>' +
      '</div>';
    downloadZeroScriptHtml('PAE-Milestone-Certificate-' + todayIso() + '.html', 'PAE Learning Lab Milestone Certificate', body);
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
    releaseAudio();
    activeEsolMod = mod;
    $('esol-track-badge').textContent = mod.trackLabel;
    $('esol-mod-overline').textContent = mod.group === 'esol' ? 'ESOL Level ' + mod.level + ' · Self-Paced' : 'Workforce English Track';
    $('esol-mod-title').textContent = mod.title;
    $('esol-mod-goal').textContent = mod.goal;
    $('esol-vocab').replaceChildren();
    for (const [term, def] of mod.vocab) {
      $('esol-vocab').append(el('dt', term), el('dd', def));
    }
    $('esol-transcript').textContent = mod.passage;
    $('esol-transcript').hidden = true;
    $('esol-toggle-script').textContent = t('showTranscript', 'Show transcript');
    $('esol-toggle-script').setAttribute('aria-expanded', 'false');
    $('esol-questions').replaceChildren();
    mod.questions.forEach((q, idx) => {
      const box = el('fieldset', undefined, 'quiz-item');
      box.append(el('legend', 'Check ' + (idx + 1) + ': ' + q.prompt));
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
          fb.textContent = (ok ? 'Correct · ' : 'Try again · ') + q.explanation;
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
      const hearBtn = button('Hear phrase', () => speak(phrase, Number($('esol-pace').value), 'esol-stop', 'esol-voice-note'), 'Hear shadowing phrase ' + (idx + 1));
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
    const scoreLine = sc.pct >= 80
      ? sc.correct + ' / ' + sc.total + ' (' + sc.pct + '% — Mastery Achieved)'
      : 'Completed Hands-On Skills Checklist & Module Practice';
    const checksHtml = mod.checklist.map(step => '<li>' + escHtml(step) + '</li>').join('');
    const body = '<div class="cert">' +
      '<p class="meta">PORTLAND ADULT EDUCATION · ALLOFLOW LEARNING LAB</p>' +
      '<h1>Northstar Digital Literacy Practice Certificate</h1>' +
      '<p>This Practice Mastery Certificate recognizes completion of:</p>' +
      '<p class="code">' + escHtml(mod.certificateTitle || mod.title) + '</p>' +
      '<p><span class="badge">' + escHtml(mod.northstarStandard || mod.northstarArea) + ' · ' + escHtml(String(mod.tvmHours || 1.5)) + ' hrs WIOA TVM</span></p>' +
      '<p class="cert-info">Learner Code: <strong>' + escHtml(code) + '</strong> · Date: <strong>' + escHtml(todayIso()) + '</strong></p>' +
      '<p>Practice Mastery Check: <strong>' + escHtml(scoreLine) + '</strong></p>' +
      '<div class="box cert-list"><strong>Verified Practice Skills Checklist</strong><ul>' + checksHtml + '</ul></div>' +
      '<p class="meta"><strong>Disclaimer:</strong> Practice Mastery Certificate — Official proctored Northstar Digital Literacy Certificates are issued by authorized PAE proctors.</p>' +
      '<p class="meta">Generated 100% offline with zero scripts and zero personal data stored.</p>' +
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
      const statusText = diglitDone[mod.id]
        ? (sc && sc.pct ? 'Completed · ' + sc.pct + '%' : 'Completed')
        : (sc && sc.correct ? sc.pct + '% tried' : '5 tasks');
      meta.append(el('span', mod.northstarArea), el('span', statusText));
      const badges = el('div', undefined, 'ns-badges');
      if (mod.northstarStandard) badges.append(el('span', mod.northstarStandard, 'ns-pill'));
      if (mod.tvmHours) badges.append(el('span', mod.tvmHours + ' hrs TVM', 'ns-pill tvm'));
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
    releaseAudio();
    activeDigLitMod = mod;
    $('diglit-area-badge').textContent = (mod.northstarStandard || mod.northstarArea) + (mod.tvmHours ? ' · ' + mod.tvmHours + ' hrs TVM' : '');
    $('diglit-mod-title').textContent = mod.title;
    $('diglit-mod-summary').textContent = mod.summary;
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
    mod.tasks.forEach((taskItem, idx) => {
      const box = el('fieldset', undefined, 'quiz-item');
      box.append(el('legend', 'Task ' + (idx + 1) + ': ' + taskItem.prompt));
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

  function totalStudyMinutes() {
    return studyLog.reduce((sum, entry) => sum + entry.minutes, 0);
  }
  function milestoneStatusFor(totalMins) {
    if (totalMins >= 2400) return '40+ hr WIOA Post-Test Milestone';
    if (totalMins >= 1200) return '20+ hr Learning Lab Champion';
    if (totalMins >= 600) return '10+ hr Learning Lab Milestone';
    return 'Working toward 10-hour milestone';
  }
  function logStudyMinutes(minutes, trackName, noteText) {
    const mins = Math.round(Number(minutes));
    if (!Number.isFinite(mins) || mins < 1 || mins > 600) {
      notify('Enter between 1 and 600 minutes to log a study session.');
      return;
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
    });
    const nextMins = totalStudyMinutes();
    renderHoursTracker();
    updateSaveButtonLabels();
    if (prevMins < 600 && nextMins >= 600) {
      notify('Milestone reached! You passed 10 study hours (' + (nextMins / 60).toFixed(2) + ' hrs) in the PAE Learning Lab!');
    } else {
      notify('Logged ' + mins + ' minutes under ' + (trackName || $('log-track').value) + '.');
    }
  }
  function renderHoursTracker() {
    const mins = totalStudyMinutes();
    const hrs = (mins / 60).toFixed(2);
    $('hours-total').textContent = hrs + ' hrs logged (' + mins + ' min)';
    if ($('learner-code').value !== learnerCode && document.activeElement !== $('learner-code')) {
      $('learner-code').value = learnerCode;
    }
    const meter = $('milestone-meter');
    const goalMins = mins >= 1200 ? 2400 : mins >= 600 ? 1200 : 600;
    meter.max = goalMins;
    meter.value = Math.min(mins, goalMins);
    const box = $('milestone-box');
    const reached10 = mins >= 600;
    box.classList.toggle('celebrate', reached10);
    $('milestone-label').textContent = reached10
      ? 'Celebration · ' + hrs + ' study hours completed!'
      : 'Goal: 10.0 study hours (' + mins + ' / 600 minutes)';
    $('milestone-badge').textContent = milestoneStatusFor(mins);
    $('milestone-badge').className = 'flag ' + (reached10 ? 'ready' : '');
    $('milestone-msg').textContent = reached10
      ? 'Congratulations on crossing the 10-hour PAE Learning Lab milestone! Export your WIOA proxy-hour CSV or print your Milestone Certificate.'
      : 'Log ' + (600 - mins) + ' more minutes (' + ((600 - mins) / 60).toFixed(1) + ' hrs) to celebrate your 10-hour Learning Lab milestone.';
    waitlist?.refreshReceipt();
    const tbody = $('hours-tbody');
    tbody.replaceChildren();
    if (!studyLog.length) {
      const tr = tbody.insertRow();
      const td = el('td', 'No study sessions logged yet. Start the timer or tap +15 / +30 / +60 min.', 'small');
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
        el('td', String(entry.minutes)),
      );
      const act = el('td');
      act.append(button('Remove', () => {
        studyLog.splice(idx, 1);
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
  function exportWioaCsv() {
    if (!studyLog.length) {
      notify('Log at least one study session before exporting your WIOA CSV.');
      return;
    }
    const header = ['learner_code', 'session_date', 'program_track', 'activity_note', 'minutes', 'proxy_hours', 'cumulative_hours', 'milestone_status'].join(',');
    let runningMins = 0;
    const lines = [header];
    for (const row of studyLog) {
      runningMins += row.minutes;
      const proxyHrs = (row.minutes / 60).toFixed(2);
      const cumHrs = (runningMins / 60).toFixed(2);
      lines.push([
        csvCell(row.code || 'PAE-Learner'),
        csvCell(row.date),
        csvCell(row.track),
        csvCell(row.note || 'Learning Lab self-study'),
        row.minutes,
        proxyHrs,
        cumHrs,
        csvCell(milestoneStatusFor(runningMins)),
      ].join(','));
    }
    const csvText = lines.join('\r\n') + '\r\n';
    const link = el('a');
    try {
      link.href = URL.createObjectURL(new Blob([csvText], { type: 'text/csv;charset=utf-8' }));
      link.download = 'PAE-WIOA-study-hours-' + todayIso() + '.csv';
      document.body.append(link);
      link.click();
      notify('Downloaded WIOA proxy-hour CSV (' + studyLog.length + ' sessions, zero PII).');
    } catch (_) {
      notify('This browser could not download the CSV file.');
    } finally {
      link.remove();
      if (link.href) setTimeout(() => URL.revokeObjectURL(link.href), 5000);
    }
  }

  function home() {
    releaseAudio();
    round = null;
    activeEsolMod = null;
    activeDigLitMod = null;
    renderBoard();
    view('dashboard', 'title');
  }
  function practice(filter) {
    const activeTrack = filter.credential ? credPack : pack;
    const scoreMap = filter.credential ? credMarks : marks;
    const items = activeTrack.items.filter(item => (!filter.domain || filter.domain === item.domainId) &&
      (!filter.topic || filter.topic === item.topic) && (!filter.missed || scoreMap[item.id] === false));
    if (!items.length) return home();
    const rank = item => scoreMap[item.id] === undefined ? 0 : scoreMap[item.id] ? 2 : 1;
    const selected = shuffle(items).sort((a, b) => rank(a) - rank(b)).slice(0, 5);
    round = { items: selected, index: 0, correct: 0, review: [], filter, track: activeTrack, scoreMap };
    renderQuestion();
  }
  function interview(total) {
    const only6520 = !!$('civics-6520')?.checked;
    let chosen;
    if (only6520) {
      const pool = civics.filter(c => c.is6520);
      chosen = shuffle(pool).slice(0, Math.min(total, pool.length));
    } else {
      // Sample across all 6 civics topics so every round is balanced and distinct.
      const byTopic = new Map();
      for (const c of civics) {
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
    const items = chosen.map(c => ({ number: c.id, prompt: c.q, answer: c.a, topic: c.topic, is6520: c.is6520 }));
    round = { items, index: 0, correct: 0, review: [], oral: true, only6520 };
    renderQuestion();
  }
  function renderQuestion() {
    releaseAudio();
    const item = round.items[round.index];
    round.checked = false;
    $('position').textContent = 'Question ' + (round.index + 1) + ' of ' + round.items.length;
    $('topic').textContent = round.oral
      ? ('Spoken civics practice' + (round.only6520 ? ' · 65/20 Special Consideration' : '') + (item.topic ? ' · ' + item.topic : ''))
      : round.track.title + ' · ' + item.topic;
    $('prompt').textContent = item.prompt;
    $('choice-area').hidden = !!round.oral;
    $('spoken-area').hidden = !round.oral;
    $('feedback').hidden = true;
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
        const label = el('label');
        const radio = el('input');
        radio.type = 'radio';
        radio.name = 'answer';
        radio.value = original;
        radio.onchange = () => { $('check').disabled = false; };
        label.append(radio, el('span', 'ABCD'[index] + '. ' + item.choices[original]));
        $('options').append(label);
      });
    }
    refreshVoice();
    view('lesson', 'prompt');
    if (round.oral && $('auto').checked && !window.AlloPacketUdl?.isScreenReaderQuiet?.() && document.documentElement.dataset.udlSrQuiet !== '1') speak(item.prompt);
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
      $('verdict').textContent = 'Example answer';
      $('model').textContent = item.answer;
      $('why').textContent = 'Related topic · ' + (item.topic || 'USCIS civics') + ' · USCIS study list, question ' + item.number + (item.is6520 ? ' (65/20 core).' : '.');
    } else {
      const correct = Number(selected.value) === item.answerIndex;
      round.scoreMap[item.id] = correct;
      if (correct) ++round.correct;
      else round.review.push(item);
      $('check').hidden = true;
      $('choices').disabled = true;
      $('feedback').classList.toggle('review', !correct);
      $('verdict').textContent = correct ? 'Correct' : 'Let’s review';
      $('model').textContent = 'Answer · ' + item.choices[item.answerIndex];
      $('why').textContent = item.rationale;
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
    if (round.oral) spoken = { correct: round.correct, total };
    $('round-name').textContent = round.oral ? 'Civics mock interview' : round.track.title + ' · Practice set';
    $('result').textContent = round.correct + ' of ' + total + (round.oral ? ' self-rated correct' : ' correct');
    $('takeaway').textContent = round.oral
      ? 'This self-check stays separate from multiple-choice results. The real interview follows USCIS rules and may use different questions.'
      : 'Your scorecard now includes these answers. Save a new copy if you want to keep them.';
    $('review').replaceChildren();
    if (round.review.length) {
      $('review').append(el('p', 'Open any question to review it.'));
      for (const item of round.review) {
        const details = el('details');
        details.append(el('summary', item.prompt), el('p', round.oral ? item.answer : item.choices[item.answerIndex]));
        if (!round.oral) details.append(el('p', item.rationale));
        $('review').append(details);
      }
    }
    const remainingMissed = !round.oral && round.track.items.some(item => round.scoreMap[item.id] === false);
    $('repeat').hidden = !!(round.filter && round.filter.missed && !remainingMissed);
    $('repeat').onclick = () => round.oral ? interview(total) : practice(round.filter);
    renderBoard();
    view('summary', 'result');
  }

  // ==================== AUDIO: OPTIONAL COMPANION MP3 + LOCAL SPEECH FALLBACK ====================
  let utterance = null;
  let companionAudio = null;

  function canTryCompanionAudio() {
    if (typeof Audio !== 'function') return false;
    try {
      const probe = new Audio();
      if (typeof probe.play !== 'function') return false;
      if (typeof probe.canPlayType === 'function' && !probe.canPlayType('audio/mpeg')) return false;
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
    $('auto').disabled = !available || document.documentElement.dataset.udlSrQuiet === '1' || document.documentElement.dataset.alloSrQuiet === '1';
    $('auto-label').textContent = available ? t('readEachAloud', 'Read each question aloud') : 'Text mode · No local English voice';
    $('voice-note').textContent = available ? '' : 'No local English voice is available. Read the question on screen or ask a partner to read it.';
    $('hear-question').hidden = $('hear-answer').hidden = $('pace-label').hidden = !available;
    $('hear-options').hidden = !available || !!round?.oral;
    if ($('esol-voice-note')) {
      $('esol-voice-note').textContent = (available || hasAudioHook) ? '' : 'No local English voice is available on this device. Tap Show transcript to read the dialogue.';
      $('esol-play').hidden = !available && !hasAudioHook;
    }
  }

  function hideAllStopButtons() {
    for (const id of ['wl-stop', 'stop-speech', 'esol-stop', 'casas-audio-stop', 'uscis-audio-stop', 'nmrc-audio-stop', 'rp-audio-stop', 'pb-audio-stop', 'prelit-audio-stop']) {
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
      audio = new Audio('./pae_audio/' + safeId + '.mp3');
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
      if ($(stopBtnId)) $(stopBtnId).hidden = true;
      hideMobileAudioBar();
      speak(text, playRate, stopBtnId, noteId);
    };
    audio.onerror = fallback;
    audio.onended = () => {
      if (companionAudio !== audio) return;
      companionAudio = null;
      if ($(stopBtnId)) $(stopBtnId).hidden = true;
      hideMobileAudioBar();
    };
    try {
      const result = audio.play();
      if (result && typeof result.catch === 'function') result.catch(fallback);
    } catch (_) {
      fallback();
    }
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

  // Lazy on-demand 12-language survival phrasebook studio MP3 hook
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
    let audio;
    try {
      audio = new Audio('./pae_multilingual_audio/' + safeLang + '/' + safeId + '.mp3');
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
      if ($(stopBtnId)) $(stopBtnId).hidden = true;
      hideMobileAudioBar();
      speakInLang(text, safeLang, playRate, stopBtnId, noteId);
    };
    audio.onerror = fallback;
    audio.onended = () => {
      if (companionAudio !== audio) return;
      companionAudio = null;
      if ($(stopBtnId)) $(stopBtnId).hidden = true;
      hideMobileAudioBar();
    };
    try {
      const result = audio.play();
      if (result && typeof result.catch === 'function') result.catch(fallback);
    } catch (_) {
      fallback();
    }
  }

  // PAE v4 Upgrade #3: On-demand Pre-Literate 11-language spoken gloss MP3 hook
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
    let audio;
    try {
      audio = new Audio('./pae_prelit_audio/' + safeLang + '/' + safeId + '.mp3');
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
      if ($(stopBtnId)) $(stopBtnId).hidden = true;
      hideMobileAudioBar();
      speakInLang(text, safeLang, playRate, stopBtnId, noteId);
    };
    audio.onerror = fallback;
    audio.onended = () => {
      if (companionAudio !== audio) return;
      companionAudio = null;
      if ($(stopBtnId)) $(stopBtnId).hidden = true;
      hideMobileAudioBar();
    };
    try {
      const result = audio.play();
      if (result && typeof result.catch === 'function') result.catch(fallback);
    } catch (_) {
      fallback();
    }
  }

  function playPaeAudio(audioId, text, rate = 1, stopBtnId = 'prelit-audio-stop', noteId = 'prelit-audio-note') {
    return speakOrPlayAudio(audioId, text, rate, stopBtnId, noteId);
  }

  // PAE v4.1: Guided 3-Path Stepper studio audio hook (plays local ./pae_audio/, ./pae_prelit_audio/,
  // or ./pae_multilingual_audio/ MP3s via companionAudio + sticky #pae-mobile-audio-bar with speech fallback).
  function playGuidedAudioUrl(url, fallbackText, langCode = 'en') {
    if (capture) return;
    const cleanLang = normalizeLangCode(langCode) || 'en';
    const trimmedUrl = String(url || '').trim();
    const safeUrl = /^\.\/(?:pae_audio|pae_prelit_audio|pae_multilingual_audio)\/[a-z0-9_/-]+\.mp3$/i.test(trimmedUrl)
      ? trimmedUrl
      : '';
    const text = String(fallbackText || '').trim();
    if (!safeUrl || !canTryCompanionAudio()) {
      return speakInLang(text, cleanLang, 1, 'stop-speech', 'voice-note');
    }
    stopPlayback();
    let audio;
    try {
      audio = new Audio(safeUrl);
      audio.playbackRate = 1;
    } catch (_) {
      return speakInLang(text, cleanLang, 1, 'stop-speech', 'voice-note');
    }
    companionAudio = audio;
    showMobileAudioBar(text || safeUrl, () => playGuidedAudioUrl(safeUrl, text, cleanLang), cleanLang);
    let fellBack = false;
    const fallback = () => {
      if (fellBack || companionAudio !== audio) return;
      fellBack = true;
      companionAudio = null;
      hideMobileAudioBar();
      speakInLang(text, cleanLang, 1, 'stop-speech', 'voice-note');
    };
    audio.onerror = fallback;
    audio.onended = () => {
      if (companionAudio !== audio) return;
      companionAudio = null;
      hideMobileAudioBar();
    };
    try {
      const result = audio.play();
      if (result && typeof result.catch === 'function') result.catch(fallback);
    } catch (_) {
      fallback();
    }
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
      sheet.append(el('p', 'Learning Lab study hours · ' + (mins / 60).toFixed(2) + ' hrs (' + mins + ' min) · ' + milestoneStatusFor(mins)));
    }
    sheet.append(el('p', 'Next step · ' + pack.title + ' · ' + recommend(stats(pack, marks)).label, 'next'));
    sheet.append(el('p', 'When I will practice again ____________________________________'));
  }

  function save() {
    const link = el('a');
    try {
      saveCurrentNmrcStar();
      const payload = { pack: pack.id, marks, spoken };
      if (uiLang && uiLang !== 'en') payload.uiLang = uiLang;
      if (Object.keys(credMarks).length) payload.credMarks = credMarks;
      if (Object.keys(esolDone).length) payload.esolDone = esolDone;
      if (Object.keys(diglitDone).length) payload.diglitDone = diglitDone;
      if (Object.keys(casasMarks).length) payload.casasMarks = casasMarks;
      if (Object.keys(readingDone).length) payload.readingDone = readingDone;
      if (Object.keys(writingDone).length) payload.writingDone = writingDone;
      if (hisetDraft.trim() && activeHisetPrompt) {
        payload.hisetPromptId = activeHisetPrompt.id;
        payload.hisetDraft = hisetDraft;
      }
      if (Object.keys(hisetRubric).length) payload.hisetRubric = hisetRubric;
      if (Object.keys(nmrcNotes).length) payload.nmrcNotes = nmrcNotes;
      if (studyLog.length) payload.studyLog = studyLog;
      if (learnerCode) payload.learnerCode = learnerCode;
      if (Object.keys(rpDone).length) payload.rpDone = rpDone;
      if (Object.keys(shadowDone).length) payload.shadowDone = shadowDone;
      if (Object.keys(signMarks).length) payload.signMarks = signMarks;
      if (Object.keys(cmMarks).length) payload.cmMarks = cmMarks;
      if (lastHisetExam) payload.lastHisetExam = lastHisetExam;
      if (Object.keys(prelitDrillMarks).length) payload.prelitDrillMarks = prelitDrillMarks;
      const savedDigLitScores = {};
      for (const [k, sc] of Object.entries(diglitScores)) {
        if (sc && sc.correct > 0) savedDigLitScores[k] = { correct: sc.correct, total: sc.total, pct: sc.pct };
      }
      if (Object.keys(savedDigLitScores).length) payload.diglitScores = savedDigLitScores;
      if (diagResults.formA || diagResults.formB) payload.diagResults = diagResults;
      if (Object.keys(tvmOverrides).length) payload.tvmOverrides = tvmOverrides;
      if (viewMode === 'coach') payload.viewMode = 'coach';
      if (document.documentElement.dataset.udlSrQuiet === '1') payload.srQuiet = true;
      if (prelitAudioFirst) payload.prelitAudioFirst = true;
      const seed = JSON.stringify(payload).replace(/</g, '\\u003c');
      const marker = '<script id="pae-start" type="application/json">{}<\/script>';
      if (!template.includes(marker)) throw Error('Offline template unavailable');
      const html = template.replace(marker, () => marker.replace('{}', seed));
      link.href = URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' }));
      link.download = 'AlloFlow-study-' + todayIso() + '.html';
      document.body.append(link);
      link.click();
      notify('Open the downloaded HTML file to continue offline. Keep it private if it contains scores.');
    } catch (_) {
      notify('This browser could not save the file. Print your scorecard or use another browser.');
    } finally {
      link.remove();
      if (link.href) setTimeout(() => URL.revokeObjectURL(link.href), 5000);
    }
  }

  function clearAllSession(opts = {}) {
    const nextStudent = Boolean(opts && opts.nextStudent);
    stopTimer();
    stopHisetTimer();
    stopHisetExamTimer();
    releaseAudio();
    cleanupV4Engines({ reset: true });
    try { window.speechSynthesis?.cancel?.(); } catch (_) {}
    if ($('mic-note')) $('mic-note').textContent = '';
    if ($('rp-mic-note')) $('rp-mic-note').textContent = '';
    timerSeconds = 0;
    updateTimerDisplay();
    hisetSecondsLeft = (activeHisetPrompt?.suggestedMinutes || 45) * 60;
    updateHisetTimerDisplay();
    Object.keys(marks).forEach(id => delete marks[id]);
    Object.keys(credMarks).forEach(id => delete credMarks[id]);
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
    Object.keys(tvmOverrides).forEach(id => delete tvmOverrides[id]);
    Object.keys(assignedUnitDone).forEach(id => delete assignedUnitDone[id]);
    diagResults.formA = null;
    diagResults.formB = null;
    diagSession = null;
    hisetExam = null;
    lastHisetExam = null;
    resetHisetExamView();
    if ($('hiset-calc-display')) $('hiset-calc-display').value = '0';
    if ($('hiset-calc-note')) $('hiset-calc-note').textContent = '';
    if ($('diag-runner')) $('diag-runner').hidden = true;
    renderDiagnosticResults();
    prelitDrillIdx = 0;
    if (prelitAudioFirst) setPrelitAudioFirst(false, { silent: true });
    renderPrelitDrillStage();
    renderTvmTable();
    activeAssignedPlaylist = null;
    renderAssignedPlaylistBanner();
    clearRollupData(true);
    clearJobSandboxForm();
    if ($('sb-pw-input')) { $('sb-pw-input').value = ''; evaluatePracticePassword(''); }
    hisetDraft = '';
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
    $('review').replaceChildren();
    $('result').textContent = '';
    renderCasasStage();
    renderReadingCard();
    renderWritingCard();
    updateHisetAnalysis();
    renderNmrcStage();
    renderRoleplayList();
    renderRoleplayStage();
    renderShadowDrills();
    renderEmailSandbox();
    renderReplyBuilder();
    renderFileOrganizer();
    renderRoadSigns();
    renderClinicalMath();
    for (const det of document.querySelectorAll('details.pae-more-tools')) det.open = false;
    setPaeViewMode('learner', { silent: true });
    home();
    setStudioTab('tab-dashboard', { scrollTop: true });
    waitlist?.reset(uiLang);
    notify(nextStudent
      ? t('nextStudentCleared', 'Screen cleared for the next student.')
      : 'This session is clear. Previously saved files are unchanged.');
  }

  // ==================== EVENT WIRING ====================
  $('print').onclick = () => { waitlist?.resetPrint(); printSheet(); window.print(); };
  window.addEventListener('beforeprint', () => { if (!waitlist?.printing()) printSheet(); });
  $('save').onclick = $('save-bottom').onclick = save;
  if ($('pae-next-student-btn')) {
    $('pae-next-student-btn').onclick = () => clearAllSession({ nextStudent: true });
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
  $('topic-list').onchange = () => { $('topic-name').textContent = $('topic-list').value; };
  $('topic-set').onclick = () => practice({ topic: $('topic-list').value });
  $('oral10').onclick = $('uscis-launch-10').onclick = () => interview(10);
  $('oral20').onclick = $('uscis-launch-20').onclick = () => interview(20);
  $('civics-6520').onchange = () => {
    if ($('uscis-6520-sync')) $('uscis-6520-sync').checked = $('civics-6520').checked;
  };
  if ($('uscis-6520-sync')) {
    $('uscis-6520-sync').onchange = () => {
      $('civics-6520').checked = $('uscis-6520-sync').checked;
    };
  }
  $('home').onclick = $('done').onclick = $('esol-back').onclick = $('esol-done-btn').onclick = $('diglit-back').onclick = $('diglit-done-btn').onclick = home;
  $('check').onclick = $('reveal').onclick = feedback;
  $('advance').onclick = () => advance();
  $('got-it').onclick = () => advance(true);
  $('again').onclick = () => advance(false);
  $('hear-question').onclick = () => speak($('prompt').textContent);
  $('hear-options').onclick = () => speak(Array.from($('options').children, node => node.textContent).join('. '));
  $('hear-answer').onclick = () => speak($('model').textContent + (round.oral ? '' : ' ' + $('why').textContent));
  for (const stopId of ['stop-speech', 'esol-stop', 'casas-audio-stop', 'uscis-audio-stop', 'nmrc-audio-stop', 'rp-audio-stop', 'pb-audio-stop', 'prelit-audio-stop']) {
    if ($(stopId)) $(stopId).onclick = stopPlayback;
  }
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
  $('nmrc-play-normal').onclick = () => {
    if (activeNmrcQ) speakOrPlayAudio('nmrc-' + activeNmrcQ.id, activeNmrcQ.question, 1, 'nmrc-audio-stop', 'nmrc-audio-note');
  };
  $('nmrc-play-slow').onclick = () => {
    if (activeNmrcQ) speakOrPlayAudio('nmrc-' + activeNmrcQ.id, activeNmrcQ.question, 0.75, 'nmrc-audio-stop', 'nmrc-audio-note');
  };
  for (const starId of ['nmrc-star-s', 'nmrc-star-t', 'nmrc-star-a', 'nmrc-star-r']) {
    $(starId).oninput = saveCurrentNmrcStar;
  }
  $('nmrc-sample-toggle').onclick = () => {
    const show = $('nmrc-sample-box').hidden;
    $('nmrc-sample-box').hidden = !show;
    $('nmrc-hear-sample').hidden = !show;
    $('nmrc-sample-toggle').setAttribute('aria-expanded', String(show));
    $('nmrc-sample-toggle').textContent = show ? 'Hide sample strong answer' : 'Show sample strong answer';
  };
  $('nmrc-hear-sample').onclick = () => {
    if (activeNmrcQ) speak(activeNmrcQ.sampleAnswer, 0.9, 'nmrc-audio-stop', 'nmrc-audio-note');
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
    $('waitlist-result').textContent = 'Self-check: ' + right + ' of 5 correct · Suggested starting point: ESOL Level ' + level + '. Tap Level ' + level + ' below to begin!';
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
    const area = activeEsolMod.group === 'esol' ? 'ESOL Levels 1-5' : 'Workforce English';
    logStudyMinutes(20, area, activeEsolMod.title);
    home();
  };
  $('diglit-complete-btn').onclick = () => {
    if (!activeDigLitMod) return;
    diglitDone[activeDigLitMod.id] = true;
    logStudyMinutes(20, 'Digital Literacy', activeDigLitMod.title);
    home();
  };
  if ($('diglit-cert-btn')) {
    $('diglit-cert-btn').onclick = () => {
      if (activeDigLitMod) downloadNorthstarPracticeCertificate(activeDigLitMod);
    };
  }

  // Study-Hour & 10/20/40-Hour Milestone Tracker controls
  $('learner-code').oninput = () => { learnerCode = sanitizeCode($('learner-code').value); };
  $('timer-toggle').onclick = () => {
    if (timerId) {
      stopTimer();
      notify('Session timer paused at ' + $('timer-display').textContent + '.');
    } else {
      timerId = setInterval(() => {
        timerSeconds += 1;
        updateTimerDisplay();
      }, 1000);
      $('timer-toggle').textContent = t('stopTimer', 'Stop timer');
    }
  };
  $('timer-log').onclick = () => {
    const mins = Math.max(1, Math.round(timerSeconds / 60));
    stopTimer();
    timerSeconds = 0;
    updateTimerDisplay();
    logStudyMinutes(mins, $('log-track').value, $('log-note').value || 'Timed Learning Lab session');
    $('log-note').value = '';
  };
  for (const btn of document.querySelectorAll('[data-quick-min]')) {
    btn.onclick = () => {
      logStudyMinutes(Number(btn.dataset.quickMin), $('log-track').value, $('log-note').value || 'Learning Lab self-study');
      $('log-note').value = '';
    };
  }
  $('add-custom-min').onclick = () => {
    const mins = Number($('custom-min').value);
    logStudyMinutes(mins, $('log-track').value, $('log-note').value || 'Learning Lab study block');
    $('log-note').value = '';
  };
  $('export-csv').onclick = exportWioaCsv;
  $('print-cert-btn').onclick = downloadMilestoneCertificate;
  $('clear-hours').onclick = () => {
    stopTimer();
    timerSeconds = 0;
    updateTimerDisplay();
    studyLog = [];
    learnerCode = '';
    $('learner-code').value = '';
    $('log-note').value = '';
    Object.keys(tvmOverrides).forEach(id => delete tvmOverrides[id]);
    clearRollupData(true);
    releaseAudio();
    renderHoursTracker();
    renderTvmTable();
    notify('Cleared study-hour log, TVM overrides, coordinator rollup, and recordings from this borrowed device.');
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
    'diglit-sandboxes-lab': 'tab-diglit',
    'cred-lab': 'tab-career',
    'career-v4-exams-lab': 'tab-career',
    'road-signs-lab': 'tab-career',
    'clinical-math-lab': 'tab-career',
    'nmrc-interview-lab': 'tab-career',
    'hours-lab': 'tab-hours',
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

  function setPaeViewMode(mode, opts = {}) {
    viewMode = mode === 'coach' ? 'coach' : 'learner';
    if (viewMode === 'coach') waitlist?.openTools();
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

  function openCoachTarget(targetId) {
    setPaeViewMode('coach', { silent: true });
    if ($('dashboard').hidden) view('dashboard');
    const targetTab = ANCHOR_TO_TAB[targetId] || 'tab-hours';
    setStudioTab(targetTab, { scrollTop: false });
    const targetEl = $(targetId);
    if (targetEl) {
      revealAncestorDetails(targetEl);
      const focusEl = targetEl.matches('h1, h2, h3, [tabindex]')
        ? targetEl
        : (targetEl.querySelector('h2[tabindex], h2, h1') || targetEl);
      if (typeof targetEl.scrollIntoView === 'function') targetEl.scrollIntoView({ behavior: 'auto', block: 'start' });
      if (focusEl && typeof focusEl.focus === 'function') focusEl.focus({ preventScroll: true });
    }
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
      $('welcome-diagnostic-link').onclick = () => {
        if ($('dashboard').hidden) view('dashboard');
        setStudioTab('tab-dashboard', { scrollTop: false });
        const diagEl = $('diagnostic-lab');
        if (diagEl) {
          revealAncestorDetails(diagEl);
          if (typeof diagEl.scrollIntoView === 'function') diagEl.scrollIntoView({ behavior: 'auto', block: 'start' });
          if ($('diagnostic-title')) $('diagnostic-title').focus?.({ preventScroll: true });
        }
      };
    }
    for (const btn of document.querySelectorAll('[data-coach-jump]')) {
      btn.addEventListener('click', event => {
        const targetId = btn.dataset.coachJump;
        if (!targetId) return;
        event.preventDefault();
        openCoachTarget(targetId);
      });
    }
  }

  function setStudioTab(tabId, opts = {}) {
    if (!STUDIO_TABS.includes(tabId)) return;
    waitlist?.openTools();
    activeStudioTab = tabId;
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
    if (opts.scrollTop) window.scrollTo(0, 0);
  }

  function initStudioTabs() {
    const bar = $('studio-tabs');
    if (!bar) return;
    const buttons = Array.from(bar.querySelectorAll('button[role="tab"]'));
    buttons.forEach((btn, idx) => {
      btn.onclick = () => setStudioTab(btn.dataset.studioTab, { scrollTop: false });
      btn.onkeydown = event => {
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
      const link = event.target?.closest?.('a[href^="#"]');
      if (!link) return;
      const hash = link.getAttribute('href').slice(1);
      if (!hash || hash === 'main') return;
      const targetTab = ANCHOR_TO_TAB[hash];
      if (!targetTab) return;
      event.preventDefault();
      if (COACH_ANCHORS.has(hash)) setPaeViewMode('coach', { silent: true });
      if ($('dashboard').hidden) view('dashboard');
      setStudioTab(targetTab);
      const targetEl = $(hash);
      if (targetEl) {
        revealAncestorDetails(targetEl);
        const focusEl = targetEl.matches('h1, h2, h3, [tabindex]')
          ? targetEl
          : (targetEl.querySelector('h2[tabindex], h2, h1') || targetEl);
        if (typeof targetEl.scrollIntoView === 'function') targetEl.scrollIntoView({ behavior: 'auto', block: 'start' });
        if (focusEl && typeof focusEl.focus === 'function') focusEl.focus({ preventScroll: true });
      }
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
      if (!hisetExam || hisetExam.paused || hisetExam.finished) return;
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
      const status = p >= 80 ? 'Ready to Schedule (≥80%)' : p >= 60 ? 'Building Readiness (60–79%)' : 'Needs Review (<60%)';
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
    $('hiset-exam-time-used').textContent = 'Time used: ' + formatMmSs(usedSec) + ' · ' + (pct >= 80 ? 'Ready to Schedule' : 'Keep Building');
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
          el('p', m.item.rationale),
        );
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
      '<tr><td>' + escHtml(r.label) + '</td><td>' + r.correct + ' / ' + r.total + '</td><td>' + r.percent + '%</td><td><span class="badge">' + escHtml(r.status) + '</span></td></tr>'
    ).join('');
    const body = '<h1>HiSET Coach Readiness Report</h1>' +
      '<p class="meta">Portland Adult Education · Learning Lab · Learner code: <strong>' + escHtml(code) + '</strong> · Date: ' + escHtml(lastHisetExam.date) + '</p>' +
      '<div class="box"><strong>' + escHtml(lastHisetExam.title) + '</strong>' +
      '<p class="exam-score"><strong>Overall Score: ' + lastHisetExam.correct + ' / ' + lastHisetExam.total + ' (' + lastHisetExam.percent + '%)</strong> · Time used: ' + escHtml(lastHisetExam.timeUsed) + '</p>' +
      '<p>Scheduling recommendation: <span class="badge">' + (lastHisetExam.percent >= 80 ? 'Ready to Discuss Official HiSET Scheduling' : 'Continue Targeted Subtest Practice') + '</span></p></div>' +
      '<h2>Subtest Breakdown</h2>' +
      '<table><thead><tr><th>HiSET Subtest</th><th>Correct</th><th>Percent</th><th>Readiness Indicator</th></tr></thead><tbody>' + rowsHtml + '</tbody></table>' +
      '<p class="meta">Independent practice report generated offline with zero scripts or external tracking. Unaffiliated with HiSET / PSI; official readiness is confirmed by Portland Adult Education staff.</p>';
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
      hisetExam.index -= 1;
      renderHisetExamPalette();
      renderHisetExamQuestion();
    };
    $('hiset-exam-next').onclick = () => {
      if (!hisetExam || hisetExam.index >= hisetExam.items.length - 1) return;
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
    $('hiset-exam-submit').onclick = () => submitHisetExam(false);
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
    } else {
      $('rp-feedback').hidden = true;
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
    $('rp-hear-ideal').onclick = () => {
      if (!activeRp) return;
      speak(activeRp.turns[rpTurnIdx].idealSpokenModel, 0.9, 'rp-audio-stop', 'rp-audio-note');
    };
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
      logStudyMinutes(15, 'ESOL Role-Play & Shadowing', activeRp.title);
      renderRoleplayList();
      updateSaveButtonLabels();
    };
  }

  // ==================== v3 UPGRADE 4: 12-LANGUAGE SURVIVAL PHRASEBOOK ====================
  function visiblePhrases() {
    if (!phrasebook) return [];
    return phrasebook.phrases.filter(p => pbCatFilter === 'all' || p.category === pbCatFilter);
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
    const langMeta = i18n?.languages?.[pbLang] || { label: pbLang, nativeName: pbLang, dir: pbLang === 'ar' ? 'rtl' : 'ltr' };
    $('pb-count').textContent = vis.length + ' phrases · English ↔ ' + langMeta.nativeName;
    $('pb-grid').replaceChildren();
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
    const langMeta = i18n?.languages?.[pbLang] || { label: pbLang, nativeName: pbLang, dir: pbLang === 'ar' ? 'rtl' : 'ltr' };
    const isRtl = langMeta.dir === 'rtl';
    const rows = vis.map(ph =>
      '<tr><td lang="en" dir="ltr"><strong>' + escHtml(ph.text.en) + '</strong><br><span class="meta">' + escHtml(ph.phonetic) + '</span></td>' +
      '<td lang="' + escHtml(pbLang) + '" dir="' + (isRtl ? 'rtl' : 'ltr') + '"' + (isRtl ? ' class="pb-rtl"' : '') + '>' + escHtml(ph.text[pbLang] || ph.text.en) + '</td></tr>'
    ).join('');
    const body = '<h1>Portland Survival Bilingual Pocket Study Card</h1>' +
      '<p class="meta">Portland Adult Education · Learning Lab · English ↔ ' + escHtml(langMeta.nativeName + ' (' + langMeta.label + ')') + ' · ' + vis.length + ' phrases · ' + escHtml(todayIso()) + '</p>' +
      '<table><thead><tr><th>English &amp; Pronunciation Stress</th><th>' + escHtml(langMeta.nativeName) + '</th></tr></thead><tbody>' + rows + '</tbody></table>' +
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
      card.append(wrap, el('p', sign.category + ' · ' + sign.shape, 'overline'), el('h3', sign.name), flipBtn, ruleBox);
      $('signs-study-grid').append(card);
    }

    if (signsMode === 'quiz' && vis.length) {
      if (signsQuizIdx >= vis.length) signsQuizIdx = 0;
      const cur = vis[signsQuizIdx];
      $('signs-q-pos').textContent = 'Sign Quiz ' + (signsQuizIdx + 1) + ' of ' + vis.length;
      $('signs-q-cat').textContent = cur.category + ' · ' + cur.shape;
      $('signs-q-svg').replaceChildren(renderRoadSignSvg(cur));
      $('signs-q-prompt').textContent = cur.quiz.prompt;
      const fb = $('signs-q-fb');
      fb.hidden = true;
      $('signs-q-choices').replaceChildren();
      cur.quiz.choices.forEach((choice, cIdx) => {
        const btn = button('ABCD'[cIdx] + '. ' + choice, () => {
          const ok = cIdx === cur.quiz.answer;
          signMarks[cur.id] = ok;
          fb.hidden = false;
          fb.className = 'quiz-fb' + (ok ? '' : ' wrong');
          fb.textContent = (ok ? 'Correct · ' : 'Review · ') + cur.quiz.explanation;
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
      top.append(meta, el('p', item.scenario, 'small'), el('h3', item.prompt));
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
          fb.hidden = false;
          fb.className = 'quiz-fb' + (ok ? '' : ' wrong');
          fb.textContent = (ok ? 'Correct! ' : 'Not quite — ') + 'Answer: ' + item.choices[item.answer] + '. ' + item.workplaceTip;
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

  function parseWioaCsvText(csvText) {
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
      const note = iNote >= 0 ? cols[iNote] : '';
      let hisetPct = iHiset >= 0 ? Number(cols[iHiset]) : NaN;
      if (!Number.isFinite(hisetPct)) {
        const m = note.match(/HiSET[^0-9]*(\d{2,3})%/i);
        if (m) hisetPct = Number(m[1]);
      }
      rows.push({
        code: sanitizeCode(cols[iCode] || 'PAE-Learner') || 'PAE-Learner',
        date: iDate >= 0 ? cols[iDate].slice(0, 10) : todayIso(),
        track: (iTrack >= 0 && cols[iTrack]) ? cols[iTrack].slice(0, 40) : 'Learning Lab',
        note: note.slice(0, 80),
        minutes: Math.round(mins),
        hisetPct: Number.isFinite(hisetPct) ? Math.min(100, Math.max(0, hisetPct)) : null,
      });
    }
    return rows;
  }

  function clearRollupData(silent = false) {
    rollupRows = [];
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
      const tier = lr.minutes >= 2400 ? '40-Hr Post-Test'
        : lr.minutes >= 1200 ? '20-Hr Champion'
        : lr.minutes >= 600 ? '10-Hr Milestone'
        : 'In Progress';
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
    $('rollup-status-badge').textContent = rollupFileCount + ' file' + (rollupFileCount === 1 ? '' : 's') + ' · ' + sum.learners.length + ' learners';

    $('rollup-kpis').replaceChildren();
    const kpis = [
      ['Total Learners', String(sum.learners.length), true],
      ['Total Lab Hours', sum.totalHours.toFixed(2) + ' hrs', true],
      ['Chalkboard Honor Roll', honor.length + ' learner' + (honor.length === 1 ? '' : 's') + ' (10/20/40+ hr)', honor.length > 0],
      ['HiSET Ready-to-Schedule (≥80%)', hisetReady.length + ' alert' + (hisetReady.length === 1 ? '' : 's'), hisetReady.length > 0],
    ];
    for (const [k, v, good] of kpis) {
      const card = el('div', undefined, 'metric-card ' + (good ? 'pass' : ''));
      card.append(el('strong', k), el('span', v));
      $('rollup-kpis').append(card);
    }

    $('rollup-honor-badges').replaceChildren();
    if (!honor.length) {
      $('rollup-honor-badges').append(el('span', 'No learners have crossed 10 hours yet in this cohort.', 'chalk-badge'));
    } else {
      for (const lr of honor) {
        const tierClass = lr.minutes >= 2400 ? 'tier-40' : lr.minutes >= 1200 ? 'tier-20' : 'tier-10';
        const badge = el('span', '★ ' + lr.code + ' · ' + lr.hours.toFixed(1) + ' hrs (' + lr.tier + ')', 'chalk-badge ' + tierClass);
        $('rollup-honor-badges').append(badge);
      }
    }

    $('rollup-hiset-alerts').replaceChildren();
    if (hisetReady.length) {
      $('rollup-hiset-alerts-box').hidden = false;
      for (const lr of hisetReady) {
        $('rollup-hiset-alerts').append(el('li', lr.code + ' — HiSET Simulated Exam ' + lr.maxHisetPct + '% (Ready to discuss official HiSET scheduling)'));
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
    rollupRows = [];
    for (const csv of sampleCsvs) rollupRows.push(...parseWioaCsvText(csv));
    rollupFileCount = sampleCsvs.length;
    renderRollupDashboard();
    notify('Loaded 5 sample PAE learners (100% fictional pseudonym cohort).');
  }

  function ingestRollupFiles(fileList) {
    const files = Array.from(fileList || []).slice(0, 50);
    if (!files.length) return;
    let remaining = files.length;
    let addedFiles = 0;
    for (const file of files) {
      const reader = new FileReader();
      reader.onload = () => {
        const parsed = parseWioaCsvText(String(reader.result || ''));
        if (parsed.length) {
          rollupRows.push(...parsed);
          addedFiles += 1;
        }
        remaining -= 1;
        if (remaining === 0) {
          rollupFileCount += addedFiles;
          renderRollupDashboard();
          notify('Parsed ' + addedFiles + ' WIOA CSV file' + (addedFiles === 1 ? '' : 's') + ' locally in browser memory.');
        }
      };
      reader.onerror = () => {
        remaining -= 1;
        if (remaining === 0) renderRollupDashboard();
      };
      reader.readAsText(file);
    }
  }

  function exportCombinedRollupCsv() {
    if (!rollupRows.length) return;
    const sum = summarizeRollup();
    const header = ['learner_code', 'sessions', 'total_minutes', 'total_hours', 'top_study_area', 'milestone_tier', 'hiset_ready_pct'].join(',');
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
      ].join(','));
    }
    const csvText = lines.join('\r\n') + '\r\n';
    const link = el('a');
    try {
      link.href = URL.createObjectURL(new Blob([csvText], { type: 'text/csv;charset=utf-8' }));
      link.download = 'PAE-Cohort-WIOA-Rollup-' + todayIso() + '.csv';
      document.body.append(link);
      link.click();
      notify('Downloaded combined formula-guarded WIOA Cohort CSV (' + sum.learners.length + ' learners).');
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
    prelitTab = tabName;
    for (const name of ['alpha', 'sight', 'signs', 'drills']) {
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
    if (langObj) return { label: langObj.label, nativeName: langObj.nativeName, dir: langObj.dir === 'rtl' ? 'rtl' : 'ltr' };
    return { label: code.toUpperCase(), nativeName: code.toUpperCase(), dir: code === 'ar' ? 'rtl' : 'ltr' };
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
        prelitGlossLang = selectEl.value;
        if ($('prelit-gloss-lang') && $('prelit-gloss-lang').value !== prelitGlossLang) {
          $('prelit-gloss-lang').value = prelitGlossLang;
        }
        if ($('prelit-signs-gloss-lang') && $('prelit-signs-gloss-lang').value !== prelitGlossLang) {
          $('prelit-signs-gloss-lang').value = prelitGlossLang;
        }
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
  function startDiagnosticForm(formKey) {
    if (!diagnosticTvm?.diagnostic) return;
    const items = formKey === 'formB' ? diagnosticTvm.diagnostic.formB : diagnosticTvm.diagnostic.formA;
    if (!Array.isArray(items) || !items.length) return;
    diagSession = {
      formKey,
      label: formKey === 'formB' ? 'Form B Matched Post-Test (15 items)' : 'Form A Pre-Test (15 items)',
      items,
      index: 0,
      answers: new Array(items.length).fill(null),
    };
    $('diag-runner').hidden = false;
    revealAncestorDetails($('diagnostic-lab'));
    renderDiagnosticPalette();
    renderDiagnosticQuestion();
    notify('Started ' + diagSession.label + '.');
  }

  function renderDiagnosticPalette() {
    if (!diagSession || !$('diag-palette')) return;
    const answered = diagSession.answers.filter(a => a !== null).length;
    $('diag-answered-count').textContent = answered + ' of ' + diagSession.items.length + ' answered';
    $('diag-palette').replaceChildren();
    diagSession.items.forEach((_, idx) => {
      const cls = ['exam-pal-btn'];
      if (diagSession.answers[idx] !== null) cls.push('answered');
      if (idx === diagSession.index) cls.push('current');
      const btn = button(String(idx + 1), () => {
        diagSession.index = idx;
        renderDiagnosticPalette();
        renderDiagnosticQuestion();
      }, 'Diagnostic question ' + (idx + 1));
      btn.className = cls.join(' ');
      btn.dataset.diagIdx = String(idx);
      $('diag-palette').append(btn);
    });
  }

  function renderDiagnosticQuestion() {
    if (!diagSession || !$('diag-prompt')) return;
    const idx = diagSession.index;
    const item = diagSession.items[idx];
    const strand = diagnosticTvm.diagnostic.strands.find(s => s.id === item.strand);
    $('diag-form-meta').textContent = diagSession.label;
    $('diag-q-pos').textContent = 'Question ' + (idx + 1) + ' of ' + diagSession.items.length;
    $('diag-strand-badge').textContent = (strand ? strand.label : item.strand) + ' · EFL Target ' + item.eflTarget;
    $('diag-prompt').textContent = item.prompt;
    $('diag-prev').disabled = idx === 0;
    $('diag-next').disabled = idx === diagSession.items.length - 1;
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
        renderDiagnosticPalette();
      };
      lab.append(radio, el('span', 'ABCD'[cIdx] + '. ' + choice));
      row.append(lab);
      $('diag-choices').append(row);
    });
  }

  function submitDiagnosticForm() {
    if (!diagSession || !diagnosticTvm?.diagnostic) return;
    const diag = diagnosticTvm.diagnostic;
    const strands = {};
    for (const st of diag.strands) strands[st.id] = { correct: 0, total: 0 };
    let rawScore = 0;
    diagSession.items.forEach((item, idx) => {
      const ok = diagSession.answers[idx] === item.answerIndex;
      if (ok) rawScore += 1;
      if (strands[item.strand]) {
        strands[item.strand].total += 1;
        if (ok) strands[item.strand].correct += 1;
      }
    });
    const row = diag.eflScale.rawScoreTable.find(r => r.rawScore === rawScore) || diag.eflScale.rawScoreTable[0];
    diagResults[diagSession.formKey] = {
      rawScore,
      estimatedCasasScale: row.estimatedCasasScale,
      casasBand: row.casasBand,
      nrsEfl: row.nrsEfl,
      eflLabel: row.eflLabel,
      hisetReadinessTier: row.hisetReadinessTier,
      date: todayIso(),
      strands,
    };
    const label = diagSession.label;
    diagSession = null;
    $('diag-runner').hidden = true;
    renderDiagnosticResults();
    renderTvmTable();
    updateSaveButtonLabels();
    notify('Scored ' + label + ': ' + rawScore + '/15 · Estimated CASAS ' + row.estimatedCasasScale + ' · NRS EFL ' + row.nrsEfl + '.');
  }

  function renderDiagnosticResults() {
    if (!diagnosticTvm?.diagnostic || !$('diag-results')) return;
    const pre = diagResults.formA;
    const post = diagResults.formB;
    const latest = post || pre;
    const hasAny = !!(pre || post);
    $('diag-results').hidden = !hasAny;
    if ($('diag-print-growth')) $('diag-print-growth').hidden = !hasAny;
    if (!hasAny) {
      if ($('diag-status-badge')) $('diag-status-badge').textContent = '15-Item Pre & Matched Post · Informal Practice';
      return;
    }
    revealAncestorDetails($('diagnostic-lab'));

    const diag = diagnosticTvm.diagnostic;
    if ($('diag-status-badge')) {
      $('diag-status-badge').textContent = pre && post
        ? 'Pre EFL ' + pre.nrsEfl + ' → Post EFL ' + post.nrsEfl + ' (' + (post.estimatedCasasScale - pre.estimatedCasasScale >= 0 ? '+' : '') + (post.estimatedCasasScale - pre.estimatedCasasScale) + ' CASAS pts)'
        : (post ? 'Post-Test EFL ' + post.nrsEfl : 'Pre-Test EFL ' + pre.nrsEfl) + ' · CASAS ' + latest.casasBand;
    }

    // Matched Pre -> Post EFL Gain Delta & MSG Highlight
    if (pre && post) {
      const scaleDelta = post.estimatedCasasScale - pre.estimatedCasasScale;
      const eflDelta = post.nrsEfl - pre.nrsEfl;
      const hasMsg = post.nrsEfl > pre.nrsEfl || scaleDelta >= 5;
      $('diag-gain-panel').hidden = false;
      $('diag-gain-headline').textContent = 'Pre ' + pre.rawScore + '/15 (CASAS ' + pre.estimatedCasasScale + ', EFL ' + pre.nrsEfl + ') → Post ' + post.rawScore + '/15 (CASAS ' + post.estimatedCasasScale + ', EFL ' + post.nrsEfl + ')';
      $('diag-msg-badge').textContent = hasMsg ? 'Estimated NRS Measurable Skill Gain (MSG) Achieved!' : 'Keep Building Toward Estimated MSG';
      $('diag-msg-badge').className = 'flag ' + (hasMsg ? 'ready' : 'practice');
      $('diag-gain-metrics').replaceChildren();
      const gainCards = [
        ['CASAS Scale Gain', (scaleDelta >= 0 ? '+' : '') + scaleDelta + ' pts (' + pre.estimatedCasasScale + ' → ' + post.estimatedCasasScale + ')', scaleDelta >= 5],
        ['NRS EFL Gain', (eflDelta >= 0 ? '+' : '') + eflDelta + ' EFL level' + (Math.abs(eflDelta) === 1 ? '' : 's') + ' (EFL ' + pre.nrsEfl + ' → ' + post.nrsEfl + ')', eflDelta > 0],
        ['Estimated NRS MSG', hasMsg ? 'Yes — Meets MSG Gain Rule (postEfl > preEfl or +5 scale pts)' : 'Not yet — Target +5 scale pts or +1 EFL level', hasMsg],
      ];
      for (const [k, v, good] of gainCards) {
        const card = el('div', undefined, 'metric-card ' + (good ? 'pass' : 'warn'));
        card.append(el('strong', k), el('span', v));
        $('diag-gain-metrics').append(card);
      }
    } else {
      $('diag-gain-panel').hidden = true;
    }

    // Latest Summary KPIs
    $('diag-summary-kpis').replaceChildren();
    const kpis = [
      ['Latest Raw Score', latest.rawScore + ' / 15 (' + Math.round((100 * latest.rawScore) / 15) + '%)', latest.rawScore >= 10],
      ['Estimated CASAS Scale Band', latest.casasBand + ' (Est. ' + latest.estimatedCasasScale + ')', latest.estimatedCasasScale >= 215],
      ['Estimated NRS EFL', latest.eflLabel, latest.nrsEfl >= 4],
      ['HiSET Readiness Tier', latest.hisetReadinessTier, latest.nrsEfl >= 5],
    ];
    for (const [k, v, good] of kpis) {
      const card = el('div', undefined, 'metric-card ' + (good ? 'pass' : ''));
      card.append(el('strong', k), el('span', v));
      $('diag-summary-kpis').append(card);
    }

    // Strand-by-Strand table
    $('diag-strand-tbody').replaceChildren();
    for (const st of diag.strands) {
      const pA = pre?.strands?.[st.id];
      const pB = post?.strands?.[st.id];
      const latestSt = latest.strands?.[st.id] || { correct: 0, total: 3 };
      const plan = diag.studyPlanMap[st.id];
      const needsFocus = latestSt.correct < (plan?.triggerBelowCorrect ?? 2);
      const tr = $('diag-strand-tbody').insertRow();
      tr.append(
        el('td', st.label),
        el('td', st.alignment),
        el('td', pA ? pA.correct + ' / ' + pA.total : '—'),
        el('td', pB ? pB.correct + ' / ' + pB.total : '—'),
        el('td', needsFocus ? 'Priority Study Focus' : 'Strong Strand', 'flag ' + (needsFocus ? 'practice' : 'ready')),
      );
    }

    // Auto-Queued Personalized Study Plan with 1-click jumps
    $('diag-study-plan').replaceChildren();
    const ranked = diag.strands
      .map(st => ({ st, rec: latest.strands?.[st.id] || { correct: 0, total: 3 }, plan: diag.studyPlanMap[st.id] }))
      .sort((a, b) => a.rec.correct - b.rec.correct);
    const weak = ranked.filter(x => x.rec.correct < (x.plan?.triggerBelowCorrect ?? 2));
    const planItems = weak.length ? weak : ranked.slice(0, 2);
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
          const pracBtn = button('Practice 5 ' + targetPack.title + ' Qs', () => {
            pack = targetPack;
            practice({ domain: firstDomain });
          });
          pracBtn.dataset.planJumpDomain = firstDomain;
          acts.append(pracBtn);
        }
      }
      const top = el('div');
      top.append(meta, el('h3', plan.priorityTitle), ol);
      tile.append(top, acts);
      $('diag-study-plan').append(tile);
    }
  }

  function downloadDiagnosticGrowthPrintable() {
    if (!diagnosticTvm?.diagnostic) return;
    const pre = diagResults.formA;
    const post = diagResults.formB;
    if (!pre && !post) return;
    const code = sanitizeCode($('learner-code')?.value) || learnerCode || 'PAE-Learner';
    const diag = diagnosticTvm.diagnostic;
    let deltaHtml = '';
    if (pre && post) {
      const scaleDelta = post.estimatedCasasScale - pre.estimatedCasasScale;
      const eflDelta = post.nrsEfl - pre.nrsEfl;
      const hasMsg = post.nrsEfl > pre.nrsEfl || scaleDelta >= 5;
      deltaHtml = '<div class="box"><h2>Matched Pre → Post EFL Gain &amp; Estimated MSG</h2>' +
        '<p><strong>Form A Pre-Test:</strong> ' + pre.rawScore + '/15 · Est. CASAS ' + pre.estimatedCasasScale + ' (' + escHtml(pre.casasBand) + ') · NRS EFL ' + pre.nrsEfl + '</p>' +
        '<p><strong>Form B Post-Test:</strong> ' + post.rawScore + '/15 · Est. CASAS ' + post.estimatedCasasScale + ' (' + escHtml(post.casasBand) + ') · NRS EFL ' + post.nrsEfl + '</p>' +
        '<p><strong>Scale Gain:</strong> ' + (scaleDelta >= 0 ? '+' : '') + scaleDelta + ' CASAS pts · <strong>EFL Gain:</strong> ' + (eflDelta >= 0 ? '+' : '') + eflDelta + ' level(s)</p>' +
        '<p><span class="badge">' + (hasMsg ? 'Estimated NRS Measurable Skill Gain (MSG) Achieved' : 'Working Toward Estimated MSG (+5 scale pts or +1 EFL)') + '</span></p></div>';
    }
    const strandRows = diag.strands.map(st => {
      const pA = pre?.strands?.[st.id];
      const pB = post?.strands?.[st.id];
      return '<tr><td>' + escHtml(st.label) + '</td><td>' + escHtml(st.alignment) + '</td><td>' +
        (pA ? pA.correct + ' / ' + pA.total : '—') + '</td><td>' +
        (pB ? pB.correct + ' / ' + pB.total : '—') + '</td></tr>';
    }).join('');
    const latest = post || pre;
    const planBlocks = diag.strands
      .filter(st => (latest.strands?.[st.id]?.correct ?? 0) < (diag.studyPlanMap[st.id]?.triggerBelowCorrect ?? 2))
      .map(st => {
        const pl = diag.studyPlanMap[st.id];
        return '<div class="box"><strong>' + escHtml(pl.priorityTitle) + ' (' + pl.recommendedWeeklyHours + ' hrs/wk)</strong><ul>' +
          pl.actionSteps.map(s => '<li>' + escHtml(s) + '</li>').join('') + '</ul></div>';
      }).join('') || '<div class="box"><p>All 5 diagnostic strands met the practice target! Continue timed HiSET / credential review.</p></div>';
    const body = '<h1>PAE Adaptive Diagnostic Pre/Post Growth Summary</h1>' +
      '<p class="meta">Portland Adult Education · Learning Lab · Learner code: <strong>' + escHtml(code) + '</strong> · Printed: ' + escHtml(todayIso()) + '</p>' +
      deltaHtml +
      '<div class="box"><strong>Latest Estimate:</strong> ' + latest.rawScore + '/15 · CASAS ' + escHtml(latest.casasBand) + ' · ' + escHtml(latest.eflLabel) + ' · ' + escHtml(latest.hisetReadinessTier) + '</div>' +
      '<h2>5-Strand Breakdown</h2>' +
      '<table><thead><tr><th>Skill Strand</th><th>Alignment</th><th>Form A Pre</th><th>Form B Post</th></tr></thead><tbody>' + strandRows + '</tbody></table>' +
      '<h2>Personalized Study Plan</h2>' + planBlocks +
      '<p class="meta">' + escHtml(diagnosticTvm.disclaimer) + '</p>';
    downloadZeroScriptHtml('PAE-Diagnostic-Growth-Summary-' + todayIso() + '.html', 'PAE Diagnostic Pre/Post Growth Summary', body);
  }

  function initDiagnosticEngine() {
    if (!diagnosticTvm?.diagnostic || !$('diagnostic-lab')) return;
    if ($('diag-disclaimer')) $('diag-disclaimer').textContent = diagnosticTvm.disclaimer || '';
    $('diag-start-a').onclick = () => startDiagnosticForm('formA');
    $('diag-start-b').onclick = () => startDiagnosticForm('formB');
    $('diag-print-growth').onclick = downloadDiagnosticGrowthPrintable;
    $('diag-prev').onclick = () => {
      if (!diagSession || diagSession.index <= 0) return;
      diagSession.index -= 1;
      renderDiagnosticPalette();
      renderDiagnosticQuestion();
    };
    $('diag-next').onclick = () => {
      if (!diagSession || diagSession.index >= diagSession.items.length - 1) return;
      diagSession.index += 1;
      renderDiagnosticPalette();
      renderDiagnosticQuestion();
    };
    $('diag-submit').onclick = submitDiagnosticForm;
    $('diag-cancel').onclick = () => {
      diagSession = null;
      $('diag-runner').hidden = true;
    };
    renderDiagnosticResults();
  }

  // ==================== WAVE B MODULE 3: MAINE DOE WIOA TVM / MASTERY VERIFICATION (26 UNITS) ====================
  function computeTvmAutoMastery(unitId) {
    const pctOf = (done, total) => total > 0 ? Math.round((100 * done) / total) : 0;
    const domainStat = (trackId, domId, mapObj) => {
      const tr = bank.find(p => p.id === trackId) || credentials.find(p => p.id === trackId);
      if (!tr) return { total: 0, correct: 0, pct: 0 };
      const items = domId ? tr.items.filter(it => it.domainId === domId) : tr.items;
      const done = items.filter(it => typeof mapObj[it.id] === 'boolean');
      const correct = done.filter(it => mapObj[it.id]).length;
      return { total: done.length, correct, pct: pctOf(correct, done.length) };
    };
    const digLitGroupPct = ids => {
      const done = ids.filter(id => diglitDone[id] || (diglitScores[id]?.pct >= 80)).length;
      return pctOf(done, ids.length);
    };
    if (unitId === 'tvm-diagnostic-check') {
      const done = !!(diagResults.formA || diagResults.formB);
      return { pct: done ? 100 : 0, autoMastered: done, source: done ? 'Session Diagnostic' : 'Not started' };
    }
    if (unitId === 'tvm-prelit-phonics') {
      const total = prelitPhonics?.audioMatchDrills?.length || 12;
      const correct = Object.values(prelitDrillMarks).filter(Boolean).length;
      const pct = pctOf(correct, total);
      return { pct, autoMastered: pct >= 80, source: correct ? correct + '/' + total + ' drills' : 'Not started' };
    }
    if (unitId === 'tvm-esol-l1-l2') {
      const mods = (esol?.modules || []).filter(m => m.group === 'esol' && (m.level === 1 || m.level === 2));
      const done = mods.filter(m => esolDone[m.id]).length;
      const pct = pctOf(done, mods.length);
      return { pct, autoMastered: pct >= 80, source: done + '/' + mods.length + ' lessons' };
    }
    if (unitId === 'tvm-esol-l3-l5') {
      const mods = (esol?.modules || []).filter(m => m.group === 'esol' && m.level >= 3);
      const done = mods.filter(m => esolDone[m.id]).length;
      const pct = pctOf(done, mods.length);
      return { pct, autoMastered: pct >= 80, source: done + '/' + mods.length + ' lessons' };
    }
    if (unitId === 'tvm-esol-workforce') {
      const mods = (esol?.modules || []).filter(m => m.group === 'workforce');
      const done = mods.filter(m => esolDone[m.id]).length;
      const pct = pctOf(Math.min(done, 6), 6);
      return { pct, autoMastered: done >= 6, source: done + '/' + mods.length + ' modules' };
    }
    if (unitId === 'tvm-esol-roleplays') {
      const rpC = Object.keys(rpDone).length;
      const shC = Object.keys(shadowDone).length;
      const pct = pctOf(rpC + shC, 18);
      return { pct, autoMastered: pct >= 80, source: rpC + '/6 role-plays · ' + shC + '/12 drills' };
    }
    if (unitId === 'tvm-casas-docs-l2-l3' || unitId === 'tvm-casas-docs-l4-l6') {
      const efls = unitId === 'tvm-casas-docs-l2-l3' ? ['EFL 2', 'EFL 3'] : ['EFL 4', 'EFL 5', 'EFL 6'];
      const qs = (casasDocs?.documents || []).filter(d => efls.includes(d.efl)).flatMap(d => d.questions);
      const correct = qs.filter(q => casasMarks[q.id] === true).length;
      const pct = pctOf(correct, qs.length);
      return { pct, autoMastered: pct >= 80, source: correct + '/' + qs.length + ' Qs' };
    }
    if (unitId === 'tvm-casas-core-bank') {
      const st = domainStat('casas-nrs-efl-foundation-pilot', null, marks);
      return { pct: st.pct, autoMastered: st.total >= 25 && st.pct >= 80, source: st.correct + '/' + st.total + ' tried' };
    }
    if (unitId === 'tvm-northstar-core') {
      const pct = digLitGroupPct(['dl-chromebook', 'dl-windows', 'dl-macos', 'dl-scam-safety']);
      return { pct, autoMastered: pct >= 80, source: pct + '% core OS modules' };
    }
    if (unitId === 'tvm-northstar-office') {
      const pct = digLitGroupPct(['dl-email', 'dl-docs-sheets', 'dl-word-docs', 'dl-excel-sheets', 'dl-slides-ppt']);
      return { pct, autoMastered: pct >= 80, source: pct + '% software modules' };
    }
    if (unitId === 'tvm-northstar-life') {
      const pct = digLitGroupPct(['dl-job-apps', 'dl-telehealth', 'dl-info-literacy', 'dl-social-privacy', 'dl-k12-distance']);
      return { pct, autoMastered: pct >= 80, source: pct + '% daily-life modules' };
    }
    if (unitId === 'tvm-diglit-sandboxes') {
      const emRight = Object.values(sbEmailVerdicts).filter(Boolean).length;
      const fRight = (diglitSandboxes?.fileOrganizer?.files || []).filter(f => sbFileFolders[f.id] === f.targetFolder).length;
      const pct = pctOf(emRight + fRight, 20);
      return { pct, autoMastered: pct >= 80, source: emRight + '/8 emails · ' + fRight + '/12 files' };
    }
    const hisetMap = {
      'tvm-hiset-reading': 'hiset-reading',
      'tvm-hiset-writing': 'hiset-writing',
      'tvm-hiset-math': 'hiset-math',
      'tvm-hiset-science': 'hiset-science',
      'tvm-hiset-social-studies': 'hiset-social-studies',
    };
    if (hisetMap[unitId]) {
      const st = domainStat('hiset-complete-foundation-pilot', hisetMap[unitId], marks);
      const examSub = lastHisetExam?.subtests?.find(s => s.label && s.label.toLowerCase().includes(hisetMap[unitId].replace('hiset-', '').replace('-', ' ')));
      const bestPct = Math.max(st.pct, examSub ? examSub.percent : 0);
      const mastered = (st.total >= 5 && st.pct >= 80) || (!!examSub && examSub.percent >= 80);
      return { pct: bestPct, autoMastered: mastered, source: mastered ? bestPct + '% mastery' : st.total + ' items tried' };
    }
    if (unitId === 'tvm-hiset-essays') {
      const m = analyzeHisetDraft(hisetDraft, activeHisetPrompt);
      const rub = Object.values(hisetRubric).filter(Boolean).length;
      const pct = Math.min(100, Math.round(((Math.min(m.wordCount, 300) / 300) * 50) + ((rub / 6) * 50)));
      return { pct, autoMastered: m.wordCount >= 300 && rub >= 5, source: m.wordCount + ' words · ' + rub + '/6 rubric' };
    }
    if (unitId === 'tvm-uscis-civics') {
      const pct = spoken ? pctOf(spoken.correct, spoken.total) : 0;
      return { pct, autoMastered: !!spoken && spoken.total >= 10 && pct >= 80, source: spoken ? spoken.correct + '/' + spoken.total + ' oral' : 'Not started' };
    }
    if (unitId === 'tvm-uscis-english-n400') {
      const wC = Object.keys(writingDone).length;
      const pct = pctOf(wC, 24);
      return { pct, autoMastered: wC >= 20, source: wC + '/24 dictation matched' };
    }
    if (unitId === 'tvm-maine-cna') {
      const st = domainStat('maine-cna-medical-foundation-pilot', null, credMarks);
      return { pct: st.pct, autoMastered: st.total >= 5 && st.pct >= 80, source: st.correct + '/' + st.total + ' tried' };
    }
    if (unitId === 'tvm-cna-clinical-math') {
      const right = Object.values(cmMarks).filter(Boolean).length;
      const pct = pctOf(right, 18);
      return { pct, autoMastered: pct >= 80, source: right + '/18 drills' };
    }
    if (unitId === 'tvm-maine-cdl') {
      const sRight = Object.values(signMarks).filter(Boolean).length;
      const st = domainStat('maine-driver-cdl-b-foundation-pilot', null, credMarks);
      const sPct = pctOf(sRight, 18);
      const best = Math.max(sPct, st.pct);
      return { pct: best, autoMastered: sPct >= 80 || (st.total >= 5 && st.pct >= 80), source: sRight + '/18 signs · ' + st.total + ' Qs' };
    }
    if (unitId === 'tvm-accuplacer') {
      const st = domainStat('accuplacer-college-transitions-foundation-pilot', null, credMarks);
      return { pct: st.pct, autoMastered: st.total >= 5 && st.pct >= 80, source: st.correct + '/' + st.total + ' tried' };
    }
    if (unitId === 'tvm-nmrc-interview') {
      const cnt = Object.keys(nmrcNotes).length;
      const pct = pctOf(Math.min(cnt, 4), 4);
      return { pct, autoMastered: cnt >= 4, source: cnt + ' STAR drafts' };
    }
    return { pct: 0, autoMastered: false, source: 'Not started' };
  }

  function isTvmUnitVerified(unitId) {
    if (typeof tvmOverrides[unitId] === 'boolean') return tvmOverrides[unitId];
    return computeTvmAutoMastery(unitId).autoMastered;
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
    let verifiedCount = 0;
    let verifiedHours = 0;
    for (const u of units) {
      if (isTvmUnitVerified(u.unitId)) {
        verifiedCount += 1;
        verifiedHours += Number(u.tvmProxyHours);
      }
    }
    $('tvm-total-hours').textContent = verifiedHours.toFixed(1) + ' verified TVM hrs (' + verifiedCount + ' of ' + units.length + ' units)';

    const vis = units.filter(u => tvmCatFilter === 'all' || u.category === tvmCatFilter);
    $('tvm-tbody').replaceChildren();
    for (const u of vis) {
      const auto = computeTvmAutoMastery(u.unitId);
      const checked = isTvmUnitVerified(u.unitId);
      const tr = $('tvm-tbody').insertRow();
      tr.dataset.tvmUnit = u.unitId;

      const tdCheck = el('td');
      const cb = el('input');
      cb.type = 'checkbox';
      cb.checked = checked;
      cb.dataset.tvmCheck = u.unitId;
      cb.setAttribute('aria-label', 'Verify mastery for ' + u.title);
      cb.onchange = () => {
        tvmOverrides[u.unitId] = cb.checked;
        renderTvmTable();
        updateSaveButtonLabels();
      };
      tdCheck.append(cb);

      const tdUnit = el('td');
      tdUnit.append(
        el('strong', u.title),
        el('p', u.maineStarsCode + ' · ' + u.category + ' · ' + u.verificationEvidence, 'small'),
      );

      const tdHrs = el('td', Number(u.tvmProxyHours).toFixed(1) + ' hrs');

      const statusLabel = checked
        ? (auto.autoMastered && tvmOverrides[u.unitId] !== true ? 'Auto ≥80% (' + auto.pct + '%)' : 'Coach Verified (' + Math.max(auto.pct, 80) + '%)')
        : (auto.pct > 0 ? auto.pct + '% · ' + auto.source : auto.source);
      const tdStatus = el('td', statusLabel, 'flag ' + (checked ? 'ready' : ''));

      const tdAct = el('td');
      tdAct.append(button('Open', () => jumpToTvmUnit(u), 'Open ' + u.title));

      tr.append(tdCheck, tdUnit, tdHrs, tdStatus, tdAct);
    }
  }

  function downloadTvmSignOffSheet() {
    if (!diagnosticTvm?.tvmCatalog) return;
    const code = sanitizeCode($('learner-code')?.value) || learnerCode || 'PAE-Learner';
    const units = diagnosticTvm.tvmCatalog.units;
    let verifiedHours = 0;
    let verifiedCount = 0;
    const rowsHtml = units.map(u => {
      const auto = computeTvmAutoMastery(u.unitId);
      const ok = isTvmUnitVerified(u.unitId);
      if (ok) {
        verifiedHours += Number(u.tvmProxyHours);
        verifiedCount += 1;
      }
      const pctText = ok ? Math.max(auto.pct, 80) + '%' : auto.pct + '%';
      return '<tr><td>' + (ok ? '[X]' : '[ ]') + '</td><td><strong>' + escHtml(u.maineStarsCode) + '</strong><br>' + escHtml(u.title) + '</td><td>' +
        Number(u.tvmProxyHours).toFixed(1) + ' hrs</td><td>' + escHtml(pctText) + '</td><td>' + escHtml(u.verificationEvidence) + '</td></tr>';
    }).join('');
    const body = '<h1>Maine DOE WIOA TVM Instructor Sign-Off Verification Sheet</h1>' +
      '<p class="meta">Portland Adult Education · Learning Lab · Learner Code (Zero-PII): <strong>' + escHtml(code) + '</strong> · Verification Date: <strong>' + escHtml(todayIso()) + '</strong></p>' +
      '<div class="box"><p><strong>Verified TVM Proxy Hours:</strong> <span class="badge">' + verifiedHours.toFixed(1) + ' hrs (' + verifiedCount + ' of ' + units.length + ' units verified at ≥80% mastery)</span></p>' +
      '<p class="meta">' + escHtml(diagnosticTvm.tvmCatalog.complianceNote) + '</p></div>' +
      '<table><thead><tr><th>Verified</th><th>MaineSTARS Code &amp; Unit</th><th>TVM Hours</th><th>Mastery %</th><th>Verification Evidence</th></tr></thead><tbody>' + rowsHtml + '</tbody></table>' +
      '<div class="box"><h2>Instructor / Coach Verification Sign-Off</h2>' +
      '<p>Instructor Printed Name: ___________________________________________ &nbsp;&nbsp; Date: ___________________</p>' +
      '<p class="tvm-sign">Instructor Signature: _______________________________________________ &nbsp;&nbsp; MaineSTARS Entry Initials: _________</p></div>' +
      '<p class="meta">Zero-script offline verification packet. No student personal information stored.</p>';
    downloadZeroScriptHtml('PAE-WIOA-TVM-SignOff-' + todayIso() + '.html', 'Maine DOE WIOA TVM Sign-Off Verification Sheet', body);
  }

  function exportMaineStarsTvmCsv() {
    if (!diagnosticTvm?.tvmCatalog) return;
    const code = sanitizeCode($('learner-code')?.value) || learnerCode || 'PAE-Learner';
    const header = [
      'learner_code', 'verification_date', 'unit_id', 'mainestars_code',
      'unit_title', 'category', 'tvm_proxy_hours', 'mastery_pct',
      'mastery_status', 'verification_source', 'verification_evidence',
    ].join(',');
    const lines = [header];
    for (const u of diagnosticTvm.tvmCatalog.units) {
      const auto = computeTvmAutoMastery(u.unitId);
      const ok = isTvmUnitVerified(u.unitId);
      const masteryPct = ok ? Math.max(auto.pct, 80) : auto.pct;
      const source = ok ? (auto.autoMastered && tvmOverrides[u.unitId] !== true ? 'Auto >=80%' : 'Coach Verified') : 'In Progress';
      lines.push([
        csvCell(code),
        csvCell(todayIso()),
        csvCell(u.unitId),
        csvCell(u.maineStarsCode),
        csvCell(u.title),
        csvCell(u.category),
        Number(u.tvmProxyHours).toFixed(1),
        masteryPct,
        csvCell(ok ? 'Verified Mastery (>=80%)' : 'In Progress'),
        csvCell(source),
        csvCell(u.verificationEvidence),
      ].join(','));
    }
    const csvText = lines.join('\r\n') + '\r\n';
    const link = el('a');
    try {
      link.href = URL.createObjectURL(new Blob([csvText], { type: 'text/csv;charset=utf-8' }));
      link.download = 'PAE-MaineSTARS-TVM-Batch-' + todayIso() + '.csv';
      document.body.append(link);
      link.click();
      notify('Exported MaineSTARS-ready formula-guarded TVM Batch CSV (26 units).');
    } catch (_) {
      notify('This browser could not download the MaineSTARS CSV.');
    } finally {
      link.remove();
      if (link.href) setTimeout(() => URL.revokeObjectURL(link.href), 5000);
    }
  }

  function initTvmLab() {
    if (!diagnosticTvm?.tvmCatalog || !$('tvm-lab')) return;
    if ($('tvm-compliance-note')) $('tvm-compliance-note').textContent = diagnosticTvm.tvmCatalog.complianceNote || '';
    renderTvmFilters();
    renderTvmTable();
    $('tvm-print-sheet').onclick = downloadTvmSignOffSheet;
    $('tvm-export-csv').onclick = exportMaineStarsTvmCsv;
  }

  // ==================== WAVE B MODULE 4: PURE-JS OFFLINE SVG QR & INSTRUCTOR QUICK-ASSIGN PLAYLISTS ====================
  // Compact ISO/IEC 18004 QR Code Version 1–4 Byte-Mode ECC-L encoder (zero dependencies, pure SVG vector)
  function encodeQrMatrix(text) {
    const raw = String(text || '#playlist=PAE-ESOL1');
    const bytes = [];
    for (let i = 0; i < raw.length; i += 1) {
      const code = raw.charCodeAt(i);
      if (code < 0x80) bytes.push(code);
      else if (code < 0x800) bytes.push(0xc0 | (code >> 6), 0x80 | (code & 0x3f));
      else bytes.push(0xe0 | (code >> 12), 0x80 | ((code >> 6) & 0x3f), 0x80 | (code & 0x3f));
    }
    const specs = [
      { ver: 1, size: 21, dataBytes: 19, ecBytes: 7, align: 0 },
      { ver: 2, size: 25, dataBytes: 34, ecBytes: 10, align: 18 },
      { ver: 3, size: 29, dataBytes: 55, ecBytes: 15, align: 22 },
      { ver: 4, size: 33, dataBytes: 80, ecBytes: 20, align: 26 },
    ];
    const spec = specs.find(s => bytes.length <= s.dataBytes - 2) || specs[specs.length - 1];
    const payloadBytes = bytes.slice(0, spec.dataBytes - 2);

    // Build bit stream: Mode 0100 (Byte), 8-bit length, data, 0000 terminator
    const bits = [];
    const pushBits = (val, len) => {
      for (let i = len - 1; i >= 0; --i) bits.push((val >> i) & 1);
    };
    pushBits(0x4, 4);
    pushBits(payloadBytes.length, 8);
    for (const b of payloadBytes) pushBits(b, 8);
    pushBits(0, Math.min(4, spec.dataBytes * 8 - bits.length));
    while (bits.length % 8 !== 0) bits.push(0);
    const dataCw = [];
    for (let i = 0; i < bits.length; i += 8) {
      let v = 0;
      for (let b = 0; b < 8; b += 1) v = (v << 1) | bits[i + b];
      dataCw.push(v);
    }
    let padToggle = 0;
    while (dataCw.length < spec.dataBytes) {
      dataCw.push(padToggle % 2 === 0 ? 0xec : 0x11);
      padToggle += 1;
    }

    // GF(256) Reed-Solomon error correction (primitive poly 0x11d)
    const gfMul = (a, b) => {
      let res = 0;
      let x = a;
      let y = b;
      while (y > 0) {
        if (y & 1) res ^= x;
        x = (x << 1) ^ (x & 0x80 ? 0x11d : 0);
        y >>= 1;
      }
      return res;
    };
    let gen = [1];
    let root = 1;
    for (let i = 0; i < spec.ecBytes; i += 1) {
      const next = new Array(gen.length + 1).fill(0);
      for (let j = 0; j < gen.length; j += 1) {
        next[j] ^= gen[j];
        next[j + 1] ^= gfMul(gen[j], root);
      }
      gen = next;
      root = gfMul(root, 2);
    }
    const ec = new Array(spec.ecBytes).fill(0);
    for (const cw of dataCw) {
      const factor = cw ^ ec.shift();
      ec.push(0);
      for (let j = 0; j < spec.ecBytes; j += 1) {
        ec[j] ^= gfMul(gen[j + 1], factor);
      }
    }
    const allCw = dataCw.concat(ec);

    // Initialize matrix and function-module mask
    const n = spec.size;
    const grid = Array.from({ length: n }, () => new Array(n).fill(0));
    const reserved = Array.from({ length: n }, () => new Array(n).fill(false));
    const setMod = (r, c, dark) => {
      if (r >= 0 && r < n && c >= 0 && c < n) {
        grid[r][c] = dark ? 1 : 0;
        reserved[r][c] = true;
      }
    };
    const drawFinder = (tr, tc) => {
      for (let dr = -1; dr <= 7; dr += 1) {
        for (let dc = -1; dc <= 7; dc += 1) {
          const inBox = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
          const dark = inBox && (dr === 0 || dr === 6 || dc === 0 || dc === 6 || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4));
          setMod(tr + dr, tc + dc, dark);
        }
      }
    };
    drawFinder(0, 0);
    drawFinder(0, n - 7);
    drawFinder(n - 7, 0);
    for (let i = 8; i < n - 8; i += 1) {
      setMod(6, i, i % 2 === 0);
      setMod(i, 6, i % 2 === 0);
    }
    if (spec.align) {
      for (let dr = -2; dr <= 2; dr += 1) {
        for (let dc = -2; dc <= 2; dc += 1) {
          const dark = Math.max(Math.abs(dr), Math.abs(dc)) !== 1;
          setMod(spec.align + dr, spec.align + dc, dark);
        }
      }
    }
    // Format info reserved areas + fixed dark module
    for (let i = 0; i < 9; i += 1) {
      if (!reserved[8][i]) reserved[8][i] = true;
      if (!reserved[i][8]) reserved[i][8] = true;
    }
    for (let i = n - 8; i < n; i += 1) {
      reserved[8][i] = true;
      reserved[i][8] = true;
    }
    setMod(4 * spec.ver + 9, 8, true);

    // Place data + EC bits in standard zig-zag order with Mask 0 ((r + c) % 2 === 0)
    let bitIdx = 0;
    const totalBits = allCw.length * 8;
    let upward = true;
    for (let col = n - 1; col >= 1; col -= 2) {
      if (col === 6) col = 5;
      for (let step = 0; step < n; step += 1) {
        const r = upward ? n - 1 - step : step;
        for (let dc = 0; dc < 2; dc += 1) {
          const c = col - dc;
          if (reserved[r][c]) continue;
          const bit = bitIdx < totalBits ? ((allCw[bitIdx >> 3] >> (7 - (bitIdx & 7))) & 1) : 0;
          bitIdx += 1;
          grid[r][c] = bit ^ (((r + c) % 2 === 0) ? 1 : 0);
        }
      }
      upward = !upward;
    }

    // Write ISO/IEC 18004 format bits for ECC-L (01) + Mask 0 (000) -> 0x77C4
    const fmt = 0x77c4;
    const fmtBit = i => (fmt >> (14 - i)) & 1;
    const coordsA = [[8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8], [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8]];
    const coordsB = [[n - 1, 8], [n - 2, 8], [n - 3, 8], [n - 4, 8], [n - 5, 8], [n - 6, 8], [n - 7, 8], [8, n - 8], [8, n - 7], [8, n - 6], [8, n - 5], [8, n - 4], [8, n - 3], [8, n - 2], [8, n - 1]];
    for (let i = 0; i < 15; i += 1) {
      const bit = fmtBit(i);
      grid[coordsA[i][0]][coordsA[i][1]] = bit;
      grid[coordsB[i][0]][coordsB[i][1]] = bit;
    }
    return grid;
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
    return '<svg viewBox="0 0 ' + dim + ' ' + dim + '" width="160" height="160" shape-rendering="crispEdges" role="img" aria-label="Playlist QR code">' +
      '<rect x="0" y="0" width="' + dim + '" height="' + dim + '" fill="#ffffff"/>' +
      '<path d="' + d + '" fill="#111827"/></svg>';
  }

  function currentPlaylistSpec() {
    if (!diagnosticTvm?.cohortPlaylists) return null;
    const units = diagnosticTvm.tvmCatalog.units;
    const preset = diagnosticTvm.cohortPlaylists.find(p => p.id === activePlaylistId) || diagnosticTvm.cohortPlaylists[0];
    const unitIds = customPlaylistUnitIds ? Array.from(customPlaylistUnitIds) : preset.unitIds.slice();
    const resolvedUnits = unitIds.map(id => units.find(u => u.unitId === id)).filter(Boolean);
    const totalHours = resolvedUnits.reduce((s, u) => s + Number(u.tvmProxyHours), 0);
    let shareCode = preset.shareCode;
    let title = preset.title;
    let coachNote = preset.coachNote;
    if (customPlaylistUnitIds) {
      const idxList = resolvedUnits.map(u => units.findIndex(x => x.unitId === u.unitId) + 1).filter(n => n > 0);
      shareCode = 'PAE-C-' + (idxList.length ? idxList.join('-') : '1');
      title = 'Custom Weekly Playlist (' + resolvedUnits.length + ' units · ' + totalHours.toFixed(1) + ' hrs/wk)';
      coachNote = 'Custom adjunct assignment. Share code ' + shareCode + ' or print the take-home assignment slip.';
    }
    const hashRef = '#playlist=' + shareCode;
    return { title, audience: preset.audience, coachNote, shareCode, hashRef, totalHours, units: resolvedUnits };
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
        totalHours: resolved.reduce((s, u) => s + Number(u.tvmProxyHours), 0),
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
          coachNote: 'Complete each assigned Learning Lab unit below and print your scorecard or TVM sheet for your instructor.',
          totalHours: resolved.reduce((s, u) => s + Number(u.tvmProxyHours), 0),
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
    $('assigned-playlist-hours').textContent = pl.totalHours.toFixed(1) + ' hrs/wk · ' + pl.units.length + ' assigned unit' + (pl.units.length === 1 ? '' : 's');
    $('assigned-playlist-note').textContent = pl.coachNote;
    $('assigned-playlist-units').replaceChildren();
    for (const u of pl.units) {
      const done = !!(assignedUnitDone[u.unitId] || isTvmUnitVerified(u.unitId));
      const row = el('div', undefined, 'assigned-unit-row' + (done ? ' done' : ''));
      row.dataset.assignedUnit = u.unitId;
      const lab = el('label');
      const cb = el('input');
      cb.type = 'checkbox';
      cb.checked = done;
      cb.onchange = () => {
        assignedUnitDone[u.unitId] = cb.checked;
        renderAssignedPlaylistBanner();
      };
      lab.append(cb, el('span', u.title + ' (' + Number(u.tvmProxyHours).toFixed(1) + ' hrs · ' + u.maineStarsCode + ')'));
      const openBtn = button('Open Unit →', () => jumpToTvmUnit(u));
      openBtn.className = 'primary';
      row.append(lab, openBtn);
      $('assigned-playlist-units').append(row);
    }
  }

  function applyLangFromLocationChange() {
    const loc = window.location;
    if (!loc) return false;
    const hashLang = resolveSupportedUiLang(parseLangFromHash(loc.hash));
    if (hashLang) {
      applyUiLang(hashLang);
      return true;
    }
    const currentSearch = String(loc.search || '');
    if (currentSearch !== lastLocationSearch) {
      lastLocationSearch = currentSearch;
      const searchLang = resolveSupportedUiLang(parseLangFromSearch(currentSearch));
      if (searchLang) {
        applyUiLang(searchLang);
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
    waitlist?.openTools();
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
    $('playlist-hours-badge').textContent = spec.totalHours.toFixed(1) + ' hrs/wk · ' + spec.units.length + ' unit' + (spec.units.length === 1 ? '' : 's');
    $('playlist-audience').textContent = 'Target cohort: ' + spec.audience;
    $('playlist-coach-note').textContent = spec.coachNote;
    $('playlist-share-code').textContent = spec.shareCode;
    $('playlist-share-link').value = 'pae-study.html' + spec.hashRef;
    $('playlist-qr-wrap').replaceChildren(renderQrSvg(spec.hashRef, 'QR code for playlist ' + spec.shareCode));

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
    const qrMarkup = renderQrSvgMarkup(spec.hashRef);
    const unitRows = spec.units.map(u =>
      '<tr><td>[ ]</td><td><strong>' + escHtml(u.title) + '</strong><br><span class="meta">' + escHtml(u.maineStarsCode) + ' · ' + escHtml(u.verificationEvidence) + '</span></td><td>' + Number(u.tvmProxyHours).toFixed(1) + ' hrs</td></tr>'
    ).join('');
    const body = '<div class="cert cert-list">' +
      '<p class="meta">PORTLAND ADULT EDUCATION · LEARNING LAB TAKE-HOME ASSIGNMENT SLIP</p>' +
      '<h1>' + escHtml(spec.title) + '</h1>' +
      '<div class="qr-pair">' +
      '<div class="qr-border">' + qrMarkup + '</div>' +
      '<div><p><strong>Share Code:</strong> <span class="badge">' + escHtml(spec.shareCode) + '</span></p>' +
      '<p><strong>Offline Link:</strong> <code>pae-study.html' + escHtml(spec.hashRef) + '</code></p>' +
      '<p><strong>Weekly Target:</strong> ' + spec.totalHours.toFixed(1) + ' WIOA TVM proxy hours · Date: ' + escHtml(todayIso()) + '</p>' +
      '<p class="meta">' + escHtml(spec.coachNote) + '</p></div></div>' +
      '<h2>Weekly Learning Lab Checklist</h2>' +
      '<table><thead><tr><th>Done</th><th>Assigned Unit &amp; Mastery Goal (≥80%)</th><th>TVM Hrs</th></tr></thead><tbody>' + unitRows + '</tbody></table>' +
      '<p class="meta">Scan the QR code or open <code>pae-study.html' + escHtml(spec.hashRef) + '</code> on any Learning Lab Chromebook or home device. Zero login, works offline, zero scripts.</p>' +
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
      card.append(el('strong', pl.shareCode + ' · ' + pl.weeklyHours + ' hrs/wk'), el('small', pl.title));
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
      lab.append(cb, el('span', u.title + ' (' + Number(u.tvmProxyHours).toFixed(1) + ' hrs)'));
      $('playlist-custom-units').append(lab);
    }

    $('playlist-copy-btn').onclick = async () => {
      const spec = currentPlaylistSpec();
      if (!spec) return;
      const shareText = 'PAE Weekly Playlist ' + spec.shareCode + ': pae-study.html' + spec.hashRef;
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
  const PAE_OFFLINE_CACHE_NAME = 'alloflow-pae-offline-v1';
  let offlineSwBusy = false;
  let offlineSwReady = false;
  let offlineSwReg = null;

  function setOfflineStatus(text, tone) {
    const statusEl = $('pae-offline-status');
    if (!statusEl) return;
    statusEl.textContent = text || '';
    statusEl.className = 'small pae-offline-status' + (tone ? ' ' + tone : '');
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
    if (reg.active) return Promise.resolve(reg.active);
    const pending = reg.waiting || reg.installing;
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
      const timer = setTimeout(() => done(true, reg.active || pending), 2500);
      pending.addEventListener('statechange', () => {
        if (pending.state === 'activated') done(true, reg.active || pending);
        else if (pending.state === 'redundant') done(false, new Error('Offline service worker stopped before activating.'));
      });
    });
  }

  function isPaeOfflineRegistration(reg) {
    if (!reg) return false;
    const worker = reg.active || reg.waiting || reg.installing;
    return !!(worker && String(worker.scriptURL || '').includes('pae-offline-sw.js'));
  }

  function handleOfflineSwMessage(event) {
    if (!event || !event.data || typeof event.data !== 'object') return;
    if (event.origin && window.location && window.location.origin && window.location.origin !== 'null' && event.origin !== window.location.origin) {
      return;
    }
    const msg = event.data;
    const saveBtn = $('pae-offline-save-btn');
    const clearBtn = $('pae-offline-clear-btn');
    if (msg.type === 'PAE_OFFLINE_PROGRESS') {
      const cached = Number(msg.cached) || 0;
      const total = Number(msg.total) || 0;
      setOfflineProgress(true, cached, total);
      setOfflineStatus(t('offlineHomeDownloading', 'Saving for offline home use…') + (total ? ' (' + cached + ' / ' + total + ')' : ''));
    } else if (msg.type === 'PAE_OFFLINE_READY') {
      const cached = Number(msg.cached) || 0;
      const total = Number(msg.total) || 0;
      offlineSwBusy = false;
      offlineSwReady = true;
      setOfflineProgress(false, cached, total);
      if (saveBtn) saveBtn.disabled = false;
      if (clearBtn) {
        clearBtn.hidden = false;
        clearBtn.disabled = false;
      }
      const readyText = t('offlineHomeReady', 'Ready for offline home use! All study tools and studio audio clips are saved on this browser.') +
        (total ? ' (' + cached + ' / ' + total + ')' : '');
      setOfflineStatus(readyText, 'is-ready');
      notify(readyText);
    } else if (msg.type === 'PAE_OFFLINE_ERROR') {
      offlineSwBusy = false;
      setOfflineProgress(false, 0, 1);
      if (saveBtn) saveBtn.disabled = false;
      const errText = t('offlineHomeError', 'Could not finish saving for offline use. Check your connection and try again.') +
        (msg.message ? ' ' + String(msg.message) : '');
      setOfflineStatus(errText, 'is-error');
      notify(errText);
    } else if (msg.type === 'PAE_OFFLINE_CLEARED') {
      offlineSwBusy = false;
      offlineSwReady = false;
      setOfflineProgress(false, 0, 1);
      if (saveBtn) saveBtn.disabled = false;
      if (clearBtn) {
        clearBtn.hidden = true;
        clearBtn.disabled = false;
      }
      const clearedText = t('offlineHomeCleared', 'Offline home copy removed from this browser.');
      setOfflineStatus(clearedText);
      notify(clearedText);
    } else if (msg.type === 'PAE_OFFLINE_STATUS') {
      const cached = Number(msg.cached) || 0;
      const total = Number(msg.total) || 0;
      offlineSwReady = !!msg.ready;
      if (msg.ready) {
        if (clearBtn) clearBtn.hidden = false;
        setOfflineStatus(
          t('offlineHomeReady', 'Ready for offline home use! All study tools and studio audio clips are saved on this browser.') +
          (total ? ' (' + cached + ' / ' + total + ')' : ''),
          'is-ready'
        );
      } else if (cached > 0) {
        if (clearBtn) clearBtn.hidden = false;
        setOfflineStatus(t('offlineHomeDownloading', 'Saving for offline home use…') + (total ? ' (' + cached + ' / ' + total + ')' : ' (' + cached + ')'));
      }
    }
  }

  function initOfflineHomeSw() {
    const saveBtn = $('pae-offline-save-btn');
    const clearBtn = $('pae-offline-clear-btn');
    const shortcutBtn = $('pae-offline-home-shortcut');
    if (!saveBtn || !clearBtn) return;

    const getSwApi = () => (typeof navigator !== 'undefined' && 'serviceWorker' in navigator && navigator.serviceWorker)
      ? navigator.serviceWorker
      : null;
    const isHttpOrigin = () => !!(window.location && /^https?:$/.test(window.location.protocol));

    const swApi = getSwApi();
    if (swApi && typeof swApi.addEventListener === 'function') {
      swApi.addEventListener('message', handleOfflineSwMessage);
    }

    // Read-only check for an existing user-opted registration (NEVER registers automatically).
    if (swApi && isHttpOrigin() && typeof swApi.getRegistration === 'function') {
      Promise.resolve().then(() => swApi.getRegistration('./')).then(reg => {
        if (isPaeOfflineRegistration(reg)) {
          offlineSwReg = reg;
          const worker = reg.active || reg.waiting || reg.installing;
          if (worker && typeof worker.postMessage === 'function') {
            try { worker.postMessage({ type: 'CHECK_PAE_OFFLINE' }); } catch (_) {}
          }
        }
      }).catch(() => {});
    }

    const startOfflineHomeSave = async () => {
      if (offlineSwBusy) return;
      revealAncestorDetails($('pae-offline-home-panel'));
      const api = getSwApi();
      if (!api || typeof api.register !== 'function' || !isHttpOrigin()) {
        const msg = t('offlineHomeUnsupported', 'Offline browser caching works when opened from a web address in a supported browser. Use "Save offline copy" to download a standalone HTML file.');
        setOfflineStatus(msg);
        notify(msg);
        return;
      }
      offlineSwBusy = true;
      saveBtn.disabled = true;
      setOfflineStatus(t('offlineHomeDownloading', 'Saving for offline home use…'));
      try {
        const reg = await api.register('./pae-offline-sw.js', { scope: './' });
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
        saveBtn.disabled = false;
        setOfflineProgress(false, 0, 1);
        const errText = t('offlineHomeError', 'Could not finish saving for offline use. Check your connection and try again.') +
          (err && err.message ? ' ' + String(err.message) : '');
        setOfflineStatus(errText, 'is-error');
        notify(errText);
      }
    };

    const clearOfflineHomeCopy = async () => {
      clearBtn.disabled = true;
      const api = getSwApi();
      let sentClear = false;
      try {
        let reg = offlineSwReg;
        if (!reg && api && typeof api.getRegistration === 'function') {
          reg = await api.getRegistration('./');
        }
        if (reg) {
          const worker = reg.active || reg.waiting || reg.installing;
          if (worker && typeof worker.postMessage === 'function') {
            try {
              worker.postMessage({ type: 'CLEAR_PAE_OFFLINE' });
              sentClear = true;
            } catch (_) {}
          }
          if (typeof reg.unregister === 'function') {
            try { await reg.unregister(); } catch (_) {}
          }
        }
        offlineSwReg = null;
        if (window.caches && typeof window.caches.delete === 'function') {
          try { await window.caches.delete(PAE_OFFLINE_CACHE_NAME); } catch (_) {}
        }
      } catch (_) {}
      offlineSwBusy = false;
      offlineSwReady = false;
      setOfflineProgress(false, 0, 1);
      saveBtn.disabled = false;
      clearBtn.hidden = true;
      clearBtn.disabled = false;
      if (!sentClear || $('pae-offline-status').textContent !== t('offlineHomeCleared', 'Offline home copy removed from this browser.')) {
        const clearedText = t('offlineHomeCleared', 'Offline home copy removed from this browser.');
        setOfflineStatus(clearedText);
        notify(clearedText);
      }
    };

    saveBtn.onclick = startOfflineHomeSave;
    clearBtn.onclick = clearOfflineHomeCopy;
    if (shortcutBtn) {
      shortcutBtn.onclick = () => {
        revealAncestorDetails($('pae-offline-home-panel'));
        if (typeof $('pae-offline-home-panel').scrollIntoView === 'function') {
          $('pae-offline-home-panel').scrollIntoView({ behavior: 'auto', block: 'nearest' });
        }
        if (!offlineSwReady && !offlineSwBusy) {
          startOfflineHomeSave();
        } else if (!clearBtn.hidden) {
          clearBtn.focus();
        } else {
          saveBtn.focus();
        }
      };
    }
  }

  // ==================== PAE v4 FLAGSHIP UPGRADES (#1–#6) ====================
  function waitlistShareUrlFor(code) {
    const safe = normalizeLangCode(code) || 'en';
    return 'pae-study.html?lang=' + safe + '#playlist=waitlist-esol-beg';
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
      $('waitlist-welcome-intake-note').textContent = entry.intakeReturnNote + ' · ' + (waitlistWelcome.intakeAddress || '');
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
        if (companionAudio && companionAudio.paused) {
          try { companionAudio.play(); } catch (_) {}
          return;
        }
        if (typeof lastMobileAudioReplay === 'function') lastMobileAudioReplay();
      },
      onPause: () => {
        if (companionAudio) {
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
    rpVoiceSim = v4Addons.createVoiceSimulator($('rp-voice-sim-mount'), {
      mode: 'roleplay',
      roleplay: activeRp,
      roleplayId: activeRp.id,
      audioBase: './pae_audio/',
      title: 'Turn-by-Turn Voice Simulator · ' + activeRp.title,
      speakFallback: (text, opts) => speak(text, opts && opts.slow ? 0.75 : 1, 'rp-audio-stop', 'rp-audio-note'),
    });
  }

  function mountNmrcVoiceSim() {
    if (!v4Addons || typeof v4Addons.createVoiceSimulator !== 'function' || !$('nmrc-voice-sim-mount') || !nmrc) return;
    if (nmrcVoiceSim && typeof nmrcVoiceSim.destroy === 'function') nmrcVoiceSim.destroy();
    const list = visibleNmrcQuestions();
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
    const items = Array.isArray(list) ? list : uscisPrep.n400Practice;
    n400VoiceSim = v4Addons.createVoiceSimulator($('n400-voice-sim-mount'), {
      mode: 'n400',
      n400Practice: items,
      title: 'USCIS N-400 Turn-by-Turn Officer Interview Simulator',
      speakFallback: (text, opts) => speak(text, opts && opts.slow ? 0.75 : 1, 'uscis-audio-stop', 'uscis-audio-note'),
    });
  }

  function setCareerV4ExamTab(which) {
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
      nativeLang: uiLang !== 'en' ? uiLang : 'pt',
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
          tabsBar.classList.add('is-expanded-all');
          if (typeof tabsBar.scrollIntoView === 'function') {
            tabsBar.scrollIntoView({ behavior: 'auto', block: 'start' });
          }
          const focusTab = $('studio-tab-esol') || tabsBar.querySelector('button[role="tab"]');
          if (focusTab && typeof focusTab.focus === 'function') focusTab.focus({ preventScroll: true });
        }
        notify('All 8 Learning Lab studio tabs are ready above.');
      },
      onCompleteLesson: info => {
        if (!info) return;
        const mins = Math.max(1, Math.min(600, Math.round(Number(info.estimatedMinutes) || 15)));
        const pathLabels = {
          'newcomer-starter': 'Guided Path · Newcomer',
          'work-portland-life': 'Guided Path · Work & Life',
          'citizenship-driving': 'Guided Path · Citizenship',
        };
        const trackLabel = pathLabels[info.pathId] || 'Guided Path';
        const note = ('Day ' + (info.day || info.lessonNumber || 1) + ': ' + (info.title || info.lessonId || 'Lesson')).slice(0, 80);
        logStudyMinutes(mins, trackLabel, note);
        if (info.tvmUnitId && diagnosticTvm?.tvmCatalog?.units?.some(u => u.unitId === info.tvmUnitId)) {
          tvmOverrides[info.tvmUnitId] = true;
          renderTvmTable();
          renderAssignedPlaylistBanner();
          updateSaveButtonLabels();
        }
      },
      onPrintSlip: htmlString => {
        const link = el('a');
        const filename = 'PAE-Guided-Progress-TVM-Slip-' + uiLang + '-' + todayIso() + '.html';
        try {
          link.href = URL.createObjectURL(new Blob([String(htmlString || '')], { type: 'text/html;charset=utf-8' }));
          link.download = filename;
          document.body.append(link);
          link.click();
          notify('Downloaded printable 1-page Progress & TVM Slip: ' + filename + ' (zero scripts).');
        } catch (_) {
          notify('This browser could not download the Progress & TVM Slip.');
        } finally {
          link.remove();
          if (link.href) setTimeout(() => URL.revokeObjectURL(link.href), 5000);
        }
      },
    });
  }

  function initV4Engines() {
    initGuidedPathsEngine();
    if (!v4Addons) return;
    initMobileAudioBar();
    initWaitlistWelcomeCard();
    mountRoleplayVoiceSim();
    mountNmrcVoiceSim();
    if ($('uscis-v4-dictation-mount') && uscisPrep?.writingSentences && typeof v4Addons.mountUscisDictationPad === 'function') {
      uscisDictationPad = v4Addons.mountUscisDictationPad(
        $('uscis-v4-dictation-mount'),
        uscisPrep.writingSentences,
        (item, opts) => speakOrPlayAudio('uscis-write-' + item.id, item.sentence, opts && opts.slow ? 0.75 : 1, 'uscis-audio-stop', 'uscis-audio-note'),
      );
    }
    if ($('casas-v4-sim-mount') && casasPractice && typeof v4Addons.mountCasasSimulator === 'function') {
      casasSim = v4Addons.mountCasasSimulator($('casas-v4-sim-mount'), casasPractice, {
        speakText: (text, opts) => speak(text, opts && opts.slow ? 0.75 : 1, 'casas-audio-stop', 'casas-audio-note'),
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
    if ($('hiset-v4-calc-mount') && typeof v4Addons.mountScientificCalculator === 'function') {
      hisetCalc = v4Addons.mountScientificCalculator($('hiset-v4-calc-mount'), hisetWorkforceTools?.hisetFormulaSheet);
    }
    if ($('career-v4-exam-tabs')) {
      for (const btn of $('career-v4-exam-tabs').children) {
        btn.onclick = () => setCareerV4ExamTab(btn.dataset.v4ExamTab);
      }
      setCareerV4ExamTab('cna');
    }
    if ($('cna-timed-exam-mount') && hisetWorkforceTools?.timedCredentialExams?.maineCna && typeof v4Addons.mountTimedCredentialExam === 'function') {
      cnaTimedExam = v4Addons.mountTimedCredentialExam(
        $('cna-timed-exam-mount'),
        hisetWorkforceTools.timedCredentialExams.maineCna,
        { onComplete: sum => notify('Maine CNA Timed Practice Exam: ' + sum.correct + '/' + sum.total + ' (' + sum.pct + '%).') },
      );
    }
    if ($('cdl-timed-exam-mount') && hisetWorkforceTools?.timedCredentialExams?.maineCdl && typeof v4Addons.mountTimedCredentialExam === 'function') {
      cdlTimedExam = v4Addons.mountTimedCredentialExam(
        $('cdl-timed-exam-mount'),
        hisetWorkforceTools.timedCredentialExams.maineCdl,
        { onComplete: sum => notify('Maine CDL-B Timed Practice Exam: ' + sum.correct + '/' + sum.total + ' (' + sum.pct + '%).') },
      );
    }
  }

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
    for (const runner of [casasSim, cnaTimedExam, cdlTimedExam]) {
      if (!runner) continue;
      try {
        if (doReset && typeof runner.reset === 'function') runner.reset();
        else if (typeof runner.cleanup === 'function') runner.cleanup();
      } catch (_) {}
    }
    if (guidedCtrl && doReset && typeof guidedCtrl.reset === 'function') {
      try { guidedCtrl.reset(); } catch (_) {}
    }
    if (doReset && $('studio-tabs')) {
      $('studio-tabs').classList.remove('is-expanded-all');
    }
    hideMobileAudioBar();
  }

  // This standalone file never reads saved browser preferences. Keep controls
  // in memory and honor the host's accessibility events when it supplies them.
  function initReadingComfort() {
    const doc = document.documentElement;
    const quiet = $('pae-sr-quiet');
    const contrast = $('pae-contrast');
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
    }
    const fromHost = event => {
      const value = event.detail?.srQuiet ?? event.detail?.prefs?.srQuiet ?? host?.isScreenReaderQuiet?.();
      if (typeof value === 'boolean') setQuiet(value);
    };
    window.addEventListener('alloflow:udl-change', fromHost);
    window.addEventListener('alloflow-udl-change', fromHost);
    quiet.onclick = () => setQuiet(!readerQuiet());
    contrast.onclick = () => {
      if (doc.dataset.udlHc === '1') delete doc.dataset.udlHc;
      else doc.dataset.udlHc = '1';
      contrast.setAttribute('aria-pressed', String(doc.dataset.udlHc === '1'));
    };
    setQuiet(readerQuiet() || initial.srQuiet === true || host?.isScreenReaderQuiet?.());
  }

  function initWaitlist() {
    const fromUrl = parseLangFromSearch(window.location.search) || parseLangFromHash(window.location.hash);
    waitlist = window.PaeWaitlist.mount({
      $, el, button, bank: paeBankData, date: todayIso, save,
      lang: paeBankData.waitlistLang[fromUrl] ? fromUrl : uiLang,
      changeLanguage: code => applyUiLang(code, { quickStart: true }),
      showTools: viewMode === 'coach' || Object.keys(initial).length > 0,
      getLog: () => studyLog, log: logStudyMinutes, stopPlayback,
      // Extracted kits keep the companion MP3s beside this file. Only try the
      // recording on a deliberate tap, then fall back to a local device voice.
      canHear: item => Boolean(localVoice() || (item.audio?.audioId && canTryCompanionAudio())),
      hear: item => {
        if (item.audio?.audioId) {
          speakOrPlayAudio(item.audio.audioId, item.audio.spokenScript, 0.85, 'wl-stop', 'wl-audio-note');
        } else {
          speak(item.audio?.spokenScript || item.prompt + ' ' + item.choices.join('. '), 0.85, 'wl-stop', 'wl-audio-note');
        }
      },
    });
  }

  // Initial render
  initStudioTabs();
  initViewModeSwitch();
  initLanguageSwitcher();
  renderWaitlist();
  initPrelitPhonics();
  renderDigLitAreaFilters();
  renderCivicsDeckFilters();
  renderCivicsDeck();
  renderReadingCard();
  renderWritingCard();
  renderN400Filters();
  renderN400List();
  renderCasasFilters();
  renderCasasList();
  renderCasasStage();
  initDiagnosticEngine();
  initHisetExam();
  initHisetWorkshop();
  initRoleplaysAndShadowing();
  initPhrasebook();
  initDigLitSandboxes();
  initRoadSigns();
  initClinicalMath();
  renderNmrcFilters();
  renderNmrcSelector();
  renderNmrcStage();
  initTvmLab();
  initPlaylistDrawer();
  initCoachRollup();
  renderTutorGuides();
  initOfflineHomeSw();
  initV4Engines();
  updateTimerDisplay();
  refreshVoice();
  renderBoard();
  applyUiLang(uiLang, { isBoot: true });
  initReadingComfort();
  initWaitlist();
  applyPlaylistFromHash();
  window.addEventListener('hashchange', () => {
    applyLangFromLocationChange();
    applyPlaylistFromHash();
  });
})();
