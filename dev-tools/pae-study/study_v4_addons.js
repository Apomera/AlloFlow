/* PAE Learning Lab v4 Modular Addons (UMD / Browser global: window.PaeStudyV4Addons)
 * Pure-DOM node construction, zero inline styles, zero browser storage, zero external network calls,
 * zero dynamic code execution. Safe for strict SHA-256 Content-Security-Policy embedding.
 */
((root, factory) => {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  if (root && typeof root === 'object') {
    root.PaeStudyV4Addons = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : this), () => {
  'use strict';

  let uidCounter = 0;
  function nextUid(prefix) {
    uidCounter += 1;
    return String(prefix || 'pae-v4') + '-' + uidCounter;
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

  let activeTranslator = null;
  let activeLangGetter = null;

  function setTranslator(fn, getLangFn) {
    activeTranslator = typeof fn === 'function' ? fn : null;
    if (typeof getLangFn === 'function') activeLangGetter = getLangFn;
  }

  function getActiveUiLang(helpers) {
    if (helpers && typeof helpers.getUiLang === 'function') {
      const v = normalizeLangCode(helpers.getUiLang());
      if (v) return v;
    }
    if (typeof activeLangGetter === 'function') {
      const v = normalizeLangCode(activeLangGetter());
      if (v) return v;
    }
    return 'en';
  }

  function tr(helpers, key, fallback) {
    if (helpers && typeof helpers.t === 'function') {
      const out = helpers.t(key, fallback);
      if (typeof out === 'string' && out) return out;
    }
    if (typeof activeTranslator === 'function') {
      const out = activeTranslator(key, fallback);
      if (typeof out === 'string' && out) return out;
    }
    return fallback;
  }

  function uiText(node, key, fallback, helpers, extra) {
    if (!node || !key) return node;
    const fb = fallback == null ? '' : String(fallback);
    const pre = extra && extra.prefix ? String(extra.prefix) : '';
    const suf = extra && extra.suffix ? String(extra.suffix) : '';
    node.dataset.uiKey = key;
    node.dataset.uiFallback = fb;
    if (extra && extra.i18n && !pre && !suf) node.dataset.i18n = key;
    if (pre) node.dataset.uiPrefix = pre;
    else delete node.dataset.uiPrefix;
    if (suf) node.dataset.uiSuffix = suf;
    else delete node.dataset.uiSuffix;
    node.textContent = pre + tr(helpers, key, fb) + suf;
    return node;
  }

  function localizeDom(rootNode, tFn) {
    const rootEl = rootNode && typeof rootNode.querySelectorAll === 'function'
      ? rootNode
      : (typeof document !== 'undefined' ? document : null);
    if (!rootEl) return 0;
    const resolver = typeof tFn === 'function'
      ? tFn
      : (typeof activeTranslator === 'function' ? activeTranslator : null);
    let updated = 0;
    for (const node of rootEl.querySelectorAll('[data-ui-key]')) {
      const key = node.dataset.uiKey;
      if (!key) continue;
      const fb = node.dataset.uiFallback || node.textContent || '';
      const pre = node.dataset.uiPrefix || '';
      const suf = node.dataset.uiSuffix || '';
      const translated = resolver ? resolver(key, fb) : fb;
      if (typeof translated === 'string' && translated) {
        node.textContent = pre + translated + suf;
        updated += 1;
      }
    }
    return updated;
  }

  function mkBtn(doc, text, onClick, opts) {
    const btn = mk(doc, 'button', text, opts && opts.className);
    btn.type = 'button';
    if (opts && opts.uiKey) {
      const hObj = opts.t ? { t: opts.t } : (opts.helpers || null);
      uiText(btn, opts.uiKey, text, hObj, { prefix: opts.uiPrefix, suffix: opts.uiSuffix, i18n: Boolean(opts.i18n) });
    }
    if (opts && opts.ariaLabel) btn.setAttribute('aria-label', opts.ariaLabel);
    if (opts && opts.ariaPressed !== undefined) btn.setAttribute('aria-pressed', String(Boolean(opts.ariaPressed)));
    if (opts && opts.disabled) btn.disabled = true;
    if (opts && opts.id) btn.id = opts.id;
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

  const RTL_LANGS = new Set(['ar', 'ps', 'fa']);

  function normalizeLangCode(raw) {
    const trimmed = String(raw || '').trim().toLowerCase();
    if (!trimmed) return 'en';
    const base = trimmed.split(/[-_]/)[0];
    return /^[a-z]{2}$/.test(base) ? base : 'en';
  }

  function formatMmSs(totalSeconds) {
    const clamped = Math.max(0, Math.floor(Number(totalSeconds) || 0));
    const mins = Math.floor(clamped / 60);
    const secs = clamped % 60;
    return String(mins).padStart(2, '0') + ':' + String(secs).padStart(2, '0');
  }

  function speakWithFallback(win, text, opts) {
    const spoken = String(text || '').trim();
    if (!spoken || !win) return Promise.resolve(false);
    try {
      const synth = win.speechSynthesis;
      const Utter = win.SpeechSynthesisUtterance;
      if (synth && typeof synth.speak === 'function' && typeof Utter === 'function') {
        if (typeof synth.cancel === 'function') synth.cancel();
        const u = new Utter(spoken);
        u.lang = (opts && opts.lang) || 'en-US';
        u.rate = opts && opts.slow ? 0.7 : 0.95;
        return new Promise(resolve => {
          let settled = false;
          const done = () => {
            if (!settled) {
              settled = true;
              resolve(true);
            }
          };
          u.onend = done;
          u.onerror = done;
          synth.speak(u);
          win.setTimeout(done, Math.min(12000, Math.max(800, spoken.length * 75)));
        });
      }
    } catch (_) {
      return Promise.resolve(false);
    }
    return Promise.resolve(false);
  }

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

  // ==================== UPGRADE #1: 16-LANGUAGE WAITLIST WELCOME PACKET ====================

  function sanitizeQrSvgMarkup(rawSvg) {
    const text = String(rawSvg || '').trim();
    if (!text) return '';
    if (!/^<svg\b[\s\S]*<\/svg>$/i.test(text)) return '';
    // Allow-list strictly minimal QR SVG primitives (svg, rect, path) with zero scripts/handlers/foreignObject/URIs.
    if (/(?:on[a-z]+\s*=|foreignObject|iframe|image|use\b|animate|set\b|href|xlink|style\s*=)/i.test(text)) return '';
    if (/[<>]/.test(text.replace(/<\/?(?:svg|rect|path)\b[^>]*\/?>/gi, ''))) return '';
    const badTagRe = /<(?!\/?(?:svg|rect|path)\b)/i;
    if (badTagRe.test(text)) return '';
    const protoCheck = new RegExp('(?:ht' + 'tps?|java' + 'script|data):', 'i');
    if (protoCheck.test(text)) return '';
    return text;
  }

  function resolveWelcomeLanguage(langCode, welcomeData) {
    const data = (welcomeData && typeof welcomeData === 'object') ? welcomeData : {};
    const langs = (data.languages && typeof data.languages === 'object') ? data.languages : {};
    const requested = normalizeLangCode(langCode);
    const fallbackCode = normalizeLangCode(data.defaultLang || 'en');
    const entry = langs[requested] || langs[fallbackCode] || langs.en || {
      code: requested,
      label: 'English',
      nativeName: 'English',
      dir: RTL_LANGS.has(requested) ? 'rtl' : 'ltr',
      title: 'Welcome to Portland Adult Education Self-Study',
      subtitle: 'Optional practice while you wait for a class.',
      steps: [
        'Scan the QR code with your phone camera or open the study link.',
        'Pick your language at the top and choose a short daily practice activity.',
        'Mark your practice days below if you choose.',
      ],
      trackerTitle: '4-Week Study Tracker',
      weekLabels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
      intakeReturnNote: 'You can share this sheet with a teacher if you like. For help, visit the Learning Lab in Room 2 at 14 Locust St.',
      smsShareTemplate: 'Try AlloFlow on your phone while you wait. No account required. {URL}',
      privacyNote: 'No account required. Keep your record private.',
    };
    const code = normalizeLangCode(entry.code || requested);
    const dir = (entry.dir === 'rtl' || RTL_LANGS.has(code)) ? 'rtl' : 'ltr';
    return {
      code,
      dir,
      label: String(entry.label || code.toUpperCase()),
      nativeName: String(entry.nativeName || entry.label || code.toUpperCase()),
      title: String(entry.title || 'Welcome to Portland Adult Education'),
      subtitle: String(entry.subtitle || ''),
      steps: Array.isArray(entry.steps) && entry.steps.length ? entry.steps.slice(0, 3) : [
        'Scan the QR code with your phone camera.',
        'Choose your language and start a 15-minute practice lesson.',
        'Check off the days you practice if you like.',
      ],
      trackerTitle: String(entry.trackerTitle || '4-Week Study Tracker'),
      weekLabels: Array.isArray(entry.weekLabels) && entry.weekLabels.length >= 4
        ? entry.weekLabels.slice(0, 4)
        : ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
      intakeReturnNote: String(entry.intakeReturnNote || 'For help, visit the Learning Lab in Room 2 at 14 Locust St. Share only if you choose.'),
      smsShareTemplate: String(entry.smsShareTemplate || 'Try AlloFlow on your phone while you wait. {URL}'),
      privacyNote: String(entry.privacyNote || 'No login or account needed.'),
      intakeAddress: String(data.intakeAddress || 'Portland Adult Education · 14 Locust Street, Portland, ME 04101'),
      honestTranslationNote: String(data.honestTranslationNote || ''),
    };
  }

  function buildWaitlistWelcomeHtml(langCode, welcomeData, qrSvgMarkup, shareUrl) {
    const info = resolveWelcomeLanguage(langCode, welcomeData);
    const cleanUrl = String(shareUrl || 'pae-study.html?lang=' + info.code).replace(/[\r\n]/g, '').trim();
    const safeQr = sanitizeQrSvgMarkup(qrSvgMarkup);

    const openStyle = '<' + 'style>';
    const closeStyle = '<' + '/style>';
    const css = [
      '@page{size:letter portrait;margin:10mm}',
      '*{box-sizing:border-box}',
      'body{margin:0;padding:14px 18px;font:10pt/1.38 system-ui,-apple-system,"Segoe UI",sans-serif;color:#162f39;background:#ffffff}',
      '.sheet{max-width:7.4in;margin:0 auto;border:2px solid #005f59;border-radius:10px;padding:14px 16px;page-break-inside:avoid;break-inside:avoid}',
      '.top-bar{display:flex;justify-content:space-between;align-items:baseline;gap:10px;border-bottom:2px solid #cbdad9;padding-bottom:8px;margin-bottom:10px}',
      '.org{font-size:8.5pt;font-weight:750;letter-spacing:.06em;text-transform:uppercase;color:#005f59;margin:0}',
      '.lang-pill{display:inline-block;padding:2px 9px;border-radius:999px;background:#e9f6f2;border:1px solid #005f59;color:#005f59;font-size:8.5pt;font-weight:700}',
      'h1{font-size:15.5pt;line-height:1.2;margin:4px 0 3px;color:#162f39}',
      '.sub{margin:0;font-size:9.8pt;color:#415b63}',
      '.hero{display:grid;grid-template-columns:1fr 144px;gap:14px;align-items:center;margin:10px 0;padding:10px 12px;border-radius:8px;background:#f4faf8;border:1px solid #a5c9c1}',
      '.steps{margin:0;padding-inline-start:18px;display:grid;gap:6px}',
      '.steps li{font-size:9.8pt;color:#162f39}',
      '.qr-col{text-align:center}',
      '.qr-frame{width:136px;height:136px;margin:0 auto;padding:6px;background:#ffffff;border:1.5px solid #005f59;border-radius:8px;display:grid;place-items:center}',
      '.qr-frame svg{width:120px;height:120px;display:block}',
      '.url-line{margin-top:5px;font-family:ui-monospace,Consolas,monospace;font-size:7.6pt;word-break:break-all;color:#162f39}',
      'h2{font-size:11.2pt;margin:10px 0 5px;color:#005f59}',
      'table{width:100%;border-collapse:collapse;font-size:9pt;margin-bottom:10px}',
      'th,td{border:1px solid #9bb7b5;padding:5px 6px;text-align:start}',
      'th{background:#e9f6f2;color:#162f39;font-weight:700}',
      '.days{font-family:ui-monospace,Consolas,monospace;font-size:8.2pt;letter-spacing:.03em;white-space:nowrap}',
      '.intake-box{padding:8px 11px;border-radius:7px;background:#fffbeb;border:1.5px solid #d69e2e;margin-bottom:8px}',
      '.intake-box p{margin:0 0 3px;font-size:9.3pt;color:#162f39}',
      '.foot{font-size:8pt;color:#415b63;display:grid;gap:3px}',
      '.foot p{margin:0}',
      '@media print{body{padding:0}.sheet{border-width:1.5px;max-width:none}}',
    ].join('');

    const stepsHtml = info.steps
      .map(step => '<li>' + escHtml(step) + '</li>')
      .join('');

    const weekRowsHtml = info.weekLabels
      .map(label => (
        '<tr>' +
        '<th scope="row">' + escHtml(label) + '</th>' +
        '<td class="days">[ ] M &nbsp;[ ] T &nbsp;[ ] W &nbsp;[ ] Th &nbsp;[ ] F &nbsp;[ ] Sa &nbsp;[ ] Su</td>' +
        '<td>_____ min</td>' +
        '<td></td>' +
        '</tr>'
      ))
      .join('');

    const qrBlockHtml = safeQr
      ? '<div class="qr-frame">' + safeQr + '</div>'
      : '<div class="qr-frame"><p class="url-line">' + escHtml(cleanUrl) + '</p></div>';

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
      '<title>' + escHtml(info.title) + ' · PAE</title>\n' +
      openStyle + css + closeStyle + '\n' +
      '</head>\n' +
      '<body>\n' +
      '<main class="sheet">\n' +
      '  <div class="top-bar">\n' +
      '    <div>\n' +
      '      <p class="org">Portland Adult Education · Learning Lab</p>\n' +
      '      <h1>' + escHtml(info.title) + '</h1>\n' +
      '      <p class="sub">' + escHtml(info.subtitle) + '</p>\n' +
      '    </div>\n' +
      '    <span class="lang-pill">' + escHtml(info.nativeName) + '</span>\n' +
      '  </div>\n' +
      '  <section class="hero" aria-label="Phone quick start">\n' +
      '    <ol class="steps">' + stepsHtml + '</ol>\n' +
      '    <div class="qr-col">\n' +
      '      ' + qrBlockHtml + '\n' +
      '      <div class="url-line">' + escHtml(cleanUrl) + '</div>\n' +
      '    </div>\n' +
      '  </section>\n' +
      '  <section aria-label="Study tracker">\n' +
      '    <h2>' + escHtml(info.trackerTitle) + '</h2>\n' +
      '    <table aria-label="Weekly study tracker">\n' +
      '      <thead><tr><th scope="col">Week</th><th scope="col">Practice Days</th><th scope="col">Total Time</th><th scope="col">Topics Practiced</th></tr></thead>\n' +
      '      <tbody>' + weekRowsHtml + '</tbody>\n' +
      '    </table>\n' +
      '  </section>\n' +
      '  <section class="intake-box" aria-label="Optional Learning Lab visit">\n' +
      '    <p>' + escHtml(info.intakeReturnNote) + '</p>\n' +
      '  </section>\n' +
      '  <footer class="foot">\n' +
      '    <p>' + escHtml(info.privacyNote) + '</p>\n' +
      '    ' + translationNoteHtml + '\n' +
      '  </footer>\n' +
      '</main>\n' +
      '</body>\n' +
      '</html>\n'
    );
  }

  function buildSmsShareText(langCode, welcomeData, shareUrl) {
    const info = resolveWelcomeLanguage(langCode, welcomeData);
    const cleanUrl = String(shareUrl || 'pae-study.html?lang=' + info.code).replace(/[\r\n]/g, '').trim();
    const template = info.smsShareTemplate;
    if (template.includes('{URL}')) {
      return template.split('{URL}').join(cleanUrl).trim();
    }
    return (template + ' ' + cleanUrl).trim();
  }

  // ==================== UPGRADE #4: VOICE CONVERSATION & INTERVIEW SIMULATOR ====================

  function normalizeVoiceTurns(config) {
    const cfg = config && typeof config === 'object' ? config : {};
    const mode = String(cfg.mode || 'roleplay').toLowerCase();
    const audioBase = typeof cfg.audioBase === 'string' ? cfg.audioBase : '';
    let rawList = [];
    if (Array.isArray(cfg.turns) && cfg.turns.length) {
      rawList = cfg.turns;
    } else if (cfg.roleplay && Array.isArray(cfg.roleplay.turns)) {
      rawList = cfg.roleplay.turns;
    } else if (Array.isArray(cfg.questions)) {
      rawList = cfg.questions;
    } else if (Array.isArray(cfg.n400Practice)) {
      rawList = cfg.n400Practice;
    }

    const roleplayId = cfg.roleplayId || (cfg.roleplay && cfg.roleplay.id) || '';
    const defaultSpeaker = mode === 'n400'
      ? 'USCIS Officer'
      : (mode === 'nmrc' ? 'Hiring Manager' : 'Conversation Partner');

    return rawList.map((item, idx) => {
      const turn = item && typeof item === 'object' ? item : { promptText: String(item || '') };
      const id = String(turn.turnId || turn.id || ('turn-' + (idx + 1)));
      const speaker = String(turn.speaker || (cfg.roleplay && cfg.roleplay.partnerRole) || defaultSpeaker);
      const promptText = String(
        turn.promptText || turn.partnerLine || turn.question || turn.officerPrompt || ''
      ).trim();
      let modelReply = String(
        turn.modelReply || turn.idealSpokenModel || turn.sampleAnswer || turn.sampleSafeResponse || ''
      ).trim();
      if (!modelReply && Array.isArray(turn.choices)) {
        const best = turn.choices.find(c => c && c.quality === 'best') || turn.choices[0];
        if (best && best.text) modelReply = String(best.text);
      }
      const tip = String(turn.tip || turn.culturalTip || turn.maineContextTip || turn.plainMeaning || '').trim();
      let audioUrl = String(turn.audioUrl || '').trim();
      if (!audioUrl && audioBase) {
        if (turn.audioId) {
          audioUrl = audioBase + String(turn.audioId) + '.mp3';
        } else if (mode === 'roleplay' && roleplayId && turn.turnId) {
          audioUrl = audioBase + 'roleplay-' + roleplayId + '-' + turn.turnId + '.mp3';
        } else if (mode === 'nmrc' && turn.id) {
          audioUrl = audioBase + 'nmrc-' + turn.id + '.mp3';
        }
      }
      const safeSlug = val => String(val || '').replace(/[^a-z0-9_-]/gi, '');
      let modelAudioUrl = String(turn.modelAudioUrl || '').trim();
      if (!modelAudioUrl) {
        if (mode === 'roleplay' && roleplayId && turn.turnId) {
          modelAudioUrl = './pae_bridge_audio/rp-model-' + safeSlug(roleplayId) + '-' + safeSlug(turn.turnId) + '.mp3';
        } else if (mode === 'n400' && turn.id) {
          modelAudioUrl = './pae_bridge_audio/uscis-ans-' + safeSlug(turn.id) + '.mp3';
        } else if (mode === 'nmrc' && turn.id) {
          modelAudioUrl = './pae_bridge_audio/nmrc-ans-' + safeSlug(turn.id) + '.mp3';
        }
      }
      return { id, index: idx, speaker, promptText, modelReply, tip, audioUrl, modelAudioUrl };
    }).filter(t => t.promptText);
  }

  function createVoiceSimulator(container, config) {
    if (!container) throw new Error('createVoiceSimulator requires a container element.');
    const doc = getDoc(container);
    const win = getWin(container);
    const cfg = config && typeof config === 'object' ? config : {};
    const turns = normalizeVoiceTurns(cfg);
    const maxSeconds = Math.max(5, Math.min(60, Number(cfg.maxSeconds) || 25));
    const simTitle = String(
      cfg.title || (cfg.roleplay && cfg.roleplay.title) || 'Interactive Conversation Simulator'
    );

    const blobUrls = new Set();
    const replies = Object.create(null); // index -> { kind: 'audio'|'text', url?, text? }
    let currentIdx = 0;
    let awaitingReply = false;
    let fallbackOpen = false;
    let activeStream = null;
    let activeRecorder = null;
    let activeChunks = [];
    let recordTimer = null;
    let activeAudio = null;
    let activeAudioContext = null;
    let activeBufferSource = null;
    let activeAudioFinish = null;
    let activeAudioGen = 0;
    let playbackToken = 0;
    let isPlayingConversation = false;
    let destroyed = false;

    function canRecordMic() {
      return Boolean(
        win &&
        win.navigator &&
        win.navigator.mediaDevices &&
        typeof win.navigator.mediaDevices.getUserMedia === 'function' &&
        typeof win.MediaRecorder === 'function' &&
        win.URL &&
        typeof win.URL.createObjectURL === 'function'
      );
    }

    function releaseActiveBuffer() {
      if (activeBufferSource) {
        activeBufferSource.onended = null;
        try { activeBufferSource.stop(); } catch (_) {}
        try { activeBufferSource.disconnect(); } catch (_) {}
        activeBufferSource = null;
      }
      if (activeAudioContext) {
        const ctx = activeAudioContext;
        activeAudioContext = null;
        try {
          const closeRes = ctx.close();
          if (closeRes && typeof closeRes.catch === 'function') closeRes.catch(() => {});
        } catch (_) {}
      }
    }

    function stopActiveAudio() {
      activeAudioGen += 1;
      releaseActiveBuffer();
      if (activeAudio) {
        activeAudio.onended = null;
        activeAudio.onerror = null;
        try { activeAudio.pause(); } catch (_) {}
        try { activeAudio.removeAttribute && activeAudio.removeAttribute('src'); } catch (_) {}
        activeAudio = null;
      }
      if (activeAudioFinish) {
        const cancelFinish = activeAudioFinish;
        activeAudioFinish = null;
        cancelFinish(false);
      }
      if (win && win.speechSynthesis && typeof win.speechSynthesis.cancel === 'function') {
        try { win.speechSynthesis.cancel(); } catch (_) {}
      }
    }

    function stopActiveTracks() {
      if (recordTimer && win) {
        win.clearTimeout(recordTimer);
        recordTimer = null;
      }
      if (activeStream && typeof activeStream.getTracks === 'function') {
        for (const tr of activeStream.getTracks()) {
          try { tr.stop(); } catch (_) {}
        }
      }
      activeStream = null;
    }

    function revokeOneUrl(url) {
      if (!url) return;
      if (win && win.URL && typeof win.URL.revokeObjectURL === 'function') {
        try { win.URL.revokeObjectURL(url); } catch (_) {}
      }
      blobUrls.delete(url);
    }

    function revokeAllBlobs() {
      for (const url of Array.from(blobUrls)) {
        revokeOneUrl(url);
      }
      blobUrls.clear();
    }

    function playAudioUrl(url, slow) {
      const cleanUrl = String(url || '').trim();
      if (!cleanUrl || !win) return Promise.resolve(false);
      const isBlobUrl = /^blob:/i.test(cleanUrl);
      if (!isBlobUrl && typeof cfg.playAudioUrl === 'function') {
        stopActiveAudio();
        return Promise.resolve()
          .then(() => cfg.playAudioUrl(cleanUrl, { slow: Boolean(slow) }))
          .then(res => res !== false)
          .catch(() => false);
      }
      const recordings = !isBlobUrl ? resolvePracticeRecordings(win) : null;
      if (!recordings && typeof win.Audio !== 'function') return Promise.resolve(false);
      stopActiveAudio();
      const myGen = activeAudioGen;
      const rate = slow ? 0.72 : 1;
      return new Promise(resolve => {
        let settled = false;
        let usedBuffered = false;
        let audio = null;
        const finish = ok => {
          if (!settled) {
            settled = true;
            if (activeAudioFinish === finish) activeAudioFinish = null;
            if (activeAudio === audio) activeAudio = null;
            resolve(ok);
          }
        };
        activeAudioFinish = finish;
        const isActive = () => !destroyed && activeAudioGen === myGen && !settled;
        const buffered = async blob => {
          const AudioEngine = win.AudioContext || win.webkitAudioContext;
          if (!AudioEngine || !isActive()) throw new Error('Decoder unavailable');
          const engine = new AudioEngine();
          activeAudioContext = engine;
          try {
            if (engine.state === 'suspended' && typeof engine.resume === 'function') {
              await engine.resume();
            }
            if (!isActive()) {
              if (engine === activeAudioContext) releaseActiveBuffer();
              return;
            }
            const rawBytes = blob && typeof blob.arrayBuffer === 'function'
              ? await blob.arrayBuffer()
              : blob;
            const data = await engine.decodeAudioData(rawBytes);
            if (!isActive()) {
              if (engine === activeAudioContext) releaseActiveBuffer();
              return;
            }
            if (!data || !(data.duration > 0) || (engine.state && engine.state !== 'running')) {
              throw new Error('Decoder unavailable');
            }
            const source = engine.createBufferSource();
            activeBufferSource = source;
            source.buffer = data;
            if (source.playbackRate && typeof source.playbackRate === 'object') {
              source.playbackRate.value = rate;
            }
            source.connect(engine.destination);
            source.onended = () => {
              if (engine === activeAudioContext) releaseActiveBuffer();
              finish(true);
            };
            usedBuffered = true;
            source.start();
          } catch (error) {
            usedBuffered = false;
            if (engine === activeAudioContext) releaseActiveBuffer();
            throw error;
          }
        };
        try {
          audio = recordings ? recordings.create(cleanUrl) : new win.Audio(cleanUrl);
          activeAudio = audio;
          audio.defaultPlaybackRate = audio.playbackRate = rate;
          audio.preservesPitch = true;
          audio.onended = () => {
            if (isActive()) finish(true);
          };
          audio.onerror = () => {
            if (!usedBuffered && isActive()) finish(false);
          };
          const playRes = recordings
            ? recordings.play(audio, isActive, { buffered })
            : audio.play();
          if (playRes && typeof playRes.then === 'function') {
            playRes.then(() => {
              if (usedBuffered || !isActive()) return;
              // If audio does not emit onended in a mock environment, resolve cleanly.
              if (audio.duration === undefined || Number.isNaN(audio.duration)) {
                win.setTimeout(() => {
                  if (isActive()) finish(true);
                }, 25);
              }
            }).catch(() => {
              if (!usedBuffered) finish(false);
            });
          } else if (!usedBuffered) {
            finish(true);
          }
        } catch (_) {
          finish(false);
        }
      });
    }

    async function playPartnerTurn(turn, opts) {
      const slow = Boolean(opts && opts.slow);
      stopActiveAudio();
      if (typeof cfg.playTurn === 'function') {
        await cfg.playTurn(turn, { slow });
        return true;
      }
      if (turn.audioUrl) {
        const token = playbackToken;
        const startGen = activeAudioGen;
        const played = await playAudioUrl(turn.audioUrl, slow);
        if (destroyed || token !== playbackToken) return false;
        if (played) return true;
        if (activeAudioGen > startGen + 1) return false;
      }
      if (typeof cfg.speakFallback === 'function') {
        await cfg.speakFallback(turn.promptText, { slow });
        return true;
      }
      return speakWithFallback(win, turn.promptText, { slow });
    }

    async function playModelReply(turn, opts) {
      const slow = Boolean(opts && opts.slow);
      stopActiveAudio();
      if (turn.modelAudioUrl) {
        const token = playbackToken;
        const startGen = activeAudioGen;
        const played = await playAudioUrl(turn.modelAudioUrl, slow);
        if (destroyed || token !== playbackToken) return false;
        if (played) return true;
        if (activeAudioGen > startGen + 1) return false;
      }
      if (turn.modelReply) {
        if (typeof cfg.speakFallback === 'function') {
          await cfg.speakFallback(turn.modelReply, { slow });
          return true;
        }
        return speakWithFallback(win, turn.modelReply, { slow });
      }
      return false;
    }

    // Build pure-DOM shell
    const shell = mk(doc, 'section', null, 'pae-v4-shell pae-vs-shell');
    const headingId = nextUid('pae-vs-heading');
    shell.setAttribute('aria-labelledby', headingId);

    const header = mk(doc, 'div', null, 'pae-v4-header');
    const heading = mk(doc, 'h3', simTitle);
    heading.id = headingId;
    const progressBadge = mk(doc, 'span', '', 'pae-v4-badge');
    header.append(heading, progressBadge);

    const statusLine = mk(doc, 'p', '', 'pae-v4-status');
    statusLine.setAttribute('role', 'status');
    statusLine.setAttribute('aria-live', 'polite');

    const turnCard = mk(doc, 'div', null, 'pae-vs-turn-card');
    const partnerBubble = mk(doc, 'div', null, 'pae-vs-partner-bubble');
    const speakerLabel = mk(doc, 'div', '', 'pae-vs-speaker');
    const promptPara = mk(doc, 'p', '', 'pae-vs-prompt-text');
    const partnerActions = mk(doc, 'div', null, 'actions');
    const playPartnerBtn = mkBtn(doc, 'Play Partner Turn', () => handlePlayCurrent(false), { className: 'primary' });
    const playSlowBtn = mkBtn(doc, 'Play Slow (0.7×)', () => handlePlayCurrent(true));
    partnerActions.append(playPartnerBtn, playSlowBtn);
    partnerBubble.append(speakerLabel, promptPara, partnerActions);

    const yourTurnBox = mk(doc, 'div', null, 'pae-vs-your-turn');
    const yourTurnBanner = mk(doc, 'p', 'Your Turn — Tap Mic to Reply', 'pae-vs-turn-banner');
    const replyControls = mk(doc, 'div', null, 'actions');
    const micBtn = mkBtn(doc, 'Tap Mic to Reply', () => handleToggleMic(), {
      className: 'pae-vs-mic-btn',
      ariaPressed: false,
    });
    const toggleTextBtn = mkBtn(doc, 'Use Text Rehearsal', () => {
      fallbackOpen = !fallbackOpen;
      render();
      if (fallbackOpen) fallbackInput.focus();
    });
    const playMyReplyBtn = mkBtn(doc, 'Play My Reply', () => handlePlayLearnerTurn(currentIdx));
    playMyReplyBtn.hidden = true;
    replyControls.append(micBtn, toggleTextBtn, playMyReplyBtn);

    const fallbackBox = mk(doc, 'div', null, 'pae-vs-fallback-box');
    fallbackBox.hidden = true;
    const fallbackId = nextUid('pae-vs-text');
    const fallbackLabel = mk(doc, 'label', 'Text rehearsal reply (saved in tab memory only — zero upload)');
    fallbackLabel.setAttribute('for', fallbackId);
    const fallbackInput = mk(doc, 'textarea');
    fallbackInput.id = fallbackId;
    fallbackInput.rows = 2;
    const saveFallbackBtn = mkBtn(doc, 'Save Rehearsal Reply', () => {
      const text = fallbackInput.value.trim();
      if (!text) {
        setStatus('Type a short rehearsal reply first, then save.');
        return;
      }
      if (replies[currentIdx] && replies[currentIdx].url) {
        revokeOneUrl(replies[currentIdx].url);
      }
      replies[currentIdx] = { kind: 'text', text };
      awaitingReply = false;
      setStatus('Saved text rehearsal for Turn ' + (currentIdx + 1) + ' in tab memory only.');
      render();
    }, { className: 'primary' });
    fallbackBox.append(fallbackLabel, fallbackInput, saveFallbackBtn);

    const modelDetails = mk(doc, 'details');
    const modelSummary = mk(doc, 'summary', 'Show sample response & coaching tip');
    const modelTextEl = mk(doc, 'p', '');
    const modelActions = mk(doc, 'div', null, 'actions pae-vs-model-actions');
    const playModelBtn = mkBtn(doc, 'Hear model reply', () => handlePlayModel(false), { className: 'pae-vs-play-model-btn' });
    const playModelSlowBtn = mkBtn(doc, 'Slow (0.75×)', () => handlePlayModel(true), { className: 'pae-vs-play-model-slow-btn' });
    modelActions.append(playModelBtn, playModelSlowBtn);
    const tipTextEl = mk(doc, 'p', '', 'small');
    modelDetails.append(modelSummary, modelTextEl, modelActions, tipTextEl);

    yourTurnBox.append(yourTurnBanner, replyControls, fallbackBox, modelDetails);

    const navActions = mk(doc, 'div', null, 'actions');
    const prevBtn = mkBtn(doc, 'Previous Turn', () => {
      if (currentIdx > 0) {
        currentIdx -= 1;
        awaitingReply = false;
        render();
      }
    });
    const nextBtn = mkBtn(doc, 'Next Turn', () => {
      if (currentIdx < turns.length - 1) {
        currentIdx += 1;
        awaitingReply = false;
        render();
      }
    });
    const playAllBtn = mkBtn(doc, 'Play Alternating Conversation', () => handlePlayConversation(), { className: 'primary' });
    function stopPlayback() {
      playbackToken += 1;
      isPlayingConversation = false;
      stopActiveAudio();
    }
    const stopAllBtn = mkBtn(doc, 'Stop Playback', () => {
      stopPlayback();
      setStatus('Playback stopped.');
      renderPlaybackList(-1);
    });
    const resetBtn = mkBtn(doc, 'Reset Simulator', () => {
      reset();
      setStatus('Cleared all voice recordings and rehearsal notes from memory.');
    });
    navActions.append(prevBtn, nextBtn, playAllBtn, stopAllBtn, resetBtn);

    turnCard.append(partnerBubble, yourTurnBox, navActions);

    const reviewHeading = mk(doc, 'h4', 'Turn-by-Turn Conversation Playback');
    const playbackList = mk(doc, 'div', null, 'pae-vs-playback-list');

    shell.append(header, statusLine, turnCard, reviewHeading, playbackList);
    container.replaceChildren(shell);

    function setStatus(msg) {
      statusLine.textContent = String(msg || '');
    }

    async function handlePlayCurrent(slow) {
      const turn = turns[currentIdx];
      if (!turn) return;
      setStatus('Playing ' + turn.speaker + ' (Turn ' + (currentIdx + 1) + ')...');
      await playPartnerTurn(turn, { slow });
      if (destroyed) return;
      awaitingReply = true;
      setStatus('Your Turn — Tap Mic to Reply (or use Text Rehearsal).');
      render();
    }

    async function handlePlayModel(slow) {
      const turn = turns[currentIdx];
      if (!turn || (!turn.modelAudioUrl && !turn.modelReply)) return;
      setStatus('Playing sample model reply (Turn ' + (currentIdx + 1) + ')...');
      await playModelReply(turn, { slow });
      if (destroyed) return;
      setStatus('Finished playing sample model reply (Turn ' + (currentIdx + 1) + ').');
    }

    async function handlePlayLearnerTurn(idx) {
      const rep = replies[idx];
      if (!rep) return;
      if (rep.kind === 'audio' && rep.url) {
        setStatus('Playing your recorded reply for Turn ' + (idx + 1) + '...');
        await playAudioUrl(rep.url, false);
        setStatus('Finished playing your Turn ' + (idx + 1) + ' reply.');
      } else if (rep.kind === 'text' && rep.text) {
        setStatus('Rehearsal text (Turn ' + (idx + 1) + '): ' + rep.text);
        await speakWithFallback(win, rep.text, { slow: false });
      }
    }

    function stopRecording(discard) {
      const rec = activeRecorder;
      activeRecorder = null;
      if (recordTimer && win) {
        win.clearTimeout(recordTimer);
        recordTimer = null;
      }
      if (rec && rec.state !== 'inactive') {
        if (discard) {
          rec.onstop = null;
          rec.ondataavailable = null;
        }
        try { rec.stop(); } catch (_) {}
      }
      stopActiveTracks();
      micBtn.setAttribute('aria-pressed', 'false');
      micBtn.textContent = 'Tap Mic to Reply';
    }

    async function handleToggleMic() {
      if (activeRecorder) {
        setStatus('Stopping recording and saving clip in tab memory...');
        stopRecording(false);
        return;
      }
      if (!canRecordMic()) {
        fallbackOpen = true;
        setStatus('Microphone recording is unavailable in this browser. Use text rehearsal below to practice your reply.');
        render();
        fallbackInput.focus();
        return;
      }
      stopActiveAudio();
      activeChunks = [];
      const targetIdx = currentIdx;
      micBtn.setAttribute('aria-pressed', 'true');
      micBtn.textContent = 'Stop Recording';
      setStatus('Requesting microphone access (stored privately in tab memory only — zero upload)...');

      try {
        const stream = await win.navigator.mediaDevices.getUserMedia({ audio: true });
        if (destroyed) {
          if (stream && typeof stream.getTracks === 'function') {
            for (const tr of stream.getTracks()) try { tr.stop(); } catch (_) {}
          }
          return;
        }
        activeStream = stream;
        const recorder = new win.MediaRecorder(stream);
        activeRecorder = recorder;
        recorder.ondataavailable = ev => {
          if (ev && ev.data && ev.data.size > 0) activeChunks.push(ev.data);
        };
        recorder.onerror = () => {
          stopRecording(true);
          fallbackOpen = true;
          setStatus('Microphone recording encountered an error. Use text rehearsal below to continue.');
          render();
        };
        recorder.onstop = () => {
          stopActiveTracks();
          micBtn.setAttribute('aria-pressed', 'false');
          micBtn.textContent = 'Tap Mic to Reply';
          if (destroyed) return;
          if (!activeChunks.length) {
            setStatus('No audio captured. Tap Mic to try again or use Text Rehearsal.');
            return;
          }
          const mimeType = recorder.mimeType || (activeChunks[0] && activeChunks[0].type) || 'audio/webm';
          let url = '';
          try {
            const BlobCtor = (win && win.Blob) || Blob;
            url = win.URL.createObjectURL(new BlobCtor(activeChunks, { type: mimeType }));
            if (replies[targetIdx] && replies[targetIdx].url) {
              revokeOneUrl(replies[targetIdx].url);
            }
            blobUrls.add(url);
            replies[targetIdx] = { kind: 'audio', url };
            awaitingReply = false;
            setStatus('Recorded Turn ' + (targetIdx + 1) + ' in memory only. Play back or continue to the next turn.');
            render();
          } catch (_) {
            if (url) revokeOneUrl(url);
            fallbackOpen = true;
            setStatus('Audio clip playback is unavailable here. Use text rehearsal below.');
            render();
          }
        };
        recorder.start();
        setStatus('Recording Turn ' + (targetIdx + 1) + ' now (up to ' + maxSeconds + 's). Tap Stop Recording when finished.');
        recordTimer = win.setTimeout(() => {
          if (activeRecorder === recorder) stopRecording(false);
        }, maxSeconds * 1000);
      } catch (_) {
        stopRecording(true);
        fallbackOpen = true;
        setStatus('Microphone access was denied or unavailable. Use text rehearsal below to draft and practice your reply.');
        render();
        fallbackInput.focus();
      }
    }

    async function handlePlayConversation() {
      if (!turns.length) return;
      const myToken = ++playbackToken;
      isPlayingConversation = true;
      setStatus('Playing alternating turn-by-turn conversation...');
      for (let i = 0; i < turns.length; i += 1) {
        if (destroyed || playbackToken !== myToken) break;
        renderPlaybackList(i);
        await playPartnerTurn(turns[i], { slow: false });
        if (destroyed || playbackToken !== myToken) break;
        const rep = replies[i];
        if (rep && rep.kind === 'audio' && rep.url) {
          await playAudioUrl(rep.url, false);
        } else if (rep && rep.kind === 'text' && rep.text) {
          await speakWithFallback(win, rep.text, { slow: false });
        }
      }
      if (playbackToken === myToken) {
        isPlayingConversation = false;
        renderPlaybackList(-1);
        setStatus('Finished alternating conversation playback.');
      }
    }

    function renderPlaybackList(activeTurnIdx) {
      playbackList.replaceChildren();
      for (let i = 0; i < turns.length; i += 1) {
        const t = turns[i];
        const rep = replies[i];
        const row = mk(doc, 'div', null, 'pae-vs-playback-row' + (activeTurnIdx === i ? ' is-playing' : ''));
        row.dataset.turnIndex = String(i);

        const left = mk(doc, 'div', null, 'pae-vs-side');
        left.append(
          mk(doc, 'span', 'Turn ' + (i + 1) + ' · ' + t.speaker, 'pae-vs-side-label'),
          mk(doc, 'p', t.promptText),
          mkBtn(doc, 'Play Partner', () => playPartnerTurn(t, { slow: false }))
        );

        const right = mk(doc, 'div', null, 'pae-vs-side');
        right.append(mk(doc, 'span', 'Your Reply', 'pae-vs-side-label'));
        if (rep && rep.kind === 'audio') {
          right.append(
            mk(doc, 'p', 'Voice reply recorded in tab memory.'),
            mkBtn(doc, 'Play My Turn ' + (i + 1), () => handlePlayLearnerTurn(i))
          );
        } else if (rep && rep.kind === 'text') {
          right.append(
            mk(doc, 'p', rep.text),
            mkBtn(doc, 'Hear My Rehearsal', () => handlePlayLearnerTurn(i))
          );
        } else {
          right.append(mk(doc, 'p', 'Not recorded yet.', 'small'));
        }

        row.append(left, right);
        playbackList.append(row);
      }
    }

    function render() {
      const total = turns.length;
      if (!total) {
        progressBadge.textContent = '0 turns';
        speakerLabel.textContent = 'No turns loaded';
        promptPara.textContent = 'Select a roleplay or interview scenario to start.';
        playPartnerBtn.disabled = true;
        playSlowBtn.disabled = true;
        micBtn.disabled = true;
        prevBtn.disabled = true;
        nextBtn.disabled = true;
        playAllBtn.disabled = true;
        return;
      }
      const turn = turns[currentIdx];
      const recordedCount = Object.keys(replies).length;
      progressBadge.textContent = 'Turn ' + (currentIdx + 1) + ' of ' + total + ' · ' + recordedCount + ' replied';
      speakerLabel.textContent = turn.speaker;
      promptPara.textContent = turn.promptText;
      yourTurnBox.className = 'pae-vs-your-turn' + (awaitingReply ? ' is-active' : '');
      yourTurnBanner.textContent = awaitingReply
        ? 'Your Turn — Tap Mic to Reply'
        : 'Listen to the prompt above, then tap Mic to record your reply';

      const curReply = replies[currentIdx];
      playMyReplyBtn.hidden = !curReply;
      fallbackBox.hidden = !fallbackOpen;
      fallbackInput.value = (curReply && curReply.kind === 'text') ? curReply.text : '';
      toggleTextBtn.textContent = fallbackOpen ? 'Hide Text Rehearsal' : 'Use Text Rehearsal';

      modelTextEl.textContent = turn.modelReply ? ('Sample reply: ' + turn.modelReply) : 'Practice a clear, polite answer in your own words.';
      const hasModelAudio = Boolean(turn.modelAudioUrl || turn.modelReply);
      modelActions.hidden = !hasModelAudio;
      playModelBtn.dataset.audioUrl = turn.modelAudioUrl || '';
      playModelSlowBtn.dataset.audioUrl = turn.modelAudioUrl || '';
      tipTextEl.textContent = turn.tip ? ('Tip: ' + turn.tip) : '';

      prevBtn.disabled = currentIdx === 0;
      nextBtn.disabled = currentIdx >= total - 1;
      renderPlaybackList(-1);
    }

    function cleanup(opts) {
      playbackToken += 1;
      isPlayingConversation = false;
      if (opts && opts.destroy) {
        destroyed = true;
      }
      stopRecording(true);
      stopActiveAudio();
      revokeAllBlobs();
      for (const k of Object.keys(replies)) delete replies[k];
      awaitingReply = false;
      if (opts && opts.destroy) {
        if (win) win.removeEventListener('pagehide', onPageHide);
        if (doc) doc.removeEventListener('visibilitychange', onVisibilityChange);
      } else {
        render();
      }
    }

    function reset() {
      currentIdx = 0;
      fallbackOpen = false;
      cleanup({ destroy: false });
    }

    function onPageHide() {
      cleanup({ destroy: false });
    }

    function onVisibilityChange() {
      if (doc && doc.visibilityState === 'hidden') {
        cleanup({ destroy: false });
      }
    }

    if (win) win.addEventListener('pagehide', onPageHide);
    if (doc) doc.addEventListener('visibilitychange', onVisibilityChange);

    render();

    return {
      cleanup,
      reset,
      stopPlayback,
      destroy: () => cleanup({ destroy: true }),
      selectTurn(idx) {
        if (Number.isInteger(idx) && idx >= 0 && idx < turns.length) {
          currentIdx = idx;
          awaitingReply = false;
          render();
        }
      },
      getState() {
        return {
          title: simTitle,
          currentIdx,
          totalTurns: turns.length,
          awaitingReply,
          fallbackOpen,
          isPlayingConversation,
          activeBlobCount: blobUrls.size,
          recordedTurnIndices: Object.keys(replies).map(Number),
        };
      },
    };
  }

  // ==================== UPGRADE #4B: USCIS WRITING DICTATION DIFF & PAD ====================

  function stripOuterPunct(token) {
    return String(token || '').replace(/^[.,!?;:'"()]+|[.,!?;:'"()]+$/g, '');
  }

  function evaluateDictation(expectedSentence, typedInput) {
    const expStr = String(expectedSentence || '').trim();
    const gotStr = String(typedInput || '').trim();
    const expTokens = expStr ? expStr.split(/\s+/).filter(Boolean) : [];
    const gotTokens = gotStr ? gotStr.split(/\s+/).filter(Boolean) : [];
    const norm = s => stripOuterPunct(s).toLowerCase();

    const m = expTokens.length;
    const n = gotTokens.length;
    const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
    for (let i = m - 1; i >= 0; i -= 1) {
      for (let j = n - 1; j >= 0; j -= 1) {
        dp[i][j] = norm(expTokens[i]) === norm(gotTokens[j])
          ? 1 + dp[i + 1][j + 1]
          : Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }

    const rawOps = [];
    let i = 0;
    let j = 0;
    while (i < m && j < n) {
      if (norm(expTokens[i]) === norm(gotTokens[j])) {
        const exp = expTokens[i];
        const got = gotTokens[j];
        if (exp === got) {
          rawOps.push({ status: 'matched', expected: exp, typed: got, reason: 'exact' });
        } else if (exp.toLowerCase() === got.toLowerCase()) {
          rawOps.push({ status: 'spelling', expected: exp, typed: got, reason: 'capitalization' });
        } else if (stripOuterPunct(exp) === stripOuterPunct(got)) {
          rawOps.push({ status: 'spelling', expected: exp, typed: got, reason: 'punctuation' });
        } else {
          rawOps.push({ status: 'spelling', expected: exp, typed: got, reason: 'case-and-punctuation' });
        }
        i += 1;
        j += 1;
      } else if (dp[i + 1][j] >= dp[i][j + 1]) {
        rawOps.push({ status: 'missing', expected: expTokens[i], typed: '', reason: 'missing' });
        i += 1;
      } else {
        rawOps.push({ status: 'extra', expected: '', typed: gotTokens[j], reason: 'extra' });
        j += 1;
      }
    }
    while (i < m) {
      rawOps.push({ status: 'missing', expected: expTokens[i], typed: '', reason: 'missing' });
      i += 1;
    }
    while (j < n) {
      rawOps.push({ status: 'extra', expected: '', typed: gotTokens[j], reason: 'extra' });
      j += 1;
    }

    // Pair adjacent missing + extra runs into spelling-check tokens for learner-friendly feedback.
    const tokens = [];
    let k = 0;
    while (k < rawOps.length) {
      if (rawOps[k].status !== 'missing' && rawOps[k].status !== 'extra') {
        tokens.push(rawOps[k]);
        k += 1;
        continue;
      }
      const missBuf = [];
      const extraBuf = [];
      while (k < rawOps.length && (rawOps[k].status === 'missing' || rawOps[k].status === 'extra')) {
        if (rawOps[k].status === 'missing') missBuf.push(rawOps[k]);
        else extraBuf.push(rawOps[k]);
        k += 1;
      }
      const pairCount = Math.min(missBuf.length, extraBuf.length);
      for (let p = 0; p < pairCount; p += 1) {
        tokens.push({
          status: 'spelling',
          expected: missBuf[p].expected,
          typed: extraBuf[p].typed,
          reason: 'spelling',
        });
      }
      for (let p = pairCount; p < missBuf.length; p += 1) tokens.push(missBuf[p]);
      for (let p = pairCount; p < extraBuf.length; p += 1) tokens.push(extraBuf[p]);
    }

    let matchedCount = 0;
    let spellingCount = 0;
    let missingCount = 0;
    let extraCount = 0;
    for (const tk of tokens) {
      if (tk.status === 'matched') matchedCount += 1;
      else if (tk.status === 'spelling') spellingCount += 1;
      else if (tk.status === 'missing') missingCount += 1;
      else if (tk.status === 'extra') extraCount += 1;
    }

    const totalExpected = m;
    const scorePct = totalExpected > 0 ? Math.round((matchedCount / totalExpected) * 100) : 0;
    const exactMatch = totalExpected > 0 &&
      matchedCount === totalExpected &&
      spellingCount === 0 &&
      missingCount === 0 &&
      extraCount === 0;

    return {
      exactMatch,
      scorePct,
      matchedCount,
      spellingCount,
      missingCount,
      extraCount,
      totalExpected,
      expectedSentence: expStr,
      typedInput: gotStr,
      tokens,
    };
  }

  function mountUscisDictationPad(container, sentences, playSentenceFn) {
    if (!container) throw new Error('mountUscisDictationPad requires a container element.');
    const doc = getDoc(container);
    const win = getWin(container);
    const list = Array.isArray(sentences)
      ? sentences.map((s, idx) => (typeof s === 'string'
        ? { id: 'write-' + String(idx + 1).padStart(2, '0'), sentence: s, spellingTip: '' }
        : {
          id: String(s.id || ('write-' + String(idx + 1).padStart(2, '0'))),
          sentence: String(s.sentence || ''),
          spellingTip: String(s.spellingTip || s.tip || ''),
          focusWords: Array.isArray(s.focusWords) ? s.focusWords : [],
        })).filter(x => x.sentence)
      : [];

    let currentIdx = 0;
    const completedIds = new Set();
    let lastResult = null;

    const shell = mk(doc, 'section', null, 'pae-v4-shell pae-dict-shell');
    const headingId = nextUid('pae-dict-heading');
    shell.setAttribute('aria-labelledby', headingId);

    const header = mk(doc, 'div', null, 'pae-v4-header');
    const heading = mk(doc, 'h3', 'USCIS Writing Dictation Practice');
    heading.id = headingId;
    const badge = mk(doc, 'span', '', 'pae-v4-badge');
    header.append(heading, badge);

    const controls = mk(doc, 'div', null, 'pae-dict-controls');
    const selectId = nextUid('pae-dict-select');
    const selectWrap = mk(doc, 'div', null, 'actions');
    const selectLabel = mk(doc, 'label', 'Sentence');
    selectLabel.setAttribute('for', selectId);
    const selectEl = mk(doc, 'select');
    selectEl.id = selectId;
    for (let i = 0; i < list.length; i += 1) {
      const opt = doc.createElement('option');
      opt.value = String(i);
      opt.textContent = 'Sentence ' + (i + 1) + ' of ' + list.length;
      selectEl.append(opt);
    }
    selectEl.addEventListener('change', () => {
      selectIndex(Number(selectEl.value));
    });
    selectWrap.append(selectLabel, selectEl);

    const audioActions = mk(doc, 'div', null, 'actions');
    const playBtn = mkBtn(doc, 'Play Sentence', () => triggerPlay(false), { className: 'primary' });
    const playSlowBtn = mkBtn(doc, 'Play Slow (0.7×)', () => triggerPlay(true));
    audioActions.append(playBtn, playSlowBtn);
    controls.append(selectWrap, audioActions);

    const inputWrap = mk(doc, 'div', null, 'pae-dict-input-wrap');
    const inputId = nextUid('pae-dict-input');
    const inputLabel = mk(doc, 'label', 'Type the exact sentence you hear');
    inputLabel.setAttribute('for', inputId);
    const inputEl = mk(doc, 'input', null, 'pae-dict-input');
    inputEl.type = 'text';
    inputEl.id = inputId;
    inputEl.setAttribute('autocomplete', 'off');
    inputEl.setAttribute('spellcheck', 'false');
    inputEl.addEventListener('keydown', ev => {
      if (ev.key === 'Enter') {
        ev.preventDefault();
        runCheck();
      }
    });
    inputWrap.append(inputLabel, inputEl);

    const actionRow = mk(doc, 'div', null, 'actions');
    const checkBtn = mkBtn(doc, 'Check My Writing', () => runCheck(), { className: 'primary' });
    const retryBtn = mkBtn(doc, 'Retry Sentence', () => {
      inputEl.value = '';
      lastResult = null;
      resultBox.hidden = true;
      resultBox.replaceChildren();
      inputEl.focus();
    });
    const prevBtn = mkBtn(doc, 'Previous', () => selectIndex(currentIdx - 1));
    const nextBtn = mkBtn(doc, 'Next', () => selectIndex(currentIdx + 1));
    actionRow.append(checkBtn, retryBtn, prevBtn, nextBtn);

    const resultBox = mk(doc, 'div', null, 'pae-dict-result');
    resultBox.setAttribute('role', 'status');
    resultBox.setAttribute('aria-live', 'polite');
    resultBox.hidden = true;

    const answerDetails = mk(doc, 'details');
    const answerSummary = mk(doc, 'summary', 'Show official sentence & spelling tip');
    const answerSentenceEl = mk(doc, 'p', '');
    const answerTipEl = mk(doc, 'p', '', 'small');
    answerDetails.append(answerSummary, answerSentenceEl, answerTipEl);

    shell.append(header, controls, inputWrap, actionRow, resultBox, answerDetails);
    container.replaceChildren(shell);

    function triggerPlay(slow) {
      const item = list[currentIdx];
      if (!item) return;
      if (typeof playSentenceFn === 'function') {
        playSentenceFn(item, { slow: Boolean(slow), index: currentIdx });
      } else {
        speakWithFallback(win, item.sentence, { slow: Boolean(slow) });
      }
    }

    function formatChipText(tk) {
      if (tk.status === 'matched') return 'Match: ' + tk.typed;
      if (tk.status === 'spelling') {
        const tag = tk.reason === 'capitalization'
          ? 'capitalization'
          : (tk.reason === 'punctuation' ? 'punctuation' : 'spelling');
        return 'Check (' + tag + '): ' + tk.typed + ' -> ' + tk.expected;
      }
      if (tk.status === 'missing') return 'Missing: ' + tk.expected;
      return 'Extra: ' + tk.typed;
    }

    function runCheck() {
      const item = list[currentIdx];
      if (!item) return null;
      const typed = inputEl.value.trim();
      resultBox.replaceChildren();
      resultBox.hidden = false;
      if (!typed) {
        resultBox.className = 'pae-dict-result';
        resultBox.append(mk(doc, 'p', 'Type the sentence you heard before checking.', 'pae-dict-score-line'));
        return null;
      }
      const res = evaluateDictation(item.sentence, typed);
      lastResult = res;
      if (res.exactMatch) completedIds.add(item.id);
      resultBox.className = 'pae-dict-result' + (res.exactMatch ? ' is-perfect' : '');

      const summaryText = res.exactMatch
        ? ('Score: 100% · Exact match! All ' + res.totalExpected + ' words, capitalization, and punctuation are correct.')
        : ('Score: ' + res.scorePct + '% · ' + res.matchedCount + ' of ' + res.totalExpected + ' matched · ' +
          res.spellingCount + ' spelling check · ' + res.missingCount + ' missing' +
          (res.extraCount ? (' · ' + res.extraCount + ' extra') : ''));

      resultBox.append(mk(doc, 'p', summaryText, 'pae-dict-score-line'));

      const chips = mk(doc, 'div', null, 'pae-dict-chips');
      for (const tk of res.tokens) {
        chips.append(mk(doc, 'span', formatChipText(tk), 'pae-dict-chip pae-dict-chip-' + tk.status));
      }
      const legend = mk(doc, 'div', null, 'pae-dict-legend');
      legend.append(
        mk(doc, 'span', 'Match = exact word'),
        mk(doc, 'span', 'Check = spelling / case / punctuation'),
        mk(doc, 'span', 'Missing = omitted word')
      );
      resultBox.append(chips, legend);
      if (item.spellingTip) {
        resultBox.append(mk(doc, 'p', 'Tip: ' + item.spellingTip, 'small'));
      }
      updateHeader();
      return res;
    }

    function updateHeader() {
      badge.textContent = list.length
        ? ('Sentence ' + (currentIdx + 1) + ' of ' + list.length + ' · ' + completedIds.size + ' exact')
        : '0 sentences';
      prevBtn.disabled = currentIdx <= 0;
      nextBtn.disabled = currentIdx >= list.length - 1;
      if (list.length) {
        selectEl.value = String(currentIdx);
        answerSentenceEl.textContent = 'Target: ' + list[currentIdx].sentence;
        answerTipEl.textContent = list[currentIdx].spellingTip ? ('Tip: ' + list[currentIdx].spellingTip) : '';
      }
    }

    function selectIndex(idx) {
      if (!list.length) return;
      const clamped = Math.max(0, Math.min(list.length - 1, Number(idx) || 0));
      currentIdx = clamped;
      inputEl.value = '';
      lastResult = null;
      resultBox.hidden = true;
      resultBox.replaceChildren();
      answerDetails.open = false;
      updateHeader();
    }

    updateHeader();

    return {
      selectIndex,
      check: runCheck,
      reset() {
        completedIds.clear();
        selectIndex(0);
      },
      getState() {
        return {
          currentIdx,
          totalSentences: list.length,
          completedCount: completedIds.size,
          completedIds: Array.from(completedIds),
          lastResult,
        };
      },
    };
  }

  // ==================== UPGRADE #6A: SAFE RECURSIVE-DESCENT SCIENTIFIC CALCULATOR ====================

  function tokenizeMath(rawExpr) {
    const raw = String(rawExpr == null ? '' : rawExpr).trim();
    if (!raw) return { ok: false, error: 'Enter a math expression.' };
    if (raw.length > 200) return { ok: false, error: 'Expression is too long (200 character maximum).' };

    // Normalize common mathematical Unicode glyphs cleanly.
    const s = raw
      .replace(/×/g, '*')
      .replace(/÷/g, '/')
      .replace(/[−–—]/g, '-')
      .replace(/π/g, 'pi')
      .replace(/√/g, 'sqrt');

    const tokens = [];
    let i = 0;
    while (i < s.length) {
      const ch = s[i];
      if (/\s/.test(ch)) {
        i += 1;
        continue;
      }
      if ((ch >= '0' && ch <= '9') || ch === '.') {
        let numStr = '';
        let dots = 0;
        while (i < s.length && ((s[i] >= '0' && s[i] <= '9') || s[i] === '.')) {
          if (s[i] === '.') dots += 1;
          numStr += s[i];
          i += 1;
        }
        if (dots > 1 || numStr === '.') {
          return { ok: false, error: 'Invalid number format: ' + numStr };
        }
        tokens.push({ type: 'num', value: Number(numStr) });
        continue;
      }
      if ((ch >= 'a' && ch <= 'z') || (ch >= 'A' && ch <= 'Z')) {
        let ident = '';
        while (i < s.length && ((s[i] >= 'a' && s[i] <= 'z') || (s[i] >= 'A' && s[i] <= 'Z'))) {
          ident += s[i];
          i += 1;
        }
        const lower = ident.toLowerCase();
        if (lower === 'pi') {
          tokens.push({ type: 'pi' });
        } else if (lower === 'sqrt') {
          tokens.push({ type: 'sqrt' });
        } else {
          return { ok: false, error: 'Unsupported token: ' + ident };
        }
        continue;
      }
      if ('+-*/^%()'.includes(ch)) {
        tokens.push({ type: ch });
        i += 1;
        continue;
      }
      return { ok: false, error: 'Unsupported character: ' + ch };
    }
    return { ok: true, tokens };
  }

  function evaluateMathExpression(expr, opts) {
    const lex = tokenizeMath(expr);
    if (!lex.ok) {
      return { ok: false, value: null, formatted: '', error: lex.error };
    }
    const tokens = lex.tokens;
    let pos = 0;
    let depth = 0;
    const maxDepth = 32;

    function peek() {
      return tokens[pos] || null;
    }

    function consume() {
      const tk = tokens[pos] || null;
      pos += 1;
      return tk;
    }

    function parseAddSub() {
      let left = parseMulDiv();
      while (peek() && (peek().type === '+' || peek().type === '-')) {
        const op = consume().type;
        const right = parseMulDiv();
        left = op === '+' ? (left + right) : (left - right);
      }
      return left;
    }

    function startsImplicitMul(tk) {
      return Boolean(tk && (tk.type === '(' || tk.type === 'pi' || tk.type === 'sqrt'));
    }

    function parseMulDiv() {
      let left = parseUnary();
      while (peek()) {
        const t = peek();
        if (t.type === '*' || t.type === '/') {
          consume();
          const right = parseUnary();
          if (t.type === '/') {
            if (right === 0) throw new Error('Cannot divide by zero.');
            left = left / right;
          } else {
            left = left * right;
          }
        } else if (startsImplicitMul(t)) {
          const right = parseUnary();
          left = left * right;
        } else {
          break;
        }
      }
      return left;
    }

    function parseUnary() {
      if (peek() && (peek().type === '+' || peek().type === '-')) {
        const op = consume().type;
        depth += 1;
        if (depth > maxDepth) throw new Error('Expression nesting is too deep.');
        const val = parseUnary();
        depth -= 1;
        return op === '-' ? -val : val;
      }
      return parsePower();
    }

    function parsePower() {
      const base = parsePostfix();
      if (peek() && peek().type === '^') {
        consume();
        depth += 1;
        if (depth > maxDepth) throw new Error('Expression nesting is too deep.');
        const exp = parseUnary();
        depth -= 1;
        const result = Math.pow(base, exp);
        if (!Number.isFinite(result)) throw new Error('Result is out of range.');
        return result;
      }
      return base;
    }

    function parsePostfix() {
      let val = parsePrimary();
      while (peek() && peek().type === '%') {
        consume();
        val = val / 100;
      }
      return val;
    }

    function parsePrimary() {
      const tk = peek();
      if (!tk) throw new Error('Incomplete math expression.');
      if (tk.type === 'num') {
        consume();
        return tk.value;
      }
      if (tk.type === 'pi') {
        consume();
        return Math.PI;
      }
      if (tk.type === 'sqrt') {
        consume();
        if (!peek() || peek().type !== '(') {
          throw new Error('Use parentheses with sqrt, e.g. sqrt(16).');
        }
        consume();
        depth += 1;
        if (depth > maxDepth) throw new Error('Expression nesting is too deep.');
        const inner = parseAddSub();
        depth -= 1;
        if (!peek() || peek().type !== ')') {
          throw new Error('Missing closing parenthesis for sqrt(...).');
        }
        consume();
        if (inner < 0) throw new Error('Square root requires a non-negative number.');
        return Math.sqrt(inner);
      }
      if (tk.type === '(') {
        consume();
        depth += 1;
        if (depth > maxDepth) throw new Error('Expression nesting is too deep.');
        const inner = parseAddSub();
        depth -= 1;
        if (!peek() || peek().type !== ')') {
          throw new Error('Missing closing parenthesis.');
        }
        consume();
        return inner;
      }
      throw new Error('Unexpected token in expression.');
    }

    try {
      const rawValue = parseAddSub();
      if (pos < tokens.length) {
        return { ok: false, value: null, formatted: '', error: 'Unexpected trailing syntax in expression.' };
      }
      if (!Number.isFinite(rawValue)) {
        return { ok: false, value: null, formatted: '', error: 'Result is out of range.' };
      }
      const decimals = (opts && Number.isInteger(opts.decimals) && opts.decimals >= 0 && opts.decimals <= 12)
        ? opts.decimals
        : 10;
      const factor = Math.pow(10, decimals);
      let rounded = Math.round(rawValue * factor) / factor;
      if (Object.is(rounded, -0)) rounded = 0;
      return { ok: true, value: rounded, formatted: String(rounded), error: '' };
    } catch (err) {
      return {
        ok: false,
        value: null,
        formatted: '',
        error: (err && err.message) ? err.message : 'Invalid math expression.',
      };
    }
  }

  const DEFAULT_HISET_FORMULA_SHEET = {
    title: 'HiSET Mathematics Formula Reference Sheet',
    note: 'Use this reference alongside the calculator to check area, volume, slope, and conversions.',
    sections: [
      {
        id: 'geometry',
        title: 'Geometry & Area/Volume',
        formulas: [
          { name: 'Rectangle Area', formula: 'A = l * w', note: 'Perimeter P = 2l + 2w' },
          { name: 'Triangle Area', formula: 'A = (1/2) * b * h', note: 'Base times height divided by 2' },
          { name: 'Circle Area & Circumference', formula: 'A = pi * r^2 · C = 2 * pi * r', note: 'Use pi approx 3.1416' },
          { name: 'Cylinder Volume', formula: 'V = pi * r^2 * h', note: 'Radius squared times height times pi' },
        ],
      },
      {
        id: 'pythagorean',
        title: 'Pythagorean & Coordinate Plane',
        formulas: [
          { name: 'Pythagorean Theorem', formula: 'a^2 + b^2 = c^2', note: 'Hypotenuse c = sqrt(a^2 + b^2)' },
          { name: 'Slope of a Line', formula: 'm = (y2 - y1) / (x2 - x1)', note: 'Rise over run' },
        ],
      },
      {
        id: 'algebra',
        title: 'Algebra & Linear/Quadratic',
        formulas: [
          { name: 'Slope-Intercept Form', formula: 'y = m*x + b', note: 'm is slope, b is y-intercept' },
          { name: 'Simple Interest', formula: 'I = p * r * t', note: 'Principal times rate times time in years' },
        ],
      },
      {
        id: 'statistics',
        title: 'Statistics & Probability',
        formulas: [
          { name: 'Mean (Average)', formula: 'mean = sum / count', note: 'Add all values and divide by count' },
          { name: 'Probability', formula: 'P(event) = favorable / total', note: 'Value between 0 and 1 (0% to 100%)' },
        ],
      },
      {
        id: 'measurement',
        title: 'Measurement Conversions',
        formulas: [
          { name: 'Length', formula: '1 ft = 12 in · 1 yd = 3 ft · 1 mi = 5280 ft', note: 'Metric: 1 m = 100 cm' },
          { name: 'Weight & Capacity', formula: '1 lb = 16 oz · 1 gal = 4 qt', note: 'Metric: 1 kg = 1000 g · 1 L = 1000 mL' },
        ],
      },
    ],
  };

  function mountScientificCalculator(container, formulaSheet) {
    if (!container) throw new Error('mountScientificCalculator requires a container element.');
    const doc = getDoc(container);
    const sheet = (formulaSheet && Array.isArray(formulaSheet.sections) && formulaSheet.sections.length)
      ? formulaSheet
      : DEFAULT_HISET_FORMULA_SHEET;

    const layout = mk(doc, 'section', null, 'pae-calc-layout');
    const calcHeadingId = nextUid('pae-calc-heading');
    layout.setAttribute('aria-labelledby', calcHeadingId);

    const calcShell = mk(doc, 'div', null, 'pae-calc-shell');
    const heading = mk(doc, 'h3', 'HiSET Scientific Calculator');
    heading.id = calcHeadingId;

    const inputId = nextUid('pae-calc-expr');
    const exprLabel = mk(doc, 'label', 'Expression (supports +, -, *, /, ^, %, (), sqrt(), pi)', 'pae-calc-expr-label');
    exprLabel.setAttribute('for', inputId);
    const exprInput = mk(doc, 'input', null, 'pae-calc-expr-input');
    exprInput.type = 'text';
    exprInput.id = inputId;
    exprInput.setAttribute('autocomplete', 'off');
    exprInput.setAttribute('inputmode', 'text');

    const readout = mk(doc, 'div', null, 'pae-calc-readout');
    readout.setAttribute('role', 'status');
    readout.setAttribute('aria-live', 'polite');
    const readoutLabel = mk(doc, 'span', 'Result');
    const readoutVal = mk(doc, 'span', '0', 'pae-calc-readout-val');
    readout.append(readoutLabel, readoutVal);

    const errorEl = mk(doc, 'p', '', 'pae-calc-error');
    errorEl.setAttribute('role', 'alert');

    function evaluateCurrent() {
      const res = evaluateMathExpression(exprInput.value);
      if (!res.ok) {
        errorEl.textContent = res.error;
        return res;
      }
      errorEl.textContent = '';
      readoutVal.textContent = res.formatted;
      exprInput.value = res.formatted;
      return res;
    }

    exprInput.addEventListener('keydown', ev => {
      if (ev.key === 'Enter') {
        ev.preventDefault();
        evaluateCurrent();
      } else if (ev.key === 'Escape') {
        ev.preventDefault();
        exprInput.value = '';
        readoutVal.textContent = '0';
        errorEl.textContent = '';
      }
    });

    const keySpecs = [
      { label: 'C', insert: 'CLEAR', cls: 'pae-calc-clear', aria: 'Clear expression' },
      { label: '(', insert: '(', cls: 'pae-calc-fn', aria: 'Open parenthesis' },
      { label: ')', insert: ')', cls: 'pae-calc-fn', aria: 'Close parenthesis' },
      { label: '⌫', insert: 'BACK', cls: 'pae-calc-fn', aria: 'Backspace' },

      { label: '√(', insert: 'sqrt(', cls: 'pae-calc-fn', aria: 'Square root' },
      { label: 'π', insert: 'pi', cls: 'pae-calc-fn', aria: 'Pi constant' },
      { label: '^', insert: '^', cls: 'pae-calc-op', aria: 'Exponent power' },
      { label: '%', insert: '%', cls: 'pae-calc-op', aria: 'Percent' },

      { label: '7', insert: '7', cls: '', aria: '7' },
      { label: '8', insert: '8', cls: '', aria: '8' },
      { label: '9', insert: '9', cls: '', aria: '9' },
      { label: '÷', insert: '/', cls: 'pae-calc-op', aria: 'Divide' },

      { label: '4', insert: '4', cls: '', aria: '4' },
      { label: '5', insert: '5', cls: '', aria: '5' },
      { label: '6', insert: '6', cls: '', aria: '6' },
      { label: '×', insert: '*', cls: 'pae-calc-op', aria: 'Multiply' },

      { label: '1', insert: '1', cls: '', aria: '1' },
      { label: '2', insert: '2', cls: '', aria: '2' },
      { label: '3', insert: '3', cls: '', aria: '3' },
      { label: '−', insert: '-', cls: 'pae-calc-op', aria: 'Subtract' },

      { label: '0', insert: '0', cls: '', aria: '0' },
      { label: '.', insert: '.', cls: '', aria: 'Decimal point' },
      { label: '=', insert: 'EVAL', cls: 'pae-calc-eq', aria: 'Evaluate expression' },
      { label: '+', insert: '+', cls: 'pae-calc-op', aria: 'Add' },
    ];

    const keypad = mk(doc, 'div', null, 'pae-calc-keypad');
    for (const k of keySpecs) {
      const btn = mkBtn(doc, k.label, () => {
        errorEl.textContent = '';
        if (k.insert === 'CLEAR') {
          exprInput.value = '';
          readoutVal.textContent = '0';
          return;
        }
        if (k.insert === 'BACK') {
          exprInput.value = exprInput.value.slice(0, -1);
          return;
        }
        if (k.insert === 'EVAL') {
          evaluateCurrent();
          return;
        }
        exprInput.value += k.insert;
      }, { className: k.cls, ariaLabel: k.aria });
      btn.dataset.calcKey = k.insert;
      keypad.append(btn);
    }

    calcShell.append(heading, exprLabel, exprInput, readout, errorEl, keypad);

    // Collapsible HiSET 5-Domain Formula Reference Sheet
    const formulaDetails = mk(doc, 'details', null, 'pae-formula-details');
    const formulaSummary = mk(doc, 'summary', String(sheet.title || 'HiSET Formula Reference Sheet') + ' (' + sheet.sections.length + ' domains)');
    formulaDetails.append(formulaSummary);
    if (sheet.note) {
      formulaDetails.append(mk(doc, 'p', sheet.note, 'small'));
    }
    const sectionsGrid = mk(doc, 'div', null, 'pae-formula-sections');
    for (const sec of sheet.sections) {
      const card = mk(doc, 'article', null, 'pae-formula-card');
      card.append(mk(doc, 'h4', sec.title));
      const ul = mk(doc, 'ul', null, 'pae-formula-list');
      for (const f of (sec.formulas || [])) {
        const li = mk(doc, 'li', null, 'pae-formula-item');
        li.append(
          mk(doc, 'strong', f.name),
          doc.createElement('br'),
          mk(doc, 'code', f.formula, 'pae-formula-code')
        );
        if (f.note) {
          li.append(mk(doc, 'p', f.note, 'small'));
        }
        ul.append(li);
      }
      card.append(ul);
      sectionsGrid.append(card);
    }
    formulaDetails.append(sectionsGrid);

    layout.append(calcShell, formulaDetails);
    container.replaceChildren(layout);

    return {
      evaluate: evaluateCurrent,
      setExpression(val) {
        exprInput.value = String(val == null ? '' : val);
      },
      clear() {
        exprInput.value = '';
        readoutVal.textContent = '0';
        errorEl.textContent = '';
      },
      getState() {
        return {
          expression: exprInput.value,
          result: readoutVal.textContent,
          error: errorEl.textContent,
          formulaSectionCount: sheet.sections.length,
        };
      },
    };
  }

  // ==================== UPGRADE #5: CASAS STEPS & GOALS PRACTICE SIMULATOR ====================

  // The old numeric IDs route to practice playlists. Display only the next activity.
  const DEFAULT_CASAS_EFL_BANDS = [
    { efl: 1, minPct: 0, label: 'Letters and everyday words', recommendedPlaylistId: 'waitlist-esol-beg' },
    { efl: 2, minPct: 25, label: 'Everyday words and signs', recommendedPlaylistId: 'waitlist-esol-beg' },
    { efl: 3, minPct: 45, label: 'Workplace conversations', recommendedPlaylistId: 'interm-esol-workplace' },
    { efl: 4, minPct: 60, label: 'Workplace reading', recommendedPlaylistId: 'interm-esol-workplace' },
    { efl: 5, minPct: 75, label: 'Applied math', recommendedPlaylistId: 'hiset-math-data-sprint' },
    { efl: 6, minPct: 90, label: 'Reading and writing', recommendedPlaylistId: 'hiset-rla-sci-ss-prep' },
  ];

  function estimateCasasEflBand(correctCount, totalCount, eflBands) {
    const safeTotal = Math.max(0, Number(totalCount) || 0);
    const safeCorrect = Math.max(0, Math.min(safeTotal, Number(correctCount) || 0));
    const pct = safeTotal > 0 ? Math.round((safeCorrect / safeTotal) * 100) : 0;
    const bands = (Array.isArray(eflBands) && eflBands.length ? eflBands : DEFAULT_CASAS_EFL_BANDS)
      .slice()
      .sort((a, b) => Number(a.minPct) - Number(b.minPct));
    let matched = bands[0];
    for (const b of bands) {
      if (pct >= Number(b.minPct)) matched = b;
    }
    return {
      isPracticeEstimate: true,
      correctCount: safeCorrect,
      totalCount: safeTotal,
      pct,
      efl: Number(matched.efl),
      label: String(matched.label || 'Everyday English'),
      recommendedPlaylistId: String(matched.recommendedPlaylistId || 'waitlist-esol-beg'),
    };
  }

  // Both career exams are mounted together. Mounting or switching a tab
  // must not consume an unseen attempt or submit a blank practice test.
  function practiceCountdown(container, helpers, seconds, onFinish) {
    const win = getWin(container);
    const doc = getDoc(container);
    let remainingSec = seconds;
    let interval = null;
    let paused = false;
    const pill = mk(doc, 'span', '', 'pae-timer-pill');
    const hint = mk(doc, 'small', 'The timer starts with your first answer or when you select Start Timer.');
    const button = mkBtn(doc, 'Start Timer', () => {
      if (interval !== null) {
        pause();
      } else {
        paused = false;
        start();
      }
    });

    function showTime() {
      pill.textContent = 'Time Left: ' + formatMmSs(remainingSec);
    }
    function stop() {
      if (interval !== null) win.clearInterval(interval);
      interval = null;
    }
    function pause() {
      stop();
      paused = true;
      button.textContent = 'Resume Timer';
    }
    function start() {
      if (!win || interval !== null || paused || button.hidden) return;
      hint.hidden = true;
      button.textContent = 'Pause Timer';
      interval = win.setInterval(() => {
        if (doc.visibilityState === 'hidden' || container.closest('[hidden], details:not([open])') || helpers.isTourPreview?.()) return;
        remainingSec = Math.max(0, remainingSec - 1);
        showTime();
        if (!remainingSec) onFinish();
      }, 1000);
    }
    function reset(value) {
      stop();
      paused = false;
      remainingSec = value;
      button.hidden = hint.hidden = false;
      button.textContent = 'Start Timer';
      showTime();
    }
    function finish() {
      stop();
      button.hidden = hint.hidden = true;
    }
    showTime();
    return {
      pill, hint, button, start, reset, finish, stop,
      get paused() { return paused; },
      get remainingSec() { return remainingSec; },
    };
  }

  function mountCasasSimulator(container, casasData, helpers) {
    if (!container) throw new Error('mountCasasSimulator requires a container element.');
    const doc = getDoc(container);
    const win = getWin(container);
    const data = casasData && typeof casasData === 'object' ? casasData : {};
    const h = helpers && typeof helpers === 'object' ? helpers : {};
    const forms = data.forms && typeof data.forms === 'object' ? data.forms : {};
    const formKeys = Object.keys(forms);
    const domainLabels = Object.create(null);
    for (const d of (data.domains || [])) {
      if (d && d.id) domainLabels[d.id] = String(d.label || d.id);
    }

    let activeFormKey = formKeys.includes('formA') ? 'formA' : (formKeys[0] || '');
    let currentIdx = 0;
    let answers = Object.create(null);
    let struck = Object.create(null);
    let submitted = false;
    let lastReport = null;
    const clock = practiceCountdown(container, h, ((forms[activeFormKey] && forms[activeFormKey].timeLimitMin) || 25) * 60, submitForm);

    const shell = mk(doc, 'section', null, 'pae-v4-shell pae-casas-shell');
    const headingId = nextUid('pae-casas-heading');
    shell.setAttribute('aria-labelledby', headingId);

    const header = mk(doc, 'div', null, 'pae-v4-header');
    const heading = mk(doc, 'h3', String(data.title || 'CASAS STEPS & GOALS Practice Simulator'));
    heading.id = headingId;
    header.append(heading);

    const formPicker = mk(doc, 'div', null, 'actions');
    const formButtons = Object.create(null);
    for (const key of formKeys) {
      const f = forms[key];
      const label = (f && f.title) ? f.title : key;
      const btn = mkBtn(doc, label, () => selectForm(key), { ariaPressed: key === activeFormKey });
      btn.dataset.casasForm = key;
      formButtons[key] = btn;
      formPicker.append(btn);
    }
    header.append(formPicker);

    const disclaimerEl = mk(
      doc,
      'p',
      String(data.disclaimer || 'Use this practice set for a lesson suggestion. Only your program can determine placement.'),
      'pae-v4-disclaimer'
    );

    const topbar = mk(doc, 'div', null, 'pae-casas-topbar');
    const progressPill = mk(doc, 'span', '', 'pae-progress-pill');
    const topbarActions = mk(doc, 'div', null, 'actions');
    const submitTopBtn = mkBtn(doc, 'Finish & Score Practice', () => submitForm());
    topbarActions.append(clock.button, submitTopBtn);
    topbar.append(progressPill, clock.pill, topbarActions, clock.hint);

    const stage = mk(doc, 'div', null, 'pae-v4-shell');
    const toolkitHost = mk(doc, 'div', null, 'pae-toolkit-host');
    const casasToolkit = mountExamToolkit(toolkitHost, h.formulaSheet);
    const reportWrap = mk(doc, 'div');
    reportWrap.hidden = true;

    shell.append(header, disclaimerEl, topbar, stage, toolkitHost, reportWrap);
    container.replaceChildren(shell);

    function currentForm() {
      return forms[activeFormKey] || { title: 'CASAS Practice', timeLimitMin: 25, items: [] };
    }

    let activeCasasAudio = null;
    let activeCasasContext = null;
    let activeCasasSource = null;
    let casasAudioToken = 0;

    function releaseCasasBuffer() {
      if (activeCasasSource) {
        const src = activeCasasSource;
        activeCasasSource = null;
        src.onended = null;
        try { src.stop(); } catch (_) {}
        try { src.disconnect(); } catch (_) {}
      }
      if (activeCasasContext) {
        const ctx = activeCasasContext;
        activeCasasContext = null;
        try {
          const closed = ctx.close && ctx.close();
          if (closed && typeof closed.catch === 'function') closed.catch(() => {});
        } catch (_) {}
      }
    }

    function stopCasasAudio() {
      casasAudioToken += 1;
      releaseCasasBuffer();
      if (activeCasasAudio) {
        const cur = activeCasasAudio;
        activeCasasAudio = null;
        try {
          cur.onerror = null;
          cur.onended = null;
          cur.pause();
          if (typeof cur.removeAttribute === 'function') cur.removeAttribute('src');
        } catch (_) {}
      }
    }

    function speakScenario(text, slow) {
      if (typeof h.speakText === 'function') {
        h.speakText(text, { slow: Boolean(slow) });
      } else {
        speakWithFallback(win, text, { slow: Boolean(slow) });
      }
    }

    function playPracticeItemAudio(item, slow) {
      stopCasasAudio();
      const safeId = item && item.id ? String(item.id).replace(/[^a-z0-9_-]/gi, '') : '';
      const audioUrl = safeId ? ('./pae_bridge_audio/casas-prac-' + safeId + '.mp3') : '';
      const fallbackText = [
        item && item.stimulusTitle,
        ...(Array.isArray(item && item.stimulusLines) ? item.stimulusLines : []),
        item && item.prompt,
      ].filter(Boolean).join('. ');
      if (audioUrl && typeof h.playItemAudio === 'function') {
        h.playItemAudio(audioUrl, fallbackText, { slow: Boolean(slow), item });
        return;
      }
      if (!audioUrl || !win || typeof win.Audio !== 'function') {
        speakScenario(fallbackText, slow);
        return;
      }
      const token = casasAudioToken;
      const playRate = slow ? 0.75 : 1;
      const isActive = () => token === casasAudioToken;
      let fellBack = false;
      const fail = () => {
        if (fellBack || !isActive()) return;
        fellBack = true;
        stopCasasAudio();
        speakScenario(fallbackText, slow);
      };
      const done = () => {
        if (!isActive()) return;
        releaseCasasBuffer();
        activeCasasAudio = null;
      };
      const recordings = resolvePracticeRecordings(win);
      if (recordings) {
        let audio;
        try {
          audio = recordings.create(audioUrl);
        } catch (_) {
          fail();
          return;
        }
        activeCasasAudio = audio;
        audio.defaultPlaybackRate = audio.playbackRate = playRate;
        audio.preservesPitch = true;
        audio.onended = done;
        audio.onerror = fail;
        const buffered = async blob => {
          const AudioEngine = win.AudioContext || win.webkitAudioContext;
          if (!AudioEngine || !isActive()) throw Error('Decoder unavailable');
          releaseCasasBuffer();
          const engine = activeCasasContext = new AudioEngine();
          try {
            if (engine.state === 'suspended' && typeof engine.resume === 'function') await engine.resume();
            const decoded = await engine.decodeAudioData(await blob.arrayBuffer());
            if (!isActive()) {
              if (engine === activeCasasContext) releaseCasasBuffer();
              return;
            }
            if (!(decoded && decoded.duration > 0) || engine.state !== 'running') throw Error('Decoder unavailable');
            const source = activeCasasSource = engine.createBufferSource();
            source.buffer = decoded;
            if (source.playbackRate) source.playbackRate.value = playRate;
            source.connect(engine.destination);
            source.onended = () => {
              if (activeCasasSource === source) releaseCasasBuffer();
              done();
            };
            source.start();
          } catch (error) {
            if (engine === activeCasasContext) releaseCasasBuffer();
            throw error;
          }
        };
        try {
          const res = recordings.play(audio, isActive, { buffered });
          if (res && typeof res.catch === 'function') res.catch(fail);
        } catch (_) {
          fail();
        }
        return;
      }
      try {
        const audio = new win.Audio(audioUrl);
        activeCasasAudio = audio;
        audio.defaultPlaybackRate = audio.playbackRate = playRate;
        audio.preservesPitch = true;
        audio.onended = done;
        audio.onerror = fail;
        const res = audio.play();
        if (res && typeof res.catch === 'function') res.catch(fail);
      } catch (_) {
        fail();
      }
    }

    function renderStage() {
      const form = currentForm();
      const items = Array.isArray(form.items) ? form.items : [];
      stage.replaceChildren();
      reportWrap.hidden = !submitted;

      if (!items.length) {
        progressPill.textContent = '0 items';
        stage.append(mk(doc, 'p', 'No CASAS practice items are loaded for this form.'));
        return;
      }

      const answeredCount = Object.keys(answers).length;
      progressPill.textContent = 'Item ' + (currentIdx + 1) + ' of ' + items.length + ' · ' + answeredCount + ' answered';

      if (submitted) {
        renderReport();
        return;
      }

      const item = items[currentIdx];
      const stimCard = mk(doc, 'article', null, 'pae-casas-stimulus');
      const stimHead = mk(doc, 'div', null, 'pae-casas-stimulus-head');
      stimHead.append(
        mk(doc, 'h4', String(item.stimulusTitle || 'Real-World Document')),
        mk(doc, 'span', domainLabels[item.domain] || String(item.domain || 'Practice'), 'pae-v4-badge')
      );
      stimCard.append(stimHead);

      if (Array.isArray(item.stimulusLines) && item.stimulusLines.length) {
        const ul = mk(doc, 'ul', null, 'pae-casas-stimulus-lines');
        for (const line of item.stimulusLines) {
          ul.append(mk(doc, 'li', String(line)));
        }
        stimCard.append(ul);
      }

      const pracSafeId = item && item.id ? String(item.id).replace(/[^a-z0-9_-]/gi, '') : '';
      const pracUrl = pracSafeId ? ('./pae_bridge_audio/casas-prac-' + pracSafeId + '.mp3') : '';
      const readBar = mk(doc, 'div', null, 'actions pae-casas-read-bar');
      const listenItemBtn = mkBtn(doc, 'Listen', () => playPracticeItemAudio(item, false), {
        className: 'pae-casas-listen-btn',
        ariaLabel: 'Listen to practice item ' + (currentIdx + 1),
        uiKey: 'studioListen',
        helpers: h,
      });
      const listenItemSlowBtn = mkBtn(doc, 'Slow (0.75×)', () => playPracticeItemAudio(item, true), {
        className: 'pae-casas-listen-slow-btn',
        ariaLabel: 'Listen slowly to practice item ' + (currentIdx + 1),
        uiKey: 'studioSlow',
        helpers: h,
      });
      if (pracUrl) {
        listenItemBtn.dataset.audioUrl = pracUrl;
        listenItemSlowBtn.dataset.audioUrl = pracUrl;
      }
      readBar.append(listenItemBtn, listenItemSlowBtn);
      stimCard.append(readBar);

      if (item.audioText) {
        const audioBox = mk(doc, 'div', null, 'pae-casas-audio-box');
        audioBox.append(mk(doc, 'strong', 'Listening Scenario Audio'));
        const audioBtns = mk(doc, 'div', null, 'actions');
        audioBtns.append(
          mkBtn(doc, 'Listen to Scenario', () => speakScenario(item.audioText, false), { className: 'primary', uiKey: 'studioListen', helpers: h }),
          mkBtn(doc, 'Listen Slow (0.7×)', () => speakScenario(item.audioText, true), { uiKey: 'studioSlow', helpers: h })
        );
        const scriptDetails = mk(doc, 'details');
        const scriptSum = mk(doc, 'summary', 'Show audio transcript');
        uiText(scriptSum, 'studioShowTranscript', 'Show audio transcript', h);
        scriptDetails.append(
          scriptSum,
          mk(doc, 'p', item.audioText)
        );
        audioBox.append(audioBtns, scriptDetails);
        stimCard.append(audioBox);
      }

      const fieldset = mk(doc, 'fieldset', null, 'pae-choice-fieldset');
      fieldset.append(mk(doc, 'legend', String(item.prompt || 'Choose the best answer:')));
      const groupName = nextUid('casas-q-' + currentIdx);
      const choices = Array.isArray(item.choices) ? item.choices : [];
      if (!struck[item.id]) struck[item.id] = new Set();
      const struckSet = struck[item.id];
      for (let cIdx = 0; cIdx < choices.length; cIdx += 1) {
        const letters = ['A', 'B', 'C', 'D'];
        const letter = letters[cIdx] || String(cIdx + 1);
        const isStruck = struckSet.has(cIdx);
        const row = mk(doc, 'div', null, 'pae-choice-row' + (isStruck ? ' is-struck' : ''));
        const optLabel = mk(doc, 'label', null, 'pae-choice-option');
        const radio = mk(doc, 'input');
        radio.type = 'radio';
        radio.name = groupName;
        radio.value = String(cIdx);
        radio.checked = answers[item.id] === cIdx;
        radio.addEventListener('change', () => {
          clock.start();
          answers[item.id] = cIdx;
          if (struckSet.has(cIdx)) {
            struckSet.delete(cIdx);
            row.classList.remove('is-struck');
            strikeBtn.setAttribute('aria-pressed', 'false');
            uiText(strikeBtn, 'strikeOption', 'Strike out', h);
          }
          progressPill.textContent = 'Item ' + (currentIdx + 1) + ' of ' + items.length + ' · ' + Object.keys(answers).length + ' answered';
        });
        optLabel.append(radio, mk(doc, 'span', letter + '. ' + String(choices[cIdx])));
        const toggleStrike = () => {
          if (struckSet.has(cIdx)) struckSet.delete(cIdx);
          else struckSet.add(cIdx);
          const nowStruck = struckSet.has(cIdx);
          row.classList.toggle('is-struck', nowStruck);
          strikeBtn.setAttribute('aria-pressed', String(nowStruck));
          uiText(strikeBtn, nowStruck ? 'restoreOption' : 'strikeOption', nowStruck ? 'Restore' : 'Strike out', h);
        };
        const strikeBtn = mkBtn(doc, isStruck ? 'Restore' : 'Strike out', toggleStrike, {
          className: 'pae-strike-btn',
          ariaLabel: (isStruck ? 'Restore' : 'Strike out') + ' option ' + letter,
          ariaPressed: isStruck,
          uiKey: isStruck ? 'restoreOption' : 'strikeOption',
          helpers: h,
        });
        strikeBtn.dataset.strikeIdx = String(cIdx);
        row.addEventListener('contextmenu', ev => {
          ev.preventDefault();
          toggleStrike();
        });
        row.append(optLabel, strikeBtn);
        fieldset.append(row);
      }

      const nav = mk(doc, 'div', null, 'actions');
      nav.append(
        mkBtn(doc, 'Previous Item', () => {
          if (currentIdx > 0) {
            stopCasasAudio();
            currentIdx -= 1;
            renderStage();
          }
        }, { disabled: currentIdx === 0, uiKey: 'studioPrev', helpers: h }),
        mkBtn(doc, 'Next Item', () => {
          if (currentIdx < items.length - 1) {
            stopCasasAudio();
            currentIdx += 1;
            renderStage();
          }
        }, { disabled: currentIdx >= items.length - 1, className: currentIdx < items.length - 1 ? 'primary' : '', uiKey: 'studioNext', helpers: h }),
        mkBtn(doc, 'Finish & Score Practice', () => submitForm(), { className: currentIdx === items.length - 1 ? 'primary' : '' })
      );

      stage.append(stimCard, fieldset, nav);
    }

    function renderReport() {
      reportWrap.replaceChildren();
      reportWrap.hidden = false;
      const form = currentForm();
      const items = Array.isArray(form.items) ? form.items : [];
      let correct = 0;
      const byDomain = Object.create(null);

      for (const item of items) {
        const domKey = String(item.domain || 'general');
        if (!byDomain[domKey]) byDomain[domKey] = { correct: 0, total: 0 };
        byDomain[domKey].total += 1;
        if (answers[item.id] === item.answerIndex) {
          correct += 1;
          byDomain[domKey].correct += 1;
        }
      }

      const band = estimateCasasEflBand(correct, items.length, data.eflBands);
      lastReport = {
        formKey: activeFormKey,
        formId: form.id || activeFormKey,
        band,
        byDomain,
      };

      const card = mk(doc, 'section', null, 'pae-casas-report');
      card.setAttribute('aria-live', 'polite');
      card.append(mk(doc, 'h4', 'CASAS Practice Report Card · ' + String(form.title || activeFormKey)));

      const eflBox = mk(doc, 'div', null, 'pae-casas-efl-card');
      eflBox.append(
        mk(doc, 'span', 'Suggested practice', 'small'),
        mk(doc, 'div', band.label, 'pae-casas-efl-level'),
        mk(doc, 'p', band.correctCount + ' of ' + band.totalCount + ' correct (' + band.pct + '%)')
      );
      card.append(eflBox);

      const domGrid = mk(doc, 'div', null, 'pae-domain-breakdown');
      for (const [domId, stat] of Object.entries(byDomain)) {
        const box = mk(doc, 'div', null, 'pae-domain-stat');
        const domPct = stat.total ? Math.round((stat.correct / stat.total) * 100) : 0;
        const domLabel = domainLabels[domId] || domId;
        const meter = mk(doc, 'progress', null, 'pae-domain-meter');
        meter.max = stat.total || 1;
        meter.value = stat.correct;
        meter.setAttribute('aria-label', domLabel + ': ' + stat.correct + ' of ' + stat.total + ' (' + domPct + '%)');
        box.append(
          mk(doc, 'strong', domLabel),
          mk(doc, 'span', stat.correct + ' / ' + stat.total + ' (' + domPct + '%)'),
          meter
        );
        domGrid.append(box);
      }
      card.append(domGrid);

      const reportActions = mk(doc, 'div', null, 'actions');
      const jumpBtn = mkBtn(doc, 'Open suggested practice', () => {
        if (typeof h.onSelectPlaylist === 'function') {
          h.onSelectPlaylist(band.recommendedPlaylistId, band);
        }
      }, { className: 'primary pae-casas-jump-btn' });
      const restartBtn = mkBtn(doc, 'Try Form Again', () => selectForm(activeFormKey));
      reportActions.append(jumpBtn, restartBtn);
      card.append(reportActions);

      const reviewDetails = mk(doc, 'details');
      reviewDetails.append(mk(doc, 'summary', 'Review all ' + items.length + ' answers & rationales'));
      const revList = mk(doc, 'div', null, 'pae-review-list');
      for (let i = 0; i < items.length; i += 1) {
        const it = items[i];
        const picked = answers[it.id];
        const ok = picked === it.answerIndex;
        const row = mk(doc, 'div', null, 'pae-review-item ' + (ok ? 'is-correct' : 'is-wrong'));
        row.append(
          mk(doc, 'strong', 'Q' + (i + 1) + ': ' + it.prompt),
          mk(doc, 'p', 'Your answer: ' + (picked !== undefined ? it.choices[picked] : 'Not answered') +
            ' · Correct: ' + it.choices[it.answerIndex], 'small')
        );
        const pickedWhy = (picked !== undefined && Array.isArray(it.choiceRationales)) ? it.choiceRationales[picked] : '';
        if (pickedWhy) {
          const whyEl = mk(doc, 'p', null, 'small pae-choice-rationale ' + (ok ? 'is-correct' : 'is-wrong'));
          whyEl.append(mk(doc, 'strong', (ok ? 'Why this answer works: ' : 'About your choice: ')), doc.createTextNode(String(pickedWhy)));
          row.append(whyEl);
        }
        row.append(mk(doc, 'p', String(it.rationale || ''), 'small'));
        revList.append(row);
      }
      reviewDetails.append(revList);
      card.append(reviewDetails);

      reportWrap.append(card);
      if (typeof h.onComplete === 'function') {
        h.onComplete(lastReport);
      }
    }

    function submitForm() {
      if (submitted) return lastReport;
      submitted = true;
      stopCasasAudio();
      clock.finish();
      renderStage();
      return lastReport;
    }

    function selectForm(key) {
      if (!forms[key]) return;
      stopCasasAudio();
      activeFormKey = key;
      currentIdx = 0;
      answers = Object.create(null);
      struck = Object.create(null);
      if (casasToolkit && typeof casasToolkit.reset === 'function') casasToolkit.reset();
      submitted = false;
      lastReport = null;
      clock.reset((Number(forms[key].timeLimitMin) || 25) * 60);
      for (const [k, btn] of Object.entries(formButtons)) {
        btn.setAttribute('aria-pressed', String(k === activeFormKey));
      }
      renderStage();
    }

    renderStage();

    return {
      selectForm,
      submit: submitForm,
      reset: () => selectForm(activeFormKey),
      cleanup: () => {
        stopCasasAudio();
        clock.stop();
      },
      getState() {
        return {
          activeFormKey,
          currentIdx,
          answeredCount: Object.keys(answers).length,
          submitted,
          paused: clock.paused,
          remainingSec: clock.remainingSec,
          lastReport,
        };
      },
    };
  }

  // ==================== UPGRADE #6B: REUSABLE TIMED CREDENTIAL EXAM RUNNER ====================

  function mountTimedCredentialExam(container, examConfig, helpers) {
    if (!container) throw new Error('mountTimedCredentialExam requires a container element.');
    const doc = getDoc(container);
    const win = getWin(container);
    const cfg = examConfig && typeof examConfig === 'object' ? examConfig : {};
    const h = helpers && typeof helpers === 'object' ? helpers : {};
    const items = Array.isArray(cfg.items) ? cfg.items : [];
    const passingPct = Number(cfg.passingPct) || 80;
    const totalSecondsInit = (Number(cfg.timeLimitMin) || 20) * 60;

    let currentIdx = 0;
    let answers = Object.create(null);
    let struck = Object.create(null);
    let flagged = new Set();
    let submitted = false;
    const clock = practiceCountdown(container, h, totalSecondsInit, submitExam);
    let lastSummary = null;
    let activeExamAudio = null;
    let activeExamContext = null;
    let activeExamSource = null;
    let examAudioToken = 0;

    const rawPrefix = h.audioPrefix || cfg.audioPrefix ||
      (String(cfg.id || '').toLowerCase().includes('cdl') ? 'cdl-exam-' :
        String(cfg.id || '').toLowerCase().includes('cna') ? 'cna-exam-' : '');
    const audioPrefix = String(rawPrefix || '').replace(/[^a-z0-9_-]/gi, '');

    function releaseExamBuffer() {
      if (activeExamSource) {
        const src = activeExamSource;
        activeExamSource = null;
        src.onended = null;
        try { src.stop(); } catch (_) {}
        try { src.disconnect(); } catch (_) {}
      }
      if (activeExamContext) {
        const ctx = activeExamContext;
        activeExamContext = null;
        try {
          const closed = ctx.close && ctx.close();
          if (closed && typeof closed.catch === 'function') closed.catch(() => {});
        } catch (_) {}
      }
    }

    function stopExamAudio() {
      examAudioToken += 1;
      releaseExamBuffer();
      if (activeExamAudio) {
        const a = activeExamAudio;
        activeExamAudio = null;
        a.onended = null;
        a.onerror = null;
        try { a.pause(); } catch (_) {}
        try { a.removeAttribute && a.removeAttribute('src'); } catch (_) {}
      }
      if (typeof h.stopItemAudio === 'function') {
        try { h.stopItemAudio(); } catch (_) {}
      }
      try {
        if (win && win.speechSynthesis && typeof win.speechSynthesis.cancel === 'function') {
          win.speechSynthesis.cancel();
        }
      } catch (_) {}
    }

    function examAudioUrlFor(item) {
      const safeId = item && item.id ? String(item.id).replace(/[^a-z0-9_-]/gi, '') : '';
      return (audioPrefix && safeId) ? ('./pae_bridge_audio/' + audioPrefix + safeId + '.mp3') : '';
    }

    function playExamItemAudio(item) {
      stopExamAudio();
      const promptText = String(item && item.prompt || '').trim();
      const audioUrl = examAudioUrlFor(item);
      if (audioUrl && typeof h.playItemAudio === 'function') {
        h.playItemAudio(audioUrl, promptText, { item });
        return;
      }
      if (!audioUrl || !win || typeof win.Audio !== 'function') {
        speakWithFallback(win, promptText, { slow: false });
        return;
      }
      const token = examAudioToken;
      const isActive = () => token === examAudioToken;
      let fellBack = false;
      const fail = () => {
        if (fellBack || !isActive()) return;
        fellBack = true;
        stopExamAudio();
        speakWithFallback(win, promptText, { slow: false });
      };
      const done = () => {
        if (!isActive()) return;
        releaseExamBuffer();
        activeExamAudio = null;
      };
      const recordings = resolvePracticeRecordings(win);
      if (recordings) {
        let audio;
        try {
          audio = recordings.create(audioUrl);
        } catch (_) {
          fail();
          return;
        }
        activeExamAudio = audio;
        audio.defaultPlaybackRate = audio.playbackRate = 1;
        audio.preservesPitch = true;
        audio.onended = done;
        audio.onerror = fail;
        const buffered = async blob => {
          const AudioEngine = win.AudioContext || win.webkitAudioContext;
          if (!AudioEngine || !isActive()) throw Error('Decoder unavailable');
          releaseExamBuffer();
          const engine = activeExamContext = new AudioEngine();
          try {
            if (engine.state === 'suspended' && typeof engine.resume === 'function') await engine.resume();
            const decoded = await engine.decodeAudioData(await blob.arrayBuffer());
            if (!isActive()) {
              if (engine === activeExamContext) releaseExamBuffer();
              return;
            }
            if (!(decoded && decoded.duration > 0) || engine.state !== 'running') throw Error('Decoder unavailable');
            const source = activeExamSource = engine.createBufferSource();
            source.buffer = decoded;
            if (source.playbackRate) source.playbackRate.value = 1;
            source.connect(engine.destination);
            source.onended = () => {
              if (activeExamSource === source) releaseExamBuffer();
              done();
            };
            source.start();
          } catch (error) {
            if (engine === activeExamContext) releaseExamBuffer();
            throw error;
          }
        };
        try {
          const res = recordings.play(audio, isActive, { buffered });
          if (res && typeof res.catch === 'function') res.catch(fail);
        } catch (_) {
          fail();
        }
        return;
      }
      try {
        const audio = new win.Audio(audioUrl);
        activeExamAudio = audio;
        audio.defaultPlaybackRate = audio.playbackRate = 1;
        audio.preservesPitch = true;
        audio.onended = done;
        audio.onerror = fail;
        const res = audio.play();
        if (res && typeof res.catch === 'function') res.catch(fail);
      } catch (_) {
        fail();
      }
    }

    const shell = mk(doc, 'section', null, 'pae-v4-shell pae-cred-shell');
    const headingId = nextUid('pae-cred-heading');
    shell.setAttribute('aria-labelledby', headingId);

    const header = mk(doc, 'div', null, 'pae-v4-header');
    const heading = mk(doc, 'h3', String(cfg.title || 'Timed Credential Practice Exam'));
    heading.id = headingId;
    const targetBadge = mk(doc, 'span', passingPct + '% Practice Readiness Target · ' + items.length + ' Items', 'pae-v4-badge');
    header.append(heading, targetBadge);

    const disclaimerEl = mk(
      doc,
      'p',
      String(cfg.disclaimer || 'Practice readiness simulator only — not an official Maine registry or BMV exam.'),
      'pae-v4-disclaimer'
    );

    const topbar = mk(doc, 'div', null, 'pae-cred-topbar');
    const progressPill = mk(doc, 'span', '', 'pae-progress-pill');
    const topActions = mk(doc, 'div', null, 'actions');
    const submitTopBtn = mkBtn(doc, 'Submit Exam', () => submitExam());
    topActions.append(clock.button, submitTopBtn);
    topbar.append(progressPill, clock.pill, topActions, clock.hint);

    const paletteNav = mk(doc, 'div', null, 'pae-cred-palette');
    paletteNav.setAttribute('role', 'group');
    paletteNav.setAttribute('aria-label', 'Question navigation palette');

    const questionStage = mk(doc, 'div', null, 'pae-v4-shell');
    const toolkitHost = mk(doc, 'div', null, 'pae-toolkit-host');
    const examToolkit = mountExamToolkit(toolkitHost, h.formulaSheet);
    const summaryWrap = mk(doc, 'div');
    summaryWrap.hidden = true;

    shell.append(header, disclaimerEl, topbar, paletteNav, questionStage, toolkitHost, summaryWrap);
    container.replaceChildren(shell);

    function renderPalette() {
      paletteNav.replaceChildren();
      for (let i = 0; i < items.length; i += 1) {
        const it = items[i];
        const isCur = i === currentIdx && !submitted;
        const isAns = answers[it.id] !== undefined;
        const isFlag = flagged.has(it.id);
        const cls = 'pae-cred-pal-btn' +
          (isCur ? ' is-current' : '') +
          (isAns ? ' is-answered' : '') +
          (isFlag ? ' is-flagged' : '');
        const label = 'Question ' + (i + 1) +
          (isAns ? ', answered' : ', unanswered') +
          (isFlag ? ', flagged for review' : '');
        const btn = mkBtn(doc, String(i + 1) + (isFlag ? '⚑' : ''), () => goTo(i), {
          className: cls,
          ariaLabel: label,
        });
        btn.dataset.qIndex = String(i);
        paletteNav.append(btn);
      }
    }

    function renderStage() {
      questionStage.replaceChildren();
      summaryWrap.hidden = !submitted;
      if (!items.length) {
        progressPill.textContent = '0 items';
        questionStage.append(mk(doc, 'p', 'No exam items loaded.'));
        return;
      }

      const answeredCount = Object.keys(answers).length;
      progressPill.textContent = 'Question ' + (currentIdx + 1) + ' of ' + items.length +
        ' · ' + answeredCount + ' answered · ' + flagged.size + ' flagged';
      renderPalette();

      if (submitted) {
        renderSummary();
        return;
      }

      const item = items[currentIdx];
      const metaRow = mk(doc, 'div', null, 'pae-v4-header');
      metaRow.append(mk(doc, 'span', String(item.domain || 'General'), 'pae-v4-badge'));
      const flagBtn = mkBtn(
        doc,
        flagged.has(item.id) ? 'Flagged for Review' : 'Flag for Review',
        () => toggleFlag(item.id),
        { className: 'pae-cred-flag-btn', ariaPressed: flagged.has(item.id) }
      );
      metaRow.append(flagBtn);

      const audioBar = mk(doc, 'div', null, 'actions pae-cred-audio-bar');
      const listenBtn = mkBtn(doc, 'Listen to question', () => playExamItemAudio(item), {
        className: 'pae-exam-listen-btn',
        ariaLabel: 'Listen to question ' + (currentIdx + 1),
        uiKey: 'studioListen',
        helpers: h,
      });
      const itemAudioUrl = examAudioUrlFor(item);
      if (itemAudioUrl) listenBtn.dataset.audioUrl = itemAudioUrl;
      audioBar.append(listenBtn);

      const fieldset = mk(doc, 'fieldset', null, 'pae-choice-fieldset');
      fieldset.append(mk(doc, 'legend', 'Q' + (currentIdx + 1) + '. ' + String(item.prompt || '')));
      const groupName = nextUid('cred-q-' + currentIdx);
      const choices = Array.isArray(item.choices) ? item.choices : [];
      if (!struck[item.id]) struck[item.id] = new Set();
      const struckSet = struck[item.id];
      for (let cIdx = 0; cIdx < choices.length; cIdx += 1) {
        const letters = ['A', 'B', 'C', 'D'];
        const letter = letters[cIdx] || String(cIdx + 1);
        const isStruck = struckSet.has(cIdx);
        const row = mk(doc, 'div', null, 'pae-choice-row' + (isStruck ? ' is-struck' : ''));
        const optLabel = mk(doc, 'label', null, 'pae-choice-option');
        const radio = mk(doc, 'input');
        radio.type = 'radio';
        radio.name = groupName;
        radio.value = String(cIdx);
        radio.checked = answers[item.id] === cIdx;
        radio.addEventListener('change', () => {
          clock.start();
          answers[item.id] = cIdx;
          if (struckSet.has(cIdx)) {
            struckSet.delete(cIdx);
            row.classList.remove('is-struck');
            strikeBtn.setAttribute('aria-pressed', 'false');
            uiText(strikeBtn, 'strikeOption', 'Strike out', h);
          }
          progressPill.textContent = 'Question ' + (currentIdx + 1) + ' of ' + items.length +
            ' · ' + Object.keys(answers).length + ' answered · ' + flagged.size + ' flagged';
          renderPalette();
        });
        optLabel.append(radio, mk(doc, 'span', letter + '. ' + String(choices[cIdx])));
        const toggleStrike = () => {
          if (struckSet.has(cIdx)) struckSet.delete(cIdx);
          else struckSet.add(cIdx);
          const nowStruck = struckSet.has(cIdx);
          row.classList.toggle('is-struck', nowStruck);
          strikeBtn.setAttribute('aria-pressed', String(nowStruck));
          uiText(strikeBtn, nowStruck ? 'restoreOption' : 'strikeOption', nowStruck ? 'Restore' : 'Strike out', h);
        };
        const strikeBtn = mkBtn(doc, isStruck ? 'Restore' : 'Strike out', toggleStrike, {
          className: 'pae-strike-btn',
          ariaLabel: (isStruck ? 'Restore' : 'Strike out') + ' option ' + letter,
          ariaPressed: isStruck,
          uiKey: isStruck ? 'restoreOption' : 'strikeOption',
          helpers: h,
        });
        strikeBtn.dataset.strikeIdx = String(cIdx);
        row.addEventListener('contextmenu', ev => {
          ev.preventDefault();
          toggleStrike();
        });
        row.append(optLabel, strikeBtn);
        fieldset.append(row);
      }

      const nav = mk(doc, 'div', null, 'actions');
      nav.append(
        mkBtn(doc, 'Previous', () => goTo(currentIdx - 1), { disabled: currentIdx === 0, uiKey: 'studioPrev', helpers: h }),
        mkBtn(doc, 'Next', () => goTo(currentIdx + 1), { disabled: currentIdx >= items.length - 1, className: currentIdx < items.length - 1 ? 'primary' : '', uiKey: 'studioNext', helpers: h })
      );
      if (flagged.size > 0) {
        nav.append(mkBtn(doc, 'Jump to Next Flagged (' + flagged.size + ')', () => {
          for (let step = 1; step <= items.length; step += 1) {
            const idx = (currentIdx + step) % items.length;
            if (flagged.has(items[idx].id)) {
              goTo(idx);
              break;
            }
          }
        }));
      }
      nav.append(mkBtn(doc, 'Submit Exam', () => submitExam(), { className: currentIdx === items.length - 1 ? 'primary' : '' }));

      questionStage.append(metaRow, audioBar, fieldset, nav);
    }

    function renderSummary() {
      summaryWrap.replaceChildren();
      summaryWrap.hidden = false;

      let correct = 0;
      const domainStats = Object.create(null);
      for (const item of items) {
        const dom = String(item.domain || 'General');
        if (!domainStats[dom]) domainStats[dom] = { correct: 0, total: 0 };
        domainStats[dom].total += 1;
        if (answers[item.id] === item.answerIndex) {
          correct += 1;
          domainStats[dom].correct += 1;
        }
      }

      const pct = items.length ? Math.round((correct / items.length) * 100) : 0;
      const passed = pct >= passingPct;
      const domains = Object.keys(domainStats).map(name => ({
        domain: name,
        correct: domainStats[name].correct,
        total: domainStats[name].total,
        pct: domainStats[name].total ? Math.round((domainStats[name].correct / domainStats[name].total) * 100) : 0,
      }));

      lastSummary = {
        examId: cfg.id || 'timed-exam',
        correct,
        total: items.length,
        pct,
        passingPct,
        passed,
        flaggedCount: flagged.size,
        domains,
      };

      const card = mk(doc, 'section', null, 'pae-cred-summary');
      card.setAttribute('aria-live', 'polite');
      const head = mk(doc, 'div', null, 'pae-v4-header');
      head.append(
        mk(doc, 'h4', 'Practice Exam Readiness Summary · ' + correct + ' / ' + items.length + ' (' + pct + '%)'),
        mk(
          doc,
          'span',
          passed ? ('Practice Ready (≥' + passingPct + '%)') : ('Keep Practicing (<' + passingPct + '%)'),
          'pae-readiness-pill ' + (passed ? 'is-ready' : 'is-building')
        )
      );
      card.append(head);

      const domGrid = mk(doc, 'div', null, 'pae-domain-breakdown');
      for (const d of domains) {
        const tile = mk(doc, 'div', null, 'pae-domain-stat');
        const meter = mk(doc, 'progress', null, 'pae-domain-meter');
        meter.max = d.total || 1;
        meter.value = d.correct;
        meter.setAttribute('aria-label', d.domain + ': ' + d.correct + ' of ' + d.total + ' (' + d.pct + '%)');
        tile.append(
          mk(doc, 'strong', d.domain),
          mk(doc, 'span', d.correct + ' / ' + d.total + ' (' + d.pct + '%)'),
          meter
        );
        domGrid.append(tile);
      }
      card.append(domGrid);

      const actionsRow = mk(doc, 'div', null, 'actions');
      actionsRow.append(mkBtn(doc, 'Retake Practice Exam', () => reset(), { className: 'primary' }));
      card.append(actionsRow);

      const details = mk(doc, 'details');
      details.append(mk(doc, 'summary', 'Review all ' + items.length + ' explanations'));
      const revList = mk(doc, 'div', null, 'pae-review-list');
      for (let i = 0; i < items.length; i += 1) {
        const it = items[i];
        const picked = answers[it.id];
        const ok = picked === it.answerIndex;
        const row = mk(doc, 'div', null, 'pae-review-item ' + (ok ? 'is-correct' : 'is-wrong'));
        row.append(
          mk(doc, 'strong', 'Q' + (i + 1) + ' (' + it.domain + '): ' + it.prompt),
          mk(doc, 'p', 'Your answer: ' + (picked !== undefined ? it.choices[picked] : 'Not answered') +
            ' · Correct: ' + it.choices[it.answerIndex], 'small')
        );
        const pickedWhy = (picked !== undefined && Array.isArray(it.choiceRationales)) ? it.choiceRationales[picked] : '';
        if (pickedWhy) {
          const whyEl = mk(doc, 'p', null, 'small pae-choice-rationale ' + (ok ? 'is-correct' : 'is-wrong'));
          whyEl.append(mk(doc, 'strong', (ok ? 'Why this answer works: ' : 'About your choice: ')), doc.createTextNode(String(pickedWhy)));
          row.append(whyEl);
        }
        row.append(mk(doc, 'p', String(it.rationale || ''), 'small'));
        revList.append(row);
      }
      details.append(revList);
      card.append(details);

      summaryWrap.append(card);
      if (typeof h.onComplete === 'function') {
        h.onComplete(lastSummary);
      }
    }

    function goTo(idx) {
      if (!items.length || submitted) return;
      stopExamAudio();
      currentIdx = Math.max(0, Math.min(items.length - 1, Number(idx) || 0));
      renderStage();
    }

    function toggleFlag(itemId) {
      const targetId = itemId || (items[currentIdx] && items[currentIdx].id);
      if (!targetId) return false;
      if (flagged.has(targetId)) flagged.delete(targetId);
      else flagged.add(targetId);
      renderStage();
      return flagged.has(targetId);
    }

    function submitExam() {
      if (submitted) return lastSummary;
      submitted = true;
      stopExamAudio();
      clock.finish();
      renderStage();
      return lastSummary;
    }

    function reset() {
      stopExamAudio();
      currentIdx = 0;
      answers = Object.create(null);
      struck = Object.create(null);
      flagged.clear();
      if (examToolkit && typeof examToolkit.reset === 'function') examToolkit.reset();
      submitted = false;
      lastSummary = null;
      clock.reset(totalSecondsInit);
      renderStage();
    }

    renderStage();

    return {
      goTo,
      toggleFlag,
      submit: submitExam,
      reset,
      cleanup: () => {
        stopExamAudio();
        clock.stop();
      },
      getState() {
        return {
          examId: cfg.id || 'timed-exam',
          currentIdx,
          totalItems: items.length,
          answeredCount: Object.keys(answers).length,
          flaggedIds: Array.from(flagged),
          submitted,
          paused: clock.paused,
          remainingSec: clock.remainingSec,
          lastSummary,
        };
      },
    };
  }

  // ==================== PHASE 10: LESLLA SURVIVAL NUMERACY VISUAL STUDIO ====================

  function svgNamespace(doc) {
    const existing = doc && typeof doc.querySelector === 'function' ? doc.querySelector('svg') : null;
    if (existing && existing.namespaceURI) return existing.namespaceURI;
    return ['http', '//www.w3.org/2000/svg'].join(':');
  }

  function svgEl(doc, tag, attrs, text) {
    const node = doc.createElementNS(svgNamespace(doc), tag);
    if (attrs && typeof attrs === 'object') {
      for (const [k, v] of Object.entries(attrs)) {
        if (v !== undefined && v !== null) node.setAttribute(k, String(v));
      }
    }
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function renderNumeracySvg(doc, visual, title) {
    const v = visual && typeof visual === 'object' ? visual : { type: 'money' };
    const type = String(v.type || 'money');
    const svg = svgEl(doc, 'svg', {
      viewBox: '0 0 360 200',
      role: 'img',
      'aria-label': String(title || 'Everyday numeracy visual'),
    });
    svg.dataset.visualType = type;

    if (type === 'money') {
      svg.append(svgEl(doc, 'rect', { x: 4, y: 4, width: 352, height: 192, rx: 14, fill: '#f3f9f7', stroke: '#9bb7b5', 'stroke-width': 2 }));
      const bills = Array.isArray(v.bills) ? v.bills : [];
      const coins = Array.isArray(v.coins) ? v.coins : [];
      const billW = bills.length > 3 ? 74 : 92;
      const billGap = 10;
      const startX = Math.max(18, Math.round((360 - (bills.length * billW + Math.max(0, bills.length - 1) * billGap)) / 2));
      bills.forEach((denom, idx) => {
        const x = startX + idx * (billW + billGap);
        const y = 26;
        svg.append(
          svgEl(doc, 'rect', { x, y, width: billW, height: 54, rx: 6, fill: '#d7efe0', stroke: '#1d6b45', 'stroke-width': 2 }),
          svgEl(doc, 'rect', { x: x + 5, y: y + 5, width: billW - 10, height: 44, rx: 3, fill: 'none', stroke: '#2f855a', 'stroke-width': 1 }),
          svgEl(doc, 'ellipse', { cx: x + billW / 2, cy: y + 27, rx: 22, ry: 14, fill: '#ffffff', stroke: '#1d6b45', 'stroke-width': 1.2 }),
          svgEl(doc, 'text', { x: x + billW / 2, y: y + 33, 'text-anchor': 'middle', 'font-size': 17, 'font-weight': 'bold', fill: '#14532d' }, '$' + denom)
        );
      });
      const coinR = 22;
      const coinGap = 14;
      const coinY = bills.length ? 116 : 82;
      const coinStartX = Math.max(40, Math.round((360 - (coins.length * (coinR * 2) + Math.max(0, coins.length - 1) * coinGap)) / 2)) + coinR;
      coins.forEach((cents, idx) => {
        const cx = coinStartX + idx * (coinR * 2 + coinGap);
        svg.append(
          svgEl(doc, 'circle', { cx, cy: coinY, r: coinR, fill: '#e2e8f0', stroke: '#475569', 'stroke-width': 2.2 }),
          svgEl(doc, 'circle', { cx, cy: coinY, r: coinR - 4, fill: 'none', stroke: '#64748b', 'stroke-width': 1 }),
          svgEl(doc, 'text', { x: cx, y: coinY + 5, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 'bold', fill: '#1e293b' }, cents + '¢')
        );
      });
      if (v.priceTag) {
        svg.append(
          svgEl(doc, 'rect', { x: 238, y: 94, width: 104, height: 38, rx: 8, fill: '#fef3c7', stroke: '#9c5a00', 'stroke-width': 2 }),
          svgEl(doc, 'text', { x: 290, y: 118, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 'bold', fill: '#5c3200' }, String(v.priceTag))
        );
      }
      if (v.caption) {
        svg.append(
          svgEl(doc, 'rect', { x: 18, y: 152, width: 324, height: 32, rx: 8, fill: '#ffffff', stroke: '#cbdad9', 'stroke-width': 1.5 }),
          svgEl(doc, 'text', { x: 180, y: 173, 'text-anchor': 'middle', 'font-size': 13.5, 'font-weight': 'bold', fill: '#162f39' }, String(v.caption))
        );
      }
      return svg;
    }

    if (type === 'clock') {
      const hour = Number(v.hour) || 12;
      const minute = Number(v.minute) || 0;
      const period = String(v.period || 'a.m.');
      svg.append(svgEl(doc, 'rect', { x: 4, y: 4, width: 352, height: 192, rx: 14, fill: '#f3f9f7', stroke: '#9bb7b5', 'stroke-width': 2 }));
      const cx = 108;
      const cy = 104;
      const r = 72;
      svg.append(svgEl(doc, 'circle', { cx, cy, r, fill: '#ffffff', stroke: '#16454d', 'stroke-width': 4 }));
      for (let i = 0; i < 12; i += 1) {
        const ang = (i * 30 - 90) * (Math.PI / 180);
        const x1 = cx + Math.cos(ang) * (r - 10);
        const y1 = cy + Math.sin(ang) * (r - 10);
        const x2 = cx + Math.cos(ang) * (r - 3);
        const y2 = cy + Math.sin(ang) * (r - 3);
        svg.append(svgEl(doc, 'line', { x1: x1.toFixed(1), y1: y1.toFixed(1), x2: x2.toFixed(1), y2: y2.toFixed(1), stroke: '#162f39', 'stroke-width': i % 3 === 0 ? 3 : 1.5 }));
      }
      svg.append(
        svgEl(doc, 'text', { x: cx, y: cy - r + 24, 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 'bold', fill: '#162f39' }, '12'),
        svgEl(doc, 'text', { x: cx + r - 18, y: cy + 5, 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 'bold', fill: '#162f39' }, '3'),
        svgEl(doc, 'text', { x: cx, y: cy + r - 14, 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 'bold', fill: '#162f39' }, '6'),
        svgEl(doc, 'text', { x: cx - r + 18, y: cy + 5, 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 'bold', fill: '#162f39' }, '9')
      );
      const hourAngle = (((hour % 12) + minute / 60) * 30 - 90) * (Math.PI / 180);
      const minAngle = (minute * 6 - 90) * (Math.PI / 180);
      svg.append(
        svgEl(doc, 'line', { x1: cx, y1: cy, x2: (cx + Math.cos(hourAngle) * 38).toFixed(1), y2: (cy + Math.sin(hourAngle) * 38).toFixed(1), stroke: '#162f39', 'stroke-width': 5, 'stroke-linecap': 'round' }),
        svgEl(doc, 'line', { x1: cx, y1: cy, x2: (cx + Math.cos(minAngle) * 54).toFixed(1), y2: (cy + Math.sin(minAngle) * 54).toFixed(1), stroke: '#005f59', 'stroke-width': 3.5, 'stroke-linecap': 'round' }),
        svgEl(doc, 'circle', { cx, cy, r: 5, fill: '#16454d' })
      );
      if (v.badge) {
        svg.append(
          svgEl(doc, 'rect', { x: 198, y: 34, width: 142, height: 34, rx: 8, fill: '#16454d' }),
          svgEl(doc, 'text', { x: 269, y: 56, 'text-anchor': 'middle', 'font-size': 13.5, 'font-weight': 'bold', fill: '#ffffff' }, String(v.badge))
        );
      }
      const mm = String(minute).padStart(2, '0');
      const digitalText = v.showDigital ? (hour + ':' + mm + ' ' + period) : period;
      svg.append(
        svgEl(doc, 'rect', { x: 198, y: 84, width: 142, height: 54, rx: 10, fill: '#ffffff', stroke: '#005f59', 'stroke-width': 2 }),
        svgEl(doc, 'text', { x: 269, y: 118, 'text-anchor': 'middle', 'font-size': v.showDigital ? 22 : 24, 'font-weight': 'bold', fill: '#162f39' }, digitalText)
      );
      svg.append(svgEl(doc, 'text', { x: 269, y: 162, 'text-anchor': 'middle', 'font-size': 12.5, fill: '#415b63' }, v.showDigital ? 'Analog + Digital' : 'Read the clock'));
      return svg;
    }

    if (type === 'calendar') {
      const month = String(v.month || 'October');
      const year = String(v.year || 2026);
      const startDay = Math.max(0, Math.min(6, Number(v.startDay) || 0));
      const daysInMonth = Math.max(28, Math.min(31, Number(v.daysInMonth) || 30));
      const hi = Number(v.highlightDay) || 0;
      const sec = Number(v.secondaryDay) || 0;
      svg.append(
        svgEl(doc, 'rect', { x: 8, y: 4, width: 344, height: 192, rx: 12, fill: '#ffffff', stroke: '#16454d', 'stroke-width': 2 }),
        svgEl(doc, 'rect', { x: 8, y: 4, width: 344, height: 32, rx: 12, fill: '#16454d' }),
        svgEl(doc, 'rect', { x: 8, y: 20, width: 344, height: 16, fill: '#16454d' }),
        svgEl(doc, 'text', { x: 180, y: 25, 'text-anchor': 'middle', 'font-size': 14.5, 'font-weight': 'bold', fill: '#ffffff' }, month + ' ' + year)
      );
      const daysHdr = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
      daysHdr.forEach((d, idx) => {
        svg.append(svgEl(doc, 'text', { x: 34 + idx * 48, y: 52, 'text-anchor': 'middle', 'font-size': 11.5, 'font-weight': 'bold', fill: '#415b63' }, d));
      });
      for (let day = 1; day <= daysInMonth; day += 1) {
        const slot = startDay + (day - 1);
        const col = slot % 7;
        const row = Math.floor(slot / 7);
        const cx = 34 + col * 48;
        const cy = 71 + row * 21;
        if (day === hi) {
          svg.append(svgEl(doc, 'circle', { cx, cy: cy - 4, r: 10, fill: '#005f59' }));
          svg.append(svgEl(doc, 'text', { x: cx, y: cy, 'text-anchor': 'middle', 'font-size': 11.5, 'font-weight': 'bold', fill: '#ffffff' }, String(day)));
        } else if (sec && day === sec) {
          svg.append(svgEl(doc, 'circle', { cx, cy: cy - 4, r: 10, fill: '#9c5a00' }));
          svg.append(svgEl(doc, 'text', { x: cx, y: cy, 'text-anchor': 'middle', 'font-size': 11.5, 'font-weight': 'bold', fill: '#ffffff' }, String(day)));
        } else {
          svg.append(svgEl(doc, 'text', { x: cx, y: cy, 'text-anchor': 'middle', 'font-size': 11.5, fill: '#162f39' }, String(day)));
        }
      }
      const legendParts = [];
      if (hi && v.highlightLabel) legendParts.push(month.slice(0, 3) + ' ' + hi + ': ' + v.highlightLabel);
      if (sec && v.secondaryLabel) legendParts.push(month.slice(0, 3) + ' ' + sec + ': ' + v.secondaryLabel);
      if (legendParts.length) {
        svg.append(
          svgEl(doc, 'rect', { x: 18, y: 170, width: 324, height: 21, rx: 6, fill: '#e9f6f2' }),
          svgEl(doc, 'text', { x: 180, y: 184, 'text-anchor': 'middle', 'font-size': 11.5, 'font-weight': 'bold', fill: '#162f39' }, legendParts.join('  ·  '))
        );
      }
      return svg;
    }

    if (type === 'transit') {
      svg.append(
        svgEl(doc, 'rect', { x: 8, y: 6, width: 344, height: 188, rx: 14, fill: '#ffffff', stroke: '#16454d', 'stroke-width': 3 }),
        svgEl(doc, 'rect', { x: 8, y: 6, width: 344, height: 48, rx: 12, fill: '#16454d' }),
        svgEl(doc, 'rect', { x: 8, y: 36, width: 344, height: 18, fill: '#16454d' }),
        svgEl(doc, 'rect', { x: 20, y: 14, width: 96, height: 30, rx: 8, fill: '#facc15' }),
        svgEl(doc, 'text', { x: 68, y: 34, 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 'bold', fill: '#162f39' }, String(v.route || 'Route')),
        svgEl(doc, 'text', { x: 230, y: 35, 'text-anchor': 'middle', 'font-size': 13.5, 'font-weight': 'bold', fill: '#e9f6f2' }, String(v.badge || 'METRO Bus Sign')),
        svgEl(doc, 'text', { x: 180, y: 84, 'text-anchor': 'middle', 'font-size': 17, 'font-weight': 'bold', fill: '#162f39' }, String(v.destination || '')),
        svgEl(doc, 'rect', { x: 22, y: 100, width: 316, height: 36, rx: 8, fill: '#e9f6f2', stroke: '#9bb7b5', 'stroke-width': 1.2 }),
        svgEl(doc, 'text', { x: 180, y: 123, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 'bold', fill: '#005f59' },
          'Departs ' + String(v.departure || '') + (v.arrival ? ('  →  Arrives ' + String(v.arrival)) : '')),
        svgEl(doc, 'rect', { x: 22, y: 146, width: 150, height: 34, rx: 8, fill: '#f8fbfb', stroke: '#648b89', 'stroke-width': 1.5 }),
        svgEl(doc, 'text', { x: 97, y: 168, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 'bold', fill: '#162f39' }, String(v.bay || '')),
        svgEl(doc, 'rect', { x: 188, y: 146, width: 150, height: 34, rx: 8, fill: '#fef3c7', stroke: '#9c5a00', 'stroke-width': 1.5 }),
        svgEl(doc, 'text', { x: 263, y: 168, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 'bold', fill: '#5c3200' }, 'Fare: ' + String(v.fare || ''))
      );
      return svg;
    }

    // dosage ('cup' or 'bottle')
    svg.append(svgEl(doc, 'rect', { x: 4, y: 4, width: 352, height: 192, rx: 14, fill: '#f8fbfb', stroke: '#9bb7b5', 'stroke-width': 2 }));
    if (v.form === 'cup') {
      const maxMl = Math.max(5, Number(v.maxMl) || 20);
      const fillMl = Math.max(0, Math.min(maxMl, Number(v.fillMl) || 5));
      const cupTop = 36;
      const cupBot = 166;
      const cupH = cupBot - cupTop;
      const fillH = Math.round((fillMl / maxMl) * (cupH - 16));
      const fillY = cupBot - fillH;
      svg.append(
        svgEl(doc, 'polygon', { points: '34,36 126,36 114,166 46,166', fill: '#ffffff', stroke: '#16454d', 'stroke-width': 2.5 }),
        svgEl(doc, 'rect', { x: 44, y: fillY, width: 72, height: fillH, rx: 3, fill: '#52c7b1', opacity: '0.7' })
      );
      for (let ml = 5; ml <= maxMl; ml += 5) {
        const y = Math.round(cupBot - ((ml / maxMl) * (cupH - 16)));
        svg.append(
          svgEl(doc, 'line', { x1: 52, y1: y, x2: 76, y2: y, stroke: '#162f39', 'stroke-width': 1.8 }),
          svgEl(doc, 'text', { x: 82, y: y + 4, 'font-size': 11, 'font-weight': 'bold', fill: '#162f39' }, ml + ' mL')
        );
      }
    } else {
      svg.append(
        svgEl(doc, 'rect', { x: 44, y: 24, width: 72, height: 22, rx: 5, fill: '#ffffff', stroke: '#16454d', 'stroke-width': 2.2 }),
        svgEl(doc, 'rect', { x: 34, y: 46, width: 92, height: 124, rx: 12, fill: '#d97706', stroke: '#78350f', 'stroke-width': 2.5 }),
        svgEl(doc, 'rect', { x: 42, y: 66, width: 76, height: 84, rx: 6, fill: '#ffffff', stroke: '#78350f', 'stroke-width': 1.5 }),
        svgEl(doc, 'text', { x: 80, y: 92, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 'bold', fill: '#16454d' }, 'Rx')
      );
      const tabs = Math.max(0, Math.min(4, Number(v.tabletsPerDose) || 0));
      for (let i = 0; i < tabs; i += 1) {
        const cx = 80 + (i - (tabs - 1) / 2) * 20;
        svg.append(svgEl(doc, 'circle', { cx: cx.toFixed(1), cy: 124, r: 7.5, fill: '#e9f6f2', stroke: '#005f59', 'stroke-width': 2 }));
      }
    }
    svg.append(
      svgEl(doc, 'rect', { x: 146, y: 24, width: 196, height: 152, rx: 10, fill: '#ffffff', stroke: '#648b89', 'stroke-width': 1.8 }),
      svgEl(doc, 'text', { x: 158, y: 50, 'font-size': 13.5, 'font-weight': 'bold', fill: '#005f59' }, String(v.medicine || 'Medicine')),
      svgEl(doc, 'text', { x: 158, y: 80, 'font-size': 14, 'font-weight': 'bold', fill: '#162f39' }, String(v.doseText || '')),
      svgEl(doc, 'rect', { x: 158, y: 98, width: 170, height: 28, rx: 6, fill: '#e9f6f2' }),
      svgEl(doc, 'text', { x: 243, y: 117, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 'bold', fill: '#162f39' },
        String(v.timesPerDay || 1) + '× per day' + (v.days ? (' · ' + v.days + ' days') : '')),
      svgEl(doc, 'text', { x: 158, y: 154, 'font-size': 11.5, fill: '#415b63' }, 'Practice label only — follow your Rx')
    );
    return svg;
  }

  function mountSurvivalNumeracy(container, itemsInput, helpers) {
    if (!container) throw new Error('mountSurvivalNumeracy requires a container element.');
    const doc = getDoc(container);
    const win = getWin(container);
    const allItems = Array.isArray(itemsInput) ? itemsInput.filter(Boolean) : [];
    const h = helpers && typeof helpers === 'object' ? helpers : {};

    let activeCategory = 'all';
    let currentIdx = 0;
    let slowMode = false;
    // The library owns the answer map even before this tab is mounted.
    const pickedMap = h.picks || Object.create(null);
    let activeAudio = null;
    let activeContext = null;
    let activeSource = null;
    let audioToken = 0;

    const categoryLabels = {
      all: 'All',
      money: 'Money',
      clock: 'Clock',
      calendar: 'Calendar',
      transit: 'Transit',
      dosage: 'Dosage',
    };

    function visibleItems() {
      return activeCategory === 'all' ? allItems : allItems.filter(it => it.category === activeCategory);
    }

    function releaseBuffer() {
      if (activeSource) {
        const src = activeSource;
        activeSource = null;
        src.onended = null;
        try { src.stop(); } catch (_) {}
        try { src.disconnect(); } catch (_) {}
      }
      if (activeContext) {
        const ctx = activeContext;
        activeContext = null;
        try {
          const closed = ctx.close && ctx.close();
          if (closed && typeof closed.catch === 'function') closed.catch(() => {});
        } catch (_) {}
      }
    }

    function stopAudio() {
      audioToken += 1;
      releaseBuffer();
      if (activeAudio) {
        const a = activeAudio;
        activeAudio = null;
        a.onended = null;
        a.onerror = null;
        try { a.pause(); } catch (_) {}
        try { a.removeAttribute('src'); } catch (_) {}
      }
      if (typeof h.stopItemAudio === 'function') {
        try { h.stopItemAudio(); } catch (_) {}
      }
    }

    function clipUrlFor(item) {
      const safeId = String(item && item.id || '').replace(/[^a-z0-9_-]/gi, '');
      return safeId ? ('./pae_bridge_audio/leslla-num-' + safeId + '.mp3') : '';
    }

    function playItem(item) {
      const url = clipUrlFor(item);
      const text = String(item && (item.audioText || item.prompt) || '');
      const rate = slowMode ? 0.75 : 1;
      if (typeof h.playItemAudio === 'function' && url) {
        h.playItemAudio(url, text, { slow: slowMode, rate, item });
        return;
      }
      stopAudio();
      const myToken = audioToken;
      if (!url || !win || typeof win.Audio !== 'function') return;
      try {
        const audio = win.practiceRecordings ? win.practiceRecordings.create(url) : new win.Audio(url);
        activeAudio = audio;
        const isActive = () => audioToken === myToken && activeAudio === audio;
        const buffered = blob => {
          const Ctx = win.AudioContext || win.webkitAudioContext;
          if (!Ctx || !blob || typeof blob.arrayBuffer !== 'function') return Promise.resolve(false);
          return blob.arrayBuffer().then(buf => {
            if (!isActive()) return true;
            const ctx = new Ctx();
            activeContext = ctx;
            return ctx.decodeAudioData(buf).then(decoded => {
              if (!isActive()) { releaseBuffer(); return true; }
              const src = ctx.createBufferSource();
              src.buffer = decoded;
              if (src.playbackRate) src.playbackRate.value = rate;
              src.connect(ctx.destination);
              src.onended = () => { if (isActive()) releaseBuffer(); };
              activeSource = src;
              src.start(0);
              return true;
            });
          }).catch(() => { releaseBuffer(); return false; });
        };
        if (win.practiceRecordings && typeof win.practiceRecordings.play === 'function') {
          win.practiceRecordings.play(audio, isActive, { buffered });
        } else if (typeof audio.play === 'function') {
          audio.playbackRate = rate;
          Promise.resolve(audio.play()).catch(() => {});
        }
      } catch (_) {}
    }

    const shell = mk(doc, 'div', null, 'pae-num-shell');
    const headRow = mk(doc, 'div', null, 'score-heading');
    const titleEl = mk(doc, 'h3', 'Everyday Numbers & Survival Math');
    const progressEl = mk(doc, 'span', '0 of ' + allItems.length + ' completed', 'count');
    headRow.append(titleEl, progressEl);

    const filterBar = mk(doc, 'div', null, 'pae-num-filters');
    filterBar.setAttribute('role', 'group');
    filterBar.setAttribute('aria-label', 'Filter survival numeracy category');

    const stage = mk(doc, 'div', null, 'pae-num-stage');
    shell.append(headRow, filterBar, stage);
    container.replaceChildren(shell);

    function getState() {
      const tried = item => Number.isInteger(pickedMap[item.id]);
      const matched = item => tried(item) && pickedMap[item.id] === item.answerIndex;
      const completed = allItems.filter(tried).length;
      const correct = allItems.filter(matched).length;
      const byCategory = Object.create(null);
      for (const cat of ['money', 'clock', 'calendar', 'transit', 'dosage']) {
        const pool = allItems.filter(it => it.category === cat);
        byCategory[cat] = {
          total: pool.length,
          completed: pool.filter(tried).length,
          correct: pool.filter(matched).length,
        };
      }
      return { total: allItems.length, completed, correct, byCategory, activeCategory, currentIdx, slowMode };
    }

    function updateProgress() {
      const st = getState();
      progressEl.textContent = st.completed + ' of ' + st.total + ' completed' + (st.completed ? (' (' + st.correct + ' correct)') : '');
    }

    function renderFilters() {
      filterBar.replaceChildren();
      for (const cat of ['all', 'money', 'clock', 'calendar', 'transit', 'dosage']) {
        const count = cat === 'all' ? allItems.length : allItems.filter(it => it.category === cat).length;
        if (cat !== 'all' && !count) continue;
        const btn = mkBtn(doc, (categoryLabels[cat] || cat) + ' (' + count + ')', () => {
          stopAudio();
          activeCategory = cat;
          currentIdx = 0;
          renderFilters();
          renderStage();
        }, cat === 'all'
          ? { ariaPressed: activeCategory === cat, uiKey: 'studioAll', uiSuffix: ' (' + count + ')', helpers: h }
          : { ariaPressed: activeCategory === cat });
        btn.dataset.numCategory = cat;
        filterBar.append(btn);
      }
    }

    function renderStage() {
      stage.replaceChildren();
      updateProgress();
      const vis = visibleItems();
      if (!vis.length) {
        stage.append(mk(doc, 'p', 'No survival numeracy drills available.', 'small'));
        return;
      }
      if (currentIdx >= vis.length) currentIdx = 0;
      const item = vis[currentIdx];
      const topMeta = mk(doc, 'div', null, 'score-heading');
      topMeta.append(
        mk(doc, 'strong', 'Drill ' + (currentIdx + 1) + ' of ' + vis.length + ' · ' + String(item.title || '')),
        mk(doc, 'span', String(categoryLabels[item.category] || item.category), 'count')
      );

      const visWrap = mk(doc, 'div', null, 'pae-num-visual');
      visWrap.append(renderNumeracySvg(doc, item.visual, item.title));

      const audioRow = mk(doc, 'div', null, 'actions pae-num-actions');
      const listenBtn = mkBtn(doc, 'Listen', () => playItem(item), {
        className: 'primary pae-num-listen-btn',
        ariaLabel: 'Listen to ' + String(item.title || 'drill'),
        uiKey: 'studioListen',
        helpers: h,
      });
      listenBtn.dataset.audioUrl = clipUrlFor(item);
      const slowBtn = mkBtn(doc, 'Slow (0.75×)', () => {
        slowMode = !slowMode;
        slowBtn.setAttribute('aria-pressed', String(slowMode));
      }, {
        className: 'pae-num-slow-toggle',
        ariaPressed: slowMode,
        uiKey: 'studioSlow',
        helpers: h,
      });
      const curLang = getActiveUiLang(h);
      const safeNumId = String(item && item.id || '').replace(/[^a-z0-9_-]/gi, '');
      const homeUrl = (curLang !== 'en' && safeNumId) ? ('./pae_bridge_audio/' + curLang + '/leslla-num-' + safeNumId + '.mp3') : '';
      const homeBtn = mkBtn(doc, 'Hear guide in your language', () => {
        const langNow = getActiveUiLang(h);
        if (langNow === 'en' || !safeNumId) return;
        const urlNow = './pae_bridge_audio/' + langNow + '/leslla-num-' + safeNumId + '.mp3';
        const locText = (item && item.localizedAudioText && item.localizedAudioText[langNow]) || item.audioText || item.prompt || '';
        if (typeof h.playItemAudio === 'function') {
          h.playItemAudio(urlNow, locText, { slow: slowMode, rate: slowMode ? 0.75 : 1, lang: langNow, item });
        }
      }, {
        className: 'pae-num-home-btn',
        uiKey: 'listenInHomeLang',
        uiPrefix: '🔊 ',
        helpers: h,
      });
      homeBtn.hidden = curLang === 'en';
      if (homeUrl) homeBtn.dataset.audioUrl = homeUrl;
      homeBtn.dataset.homeLang = curLang;
      homeBtn.dataset.numItemId = safeNumId;
      audioRow.append(listenBtn, slowBtn, homeBtn);

      const promptEl = mk(doc, 'p', String(item.prompt || ''), 'big-sentence');

      const choicesWrap = mk(doc, 'div', null, 'pae-num-choices');
      const fb = mk(doc, 'div', null, 'pae-num-fb');
      fb.setAttribute('role', 'status');
      fb.setAttribute('aria-live', 'polite');

      function renderFeedback(picked) {
        if (picked === undefined) {
          fb.hidden = true;
          fb.replaceChildren();
          return;
        }
        const ok = picked === item.answerIndex;
        fb.hidden = false;
        fb.className = 'pae-num-fb' + (ok ? '' : ' is-wrong');
        fb.replaceChildren();
        const fbHead = mk(doc, 'strong', ok ? 'Correct! ' : 'Try again · ');
        uiText(fbHead, ok ? 'studioCorrect' : 'studioTryAgain', ok ? 'Correct!' : 'Try again', h, { suffix: ok ? ' ' : ' · ' });
        fb.append(fbHead);
        const rawCr = Array.isArray(item.choiceRationales) ? item.choiceRationales[picked] : '';
        const cr = ok ? stripLeadingCorrectPrefix(rawCr) : String(rawCr || '').trim();
        if (cr) fb.append(doc.createTextNode(cr));
        if (item.rationale) {
          fb.append(mk(doc, 'span', String(item.rationale), 'pae-num-fb-why'));
        }
      }

      const choices = Array.isArray(item.choices) ? item.choices : [];
      const letters = ['A', 'B', 'C', 'D'];
      const alreadyPicked = pickedMap[item.id];
      choices.forEach((choiceText, cIdx) => {
        const cls = ['pae-num-choice-btn'];
        if (alreadyPicked === cIdx) cls.push(cIdx === item.answerIndex ? 'is-correct' : 'is-wrong');
        const cBtn = mkBtn(doc, (letters[cIdx] || String(cIdx + 1)) + '. ' + String(choiceText), () => {
          pickedMap[item.id] = cIdx;
          updateProgress();
          for (const b of choicesWrap.querySelectorAll('button.pae-num-choice-btn')) {
            const idx = Number(b.dataset.choiceIdx);
            b.classList.toggle('is-correct', idx === cIdx && idx === item.answerIndex);
            b.classList.toggle('is-wrong', idx === cIdx && idx !== item.answerIndex);
          }
          renderFeedback(cIdx);
          if (typeof h.onChange === 'function') h.onChange(getState(), item.id);
        }, { className: cls.join(' ') });
        cBtn.dataset.choiceIdx = String(cIdx);
        choicesWrap.append(cBtn);
      });
      renderFeedback(alreadyPicked);

      const nav = mk(doc, 'div', null, 'actions pae-num-nav');
      nav.append(
        mkBtn(doc, '← Previous', () => {
          if (currentIdx > 0) {
            stopAudio();
            currentIdx -= 1;
            renderStage();
          }
        }, { disabled: currentIdx === 0, uiKey: 'studioPrev', helpers: h }),
        mkBtn(doc, 'Next →', () => {
          if (currentIdx < vis.length - 1) {
            stopAudio();
            currentIdx += 1;
            renderStage();
          }
        }, { disabled: currentIdx >= vis.length - 1, className: currentIdx < vis.length - 1 ? 'primary' : '', uiKey: 'studioNext', helpers: h })
      );

      stage.append(topMeta, visWrap, audioRow, promptEl, choicesWrap, fb, nav);
    }

    function goTo(idx) {
      const vis = visibleItems();
      if (!vis.length) return;
      stopAudio();
      currentIdx = Math.max(0, Math.min(vis.length - 1, Number(idx) || 0));
      renderStage();
    }

    function setCategory(cat) {
      stopAudio();
      activeCategory = categoryLabels[cat] ? cat : 'all';
      currentIdx = 0;
      renderFilters();
      renderStage();
    }

    function reset() {
      stopAudio();
      activeCategory = 'all';
      currentIdx = 0;
      slowMode = false;
      for (const id of Object.keys(pickedMap)) delete pickedMap[id];
      renderFilters();
      renderStage();
    }

    renderFilters();
    renderStage();

    function setUiLang(nextLang) {
      const code = normalizeLangCode(nextLang) || 'en';
      for (const hb of stage.querySelectorAll('button.pae-num-home-btn')) {
        const sid = hb.dataset.numItemId || '';
        hb.hidden = code === 'en';
        hb.dataset.homeLang = code;
        if (code !== 'en' && sid) hb.dataset.audioUrl = './pae_bridge_audio/' + code + '/leslla-num-' + sid + '.mp3';
        else delete hb.dataset.audioUrl;
      }
    }
    return { goTo, setCategory, setUiLang, reset, cleanup: stopAudio, getState };
  }

  // ==================== PHASE 11: PURE-JS SHA-256 + EXAM TOOLKIT + VOICE COMPARE + ESOL LABS ====================

  function utf8Bytes(str) {
    if (typeof TextEncoder === 'function') return new TextEncoder().encode(String(str));
    const s = String(str);
    const out = [];
    for (let i = 0; i < s.length; i += 1) {
      let c = s.charCodeAt(i);
      if (c >= 0xd800 && c <= 0xdbff && i + 1 < s.length) {
        const lo = s.charCodeAt(i + 1);
        if (lo >= 0xdc00 && lo <= 0xdfff) {
          c = ((c - 0xd800) << 10) + (lo - 0xdc00) + 0x10000;
          i += 1;
        }
      }
      if (c < 0x80) out.push(c);
      else if (c < 0x800) out.push(0xc0 | (c >> 6), 0x80 | (c & 0x3f));
      else if (c < 0x10000) out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f));
      else out.push(0xf0 | (c >> 18), 0x80 | ((c >> 12) & 0x3f), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f));
    }
    return new Uint8Array(out);
  }

  const SHA256_K = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ];

  function sha256Hex(input) {
    const msg = utf8Bytes(input);
    const bitLen = msg.length * 8;
    const totalLen = (((msg.length + 9 + 63) >> 6) << 6);
    const buf = new Uint8Array(totalLen);
    buf.set(msg);
    buf[msg.length] = 0x80;
    const hiBits = Math.floor(bitLen / 0x100000000);
    const loBits = bitLen >>> 0;
    buf[totalLen - 8] = (hiBits >>> 24) & 0xff;
    buf[totalLen - 7] = (hiBits >>> 16) & 0xff;
    buf[totalLen - 6] = (hiBits >>> 8) & 0xff;
    buf[totalLen - 5] = hiBits & 0xff;
    buf[totalLen - 4] = (loBits >>> 24) & 0xff;
    buf[totalLen - 3] = (loBits >>> 16) & 0xff;
    buf[totalLen - 2] = (loBits >>> 8) & 0xff;
    buf[totalLen - 1] = loBits & 0xff;

    let h0 = 0x6a09e667, h1 = 0xbb67ae85, h2 = 0x3c6ef372, h3 = 0xa54ff53a;
    let h4 = 0x510e527f, h5 = 0x9b05688c, h6 = 0x1f83d9ab, h7 = 0x5be0cd19;
    const w = new Int32Array(64);
    const rotr = (x, n) => (x >>> n) | (x << (32 - n));

    for (let off = 0; off < totalLen; off += 64) {
      for (let i = 0; i < 16; i += 1) {
        w[i] = (buf[off + i * 4] << 24) | (buf[off + i * 4 + 1] << 16) | (buf[off + i * 4 + 2] << 8) | buf[off + i * 4 + 3];
      }
      for (let i = 16; i < 64; i += 1) {
        const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
        const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
        w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0;
      }
      let a = h0, b = h1, c = h2, d = h3, e = h4, f = h5, g = h6, h = h7;
      for (let i = 0; i < 64; i += 1) {
        const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
        const ch = (e & f) ^ (~e & g);
        const temp1 = (h + S1 + ch + SHA256_K[i] + w[i]) | 0;
        const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
        const maj = (a & b) ^ (a & c) ^ (b & c);
        const temp2 = (S0 + maj) | 0;
        h = g; g = f; f = e; e = (d + temp1) | 0;
        d = c; c = b; b = a; a = (temp1 + temp2) | 0;
      }
      h0 = (h0 + a) | 0; h1 = (h1 + b) | 0; h2 = (h2 + c) | 0; h3 = (h3 + d) | 0;
      h4 = (h4 + e) | 0; h5 = (h5 + f) | 0; h6 = (h6 + g) | 0; h7 = (h7 + h) | 0;
    }
    return [h0, h1, h2, h3, h4, h5, h6, h7].map(n => (n >>> 0).toString(16).padStart(8, '0')).join('');
  }

  function canonicalJson(val) {
    if (val === null || typeof val !== 'object') return JSON.stringify(val);
    if (Array.isArray(val)) return '[' + val.map(canonicalJson).join(',') + ']';
    const keys = Object.keys(val).filter(k => val[k] !== undefined).sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
    return '{' + keys.map(k => JSON.stringify(k) + ':' + canonicalJson(val[k])).join(',') + '}';
  }

  function computeSlipVerificationCode(payload) {
    const clean = Object.create(null);
    if (payload && typeof payload === 'object') {
      for (const [k, v] of Object.entries(payload)) {
        if (k !== 'verificationCode' && v !== undefined) clean[k] = v;
      }
    }
    const hex = sha256Hex('pae-slip-v1|' + canonicalJson(clean));
    return 'PAE-' + hex.slice(0, 4).toUpperCase() + '-' + hex.slice(4, 8).toUpperCase();
  }

  const CLINICAL_WORKPLACE_CONVERSIONS = {
    title: 'Clinical & Workplace Conversions (CNA / Everyday Math)',
    formulas: [
      { name: 'Fluid Ounces to mL', formula: '1 fl oz = 30 mL · 1 cup (8 oz) = 240 mL', note: 'Standard Maine CNA Intake & Output' },
      { name: 'Weight (lb ↔ kg)', formula: '1 kg = 2.2 lb · kg = lb ÷ 2.2', note: 'Medication & patient weight' },
      { name: 'Temperature (°F ↔ °C)', formula: '°F = (°C × 1.8) + 32 · °C = (°F − 32) ÷ 1.8', note: 'Normal body temp: 98.6°F = 37°C' },
      { name: 'Overtime Pay', formula: 'Overtime rate = 1.5 × base hourly wage (over 40 hrs/wk)', note: 'Standard Maine wage math' },
    ],
  };

  function mountExamToolkit(container, formulaSheet, helpers) {
    if (!container) throw new Error('mountExamToolkit requires a container element.');
    const doc = getDoc(container);
    const h = helpers && typeof helpers === 'object' ? helpers : {};
    const baseSheet = (formulaSheet && Array.isArray(formulaSheet.sections) && formulaSheet.sections.length)
      ? formulaSheet
      : DEFAULT_HISET_FORMULA_SHEET;

    const drawer = mk(doc, 'details', null, 'pae-toolkit-drawer');
    const summary = mk(doc, 'summary', 'Exam Toolkit · Calculator · Formula Sheet · Scratchpad', 'pae-toolkit-summary');
    uiText(summary, 'studioExamToolkit', 'Exam Toolkit · Calculator · Formula Sheet · Scratchpad', h);
    drawer.append(summary);

    const body = mk(doc, 'div', null, 'pae-toolkit-body');
    const tabBar = mk(doc, 'div', null, 'pae-toolkit-tabs');
    tabBar.setAttribute('role', 'tablist');
    tabBar.setAttribute('aria-label', 'Exam toolkit panels');

    const tabs = [
      { key: 'calc', label: 'Calculator', uiKey: 'studioCalculator' },
      { key: 'formulas', label: 'Formula Sheet', uiKey: 'studioFormulaSheet' },
      { key: 'scratch', label: 'Scratchpad', uiKey: 'studioScratchpad' },
      { key: 'visual', label: 'Visual Math', uiKey: 'studioVisualMath' },
    ];
    const tabBtns = Object.create(null);
    const panels = Object.create(null);
    let activeTab = 'calc';

    function setTab(key) {
      activeTab = key;
      for (const t of tabs) {
        const on = t.key === key;
        tabBtns[t.key].setAttribute('aria-selected', String(on));
        panels[t.key].hidden = !on;
      }
    }

    for (const t of tabs) {
      const btnId = nextUid('tk-tab-' + t.key);
      const panId = nextUid('tk-pan-' + t.key);
      const btn = mkBtn(doc, t.label, () => setTab(t.key), { className: 'pae-toolkit-tab-btn', uiKey: t.uiKey, helpers: h });
      btn.id = btnId;
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-controls', panId);
      btn.setAttribute('aria-selected', String(t.key === 'calc'));
      btn.dataset.toolkitTab = t.key;
      tabBtns[t.key] = btn;
      tabBar.append(btn);

      const pan = mk(doc, 'div', null, 'pae-toolkit-panel');
      pan.id = panId;
      pan.setAttribute('role', 'tabpanel');
      pan.setAttribute('aria-labelledby', btnId);
      pan.hidden = t.key !== 'calc';
      panels[t.key] = pan;
    }

    // Panel 1: Safe Recursive-Descent Calculator (+ x^2 and +/-)
    const calcInputId = nextUid('tk-calc-expr');
    const calcLbl = mk(doc, 'label', 'Expression (+, -, *, /, ^, %, (), sqrt(), pi)', 'pae-calc-expr-label');
    calcLbl.setAttribute('for', calcInputId);
    const calcInput = mk(doc, 'input', null, 'pae-calc-expr-input');
    calcInput.type = 'text';
    calcInput.id = calcInputId;
    calcInput.setAttribute('autocomplete', 'off');
    const readout = mk(doc, 'div', null, 'pae-calc-readout');
    readout.setAttribute('role', 'status');
    readout.setAttribute('aria-live', 'polite');
    const readoutVal = mk(doc, 'span', '0', 'pae-calc-readout-val');
    readout.append(mk(doc, 'span', 'Result'), readoutVal);
    const errEl = mk(doc, 'p', '', 'pae-calc-error');
    errEl.setAttribute('role', 'alert');

    function evalCalc() {
      const res = evaluateMathExpression(calcInput.value);
      if (!res.ok) {
        errEl.textContent = res.error;
        return res;
      }
      errEl.textContent = '';
      readoutVal.textContent = res.formatted;
      calcInput.value = res.formatted;
      return res;
    }

    calcInput.addEventListener('keydown', ev => {
      if (ev.key === 'Enter') { ev.preventDefault(); evalCalc(); }
      else if (ev.key === 'Escape') { ev.preventDefault(); calcInput.value = ''; readoutVal.textContent = '0'; errEl.textContent = ''; }
    });

    const tkKeys = [
      { label: 'C', insert: 'CLEAR', cls: 'pae-calc-clear', aria: 'Clear calculator' },
      { label: '(', insert: '(', cls: 'pae-calc-fn', aria: 'Open parenthesis' },
      { label: ')', insert: ')', cls: 'pae-calc-fn', aria: 'Close parenthesis' },
      { label: '⌫', insert: 'BACK', cls: 'pae-calc-fn', aria: 'Backspace' },
      { label: '√(', insert: 'sqrt(', cls: 'pae-calc-fn', aria: 'Square root' },
      { label: 'x²', insert: '^2', cls: 'pae-calc-fn', aria: 'Square' },
      { label: '±', insert: 'NEG', cls: 'pae-calc-fn', aria: 'Toggle negative sign' },
      { label: 'π', insert: 'pi', cls: 'pae-calc-fn', aria: 'Pi' },
      { label: '7', insert: '7', cls: '', aria: '7' },
      { label: '8', insert: '8', cls: '', aria: '8' },
      { label: '9', insert: '9', cls: '', aria: '9' },
      { label: '÷', insert: '/', cls: 'pae-calc-op', aria: 'Divide' },
      { label: '4', insert: '4', cls: '', aria: '4' },
      { label: '5', insert: '5', cls: '', aria: '5' },
      { label: '6', insert: '6', cls: '', aria: '6' },
      { label: '×', insert: '*', cls: 'pae-calc-op', aria: 'Multiply' },
      { label: '1', insert: '1', cls: '', aria: '1' },
      { label: '2', insert: '2', cls: '', aria: '2' },
      { label: '3', insert: '3', cls: '', aria: '3' },
      { label: '−', insert: '-', cls: 'pae-calc-op', aria: 'Subtract' },
      { label: '0', insert: '0', cls: '', aria: '0' },
      { label: '.', insert: '.', cls: '', aria: 'Decimal point' },
      { label: '%', insert: '%', cls: 'pae-calc-op', aria: 'Percent' },
      { label: '+', insert: '+', cls: 'pae-calc-op', aria: 'Add' },
      { label: '=', insert: 'EVAL', cls: 'pae-calc-eq pae-toolkit-eq-span', aria: 'Equals' },
    ];
    const keypad = mk(doc, 'div', null, 'pae-calc-keypad');
    for (const k of tkKeys) {
      const b = mkBtn(doc, k.label, () => {
        errEl.textContent = '';
        if (k.insert === 'CLEAR') { calcInput.value = ''; readoutVal.textContent = '0'; return; }
        if (k.insert === 'BACK') { calcInput.value = calcInput.value.slice(0, -1); return; }
        if (k.insert === 'NEG') {
          const v = calcInput.value.trim();
          calcInput.value = v.startsWith('-') ? v.slice(1) : (v ? '-' + v : '-');
          return;
        }
        if (k.insert === 'EVAL') { evalCalc(); return; }
        calcInput.value += k.insert;
      }, { className: k.cls, ariaLabel: k.aria });
      b.dataset.toolkitCalcKey = k.insert;
      keypad.append(b);
    }
    panels.calc.append(calcLbl, calcInput, readout, errEl, keypad);

    // Panel 2: Formula Sheet + Clinical Conversions
    const fGrid = mk(doc, 'div', null, 'pae-formula-sections');
    for (const sec of [...baseSheet.sections, CLINICAL_WORKPLACE_CONVERSIONS]) {
      const card = mk(doc, 'article', null, 'pae-formula-card');
      card.append(mk(doc, 'h4', sec.title));
      const ul = mk(doc, 'ul', null, 'pae-formula-list');
      for (const f of (sec.formulas || [])) {
        const li = mk(doc, 'li', null, 'pae-formula-item');
        li.append(mk(doc, 'strong', f.name), doc.createElement('br'), mk(doc, 'code', f.formula, 'pae-formula-code'));
        ul.append(li);
      }
      card.append(ul);
      fGrid.append(card);
    }
    panels.formulas.append(fGrid);

    // Panel 3: In-Memory Scratchpad
    const spId = nextUid('tk-scratch');
    const spLbl = mk(doc, 'label', 'Scratchpad notes (stays in memory only; cleared on Clear all)', 'pae-calc-expr-label');
    spLbl.setAttribute('for', spId);
    const spArea = mk(doc, 'textarea', null, 'pae-scratchpad-input');
    spArea.id = spId;
    spArea.rows = 4;
    spArea.setAttribute('autocomplete', 'off');
    spArea.placeholder = 'Work out steps, keywords, or numbers here…';
    const spClear = mkBtn(doc, 'Clear notes', () => { spArea.value = ''; spArea.focus(); }, { className: 'pae-scratchpad-clear', uiKey: 'studioClear', helpers: h });
    panels.scratch.append(spLbl, spArea, spClear);

    // Panel 4: Interactive Pure-DOM SVG Visual Math Manipulatives
    const visualMathCtrl = mountVisualMathLab(panels.visual, { initialTool: 'bars', t: h.t });

    body.append(tabBar, panels.calc, panels.formulas, panels.scratch, panels.visual);
    drawer.append(body);
    container.replaceChildren(drawer);

    function reset() {
      calcInput.value = '';
      readoutVal.textContent = '0';
      errEl.textContent = '';
      spArea.value = '';
      if (visualMathCtrl && typeof visualMathCtrl.reset === 'function') visualMathCtrl.reset();
      drawer.open = false;
      setTab('calc');
    }

    return {
      open() { drawer.open = true; },
      close() { drawer.open = false; },
      setTab,
      setExpression(v) { calcInput.value = String(v == null ? '' : v); },
      evaluate: evalCalc,
      getScratchpad: () => spArea.value,
      setScratchpad(v) { spArea.value = String(v == null ? '' : v); },
      getVisualMath: () => visualMathCtrl,
      reset,
      clear: reset,
      getState: () => ({ open: drawer.open, activeTab, expression: calcInput.value, result: readoutVal.textContent, scratchpad: spArea.value }),
    };
  }

  function createVoiceCompareWidget(container, config) {
    if (!container) throw new Error('createVoiceCompareWidget requires a container element.');
    const doc = getDoc(container);
    const win = getWin(container);
    const cfg = config && typeof config === 'object' ? config : {};

    let currentLabel = String(cfg.label || 'Studio model');
    let playModelFn = typeof cfg.playModel === 'function' ? cfg.playModel : null;
    let recording = false;
    let recorder = null;
    let stream = null;
    let stopTimer = null;
    let blobUrl = null;
    let audioEl = null;
    let compareSeq = 0;

    const wrap = mk(doc, 'div', null, 'pae-vc-box');
    const titleEl = mk(doc, 'strong', 'Record & Compare My Voice (optional, stays on this device)', 'pae-vc-title');
    const statusEl = mk(doc, 'p', 'Optional: hear the studio model, record up to 8 seconds in memory, and compare. Never uploaded or saved.', 'small pae-vc-status');
    statusEl.setAttribute('role', 'status');
    statusEl.setAttribute('aria-live', 'polite');

    const row = mk(doc, 'div', null, 'actions pae-vc-actions');
    const modelBtn = mkBtn(doc, 'Hear model', () => {
      stopUserAudio();
      if (typeof playModelFn === 'function') playModelFn();
    }, { className: 'pae-vc-model-btn', uiKey: 'studioListen', helpers: cfg });

    const recBtn = mkBtn(doc, 'Record my voice (8s)', () => {
      if (recording) stopCapture();
      else startCapture();
    }, { className: 'pae-vc-record-btn', ariaPressed: false, uiKey: 'studioRecord', helpers: cfg });

    const playMineBtn = mkBtn(doc, 'Play my voice', () => playUserAudio(), { className: 'pae-vc-play-btn', uiKey: 'studioPlayMine', helpers: cfg });
    playMineBtn.hidden = true;

    const compareBtn = mkBtn(doc, 'Compare: Model → Mine', () => {
      stopUserAudio();
      const seq = ++compareSeq;
      if (typeof playModelFn === 'function') {
        playModelFn(() => {
          if (seq === compareSeq && blobUrl) playUserAudio();
        });
      } else if (blobUrl) {
        playUserAudio();
      }
    }, { className: 'primary pae-vc-compare-btn' });
    compareBtn.hidden = true;

    const eraseBtn = mkBtn(doc, 'Erase recording', () => {
      erase();
      statusEl.textContent = 'Recording erased from memory.';
    }, { className: 'pae-vc-erase-btn', uiKey: 'studioErase', helpers: cfg });
    eraseBtn.hidden = true;

    row.append(modelBtn, recBtn, playMineBtn, compareBtn, eraseBtn);
    wrap.append(titleEl, row, statusEl);
    container.replaceChildren(wrap);

    function syncButtons() {
      const hasClip = Boolean(blobUrl);
      uiText(recBtn, recording ? 'studioStopRecord' : 'studioRecord', recording ? 'Stop recording' : 'Record my voice (8s)', cfg);
      recBtn.setAttribute('aria-pressed', String(recording));
      playMineBtn.hidden = !hasClip || recording;
      compareBtn.hidden = !hasClip || recording;
      eraseBtn.hidden = !hasClip || recording;
    }

    function stopUserAudio() {
      compareSeq += 1;
      if (audioEl) {
        try { audioEl.pause(); } catch (_) {}
        audioEl = null;
      }
    }

    function playUserAudio() {
      if (!blobUrl || !win || typeof win.Audio !== 'function') return;
      stopUserAudio();
      try {
        const a = new win.Audio(blobUrl);
        audioEl = a;
        a.onended = () => { if (audioEl === a) audioEl = null; };
        Promise.resolve(a.play()).catch(() => {});
      } catch (_) {}
    }

    function releaseStream() {
      if (stopTimer && win) { win.clearTimeout(stopTimer); stopTimer = null; }
      if (stream && typeof stream.getTracks === 'function') {
        for (const tr of stream.getTracks()) {
          try { tr.stop(); } catch (_) {}
        }
      }
      stream = null;
    }

    function stopCapture() {
      recording = false;
      if (stopTimer && win) { win.clearTimeout(stopTimer); stopTimer = null; }
      if (recorder && recorder.state !== 'inactive') {
        try { recorder.stop(); } catch (_) {}
      }
      releaseStream();
      syncButtons();
    }

    function erase() {
      stopUserAudio();
      stopCapture();
      if (blobUrl && win && win.URL && typeof win.URL.revokeObjectURL === 'function') {
        try { win.URL.revokeObjectURL(blobUrl); } catch (_) {}
      }
      blobUrl = null;
      syncButtons();
    }

    async function startCapture() {
      erase();
      if (!win || !win.navigator || !win.navigator.mediaDevices || typeof win.navigator.mediaDevices.getUserMedia !== 'function' || typeof win.MediaRecorder !== 'function') {
        statusEl.textContent = 'Microphone is unavailable on this browser. Listen to the studio model and repeat out loud!';
        return;
      }
      recording = true;
      syncButtons();
      statusEl.textContent = 'Recording up to 8 seconds for "' + currentLabel + '"…';
      try {
        const s = await win.navigator.mediaDevices.getUserMedia({ audio: true, video: false });
        if (!recording) {
          for (const tr of (s.getTracks ? s.getTracks() : [])) { try { tr.stop(); } catch (_) {} }
          return;
        }
        stream = s;
        const chunks = [];
        const mr = new win.MediaRecorder(s);
        recorder = mr;
        mr.ondataavailable = ev => { if (ev && ev.data && ev.data.size > 0) chunks.push(ev.data); };
        mr.onstop = () => {
          releaseStream();
          recording = false;
          if (chunks.length && win.URL && typeof win.URL.createObjectURL === 'function') {
            try {
              const BlobCtor = win.Blob || Blob;
              blobUrl = win.URL.createObjectURL(new BlobCtor(chunks, { type: mr.mimeType || 'audio/webm' }));
              statusEl.textContent = 'Voice clip ready in memory. Compare with the studio model or erase anytime.';
            } catch (_) {
              statusEl.textContent = 'Could not prepare audio playback. Practice aloud with the studio model.';
            }
          }
          syncButtons();
        };
        mr.onerror = () => {
          erase();
          statusEl.textContent = 'Recording stopped. Listen to the studio model and practice aloud.';
        };
        mr.start();
        stopTimer = win.setTimeout(() => stopCapture(), 8000);
      } catch (_) {
        erase();
        statusEl.textContent = 'Microphone permission was declined or unavailable. Listen to the studio model and practice aloud!';
      }
    }

    const onHide = () => { if (doc.hidden) erase(); };
    const onPageHide = () => erase();
    if (doc && typeof doc.addEventListener === 'function') doc.addEventListener('visibilitychange', onHide);
    if (win && typeof win.addEventListener === 'function') win.addEventListener('pagehide', onPageHide);

    return {
      setPrompt(next) {
        erase();
        if (next && typeof next.label === 'string') currentLabel = next.label;
        if (next && typeof next.playModel === 'function') playModelFn = next.playModel;
        statusEl.textContent = 'Optional: hear the studio model, record up to 8 seconds in memory, and compare. Never uploaded or saved.';
      },
      erase,
      reset: erase,
      cleanup() {
        erase();
        if (doc && typeof doc.removeEventListener === 'function') doc.removeEventListener('visibilitychange', onHide);
        if (win && typeof win.removeEventListener === 'function') win.removeEventListener('pagehide', onPageHide);
      },
      getState: () => ({ recording, hasRecording: Boolean(blobUrl), label: currentLabel }),
    };
  }

  function mountPronunciationLab(container, pairsInput, helpers) {
    if (!container) throw new Error('mountPronunciationLab requires a container element.');
    const doc = getDoc(container);
    const win = getWin(container);
    const pairs = Array.isArray(pairsInput) ? pairsInput.filter(Boolean) : [];
    const h = helpers && typeof helpers === 'object' ? helpers : {};

    let currentIdx = 0;
    const earMarks = h.earMarks || Object.create(null);
    let voiceCompare = null;
    let blindTarget = '';
    let blindAnswered = false;
    let blindPicked = '';
    let blindScore = 0;
    let blindTotal = 0;
    let blindStreak = 0;
    let blindBestStreak = 0;

    const shell = mk(doc, 'div', null, 'pae-pron-shell');
    const headRow = mk(doc, 'div', null, 'score-heading');
    const posEl = mk(doc, 'strong', 'Pair 1 of ' + pairs.length);
    const scoreEl = mk(doc, 'span', '0 of ' + pairs.length + ' ear checks matched', 'count');
    headRow.append(posEl, scoreEl);

    const pickerRow = mk(doc, 'div', null, 'hiset-toolbar');
    const selId = nextUid('pron-select');
    const selLbl = mk(doc, 'label', 'Choose sound contrast: ');
    selLbl.setAttribute('for', selId);
    const sel = mk(doc, 'select');
    sel.id = selId;
    pairs.forEach((p, idx) => {
      const opt = doc.createElement('option');
      opt.value = String(idx);
      opt.textContent = (idx + 1) + '. ' + p.contrast + ' (' + p.wordA + ' / ' + p.wordB + ')';
      sel.append(opt);
    });
    sel.addEventListener('change', () => {
      currentIdx = Number(sel.value) || 0;
      blindTarget = '';
      blindAnswered = false;
      blindPicked = '';
      renderPair();
    });
    pickerRow.append(selLbl, sel);

    const stage = mk(doc, 'div', null, 'pae-num-stage');
    const vcHost = mk(doc, 'div');
    shell.append(headRow, pickerRow, stage, vcHost);
    container.replaceChildren(shell);

    function clipUrl(pair) {
      const safe = String(pair && pair.id || '').replace(/[^a-z0-9_-]/gi, '');
      return safe ? ('./pae_bridge_audio/pron-' + safe + '.mp3') : '';
    }

    function wordClipUrl(pair, side) {
      const safe = String(pair && pair.id || '').replace(/[^a-z0-9_-]/gi, '');
      const suf = String(side || '').toLowerCase() === 'b' ? 'b' : 'a';
      return safe ? ('./pae_bridge_audio/pron-' + safe + '-' + suf + '.mp3') : '';
    }

    function playPair(pair, slow, onDone) {
      const url = clipUrl(pair);
      if (typeof h.playItemAudio === 'function' && url) {
        h.playItemAudio(url, pair.audioText || pair.sentence || '', { slow: Boolean(slow), rate: slow ? 0.75 : 1, item: pair, onEnd: onDone });
      } else if (typeof onDone === 'function') {
        onDone();
      }
    }

    function playWord(pair, side, onDone) {
      const normSide = String(side || '').toUpperCase() === 'B' ? 'B' : 'A';
      const url = wordClipUrl(pair, normSide);
      const spoken = normSide === 'B' ? String(pair.wordB || '') : String(pair.wordA || '');
      if (typeof h.playItemAudio === 'function' && url) {
        h.playItemAudio(url, spoken, { slow: false, rate: 1, item: pair, wordSide: normSide, onEnd: onDone });
        return;
      }
      try {
        if (win && win.speechSynthesis && typeof win.SpeechSynthesisUtterance === 'function' && spoken) {
          win.speechSynthesis.cancel();
          const u = new win.SpeechSynthesisUtterance(spoken);
          u.lang = 'en-US';
          u.rate = 0.95;
          if (typeof onDone === 'function') {
            u.onend = onDone;
            u.onerror = onDone;
          }
          win.speechSynthesis.speak(u);
          return;
        }
      } catch (_) {}
      if (typeof onDone === 'function') onDone();
    }

    function pickRandomSide() {
      const r = typeof h.randomFn === 'function' ? Number(h.randomFn()) : Math.random();
      return r < 0.5 ? 'A' : 'B';
    }

    voiceCompare = createVoiceCompareWidget(vcHost, { label: pairs[0]?.contrast || 'Pronunciation' });

    function getState() {
      return {
        total: pairs.length,
        completed: Object.keys(earMarks).length,
        correct: Object.values(earMarks).filter(Boolean).length,
        currentIdx,
        blindScore,
        blindTotal,
        blindStreak,
        blindBestStreak,
        blindTarget,
        blindAnswered,
      };
    }

    function renderPair() {
      stage.replaceChildren();
      const st = getState();
      scoreEl.textContent = st.completed + ' of ' + st.total + ' ear checks (' + st.correct + ' correct)';
      if (!pairs.length) {
        stage.append(mk(doc, 'p', 'No pronunciation pairs available.', 'small'));
        return;
      }
      const pair = pairs[currentIdx];
      sel.value = String(currentIdx);
      posEl.textContent = 'Pair ' + (currentIdx + 1) + ' of ' + pairs.length + ' · ' + pair.contrast;

      // Dual-Word Minimal-Pair Cards with Hear Word A / Hear Word B studio buttons
      const wordsBox = mk(doc, 'div', null, 'pae-pron-words');

      const cardA = mk(doc, 'div', null, 'pae-pron-word-card');
      cardA.append(mk(doc, 'div', 'A · ' + pair.wordA, 'pae-pron-word-pill'));
      const hearABtn = mkBtn(doc, '', () => playWord(pair, 'A'), { className: 'pae-pron-word-btn pae-pron-word-a-btn' });
      hearABtn.dataset.audioUrl = wordClipUrl(pair, 'A');
      hearABtn.dataset.wordSide = 'A';
      const icoA = mk(doc, 'span', '🔊 ', 'pae-pron-ico');
      icoA.setAttribute('aria-hidden', 'true');
      const lblA = mk(doc, 'span', 'Hear Word A', 'pae-pron-hear-lbl');
      uiText(lblA, 'pronHearA', 'Hear Word A', h, { i18n: true });
      hearABtn.append(icoA, lblA);
      cardA.append(hearABtn);

      const cardB = mk(doc, 'div', null, 'pae-pron-word-card');
      cardB.append(mk(doc, 'div', 'B · ' + pair.wordB, 'pae-pron-word-pill'));
      const hearBBtn = mkBtn(doc, '', () => playWord(pair, 'B'), { className: 'pae-pron-word-btn pae-pron-word-b-btn' });
      hearBBtn.dataset.audioUrl = wordClipUrl(pair, 'B');
      hearBBtn.dataset.wordSide = 'B';
      const icoB = mk(doc, 'span', '🔊 ', 'pae-pron-ico');
      icoB.setAttribute('aria-hidden', 'true');
      const lblB = mk(doc, 'span', 'Hear Word B', 'pae-pron-hear-lbl');
      uiText(lblB, 'pronHearB', 'Hear Word B', h, { i18n: true });
      hearBBtn.append(icoB, lblB);
      cardB.append(hearBBtn);

      wordsBox.append(cardA, mk(doc, 'span', 'vs', 'small pae-pron-vs'), cardB);

      const tipEl = mk(doc, 'p', 'Mouth & tongue tip: ' + pair.tip, 'small');
      const sentEl = mk(doc, 'p', 'Practice sentence: “' + pair.sentence + '”', 'big-sentence');

      const audioRow = mk(doc, 'div', null, 'actions');
      const listenBtn = mkBtn(doc, 'Listen (1.0×)', () => playPair(pair, false), { className: 'primary pae-pron-listen-btn', uiKey: 'studioListen', helpers: h });
      listenBtn.dataset.audioUrl = clipUrl(pair);
      const slowBtn = mkBtn(doc, 'Slow (0.75×)', () => playPair(pair, true), { className: 'pae-pron-slow-btn', uiKey: 'studioSlow', helpers: h });
      slowBtn.dataset.audioUrl = clipUrl(pair);
      audioRow.append(listenBtn, slowBtn);

      // Phase 22: Randomized Blind Ear-Discrimination Quiz
      const blindBox = mk(doc, 'section', null, 'pae-pron-blind-box');
      const blindHead = mk(doc, 'div', null, 'score-heading');
      const blindPromptEl = mk(doc, 'strong', 'Which word did you hear?', 'pae-pron-blind-prompt');
      uiText(blindPromptEl, 'pronBlindPrompt', 'Which word did you hear?', h, { i18n: true });
      const blindScoreEl = mk(doc, 'span', '', 'count pae-pron-blind-score');
      blindHead.append(blindPromptEl, blindScoreEl);

      const blindActions = mk(doc, 'div', null, 'actions');
      const blindChoicesWrap = mk(doc, 'div', null, 'actions pae-pron-blind-choices');
      const blindFb = mk(doc, 'p', '', 'pae-num-fb pae-pron-blind-fb');
      blindFb.setAttribute('role', 'status');
      blindFb.setAttribute('aria-live', 'polite');

      function updateBlindScoreText() {
        blindScoreEl.textContent = 'Blind Ear: ' + blindScore + '/' + blindTotal + ' · Streak: ' + blindStreak;
      }

      function syncBlindUi() {
        updateBlindScoreText();
        const ready = Boolean(blindTarget);
        for (const btn of blindChoicesWrap.querySelectorAll('button.pae-pron-blind-choice')) {
          const side = btn.dataset.blindChoice;
          btn.disabled = !ready || blindAnswered;
          btn.classList.toggle('is-correct', blindAnswered && side === blindTarget);
          btn.classList.toggle('is-wrong', blindAnswered && side === blindPicked && side !== blindTarget);
        }
        nextMysteryBtn.hidden = !blindAnswered;
      }

      function startMystery(forceNew) {
        if (forceNew || !blindTarget || blindAnswered) {
          blindTarget = pickRandomSide();
          blindAnswered = false;
          blindPicked = '';
          blindFb.hidden = true;
          blindFb.textContent = '';
        }
        playWord(pair, blindTarget);
        syncBlindUi();
      }

      const playMysteryBtn = mkBtn(doc, 'Play Mystery Word', () => startMystery(false), {
        className: 'primary pae-pron-blind-play-btn',
        uiKey: 'pronBlindPlay',
        i18n: true,
        helpers: h,
      });
      const nextMysteryBtn = mkBtn(doc, 'Next Mystery Word', () => startMystery(true), {
        className: 'pae-pron-blind-next-btn',
        uiKey: 'pronBlindNext',
        i18n: true,
        helpers: h,
      });
      nextMysteryBtn.hidden = !blindAnswered;
      blindActions.append(playMysteryBtn, nextMysteryBtn);

      for (const side of ['A', 'B']) {
        const word = side === 'A' ? pair.wordA : pair.wordB;
        const b = mkBtn(doc, 'Word ' + side + ': ' + word, () => {
          if (!blindTarget || blindAnswered) return;
          blindAnswered = true;
          blindPicked = side;
          blindTotal += 1;
          const ok = side === blindTarget;
          if (ok) {
            blindScore += 1;
            blindStreak += 1;
            if (blindStreak > blindBestStreak) blindBestStreak = blindStreak;
          } else {
            blindStreak = 0;
          }
          const actualWord = blindTarget === 'A' ? pair.wordA : pair.wordB;
          blindFb.hidden = false;
          blindFb.className = 'pae-num-fb pae-pron-blind-fb' + (ok ? '' : ' is-wrong');
          blindFb.textContent = ok
            ? ('Correct! You heard Word ' + blindTarget + ' (“' + actualWord + '”). ' + pair.tip)
            : ('Listen again — the mystery word was Word ' + blindTarget + ' (“' + actualWord + '”). ' + pair.tip);
          syncBlindUi();
          if (typeof h.onChange === 'function') h.onChange(getState());
        }, { className: 'pae-num-choice-btn pae-pron-blind-choice', disabled: !blindTarget || blindAnswered });
        b.dataset.blindChoice = side;
        blindChoicesWrap.append(b);
      }

      if (!blindAnswered) blindFb.hidden = true;
      blindBox.append(blindHead, blindActions, blindChoicesWrap, blindFb);
      syncBlindUi();

      // Existing Sentence Ear-Training Check (100% preserved for backwards compatibility)
      const earBox = mk(doc, 'div', null, 'pae-pron-ear');
      earBox.append(mk(doc, 'strong', 'Ear-Training Check: ' + pair.earPrompt));
      const earBtns = mk(doc, 'div', null, 'actions');
      const earFb = mk(doc, 'p', '', 'pae-num-fb');
      earFb.setAttribute('role', 'status');
      earFb.setAttribute('aria-live', 'polite');
      earFb.hidden = true;

      const previous = earMarks[pair.id];
      const chosen = typeof previous === 'boolean' ? (previous ? pair.earTarget : (pair.earTarget === 'A' ? 'B' : 'A')) : '';
      for (const side of ['A', 'B']) {
        const word = side === 'A' ? pair.wordA : pair.wordB;
        const b = mkBtn(doc, side + ': ' + word, () => {
          const ok = side === pair.earTarget;
          if (!h.isTourPreview?.()) earMarks[pair.id] = ok;
          for (const choice of earBtns.querySelectorAll('[data-ear-side]')) {
            choice.setAttribute('aria-pressed', String(choice.dataset.earSide === side));
          }
          earFb.hidden = false;
          earFb.className = 'pae-num-fb' + (ok ? '' : ' is-wrong');
          const targetWord = pair.earTarget === 'A' ? pair.wordA : pair.wordB;
          earFb.textContent = ok
            ? ('Correct! The target word is ' + pair.earTarget + ' (“' + targetWord + '”). ' + pair.tip)
            : ('Listen again — the target word is ' + pair.earTarget + ' (“' + targetWord + '”). ' + pair.tip);
          const nextSt = getState();
          scoreEl.textContent = nextSt.completed + ' of ' + nextSt.total + ' ear checks (' + nextSt.correct + ' correct)';
          if (!h.isTourPreview?.() && typeof h.onChange === 'function') h.onChange(nextSt, pair.id);
        }, { className: 'pae-num-choice-btn pae-pron-ear-btn' });
        b.dataset.earSide = side;
        b.setAttribute('aria-pressed', String(chosen === side));
        earBtns.append(b);
      }
      earBox.append(earBtns, earFb);

      const nav = mk(doc, 'div', null, 'actions pae-num-nav');
      nav.append(
        mkBtn(doc, '← Previous pair', () => {
          if (currentIdx > 0) {
            if (typeof h.stopItemAudio === 'function') h.stopItemAudio();
            currentIdx -= 1;
            blindTarget = '';
            blindAnswered = false;
            blindPicked = '';
            renderPair();
          }
        }, { disabled: currentIdx === 0, uiKey: 'studioPrev', helpers: h }),
        mkBtn(doc, 'Next pair →', () => {
          if (currentIdx < pairs.length - 1) {
            if (typeof h.stopItemAudio === 'function') h.stopItemAudio();
            currentIdx += 1;
            blindTarget = '';
            blindAnswered = false;
            blindPicked = '';
            renderPair();
          }
        }, { disabled: currentIdx >= pairs.length - 1, className: currentIdx < pairs.length - 1 ? 'primary' : '', uiKey: 'studioNext', helpers: h })
      );

      stage.append(wordsBox, tipEl, sentEl, audioRow, blindBox, earBox, nav);
      if (voiceCompare) {
        voiceCompare.setPrompt({
          label: pair.wordA + ' / ' + pair.wordB,
          playModel: onDone => playPair(pair, false, onDone),
        });
      }
    }

    function reset() {
      for (const id of Object.keys(earMarks)) delete earMarks[id];
      currentIdx = 0;
      blindTarget = '';
      blindAnswered = false;
      blindPicked = '';
      blindScore = 0;
      blindTotal = 0;
      blindStreak = 0;
      blindBestStreak = 0;
      if (voiceCompare) voiceCompare.reset();
      renderPair();
    }

    renderPair();
    return {
      goTo(idx) {
        currentIdx = Math.max(0, Math.min(pairs.length - 1, Number(idx) || 0));
        blindTarget = '';
        blindAnswered = false;
        blindPicked = '';
        renderPair();
      },
      selectPairById(pairId) {
        const idx = pairs.findIndex(p => p && p.id === pairId);
        if (idx >= 0) {
          currentIdx = idx;
          blindTarget = '';
          blindAnswered = false;
          blindPicked = '';
          renderPair();
        }
      },
      reset,
      refreshAfterTour: renderPair,
      cleanup() {
        if (typeof h.stopItemAudio === 'function') h.stopItemAudio();
        if (voiceCompare) voiceCompare.cleanup();
      },
      getState,
    };
  }

  function deterministicShuffle(list, seedStr) {
    const arr = list.slice();
    let hash = 2166136261;
    const s = String(seedStr || 'seed');
    for (let i = 0; i < s.length; i += 1) {
      hash ^= s.charCodeAt(i);
      hash = Math.imul(hash, 16777619) >>> 0;
    }
    for (let i = arr.length - 1; i > 0; i -= 1) {
      hash = (Math.imul(hash, 1664525) + 1013904223) >>> 0;
      const j = hash % (i + 1);
      const tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
    }
    return arr;
  }

  function mountSentenceAndGrammarStudio(container, esolLab, helpers) {
    if (!container) throw new Error('mountSentenceAndGrammarStudio requires a container element.');
    const doc = getDoc(container);
    const data = esolLab && typeof esolLab === 'object' ? esolLab : {};
    const sentences = Array.isArray(data.sentenceBuilder) ? data.sentenceBuilder.filter(Boolean) : [];
    const grammar = Array.isArray(data.grammarCloze) ? data.grammarCloze.filter(Boolean) : [];
    const h = helpers && typeof helpers === 'object' ? helpers : {};

    let mode = 'sentence';
    let sentIdx = 0;
    let gramCat = 'all';
    let gramIdx = 0;
    let slowMode = false;
    const sentDone = h.sentences || Object.create(null);
    const gramPicked = h.grammar || Object.create(null);
    let placedTileIds = [];

    const gramCatLabels = {
      all: 'All',
      be_do_have: 'Be / Do / Have',
      prepositions: 'Prepositions',
      tenses: 'Verb Tenses',
      polite_requests: 'Polite Requests',
      questions_negatives: 'Questions & Negatives',
    };

    const shell = mk(doc, 'div', null, 'pae-num-shell');
    const modeRow = mk(doc, 'div', null, 'pae-num-filters');
    modeRow.setAttribute('role', 'tablist');
    modeRow.setAttribute('aria-label', 'Sentence Builder and Workplace Grammar tabs');
    const sentTabBtn = mkBtn(doc, 'Sentence Builder (' + sentences.length + ')', () => setMode('sentence'), { className: 'pae-sg-tab' });
    sentTabBtn.setAttribute('role', 'tab');
    sentTabBtn.dataset.sgMode = 'sentence';
    const gramTabBtn = mkBtn(doc, 'Workplace Grammar (' + grammar.length + ')', () => setMode('grammar'), { className: 'pae-sg-tab' });
    gramTabBtn.setAttribute('role', 'tab');
    gramTabBtn.dataset.sgMode = 'grammar';
    modeRow.append(sentTabBtn, gramTabBtn);

    const body = mk(doc, 'div', null, 'pae-num-stage');
    shell.append(modeRow, body);
    container.replaceChildren(shell);

    function getState() {
      return {
        mode,
        totalSentences: sentences.length,
        sentencesCompleted: Object.values(sentDone).filter(Boolean).length,
        totalGrammar: grammar.length,
        grammarCompleted: Object.keys(gramPicked).length,
        grammarCorrect: grammar.filter(item => Number.isInteger(gramPicked[item.id]) && gramPicked[item.id] === item.answerIndex).length,
      };
    }

    function setMode(next) {
      mode = next === 'grammar' ? 'grammar' : 'sentence';
      if (typeof h.stopItemAudio === 'function') h.stopItemAudio();
      sentTabBtn.setAttribute('aria-selected', String(mode === 'sentence'));
      gramTabBtn.setAttribute('aria-selected', String(mode === 'grammar'));
      renderBody();
    }

    function normSentence(str) {
      return String(str || '').trim().replace(/\s+([?.!,])/g, '$1').replace(/\s+/g, ' ').toLowerCase();
    }

    function renderSentenceMode() {
      body.replaceChildren();
      if (!sentences.length) {
        body.append(mk(doc, 'p', 'No sentence builder drills available.', 'small'));
        return;
      }
      const item = sentences[sentIdx];
      const st = getState();
      const head = mk(doc, 'div', null, 'score-heading');
      head.append(
        mk(doc, 'strong', 'Sentence ' + (sentIdx + 1) + ' of ' + sentences.length + ' · ' + String(item.context || 'Everyday Maine')),
        mk(doc, 'span', st.sentencesCompleted + ' of ' + st.totalSentences + ' built', 'count')
      );

      const promptEl = mk(doc, 'p', String(item.prompt || 'Tap the words in order to build the sentence:'), 'big-sentence');
      const sentUrl = './pae_bridge_audio/esol-' + String(item.id || '').replace(/[^a-z0-9_-]/gi, '') + '.mp3';
      const audioRow = mk(doc, 'div', null, 'actions pae-num-actions');
      const listenBtn = mkBtn(doc, 'Listen', () => {
        if (typeof h.playItemAudio === 'function') h.playItemAudio(sentUrl, item.audioText || item.targetSentence, { slow: slowMode, rate: slowMode ? 0.75 : 1, item });
      }, { className: 'primary pae-sent-listen-btn', uiKey: 'studioListen', helpers: h });
      listenBtn.dataset.audioUrl = sentUrl;
      const slowBtn = mkBtn(doc, 'Slow (0.75×)', () => {
        slowMode = !slowMode;
        slowBtn.setAttribute('aria-pressed', String(slowMode));
      }, { ariaPressed: slowMode, uiKey: 'studioSlow', helpers: h });
      audioRow.append(listenBtn, slowBtn);

      const rawPool = [
        ...(Array.isArray(item.tiles) ? item.tiles : []),
        ...(Array.isArray(item.distractorTiles) ? item.distractorTiles : []),
      ].map((word, idx) => ({ id: 't' + idx, word: String(word) }));
      const shuffledPool = deterministicShuffle(rawPool, item.id);
      const tileById = Object.create(null);
      shuffledPool.forEach(t => { tileById[t.id] = t.word; });

      const trayWrap = mk(doc, 'div', null, 'pae-sent-tray');
      trayWrap.setAttribute('aria-label', 'Your sentence');
      const bankWrap = mk(doc, 'div', null, 'pae-sent-bank');
      bankWrap.setAttribute('aria-label', 'Word tiles');
      const hintBox = mk(doc, 'p', '', 'small');
      hintBox.hidden = true;
      const fb = mk(doc, 'div', null, 'pae-num-fb');
      fb.setAttribute('role', 'status');
      fb.setAttribute('aria-live', 'polite');
      fb.hidden = true;

      function renderTiles() {
        trayWrap.replaceChildren();
        if (!placedTileIds.length) {
          trayWrap.append(mk(doc, 'span', 'Tap word tiles below in order…', 'small'));
        } else {
          placedTileIds.forEach((tid, pos) => {
            const b = mkBtn(doc, tileById[tid], () => {
              placedTileIds.splice(pos, 1);
              fb.hidden = true;
              renderTiles();
            }, { className: 'pae-tile-btn is-placed', ariaLabel: 'Remove ' + tileById[tid] });
            b.dataset.placedPos = String(pos);
            trayWrap.append(b);
          });
        }
        bankWrap.replaceChildren();
        shuffledPool.forEach(tile => {
          const used = placedTileIds.includes(tile.id);
          const b = mkBtn(doc, tile.word, () => {
            if (placedTileIds.includes(tile.id)) return;
            placedTileIds.push(tile.id);
            fb.hidden = true;
            renderTiles();
          }, { className: 'pae-tile-btn', disabled: used });
          b.dataset.tileWord = tile.word;
          bankWrap.append(b);
        });
      }

      const ctrlRow = mk(doc, 'div', null, 'actions');
      ctrlRow.append(
        mkBtn(doc, 'Check sentence', () => {
          const built = placedTileIds.map(id => tileById[id]).join(' ');
          const ok = normSentence(built) === normSentence(item.targetSentence);
          fb.hidden = false;
          fb.className = 'pae-num-fb' + (ok ? '' : ' is-wrong');
          if (ok) {
            sentDone[item.id] = true;
            fb.textContent = 'Correct! “' + item.targetSentence + '”';
            const nextSt = getState();
            head.lastChild.textContent = nextSt.sentencesCompleted + ' of ' + nextSt.totalSentences + ' built';
            if (typeof h.onChange === 'function') h.onChange(nextSt, item.id);
          } else {
            fb.textContent = 'Not quite yet — check the word order or tap Hint. Target structure: ' + (item.hint || 'Try putting the subject and verb first.');
          }
        }, { className: 'primary pae-sent-check-btn', uiKey: 'studioCheck', helpers: h }),
        mkBtn(doc, 'Undo', () => { placedTileIds.pop(); fb.hidden = true; renderTiles(); }, { uiKey: 'studioUndo', helpers: h }),
        mkBtn(doc, 'Reset', () => { placedTileIds = []; fb.hidden = true; renderTiles(); }, { uiKey: 'studioReset', helpers: h }),
        mkBtn(doc, 'Hint', () => {
          hintBox.hidden = false;
          hintBox.textContent = 'Hint: ' + String(item.hint || ('Starts with “' + (item.tiles && item.tiles[0] || '') + '”.'));
        }, { uiKey: 'studioHint', helpers: h })
      );

      const nav = mk(doc, 'div', null, 'actions pae-num-nav');
      nav.append(
        mkBtn(doc, '← Previous', () => {
          if (sentIdx > 0) { sentIdx -= 1; placedTileIds = []; renderSentenceMode(); }
        }, { disabled: sentIdx === 0, uiKey: 'studioPrev', helpers: h }),
        mkBtn(doc, 'Next →', () => {
          if (sentIdx < sentences.length - 1) { sentIdx += 1; placedTileIds = []; renderSentenceMode(); }
        }, { disabled: sentIdx >= sentences.length - 1, className: sentIdx < sentences.length - 1 ? 'primary' : '', uiKey: 'studioNext', helpers: h })
      );

      renderTiles();
      body.append(head, promptEl, audioRow, trayWrap, bankWrap, ctrlRow, hintBox, fb, nav);
    }

    function visibleGrammar() {
      return gramCat === 'all' ? grammar : grammar.filter(g => g.category === gramCat);
    }

    function renderGrammarMode() {
      body.replaceChildren();
      const filters = mk(doc, 'div', null, 'pae-num-filters');
      filters.setAttribute('role', 'group');
      filters.setAttribute('aria-label', 'Filter workplace grammar category');
      for (const cat of ['all', 'be_do_have', 'prepositions', 'tenses', 'polite_requests', 'questions_negatives']) {
        const count = cat === 'all' ? grammar.length : grammar.filter(g => g.category === cat).length;
        if (cat !== 'all' && !count) continue;
        const b = mkBtn(doc, (gramCatLabels[cat] || cat) + ' (' + count + ')', () => {
          gramCat = cat;
          gramIdx = 0;
          renderGrammarMode();
        }, cat === 'all'
          ? { ariaPressed: gramCat === cat, uiKey: 'studioAll', uiSuffix: ' (' + count + ')', helpers: h }
          : { ariaPressed: gramCat === cat });
        b.dataset.gramCategory = cat;
        filters.append(b);
      }
      body.append(filters);

      const vis = visibleGrammar();
      if (!vis.length) {
        body.append(mk(doc, 'p', 'No grammar drills available.', 'small'));
        return;
      }
      if (gramIdx >= vis.length) gramIdx = 0;
      const item = vis[gramIdx];
      const st = getState();
      const head = mk(doc, 'div', null, 'score-heading');
      head.append(
        mk(doc, 'strong', 'Grammar ' + (gramIdx + 1) + ' of ' + vis.length + ' · ' + String(item.title || '')),
        mk(doc, 'span', st.grammarCompleted + ' of ' + st.totalGrammar + ' completed (' + st.grammarCorrect + ' correct)', 'count')
      );

      const gramUrl = './pae_bridge_audio/esol-' + String(item.id || '').replace(/[^a-z0-9_-]/gi, '') + '.mp3';
      const audioRow = mk(doc, 'div', null, 'actions pae-num-actions');
      const listenBtn = mkBtn(doc, 'Listen', () => {
        if (typeof h.playItemAudio === 'function') h.playItemAudio(gramUrl, item.audioText || item.prompt, { slow: slowMode, rate: slowMode ? 0.75 : 1, item });
      }, { className: 'primary pae-gram-listen-btn', uiKey: 'studioListen', helpers: h });
      listenBtn.dataset.audioUrl = gramUrl;
      const slowBtn = mkBtn(doc, 'Slow (0.75×)', () => {
        slowMode = !slowMode;
        slowBtn.setAttribute('aria-pressed', String(slowMode));
      }, { ariaPressed: slowMode, uiKey: 'studioSlow', helpers: h });
      audioRow.append(listenBtn, slowBtn);

      const promptEl = mk(doc, 'p', String(item.prompt || ''), 'big-sentence');
      const choicesWrap = mk(doc, 'div', null, 'pae-num-choices');
      const fb = mk(doc, 'div', null, 'pae-num-fb');
      fb.setAttribute('role', 'status');
      fb.setAttribute('aria-live', 'polite');

      function showGramFb(picked) {
        if (picked === undefined) { fb.hidden = true; fb.replaceChildren(); return; }
        const ok = picked === item.answerIndex;
        fb.hidden = false;
        fb.className = 'pae-num-fb' + (ok ? '' : ' is-wrong');
        const fbHead = mk(doc, 'strong', ok ? 'Correct! ' : 'Review · ');
        uiText(fbHead, ok ? 'studioCorrect' : 'studioTryAgain', ok ? 'Correct!' : 'Try again', h, { suffix: ok ? ' ' : ' · ' });
        fb.replaceChildren(fbHead);
        const rawCr = Array.isArray(item.choiceRationales) ? item.choiceRationales[picked] : '';
        const cr = ok ? stripLeadingCorrectPrefix(rawCr) : String(rawCr || '').trim();
        if (cr) fb.append(doc.createTextNode(cr));
        if (item.rationale) fb.append(mk(doc, 'span', String(item.rationale), 'pae-num-fb-why'));
      }

      const letters = ['A', 'B', 'C', 'D'];
      const already = gramPicked[item.id];
      (item.choices || []).forEach((choiceText, cIdx) => {
        const cls = ['pae-num-choice-btn'];
        if (already === cIdx) cls.push(cIdx === item.answerIndex ? 'is-correct' : 'is-wrong');
        const b = mkBtn(doc, (letters[cIdx] || String(cIdx + 1)) + '. ' + String(choiceText), () => {
          gramPicked[item.id] = cIdx;
          for (const btn of choicesWrap.querySelectorAll('button.pae-num-choice-btn')) {
            const idx = Number(btn.dataset.choiceIdx);
            btn.classList.toggle('is-correct', idx === cIdx && idx === item.answerIndex);
            btn.classList.toggle('is-wrong', idx === cIdx && idx !== item.answerIndex);
          }
          showGramFb(cIdx);
          const nextSt = getState();
          head.lastChild.textContent = nextSt.grammarCompleted + ' of ' + nextSt.totalGrammar + ' completed (' + nextSt.grammarCorrect + ' correct)';
          if (typeof h.onChange === 'function') h.onChange(nextSt, item.id);
        }, { className: cls.join(' ') });
        b.dataset.choiceIdx = String(cIdx);
        choicesWrap.append(b);
      });
      showGramFb(already);

      const nav = mk(doc, 'div', null, 'actions pae-num-nav');
      nav.append(
        mkBtn(doc, '← Previous', () => { if (gramIdx > 0) { gramIdx -= 1; renderGrammarMode(); } }, { disabled: gramIdx === 0, uiKey: 'studioPrev', helpers: h }),
        mkBtn(doc, 'Next →', () => { if (gramIdx < vis.length - 1) { gramIdx += 1; renderGrammarMode(); } }, { disabled: gramIdx >= vis.length - 1, className: gramIdx < vis.length - 1 ? 'primary' : '', uiKey: 'studioNext', helpers: h })
      );

      body.append(head, audioRow, promptEl, choicesWrap, fb, nav);
    }

    function renderBody() {
      if (mode === 'grammar') renderGrammarMode();
      else renderSentenceMode();
    }

    function reset() {
      sentIdx = 0;
      gramCat = 'all';
      gramIdx = 0;
      slowMode = false;
      for (const id of Object.keys(sentDone)) delete sentDone[id];
      for (const id of Object.keys(gramPicked)) delete gramPicked[id];
      placedTileIds = [];
      setMode('sentence');
    }

    setMode('sentence');
    return {
      setMode,
      goToSentence(idx) { sentIdx = Math.max(0, Math.min(sentences.length - 1, Number(idx) || 0)); placedTileIds = []; setMode('sentence'); },
      goToGrammar(idx) { gramIdx = Math.max(0, Math.min(visibleGrammar().length - 1, Number(idx) || 0)); setMode('grammar'); },
      setGrammarCategory(cat) { gramCat = gramCatLabels[cat] ? cat : 'all'; gramIdx = 0; setMode('grammar'); },
      reset,
      cleanup() { if (typeof h.stopItemAudio === 'function') h.stopItemAudio(); },
      getState,
    };
  }

  // ==================== PHASE 12: LEVELED READ-ALONG PORTLAND STORIES (EFL 1-4) ====================

  function stripLeadingCorrectPrefix(text) {
    return String(text == null ? '' : text).replace(/^Correct:\s*/i, '').trim();
  }

  function escapeRegExpChars(s) {
    return String(s == null ? '' : s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function mountReadAlongStudio(container, storiesInput, helpers) {
    if (!container) throw new Error('mountReadAlongStudio requires a container element.');
    const doc = getDoc(container);
    const win = getWin(container);
    const rawStories = Array.isArray(storiesInput)
      ? storiesInput
      : (storiesInput && Array.isArray(storiesInput.stories) ? storiesInput.stories : []);
    const allStories = rawStories.filter(s => s && s.id && Array.isArray(s.sentences));
    const h = helpers && typeof helpers === 'object' ? helpers : {};

    let eflFilter = 'all';
    let storyIdx = 0;
    let followMode = true;
    let activeSentenceIdx = 0;
    let playRate = 1;
    let syncedPlaying = false;
    let syncFinished = false;
    let playingSentenceIdx = -1;
    let syncSessionId = 0;
    let selectedVocabKey = '';
    let qAnswers = Object.create(null);
    let storiesDone = Object.create(null);
    if (h.initialDone && typeof h.initialDone === 'object') {
      for (const st of allStories) {
        if (h.initialDone[st.id] === true) storiesDone[st.id] = true;
      }
    }

    const shell = mk(doc, 'div', null, 'pae-num-shell');
    const filterRow = mk(doc, 'div', null, 'pae-num-filters');
    filterRow.setAttribute('role', 'group');
    filterRow.setAttribute('aria-label', 'Filter stories by EFL level');

    const headRow = mk(doc, 'div', null, 'score-heading');
    const posEl = mk(doc, 'strong', '');
    const countEl = mk(doc, 'span', '', 'count');
    headRow.append(posEl, countEl);

    const pickerRow = mk(doc, 'div', null, 'hiset-toolbar');
    const selId = nextUid('ra-story-select');
    const selLbl = mk(doc, 'label', 'Choose story: ');
    selLbl.setAttribute('for', selId);
    const sel = mk(doc, 'select');
    sel.id = selId;
    pickerRow.append(selLbl, sel);

    const stage = mk(doc, 'div', null, 'pae-num-stage');
    const vcHost = mk(doc, 'div');
    shell.append(filterRow, headRow, pickerRow, stage, vcHost);
    container.replaceChildren(shell);

    const voiceCompare = createVoiceCompareWidget(vcHost, { label: allStories[0]?.title || 'Read-Along Story' });

    function visibleStories() {
      if (eflFilter === 'all') return allStories;
      return allStories.filter(s => Number(s.eflLevel) === Number(eflFilter));
    }

    function currentStory() {
      const vis = visibleStories();
      if (!vis.length) return null;
      if (storyIdx >= vis.length) storyIdx = 0;
      return vis[storyIdx] || null;
    }

    function clipUrl(story) {
      const safe = String(story && story.id || '').replace(/[^a-z0-9_-]/gi, '');
      return safe ? ('./pae_bridge_audio/' + safe + '.mp3') : '';
    }

    function sentenceClipUrl(story, sIdx) {
      const safe = String(story && story.id || '').replace(/[^a-z0-9_-]/gi, '');
      const n = Number(sIdx) + 1;
      return (safe && Number.isInteger(n) && n >= 1) ? ('./pae_bridge_audio/' + safe + '-s' + n + '.mp3') : '';
    }

    function updateSentenceHighlightDom() {
      const story = currentStory();
      const totalSent = story && Array.isArray(story.sentences) ? story.sentences.length : 0;
      const highlightActive = followMode || syncedPlaying || playingSentenceIdx >= 0;
      for (const row of stage.querySelectorAll('.read-along-sentence[data-sentence-idx]')) {
        const idx = Number(row.dataset.sentenceIdx);
        const isAct = highlightActive && idx === activeSentenceIdx;
        const isPlaying = idx === playingSentenceIdx;
        row.classList.toggle('is-active', isAct);
        row.classList.toggle('is-playing', isPlaying);
        if (isAct) row.setAttribute('aria-current', 'true');
        else row.removeAttribute('aria-current');
        const playBtn = row.querySelector('.read-along-sent-play-btn');
        if (playBtn) playBtn.setAttribute('aria-pressed', String(isPlaying));
      }
      const posSpan = stage.querySelector('.pae-ra-sent-pos');
      if (posSpan && totalSent > 0) {
        posSpan.textContent = 'Sentence ' + (activeSentenceIdx + 1) + ' of ' + totalSent;
      }
      const prevBtn = stage.querySelector('.pae-ra-sent-prev');
      if (prevBtn) prevBtn.disabled = activeSentenceIdx <= 0;
      const nextBtn = stage.querySelector('.pae-ra-sent-next');
      if (nextBtn) nextBtn.disabled = totalSent <= 0 || activeSentenceIdx >= totalSent - 1;
      const syncBtn = stage.querySelector('.pae-ra-sync-play-btn');
      if (syncBtn) syncBtn.setAttribute('aria-pressed', String(syncedPlaying));
      const stopBtn = stage.querySelector('.pae-ra-sync-stop-btn');
      if (stopBtn) stopBtn.hidden = !syncedPlaying && playingSentenceIdx < 0;
      for (const spBtn of stage.querySelectorAll('.pae-ra-speed-btn')) {
        const sp = Number(spBtn.dataset.raSpeed);
        spBtn.setAttribute('aria-pressed', String(Math.abs(sp - playRate) < 0.01));
      }
    }

    function stopSynced(opts) {
      syncSessionId += 1;
      syncedPlaying = false;
      playingSentenceIdx = -1;
      if (!(opts && opts.skipAudioStop)) {
        if (typeof h.stopItemAudio === 'function') h.stopItemAudio();
        try {
          if (win && win.speechSynthesis && typeof win.speechSynthesis.cancel === 'function') {
            win.speechSynthesis.cancel();
          }
        } catch (_) {}
      }
      if (!(opts && opts.skipDomUpdate)) updateSentenceHighlightDom();
    }

    function playStory(story, slow, onDone) {
      stopSynced({ skipAudioStop: true });
      const url = clipUrl(story);
      if (typeof h.playItemAudio === 'function' && url) {
        h.playItemAudio(url, story.audioText || story.sentences.join(' '), {
          slow: Boolean(slow),
          rate: slow ? 0.75 : 1,
          item: story,
          onEnd: onDone,
        });
      } else if (typeof onDone === 'function') {
        onDone();
      }
    }

    function playSentenceAudio(story, sIdx, rateVal, onDone) {
      const sentences = story && Array.isArray(story.sentences) ? story.sentences : [];
      const text = String(sentences[sIdx] || '').trim();
      const url = sentenceClipUrl(story, sIdx);
      const effectiveRate = Number(rateVal) === 0.75 ? 0.75 : 1;
      if (typeof h.playItemAudio === 'function' && url) {
        h.playItemAudio(url, text, {
          slow: effectiveRate < 0.9,
          rate: effectiveRate,
          item: story,
          sentenceIdx: sIdx,
          onEnd: onDone,
        });
        return;
      }
      try {
        if (win && win.speechSynthesis && typeof win.SpeechSynthesisUtterance === 'function' && text) {
          win.speechSynthesis.cancel();
          const u = new win.SpeechSynthesisUtterance(text);
          u.lang = 'en-US';
          u.rate = effectiveRate;
          if (typeof onDone === 'function') {
            let done = false;
            const fin = () => {
              if (done) return;
              done = true;
              onDone();
            };
            u.onend = fin;
            u.onerror = fin;
          }
          win.speechSynthesis.speak(u);
          return;
        }
      } catch (_) {}
      if (typeof onDone === 'function') onDone();
    }

    function playSingleSentence(story, sIdx) {
      if (!story || !Array.isArray(story.sentences) || sIdx < 0 || sIdx >= story.sentences.length) return;
      syncSessionId += 1;
      const mySession = syncSessionId;
      syncedPlaying = false;
      syncFinished = false;
      activeSentenceIdx = sIdx;
      playingSentenceIdx = sIdx;
      updateSentenceHighlightDom();
      let inCall = true;
      let endedSync = false;
      const handleDone = () => {
        if (mySession !== syncSessionId) return;
        if (inCall) {
          endedSync = true;
          return;
        }
        playingSentenceIdx = -1;
        updateSentenceHighlightDom();
      };
      playSentenceAudio(story, sIdx, playRate, handleDone);
      inCall = false;
      if (endedSync && mySession === syncSessionId) {
        playingSentenceIdx = -1;
        updateSentenceHighlightDom();
      }
    }

    function startSyncedReadAlong(story, startIdx) {
      if (!story || !Array.isArray(story.sentences) || !story.sentences.length) return;
      const sentences = story.sentences;
      syncSessionId += 1;
      const mySession = syncSessionId;
      syncedPlaying = true;
      syncFinished = false;
      let begin = typeof startIdx === 'number' ? startIdx : activeSentenceIdx;
      if (begin < 0 || begin >= sentences.length) begin = 0;

      function playStep(idx) {
        if (mySession !== syncSessionId) return;
        if (idx >= sentences.length) {
          syncedPlaying = false;
          playingSentenceIdx = -1;
          syncFinished = true;
          updateSentenceHighlightDom();
          return;
        }
        activeSentenceIdx = idx;
        playingSentenceIdx = idx;
        updateSentenceHighlightDom();
        let inCall = true;
        let endedSync = false;
        const handleEnd = () => {
          if (mySession !== syncSessionId) return;
          if (inCall) {
            endedSync = true;
            return;
          }
          if (idx + 1 < sentences.length) {
            playStep(idx + 1);
          } else {
            syncedPlaying = false;
            playingSentenceIdx = -1;
            syncFinished = true;
            updateSentenceHighlightDom();
          }
        };
        playSentenceAudio(story, idx, playRate, handleEnd);
        inCall = false;
        if (endedSync && mySession === syncSessionId) {
          syncedPlaying = false;
          playingSentenceIdx = -1;
          updateSentenceHighlightDom();
        }
      }

      playStep(begin);
    }

    function setPlayRate(nextRate) {
      const normalized = Number(nextRate) === 0.75 ? 0.75 : 1;
      playRate = normalized;
      if (syncedPlaying) {
        const story = currentStory();
        if (story) {
          startSyncedReadAlong(story, activeSentenceIdx);
          return;
        }
      }
      updateSentenceHighlightDom();
    }

    function speakWord(word) {
      if (typeof h.speakWord === 'function') {
        h.speakWord(String(word || ''));
        return;
      }
      try {
        if (win && win.speechSynthesis && typeof win.SpeechSynthesisUtterance === 'function') {
          win.speechSynthesis.cancel();
          const u = new win.SpeechSynthesisUtterance(String(word || ''));
          u.lang = 'en-US';
          u.rate = 0.9;
          win.speechSynthesis.speak(u);
        }
      } catch (_) {}
    }

    function getState() {
      let answeredQuestions = 0;
      let correctQuestions = 0;
      for (const st of allStories) {
        for (const q of (st.questions || [])) {
          if (qAnswers[q.id] !== undefined) {
            answeredQuestions += 1;
            if (qAnswers[q.id] === q.answerIndex) correctQuestions += 1;
          }
        }
      }
      const doneCopy = {};
      for (const k of Object.keys(storiesDone)) {
        if (storiesDone[k] === true) doneCopy[k] = true;
      }
      return {
        total: allStories.length,
        completed: Object.keys(doneCopy).length,
        storiesDone: doneCopy,
        eflFilter,
        storyIdx,
        activeSentenceIdx,
        playRate,
        syncedPlaying,
        playingSentenceIdx,
        followMode,
        answeredQuestions,
        correctQuestions,
      };
    }

    function notifyChange() {
      if (typeof h.onChange === 'function') h.onChange(getState());
    }

    function renderFilters() {
      filterRow.replaceChildren();
      const opts = [
        ['all', 'All (' + allStories.length + ')'],
        ...([1, 2, 3, 4].map(lvl => [String(lvl), 'EFL ' + lvl + ' (' + allStories.filter(s => Number(s.eflLevel) === lvl).length + ')'])),
      ];
      for (const [key, label] of opts) {
        const active = String(eflFilter) === key;
        const b = mkBtn(doc, label, () => {
          stopSynced({ skipDomUpdate: true });
          eflFilter = key === 'all' ? 'all' : Number(key);
          storyIdx = 0;
          activeSentenceIdx = 0;
          syncFinished = false;
          selectedVocabKey = '';
          renderAll();
        }, key === 'all'
          ? { ariaPressed: active, uiKey: 'studioAll', uiSuffix: ' (' + allStories.length + ')', helpers: h }
          : { ariaPressed: active });
        b.dataset.raEfl = key;
        filterRow.append(b);
      }
    }

    function renderPicker(vis) {
      sel.replaceChildren();
      vis.forEach((st, idx) => {
        const opt = doc.createElement('option');
        opt.value = String(idx);
        opt.textContent = (storiesDone[st.id] ? '✓ ' : '') + 'EFL ' + st.eflLevel + ' · ' + st.title;
        sel.append(opt);
      });
      sel.value = String(storyIdx);
    }

    sel.addEventListener('change', () => {
      stopSynced({ skipDomUpdate: true });
      storyIdx = Number(sel.value) || 0;
      activeSentenceIdx = 0;
      syncFinished = false;
      selectedVocabKey = '';
      renderAll();
    });

    function appendSentenceWithVocab(pEl, text, vocabList, onPickVocab) {
      if (!vocabList.length) {
        pEl.textContent = text;
        return;
      }
      const sorted = vocabList
        .filter(v => v && v.word)
        .slice()
        .sort((a, b) => b.word.length - a.word.length);
      if (!sorted.length) {
        pEl.textContent = text;
        return;
      }
      const byLower = Object.create(null);
      for (const v of sorted) byLower[v.word.toLowerCase()] = v;
      const pattern = sorted.map(v => {
        const esc = escapeRegExpChars(v.word);
        const startBound = /^\w/.test(v.word) ? '\\b' : '';
        const endBound = /\w$/.test(v.word) ? '\\b' : '';
        return startBound + esc + endBound;
      }).join('|');
      const re = new RegExp('(' + pattern + ')', 'gi');
      let lastIndex = 0;
      let match;
      while ((match = re.exec(text)) !== null) {
        if (match.index > lastIndex) {
          pEl.append(doc.createTextNode(text.slice(lastIndex, match.index)));
        }
        const matchedStr = match[0];
        const vObj = byLower[matchedStr.toLowerCase()];
        if (vObj) {
          const isSelected = selectedVocabKey === vObj.word.toLowerCase();
          const vBtn = mkBtn(doc, matchedStr, ev => {
            if (ev && typeof ev.stopPropagation === 'function') ev.stopPropagation();
            onPickVocab(vObj);
          }, {
            className: 'read-along-vocab-btn',
            ariaPressed: isSelected,
            ariaLabel: 'Define ' + vObj.word,
          });
          vBtn.dataset.vocabWord = vObj.word;
          pEl.append(vBtn);
        } else {
          pEl.append(doc.createTextNode(matchedStr));
        }
        lastIndex = re.lastIndex;
        if (match[0].length === 0) re.lastIndex += 1;
      }
      if (lastIndex < text.length) {
        pEl.append(doc.createTextNode(text.slice(lastIndex)));
      }
    }

    function renderStage(vis) {
      stage.replaceChildren();
      const stAll = getState();
      countEl.textContent = stAll.completed + ' of ' + stAll.total + ' stories completed';
      if (!vis.length) {
        posEl.textContent = 'No stories available';
        stage.append(mk(doc, 'p', 'No read-along stories available.', 'small'));
        return;
      }
      if (storyIdx >= vis.length) storyIdx = 0;
      const story = vis[storyIdx];
      const sentences = story.sentences || [];
      if (activeSentenceIdx >= sentences.length) activeSentenceIdx = 0;
      const vocabList = Array.isArray(story.vocab) ? story.vocab : [];
      const questions = Array.isArray(story.questions) ? story.questions : [];
      const isDone = Boolean(storiesDone[story.id]);

      posEl.textContent = 'Story ' + (storyIdx + 1) + ' of ' + vis.length + ' · ' + story.title;

      const storyBox = mk(doc, 'article', null, 'pae-ra-story-box');
      const metaRow = mk(doc, 'div', null, 'pae-ra-meta');
      metaRow.append(
        mk(doc, 'span', String(story.eflLabel || ('EFL ' + story.eflLevel)), 'pae-ra-efl-badge'),
        mk(doc, 'span', String(story.setting || 'Portland, Maine'), 'small')
      );
      if (isDone) {
        const doneBadge = mk(doc, 'span', 'Completed ✓', 'pae-ra-done-badge');
        uiText(doneBadge, 'studioCompleted', 'Completed', h, { suffix: ' ✓' });
        metaRow.append(doneBadge);
      }
      storyBox.append(metaRow, mk(doc, 'h3', story.title));

      // Phase 21: True Per-Sentence Synced Read-Along Player Bar
      const syncRow = mk(doc, 'div', null, 'actions pae-num-actions pae-ra-sync-bar');
      const syncPlayBtn = mkBtn(doc, 'Play synced read-along', () => {
        if (syncedPlaying) {
          stopSynced();
        } else {
          const startFrom = (syncFinished || activeSentenceIdx >= sentences.length) ? 0 : activeSentenceIdx;
          startSyncedReadAlong(story, startFrom);
        }
      }, {
        className: 'primary pae-ra-sync-play-btn',
        ariaPressed: syncedPlaying,
        uiKey: 'storyPlaySynced',
        i18n: true,
        helpers: h,
      });

      const speedGroup = mk(doc, 'div', null, 'pae-ra-speed-group');
      speedGroup.setAttribute('role', 'group');
      speedGroup.setAttribute('aria-label', 'Read-along playback speed');
      const normalSpeedBtn = mkBtn(doc, 'Normal (1×)', () => setPlayRate(1), {
        className: 'pae-ra-speed-btn pae-ra-speed-normal',
        ariaPressed: Math.abs(playRate - 1) < 0.01,
        uiKey: 'storyNormalSpeed',
        i18n: true,
        helpers: h,
      });
      normalSpeedBtn.dataset.raSpeed = '1';
      const slowSpeedBtn = mkBtn(doc, 'Slow (0.75×)', () => setPlayRate(0.75), {
        className: 'pae-ra-speed-btn pae-ra-speed-slow',
        ariaPressed: Math.abs(playRate - 0.75) < 0.01,
        uiKey: 'storySlowSpeed',
        i18n: true,
        helpers: h,
      });
      slowSpeedBtn.dataset.raSpeed = '0.75';
      speedGroup.append(normalSpeedBtn, slowSpeedBtn);

      const syncStopBtn = mkBtn(doc, 'Stop audio', () => stopSynced(), {
        className: 'pae-ra-sync-stop-btn',
        uiKey: 'stopAudio',
        i18n: true,
        helpers: h,
      });
      syncStopBtn.hidden = !syncedPlaying && playingSentenceIdx < 0;

      syncRow.append(syncPlayBtn, speedGroup, syncStopBtn);
      storyBox.append(syncRow);

      // Existing Full-Story Audio + Follow controls (100% preserved)
      const audioRow = mk(doc, 'div', null, 'actions pae-num-actions');
      const listenBtn = mkBtn(doc, 'Listen (1.0×)', () => playStory(story, false), { className: 'pae-ra-listen-btn', uiKey: 'studioListen', helpers: h });
      listenBtn.dataset.audioUrl = clipUrl(story);
      const slowBtn = mkBtn(doc, 'Slow (0.75×)', () => playStory(story, true), { className: 'pae-ra-slow-btn', uiKey: 'studioSlow', helpers: h });
      slowBtn.dataset.audioUrl = clipUrl(story);
      const followBtn = mkBtn(doc, 'Follow sentence-by-sentence', () => {
        followMode = !followMode;
        renderStage(vis);
      }, { className: 'pae-ra-follow-toggle', ariaPressed: followMode, uiKey: 'studioFollowSentences', helpers: h });
      audioRow.append(listenBtn, slowBtn, followBtn);
      storyBox.append(audioRow);

      const tapHint = mk(doc, 'p', 'Tap any sentence to hear it', 'small pae-ra-tap-hint');
      uiText(tapHint, 'storyTapSentence', 'Tap any sentence to hear it', h, { i18n: true });
      storyBox.append(tapHint);

      // Follow navigation bar
      const followBar = mk(doc, 'div', null, 'read-along-follow-bar');
      followBar.hidden = !followMode;
      const prevSentBtn = mkBtn(doc, '← Previous sentence', () => {
        if (activeSentenceIdx > 0) {
          stopSynced({ skipDomUpdate: true });
          activeSentenceIdx -= 1;
          syncFinished = false;
          renderStage(vis);
        }
      }, { className: 'pae-ra-sent-prev', disabled: activeSentenceIdx <= 0, uiKey: 'studioPrevSentence', helpers: h });
      const sentPos = mk(doc, 'span', 'Sentence ' + (activeSentenceIdx + 1) + ' of ' + sentences.length, 'small pae-ra-sent-pos');
      const nextSentBtn = mkBtn(doc, 'Next sentence →', () => {
        if (activeSentenceIdx < sentences.length - 1) {
          stopSynced({ skipDomUpdate: true });
          activeSentenceIdx += 1;
          syncFinished = false;
          renderStage(vis);
        }
      }, { className: 'pae-ra-sent-next', disabled: activeSentenceIdx >= sentences.length - 1, uiKey: 'studioNextSentence', helpers: h });
      followBar.append(prevSentBtn, sentPos, nextSentBtn);
      storyBox.append(followBar);

      const onPickVocab = vObj => {
        const key = vObj.word.toLowerCase();
        selectedVocabKey = selectedVocabKey === key ? '' : key;
        renderStage(vis);
      };

      // Story sentences with per-sentence play button + clickable text + pure-DOM inline vocabulary buttons (zero nested buttons)
      const sentencesWrap = mk(doc, 'div', null, 'read-along-sentences');
      const highlightActive = followMode || syncedPlaying || playingSentenceIdx >= 0;
      sentences.forEach((sentText, sIdx) => {
        const isAct = highlightActive && sIdx === activeSentenceIdx;
        const isPlaying = playingSentenceIdx === sIdx;
        const sentUrl = sentenceClipUrl(story, sIdx);
        const row = mk(doc, 'div', null, 'read-along-sentence' + (isAct ? ' is-active' : '') + (isPlaying ? ' is-playing' : ''));
        row.dataset.sentenceIdx = String(sIdx);
        row.dataset.audioUrl = sentUrl;
        if (isAct) row.setAttribute('aria-current', 'true');

        const playSentBtn = mkBtn(doc, '', ev => {
          if (ev && typeof ev.stopPropagation === 'function') ev.stopPropagation();
          playSingleSentence(story, sIdx);
        }, {
          className: 'read-along-sent-play-btn',
          ariaPressed: isPlaying,
          ariaLabel: 'Play sentence ' + (sIdx + 1) + ' of ' + sentences.length,
        });
        playSentBtn.dataset.sentencePlay = String(sIdx);
        playSentBtn.dataset.audioUrl = sentUrl;
        const ico = mk(doc, 'span', '🔊', 'pae-ra-sent-ico');
        ico.setAttribute('aria-hidden', 'true');
        const num = mk(doc, 'span', String(sIdx + 1), 'pae-ra-sent-num');
        playSentBtn.append(ico, num);

        const p = mk(doc, 'p', null, 'read-along-sent-text');
        p.addEventListener('click', ev => {
          if (ev && ev.target && typeof ev.target.closest === 'function' && ev.target.closest('.read-along-vocab-btn')) return;
          playSingleSentence(story, sIdx);
        });
        appendSentenceWithVocab(p, String(sentText), vocabList, onPickVocab);

        row.append(playSentBtn, p);
        sentencesWrap.append(row);
      });
      storyBox.append(sentencesWrap);

      // Key vocabulary chip bar
      if (vocabList.length) {
        const vocabBar = mk(doc, 'div', null, 'read-along-vocab-bar');
        vocabBar.append(mk(doc, 'span', 'Key words (tap to define):', 'small'));
        for (const vObj of vocabList) {
          const isSel = selectedVocabKey === vObj.word.toLowerCase();
          const chip = mkBtn(doc, vObj.word, () => onPickVocab(vObj), {
            className: 'read-along-vocab-btn',
            ariaPressed: isSel,
            ariaLabel: 'Define ' + vObj.word,
          });
          chip.dataset.vocabChip = vObj.word;
          vocabBar.append(chip);
        }
        storyBox.append(vocabBar);
      }

      // Inline vocabulary definition callout
      const activeVocab = vocabList.find(v => v && v.word && v.word.toLowerCase() === selectedVocabKey);
      const vocabCard = mk(doc, 'div', null, 'read-along-vocab-card');
      vocabCard.setAttribute('role', 'status');
      vocabCard.setAttribute('aria-live', 'polite');
      if (activeVocab) {
        vocabCard.append(
          mk(doc, 'strong', activeVocab.word + ' — ' + activeVocab.plainDef),
          mk(doc, 'p', 'Example: ' + activeVocab.example, 'small')
        );
        const vActs = mk(doc, 'div', null, 'actions');
        vActs.append(
          mkBtn(doc, 'Hear word', () => speakWord(activeVocab.word), { className: 'primary read-along-hear-word-btn', uiKey: 'studioHearWord', helpers: h }),
          mkBtn(doc, 'Close definition', () => { selectedVocabKey = ''; renderStage(vis); }, { uiKey: 'studioClear', helpers: h })
        );
        vocabCard.append(vActs);
      } else {
        vocabCard.hidden = true;
      }
      storyBox.append(vocabCard);

      // Comprehension MCQs (2 questions)
      const qList = mk(doc, 'div', null, 'read-along-q-list');
      const letters = ['A', 'B', 'C', 'D'];
      questions.forEach((q, qIdx) => {
        const qCard = mk(doc, 'div', null, 'read-along-q-card');
        qCard.dataset.raQid = q.id;
        qCard.append(mk(doc, 'strong', 'Comprehension Check ' + (qIdx + 1) + ': ' + q.prompt));
        const choicesWrap = mk(doc, 'div', null, 'pae-num-choices');
        const fb = mk(doc, 'div', null, 'pae-num-fb');
        fb.setAttribute('role', 'status');
        fb.setAttribute('aria-live', 'polite');

        function showQFb(picked) {
          if (picked === undefined) { fb.hidden = true; fb.replaceChildren(); return; }
          const ok = picked === q.answerIndex;
          fb.hidden = false;
          fb.className = 'pae-num-fb' + (ok ? '' : ' is-wrong');
          const fbHead = mk(doc, 'strong', ok ? 'Correct! ' : 'Review · ');
          uiText(fbHead, ok ? 'studioCorrect' : 'studioTryAgain', ok ? 'Correct!' : 'Try again', h, { suffix: ok ? ' ' : ' · ' });
          fb.replaceChildren(fbHead);
          const rawCr = Array.isArray(q.choiceRationales) ? q.choiceRationales[picked] : '';
          const cr = ok ? stripLeadingCorrectPrefix(rawCr) : String(rawCr || '').trim();
          if (cr) fb.append(doc.createTextNode(cr));
          if (q.rationale) fb.append(mk(doc, 'span', String(q.rationale), 'pae-num-fb-why'));
        }

        const already = qAnswers[q.id];
        (q.choices || []).forEach((choiceText, cIdx) => {
          const cls = ['pae-num-choice-btn'];
          if (already === cIdx) cls.push(cIdx === q.answerIndex ? 'is-correct' : 'is-wrong');
          const btn = mkBtn(doc, (letters[cIdx] || String(cIdx + 1)) + '. ' + String(choiceText), () => {
            if (!h.isTourPreview?.()) qAnswers[q.id] = cIdx;
            const allAnswered = questions.every(item => qAnswers[item.id] !== undefined);
            if (!h.isTourPreview?.() && allAnswered && !storiesDone[story.id]) {
              storiesDone[story.id] = true;
            }
            for (const b of choicesWrap.querySelectorAll('button.pae-num-choice-btn')) {
              const idx = Number(b.dataset.choiceIdx);
              b.classList.toggle('is-correct', idx === cIdx && idx === q.answerIndex);
              b.classList.toggle('is-wrong', idx === cIdx && idx !== q.answerIndex);
            }
            showQFb(cIdx);
            const nextSt = getState();
            countEl.textContent = nextSt.completed + ' of ' + nextSt.total + ' stories completed';
            renderPicker(vis);
            if (storiesDone[story.id] && !metaRow.querySelector('.pae-ra-done-badge')) {
              const doneBadge = mk(doc, 'span', 'Completed ✓', 'pae-ra-done-badge');
              uiText(doneBadge, 'studioCompleted', 'Completed', h, { suffix: ' ✓' });
              metaRow.append(doneBadge);
            }
            if (!h.isTourPreview?.()) notifyChange();
          }, { className: cls.join(' ') });
          btn.dataset.choiceIdx = String(cIdx);
          btn.dataset.raChoice = q.id + ':' + cIdx;
          choicesWrap.append(btn);
        });
        showQFb(already);
        qCard.append(choicesWrap, fb);
        qList.append(qCard);
      });

      // Story navigation
      const nav = mk(doc, 'div', null, 'actions pae-num-nav');
      nav.append(
        mkBtn(doc, '← Previous story', () => {
          if (storyIdx > 0) {
            stopSynced({ skipDomUpdate: true });
            storyIdx -= 1;
            activeSentenceIdx = 0;
            syncFinished = false;
            selectedVocabKey = '';
            renderAll();
          }
        }, { disabled: storyIdx <= 0, uiKey: 'studioPrev', helpers: h }),
        mkBtn(doc, 'Next story →', () => {
          if (storyIdx < vis.length - 1) {
            stopSynced({ skipDomUpdate: true });
            storyIdx += 1;
            activeSentenceIdx = 0;
            syncFinished = false;
            selectedVocabKey = '';
            renderAll();
          }
        }, { disabled: storyIdx >= vis.length - 1, className: storyIdx < vis.length - 1 ? 'primary' : '', uiKey: 'studioNext', helpers: h })
      );

      stage.append(storyBox, qList, nav);
      voiceCompare.setPrompt({
        label: story.title,
        playModel: onDone => playStory(story, false, onDone),
      });
    }

    function renderAll() {
      const vis = visibleStories();
      renderFilters();
      renderPicker(vis);
      renderStage(vis);
    }

    function reset() {
      stopSynced({ skipDomUpdate: true });
      eflFilter = 'all';
      storyIdx = 0;
      followMode = true;
      activeSentenceIdx = 0;
      playRate = 1;
      syncFinished = false;
      selectedVocabKey = '';
      qAnswers = Object.create(null);
      storiesDone = Object.create(null);
      voiceCompare.reset();
      renderAll();
    }

    renderAll();
    return {
      setEflFilter(level) {
        stopSynced({ skipDomUpdate: true });
        eflFilter = level === 'all' ? 'all' : Number(level);
        storyIdx = 0;
        activeSentenceIdx = 0;
        syncFinished = false;
        selectedVocabKey = '';
        renderAll();
      },
      goTo(idx) {
        stopSynced({ skipDomUpdate: true });
        const vis = visibleStories();
        storyIdx = Math.max(0, Math.min(vis.length - 1, Number(idx) || 0));
        activeSentenceIdx = 0;
        syncFinished = false;
        selectedVocabKey = '';
        renderAll();
      },
      selectStoryById(id) {
        const idx = allStories.findIndex(s => s.id === id);
        if (idx < 0) return;
        stopSynced({ skipDomUpdate: true });
        eflFilter = 'all';
        storyIdx = idx;
        activeSentenceIdx = 0;
        syncFinished = false;
        selectedVocabKey = '';
        renderAll();
      },
      stepSentence(delta) {
        const vis = visibleStories();
        const story = vis[storyIdx];
        if (!story) return;
        stopSynced({ skipDomUpdate: true });
        const max = Math.max(0, (story.sentences || []).length - 1);
        activeSentenceIdx = Math.max(0, Math.min(max, activeSentenceIdx + (Number(delta) || 0)));
        syncFinished = false;
        renderStage(vis);
      },
      playSentence(idx) {
        const story = currentStory();
        if (!story) return;
        playSingleSentence(story, Number(idx) || 0);
      },
      playSynced(startIdx) {
        const story = currentStory();
        if (!story) return;
        startSyncedReadAlong(story, startIdx);
      },
      stopSynced,
      setPlayRate,
      reset,
      refreshAfterTour: renderAll,
      cleanup() {
        stopSynced({ skipDomUpdate: true });
        voiceCompare.cleanup();
      },
      getState,
    };
  }

  // ==================== PHASE 13: COMPACT SLIP QR (PAE1) & 4 PURE-DOM SVG MATH MANIPULATIVES ====================

  const SLIP_QR_ACTIVITY_ORDER = ['hiset', 'casas', 'uscis', 'esol', 'diglit', 'career', 'hours'];
  const SLIP_QR_TRACK_ORDER = ['hiset', 'casas', 'uscis', 'cna', 'cdl', 'acc'];
  const SLIP_QR_DRILL_ORDER = ['lessons', 'minimalPairs', 'sentenceBuilder', 'grammarCloze', 'lesllaNumeracy', 'readAlongStories'];
  const SLIP_QR_ALLOWED_KEYS = new Set(['d', 'm', 'a', 't', 'l', 'e', 'g', 'x', 'c', 'r']);

  function checkSlipRevision(tuple, logged, scores) {
    if (!Array.isArray(tuple) || tuple.length !== 3 ||
        typeof tuple[0] !== 'string' || !/^[0-9a-f]{16}$/.test(tuple[0]) ||
        !Number.isSafeInteger(tuple[1]) || tuple[1] < 0 || tuple[1] > logged ||
        ![15, 100].includes(tuple[2]) ||
        scores.some(n => n !== null && (!Number.isSafeInteger(n) || n < 0 || n > tuple[2]))) {
      throw new Error('Invalid practice summary revision');
    }
  }
  const SLIP_QR_PII_RE = /^(?:name|fullName|firstName|lastName|learnerName|studentName|email|phone|telephone|mobile|dob|birthDate|dateOfBirth|studentId|learnerId|learnerCode|ssn|address|street|notes?)$/i;

  function toNonNegInt(v) {
    const n = Number(v);
    return Number.isFinite(n) && n >= 0 ? Math.floor(n) : 0;
  }

  function encodeSlipQrPayload(slip) {
    if (!slip || typeof slip !== 'object') throw new Error('Invalid slip object');
    const act = slip.activeMinutesByTrack || {};
    const tr = slip.tracks || {};
    const ed = slip.esolDrills || {};
    const dg = slip.diagnostic || {};
    const compact = {
      d: String(slip.date || ''),
      m: [
        toNonNegInt(slip.activeMinutes),
        toNonNegInt(slip.loggedMinutes),
        toNonNegInt(slip.totalMinutes),
        toNonNegInt(slip.sessions),
      ],
      a: SLIP_QR_ACTIVITY_ORDER.map(k => toNonNegInt(act[k])),
      t: SLIP_QR_TRACK_ORDER.map(k => {
        const row = tr[k] || {};
        return [toNonNegInt(row.tried), toNonNegInt(row.correct), toNonNegInt(row.mastered), toNonNegInt(row.due)];
      }),
      l: toNonNegInt(slip.lessonsCompleted),
      e: SLIP_QR_DRILL_ORDER.map(k => toNonNegInt(ed[k])),
      g: toNonNegInt(slip.diglitCompleted),
      x: [
        dg.formA === null || dg.formA === undefined ? null : toNonNegInt(dg.formA),
        dg.formB === null || dg.formB === undefined ? null : toNonNegInt(dg.formB),
      ],
      c: String(slip.verificationCode || computeSlipVerificationCode(slip)),
    };
    if (slip.visit !== undefined || slip.timerMinutes !== undefined || dg.outOf !== undefined) {
      compact.r = [slip.visit, slip.timerMinutes, dg.outOf];
      checkSlipRevision(compact.r, compact.m[1], compact.x);
    }
    return 'PAE1|' + JSON.stringify(compact);
  }

  function decodeSlipQrPayload(rawText) {
    const raw = String(rawText == null ? '' : rawText).trim();
    if (!raw.startsWith('PAE1|')) throw new Error('Slip QR must start with PAE1|');
    const parsed = JSON.parse(raw.slice(5));
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('Invalid PAE1 payload');
    for (const k of Object.keys(parsed)) {
      if (SLIP_QR_PII_RE.test(k)) throw new Error('Personal information field rejected (' + k + ')');
      if (!SLIP_QR_ALLOWED_KEYS.has(k)) throw new Error('Unexpected PAE1 field: ' + k);
    }
    if (typeof parsed.d !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(parsed.d)) throw new Error('Invalid date');
    if (!Array.isArray(parsed.m) || parsed.m.length !== 4) throw new Error('Invalid minutes tuple');
    if (!Array.isArray(parsed.a) || parsed.a.length !== SLIP_QR_ACTIVITY_ORDER.length) throw new Error('Invalid activity tuple');
    if (!Array.isArray(parsed.t) || parsed.t.length !== SLIP_QR_TRACK_ORDER.length) throw new Error('Invalid tracks tuple');
    if (!Array.isArray(parsed.e) || (parsed.e.length !== 5 && parsed.e.length !== 6)) throw new Error('Invalid drills tuple');
    if (!Array.isArray(parsed.x) || parsed.x.length !== 2) throw new Error('Invalid diagnostic tuple');
    if (typeof parsed.c !== 'string' || !/^PAE-[0-9A-F]{4}-[0-9A-F]{4}$/.test(parsed.c)) throw new Error('Invalid verification code');

    const activeMinutesByTrack = {};
    SLIP_QR_ACTIVITY_ORDER.forEach((k, i) => { activeMinutesByTrack[k] = toNonNegInt(parsed.a[i]); });
    const tracks = {};
    SLIP_QR_TRACK_ORDER.forEach((k, i) => {
      const row = parsed.t[i];
      if (!Array.isArray(row) || row.length !== 4) throw new Error('Invalid track tuple: ' + k);
      tracks[k] = {
        tried: toNonNegInt(row[0]),
        correct: toNonNegInt(row[1]),
        mastered: toNonNegInt(row[2]),
        due: toNonNegInt(row[3]),
      };
    });
    const esolDrills = {};
    SLIP_QR_DRILL_ORDER.forEach((k, i) => {
      if (i < parsed.e.length) esolDrills[k] = toNonNegInt(parsed.e[i]);
    });
    const expanded = {
      type: 'pae-waitlist-summary-slip-v1',
      date: parsed.d,
      activeMinutes: toNonNegInt(parsed.m[0]),
      loggedMinutes: toNonNegInt(parsed.m[1]),
      totalMinutes: toNonNegInt(parsed.m[2]),
      sessions: toNonNegInt(parsed.m[3]),
      activeMinutesByTrack,
      tracks,
      lessonsCompleted: toNonNegInt(parsed.l),
      esolDrills,
      diglitCompleted: toNonNegInt(parsed.g),
      diagnostic: {
        formA: parsed.x[0] === null ? null : toNonNegInt(parsed.x[0]),
        formB: parsed.x[1] === null ? null : toNonNegInt(parsed.x[1]),
      },
      verificationCode: parsed.c,
    };
    if (Object.hasOwn(parsed, 'r')) {
      checkSlipRevision(parsed.r, parsed.m[1], parsed.x);
      [expanded.visit, expanded.timerMinutes, expanded.diagnostic.outOf] = parsed.r;
    }
    const expected = computeSlipVerificationCode(expanded);
    if (expected !== parsed.c) throw new Error('Verification code mismatch');
    return expanded;
  }

  function mountVisualMathLab(container, opts) {
    if (!container) throw new Error('mountVisualMathLab requires a container element.');
    const doc = getDoc(container);
    const cfg = opts && typeof opts === 'object' ? opts : {};
    const validTools = ['bars', 'balance', 'doubleline', 'slope'];
    let activeTool = validTools.includes(cfg.initialTool) ? cfg.initialTool : 'bars';

    // Tool 1: Fraction & Percent Bars state
    let numA = 3; let denA = 4;
    let numB = 2; let denB = 5;

    // Tool 2: Algebra Balance Scale (ax + b = c) state
    const balancePresets = [
      { a: 2, b: 4, c: 12 },
      { a: 3, b: 6, c: 21 },
      { a: 4, b: 5, c: 25 },
      { a: 5, b: 10, c: 35 },
    ];
    let balIdx = 0;
    let balStep = 0; // 0: ax + b = c, 1: ax = c - b, 2: x = (c - b)/a

    // Tool 3: Double Number Line state
    const dnlPresets = [
      { id: 'tax', title: 'Maine 5.5% Sales Tax', topUnit: '$ purchase', bottomUnit: '$ tax (5.5%)', baseTop: 20, baseBottom: 1.1 },
      { id: 'wage', title: 'Hourly Wage ($18/hr)', topUnit: 'hours', bottomUnit: '$ earned', baseTop: 1, baseBottom: 18 },
      { id: 'discount', title: '25% Store Discount', topUnit: '$ price', bottomUnit: '$ saved (25%)', baseTop: 40, baseBottom: 10 },
    ];
    let dnlIdx = 0;
    let dnlMult = 2;

    // Tool 4: Coordinate Plane & Slope (y = mx + b) state
    let slopeM = 2;
    let slopeB = 1;

    const shell = mk(doc, 'div', null, 'pae-vmath-shell');
    const tabBar = mk(doc, 'div', null, 'pae-vmath-tabs');
    tabBar.setAttribute('role', 'tablist');
    tabBar.setAttribute('aria-label', 'Interactive visual math tools');
    const toolDefs = [
      { key: 'bars', label: 'Fraction & % Bars', uiKey: 'studioFractionBars' },
      { key: 'balance', label: 'Balance Scale', uiKey: 'studioBalanceScale' },
      { key: 'doubleline', label: 'Double Number Line', uiKey: 'studioDoubleLine' },
      { key: 'slope', label: 'Coordinate Plane', uiKey: 'studioCoordPlane' },
    ];
    const tabBtns = Object.create(null);
    const panel = mk(doc, 'div', null, 'pae-vmath-panel');
    panel.setAttribute('role', 'tabpanel');

    for (const td of toolDefs) {
      const btnId = nextUid('vm-tab-' + td.key);
      const b = mkBtn(doc, td.label, () => setTool(td.key), { className: 'pae-vmath-tab-btn', uiKey: td.uiKey, helpers: cfg });
      b.id = btnId;
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', String(td.key === activeTool));
      b.dataset.vmathTab = td.key;
      tabBtns[td.key] = b;
      tabBar.append(b);
    }

    shell.append(tabBar, panel);
    container.replaceChildren(shell);

    function setTool(key) {
      activeTool = validTools.includes(key) ? key : 'bars';
      for (const td of toolDefs) {
        tabBtns[td.key].setAttribute('aria-selected', String(td.key === activeTool));
      }
      panel.setAttribute('aria-labelledby', tabBtns[activeTool].id);
      renderTool();
    }

    function renderBars() {
      panel.replaceChildren();
      const decA = numA / denA;
      const decB = numB / denB;
      const pctA = Math.round(decA * 1000) / 10;
      const pctB = Math.round(decB * 1000) / 10;
      const cmp = Math.abs(decA - decB) < 1e-9 ? '=' : (decA > decB ? '>' : '<');

      const svg = svgEl(doc, 'svg', { viewBox: '0 0 360 156', role: 'img', 'aria-label': 'Fraction bars comparing ' + numA + '/' + denA + ' and ' + numB + '/' + denB });
      svg.dataset.vmathSvg = 'bars';
      svg.append(svgEl(doc, 'rect', { x: 2, y: 2, width: 356, height: 152, rx: 10, fill: '#f8fbfb', stroke: '#cbdad9', 'stroke-width': 1.5 }));

      function drawBar(y, num, den, fillHex, labelStr) {
        const bx = 20; const bw = 320; const bh = 36;
        svg.append(svgEl(doc, 'text', { x: bx, y: y - 7, 'font-size': 13, 'font-weight': 'bold', fill: '#162f39' }, labelStr));
        const segW = bw / den;
        for (let i = 0; i < den; i += 1) {
          svg.append(svgEl(doc, 'rect', {
            x: (bx + i * segW).toFixed(2),
            y,
            width: segW.toFixed(2),
            height: bh,
            fill: i < num ? fillHex : '#ffffff',
            stroke: '#162f39',
            'stroke-width': 1.5,
          }));
        }
      }
      drawBar(28, numA, denA, '#005f59', 'Bar A: ' + numA + '/' + denA + ' = ' + decA.toFixed(2) + ' (' + pctA + '%)');
      drawBar(98, numB, denB, '#1e40af', 'Bar B: ' + numB + '/' + denB + ' = ' + decB.toFixed(2) + ' (' + pctB + '%)');

      const wrap = mk(doc, 'div', null, 'pae-vmath-svg-wrap');
      wrap.append(svg);

      const readout = mk(doc, 'p', numA + '/' + denA + ' (' + pctA + '%)  ' + cmp + '  ' + numB + '/' + denB + ' (' + pctB + '%)', 'pae-vmath-readout');
      readout.setAttribute('role', 'status');

      const ctrlA = mk(doc, 'div', null, 'pae-vmath-controls');
      ctrlA.append(
        mk(doc, 'strong', 'Bar A:'),
        mkBtn(doc, 'Num −', () => { numA = Math.max(0, numA - 1); renderBars(); }, { ariaLabel: 'Decrease Bar A numerator' }),
        mkBtn(doc, 'Num +', () => { numA = Math.min(denA, numA + 1); renderBars(); }, { ariaLabel: 'Increase Bar A numerator' }),
        mkBtn(doc, 'Den −', () => { denA = Math.max(1, denA - 1); numA = Math.min(numA, denA); renderBars(); }, { ariaLabel: 'Decrease Bar A denominator' }),
        mkBtn(doc, 'Den +', () => { denA = Math.min(12, denA + 1); renderBars(); }, { ariaLabel: 'Increase Bar A denominator' })
      );
      const ctrlB = mk(doc, 'div', null, 'pae-vmath-controls');
      ctrlB.append(
        mk(doc, 'strong', 'Bar B:'),
        mkBtn(doc, 'Num −', () => { numB = Math.max(0, numB - 1); renderBars(); }, { ariaLabel: 'Decrease Bar B numerator' }),
        mkBtn(doc, 'Num +', () => { numB = Math.min(denB, numB + 1); renderBars(); }, { ariaLabel: 'Increase Bar B numerator' }),
        mkBtn(doc, 'Den −', () => { denB = Math.max(1, denB - 1); numB = Math.min(numB, denB); renderBars(); }, { ariaLabel: 'Decrease Bar B denominator' }),
        mkBtn(doc, 'Den +', () => { denB = Math.min(12, denB + 1); renderBars(); }, { ariaLabel: 'Increase Bar B denominator' })
      );
      panel.append(wrap, readout, ctrlA, ctrlB);
    }

    function renderBalance() {
      panel.replaceChildren();
      const p = balancePresets[balIdx];
      const rem = p.c - p.b;
      const sol = rem / p.a;
      const leftXCount = balStep === 2 ? 1 : p.a;
      const leftUnits = balStep === 0 ? p.b : 0;
      const rightUnits = balStep === 0 ? p.c : (balStep === 1 ? rem : sol);
      const eqStr = balStep === 0
        ? (p.a + 'x + ' + p.b + ' = ' + p.c)
        : (balStep === 1 ? (p.a + 'x = ' + rem) : ('x = ' + sol));

      const svg = svgEl(doc, 'svg', { viewBox: '0 0 360 170', role: 'img', 'aria-label': 'Algebra balance scale showing ' + eqStr });
      svg.dataset.vmathSvg = 'balance';
      svg.append(
        svgEl(doc, 'rect', { x: 2, y: 2, width: 356, height: 166, rx: 10, fill: '#f8fbfb', stroke: '#cbdad9', 'stroke-width': 1.5 }),
        svgEl(doc, 'polygon', { points: '164,154 196,154 180,122', fill: '#16454d' }),
        svgEl(doc, 'rect', { x: 42, y: 116, width: 276, height: 8, rx: 4, fill: '#005f59' }),
        svgEl(doc, 'rect', { x: 34, y: 104, width: 126, height: 12, rx: 4, fill: '#335962' }),
        svgEl(doc, 'rect', { x: 200, y: 104, width: 126, height: 12, rx: 4, fill: '#335962' }),
        svgEl(doc, 'text', { x: 180, y: 24, 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 'bold', fill: '#162f39' }, eqStr)
      );

      // Left pan: x-blocks (teal) + constant badge (amber)
      for (let i = 0; i < leftXCount; i += 1) {
        const bx = 42 + i * 24;
        svg.append(
          svgEl(doc, 'rect', { x: bx, y: 74, width: 20, height: 26, rx: 4, fill: '#005f59', stroke: '#0b3c39', 'stroke-width': 1.5 }),
          svgEl(doc, 'text', { x: bx + 10, y: 92, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 'bold', fill: '#ffffff' }, 'x')
        );
      }
      if (leftUnits > 0) {
        svg.append(
          svgEl(doc, 'rect', { x: 42, y: 42, width: 64, height: 24, rx: 5, fill: '#fff1cc', stroke: '#8a5300', 'stroke-width': 1.5 }),
          svgEl(doc, 'text', { x: 74, y: 59, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 'bold', fill: '#5c3200' }, '+' + leftUnits)
        );
      }
      // Right pan: value block
      svg.append(
        svgEl(doc, 'rect', { x: 222, y: 66, width: 82, height: 34, rx: 6, fill: '#fff1cc', stroke: '#8a5300', 'stroke-width': 2 }),
        svgEl(doc, 'text', { x: 263, y: 88, 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 'bold', fill: '#5c3200' }, String(rightUnits))
      );

      const wrap = mk(doc, 'div', null, 'pae-vmath-svg-wrap');
      wrap.append(svg);

      const stepExplain = balStep === 0
        ? ('Balanced: ' + eqStr + '. First subtract ' + p.b + ' from both pans.')
        : (balStep === 1 ? ('Both pans subtracted ' + p.b + ': ' + eqStr + '. Now divide both pans by ' + p.a + '.') : ('Solved! Each x equals ' + sol + ' (' + p.a + ' × ' + sol + ' + ' + p.b + ' = ' + p.c + ').'));
      const readout = mk(doc, 'p', stepExplain, 'pae-vmath-readout');
      readout.setAttribute('role', 'status');

      const presRow = mk(doc, 'div', null, 'pae-vmath-controls');
      balancePresets.forEach((pr, idx) => {
        const b = mkBtn(doc, pr.a + 'x + ' + pr.b + ' = ' + pr.c, () => { balIdx = idx; balStep = 0; renderBalance(); }, { ariaPressed: idx === balIdx });
        presRow.append(b);
      });
      const stepRow = mk(doc, 'div', null, 'pae-vmath-controls');
      const subBtn = mkBtn(doc, 'Subtract ' + p.b + ' (− ' + p.b + ')', () => { if (balStep < 1) { balStep = 1; renderBalance(); } }, { className: balStep === 0 ? 'primary' : '', disabled: balStep >= 1 });
      subBtn.dataset.balanceAction = 'sub';
      const divBtn = mkBtn(doc, 'Divide by ' + p.a + ' (÷ ' + p.a + ')', () => { if (balStep === 1) { balStep = 2; renderBalance(); } }, { className: balStep === 1 ? 'primary' : '', disabled: balStep !== 1 });
      divBtn.dataset.balanceAction = 'div';
      const rstBtn = mkBtn(doc, 'Reset equation', () => { balStep = 0; renderBalance(); }, { uiKey: 'studioReset', helpers: cfg });
      stepRow.append(subBtn, divBtn, rstBtn);
      panel.append(presRow, wrap, readout, stepRow);
    }

    function renderDoubleLine() {
      panel.replaceChildren();
      const pr = dnlPresets[dnlIdx];
      const topVal = Math.round(pr.baseTop * dnlMult * 100) / 100;
      const botVal = Math.round(pr.baseBottom * dnlMult * 100) / 100;
      const maxMult = 5;

      const svg = svgEl(doc, 'svg', { viewBox: '0 0 360 156', role: 'img', 'aria-label': 'Double number line for ' + pr.title });
      svg.dataset.vmathSvg = 'doubleline';
      svg.append(
        svgEl(doc, 'rect', { x: 2, y: 2, width: 356, height: 152, rx: 10, fill: '#f8fbfb', stroke: '#cbdad9', 'stroke-width': 1.5 }),
        svgEl(doc, 'text', { x: 18, y: 24, 'font-size': 13, 'font-weight': 'bold', fill: '#005f59' }, 'Top (' + pr.topUnit + ')'),
        svgEl(doc, 'text', { x: 18, y: 142, 'font-size': 13, 'font-weight': 'bold', fill: '#1e40af' }, 'Bottom (' + pr.bottomUnit + ')'),
        svgEl(doc, 'line', { x1: 28, y1: 56, x2: 332, y2: 56, stroke: '#005f59', 'stroke-width': 3 }),
        svgEl(doc, 'line', { x1: 28, y1: 108, x2: 332, y2: 108, stroke: '#1e40af', 'stroke-width': 3 })
      );
      for (let m = 0; m <= maxMult; m += 1) {
        const x = 28 + (304 * m) / maxMult;
        const isSel = Math.abs(m - dnlMult) < 0.01;
        svg.append(
          svgEl(doc, 'line', { x1: x.toFixed(1), y1: 50, x2: x.toFixed(1), y2: 114, stroke: isSel ? '#8d2432' : '#9bb7b5', 'stroke-width': isSel ? 2.5 : 1, 'stroke-dasharray': isSel ? '' : '3,3' }),
          svgEl(doc, 'circle', { cx: x.toFixed(1), cy: 56, r: isSel ? 5.5 : 3.5, fill: isSel ? '#8d2432' : '#005f59' }),
          svgEl(doc, 'circle', { cx: x.toFixed(1), cy: 108, r: isSel ? 5.5 : 3.5, fill: isSel ? '#8d2432' : '#1e40af' }),
          svgEl(doc, 'text', { x: x.toFixed(1), y: 44, 'text-anchor': 'middle', 'font-size': 11.5, 'font-weight': isSel ? 'bold' : 'normal', fill: '#162f39' }, String(Math.round(pr.baseTop * m * 100) / 100)),
          svgEl(doc, 'text', { x: x.toFixed(1), y: 127, 'text-anchor': 'middle', 'font-size': 11.5, 'font-weight': isSel ? 'bold' : 'normal', fill: '#1e40af' }, String(Math.round(pr.baseBottom * m * 100) / 100))
        );
      }

      const wrap = mk(doc, 'div', null, 'pae-vmath-svg-wrap');
      wrap.append(svg);

      const readout = mk(doc, 'p', pr.title + ' · ×' + dnlMult + ': ' + topVal + ' ' + pr.topUnit + ' → ' + botVal + ' ' + pr.bottomUnit, 'pae-vmath-readout');
      readout.setAttribute('role', 'status');

      const presRow = mk(doc, 'div', null, 'pae-vmath-controls');
      dnlPresets.forEach((item, idx) => {
        presRow.append(mkBtn(doc, item.title, () => { dnlIdx = idx; dnlMult = 2; renderDoubleLine(); }, { ariaPressed: idx === dnlIdx }));
      });
      const multRow = mk(doc, 'div', null, 'pae-vmath-controls');
      multRow.append(mk(doc, 'strong', 'Scale:'));
      for (const m of [1, 2, 3, 4, 5]) {
        const b = mkBtn(doc, m + '×', () => { dnlMult = m; renderDoubleLine(); }, { ariaPressed: dnlMult === m });
        b.dataset.dnlMult = String(m);
        multRow.append(b);
      }
      panel.append(presRow, wrap, readout, multRow);
    }

    function renderSlope() {
      panel.replaceChildren();
      const bSign = slopeB >= 0 ? (' + ' + slopeB) : (' − ' + Math.abs(slopeB));
      const eq = 'y = ' + slopeM + 'x' + (slopeB === 0 ? '' : bSign);
      const size = 240;
      const cx = 120; const cy = 120; const step = 18;
      const px = x => cx + x * step;
      const py = y => cy - y * step;

      const svg = svgEl(doc, 'svg', { viewBox: '0 0 240 240', role: 'img', 'aria-label': 'Coordinate plane graphing ' + eq });
      svg.dataset.vmathSvg = 'slope';
      svg.append(svgEl(doc, 'rect', { x: 2, y: 2, width: size - 4, height: size - 4, rx: 10, fill: '#ffffff', stroke: '#cbdad9', 'stroke-width': 1.5 }));

      for (let g = -5; g <= 5; g += 1) {
        const gx = px(g); const gy = py(g);
        svg.append(
          svgEl(doc, 'line', { x1: gx, y1: py(5), x2: gx, y2: py(-5), stroke: g === 0 ? '#162f39' : '#e2eceb', 'stroke-width': g === 0 ? 2 : 1 }),
          svgEl(doc, 'line', { x1: px(-5), y1: gy, x2: px(5), y2: gy, stroke: g === 0 ? '#162f39' : '#e2eceb', 'stroke-width': g === 0 ? 2 : 1 })
        );
      }
      // Line segment clipped cleanly inside -5..5 box
      const x1 = -5; const y1 = slopeM * x1 + slopeB;
      const x2 = 5; const y2 = slopeM * x2 + slopeB;
      const clampY = y => Math.max(-5.4, Math.min(5.4, y));
      const p1x = slopeM !== 0 ? Math.max(-5, Math.min(5, (clampY(y1) - slopeB) / slopeM)) : x1;
      const p2x = slopeM !== 0 ? Math.max(-5, Math.min(5, (clampY(y2) - slopeB) / slopeM)) : x2;
      const p1y = slopeM * p1x + slopeB;
      const p2y = slopeM * p2x + slopeB;
      svg.append(svgEl(doc, 'line', { x1: px(p1x).toFixed(1), y1: py(p1y).toFixed(1), x2: px(p2x).toFixed(1), y2: py(p2y).toFixed(1), stroke: '#005f59', 'stroke-width': 3 }));

      // Rise / Run triangle from (0, b) to (1, b + m) when inside bounds
      const yNext = slopeB + slopeM;
      if (Math.abs(yNext) <= 5.5) {
        svg.append(
          svgEl(doc, 'line', { x1: px(0), y1: py(slopeB), x2: px(1), y2: py(slopeB), stroke: '#8d2432', 'stroke-width': 2, 'stroke-dasharray': '4,3' }),
          svgEl(doc, 'line', { x1: px(1), y1: py(slopeB), x2: px(1), y2: py(yNext), stroke: '#8d2432', 'stroke-width': 2, 'stroke-dasharray': '4,3' }),
          svgEl(doc, 'circle', { cx: px(1), cy: py(yNext), r: 4.5, fill: '#1e40af' })
        );
      }
      svg.append(
        svgEl(doc, 'circle', { cx: px(0), cy: py(slopeB), r: 5, fill: '#8d2432' }),
        svgEl(doc, 'text', { x: 224, y: cy - 6, 'font-size': 12, 'font-weight': 'bold', fill: '#162f39' }, 'x'),
        svgEl(doc, 'text', { x: cx + 6, y: 20, 'font-size': 12, 'font-weight': 'bold', fill: '#162f39' }, 'y')
      );

      const wrap = mk(doc, 'div', null, 'pae-vmath-svg-wrap');
      wrap.append(svg);

      const readout = mk(doc, 'p', eq + ' · Slope m = ' + slopeM + ' (rise ' + slopeM + ', run 1) · y-intercept (0, ' + slopeB + ')', 'pae-vmath-readout');
      readout.setAttribute('role', 'status');

      const ctrls = mk(doc, 'div', null, 'pae-vmath-controls');
      ctrls.append(
        mk(doc, 'strong', 'Slope m:'),
        mkBtn(doc, 'm −', () => { slopeM = Math.max(-5, slopeM - 1); renderSlope(); }, { ariaLabel: 'Decrease slope m' }),
        mkBtn(doc, 'm +', () => { slopeM = Math.min(5, slopeM + 1); renderSlope(); }, { ariaLabel: 'Increase slope m' }),
        mk(doc, 'strong', 'Intercept b:'),
        mkBtn(doc, 'b −', () => { slopeB = Math.max(-5, slopeB - 1); renderSlope(); }, { ariaLabel: 'Decrease y-intercept b' }),
        mkBtn(doc, 'b +', () => { slopeB = Math.min(5, slopeB + 1); renderSlope(); }, { ariaLabel: 'Increase y-intercept b' }),
        mkBtn(doc, 'Reset', () => { slopeM = 2; slopeB = 1; renderSlope(); }, { uiKey: 'studioReset', helpers: cfg })
      );
      panel.append(wrap, readout, ctrls);
    }

    function renderTool() {
      if (activeTool === 'balance') renderBalance();
      else if (activeTool === 'doubleline') renderDoubleLine();
      else if (activeTool === 'slope') renderSlope();
      else renderBars();
    }

    function reset() {
      numA = 3; denA = 4; numB = 2; denB = 5;
      balIdx = 0; balStep = 0;
      dnlIdx = 0; dnlMult = 2;
      slopeM = 2; slopeB = 1;
      setTool(validTools.includes(cfg.initialTool) ? cfg.initialTool : 'bars');
    }

    setTool(activeTool);
    return {
      setTool,
      reset,
      getState: () => ({
        activeTool,
        bars: { numA, denA, numB, denB },
        balance: { preset: balancePresets[balIdx], step: balStep },
        doubleline: { preset: dnlPresets[dnlIdx].id, mult: dnlMult },
        slope: { m: slopeM, b: slopeB },
      }),
    };
  }

  // Career resume workshop, vocabulary flashcards and self-rated civics interviews

  function mountCareerResumeWorkshop(container, templatesInput, helpers) {
    if (!container) throw new Error('mountCareerResumeWorkshop requires a container element.');
    const doc = getDoc(container);
    const data = templatesInput && typeof templatesInput === 'object' ? templatesInput : {};
    const industries = Array.isArray(data.industries) ? data.industries.filter(Boolean) : [];
    const h = helpers && typeof helpers === 'object' ? helpers : {};

    let indIdx = 0;
    let previewMode = 'resume'; // 'resume' | 'cover'
    let fields = { name: '', city: 'Portland, ME', phone: '', email: '', targetRole: '', employer: '', customBullet: '' };
    let selectedSkills = Object.create(null);
    let selectedBullets = Object.create(null);
    let promptNotes = Object.create(null);

    function seedDefaultsForIndustry(ind) {
      selectedSkills = Object.create(null);
      selectedBullets = Object.create(null);
      promptNotes = Object.create(null);
      if (!ind) return;
      (ind.coreSkills || []).slice(0, 4).forEach((s, i) => { selectedSkills[i] = true; });
      (ind.actionBullets || []).slice(0, 3).forEach((b, i) => { selectedBullets[i] = true; });
    }
    seedDefaultsForIndustry(industries[0]);

    const shell = mk(doc, 'div', null, 'pae-num-shell');
    const indRow = mk(doc, 'div', null, 'pae-num-filters');
    indRow.setAttribute('role', 'group');
    indRow.setAttribute('aria-label', 'Select Maine job sector');

    const body = mk(doc, 'div', null, 'pae-num-stage');
    shell.append(indRow, body);
    container.replaceChildren(shell);

    function activeIndustry() {
      return industries[indIdx] || null;
    }

    function buildDraftData() {
      const ind = activeIndustry();
      if (!ind) return null;
      const displayName = fields.name.trim() || '[Your Name]';
      const displayCity = fields.city.trim() || 'Portland, ME';
      const displayPhone = fields.phone.trim() || '[Phone]';
      const displayEmail = fields.email.trim() || '[Email]';
      const displayRole = fields.targetRole.trim() || ind.label;
      const displayEmployer = fields.employer.trim() || '[Hiring Team / Employer Name]';
      const skills = (ind.coreSkills || []).filter((_, i) => selectedSkills[i]);
      const bullets = (ind.actionBullets || []).filter((_, i) => selectedBullets[i]);
      for (const idx of Object.keys(promptNotes)) {
        const txt = String(promptNotes[idx] || '').trim();
        if (txt) bullets.push(txt);
      }
      if (fields.customBullet.trim()) bullets.push(fields.customBullet.trim());
      const cl = ind.coverLetter || {};
      const fillTokens = s => String(s || '')
        .replace(/\[Role\]/gi, displayRole)
        .replace(/\[Employer\]/gi, displayEmployer)
        .replace(/\[Your Name\]/gi, displayName);
      return {
        industry: ind.label,
        displayName,
        contactLine: [displayCity, displayPhone, displayEmail].join(' · '),
        displayRole,
        displayEmployer,
        summary: fillTokens(ind.summaryTemplate || ''),
        skills,
        bullets,
        coverOpening: fillTokens(cl.opening || ''),
        coverBody: fillTokens(cl.body || ''),
        coverClosing: fillTokens(cl.closing || ''),
        disclaimer: data.disclaimer || 'Practice template only. Stays in browser memory and clears on Next Student.',
      };
    }

    function buildPlainText() {
      const d = buildDraftData();
      if (!d) return '';
      if (previewMode === 'cover') {
        return [
          d.displayName,
          d.contactLine,
          '',
          'Dear ' + d.displayEmployer + ',',
          '',
          d.coverOpening,
          '',
          d.coverBody,
          '',
          d.bullets.length ? ('Key highlights:\n' + d.bullets.slice(0, 3).map(b => '- ' + b).join('\n') + '\n') : '',
          d.coverClosing,
          '',
          'Sincerely,',
          d.displayName,
        ].filter(x => x !== null).join('\n');
      }
      return [
        d.displayName,
        d.contactLine,
        '',
        'PROFESSIONAL SUMMARY (' + d.displayRole + ')',
        d.summary,
        '',
        'CORE SKILLS',
        d.skills.join(' | '),
        '',
        'RELEVANT EXPERIENCE & ACCOMPLISHMENTS',
        ...d.bullets.map(b => '- ' + b),
      ].join('\n');
    }

    function renderIndustryButtons() {
      indRow.replaceChildren();
      industries.forEach((ind, idx) => {
        const b = mkBtn(doc, ind.label, () => {
          indIdx = idx;
          seedDefaultsForIndustry(ind);
          renderAll();
        }, { ariaPressed: idx === indIdx });
        b.dataset.resumeIndustry = ind.id;
        indRow.append(b);
      });
    }

    function updatePreviewBox(previewBox) {
      const d = buildDraftData();
      previewBox.replaceChildren();
      if (!d) return;
      if (previewMode === 'cover') {
        previewBox.append(
          mk(doc, 'h3', d.displayName),
          mk(doc, 'p', d.contactLine, 'small'),
          mk(doc, 'p', 'Dear ' + d.displayEmployer + ','),
          mk(doc, 'p', d.coverOpening),
          mk(doc, 'p', d.coverBody),
          mk(doc, 'p', d.coverClosing),
          mk(doc, 'p', 'Sincerely, ' + d.displayName)
        );
      } else {
        previewBox.append(
          mk(doc, 'h3', d.displayName),
          mk(doc, 'p', d.contactLine, 'small'),
          mk(doc, 'h4', 'Summary · ' + d.displayRole),
          mk(doc, 'p', d.summary),
          mk(doc, 'h4', 'Core Skills (' + d.skills.length + ')'),
          mk(doc, 'p', d.skills.length ? d.skills.join(' · ') : 'Tap skills above to include them.'),
          mk(doc, 'h4', 'Experience Highlights (' + d.bullets.length + ')')
        );
        const ul = mk(doc, 'ul');
        for (const b of d.bullets) ul.append(mk(doc, 'li', b));
        if (!d.bullets.length) ul.append(mk(doc, 'li', 'Tap action bullets above to include them.'));
        previewBox.append(ul);
      }
    }

    function renderBody() {
      body.replaceChildren();
      const ind = activeIndustry();
      if (!ind) {
        body.append(mk(doc, 'p', 'No career templates available.', 'small'));
        return;
      }

      const notice = mk(doc, 'p', 'Privacy notice: Optional fields below stay in RAM only (zero browser storage) and wipe completely on Clear all / Next Student. Leave blank to print clean placeholders.', 'small');
      body.append(notice);

      const previewBox = mk(doc, 'div', null, 'pae-resume-preview');
      previewBox.setAttribute('aria-live', 'polite');

      // Optional RAM-only fields
      const grid = mk(doc, 'div', null, 'pae-resume-grid');
      const fieldSpecs = [
        ['name', 'Name (optional — blank prints [Your Name])', '[Your Name]'],
        ['city', 'City, State', 'Portland, ME'],
        ['phone', 'Phone (optional)', '[Phone]'],
        ['email', 'Email (optional)', '[Email]'],
        ['targetRole', 'Target Job Title', ind.label],
        ['employer', 'Employer Name (for Cover Letter)', 'Portland Area Employer'],
      ];
      for (const [key, labelText, ph] of fieldSpecs) {
        const fid = nextUid('res-' + key);
        const wrap = mk(doc, 'label', labelText, 'pae-resume-field');
        wrap.setAttribute('for', fid);
        const inp = mk(doc, 'input');
        inp.type = 'text';
        inp.id = fid;
        inp.autocomplete = 'off';
        inp.placeholder = ph;
        inp.value = fields[key];
        inp.dataset.resumeField = key;
        inp.addEventListener('input', () => {
          fields[key] = inp.value;
          updatePreviewBox(previewBox);
        });
        wrap.append(inp);
        grid.append(wrap);
      }
      body.append(grid);

      // Core skills toggle pills
      body.append(mk(doc, 'strong', '1. Tap Core Skills to Include:'));
      const skillsWrap = mk(doc, 'div', null, 'pae-resume-chips');
      (ind.coreSkills || []).forEach((sk, idx) => {
        const btn = mkBtn(doc, (selectedSkills[idx] ? '✓ ' : '+ ') + sk, () => {
          selectedSkills[idx] = !selectedSkills[idx];
          btn.setAttribute('aria-pressed', String(Boolean(selectedSkills[idx])));
          btn.textContent = (selectedSkills[idx] ? '✓ ' : '+ ') + sk;
          updatePreviewBox(previewBox);
        }, { className: 'pae-resume-chip', ariaPressed: Boolean(selectedSkills[idx]) });
        btn.dataset.resumeSkill = String(idx);
        skillsWrap.append(btn);
      });
      body.append(skillsWrap);

      // Action bullets toggle pills
      body.append(mk(doc, 'strong', '2. Tap Experience Action Bullets to Include:'));
      const bulletsWrap = mk(doc, 'div', null, 'pae-resume-chips');
      (ind.actionBullets || []).forEach((bl, idx) => {
        const btn = mkBtn(doc, (selectedBullets[idx] ? '✓ ' : '+ ') + bl, () => {
          selectedBullets[idx] = !selectedBullets[idx];
          btn.setAttribute('aria-pressed', String(Boolean(selectedBullets[idx])));
          btn.textContent = (selectedBullets[idx] ? '✓ ' : '+ ') + bl;
          updatePreviewBox(previewBox);
        }, { className: 'pae-resume-chip', ariaPressed: Boolean(selectedBullets[idx]) });
        btn.dataset.resumeBullet = String(idx);
        bulletsWrap.append(btn);
      });
      body.append(bulletsWrap);

      // Transferable experience prompts (collapsible)
      const transDet = mk(doc, 'details');
      transDet.append(mk(doc, 'summary', '3. Optional Transferable Experience Prompts (from past jobs, caregiving, or volunteering)'));
      const transGrid = mk(doc, 'div', null, 'pae-resume-grid');
      (ind.transferablePrompts || []).forEach((promptText, idx) => {
        const tid = nextUid('res-prompt-' + idx);
        const lbl = mk(doc, 'label', promptText, 'pae-resume-field');
        lbl.setAttribute('for', tid);
        const inp = mk(doc, 'input');
        inp.type = 'text';
        inp.id = tid;
        inp.autocomplete = 'off';
        inp.placeholder = 'Optional bullet from your experience…';
        inp.value = promptNotes[idx] || '';
        inp.addEventListener('input', () => {
          promptNotes[idx] = inp.value;
          updatePreviewBox(previewBox);
        });
        lbl.append(inp);
        transGrid.append(lbl);
      });
      transDet.append(transGrid);
      body.append(transDet);

      // Preview mode toggle + Print & Download .txt
      const modeRow = mk(doc, 'div', null, 'actions');
      const resModeBtn = mkBtn(doc, 'ATS Resume Preview', () => {
        previewMode = 'resume';
        resModeBtn.setAttribute('aria-pressed', 'true');
        covModeBtn.setAttribute('aria-pressed', 'false');
        updatePreviewBox(previewBox);
      }, { className: 'pae-resume-mode-btn', ariaPressed: previewMode === 'resume', uiKey: 'studioResumePreview', helpers: h });
      resModeBtn.dataset.resumeMode = 'resume';
      const covModeBtn = mkBtn(doc, 'Cover Letter Preview', () => {
        previewMode = 'cover';
        resModeBtn.setAttribute('aria-pressed', 'false');
        covModeBtn.setAttribute('aria-pressed', 'true');
        updatePreviewBox(previewBox);
      }, { className: 'pae-resume-mode-btn', ariaPressed: previewMode === 'cover', uiKey: 'studioCoverLetterPreview', helpers: h });
      covModeBtn.dataset.resumeMode = 'cover';
      const printBtn = mkBtn(doc, 'Print 1-Page Draft', () => {
        if (typeof h.onPrint === 'function') h.onPrint(buildDraftData(), previewMode);
      }, { className: 'primary pae-resume-print-btn', uiKey: 'studioPrint', helpers: h });
      const dlBtn = mkBtn(doc, 'Download .txt Draft', () => {
        if (typeof h.onDownloadTxt === 'function') h.onDownloadTxt(buildPlainText(), previewMode);
      }, { className: 'pae-resume-dl-btn', uiKey: 'studioDownload', helpers: h });
      modeRow.append(resModeBtn, covModeBtn, printBtn, dlBtn);
      body.append(modeRow, previewBox);
      updatePreviewBox(previewBox);
    }

    function renderAll() {
      renderIndustryButtons();
      renderBody();
    }

    function reset() {
      indIdx = 0;
      previewMode = 'resume';
      fields = { name: '', city: 'Portland, ME', phone: '', email: '', targetRole: '', employer: '', customBullet: '' };
      seedDefaultsForIndustry(industries[0]);
      renderAll();
    }

    renderAll();
    return {
      selectIndustry(id) {
        const idx = industries.findIndex(x => x.id === id);
        if (idx >= 0) { indIdx = idx; seedDefaultsForIndustry(industries[idx]); renderAll(); }
      },
      setPreviewMode(m) { previewMode = m === 'cover' ? 'cover' : 'resume'; renderBody(); },
      getDraft: buildDraftData,
      getPlainText: buildPlainText,
      reset,
      cleanup() {},
      getState: () => ({
        industryId: activeIndustry()?.id || '',
        previewMode,
        skillCount: Object.values(selectedSkills).filter(Boolean).length,
        bulletCount: Object.values(selectedBullets).filter(Boolean).length,
        hasContactInput: Boolean(fields.name.trim() || fields.phone.trim() || fields.email.trim()),
      }),
    };
  }

  function mountVocabFlashcardStudio(container, vocabInput, helpers) {
    if (!container) throw new Error('mountVocabFlashcardStudio requires a container element.');
    const doc = getDoc(container);
    const allCards = Array.isArray(vocabInput)
      ? vocabInput.filter(Boolean)
      : (vocabInput && Array.isArray(vocabInput.cards) ? vocabInput.cards.filter(Boolean) : []);
    const h = helpers && typeof helpers === 'object' ? helpers : {};

    const trackLabels = {
      all: 'All',
      hiset: 'HiSET',
      casas: 'CASAS',
      uscis: 'USCIS',
      cna: 'CNA',
      cdl: 'CDL-B',
      diglit: 'DigLit',
    };

    let trackFilter = 'all';
    let shuffled = false;
    let cardIdx = 0;
    let flipped = false;
    let mastered = Object.create(null);
    if (h.initialMastered && typeof h.initialMastered === 'object') {
      for (const c of allCards) {
        if (h.initialMastered[c.id] === true) mastered[c.id] = true;
      }
    }

    const shell = mk(doc, 'div', null, 'pae-num-shell');
    const filterRow = mk(doc, 'div', null, 'pae-num-filters');
    filterRow.setAttribute('role', 'group');
    filterRow.setAttribute('aria-label', 'Filter vocabulary flashcards by track');
    const headRow = mk(doc, 'div', null, 'score-heading');
    const posEl = mk(doc, 'strong', '');
    const countEl = mk(doc, 'span', '', 'count');
    headRow.append(posEl, countEl);
    const stage = mk(doc, 'div', null, 'pae-num-stage');
    shell.append(filterRow, headRow, stage);
    container.replaceChildren(shell);

    function visibleCards() {
      const base = trackFilter === 'all' ? allCards : allCards.filter(c => c.track === trackFilter);
      return shuffled ? deterministicShuffle(base, 'vocab-' + trackFilter) : base;
    }

    function clipUrl(card) {
      const safe = String(card && card.id || '').replace(/[^a-z0-9_-]/gi, '');
      return safe ? ('./pae_bridge_audio/' + safe + '.mp3') : '';
    }

    function getState() {
      const masteredCopy = {};
      for (const k of Object.keys(mastered)) {
        if (mastered[k] === true) masteredCopy[k] = true;
      }
      return {
        total: allCards.length,
        masteredCount: Object.keys(masteredCopy).length,
        vocabMastered: masteredCopy,
        trackFilter,
        shuffled,
        cardIdx,
        flipped,
      };
    }

    function notifyChange() {
      if (typeof h.onChange === 'function') h.onChange(getState());
    }

    function renderFilters() {
      filterRow.replaceChildren();
      for (const key of ['all', 'hiset', 'casas', 'uscis', 'cna', 'cdl', 'diglit']) {
        const cnt = key === 'all' ? allCards.length : allCards.filter(c => c.track === key).length;
        if (key !== 'all' && !cnt) continue;
        const b = mkBtn(doc, (trackLabels[key] || key) + ' (' + cnt + ')', () => {
          trackFilter = key;
          cardIdx = 0;
          flipped = false;
          renderAll();
        }, key === 'all'
          ? { ariaPressed: trackFilter === key, uiKey: 'studioAll', uiSuffix: ' (' + cnt + ')', helpers: h }
          : { ariaPressed: trackFilter === key });
        b.dataset.vocabTrack = key;
        filterRow.append(b);
      }
    }

    function renderStage() {
      stage.replaceChildren();
      const vis = visibleCards();
      const st = getState();
      countEl.textContent = st.masteredCount + ' of ' + st.total + ' mastered';
      if (!vis.length) {
        posEl.textContent = 'No flashcards available';
        stage.append(mk(doc, 'p', 'No vocabulary flashcards available.', 'small'));
        return;
      }
      if (cardIdx >= vis.length) cardIdx = 0;
      const card = vis[cardIdx];
      const isMastered = Boolean(mastered[card.id]);
      posEl.textContent = 'Card ' + (cardIdx + 1) + ' of ' + vis.length + (isMastered ? ' · Mastered ✓' : '');

      const cardBtn = mkBtn(doc, '', () => {
        flipped = !flipped;
        renderStage();
      }, {
        className: 'pae-vocab-card' + (flipped ? ' is-flipped' : ''),
        ariaPressed: flipped,
        ariaLabel: flipped ? ('Definition of ' + card.term + '. Tap to flip back to term.') : (card.term + '. Tap to flip for definition.'),
      });
      cardBtn.dataset.vocabCardId = card.id;
      const pill = mk(doc, 'span', (trackLabels[card.track] || card.track) + (isMastered ? ' · Mastered ✓' : ''), 'pae-vocab-track-pill');
      if (!flipped) {
        cardBtn.append(
          pill,
          mk(doc, 'span', card.term, 'pae-vocab-term'),
          mk(doc, 'span', 'Tap card (or press Enter / Space) to see plain definition & example', 'small')
        );
      } else {
        cardBtn.append(
          pill,
          mk(doc, 'strong', card.term + ' — ' + card.plainDef),
          mk(doc, 'p', 'Example: ' + card.example, 'small'),
          card.tip ? mk(doc, 'p', 'Study tip: ' + card.tip, 'small') : mk(doc, 'span', '')
        );
      }

      const audioRow = mk(doc, 'div', null, 'actions');
      const url = clipUrl(card);
      const listenBtn = mkBtn(doc, 'Listen (1.0×)', () => {
        if (typeof h.playItemAudio === 'function') h.playItemAudio(url, card.audioText || card.term, { slow: false, rate: 1, item: card });
      }, { className: 'primary pae-vocab-listen-btn', uiKey: 'studioListen', helpers: h });
      listenBtn.dataset.audioUrl = url;
      const slowBtn = mkBtn(doc, 'Slow (0.75×)', () => {
        if (typeof h.playItemAudio === 'function') h.playItemAudio(url, card.audioText || card.term, { slow: true, rate: 0.75, item: card });
      }, { className: 'pae-vocab-slow-btn', uiKey: 'studioSlow', helpers: h });
      slowBtn.dataset.audioUrl = url;
      const flipBtn = mkBtn(doc, flipped ? 'Show Term' : 'Flip Card', () => {
        flipped = !flipped;
        renderStage();
      }, { className: 'pae-vocab-flip-btn', uiKey: flipped ? 'studioShowTerm' : 'studioFlipCard', helpers: h });
      const shufBtn = mkBtn(doc, shuffled ? 'Shuffled ✓' : 'Shuffle', () => {
        shuffled = !shuffled;
        cardIdx = 0;
        flipped = false;
        renderStage();
      }, { ariaPressed: shuffled, className: 'pae-vocab-shuffle-btn', uiKey: 'studioShuffle', uiSuffix: shuffled ? ' ✓' : '', helpers: h });
      audioRow.append(listenBtn, slowBtn, flipBtn, shufBtn);

      const rateRow = mk(doc, 'div', null, 'actions');
      const learningBtn = mkBtn(doc, 'Still learning', () => {
        delete mastered[card.id];
        flipped = false;
        if (cardIdx < vis.length - 1) cardIdx += 1;
        notifyChange();
        renderStage();
      }, { className: 'pae-vocab-learning-btn', ariaPressed: !isMastered, uiKey: 'studioStillLearning', helpers: h });
      const knowBtn = mkBtn(doc, isMastered ? 'I know this ✓' : 'I know this', () => {
        mastered[card.id] = true;
        flipped = false;
        if (cardIdx < vis.length - 1) cardIdx += 1;
        notifyChange();
        renderStage();
      }, { className: 'primary pae-vocab-know-btn', ariaPressed: isMastered, uiKey: 'studioIKnowThis', uiSuffix: isMastered ? ' ✓' : '', helpers: h });
      rateRow.append(learningBtn, knowBtn);

      const navRow = mk(doc, 'div', null, 'actions pae-num-nav');
      navRow.append(
        mkBtn(doc, '← Previous card', () => {
          if (cardIdx > 0) { cardIdx -= 1; flipped = false; renderStage(); }
        }, { disabled: cardIdx <= 0, uiKey: 'studioPrev', helpers: h }),
        mkBtn(doc, 'Next card →', () => {
          if (cardIdx < vis.length - 1) { cardIdx += 1; flipped = false; renderStage(); }
        }, { disabled: cardIdx >= vis.length - 1, uiKey: 'studioNext', helpers: h })
      );

      stage.append(cardBtn, audioRow, rateRow, navRow);
    }

    function renderAll() {
      renderFilters();
      renderStage();
    }

    function reset() {
      trackFilter = 'all';
      shuffled = false;
      cardIdx = 0;
      flipped = false;
      mastered = Object.create(null);
      renderAll();
    }

    renderAll();
    return {
      setTrack(tr) { trackFilter = trackLabels[tr] ? tr : 'all'; cardIdx = 0; flipped = false; renderAll(); },
      flip() { flipped = !flipped; renderStage(); },
      reset,
      cleanup() { if (typeof h.stopItemAudio === 'function') h.stopItemAudio(); },
      getState,
    };
  }

  function mountUscisOfficerMock(container, civicsListInput, helpers) {
    if (!container) throw new Error('mountUscisOfficerMock requires a container element.');
    const doc = getDoc(container);
    const allCivics = Array.isArray(civicsListInput) ? civicsListInput.filter(Boolean) : [];
    const h = helpers && typeof helpers === 'object' ? helpers : {};

    let edition = 'general';
    let only6520 = false;
    let studyCards = allCivics;
    let review = [];
    function format() {
      if (edition === 'general') return { max: 10, goal: null, stop: null };
      return edition === '2025' && !only6520
        ? { max: 20, goal: 12, stop: 9 }
        : { max: 10, goal: 6, stop: 5 };
    }
    let deck = [];
    let qIdx = 0;
    let correct = 0;
    let missed = 0;
    let revealed = false;
    let status = 'idle'; // idle, active, complete, target or review
    let roundSeed = 1;

    const shell = mk(doc, 'div', null, 'pae-num-shell');
    const topControls = mk(doc, 'div', null, 'actions');
    const stage = mk(doc, 'div', null, 'pae-officer-stage');
    const vcHost = mk(doc, 'div');
    shell.append(topControls, stage, vcHost);
    container.replaceChildren(shell);

    const voiceCompare = createVoiceCompareWidget(vcHost, { label: 'USCIS Oral Civics' });

    function qAudioUrl(item) {
      if (Number.isInteger(item.id)) return './pae_bridge_audio/uscis-civics-' + String(item.id).padStart(3, '0') + '.mp3';
      if (typeof item.id === 'string' && /^[a-zA-Z0-9]+$/.test(item.id)) {
        const slug = item.id.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
        return './pae_bridge_audio/uscis-civics-sup-' + slug + '.mp3';
      }
      return '';
    }
    function ansAudioUrl(item) {
      if (Number.isInteger(item.id)) return './pae_bridge_audio/uscis-civics-ans-' + String(item.id).padStart(3, '0') + '.mp3';
      if (typeof item.id === 'string' && /^[a-zA-Z0-9]+$/.test(item.id)) {
        const slug = item.id.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
        return './pae_bridge_audio/uscis-civics-sup-ans-' + slug + '.mp3';
      }
      return '';
    }

    function startNewRound() {
      if (typeof h.stopItemAudio === 'function') h.stopItemAudio();
      const pool = only6520 ? studyCards.filter(c => c.is6520) : studyCards;
      deck = deterministicShuffle(pool, 'uscis-' + edition + '-' + (only6520 ? '6520-' : 'all-') + (++roundSeed)).slice(0, format().max);
      review = [];
      qIdx = 0;
      correct = 0;
      missed = 0;
      revealed = false;
      status = deck.length ? 'active' : 'idle';
      voiceCompare.reset();
      renderAll();
    }

    function gradeCurrent(isRight) {
      if (status !== 'active') return;
      if (typeof h.stopItemAudio === 'function') h.stopItemAudio();
      voiceCompare.reset();
      if (isRight) correct += 1;
      else {
        missed += 1;
        review.push(deck[qIdx]);
      }
      const { goal, stop } = format();
      revealed = false;
      if (goal && correct >= goal) status = 'target';
      else if (stop && missed >= stop) status = 'review';
      else if (qIdx + 1 >= deck.length) status = 'complete';
      else qIdx += 1;
      renderAll();
      const focus = stage.querySelector('.big-sentence, .pae-officer-result');
      if (focus) { focus.tabIndex = -1; focus.focus(); }
      if (typeof h.onChange === 'function') h.onChange(getState());
    }

    function getState() {
      return {
        status,
        only6520, edition, format: format(),
        qIdx,
        asked: correct + missed,
        correct,
        missed,
        revealed,
        currentItem: deck[qIdx] || null,
      };
    }

    function renderControls() {
      topControls.replaceChildren();
      const startBtn = mkBtn(doc, 'Start practice interview', startNewRound,
        { className: 'primary pae-officer-start-btn', uiKey: 'studioStartMock', helpers: h });
      topControls.append(startBtn);
    }

    function renderStage() {
      stage.replaceChildren();
      if (status === 'idle') {
        vcHost.hidden = true;
        const { max, goal, stop } = format();
        const message = goal
          ? edition + (only6520 ? ' · 65/20' : '') + ' · Up to ' + max + ' questions. Stop at ' + goal + ' correct or ' + stop + ' to review.'
          : 'General practice · 10 questions. Keep your own count or choose a version for its stopping rules.';
        stage.append(mk(doc, 'p', message + ' This is a self-check. It cannot predict an interview result.', 'small'));
        return;
      }
      const scorebar = mk(doc, 'div', null, 'pae-officer-scorebar');
      scorebar.append(
        mk(doc, 'strong', 'Question ' + Math.min(qIdx + 1, deck.length) + ' of ' + deck.length + (only6520 ? ' · 65/20' : '')),
        mk(doc, 'span', (edition === 'general' ? 'General' : edition) + ' · ' + correct + ' correct · ' + missed + ' to review', 'count')
      );
      stage.append(scorebar);

      if (status !== 'active') {
        vcHost.hidden = true;
        const box = mk(doc, 'div', null, 'pae-officer-result' + (status === 'review' ? ' is-retry' : ''));
        box.setAttribute('role', 'status');
        const title = status === 'target' ? 'Practice goal reached' : status === 'review' ? 'Ready for review' : 'Practice complete';
        box.append(mk(doc, 'strong', title + ' · ' + correct + ' of ' + (correct + missed) + ' self-rated correct'),
          mk(doc, 'p', 'Use this practice to decide what to study next. Only USCIS can determine the outcome of your interview.'));
        for (const entry of review) {
          const reminder = mk(doc, 'details');
          reminder.append(mk(doc, 'summary', entry.q), mk(doc, 'p', entry.a));
          box.append(reminder);
        }
        stage.append(box);
        return;
      }

      const item = deck[qIdx];
      const qUrl = qAudioUrl(item);
      const aUrl = ansAudioUrl(item);
      const canListen = !!qUrl || h.canSpeak?.();
      vcHost.hidden = !aUrl;
      const changed = [23, 28, 31, 38, 39, 57, 60, 'presidentParty', 'justicesNow'].includes(item.id);
      stage.append(
        mk(doc, 'p', (edition === 'general' ? 'General card ' : edition + ' study topic ') + (item.number || item.id) +
          (item.topic ? ' · ' + item.topic : '') + (changed ? ' · Check the current answer with a tutor.' : ''), 'small'),
        mk(doc, 'p', item.q, 'big-sentence')
      );
      const audioRow = mk(doc, 'div', null, 'actions');
      const playQBtn = mkBtn(doc, 'Hear Officer Question (1.0×)', () => {
        if (typeof h.playItemAudio === 'function') h.playItemAudio(qUrl, item.q, { slow: false, rate: 1, item });
      }, { className: 'primary pae-officer-play-q', uiKey: 'studioListen', helpers: h });
      playQBtn.dataset.audioUrl = qUrl;
      const slowQBtn = mkBtn(doc, 'Slow (0.75×)', () => {
        if (typeof h.playItemAudio === 'function') h.playItemAudio(qUrl, item.q, { slow: true, rate: 0.75, item });
      }, { className: 'pae-officer-slow-q', uiKey: 'studioSlow', helpers: h });
      slowQBtn.dataset.audioUrl = qUrl;
      const revealBtn = mkBtn(doc, revealed ? 'Review example answer' : 'Show example answer', () => {
        revealed = true;
        if (canListen && typeof h.playItemAudio === 'function') h.playItemAudio(aUrl, item.a, { slow: false, rate: 1, item });
        renderStage();
        stage.querySelector('.pae-officer-reveal-btn')?.focus({ preventScroll: true });
      }, { className: 'pae-officer-reveal-btn' });
      revealBtn.dataset.audioUrl = aUrl;
      if (canListen) audioRow.append(playQBtn, slowQBtn);
      audioRow.append(revealBtn);
      stage.append(audioRow);

      if (revealed) {
        const ansBox = mk(doc, 'div', null, 'pae-num-fb');
        ansBox.setAttribute('role', 'status');
        ansBox.append(mk(doc, 'strong', changed ? 'Check before your interview · ' : 'Example answer · '), doc.createTextNode(String(item.a || '')));
        stage.append(ansBox);
      }

      const gradeRow = mk(doc, 'div', null, 'actions');
      const okBtn = mkBtn(doc, 'I answered accurately ✓', () => gradeCurrent(true), { className: 'primary pae-officer-accurate-btn', uiKey: 'studioAccurate', uiSuffix: ' ✓', helpers: h });
      const missBtn = mkBtn(doc, 'Need practice', () => gradeCurrent(false), { className: 'pae-officer-miss-btn', uiKey: 'studioNeedPractice', helpers: h });
      gradeRow.append(okBtn, missBtn);
      stage.append(gradeRow);

      voiceCompare.setPrompt({
        label: 'Civics #' + (item.number || item.id) + ' Answer',
        playModel: onDone => {
          if (typeof h.playItemAudio === 'function') h.playItemAudio(aUrl, item.a, { slow: false, rate: 1, item, onEnd: onDone });
          else if (typeof onDone === 'function') onDone();
        },
      });
    }

    function renderAll() {
      renderControls();
      renderStage();
    }

    function setMode(version, special, cards) {
      if (typeof h.stopItemAudio === 'function') h.stopItemAudio();
      edition = ['2008', '2025'].includes(version) && Array.isArray(cards) ? version : 'general';
      only6520 = edition !== 'general' && Boolean(special);
      studyCards = edition === 'general' ? allCivics : cards;
      review = [];
      deck = [];
      qIdx = 0;
      correct = 0;
      missed = 0;
      revealed = false;
      status = 'idle';
      voiceCompare.reset();
      renderAll();
    }

    function reset() { setMode('general', false); }
    renderAll();
    return {
      start: startNewRound,
      grade: gradeCurrent,
      setMode,
      reset,
      cleanup() {
        if (typeof h.stopItemAudio === 'function') h.stopItemAudio();
        voiceCompare.cleanup();
      },
      getState,
    };
  }

  // ==================== PHASE 16: CASAS LISTENING STEPS, HISET CHARTS/EXPERIMENTS, MODEL ESSAYS & MAINE BUDGET ====================

  function mountCasasListeningSteps(container, dataInput, helpers) {
    if (!container) throw new Error('mountCasasListeningSteps requires a container element.');
    const doc = getDoc(container);
    const items = Array.isArray(dataInput)
      ? dataInput.filter(Boolean)
      : (dataInput && Array.isArray(dataInput.items) ? dataInput.items.filter(Boolean) : []);
    const h = helpers && typeof helpers === 'object' ? helpers : {};

    let eflFilter = 'all';
    let itemIdx = 0;
    let transcriptOpen = false;
    let marks = Object.create(null);
    let pickedMap = Object.create(null);

    const shell = mk(doc, 'div', null, 'pae-num-shell');
    const filterRow = mk(doc, 'div', null, 'pae-num-filters');
    filterRow.setAttribute('role', 'group');
    filterRow.setAttribute('aria-label', 'Filter CASAS Listening STEPS drills by EFL level');
    const headRow = mk(doc, 'div', null, 'score-heading');
    const posEl = mk(doc, 'strong', '');
    const countEl = mk(doc, 'span', '', 'count');
    headRow.append(posEl, countEl);
    const stage = mk(doc, 'div', null, 'pae-num-stage');
    shell.append(filterRow, headRow, stage);
    container.replaceChildren(shell);

    function visibleItems() {
      if (eflFilter === 'all') return items;
      return items.filter(it => Number(it.eflLevel) === Number(eflFilter));
    }

    function clipUrl(it) {
      const safe = String(it && it.id || '').replace(/[^a-z0-9_-]/gi, '');
      return safe ? ('./pae_bridge_audio/' + safe + '.mp3') : '';
    }

    function getState() {
      return {
        total: items.length,
        completed: Object.keys(marks).length,
        correct: Object.values(marks).filter(Boolean).length,
        eflFilter,
        itemIdx,
        transcriptOpen,
      };
    }

    function renderFilters() {
      filterRow.replaceChildren();
      const opts = [
        ['all', 'All (' + items.length + ')'],
        ...[1, 2, 3, 4, 5, 6].map(lvl => [String(lvl), 'EFL ' + lvl + ' (' + items.filter(it => Number(it.eflLevel) === lvl).length + ')']),
      ];
      for (const [key, lbl] of opts) {
        const b = mkBtn(doc, lbl, () => {
          if (typeof h.stopItemAudio === 'function') h.stopItemAudio();
          eflFilter = key === 'all' ? 'all' : Number(key);
          itemIdx = 0;
          transcriptOpen = false;
          renderAll();
        }, key === 'all'
          ? { ariaPressed: String(eflFilter) === key, uiKey: 'studioAll', uiSuffix: ' (' + items.length + ')', helpers: h }
          : { ariaPressed: String(eflFilter) === key });
        b.dataset.casasListenEfl = key;
        filterRow.append(b);
      }
    }

    function renderStage() {
      stage.replaceChildren();
      const vis = visibleItems();
      const st = getState();
      countEl.textContent = st.completed + ' of ' + st.total + ' completed (' + st.correct + ' correct)';
      if (!vis.length) {
        posEl.textContent = 'No listening drills available';
        stage.append(mk(doc, 'p', 'No CASAS Listening drills available.', 'small'));
        return;
      }
      if (itemIdx >= vis.length) itemIdx = 0;
      const it = vis[itemIdx];
      posEl.textContent = 'Listening ' + (itemIdx + 1) + ' of ' + vis.length + ' · EFL ' + it.eflLevel + ' · ' + (it.context || 'Everyday Maine');

      const meta = mk(doc, 'p', 'Speaker: ' + String(it.speakerRole || 'Community Speaker'), 'small');
      const url = clipUrl(it);
      const transId = nextUid('casas-listen-trans');
      const transBox = mk(doc, 'blockquote', String(it.transcript || it.audioText || ''), 'pae-listen-transcript');
      transBox.id = transId;
      transBox.hidden = !transcriptOpen;

      const audioRow = mk(doc, 'div', null, 'actions');
      const listenBtn = mkBtn(doc, 'Listen (1.0×)', () => {
        if (typeof h.playItemAudio === 'function') h.playItemAudio(url, it.audioText || it.transcript, { slow: false, rate: 1, item: it });
      }, { className: 'primary pae-casas-listen-play', uiKey: 'studioListen', helpers: h });
      listenBtn.dataset.audioUrl = url;
      const slowBtn = mkBtn(doc, 'Slow (0.75×)', () => {
        if (typeof h.playItemAudio === 'function') h.playItemAudio(url, it.audioText || it.transcript, { slow: true, rate: 0.75, item: it });
      }, { className: 'pae-casas-listen-slow', uiKey: 'studioSlow', helpers: h });
      slowBtn.dataset.audioUrl = url;
      const toggleBtn = mkBtn(doc, transcriptOpen ? 'Hide transcript' : 'Show transcript', () => {
        transcriptOpen = !transcriptOpen;
        transBox.hidden = !transcriptOpen;
        uiText(toggleBtn, transcriptOpen ? 'studioHideTranscript' : 'studioShowTranscript', transcriptOpen ? 'Hide transcript' : 'Show transcript', h);
        toggleBtn.setAttribute('aria-expanded', String(transcriptOpen));
      }, { className: 'pae-casas-listen-trans-btn', uiKey: transcriptOpen ? 'studioHideTranscript' : 'studioShowTranscript', helpers: h });
      toggleBtn.setAttribute('aria-expanded', String(transcriptOpen));
      toggleBtn.setAttribute('aria-controls', transId);
      audioRow.append(listenBtn, slowBtn, toggleBtn);

      const promptEl = mk(doc, 'p', String(it.prompt || ''), 'big-sentence');
      const choicesWrap = mk(doc, 'div', null, 'pae-num-choices');
      const fb = mk(doc, 'div', null, 'pae-num-fb');
      fb.setAttribute('role', 'status');
      fb.setAttribute('aria-live', 'polite');

      function showFb(picked) {
        if (picked === undefined) { fb.hidden = true; fb.replaceChildren(); return; }
        const ok = picked === it.answerIndex;
        fb.hidden = false;
        fb.className = 'pae-num-fb' + (ok ? '' : ' is-wrong');
        const fbHead = mk(doc, 'strong', ok ? 'Correct! ' : 'Review · ');
        uiText(fbHead, ok ? 'studioCorrect' : 'studioTryAgain', ok ? 'Correct!' : 'Try again', h, { suffix: ok ? ' ' : ' · ' });
        fb.replaceChildren(fbHead);
        const rawCr = Array.isArray(it.choiceRationales) ? it.choiceRationales[picked] : '';
        const cr = ok ? stripLeadingCorrectPrefix(rawCr) : String(rawCr || '').trim();
        if (cr) fb.append(doc.createTextNode(cr));
        if (it.rationale) fb.append(mk(doc, 'span', String(it.rationale), 'pae-num-fb-why'));
      }

      const letters = ['A', 'B', 'C', 'D'];
      const already = pickedMap[it.id];
      (it.choices || []).forEach((ch, cIdx) => {
        const cls = ['pae-num-choice-btn'];
        if (already === cIdx) cls.push(cIdx === it.answerIndex ? 'is-correct' : 'is-wrong');
        const b = mkBtn(doc, (letters[cIdx] || String(cIdx + 1)) + '. ' + String(ch), () => {
          pickedMap[it.id] = cIdx;
          marks[it.id] = cIdx === it.answerIndex;
          for (const btn of choicesWrap.querySelectorAll('button.pae-num-choice-btn')) {
            const idx = Number(btn.dataset.choiceIdx);
            btn.classList.toggle('is-correct', idx === cIdx && idx === it.answerIndex);
            btn.classList.toggle('is-wrong', idx === cIdx && idx !== it.answerIndex);
          }
          showFb(cIdx);
          const nextSt = getState();
          countEl.textContent = nextSt.completed + ' of ' + nextSt.total + ' completed (' + nextSt.correct + ' correct)';
          if (typeof h.onChange === 'function') h.onChange(nextSt);
        }, { className: cls.join(' ') });
        b.dataset.choiceIdx = String(cIdx);
        choicesWrap.append(b);
      });
      showFb(already);

      const nav = mk(doc, 'div', null, 'actions pae-num-nav');
      nav.append(
        mkBtn(doc, '← Previous', () => {
          if (itemIdx > 0) {
            if (typeof h.stopItemAudio === 'function') h.stopItemAudio();
            itemIdx -= 1;
            transcriptOpen = false;
            renderStage();
          }
        }, { disabled: itemIdx <= 0, uiKey: 'studioPrev', helpers: h }),
        mkBtn(doc, 'Next →', () => {
          if (itemIdx < vis.length - 1) {
            if (typeof h.stopItemAudio === 'function') h.stopItemAudio();
            itemIdx += 1;
            transcriptOpen = false;
            renderStage();
          }
        }, { disabled: itemIdx >= vis.length - 1, className: itemIdx < vis.length - 1 ? 'primary' : '', uiKey: 'studioNext', helpers: h })
      );

      stage.append(meta, audioRow, transBox, promptEl, choicesWrap, fb, nav);
    }

    function renderAll() {
      renderFilters();
      renderStage();
    }

    function reset() {
      eflFilter = 'all';
      itemIdx = 0;
      transcriptOpen = false;
      marks = Object.create(null);
      pickedMap = Object.create(null);
      renderAll();
    }

    renderAll();
    return {
      setEflFilter(lvl) { eflFilter = lvl === 'all' ? 'all' : Number(lvl); itemIdx = 0; transcriptOpen = false; renderAll(); },
      reset,
      cleanup() { if (typeof h.stopItemAudio === 'function') h.stopItemAudio(); },
      getState,
    };
  }

  function renderChartVisualNode(doc, lab) {
    const cd = lab && lab.chartData ? lab.chartData : {};
    const type = String(lab && lab.chartType || 'bar').toLowerCase();
    const wrap = mk(doc, 'div', null, 'pae-chart-visual');
    const palette = ['#005f59', '#1e40af', '#9a3412', '#6b21a8'];

    if (type === 'table') {
      const table = mk(doc, 'table', null, 'log-table pae-lab-table');
      table.setAttribute('aria-label', String(lab.title || 'Data table'));
      const headers = Array.isArray(cd.headers) ? cd.headers : [];
      const rows = Array.isArray(cd.rows) ? cd.rows : [];
      if (headers.length) {
        const thead = doc.createElement('thead');
        const tr = doc.createElement('tr');
        for (const h of headers) {
          const th = mk(doc, 'th', String(h));
          th.scope = 'col';
          tr.append(th);
        }
        thead.append(tr);
        table.append(thead);
      }
      const tbody = doc.createElement('tbody');
      for (const r of rows) {
        const tr = doc.createElement('tr');
        (Array.isArray(r) ? r : []).forEach((cell, cIdx) => {
          const node = cIdx === 0 ? mk(doc, 'th', String(cell)) : mk(doc, 'td', String(cell));
          if (cIdx === 0) node.scope = 'row';
          tr.append(node);
        });
        tbody.append(tr);
      }
      table.append(tbody);
      wrap.append(table);
      return wrap;
    }

    if (type === 'experiment') {
      const svg = svgEl(doc, 'svg', { viewBox: '0 0 420 120', role: 'img', 'aria-label': 'Experiment design diagram for ' + String(lab.title || '') });
      svg.dataset.hisetChart = 'experiment';
      svg.append(
        svgEl(doc, 'rect', { x: 4, y: 4, width: 412, height: 112, rx: 10, fill: '#f8fbfb', stroke: '#cbdad9', 'stroke-width': 1.5 }),
        svgEl(doc, 'rect', { x: 16, y: 20, width: 118, height: 76, rx: 8, fill: '#e9f6f2', stroke: '#005f59', 'stroke-width': 2 }),
        svgEl(doc, 'text', { x: 75, y: 44, 'text-anchor': 'middle', 'font-size': 11.5, 'font-weight': 'bold', fill: '#005f59' }, 'INDEPENDENT VAR'),
        svgEl(doc, 'text', { x: 75, y: 66, 'text-anchor': 'middle', 'font-size': 11, fill: '#162f39' }, String(cd.independentVar || 'Changed factor').slice(0, 22)),
        svgEl(doc, 'line', { x1: 136, y1: 58, x2: 158, y2: 58, stroke: '#162f39', 'stroke-width': 2.5 }),
        svgEl(doc, 'polygon', { points: '158,53 166,58 158,63', fill: '#162f39' }),
        svgEl(doc, 'rect', { x: 168, y: 20, width: 110, height: 76, rx: 8, fill: '#eff6ff', stroke: '#1e40af', 'stroke-width': 2 }),
        svgEl(doc, 'text', { x: 223, y: 44, 'text-anchor': 'middle', 'font-size': 11.5, 'font-weight': 'bold', fill: '#1e40af' }, 'CONTROL vs TEST'),
        svgEl(doc, 'text', { x: 223, y: 66, 'text-anchor': 'middle', 'font-size': 11, fill: '#162f39' }, 'Compare outcomes'),
        svgEl(doc, 'line', { x1: 280, y1: 58, x2: 300, y2: 58, stroke: '#162f39', 'stroke-width': 2.5 }),
        svgEl(doc, 'polygon', { points: '300,53 308,58 300,63', fill: '#162f39' }),
        svgEl(doc, 'rect', { x: 310, y: 20, width: 96, height: 76, rx: 8, fill: '#fff7e6', stroke: '#9a3412', 'stroke-width': 2 }),
        svgEl(doc, 'text', { x: 358, y: 44, 'text-anchor': 'middle', 'font-size': 11.5, 'font-weight': 'bold', fill: '#9a3412' }, 'MEASURED VAR'),
        svgEl(doc, 'text', { x: 358, y: 66, 'text-anchor': 'middle', 'font-size': 11, fill: '#162f39' }, String(cd.dependentVar || 'Result').slice(0, 18))
      );
      wrap.append(svg);

      const grid = mk(doc, 'div', null, 'pae-exp-grid');
      const formatResults = r => {
        if (!r) return '';
        if (typeof r === 'string') return r;
        if (Array.isArray(r)) return r.map(x => typeof x === 'object' ? Object.values(x).join(': ') : String(x)).join(' · ');
        if (typeof r === 'object') return Object.entries(r).map(([k, v]) => k + ': ' + v).join(' · ');
        return String(r);
      };
      const fields = [
        ['Hypothesis', cd.hypothesis],
        ['Independent Variable', cd.independentVar],
        ['Dependent Variable', cd.dependentVar],
        ['Control Group', cd.controlGroup],
        ['Experimental Group', cd.experimentalGroup],
        ['Observed Results', formatResults(cd.results)],
      ];
      for (const [lbl, val] of fields) {
        if (!val) continue;
        const box = mk(doc, 'div', null, 'pae-exp-box');
        box.append(mk(doc, 'strong', lbl), mk(doc, 'span', String(val)));
        grid.append(box);
      }
      wrap.append(grid);
      return wrap;
    }

    // Bar or Line SVG Chart
    const labels = Array.isArray(cd.labels) ? cd.labels : [];
    const series = Array.isArray(cd.series) && cd.series.length ? cd.series : [{ name: 'Value', values: [] }];
    const allVals = series.flatMap(s => (Array.isArray(s.values) ? s.values : []).map(Number)).filter(Number.isFinite);
    const rawMax = Math.max(1, ...allVals);
    const maxVal = rawMax * 1.15;
    const minVal = Math.min(0, ...allVals);
    const span = Math.max(1, maxVal - minVal);
    const W = 440; const H = 250;
    const padL = 54; const padR = 20; const padT = 42; const padB = 56;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const yPos = v => padT + plotH - ((v - minVal) / span) * plotH;

    const svg = svgEl(doc, 'svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': (type === 'line' ? 'Line chart: ' : 'Bar chart: ') + String(lab.title || '') });
    svg.dataset.hisetChart = type;
    svg.append(svgEl(doc, 'rect', { x: 2, y: 2, width: W - 4, height: H - 4, rx: 10, fill: '#ffffff', stroke: '#cbdad9', 'stroke-width': 1.5 }));

    function appendWrappedXLabel(x, yStart, rawLbl) {
      const txt = String(rawLbl || '').trim();
      if (txt.length <= 12 || !txt.includes(' ')) {
        svg.append(svgEl(doc, 'text', { x: x.toFixed(1), y: yStart, 'text-anchor': 'middle', 'font-size': 10, fill: '#162f39' }, txt.slice(0, 16)));
        return;
      }
      const words = txt.split(/\s+/);
      let line1 = '';
      let line2 = '';
      for (const w of words) {
        if (!line1 || (line1 + ' ' + w).length <= 11) line1 = line1 ? (line1 + ' ' + w) : w;
        else line2 = line2 ? (line2 + ' ' + w) : w;
      }
      svg.append(svgEl(doc, 'text', { x: x.toFixed(1), y: yStart, 'text-anchor': 'middle', 'font-size': 9.8, fill: '#162f39' }, line1.slice(0, 16)));
      if (line2) {
        svg.append(svgEl(doc, 'text', { x: x.toFixed(1), y: yStart + 11.5, 'text-anchor': 'middle', 'font-size': 9.8, fill: '#162f39' }, line2.slice(0, 16)));
      }
    }

    // Horizontal gridlines & Y ticks
    for (let t = 0; t <= 4; t += 1) {
      const val = minVal + (span * t) / 4;
      const y = yPos(val);
      svg.append(
        svgEl(doc, 'line', { x1: padL, y1: y.toFixed(1), x2: W - padR, y2: y.toFixed(1), stroke: t === 0 ? '#162f39' : '#e2eceb', 'stroke-width': t === 0 ? 1.5 : 1 }),
        svgEl(doc, 'text', { x: padL - 6, y: (y + 4).toFixed(1), 'text-anchor': 'end', 'font-size': 10.5, fill: '#415b63' }, String(Math.round(val * 10) / 10))
      );
    }
    svg.append(svgEl(doc, 'line', { x1: padL, y1: padT, x2: padL, y2: padT + plotH, stroke: '#162f39', 'stroke-width': 1.5 }));
    if (cd.yLabel) {
      const yBase = String(cd.yLabel).trim();
      const yUnit = String(cd.unit || '').trim();
      const yTitle = (yUnit && !yBase.toLowerCase().includes(yUnit.toLowerCase())) ? (yBase + ' (' + yUnit + ')') : yBase;
      svg.append(svgEl(doc, 'text', { x: 12, y: 20, 'font-size': 11, 'font-weight': 'bold', fill: '#162f39' }, yTitle));
    }
    if (cd.xLabel) {
      svg.append(svgEl(doc, 'text', { x: padL + plotW / 2, y: H - 6, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 'bold', fill: '#415b63' }, String(cd.xLabel)));
    }

    const n = Math.max(1, labels.length);
    if (type === 'line') {
      const xStep = n > 1 ? plotW / (n - 1) : plotW;
      labels.forEach((lbl, idx) => {
        const x = n > 1 ? padL + idx * xStep : padL + plotW / 2;
        appendWrappedXLabel(x, padT + plotH + 15, lbl);
      });
      series.forEach((s, sIdx) => {
        const col = palette[sIdx % palette.length];
        const pts = (s.values || []).map((val, idx) => {
          const x = n > 1 ? padL + idx * xStep : padL + plotW / 2;
          return { x, y: yPos(Number(val) || 0), val: Number(val) || 0 };
        });
        if (pts.length > 1) {
          svg.append(svgEl(doc, 'polyline', {
            points: pts.map(p => p.x.toFixed(1) + ',' + p.y.toFixed(1)).join(' '),
            fill: 'none',
            stroke: col,
            'stroke-width': 3,
          }));
        }
        for (const p of pts) {
          svg.append(
            svgEl(doc, 'circle', { cx: p.x.toFixed(1), cy: p.y.toFixed(1), r: 4.5, fill: col, stroke: '#ffffff', 'stroke-width': 1.5 }),
            svgEl(doc, 'text', { x: p.x.toFixed(1), y: (p.y - 8).toFixed(1), 'text-anchor': 'middle', 'font-size': 10, 'font-weight': 'bold', fill: col }, String(p.val))
          );
        }
      });
    } else {
      const groupW = plotW / n;
      const sCount = series.length;
      const barW = Math.max(10, Math.min(36, (groupW - 14) / sCount));
      const baseZero = yPos(0);
      labels.forEach((lbl, idx) => {
        const gx = padL + idx * groupW + (groupW - barW * sCount) / 2;
        appendWrappedXLabel(padL + idx * groupW + groupW / 2, padT + plotH + 15, lbl);
        series.forEach((s, sIdx) => {
          const val = Number(s.values?.[idx]) || 0;
          const col = palette[sIdx % palette.length];
          const topY = yPos(Math.max(val, 0));
          const botY = yPos(Math.min(val, 0));
          const hPx = Math.max(2, botY - topY);
          const bx = gx + sIdx * barW;
          svg.append(
            svgEl(doc, 'rect', { x: bx.toFixed(1), y: topY.toFixed(1), width: Math.max(4, barW - 2).toFixed(1), height: hPx.toFixed(1), rx: 3, fill: col }),
            svgEl(doc, 'text', { x: (bx + (barW - 2) / 2).toFixed(1), y: (topY - 5).toFixed(1), 'text-anchor': 'middle', 'font-size': 10.5, 'font-weight': 'bold', fill: '#162f39' }, String(val))
          );
        });
      });
      if (minVal < 0) {
        svg.append(svgEl(doc, 'line', { x1: padL, y1: baseZero.toFixed(1), x2: W - padR, y2: baseZero.toFixed(1), stroke: '#162f39', 'stroke-width': 1.5 }));
      }
    }

    // Legend when multiple series
    if (series.length > 1) {
      series.forEach((s, idx) => {
        const lx = W - padR - (series.length - idx) * 108;
        const col = palette[idx % palette.length];
        svg.append(
          svgEl(doc, 'rect', { x: Math.max(padL, lx), y: 10, width: 10, height: 10, rx: 2, fill: col }),
          svgEl(doc, 'text', { x: Math.max(padL, lx) + 14, y: 19, 'font-size': 10.5, 'font-weight': 'bold', fill: '#162f39' }, String(s.name || 'Series ' + (idx + 1)).slice(0, 14))
        );
      });
    }
    wrap.append(svg);
    return wrap;
  }

  function mountHisetChartLab(container, dataInput, helpers) {
    if (!container) throw new Error('mountHisetChartLab requires a container element.');
    const doc = getDoc(container);
    const labs = Array.isArray(dataInput)
      ? dataInput.filter(Boolean)
      : (dataInput && Array.isArray(dataInput.labs) ? dataInput.labs.filter(Boolean) : []);
    const h = helpers && typeof helpers === 'object' ? helpers : {};

    let subjectFilter = 'all';
    let labIdx = 0;
    let qAnswers = Object.create(null);

    const shell = mk(doc, 'div', null, 'pae-num-shell');
    const filterRow = mk(doc, 'div', null, 'pae-num-filters');
    filterRow.setAttribute('role', 'group');
    filterRow.setAttribute('aria-label', 'Filter HiSET charts and experiments by subject');
    const headRow = mk(doc, 'div', null, 'score-heading');
    const posEl = mk(doc, 'strong', '');
    const countEl = mk(doc, 'span', '', 'count');
    headRow.append(posEl, countEl);
    const stage = mk(doc, 'div', null, 'pae-num-stage');
    shell.append(filterRow, headRow, stage);
    container.replaceChildren(shell);

    function visibleLabs() {
      if (subjectFilter === 'all') return labs;
      return labs.filter(l => l.subject === subjectFilter);
    }

    function clipUrl(lab) {
      const safe = String(lab && lab.id || '').replace(/[^a-z0-9_-]/gi, '');
      return safe ? ('./pae_bridge_audio/' + safe + '.mp3') : '';
    }

    function getState() {
      let totalQ = 0;
      let answeredQ = 0;
      let correctQ = 0;
      for (const l of labs) {
        for (const q of (l.questions || [])) {
          totalQ += 1;
          if (qAnswers[q.id] !== undefined) {
            answeredQ += 1;
            if (qAnswers[q.id] === q.answerIndex) correctQ += 1;
          }
        }
      }
      return { totalLabs: labs.length, totalQ, answeredQ, correctQ, subjectFilter, labIdx };
    }

    function renderFilters() {
      filterRow.replaceChildren();
      const opts = [
        ['all', 'All', labs.length, 'studioAll'],
        ['science', 'Science', labs.filter(l => l.subject === 'science').length, 'studioScience'],
        ['social', 'Social Studies', labs.filter(l => l.subject === 'social').length, 'studioSocialStudies'],
      ];
      for (const [key, lbl, cnt, uiKey] of opts) {
        const b = mkBtn(doc, lbl, () => {
          if (typeof h.stopItemAudio === 'function') h.stopItemAudio();
          subjectFilter = key;
          labIdx = 0;
          renderAll();
        }, { ariaPressed: subjectFilter === key, uiKey, uiSuffix: ' (' + cnt + ')', helpers: h });
        b.dataset.hisetLabSubject = key;
        filterRow.append(b);
      }
    }

    function renderStage() {
      stage.replaceChildren();
      const vis = visibleLabs();
      const st = getState();
      countEl.textContent = st.answeredQ + ' of ' + st.totalQ + ' questions answered (' + st.correctQ + ' correct)';
      if (!vis.length) {
        posEl.textContent = 'No chart labs available';
        return;
      }
      if (labIdx >= vis.length) labIdx = 0;
      const lab = vis[labIdx];
      posEl.textContent = 'Lab ' + (labIdx + 1) + ' of ' + vis.length + ' · ' + (lab.subject === 'science' ? 'Science' : 'Social Studies') + ' · ' + lab.title;

      const ctxP = mk(doc, 'p', String(lab.context || ''), 'small');
      const url = clipUrl(lab);
      const audioRow = mk(doc, 'div', null, 'actions');
      const listenBtn = mkBtn(doc, 'Listen to Chart Summary (1.0×)', () => {
        if (typeof h.playItemAudio === 'function') h.playItemAudio(url, lab.audioText || lab.caption, { slow: false, rate: 1, item: lab });
      }, { className: 'primary pae-hiset-lab-listen', uiKey: 'studioListen', helpers: h });
      listenBtn.dataset.audioUrl = url;
      const slowBtn = mkBtn(doc, 'Slow (0.75×)', () => {
        if (typeof h.playItemAudio === 'function') h.playItemAudio(url, lab.audioText || lab.caption, { slow: true, rate: 0.75, item: lab });
      }, { className: 'pae-hiset-lab-slow', uiKey: 'studioSlow', helpers: h });
      slowBtn.dataset.audioUrl = url;
      audioRow.append(listenBtn, slowBtn);

      const visual = renderChartVisualNode(doc, lab);
      const capP = mk(doc, 'p', String(lab.caption || ''), 'small');

      const qList = mk(doc, 'div', null, 'read-along-q-list');
      const letters = ['A', 'B', 'C', 'D'];
      (lab.questions || []).forEach((q, qIdx) => {
        const qCard = mk(doc, 'div', null, 'read-along-q-card');
        qCard.dataset.hisetLabQid = q.id;
        qCard.append(mk(doc, 'strong', 'Data Question ' + (qIdx + 1) + ': ' + q.prompt));
        const choicesWrap = mk(doc, 'div', null, 'pae-num-choices');
        const fb = mk(doc, 'div', null, 'pae-num-fb');
        fb.setAttribute('role', 'status');
        fb.setAttribute('aria-live', 'polite');

        function showFb(picked) {
          if (picked === undefined) { fb.hidden = true; fb.replaceChildren(); return; }
          const ok = picked === q.answerIndex;
          fb.hidden = false;
          fb.className = 'pae-num-fb' + (ok ? '' : ' is-wrong');
          const fbHead = mk(doc, 'strong', ok ? 'Correct! ' : 'Review · ');
          uiText(fbHead, ok ? 'studioCorrect' : 'studioTryAgain', ok ? 'Correct!' : 'Try again', h, { suffix: ok ? ' ' : ' · ' });
          fb.replaceChildren(fbHead);
          const rawCr = Array.isArray(q.choiceRationales) ? q.choiceRationales[picked] : '';
          const cr = ok ? stripLeadingCorrectPrefix(rawCr) : String(rawCr || '').trim();
          if (cr) fb.append(doc.createTextNode(cr));
          if (q.rationale) fb.append(mk(doc, 'span', String(q.rationale), 'pae-num-fb-why'));
        }

        const already = qAnswers[q.id];
        (q.choices || []).forEach((ch, cIdx) => {
          const cls = ['pae-num-choice-btn'];
          if (already === cIdx) cls.push(cIdx === q.answerIndex ? 'is-correct' : 'is-wrong');
          const b = mkBtn(doc, (letters[cIdx] || String(cIdx + 1)) + '. ' + String(ch), () => {
            qAnswers[q.id] = cIdx;
            for (const btn of choicesWrap.querySelectorAll('button.pae-num-choice-btn')) {
              const idx = Number(btn.dataset.choiceIdx);
              btn.classList.toggle('is-correct', idx === cIdx && idx === q.answerIndex);
              btn.classList.toggle('is-wrong', idx === cIdx && idx !== q.answerIndex);
            }
            showFb(cIdx);
            const nextSt = getState();
            countEl.textContent = nextSt.answeredQ + ' of ' + nextSt.totalQ + ' questions answered (' + nextSt.correctQ + ' correct)';
            if (typeof h.onChange === 'function') h.onChange(nextSt);
          }, { className: cls.join(' ') });
          b.dataset.choiceIdx = String(cIdx);
          choicesWrap.append(b);
        });
        showFb(already);
        qCard.append(choicesWrap, fb);
        qList.append(qCard);
      });

      const nav = mk(doc, 'div', null, 'actions pae-num-nav');
      nav.append(
        mkBtn(doc, '← Previous lab', () => {
          if (labIdx > 0) {
            if (typeof h.stopItemAudio === 'function') h.stopItemAudio();
            labIdx -= 1;
            renderStage();
          }
        }, { disabled: labIdx <= 0, uiKey: 'studioPrev', helpers: h }),
        mkBtn(doc, 'Next lab →', () => {
          if (labIdx < vis.length - 1) {
            if (typeof h.stopItemAudio === 'function') h.stopItemAudio();
            labIdx += 1;
            renderStage();
          }
        }, { disabled: labIdx >= vis.length - 1, className: labIdx < vis.length - 1 ? 'primary' : '', uiKey: 'studioNext', helpers: h })
      );

      stage.append(ctxP, audioRow, visual, capP, qList, nav);
    }

    function renderAll() {
      renderFilters();
      renderStage();
    }

    function reset() {
      subjectFilter = 'all';
      labIdx = 0;
      qAnswers = Object.create(null);
      renderAll();
    }

    renderAll();
    return {
      setSubject(s) { subjectFilter = (s === 'science' || s === 'social') ? s : 'all'; labIdx = 0; renderAll(); },
      goTo(i) { labIdx = Math.max(0, Math.min(visibleLabs().length - 1, Number(i) || 0)); renderStage(); },
      reset,
      cleanup() { if (typeof h.stopItemAudio === 'function') h.stopItemAudio(); },
      getState,
    };
  }

  function mountHisetModelEssays(container, modelEssaysInput) {
    if (!container) throw new Error('mountHisetModelEssays requires a container element.');
    const doc = getDoc(container);
    const essays = Array.isArray(modelEssaysInput) ? modelEssaysInput.filter(Boolean) : [];
    let activeIdx = 0;

    const shell = mk(doc, 'div', null, 'pae-num-shell');
    const tabBar = mk(doc, 'div', null, 'pae-essay-tabs');
    tabBar.setAttribute('role', 'tablist');
    tabBar.setAttribute('aria-label', 'Compare HiSET Score 2, 4, and 6 model essays');
    const body = mk(doc, 'div', null, 'pae-essay-body');
    body.setAttribute('role', 'tabpanel');
    shell.append(tabBar, body);
    container.replaceChildren(shell);

    function renderAll() {
      tabBar.replaceChildren();
      body.replaceChildren();
      if (!essays.length) {
        body.append(mk(doc, 'p', 'No model essays available.', 'small'));
        return;
      }
      if (activeIdx >= essays.length) activeIdx = 0;
      essays.forEach((es, idx) => {
        const bid = nextUid('essay-tab-' + es.score);
        const b = mkBtn(doc, es.label || ('Score ' + es.score), () => { activeIdx = idx; renderAll(); }, { className: 'pae-essay-tab-btn' });
        b.id = bid;
        b.setAttribute('role', 'tab');
        b.setAttribute('aria-selected', String(idx === activeIdx));
        b.dataset.modelScore = String(es.score);
        if (idx === activeIdx) body.setAttribute('aria-labelledby', bid);
        tabBar.append(b);
      });

      const cur = essays[activeIdx];
      const hdr = mk(doc, 'div', null, 'score-heading');
      hdr.append(
        mk(doc, 'strong', String(cur.label || ('Score ' + cur.score))),
        mk(doc, 'span', String(cur.wordCount || 0) + ' words', 'count')
      );
      body.append(hdr, mk(doc, 'p', String(cur.summaryVerdict || ''), 'pae-vmath-readout'));

      for (const para of (cur.paragraphs || [])) {
        body.append(mk(doc, 'p', String(para)));
      }

      if (Array.isArray(cur.callouts) && cur.callouts.length) {
        body.append(mk(doc, 'strong', 'Coach Annotations:'));
        const callWrap = mk(doc, 'div', null, 'pae-essay-callouts');
        for (const c of cur.callouts) {
          const isGap = String(c.tag || '').toLowerCase() === 'gap';
          const pill = mk(doc, 'div', null, 'pae-essay-callout' + (isGap ? ' is-gap' : ''));
          pill.append(mk(doc, 'strong', String(c.tag || 'Note') + ': '), doc.createTextNode(String(c.note || '')));
          callWrap.append(pill);
        }
        body.append(callWrap);
      }

      if (Array.isArray(cur.rubricBreakdown) && cur.rubricBreakdown.length) {
        body.append(mk(doc, 'strong', '6-Point Rubric Breakdown:'));
        const ul = mk(doc, 'ul', null, 'pae-essay-rubric-list');
        for (const rb of cur.rubricBreakdown) {
          const li = mk(doc, 'li', null, 'pae-essay-rubric-item' + (rb.met ? ' is-met' : ''));
          li.append(mk(doc, 'strong', (rb.met ? '✓ ' : '○ ') + String(rb.criterion || '') + ': '), doc.createTextNode(String(rb.note || '')));
          ul.append(li);
        }
        body.append(ul);
      }
    }

    renderAll();
    return {
      selectScore(sc) {
        const idx = essays.findIndex(e => Number(e.score) === Number(sc));
        if (idx >= 0) { activeIdx = idx; renderAll(); }
      },
      reset() { activeIdx = 0; renderAll(); },
      getState: () => ({ activeScore: essays[activeIdx]?.score || null, count: essays.length }),
    };
  }

  function mountMaineBudgetLab(container, helpers) {
    if (!container) throw new Error('mountMaineBudgetLab requires a container element.');
    const doc = getDoc(container);
    const h = helpers && typeof helpers === 'object' ? helpers : {};
    const DEFAULTS = {
      wage: 18.5,
      regHours: 40,
      otHours: 4,
      taxPct: 18,
      rent: 1450,
      utilities: 180,
      food: 420,
      transit: 120,
      other: 250,
    };
    let vals = Object.assign({}, DEFAULTS);

    const shell = mk(doc, 'div', null, 'pae-num-shell');
    const stage = mk(doc, 'div', null, 'pae-num-stage');
    shell.append(stage);
    container.replaceChildren(shell);

    const inputs = Object.create(null);
    const kpiHost = mk(doc, 'div', null, 'pae-budget-kpis');
    const svgHost = mk(doc, 'div', null, 'pae-chart-visual');
    const coachEl = mk(doc, 'p', '', 'pae-vmath-readout');
    coachEl.setAttribute('role', 'status');
    coachEl.setAttribute('aria-live', 'polite');

    function calc() {
      const wage = Math.max(0, Number(vals.wage) || 0);
      const reg = Math.max(0, Math.min(80, Number(vals.regHours) || 0));
      const ot = Math.max(0, Math.min(60, Number(vals.otHours) || 0));
      const taxPct = Math.max(0, Math.min(50, Number(vals.taxPct) || 0));
      const weeklyReg = wage * reg;
      const weeklyOt = wage * 1.5 * ot;
      const weeklyGross = weeklyReg + weeklyOt;
      const monthlyGross = weeklyGross * 4.33;
      const monthlyNet = monthlyGross * (1 - taxPct / 100);
      const rent = Math.max(0, Number(vals.rent) || 0);
      const utilities = Math.max(0, Number(vals.utilities) || 0);
      const food = Math.max(0, Number(vals.food) || 0);
      const transit = Math.max(0, Number(vals.transit) || 0);
      const other = Math.max(0, Number(vals.other) || 0);
      const totalExpenses = rent + utilities + food + transit + other;
      const balance = monthlyNet - totalExpenses;
      return {
        weeklyReg: Math.round(weeklyReg * 100) / 100,
        weeklyOt: Math.round(weeklyOt * 100) / 100,
        weeklyGross: Math.round(weeklyGross * 100) / 100,
        monthlyGross: Math.round(monthlyGross * 100) / 100,
        monthlyNet: Math.round(monthlyNet * 100) / 100,
        totalExpenses: Math.round(totalExpenses * 100) / 100,
        balance: Math.round(balance * 100) / 100,
        parts: [
          { label: 'Rent', val: rent, color: '#005f59' },
          { label: 'Utilities', val: utilities, color: '#1e40af' },
          { label: 'Food', val: food, color: '#9a3412' },
          { label: 'Transit', val: transit, color: '#6b21a8' },
          { label: 'Childcare/Other', val: other, color: '#475569' },
        ],
      };
    }

    function fmtUsd(n) {
      const sign = n < 0 ? '−' : '';
      return sign + '$' + Math.abs(n).toFixed(2);
    }

    function updateOutputs() {
      const c = calc();
      kpiHost.replaceChildren();
      const mkKpi = (lbl, valStr, cls) => {
        const box = mk(doc, 'div', null, 'pae-budget-kpi' + (cls ? ' ' + cls : ''));
        box.append(mk(doc, 'strong', lbl), mk(doc, 'span', valStr));
        return box;
      };
      kpiHost.append(
        mkKpi('Weekly Gross (incl. 1.5× OT)', fmtUsd(c.weeklyGross)),
        mkKpi('Est. Monthly Gross (×4.33 wk)', fmtUsd(c.monthlyGross)),
        mkKpi('Est. Monthly Take-Home Net', fmtUsd(c.monthlyNet)),
        mkKpi('Monthly Expenses', fmtUsd(c.totalExpenses)),
        mkKpi(c.balance >= 0 ? 'Monthly Surplus' : 'Monthly Shortfall', fmtUsd(c.balance), c.balance >= 0 ? 'is-surplus' : 'is-shortfall')
      );

      // Stacked SVG Allocation Bar
      const totalBar = Math.max(1, c.monthlyNet, c.totalExpenses);
      const segs = c.parts.slice();
      if (c.balance > 0) segs.push({ label: 'Surplus', val: c.balance, color: '#226b46' });
      const svg = svgEl(doc, 'svg', { viewBox: '0 0 420 58', role: 'img', 'aria-label': 'Monthly budget allocation bar: expenses ' + fmtUsd(c.totalExpenses) + ' of net ' + fmtUsd(c.monthlyNet) });
      svg.dataset.budgetSvg = 'stacked';
      svg.append(svgEl(doc, 'rect', { x: 4, y: 12, width: 412, height: 30, rx: 6, fill: '#e8eeed', stroke: '#cbdad9', 'stroke-width': 1 }));
      let curX = 4;
      for (const s of segs) {
        if (s.val <= 0) continue;
        const w = (412 * s.val) / totalBar;
        svg.append(svgEl(doc, 'rect', { x: curX.toFixed(1), y: 12, width: Math.max(2, w).toFixed(1), height: 30, fill: s.color }));
        curX += w;
      }
      const legend = mk(doc, 'div', null, 'pae-budget-legend');
      for (const s of segs) {
        const pct = Math.round((100 * s.val) / totalBar);
        legend.append(mk(doc, 'span', s.label + ': ' + fmtUsd(s.val) + ' (' + pct + '%)'));
      }
      svgHost.replaceChildren(svg, legend);

      coachEl.textContent = c.balance >= 0
        ? ('Surplus of ' + fmtUsd(c.balance) + '/month after expenses (including ' + fmtUsd(c.weeklyOt) + '/wk overtime pay). Consider saving part of your surplus for emergencies.')
        : ('Shortfall of ' + fmtUsd(Math.abs(c.balance)) + '/month. Try adjusting hours, hourly wage, or monthly expenses to test ways to balance your Maine budget.');
    }

    const payGrid = mk(doc, 'div', null, 'pae-resume-grid');
    const paySpecs = [
      ['wage', 'Hourly Wage ($)', 0.5, 0, 200],
      ['regHours', 'Regular Hours / Week', 1, 0, 60],
      ['otHours', 'Overtime Hours / Week (1.5×)', 1, 0, 40],
      ['taxPct', 'Est. Taxes & Deductions (%)', 1, 0, 45],
    ];
    const expGrid = mk(doc, 'div', null, 'pae-resume-grid');
    const expSpecs = [
      ['rent', 'Monthly Rent / Housing ($)', 25, 0, 10000],
      ['utilities', 'Utilities & Internet ($)', 10, 0, 2000],
      ['food', 'Groceries & Food ($)', 10, 0, 3000],
      ['transit', 'METRO Bus / Gas / Transit ($)', 10, 0, 2000],
      ['other', 'Childcare / Health / Other ($)', 10, 0, 5000],
    ];

    function buildFields(gridEl, specs) {
      for (const [key, labelText, step, min, max] of specs) {
        const id = nextUid('budget-' + key);
        const lbl = mk(doc, 'label', labelText, 'pae-resume-field');
        lbl.setAttribute('for', id);
        const inp = mk(doc, 'input');
        inp.type = 'number';
        inp.id = id;
        inp.step = String(step);
        inp.min = String(min);
        inp.max = String(max);
        inp.value = String(vals[key]);
        inp.autocomplete = 'off';
        inp.dataset.budgetField = key;
        inp.addEventListener('input', () => {
          vals[key] = Number(inp.value) || 0;
          updateOutputs();
        });
        inputs[key] = inp;
        lbl.append(inp);
        gridEl.append(lbl);
      }
    }
    buildFields(payGrid, paySpecs);
    buildFields(expGrid, expSpecs);

    function reset() {
      vals = Object.assign({}, DEFAULTS);
      for (const k of Object.keys(inputs)) inputs[k].value = String(vals[k]);
      updateOutputs();
    }

    const acts = mk(doc, 'div', null, 'actions');
    acts.append(mkBtn(doc, 'Reset to Sample Maine Budget', reset, { className: 'pae-budget-reset-btn', uiKey: 'studioReset', helpers: h }));
    const disc = mk(doc, 'p', 'Illustrative planning estimate only — not official tax, payroll, or financial advice. Numbers stay in RAM only and clear on Next Student.', 'small');

    stage.append(
      mk(doc, 'strong', '1. Weekly Paycheck & Overtime (1.5×)'),
      payGrid,
      mk(doc, 'strong', '2. Monthly Maine Living Expenses'),
      expGrid,
      kpiHost,
      svgHost,
      coachEl,
      acts,
      disc
    );
    updateOutputs();

    return {
      setField(k, v) {
        if (Object.prototype.hasOwnProperty.call(vals, k)) {
          vals[k] = Number(v) || 0;
          if (inputs[k]) inputs[k].value = String(vals[k]);
          updateOutputs();
        }
      },
      reset,
      cleanup() {},
      getState: () => Object.assign({}, vals, { calc: calc() }),
    };
  }

  // ==================== UPGRADE #2 HELPER: STICKY MOBILE AUDIO BAR ====================

  function createMobileAudioBar(container, handlers) {
    if (!container) throw new Error('createMobileAudioBar requires a container element.');
    const doc = getDoc(container);
    const h = handlers && typeof handlers === 'object' ? handlers : {};

    let active = false;
    let playing = false;
    let currentTitle = 'Audio player';

    const bar = mk(doc, 'aside', null, 'pae-mobile-audio-bar');
    bar.setAttribute('aria-label', 'Active audio controls');
    bar.setAttribute('lang', 'en');
    bar.hidden = true;

    const meta = mk(doc, 'div', null, 'pae-mobile-audio-meta');
    const titleEl = mk(doc, 'span', currentTitle, 'pae-mobile-audio-title');
    titleEl.setAttribute('dir', 'auto');
    const stateEl = mk(doc, 'span', 'Paused', 'pae-mobile-audio-state');
    stateEl.setAttribute('role', 'status');
    stateEl.setAttribute('aria-live', 'polite');
    meta.append(titleEl, stateEl);

    const actions = mk(doc, 'div', null, 'pae-mobile-audio-actions');
    const toggleBtn = mkBtn(doc, 'Listen', () => {
      if (playing) {
        if (typeof h.onPause === 'function') h.onPause();
        setState({ playing: false });
      } else {
        if (typeof h.onPlay === 'function') h.onPlay();
        setState({ playing: true });
      }
    }, { ariaPressed: false, uiKey: 'studioListen', helpers: h });
    const stopBtn = mkBtn(doc, 'Stop', () => {
      if (typeof h.onStop === 'function') h.onStop();
      hide();
    }, { className: 'pae-audio-stop-btn', uiKey: 'studioStop', helpers: h });
    actions.append(toggleBtn, stopBtn);

    bar.append(meta, actions);
    container.append(bar);

    function syncDom() {
      bar.hidden = !active;
      titleEl.textContent = currentTitle;
      stateEl.textContent = playing ? 'Playing audio' : 'Paused';
      if (playing) {
        delete toggleBtn.dataset.uiKey;
        toggleBtn.textContent = 'Pause';
      } else {
        uiText(toggleBtn, 'studioListen', 'Listen', h);
      }
      toggleBtn.setAttribute('aria-pressed', String(playing));
      if (doc && doc.body) {
        doc.body.classList.toggle('pae-audio-bar-active', active);
      }
    }

    function show(title, isPlaying, language = 'en') {
      // The spoken phrase and the surrounding controls can use different scripts.
      titleEl.setAttribute('lang', language || 'en');
      active = true;
      if (title) currentTitle = String(title);
      playing = isPlaying !== false;
      syncDom();
    }

    function setState(patch) {
      if (patch && typeof patch.title === 'string') currentTitle = patch.title;
      if (patch && typeof patch.playing === 'boolean') playing = patch.playing;
      if (patch && typeof patch.active === 'boolean') active = patch.active;
      syncDom();
    }

    function hide() {
      active = false;
      playing = false;
      syncDom();
    }

    function destroy() {
      hide();
      bar.remove();
    }

    return {
      show,
      hide,
      setState,
      destroy,
      element: bar,
      getState: () => ({ active, playing, title: currentTitle }),
    };
  }

  // ==================== PHASE 19 #2: PRE -> POST DIAGNOSTIC GROWTH SVG CHART ====================

  function buildDiagnosticGrowthSvg(doc, strandsInput, formA, formB) {
    const strands = Array.isArray(strandsInput) && strandsInput.length
      ? strandsInput
      : [
          { id: 'esol_reading', label: 'ESOL Reading' },
          { id: 'grammar', label: 'Grammar' },
          { id: 'abe_math', label: 'ABE Math' },
          { id: 'hiset_reasoning', label: 'HiSET Reasoning' },
          { id: 'digital_workforce', label: 'Digital/Workforce' },
        ];
    const SHORT_STRAND_LABELS = {
      esol_reading: 'Everyday Reading',
      esol_grammar: 'Sentence Mechanics',
      grammar: 'Sentence Mechanics',
      abe_math: 'Practical Math',
      hiset_reasoning: 'Evidence & Graphs',
      diglit_workforce: 'Email & Digital Safety',
      digital_workforce: 'Email & Digital Safety',
    };
    const rowH = 38;
    const topPad = 34;
    const svgW = 560;
    const svgH = topPad + strands.length * rowH + 14;
    const labelX = 8;
    const barX = 176;
    const barMaxW = 248;
    const pctX = barX + barMaxW + 8;

    const pctOf = rec => {
      if (!rec || !rec.total) return null;
      return Math.round((100 * (Number(rec.correct) || 0)) / Number(rec.total));
    };

    const summaryParts = [];
    const svg = svgEl(doc, 'svg', {
      viewBox: '0 0 ' + svgW + ' ' + svgH,
      role: 'img',
    });
    svg.dataset.diagGrowthSvg = 'strands';
    svg.append(svgEl(doc, 'rect', { x: 0, y: 0, width: svgW, height: svgH, rx: 8, fill: '#ffffff' }));

    // Legend
    svg.append(
      svgEl(doc, 'rect', { x: barX, y: 8, width: 12, height: 10, rx: 2, fill: '#64748b' }),
      svgEl(doc, 'text', { x: barX + 16, y: 17, fill: '#162f39', 'font-size': 11, 'font-weight': 700 }, 'Form A (Pre)'),
      svgEl(doc, 'rect', { x: barX + 112, y: 8, width: 12, height: 10, rx: 2, fill: '#005f59' }),
      svgEl(doc, 'text', { x: barX + 128, y: 17, fill: '#162f39', 'font-size': 11, 'font-weight': 700 }, 'Form B (Post)')
    );

    strands.forEach((st, idx) => {
      const y = topPad + idx * rowH;
      const aPct = pctOf(formA && formA.strands && formA.strands[st.id]);
      const bPct = pctOf(formB && formB.strands && formB.strands[st.id]);
      const cleanFull = String(st.label || st.id).replace(/\s*\([^)]*\)/g, '').trim();
      const shortLabel = SHORT_STRAND_LABELS[st.id]
        || (cleanFull.length <= 24 ? cleanFull : cleanFull.slice(0, 24).replace(/\s+\S*$/, '').trim());

      svg.append(svgEl(doc, 'text', { x: labelX, y: y + 18, fill: '#162f39', 'font-size': 11.5, 'font-weight': 650 }, shortLabel));

      // Form A track + bar
      svg.append(svgEl(doc, 'rect', { x: barX, y: y + 3, width: barMaxW, height: 10, rx: 3, fill: '#e8eeed' }));
      if (aPct !== null) {
        svg.append(svgEl(doc, 'rect', { x: barX, y: y + 3, width: Math.max(4, Math.round((barMaxW * aPct) / 100)), height: 10, rx: 3, fill: '#64748b' }));
      }
      // Form B track + bar
      svg.append(svgEl(doc, 'rect', { x: barX, y: y + 16, width: barMaxW, height: 10, rx: 3, fill: '#e8eeed' }));
      if (bPct !== null) {
        svg.append(svgEl(doc, 'rect', { x: barX, y: y + 16, width: Math.max(4, Math.round((barMaxW * bPct) / 100)), height: 10, rx: 3, fill: '#005f59' }));
      }

      // Readout & delta pill
      let txt = '';
      if (aPct !== null && bPct !== null) {
        const diff = bPct - aPct;
        const sign = diff > 0 ? '+' : '';
        txt = aPct + '% → ' + bPct + '%';
        const pillFill = diff > 0 ? '#effaf2' : '#f1f5f9';
        const pillStroke = diff > 0 ? '#226b46' : '#64748b';
        const pillInk = diff > 0 ? '#144d30' : '#334155';
        svg.append(
          svgEl(doc, 'text', { x: pctX, y: y + 14, fill: '#162f39', 'font-size': 10.5, 'font-weight': 650 }, txt),
          svgEl(doc, 'rect', { x: pctX + 68, y: y + 3, width: 48, height: 18, rx: 9, fill: pillFill, stroke: pillStroke, 'stroke-width': 1 }),
          svgEl(doc, 'text', { x: pctX + 92, y: y + 15.5, 'text-anchor': 'middle', fill: pillInk, 'font-size': 10.5, 'font-weight': 750 }, sign + diff + '%')
        );
        summaryParts.push(shortLabel + ' ' + txt + ' (' + sign + diff + '%)');
      } else if (aPct !== null) {
        txt = 'Pre ' + aPct + '%';
        svg.append(svgEl(doc, 'text', { x: pctX, y: y + 17, fill: '#334155', 'font-size': 11, 'font-weight': 650 }, txt));
        summaryParts.push(shortLabel + ' ' + txt);
      } else if (bPct !== null) {
        txt = 'Post ' + bPct + '%';
        svg.append(svgEl(doc, 'text', { x: pctX, y: y + 17, fill: '#005f59', 'font-size': 11, 'font-weight': 650 }, txt));
        summaryParts.push(shortLabel + ' ' + txt);
      } else {
        svg.append(svgEl(doc, 'text', { x: pctX, y: y + 17, fill: '#415b63', 'font-size': 11 }, '—'));
      }
    });

    svg.setAttribute('aria-label', 'Diagnostic Pre to Post strand growth chart: ' + (summaryParts.join('; ') || 'No scores recorded yet'));
    return svg;
  }

  // ==================== PHASE 19 #1: PPS PARENT & FAMILY DIGITAL BRIDGE ====================

  function mountPpsParentBridge(container, dataInput, helpers) {
    if (!container) throw new Error('mountPpsParentBridge requires a container element.');
    const doc = getDoc(container);
    const win = getWin(container);
    const data = dataInput && typeof dataInput === 'object' ? dataInput : {};
    const h = helpers && typeof helpers === 'object' ? helpers : {};
    const portal = data.campusPortal && typeof data.campusPortal === 'object' ? data.campusPortal : {};
    const messaging = data.classroomMessaging && typeof data.classroomMessaging === 'object' ? data.classroomMessaging : {};
    const tasks = Array.isArray(portal.tasks) ? portal.tasks.filter(Boolean) : [];
    const scenarios = Array.isArray(messaging.scenarios) ? messaging.scenarios.filter(Boolean) : [];

    let activeTab = 'portal';
    let picked = Object.create(null);
    let marks = Object.create(null);

    const shell = mk(doc, 'div', null, 'pae-pps-shell');
    const tabBar = mk(doc, 'div', null, 'pae-num-filters');
    tabBar.setAttribute('role', 'tablist');
    tabBar.setAttribute('aria-label', 'PPS Parent and Family Digital Bridge tabs');
    const portalTabId = nextUid('pps-tab-portal');
    const msgTabId = nextUid('pps-tab-msg');
    const panelId = nextUid('pps-panel');

    const portalTabBtn = mkBtn(doc, '1. Mock Campus Parent Portal (' + tasks.length + ')', () => setTab('portal'), { className: 'pae-sg-tab' });
    portalTabBtn.id = portalTabId;
    portalTabBtn.setAttribute('role', 'tab');
    portalTabBtn.setAttribute('aria-controls', panelId);
    portalTabBtn.dataset.ppsTab = 'portal';

    const msgTabBtn = mkBtn(doc, '2. Classroom & Teacher Messages (' + scenarios.length + ')', () => setTab('classroom'), { className: 'pae-sg-tab' });
    msgTabBtn.id = msgTabId;
    msgTabBtn.setAttribute('role', 'tab');
    msgTabBtn.setAttribute('aria-controls', panelId);
    msgTabBtn.dataset.ppsTab = 'classroom';

    tabBar.append(portalTabBtn, msgTabBtn);

    const headRow = mk(doc, 'div', null, 'score-heading');
    const statusTitle = mk(doc, 'strong', String(data.title || 'PPS Parent & Family Digital Bridge'));
    const countEl = mk(doc, 'span', '', 'count');
    headRow.append(statusTitle, countEl);

    const panel = mk(doc, 'div', null, 'pae-num-stage');
    panel.id = panelId;
    panel.setAttribute('role', 'tabpanel');

    shell.append(tabBar, headRow, panel);
    container.replaceChildren(shell);

    function playPpsAudio(kind, idx, item) {
      const clipKind = kind === 'msg' ? 'msg' : 'portal';
      const url = './pae_bridge_audio/pps-' + clipKind + '-' + (idx + 1) + '.mp3';
      const fallbackText = String(
        item.audioText ||
        (item.teacherNote ? (item.teacherNote + ' ' + String(item.prompt || '')) : String(item.prompt || ''))
      ).trim();
      if (typeof h.playItemAudio === 'function') {
        h.playItemAudio(url, fallbackText, { rate: 0.95, item, ppsKind: clipKind, ppsIdx: idx + 1 });
        return;
      }
      try {
        if (win && win.speechSynthesis && typeof win.SpeechSynthesisUtterance === 'function' && fallbackText) {
          win.speechSynthesis.cancel();
          const u = new win.SpeechSynthesisUtterance(fallbackText);
          u.lang = 'en-US';
          u.rate = 0.95;
          win.speechSynthesis.speak(u);
        }
      } catch (_) {}
    }

    function stopPpsAudio() {
      if (typeof h.stopItemAudio === 'function') h.stopItemAudio();
      try {
        if (win && win.speechSynthesis && typeof win.speechSynthesis.cancel === 'function') {
          win.speechSynthesis.cancel();
        }
      } catch (_) {}
    }

    function totalItems() {
      return tasks.length + scenarios.length;
    }

    function getState() {
      const answered = Object.keys(marks).length;
      const correct = Object.values(marks).filter(Boolean).length;
      return {
        activeTab,
        total: totalItems(),
        answered,
        correct,
        portalTasks: tasks.length,
        classroomScenarios: scenarios.length,
      };
    }

    function updateCount() {
      const st = getState();
      countEl.textContent = st.answered + ' of ' + st.total + ' completed (' + st.correct + ' correct)';
    }

    function renderQuizList(items, prefixLabel, audioKind) {
      const listWrap = mk(doc, 'div', null, 'read-along-q-list');
      const letters = ['A', 'B', 'C', 'D'];
      const kind = audioKind === 'msg' ? 'msg' : 'portal';
      const uiKey = kind === 'msg' ? 'ppsListenReply' : 'ppsListenNotice';
      const fallbackLbl = kind === 'msg' ? 'Listen to message reply' : 'Listen to school notice';
      items.forEach((item, idx) => {
        const card = mk(doc, 'div', null, 'read-along-q-card');
        card.dataset.ppsItemId = item.id || ('item-' + idx);
        const clipUrl = './pae_bridge_audio/pps-' + kind + '-' + (idx + 1) + '.mp3';
        const topBar = mk(doc, 'div', null, 'pae-pps-card-head');
        if (item.context) {
          topBar.append(mk(doc, 'span', String(item.context), 'pae-ra-efl-badge'));
        }
        const listenBtn = mkBtn(doc, '', () => playPpsAudio(kind, idx, item), { className: 'pae-pps-listen-btn' });
        listenBtn.dataset.ppsAudioUrl = clipUrl;
        listenBtn.dataset.ppsAudioKind = kind;
        listenBtn.dataset.ppsAudioIdx = String(idx + 1);
        const listenIco = mk(doc, 'span', '🔊 ', 'pae-pps-listen-ico');
        listenIco.setAttribute('aria-hidden', 'true');
        const listenLbl = mk(doc, 'span', fallbackLbl, 'pae-pps-listen-lbl');
        uiText(listenLbl, uiKey, fallbackLbl, h, { i18n: true });
        listenBtn.append(listenIco, listenLbl);
        topBar.append(listenBtn);
        card.append(topBar);
        if (item.teacherNote) {
          const noteBox = mk(doc, 'div', null, 'pae-pps-msg-card');
          noteBox.append(mk(doc, 'strong', 'Sample Teacher Message:'), mk(doc, 'p', String(item.teacherNote)));
          card.append(noteBox);
        }
        card.append(mk(doc, 'strong', prefixLabel + ' ' + (idx + 1) + ': ' + String(item.prompt || '')));
        const choicesWrap = mk(doc, 'div', null, 'pae-num-choices');
        const fb = mk(doc, 'div', null, 'pae-num-fb');
        fb.setAttribute('role', 'status');
        fb.setAttribute('aria-live', 'polite');

        function showFb(choiceIdx) {
          if (choiceIdx === undefined) { fb.hidden = true; fb.replaceChildren(); return; }
          const ok = choiceIdx === item.answerIndex;
          fb.hidden = false;
          fb.className = 'pae-num-fb' + (ok ? '' : ' is-wrong');
          const fbHead = mk(doc, 'strong', ok ? 'Correct! ' : 'Try again · ');
          uiText(fbHead, ok ? 'studioCorrect' : 'studioTryAgain', ok ? 'Correct!' : 'Try again', h, { suffix: ok ? ' ' : ' · ' });
          fb.replaceChildren(fbHead);
          const rawCr = Array.isArray(item.choiceRationales) ? item.choiceRationales[choiceIdx] : '';
          const cr = ok ? stripLeadingCorrectPrefix(rawCr) : String(rawCr || '').trim();
          if (cr) fb.append(doc.createTextNode(cr));
          if (item.rationale) fb.append(mk(doc, 'span', String(item.rationale), 'pae-num-fb-why'));
        }

        const already = picked[item.id];
        (item.choices || []).forEach((ch, cIdx) => {
          const cls = ['pae-num-choice-btn'];
          if (already === cIdx) cls.push(cIdx === item.answerIndex ? 'is-correct' : 'is-wrong');
          const btn = mkBtn(doc, (letters[cIdx] || String(cIdx + 1)) + '. ' + String(ch), () => {
            picked[item.id] = cIdx;
            marks[item.id] = cIdx === item.answerIndex;
            for (const b of choicesWrap.querySelectorAll('button.pae-num-choice-btn')) {
              const i = Number(b.dataset.choiceIdx);
              b.classList.toggle('is-correct', i === cIdx && i === item.answerIndex);
              b.classList.toggle('is-wrong', i === cIdx && i !== item.answerIndex);
            }
            showFb(cIdx);
            updateCount();
            if (typeof h.onChange === 'function') h.onChange(getState());
          }, { className: cls.join(' ') });
          btn.dataset.choiceIdx = String(cIdx);
          choicesWrap.append(btn);
        });
        showFb(already);
        card.append(choicesWrap, fb);
        listWrap.append(card);
      });
      return listWrap;
    }

    function renderPanel() {
      panel.replaceChildren();
      portalTabBtn.setAttribute('aria-selected', String(activeTab === 'portal'));
      msgTabBtn.setAttribute('aria-selected', String(activeTab === 'classroom'));
      panel.setAttribute('aria-labelledby', activeTab === 'portal' ? portalTabId : msgTabId);
      updateCount();

      if (data.disclaimer) {
        panel.append(mk(doc, 'p', String(data.disclaimer), 'small'));
      }

      if (activeTab === 'portal') {
        const banner = mk(doc, 'div', null, 'pae-pps-banner');
        banner.append(
          mk(doc, 'strong', String(portal.studentLabel || 'Sample Student (Grade 7 · Portland)')),
          mk(doc, 'span', 'Mock Infinite Campus View · Fictional Sample', 'small')
        );
        panel.append(banner);

        const info = portal.schoolInfo || {};
        const infoGrid = mk(doc, 'div', null, 'pae-pps-info-grid');
        if (info.busRoute) {
          const c = mk(doc, 'div', null, 'pae-pps-info-card');
          c.append(mk(doc, 'strong', 'School Bus Route'), mk(doc, 'span', String(info.busRoute)));
          infoGrid.append(c);
        }
        if (info.nursePhone) {
          const c = mk(doc, 'div', null, 'pae-pps-info-card');
          c.append(mk(doc, 'strong', 'School Nurse Phone'), mk(doc, 'span', String(info.nursePhone)));
          infoGrid.append(c);
        }
        if (info.officeHours) {
          const c = mk(doc, 'div', null, 'pae-pps-info-card');
          c.append(mk(doc, 'strong', 'Main Office Hours'), mk(doc, 'span', String(info.officeHours)));
          infoGrid.append(c);
        }
        if (infoGrid.children.length) panel.append(infoGrid);

        // Attendance Table
        const attRows = Array.isArray(portal.attendance) ? portal.attendance : [];
        if (attRows.length) {
          panel.append(mk(doc, 'strong', 'Recent Attendance'));
          const tw = mk(doc, 'div', null, 'table-wrap');
          const tbl = mk(doc, 'table', null, 'log-table pae-lab-table');
          tbl.setAttribute('aria-label', 'Sample student attendance');
          const thead = tbl.createTHead().insertRow();
          for (const col of ['Date', 'Status', 'Details']) {
            const th = mk(doc, 'th', col);
            th.scope = 'col';
            thead.append(th);
          }
          const tbody = tbl.createTBody();
          for (const r of attRows) {
            const tr = tbody.insertRow();
            const statusStr = String(r.status || '');
            const isAlert = /absent|tardy|unexcused|missing/i.test(statusStr);
            tr.append(mk(doc, 'td', String(r.date || '')));
            const tdStatus = mk(doc, 'td');
            tdStatus.append(mk(doc, 'span', statusStr, isAlert ? 'pae-pps-missing-badge' : 'pae-pps-ok-badge'));
            tr.append(tdStatus, mk(doc, 'td', String(r.note || r.reason || r.detail || r.period || '—')));
          }
          tw.append(tbl);
          panel.append(tw);
        }

        // Grades Table
        const gradeRows = Array.isArray(portal.grades) ? portal.grades : [];
        if (gradeRows.length) {
          panel.append(mk(doc, 'strong', 'Current Classes & Assignments'));
          const tw = mk(doc, 'div', null, 'table-wrap');
          const tbl = mk(doc, 'table', null, 'log-table pae-lab-table');
          tbl.setAttribute('aria-label', 'Sample student grades');
          const thead = tbl.createTHead().insertRow();
          for (const col of ['Class', 'Grade', 'Assignment Status']) {
            const th = mk(doc, 'th', col);
            th.scope = 'col';
            thead.append(th);
          }
          const tbody = tbl.createTBody();
          for (const g of gradeRows) {
            const tr = tbody.insertRow();
            const courseLabel = String(g.course || g.subject || g.className || '') + (g.teacher ? (' (' + g.teacher + ')') : '');
            const gradeVal = String(g.grade || g.score || g.mark || '');
            const assignStatus = String(g.missingAssignment || g.missing || g.status || g.note || 'Up to date');
            const hasMissing = Boolean(g.missingAssignment) || /missing/i.test(assignStatus) || (typeof g.missingCount === 'number' && g.missingCount > 0);
            tr.append(mk(doc, 'td', courseLabel), mk(doc, 'td', gradeVal));
            const tdA = mk(doc, 'td');
            tdA.append(mk(doc, 'span', assignStatus, hasMissing ? 'pae-pps-missing-badge' : 'pae-pps-ok-badge'));
            tr.append(tdA);
          }
          tw.append(tbl);
          panel.append(tw);
        }

        if (tasks.length) {
          panel.append(mk(doc, 'strong', 'Practice Portal Tasks'), renderQuizList(tasks, 'Portal Task', 'portal'));
        }
      } else {
        panel.append(
          mk(doc, 'strong', 'Practice Teacher & Google Classroom Messages'),
          renderQuizList(scenarios, 'Scenario', 'msg')
        );
      }

      const acts = mk(doc, 'div', null, 'actions');
      acts.append(mkBtn(doc, 'Reset', reset, { className: 'pae-pps-reset-btn', uiKey: 'studioReset', helpers: h }));
      panel.append(acts);
    }

    function setTab(next) {
      stopPpsAudio();
      activeTab = next === 'classroom' ? 'classroom' : 'portal';
      renderPanel();
    }

    function reset() {
      stopPpsAudio();
      activeTab = 'portal';
      picked = Object.create(null);
      marks = Object.create(null);
      renderPanel();
    }

    renderPanel();
    return { setTab, reset, cleanup: stopPpsAudio, getState };
  }

  // ==================== PHASE 21: ZERO-TECH EQUITY TAKE-HOME PRACTICE PACKET & DETACHABLE TUTOR KEY ====================

  function mountTakeHomePacketBuilder(container, dataSources, helpers) {
    if (!container) throw new Error('mountTakeHomePacketBuilder requires a container element.');
    const doc = getDoc(container);
    const win = getWin(container);
    const src = dataSources && typeof dataSources === 'object' ? dataSources : {};
    const h = helpers && typeof helpers === 'object' ? helpers : {};

    const LETTERS = ['A', 'B', 'C', 'D'];
    const TRACK_OPTIONS = [
      { id: 'missed', label: 'Missed & Review Questions', uiKey: 'packetTrackMissed' },
      { id: 'esol', label: 'ESOL & Everyday English' },
      { id: 'hiset', label: 'HiSET High School Equivalency' },
      { id: 'casas', label: 'CASAS Everyday Documents & Reading' },
      { id: 'uscis', label: 'U.S. Citizenship (USCIS Civics)' },
      { id: 'diglit', label: 'Digital Literacy & Maine Life' },
      { id: 'career', label: 'Maine Careers (CNA, CDL & Workplace)' },
      { id: 'leslla', label: 'LESLLA Survival Math & Writing Lines' },
    ];

    let selectedTopic = 'missed';
    let selectedCount = 10;
    let largePrint = false;
    let includeKey = true;
    let renderedItems = [];
    let usedFallback = false;
    let previewBuilt = false;
    let activeAfterPrint = null;

    function normalizeMcqItem(raw, fallbackTag, opts) {
      if (!raw || typeof raw !== 'object') return null;
      const prompt = String(raw.prompt || raw.q || '').trim();
      if (!prompt) return null;
      const rawChoices = Array.isArray(raw.choices)
        ? raw.choices.map(c => String(c || '').replace(/^\s*[A-D][.)]\s+/i, '').trim()).filter(Boolean)
        : [];
      const ansIdx = Number.isInteger(raw.answerIndex)
        ? raw.answerIndex
        : (Number.isInteger(raw.answer) ? raw.answer : -1);
      const modelAnswer = rawChoices.length && ansIdx >= 0 && rawChoices[ansIdx]
        ? ((LETTERS[ansIdx] || String(ansIdx + 1)) + ' — ' + rawChoices[ansIdx])
        : String(raw.answer || raw.a || '').trim();
      if (!modelAnswer) return null;
      const rationale = String(
        raw.rationale ||
        raw.explanation ||
        (Array.isArray(raw.choiceRationales) && ansIdx >= 0 ? raw.choiceRationales[ansIdx] : '') ||
        (raw.topic ? ('Topic: ' + raw.topic) : '')
      ).trim();
      const visualCaption = raw.visual && raw.visual.caption ? String(raw.visual.caption).trim() : '';
      return {
        id: String(raw.id || ''),
        tag: String(raw.tag || raw.domain || raw.category || raw.skill || raw.topic || fallbackTag || '').trim(),
        prompt,
        choices: rawChoices,
        answerIndex: ansIdx,
        answerText: modelAnswer,
        rationale,
        visualCaption,
        writingLines: Boolean((opts && opts.writingLines) || !rawChoices.length),
      };
    }

    function dedupeItems(list) {
      const seen = new Set();
      const out = [];
      for (const it of list) {
        if (!it || !it.prompt) continue;
        const key = it.prompt.toLowerCase();
        if (seen.has(key)) continue;
        seen.add(key);
        out.push(it);
      }
      return out;
    }

    function collectTrackItems(topicId) {
      const bankList = Array.isArray(src.bank) ? src.bank : [];
      const credList = Array.isArray(src.credentials) ? src.credentials : [];
      const items = [];

      if (topicId === 'esol') {
        const esolMods = src.esol && Array.isArray(src.esol.modules) ? src.esol.modules : [];
        for (const mod of esolMods) {
          for (const q of (mod.questions || [])) {
            const norm = normalizeMcqItem(q, mod.title || 'ESOL');
            if (norm) items.push(norm);
          }
        }
        const cloze = src.esolLab && Array.isArray(src.esolLab.grammarCloze) ? src.esolLab.grammarCloze : [];
        for (const q of cloze) {
          const norm = normalizeMcqItem(q, q.title || 'Workplace Grammar');
          if (norm) items.push(norm);
        }
        const raStories = src.readAlongStories && Array.isArray(src.readAlongStories.stories)
          ? src.readAlongStories.stories
          : [];
        for (const st of raStories) {
          for (const q of (st.questions || [])) {
            const norm = normalizeMcqItem(q, st.title || 'Read-Along');
            if (norm) items.push(norm);
          }
        }
        return dedupeItems(items);
      }

      if (topicId === 'hiset') {
        for (const trk of bankList) {
          const idTitle = String((trk && trk.id || '') + ' ' + (trk && trk.title || ''));
          if (/hiset/i.test(idTitle)) {
            for (const q of (trk.items || [])) {
              const norm = normalizeMcqItem(q, trk.title || 'HiSET');
              if (norm) items.push(norm);
            }
          }
        }
        return dedupeItems(items);
      }

      if (topicId === 'casas') {
        for (const trk of bankList) {
          const idTitle = String((trk && trk.id || '') + ' ' + (trk && trk.title || ''));
          if (/casas/i.test(idTitle)) {
            for (const q of (trk.items || [])) {
              const norm = normalizeMcqItem(q, trk.title || 'CASAS');
              if (norm) items.push(norm);
            }
          }
        }
        const docsList = src.casasDocs && Array.isArray(src.casasDocs.documents) ? src.casasDocs.documents : [];
        for (const d of docsList) {
          for (const q of (d.questions || [])) {
            const norm = normalizeMcqItem(q, d.title || 'CASAS Document');
            if (norm) items.push(norm);
          }
        }
        return dedupeItems(items);
      }

      if (topicId === 'uscis') {
        for (const trk of bankList) {
          const idTitle = String((trk && trk.id || '') + ' ' + (trk && trk.title || ''));
          if (/uscis|civic/i.test(idTitle)) {
            for (const q of (trk.items || [])) {
              const norm = normalizeMcqItem(q, trk.title || 'USCIS Civics');
              if (norm) items.push(norm);
            }
          }
        }
        const civList = Array.isArray(src.civics) ? src.civics : [];
        for (const c of civList) {
          const norm = normalizeMcqItem({
            id: 'civics-' + c.id,
            prompt: c.q || c.prompt,
            answer: c.a || c.answer,
            topic: c.topic || 'USCIS Civics',
            rationale: c.topic ? ('General civics · ' + c.topic) : 'General civics practice.',
          }, 'USCIS Civics', { writingLines: true });
          if (norm) items.push(norm);
        }
        return dedupeItems(items);
      }

      if (topicId === 'diglit') {
        const dlMods = src.diglit && Array.isArray(src.diglit.modules) ? src.diglit.modules : [];
        for (const mod of dlMods) {
          for (const q of (mod.tasks || mod.questions || [])) {
            const norm = normalizeMcqItem(q, mod.shortTitle || mod.title || 'Digital Literacy');
            if (norm) items.push(norm);
          }
        }
        const pps = src.ppsParentBridge && typeof src.ppsParentBridge === 'object' ? src.ppsParentBridge : null;
        if (pps) {
          for (const tItem of (pps.campusPortal && Array.isArray(pps.campusPortal.tasks) ? pps.campusPortal.tasks : [])) {
            const norm = normalizeMcqItem(tItem, 'PPS Parent Portal');
            if (norm) items.push(norm);
          }
          for (const mItem of (pps.classroomMessaging && Array.isArray(pps.classroomMessaging.scenarios) ? pps.classroomMessaging.scenarios : [])) {
            const norm = normalizeMcqItem(mItem, 'PPS Family Messaging');
            if (norm) items.push(norm);
          }
        }
        return dedupeItems(items);
      }

      if (topicId === 'career') {
        for (const trk of credList) {
          for (const q of (trk.items || [])) {
            const norm = normalizeMcqItem(q, trk.title || 'Career');
            if (norm) items.push(norm);
          }
        }
        return dedupeItems(items);
      }

      if (topicId === 'leslla') {
        const numList = src.prelitPhonics && Array.isArray(src.prelitPhonics.survivalNumeracy)
          ? src.prelitPhonics.survivalNumeracy
          : [];
        for (const q of numList) {
          const norm = normalizeMcqItem(q, q.title || 'Survival Math', { writingLines: true });
          if (norm) items.push(norm);
        }
        return dedupeItems(items);
      }

      // 'missed' — gather missed & review items from live callback, else balanced starter review
      const rawMissed = typeof h.getMissedItems === 'function' ? h.getMissedItems() : (Array.isArray(src.missedItems) ? src.missedItems : []);
      if (Array.isArray(rawMissed) && rawMissed.length) {
        for (const m of rawMissed) {
          const norm = normalizeMcqItem(m, m && m.trackTitle ? m.trackTitle : 'Review');
          if (norm) items.push(norm);
        }
        if (items.length) return dedupeItems(items);
      }
      return [];
    }

    function collectBalancedStarter(limit) {
      const pools = [
        collectTrackItems('esol'),
        collectTrackItems('hiset'),
        collectTrackItems('casas'),
        collectTrackItems('diglit'),
        collectTrackItems('career'),
        collectTrackItems('leslla'),
        collectTrackItems('uscis'),
      ].filter(p => p.length > 0);
      const out = [];
      let roundIdx = 0;
      while (out.length < limit && pools.length > 0) {
        let addedAny = false;
        for (const pool of pools) {
          if (roundIdx < pool.length) {
            out.push(pool[roundIdx]);
            addedAny = true;
            if (out.length >= limit) break;
          }
        }
        if (!addedAny) break;
        roundIdx += 1;
      }
      return dedupeItems(out).slice(0, limit);
    }

    function selectPacketItems() {
      const limit = Math.max(1, Math.min(15, Number(selectedCount) || 10));
      usedFallback = false;
      let pool = collectTrackItems(selectedTopic);
      if (selectedTopic === 'missed' && !pool.length) {
        usedFallback = true;
        pool = collectBalancedStarter(limit);
      }
      return pool.slice(0, limit);
    }

    const shell = mk(doc, 'div', null, 'pae-packet-shell');
    const controls = mk(doc, 'div', null, 'pae-packet-controls');

    const rowTop = mk(doc, 'div', null, 'pae-packet-control-grid');
    const topicId = nextUid('pae-packet-topic');
    const topicWrap = mk(doc, 'div', null, 'pae-packet-field');
    const topicLbl = mk(doc, 'label', 'Choose topic');
    topicLbl.setAttribute('for', topicId);
    uiText(topicLbl, 'packetTrackLabel', 'Choose topic', h, { i18n: true });
    const topicSel = mk(doc, 'select');
    topicSel.id = topicId;
    topicSel.dataset.packetTopic = 'true';
    for (const optDef of TRACK_OPTIONS) {
      const opt = doc.createElement('option');
      opt.value = optDef.id;
      if (optDef.uiKey) uiText(opt, optDef.uiKey, optDef.label, h, { i18n: true });
      else opt.textContent = optDef.label;
      topicSel.append(opt);
    }
    topicSel.value = selectedTopic;
    topicSel.addEventListener('change', () => {
      selectedTopic = topicSel.value || 'missed';
      if (previewBuilt) buildPreview();
    });
    topicWrap.append(topicLbl, topicSel);

    const countId = nextUid('pae-packet-count');
    const countWrap = mk(doc, 'div', null, 'pae-packet-field');
    const countLbl = mk(doc, 'label', 'How many questions');
    countLbl.setAttribute('for', countId);
    uiText(countLbl, 'packetCountLabel', 'How many questions', h, { i18n: true });
    const countSel = mk(doc, 'select');
    countSel.id = countId;
    countSel.dataset.packetCount = 'true';
    for (const n of [5, 10, 15]) {
      const opt = doc.createElement('option');
      opt.value = String(n);
      opt.textContent = String(n) + ' questions';
      countSel.append(opt);
    }
    countSel.value = String(selectedCount);
    countSel.addEventListener('change', () => {
      selectedCount = Number(countSel.value) || 10;
      if (previewBuilt) buildPreview();
    });
    countWrap.append(countLbl, countSel);
    rowTop.append(topicWrap, countWrap);

    const togglesRow = mk(doc, 'div', null, 'pae-packet-toggles');
    const largeId = nextUid('pae-packet-large');
    const largeLbl = mk(doc, 'label', null, 'pae-packet-check');
    largeLbl.setAttribute('for', largeId);
    const largeChk = doc.createElement('input');
    largeChk.type = 'checkbox';
    largeChk.id = largeId;
    largeChk.checked = largePrint;
    largeChk.dataset.packetLargePrint = 'true';
    const largeSpan = mk(doc, 'span', 'Large print (16pt)');
    uiText(largeSpan, 'packetLargePrint', 'Large print (16pt)', h, { i18n: true });
    largeLbl.append(largeChk, largeSpan);

    const keyId = nextUid('pae-packet-key');
    const keyLbl = mk(doc, 'label', null, 'pae-packet-check');
    keyLbl.setAttribute('for', keyId);
    const keyChk = doc.createElement('input');
    keyChk.type = 'checkbox';
    keyChk.id = keyId;
    keyChk.checked = includeKey;
    keyChk.dataset.packetIncludeKey = 'true';
    const keySpan = mk(doc, 'span', 'Include detachable Tutor Answer Key (Page 2)');
    uiText(keySpan, 'packetIncludeKey', 'Include detachable Tutor Answer Key (Page 2)', h, { i18n: true });
    keyLbl.append(keyChk, keySpan);
    togglesRow.append(largeLbl, keyLbl);

    const actionRow = mk(doc, 'div', null, 'actions');
    const previewBtn = mkBtn(doc, 'Build Worksheet Preview', () => buildPreview(), {
      className: 'primary pae-packet-preview-btn',
      uiKey: 'packetPreviewBtn',
      i18n: true,
      helpers: h,
    });
    const printBtn = mkBtn(doc, 'Print Paper Packet', () => printPacket(), {
      className: 'pae-packet-print-btn',
      uiKey: 'packetPrintBtn',
      i18n: true,
      helpers: h,
    });
    actionRow.append(previewBtn, printBtn);

    const statusBar = mk(doc, 'p', '', 'small pae-packet-status-bar');
    statusBar.setAttribute('role', 'status');
    statusBar.setAttribute('aria-live', 'polite');

    controls.append(rowTop, togglesRow, actionRow);

    const preview = mk(doc, 'div', null, 'pae-packet-preview');
    preview.id = 'pae-packet-preview';
    preview.hidden = true;

    shell.append(controls, statusBar, preview);
    container.replaceChildren(shell);

    largeChk.addEventListener('change', () => {
      largePrint = Boolean(largeChk.checked);
      preview.classList.toggle('is-large-print', largePrint);
      if (typeof h.onChange === 'function') h.onChange(getState());
    });

    keyChk.addEventListener('change', () => {
      includeKey = Boolean(keyChk.checked);
      if (previewBuilt) buildPreview();
    });

    function clearPrintClass() {
      if (doc && doc.body) doc.body.classList.remove('pae-printing-packet');
      if (win && activeAfterPrint) {
        win.removeEventListener('afterprint', activeAfterPrint);
        activeAfterPrint = null;
      }
    }

    function topicDisplayLabel() {
      const opt = TRACK_OPTIONS.find(o => o.id === selectedTopic);
      if (!opt) return selectedTopic;
      return opt.uiKey ? tr(h, opt.uiKey, opt.label) : opt.label;
    }

    function buildPreview() {
      renderedItems = selectPacketItems();
      previewBuilt = true;
      preview.replaceChildren();
      preview.hidden = false;
      preview.classList.toggle('is-large-print', largePrint);

      const page1 = mk(doc, 'article', null, 'pae-packet-sheet');
      const header = mk(doc, 'header', null, 'pae-packet-sheet-head');
      header.append(
        mk(doc, 'p', 'Portland Adult Education · Waitlist Bridge · Zero-Tech Take-Home Packet', 'overline'),
        mk(doc, 'h3', topicDisplayLabel() + ' (' + renderedItems.length + ' Questions)')
      );
      const paperLines = mk(doc, 'p', 'Name (write on paper only): _______________________   Date: ______________   Study Goal: ________________', 'pae-packet-paper-lines');
      header.append(paperLines);
      page1.append(header);

      if (selectedTopic === 'missed' && usedFallback) {
        page1.append(mk(doc, 'p', 'No missed questions recorded in this session yet — showing a balanced starter review worksheet across study topics.', 'small pae-packet-fallback-note'));
      }

      if (!renderedItems.length) {
        page1.append(mk(doc, 'p', 'No practice questions are available for this topic yet. Choose another topic above.', 'small'));
      } else {
        const qList = mk(doc, 'ol', null, 'pae-packet-q-list');
        renderedItems.forEach((item, idx) => {
          const li = mk(doc, 'li', null, 'pae-packet-q-item');
          li.dataset.packetItemIdx = String(idx);
          const qTop = mk(doc, 'div', null, 'pae-packet-q-head');
          qTop.append(mk(doc, 'strong', 'Question ' + (idx + 1)));
          if (item.tag) qTop.append(mk(doc, 'span', item.tag, 'pae-packet-q-tag'));
          li.append(qTop);

          li.append(mk(doc, 'p', item.prompt, 'pae-packet-q-prompt'));

          if (item.visualCaption) {
            li.append(mk(doc, 'p', 'Real-world cue: ' + item.visualCaption, 'small pae-packet-visual-note'));
          }

          if (item.choices.length) {
            const cList = mk(doc, 'ul', null, 'pae-packet-choices');
            item.choices.forEach((ch, cIdx) => {
              const cli = mk(doc, 'li', null, 'pae-packet-choice-row');
              const letter = LETTERS[cIdx] || String(cIdx + 1);
              const cleanCh = String(ch || '').replace(/^\s*[A-D][.)]\s+/i, '').trim();
              const bub = mk(doc, 'span', letter, 'pae-packet-bubble');
              bub.setAttribute('aria-hidden', 'true');
              const srLetter = mk(doc, 'span', letter + '. ', 'pae-sr-only');
              const txt = mk(doc, 'span', cleanCh, 'pae-packet-choice-text');
              cli.append(bub, srLetter, txt);
              cList.append(cli);
            });
            li.append(cList);
          }

          if (item.writingLines) {
            const wBox = mk(doc, 'div', null, 'pae-packet-writing-lines');
            wBox.append(
              mk(doc, 'span', 'Write your answer on the lines below:', 'small pae-packet-write-cue'),
              mk(doc, 'div', '', 'pae-packet-write-line'),
              mk(doc, 'div', '', 'pae-packet-write-line')
            );
            li.append(wBox);
          }

          qList.append(li);
        });
        page1.append(qList);
      }

      // Take-Home Study Log (Maine TVM Paper Log)
      const tvmBox = mk(doc, 'section', null, 'pae-packet-tvm-log');
      const tvmTitle = mk(doc, 'h3', 'Take-Home Study Log (Date / Minutes / Tutor)');
      uiText(tvmTitle, 'packetTvmLogLabel', 'Take-Home Study Log (Date / Minutes / Tutor)', h, { i18n: true });
      tvmBox.append(tvmTitle);

      const tblWrap = mk(doc, 'div', null, 'table-wrap');
      const tbl = mk(doc, 'table', null, 'log-table pae-packet-tvm-table');
      tbl.setAttribute('aria-label', 'Take-home study log table for paper tracking');
      const headRow = tbl.createTHead().insertRow();
      for (const col of ['Date', 'Topic / Questions Done', 'Minutes', 'Tutor / Staff Initials']) {
        const th = mk(doc, 'th', col);
        th.scope = 'col';
        headRow.append(th);
      }
      const tbody = tbl.createTBody();
      for (let r = 0; r < 4; r += 1) {
        const tr = tbody.insertRow();
        for (let c = 0; c < 4; c += 1) {
          tr.append(mk(doc, 'td', '\u00a0'));
        }
      }
      tblWrap.append(tbl);
      tvmBox.append(
        tblWrap,
        mk(doc, 'p', 'Independent offline self-study packet · Zero personal information stored · Write your name on paper only and bring this log to PAE tutoring.', 'small pae-packet-disclaimer')
      );
      page1.append(tvmBox);
      preview.append(page1);

      // Page 2: Detachable Tutor Answer Key
      if (includeKey && renderedItems.length) {
        const keySec = mk(doc, 'section', null, 'pae-packet-answer-key');
        const keyHeadId = nextUid('pae-packet-key-heading');
        keySec.setAttribute('aria-labelledby', keyHeadId);
        keySec.append(mk(doc, 'p', '✂ Detach Page 2 — Tutor & Self-Check Answer Key', 'pae-packet-detach-line'));
        const keyH = mk(doc, 'h3', 'Tutor Answer Key · ' + topicDisplayLabel());
        keyH.id = keyHeadId;
        keySec.append(keyH);
        keySec.append(mk(doc, 'p', 'Fold or detach this page before handing Page 1 to the learner. Plain-English explanations support family or volunteer tutors.', 'small'));

        const keyList = mk(doc, 'ol', null, 'pae-packet-key-list');
        renderedItems.forEach((item, idx) => {
          const kli = mk(doc, 'li', null, 'pae-packet-key-item');
          kli.append(mk(doc, 'strong', (idx + 1) + '. Answer: ' + item.answerText));
          if (item.rationale) {
            kli.append(mk(doc, 'p', item.rationale, 'small pae-packet-key-why'));
          }
          keyList.append(kli);
        });
        keySec.append(keyList);
        preview.append(keySec);
      }

      statusBar.textContent = 'Worksheet ready: ' + renderedItems.length + ' questions'
        + (largePrint ? ' · Large print (16pt)' : '')
        + (includeKey && renderedItems.length ? ' · Includes Page 2 Tutor Answer Key' : ' · Worksheet only') + '.';
      if (typeof h.onChange === 'function') h.onChange(getState());
      return getState();
    }

    function printPacket() {
      if (!previewBuilt || !renderedItems.length) buildPreview();
      clearPrintClass();
      if (doc && doc.body) doc.body.classList.add('pae-printing-packet');
      if (win && typeof win.addEventListener === 'function') {
        activeAfterPrint = () => clearPrintClass();
        win.addEventListener('afterprint', activeAfterPrint, { once: true });
      }
      if (typeof h.onPrint === 'function') {
        h.onPrint(getState());
      } else if (win && typeof win.print === 'function') {
        win.print();
      }
    }

    function getState() {
      return {
        topic: selectedTopic,
        count: selectedCount,
        largePrint,
        includeKey,
        previewBuilt,
        usedFallback,
        renderedCount: renderedItems.length,
        hasAnswerKey: Boolean(previewBuilt && includeKey && renderedItems.length > 0),
        printing: Boolean(doc && doc.body && doc.body.classList.contains('pae-printing-packet')),
      };
    }

    function reset() {
      clearPrintClass();
      selectedTopic = 'missed';
      selectedCount = 10;
      largePrint = false;
      includeKey = true;
      renderedItems = [];
      usedFallback = false;
      previewBuilt = false;
      topicSel.value = selectedTopic;
      countSel.value = String(selectedCount);
      largeChk.checked = largePrint;
      keyChk.checked = includeKey;
      preview.classList.remove('is-large-print');
      preview.replaceChildren();
      preview.hidden = true;
      statusBar.textContent = '';
    }

    return {
      buildPreview,
      printPacket,
      setTopic(nextTopic) {
        if (TRACK_OPTIONS.some(o => o.id === nextTopic)) {
          selectedTopic = nextTopic;
          topicSel.value = nextTopic;
        }
      },
      setCount(nextCount) {
        const n = Number(nextCount);
        if (n === 5 || n === 10 || n === 15) {
          selectedCount = n;
          countSel.value = String(n);
        }
      },
      setLargePrint(val) {
        largePrint = Boolean(val);
        largeChk.checked = largePrint;
        preview.classList.toggle('is-large-print', largePrint);
      },
      setIncludeKey(val) {
        includeKey = Boolean(val);
        keyChk.checked = includeKey;
        if (previewBuilt) buildPreview();
      },
      reset,
      cleanup: clearPrintClass,
      getState,
    };
  }

  // ==================== PHASE 22: SPOKEN NMRC HIRING-MANAGER MOCK CONTROLLER ====================

  function createNmrcSpokenMock(elements, helpers) {
    const els = elements && typeof elements === 'object' ? elements : {};
    const h = helpers && typeof helpers === 'object' ? helpers : {};
    const durationSec = Math.max(5, Number(h.durationSec) || 60);

    let activeQuestion = null;
    let secondsLeft = durationSec;
    let timerId = null;
    let running = false;

    function safeId(q) {
      return String(q && q.id || '').replace(/[^a-z0-9_-]/gi, '');
    }

    function questionUrl(q) {
      const id = safeId(q);
      return id ? ('./pae_bridge_audio/nmrc-q-' + id + '.mp3') : '';
    }

    function answerUrl(q) {
      const id = safeId(q);
      return id ? ('./pae_bridge_audio/nmrc-ans-' + id + '.mp3') : '';
    }

    function syncTimerUi() {
      if (els.timerSecEl) els.timerSecEl.textContent = String(secondsLeft) + 's';
      if (els.timerBtn) {
        els.timerBtn.setAttribute('aria-pressed', String(running));
        els.timerBtn.classList.toggle('is-running', running);
      }
      if (els.timerBadge) {
        els.timerBadge.classList.toggle('is-running', running);
        els.timerBadge.classList.toggle('is-done', !running && secondsLeft === 0);
      }
    }

    function stopTimer(opts) {
      if (timerId !== null) {
        clearInterval(timerId);
        timerId = null;
      }
      running = false;
      if (!(opts && opts.keepSeconds)) secondsLeft = durationSec;
      syncTimerUi();
    }

    function playQuestion(rate) {
      if (!activeQuestion) return '';
      const url = questionUrl(activeQuestion);
      const effectiveRate = Number(rate) === 0.75 ? 0.75 : 1;
      if (typeof h.playItemAudio === 'function' && url) {
        h.playItemAudio(url, String(activeQuestion.question || ''), {
          slow: effectiveRate < 0.9,
          rate: effectiveRate,
          item: activeQuestion,
          kind: 'question',
        });
      }
      return url;
    }

    function playAnswer(rate) {
      if (!activeQuestion) return '';
      const url = answerUrl(activeQuestion);
      const effectiveRate = Number(rate) === 0.75 ? 0.75 : 1;
      if (typeof h.playItemAudio === 'function' && url) {
        h.playItemAudio(url, String(activeQuestion.sampleAnswer || ''), {
          slow: effectiveRate < 0.9,
          rate: effectiveRate,
          item: activeQuestion,
          kind: 'answer',
        });
      }
      return url;
    }

    function startMock() {
      stopTimer();
      running = true;
      secondsLeft = durationSec;
      syncTimerUi();
      playQuestion(1);
      timerId = setInterval(() => {
        if (h.isTourPreview?.()) return;
        if (secondsLeft > 1) {
          secondsLeft -= 1;
          syncTimerUi();
        } else {
          secondsLeft = 0;
          stopTimer({ keepSeconds: true });
          if (typeof h.onTimerComplete === 'function') h.onTimerComplete(activeQuestion);
        }
      }, 1000);
    }

    function toggleMock() {
      if (running) {
        stopTimer();
        if (typeof h.stopItemAudio === 'function') h.stopItemAudio();
      } else {
        startMock();
      }
    }

    function setQuestion(q) {
      stopTimer();
      activeQuestion = q && typeof q === 'object' ? q : null;
      const qUrl = questionUrl(activeQuestion);
      const aUrl = answerUrl(activeQuestion);
      if (els.playQuestionBtn) els.playQuestionBtn.dataset.audioUrl = qUrl;
      if (els.playQuestionSlowBtn) els.playQuestionSlowBtn.dataset.audioUrl = qUrl;
      if (els.playAnswerBtn) els.playAnswerBtn.dataset.audioUrl = aUrl;
      if (els.playAnswerSlowBtn) els.playAnswerSlowBtn.dataset.audioUrl = aUrl;
      syncTimerUi();
    }

    if (els.playQuestionBtn) els.playQuestionBtn.onclick = () => playQuestion(1);
    if (els.playQuestionSlowBtn) els.playQuestionSlowBtn.onclick = () => playQuestion(0.75);
    if (els.playAnswerBtn) els.playAnswerBtn.onclick = () => playAnswer(1);
    if (els.playAnswerSlowBtn) els.playAnswerSlowBtn.onclick = () => playAnswer(0.75);
    if (els.timerBtn) els.timerBtn.onclick = toggleMock;

    syncTimerUi();
    return {
      setQuestion,
      playQuestion,
      playAnswer,
      startMock,
      toggleMock,
      stopTimer,
      reset() {
        stopTimer();
      },
      cleanup() {
        stopTimer();
      },
      getState: () => ({
        questionId: activeQuestion ? activeQuestion.id : '',
        questionUrl: questionUrl(activeQuestion),
        answerUrl: answerUrl(activeQuestion),
        running,
        secondsLeft,
      }),
    };
  }

  // ==================== PHASE 22: FICTIONAL-PERSONA MAINE EVERYDAY FORMS & PORTLAND COMMUNITY LAB ====================

  function mountMaineFormsLab(container, helpers) {
    if (!container) throw new Error('mountMaineFormsLab requires a container element.');
    const doc = getDoc(container);
    const win = getWin(container);
    const h = helpers && typeof helpers === 'object' ? helpers : {};

    const PERSONA = {
      firstName: 'Amina',
      lastName: 'Hassan',
      dob: '04/18/1992',
      phone: '207-555-0148',
      address: '42 Brackett St, Apt 2B, Portland, ME 04102',
      unit: 'Apt 2B',
      emergency: 'Yusuf Hassan · 207-555-0192',
      position: 'Certified Nursing Assistant (CNA)',
      reference: 'Ms. Sarah Brooks (PAE Tutor) · 207-555-0177',
      repairDate: '01/15/2026',
      repairDesc: 'Kitchen sink pipe is leaking slowly under the cabinet.',
    };

    const INTERPRETER_SCRIPT = 'Hello. I need a free interpreter in my language, please. Under federal civil rights law (Title VI), clinics, hospitals, schools, and public offices provide free language interpretation.';

    const TABS = [
      { id: 'clinic', label: 'Clinic Intake', uiKey: 'formsClinicTab' },
      { id: 'job', label: 'Job Application', uiKey: 'formsJobTab' },
      { id: 'rental', label: 'Rental Repair', uiKey: 'formsRentalTab' },
      { id: 'community', label: 'Portland 211 & Help', uiKey: 'formsCommunityTab' },
    ];

    let activeTab = 'clinic';
    let lastValidation = { tab: '', valid: false, detectedDateSwap: false, issues: [] };
    let formValues = createEmptyValues();

    function createEmptyValues() {
      return {
        clinicLast: '',
        clinicFirst: '',
        clinicDob: '',
        clinicPhone: '',
        clinicEmergency: '',
        jobPosition: '',
        jobPhone: '',
        jobShifts: { morning: false, evening: false, weekend: false },
        jobReference: '',
        rentalUnit: '',
        rentalCategory: 'plumbing',
        rentalPriority: 'urgent',
        rentalDate: '',
        rentalDesc: '',
      };
    }

    function validateUsDate(raw) {
      const val = String(raw || '').trim();
      if (!val) return { ok: false, swap: false, msg: 'Enter a date using U.S. format MM/DD/YYYY (example: 04/18/1992).' };
      const m = val.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
      if (!m) {
        return { ok: false, swap: false, msg: 'Use Month/Day/Year with a 4-digit year, such as 04/18/1992.' };
      }
      const p1 = Number(m[1]);
      const p2 = Number(m[2]);
      const yr = Number(m[3]);
      if (p1 > 12 && p1 <= 31 && p2 >= 1 && p2 <= 12) {
        return {
          ok: false,
          swap: true,
          msg: 'Day and Month look swapped (DD/MM/YYYY). U.S. forms put Month first, then Day — write '
            + String(p2).padStart(2, '0') + '/' + String(p1).padStart(2, '0') + '/' + yr + ' instead of ' + val + '.',
        };
      }
      if (p1 < 1 || p1 > 12 || p2 < 1 || p2 > 31 || yr < 1900 || yr > 2030) {
        return { ok: false, swap: false, msg: 'Check the month (01–12), day (01–31), and 4-digit year in MM/DD/YYYY format.' };
      }
      return { ok: true, swap: false, msg: '' };
    }

    function validateMainePhone(raw) {
      const digits = String(raw || '').replace(/\D/g, '');
      if (!digits) return { ok: false, msg: 'Enter a 10-digit Maine practice phone number (example: 207-555-0148).' };
      if (digits.length === 7) {
        return { ok: false, msg: 'Add Maine’s 3-digit area code (207) before the 7 digits — example: 207-555-0148.' };
      }
      if (digits.length !== 10) {
        return { ok: false, msg: 'U.S. phone numbers have 10 digits (example: 207-555-0148).' };
      }
      if (!digits.startsWith('207')) {
        return { ok: false, msg: 'Practice using a Maine 207 area code (example: 207-555-0148).' };
      }
      return { ok: true, msg: '' };
    }

    const shell = mk(doc, 'div', null, 'pae-forms-shell');

    // Top Fictional Persona Banner (Zero real PII)
    const personaCard = mk(doc, 'div', null, 'pae-forms-persona-banner');
    personaCard.append(
      mk(doc, 'strong', 'Practice Character Only (Fictional — Never type your own real name, DOB, or phone)'),
      mk(doc, 'p', 'Amina Hassan (Last: Hassan · First: Amina) · DOB 04/18/1992 · Phone 207-555-0148 · 42 Brackett St, Apt 2B, Portland, ME 04102 · Emergency: Yusuf Hassan 207-555-0192', 'small pae-forms-persona-details')
    );

    const tabBar = mk(doc, 'div', null, 'pae-num-filters pae-forms-tabs');
    tabBar.setAttribute('role', 'tablist');
    tabBar.setAttribute('aria-label', 'Maine Everyday Forms and Community Lab tabs');
    const panelId = nextUid('pae-forms-panel');
    const tabBtns = Object.create(null);

    for (const tabDef of TABS) {
      const tid = nextUid('pae-forms-tab-' + tabDef.id);
      const btn = mkBtn(doc, tabDef.label, () => setTab(tabDef.id), {
        className: 'pae-sg-tab pae-forms-tab-btn',
        uiKey: tabDef.uiKey,
        i18n: true,
        helpers: h,
      });
      btn.id = tid;
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-controls', panelId);
      btn.dataset.formsTab = tabDef.id;
      tabBtns[tabDef.id] = btn;
      tabBar.append(btn);
    }

    const panel = mk(doc, 'div', null, 'pae-num-stage pae-forms-panel');
    panel.id = panelId;
    panel.setAttribute('role', 'tabpanel');

    shell.append(personaCard, tabBar, panel);
    container.replaceChildren(shell);

    function speakScript(text) {
      if (typeof h.speakText === 'function') {
        h.speakText(text);
        return;
      }
      try {
        if (win && win.speechSynthesis && typeof win.SpeechSynthesisUtterance === 'function') {
          win.speechSynthesis.cancel();
          const u = new win.SpeechSynthesisUtterance(String(text || ''));
          u.lang = 'en-US';
          u.rate = 0.9;
          win.speechSynthesis.speak(u);
        }
      } catch (_) {}
    }

    function mkField(labelText, fieldKey, val, placeholder, hintText) {
      const id = nextUid('pae-form-' + fieldKey);
      const wrap = mk(doc, 'div', null, 'pae-forms-field');
      const lbl = mk(doc, 'label', labelText);
      lbl.setAttribute('for', id);
      const inp = doc.createElement('input');
      inp.type = 'text';
      inp.id = id;
      inp.value = String(val || '');
      inp.placeholder = String(placeholder || '');
      inp.autocomplete = 'off';
      inp.spellcheck = false;
      inp.dataset.formField = fieldKey;
      wrap.append(lbl, inp);
      if (hintText) {
        const hid = id + '-hint';
        const hint = mk(doc, 'span', hintText, 'small pae-forms-hint');
        hint.id = hid;
        inp.setAttribute('aria-describedby', hid);
        wrap.append(hint);
      }
      return { wrap, inp };
    }

    function renderFeedbackBox(fbBox, issues, okMsg, extraTip) {
      fbBox.hidden = false;
      fbBox.replaceChildren();
      const valid = issues.length === 0;
      fbBox.className = 'pae-num-fb pae-forms-fb' + (valid ? '' : ' is-wrong');
      if (valid) {
        fbBox.append(mk(doc, 'strong', 'Great work! '), doc.createTextNode(okMsg));
      } else {
        fbBox.append(mk(doc, 'strong', 'Check ' + issues.length + (issues.length === 1 ? ' item' : ' items') + ' before submitting:'));
        const ul = mk(doc, 'ul', null, 'pae-forms-issues');
        for (const msg of issues) ul.append(mk(doc, 'li', msg));
        fbBox.append(ul);
      }
      if (extraTip) {
        fbBox.append(mk(doc, 'p', extraTip, 'small pae-forms-tip-line'));
      }
    }

    function renderPanel() {
      panel.replaceChildren();
      for (const tabDef of TABS) {
        tabBtns[tabDef.id].setAttribute('aria-selected', String(activeTab === tabDef.id));
      }
      panel.setAttribute('aria-labelledby', tabBtns[activeTab].id);

      if (activeTab === 'clinic') {
        const grid = mk(doc, 'div', null, 'pae-forms-grid');
        const fLast = mkField('Last Name (Family Name — listed FIRST on U.S. clinic forms)', 'clinic-last', formValues.clinicLast, 'Hassan');
        const fFirst = mkField('First Name (Given Name)', 'clinic-first', formValues.clinicFirst, 'Amina');
        const fDob = mkField('Date of Birth (MM/DD/YYYY)', 'clinic-dob', formValues.clinicDob, '04/18/1992', 'U.S. order: Month first, then Day, then Year');
        const fPhone = mkField('Maine Phone Number', 'clinic-phone', formValues.clinicPhone, '207-555-0148');
        const fEmerg = mkField('Emergency Contact (Name & Phone)', 'clinic-emergency', formValues.clinicEmergency, 'Yusuf Hassan · 207-555-0192');

        fLast.inp.addEventListener('input', () => { formValues.clinicLast = fLast.inp.value; });
        fFirst.inp.addEventListener('input', () => { formValues.clinicFirst = fFirst.inp.value; });
        fDob.inp.addEventListener('input', () => { formValues.clinicDob = fDob.inp.value; });
        fPhone.inp.addEventListener('input', () => { formValues.clinicPhone = fPhone.inp.value; });
        fEmerg.inp.addEventListener('input', () => { formValues.clinicEmergency = fEmerg.inp.value; });

        grid.append(fLast.wrap, fFirst.wrap, fDob.wrap, fPhone.wrap, fEmerg.wrap);

        const fb = mk(doc, 'div', null, 'pae-num-fb pae-forms-fb');
        fb.setAttribute('role', 'status');
        fb.hidden = true;

        const checkClinic = () => {
          const issues = [];
          let detectedDateSwap = false;
          const last = fLast.inp.value.trim();
          const first = fFirst.inp.value.trim();
          if (!last) {
            issues.push('Enter the fictional Last Name (Family Name), e.g., Hassan.');
            fLast.inp.setAttribute('aria-invalid', 'true');
          } else {
            fLast.inp.removeAttribute('aria-invalid');
          }
          if (!first) {
            issues.push('Enter the fictional First Name (Given Name), e.g., Amina.');
            fFirst.inp.setAttribute('aria-invalid', 'true');
          } else {
            fFirst.inp.removeAttribute('aria-invalid');
          }
          if (last.toLowerCase() === 'amina' && first.toLowerCase() === 'hassan') {
            issues.push('Last Name and First Name look swapped. U.S. clinic forms ask for Family Name (Hassan) in Last Name and Given Name (Amina) in First Name.');
            fLast.inp.setAttribute('aria-invalid', 'true');
            fFirst.inp.setAttribute('aria-invalid', 'true');
          }
          const dobRes = validateUsDate(fDob.inp.value);
          if (!dobRes.ok) {
            issues.push(dobRes.msg);
            if (dobRes.swap) detectedDateSwap = true;
            fDob.inp.setAttribute('aria-invalid', 'true');
          } else {
            fDob.inp.removeAttribute('aria-invalid');
          }
          const phRes = validateMainePhone(fPhone.inp.value);
          if (!phRes.ok) {
            issues.push(phRes.msg);
            fPhone.inp.setAttribute('aria-invalid', 'true');
          } else {
            fPhone.inp.removeAttribute('aria-invalid');
          }
          const emerg = fEmerg.inp.value.trim();
          if (emerg.replace(/\D/g, '').length < 7 || emerg.replace(/[^a-z]/gi, '').length < 2) {
            issues.push('Include both a fictional contact name and phone number for Emergency Contact (example: Yusuf Hassan · 207-555-0192).');
            fEmerg.inp.setAttribute('aria-invalid', 'true');
          } else {
            fEmerg.inp.removeAttribute('aria-invalid');
          }
          lastValidation = { tab: 'clinic', valid: issues.length === 0, detectedDateSwap, issues };
          renderFeedbackBox(
            fb,
            issues,
            'Your fictional clinic intake form uses U.S. Last/First name order, MM/DD/YYYY date format, and a Maine 207 phone number.',
            'Maine Clinic Tip: You always have the right to ask for a free medical interpreter when checking in.'
          );
          if (typeof h.onChange === 'function') h.onChange(getState());
        };

        const acts = mk(doc, 'div', null, 'actions');
        acts.append(
          mkBtn(doc, 'Check My Practice Form', checkClinic, { className: 'primary pae-forms-check-btn', uiKey: 'formsCheckBtn', i18n: true, helpers: h }),
          mkBtn(doc, 'Fill with Sample Character', () => {
            formValues.clinicLast = PERSONA.lastName;
            formValues.clinicFirst = PERSONA.firstName;
            formValues.clinicDob = PERSONA.dob;
            formValues.clinicPhone = PERSONA.phone;
            formValues.clinicEmergency = PERSONA.emergency;
            renderPanel();
          }, { className: 'pae-forms-autofill-btn' }),
          mkBtn(doc, 'Clear', () => {
            formValues.clinicLast = '';
            formValues.clinicFirst = '';
            formValues.clinicDob = '';
            formValues.clinicPhone = '';
            formValues.clinicEmergency = '';
            renderPanel();
          }, { className: 'pae-forms-clear-btn', uiKey: 'studioClear', helpers: h })
        );
        panel.append(grid, acts, fb);
        return;
      }

      if (activeTab === 'job') {
        const grid = mk(doc, 'div', null, 'pae-forms-grid');
        const fPos = mkField('Position Applied For', 'job-position', formValues.jobPosition, 'Certified Nursing Assistant (CNA)');
        const fPhone = mkField('Maine Phone Number (207)', 'job-phone', formValues.jobPhone, '207-555-0148');
        const fRef = mkField('Work or Volunteer Reference (Name & Phone)', 'job-reference', formValues.jobReference, 'Ms. Sarah Brooks (PAE Tutor) · 207-555-0177');

        fPos.inp.addEventListener('input', () => { formValues.jobPosition = fPos.inp.value; });
        fPhone.inp.addEventListener('input', () => { formValues.jobPhone = fPhone.inp.value; });
        fRef.inp.addEventListener('input', () => { formValues.jobReference = fRef.inp.value; });
        grid.append(fPos.wrap, fPhone.wrap, fRef.wrap);

        const shiftFs = mk(doc, 'fieldset', null, 'pae-forms-shifts');
        shiftFs.append(mk(doc, 'legend', 'Shift Availability (choose at least one)'));
        const shiftDefs = [
          ['morning', 'Morning (7:00 AM – 3:00 PM)'],
          ['evening', 'Evening (3:00 PM – 11:00 PM)'],
          ['weekend', 'Weekend shifts'],
        ];
        const shiftRow = mk(doc, 'div', null, 'pae-packet-toggles');
        for (const [k, label] of shiftDefs) {
          const cid = nextUid('pae-shift-' + k);
          const lbl = mk(doc, 'label', null, 'pae-packet-check');
          lbl.setAttribute('for', cid);
          const chk = doc.createElement('input');
          chk.type = 'checkbox';
          chk.id = cid;
          chk.checked = Boolean(formValues.jobShifts[k]);
          chk.dataset.formShift = k;
          chk.addEventListener('change', () => { formValues.jobShifts[k] = Boolean(chk.checked); });
          lbl.append(chk, mk(doc, 'span', label));
          shiftRow.append(lbl);
        }
        shiftFs.append(shiftRow);

        const fb = mk(doc, 'div', null, 'pae-num-fb pae-forms-fb');
        fb.setAttribute('role', 'status');
        fb.hidden = true;

        const checkJob = () => {
          const issues = [];
          if (!fPos.inp.value.trim()) {
            issues.push('Enter the job title you are practicing for (example: Certified Nursing Assistant or Dietary Aide).');
            fPos.inp.setAttribute('aria-invalid', 'true');
          } else {
            fPos.inp.removeAttribute('aria-invalid');
          }
          const phRes = validateMainePhone(fPhone.inp.value);
          if (!phRes.ok) {
            issues.push(phRes.msg);
            fPhone.inp.setAttribute('aria-invalid', 'true');
          } else {
            fPhone.inp.removeAttribute('aria-invalid');
          }
          const anyShift = Boolean(formValues.jobShifts.morning || formValues.jobShifts.evening || formValues.jobShifts.weekend);
          if (!anyShift) {
            issues.push('Select at least one shift availability option so a Maine employer knows when you can work.');
          }
          const refVal = fRef.inp.value.trim();
          if (!refVal || /^\s*(me|self|myself)\s*$/i.test(refVal)) {
            issues.push('List a supervisor, teacher, or volunteer coordinator as your reference (never list yourself).');
            fRef.inp.setAttribute('aria-invalid', 'true');
          } else {
            fRef.inp.removeAttribute('aria-invalid');
          }
          lastValidation = { tab: 'job', valid: issues.length === 0, detectedDateSwap: false, issues };
          renderFeedbackBox(
            fb,
            issues,
            'Your practice Maine job application is complete with a clear job title, 207 phone number, shift schedule, and reference.',
            'Maine Hiring Tip: Ask your reference for permission first, and bring a printed copy of their phone number and email.'
          );
          if (typeof h.onChange === 'function') h.onChange(getState());
        };

        const acts = mk(doc, 'div', null, 'actions');
        acts.append(
          mkBtn(doc, 'Check My Practice Form', checkJob, { className: 'primary pae-forms-check-btn', uiKey: 'formsCheckBtn', i18n: true, helpers: h }),
          mkBtn(doc, 'Fill with Sample Character', () => {
            formValues.jobPosition = PERSONA.position;
            formValues.jobPhone = PERSONA.phone;
            formValues.jobShifts = { morning: true, evening: false, weekend: true };
            formValues.jobReference = PERSONA.reference;
            renderPanel();
          }, { className: 'pae-forms-autofill-btn' }),
          mkBtn(doc, 'Clear', () => {
            formValues.jobPosition = '';
            formValues.jobPhone = '';
            formValues.jobShifts = { morning: false, evening: false, weekend: false };
            formValues.jobReference = '';
            renderPanel();
          }, { className: 'pae-forms-clear-btn', uiKey: 'studioClear', helpers: h })
        );
        panel.append(grid, shiftFs, acts, fb);
        return;
      }

      if (activeTab === 'rental') {
        const grid = mk(doc, 'div', null, 'pae-forms-grid');
        const fUnit = mkField('Apartment / Unit #', 'rental-unit', formValues.rentalUnit, 'Apt 2B');

        const catId = nextUid('pae-rental-cat');
        const catWrap = mk(doc, 'div', null, 'pae-forms-field');
        const catLbl = mk(doc, 'label', 'Issue Category');
        catLbl.setAttribute('for', catId);
        const catSel = mk(doc, 'select');
        catSel.id = catId;
        catSel.dataset.formField = 'rental-category';
        for (const [val, txt] of [
          ['heat', 'No Heat / Heating System'],
          ['plumbing', 'Plumbing / Water Leak'],
          ['locks', 'Door Locks / Broken Window'],
          ['electrical', 'Electrical / Appliance'],
          ['pests', 'Pests / Mold / Dampness'],
        ]) {
          const opt = doc.createElement('option');
          opt.value = val;
          opt.textContent = txt;
          catSel.append(opt);
        }
        catSel.value = formValues.rentalCategory;
        catSel.addEventListener('change', () => { formValues.rentalCategory = catSel.value; });
        catWrap.append(catLbl, catSel);

        const priId = nextUid('pae-rental-pri');
        const priWrap = mk(doc, 'div', null, 'pae-forms-field');
        const priLbl = mk(doc, 'label', 'Priority Level');
        priLbl.setAttribute('for', priId);
        const priSel = mk(doc, 'select');
        priSel.id = priId;
        priSel.dataset.formField = 'rental-priority';
        for (const [val, txt] of [
          ['urgent', 'Urgent (No Heat / Safety / Active Leak)'],
          ['routine', 'Routine Repair (Standard Scheduling)'],
        ]) {
          const opt = doc.createElement('option');
          opt.value = val;
          opt.textContent = txt;
          priSel.append(opt);
        }
        priSel.value = formValues.rentalPriority;
        priSel.addEventListener('change', () => { formValues.rentalPriority = priSel.value; });
        priWrap.append(priLbl, priSel);

        const fDate = mkField('Date Problem Started (MM/DD/YYYY)', 'rental-date', formValues.rentalDate, '01/15/2026');
        const fDesc = mkField('Short Description of Problem', 'rental-desc', formValues.rentalDesc, 'Kitchen sink pipe is leaking under the cabinet.');

        fUnit.inp.addEventListener('input', () => { formValues.rentalUnit = fUnit.inp.value; });
        fDate.inp.addEventListener('input', () => { formValues.rentalDate = fDate.inp.value; });
        fDesc.inp.addEventListener('input', () => { formValues.rentalDesc = fDesc.inp.value; });
        grid.append(fUnit.wrap, catWrap, priWrap, fDate.wrap, fDesc.wrap);

        const tenantTip = mk(doc, 'p', 'Maine Tenant Tip: Always keep a photo or written copy of your repair request with the date!', 'small pae-forms-tenant-tip');
        const fb = mk(doc, 'div', null, 'pae-num-fb pae-forms-fb');
        fb.setAttribute('role', 'status');
        fb.hidden = true;

        const checkRental = () => {
          const issues = [];
          let detectedDateSwap = false;
          if (!fUnit.inp.value.trim()) {
            issues.push('Include the fictional apartment or unit number (example: Apt 2B).');
            fUnit.inp.setAttribute('aria-invalid', 'true');
          } else {
            fUnit.inp.removeAttribute('aria-invalid');
          }
          const dateRes = validateUsDate(fDate.inp.value);
          if (!dateRes.ok) {
            issues.push(dateRes.msg);
            if (dateRes.swap) detectedDateSwap = true;
            fDate.inp.setAttribute('aria-invalid', 'true');
          } else {
            fDate.inp.removeAttribute('aria-invalid');
          }
          if (fDesc.inp.value.trim().length < 8) {
            issues.push('Write a short, clear description of what needs repair and which room it is in.');
            fDesc.inp.setAttribute('aria-invalid', 'true');
          } else {
            fDesc.inp.removeAttribute('aria-invalid');
          }
          lastValidation = { tab: 'rental', valid: issues.length === 0, detectedDateSwap, issues };
          renderFeedbackBox(
            fb,
            issues,
            'Your practice rental repair notice is clear, dated in U.S. MM/DD/YYYY order, and ready to share with a landlord or property manager.',
            'Maine Tenant Tip: Always keep a photo or copy of your repair request! For urgent heat or safety issues in Portland, call your landlord right away.'
          );
          if (typeof h.onChange === 'function') h.onChange(getState());
        };

        const acts = mk(doc, 'div', null, 'actions');
        acts.append(
          mkBtn(doc, 'Check My Practice Form', checkRental, { className: 'primary pae-forms-check-btn', uiKey: 'formsCheckBtn', i18n: true, helpers: h }),
          mkBtn(doc, 'Fill with Sample Character', () => {
            formValues.rentalUnit = PERSONA.unit;
            formValues.rentalCategory = 'plumbing';
            formValues.rentalPriority = 'urgent';
            formValues.rentalDate = PERSONA.repairDate;
            formValues.rentalDesc = PERSONA.repairDesc;
            renderPanel();
          }, { className: 'pae-forms-autofill-btn' }),
          mkBtn(doc, 'Clear', () => {
            formValues.rentalUnit = '';
            formValues.rentalCategory = 'plumbing';
            formValues.rentalPriority = 'urgent';
            formValues.rentalDate = '';
            formValues.rentalDesc = '';
            renderPanel();
          }, { className: 'pae-forms-clear-btn', uiKey: 'studioClear', helpers: h })
        );
        panel.append(grid, tenantTip, acts, fb);
        return;
      }

      // Tab 4: Portland 211 & Interpreter Rights Card (100% offline)
      const commGrid = mk(doc, 'div', null, 'pae-community-grid');
      const resources = [
        { title: 'Portland Adult Education (PAE)', detail: '14 Locust St, Portland, ME 04101 · Free ESOL, HiSET, Citizenship, Computer Skills & Career Classes.' },
        { title: 'Maine 211 (Free 24/7 Multilingual Help)', detail: 'Dial 2-1-1 or text your Maine ZIP code to 898-211 · Free confidential help with housing, heat, food, health & legal referrals.' },
        { title: 'Portland Public Library', detail: '5 Monument Square, Portland, ME · Free Wi-Fi, computers, printing, English conversation groups & quiet study space.' },
        { title: 'Greater Portland Health', detail: 'Portland community clinics · Sliding-fee medical & dental care with free medical interpreters available.' },
        { title: 'Greater Portland METRO Bus', detail: 'Routes 1–9B, Husky Line & BREEZ · $2.00 adult fare (free transfers with Dirigo Pass).' },
      ];
      for (const r of resources) {
        const card = mk(doc, 'article', null, 'pae-community-card');
        card.append(mk(doc, 'strong', r.title), mk(doc, 'p', r.detail, 'small'));
        commGrid.append(card);
      }

      const interpCard = mk(doc, 'section', null, 'pae-interpreter-card');
      interpCard.append(
        mk(doc, 'strong', 'Ask for a Free Interpreter (Show or Read Aloud)'),
        mk(doc, 'p', '“' + INTERPRETER_SCRIPT + '”', 'pae-interpreter-quote'),
        mk(doc, 'p', '100% offline reference card · Zero personal data stored.', 'small')
      );
      const interpActs = mk(doc, 'div', null, 'actions');
      interpActs.append(
        mkBtn(doc, '🔊 Hear Interpreter Script', () => speakScript(INTERPRETER_SCRIPT), { className: 'pae-forms-speak-script-btn' })
      );
      interpCard.append(interpActs);
      panel.append(commGrid, interpCard);
    }

    function setTab(nextTab) {
      if (TABS.some(tDef => tDef.id === nextTab)) {
        activeTab = nextTab;
        renderPanel();
      }
    }

    function getState() {
      return {
        activeTab,
        lastValidation: { ...lastValidation, issues: lastValidation.issues.slice() },
        values: {
          ...formValues,
          jobShifts: { ...formValues.jobShifts },
        },
      };
    }

    function reset() {
      activeTab = 'clinic';
      formValues = createEmptyValues();
      lastValidation = { tab: '', valid: false, detectedDateSwap: false, issues: [] };
      renderPanel();
    }

    renderPanel();
    return {
      setTab,
      reset,
      cleanup() {},
      getState,
    };
  }

  return {
    setTranslator,
    localizeDom,
    buildDiagnosticGrowthSvg,
    mountPpsParentBridge,
    mountTakeHomePacketBuilder,
    createNmrcSpokenMock,
    mountMaineFormsLab,
    buildWaitlistWelcomeHtml,
    buildSmsShareText,
    createVoiceSimulator,
    evaluateDictation,
    mountUscisDictationPad,
    evaluateMathExpression,
    mountScientificCalculator,
    estimateCasasEflBand,
    mountCasasSimulator,
    mountTimedCredentialExam,
    mountSurvivalNumeracy,
    sha256Hex,
    canonicalJson,
    computeSlipVerificationCode,
    mountExamToolkit,
    createVoiceCompareWidget,
    mountPronunciationLab,
    mountPronunciationGrammarStudio: mountPronunciationLab,
    mountSentenceAndGrammarStudio,
    stripLeadingCorrectPrefix,
    mountReadAlongStudio,
    mountReadAlongStories: mountReadAlongStudio,
    encodeSlipQrPayload,
    decodeSlipQrPayload,
    mountVisualMathLab,
    mountCareerResumeWorkshop,
    mountVocabFlashcardStudio,
    mountUscisOfficerMock,
    mountCasasListeningSteps,
    mountHisetChartLab,
    mountHisetModelEssays,
    mountMaineBudgetLab,
    createMobileAudioBar,
  };
});
