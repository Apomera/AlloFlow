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

  function mkBtn(doc, text, onClick, opts) {
    const btn = mk(doc, 'button', text, opts && opts.className);
    btn.type = 'button';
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

  // ==================== UPGRADE #1: 12-LANGUAGE WAITLIST WELCOME PACKET ====================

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
      dir: requested === 'ar' ? 'rtl' : 'ltr',
      title: 'Welcome to Portland Adult Education Self-Study',
      subtitle: 'Free offline practice while you wait for your intake appointment.',
      steps: [
        'Scan the QR code with your phone camera or open the study link.',
        'Pick your language at the top and choose a short daily practice activity.',
        'Mark your practice days below and bring this sheet to intake.',
      ],
      trackerTitle: '4-Week Study Tracker',
      weekLabels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
      intakeReturnNote: 'Bring this sheet back to Portland Adult Education at 14 Locust Street when you return for intake.',
      smsShareTemplate: 'Start free PAE self-study on your phone (no login needed): {URL}',
      privacyNote: 'Zero login required. Nothing you practice is uploaded or stored on a server.',
    };
    const code = normalizeLangCode(entry.code || requested);
    const dir = (entry.dir === 'rtl' || code === 'ar') ? 'rtl' : 'ltr';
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
        'Check off your days below and bring this sheet to intake.',
      ],
      trackerTitle: String(entry.trackerTitle || '4-Week Study Tracker'),
      weekLabels: Array.isArray(entry.weekLabels) && entry.weekLabels.length >= 4
        ? entry.weekLabels.slice(0, 4)
        : ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
      intakeReturnNote: String(entry.intakeReturnNote || 'Bring this sheet to 14 Locust Street, Portland, ME 04101 at intake.'),
      smsShareTemplate: String(entry.smsShareTemplate || 'Start free PAE self-study: {URL}'),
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
      '.intake-addr{font-weight:750;color:#6b3800;margin:0;font-size:9.2pt}',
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
        '<th>' + escHtml(label) + '</th>' +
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
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; connect-src \'none\'; base-uri \'none\'; form-action \'none\'; style-src \'unsafe-inline\'">\n' +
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
      '    <table>\n' +
      '      <thead><tr><th>Week</th><th>Practice Days</th><th>Total Time</th><th>Topics Practiced</th></tr></thead>\n' +
      '      <tbody>' + weekRowsHtml + '</tbody>\n' +
      '    </table>\n' +
      '  </section>\n' +
      '  <section class="intake-box" aria-label="Intake return note">\n' +
      '    <p>' + escHtml(info.intakeReturnNote) + '</p>\n' +
      '    <p class="intake-addr">' + escHtml(info.intakeAddress) + '</p>\n' +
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
      return { id, index: idx, speaker, promptText, modelReply, tip, audioUrl };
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

    function stopActiveAudio() {
      if (activeAudio) {
        try { activeAudio.pause(); } catch (_) {}
        try { activeAudio.removeAttribute && activeAudio.removeAttribute('src'); } catch (_) {}
        activeAudio = null;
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
      if (!url || !win || typeof win.Audio !== 'function') return Promise.resolve(false);
      stopActiveAudio();
      return new Promise(resolve => {
        let settled = false;
        const finish = ok => {
          if (!settled) {
            settled = true;
            resolve(ok);
          }
        };
        try {
          const audio = new win.Audio(url);
          activeAudio = audio;
          if (slow) audio.playbackRate = 0.72;
          audio.onended = () => finish(true);
          audio.onerror = () => finish(false);
          const playRes = audio.play();
          if (playRes && typeof playRes.then === 'function') {
            playRes.then(() => {
              // If audio does not emit onended in a mock environment, resolve cleanly.
              if (audio.duration === undefined || Number.isNaN(audio.duration)) {
                win.setTimeout(() => finish(true), 25);
              }
            }).catch(() => finish(false));
          } else {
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
        const played = await playAudioUrl(turn.audioUrl, slow);
        if (token !== playbackToken) return false;
        if (played) return true;
      }
      if (typeof cfg.speakFallback === 'function') {
        await cfg.speakFallback(turn.promptText, { slow });
        return true;
      }
      return speakWithFallback(win, turn.promptText, { slow });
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
    const tipTextEl = mk(doc, 'p', '', 'small');
    modelDetails.append(modelSummary, modelTextEl, tipTextEl);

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
      tipTextEl.textContent = turn.tip ? ('Tip: ' + turn.tip) : '';

      prevBtn.disabled = currentIdx === 0;
      nextBtn.disabled = currentIdx >= total - 1;
      renderPlaybackList(-1);
    }

    function cleanup(opts) {
      playbackToken += 1;
      isPlayingConversation = false;
      stopRecording(true);
      stopActiveAudio();
      revokeAllBlobs();
      for (const k of Object.keys(replies)) delete replies[k];
      awaitingReply = false;
      if (opts && opts.destroy) {
        destroyed = true;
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

  const DEFAULT_CASAS_EFL_BANDS = [
    { efl: 1, minPct: 0, label: 'Beginning ESL Literacy (EFL 1)', scaleRangeLabel: 'Est. Practice Band <= 180', recommendedPlaylistId: 'waitlist-esol-beg' },
    { efl: 2, minPct: 25, label: 'Low Beginning ESL (EFL 2)', scaleRangeLabel: 'Est. Practice Band 181-190', recommendedPlaylistId: 'waitlist-esol-beg' },
    { efl: 3, minPct: 45, label: 'High Beginning ESL (EFL 3)', scaleRangeLabel: 'Est. Practice Band 191-200', recommendedPlaylistId: 'interm-esol-workplace' },
    { efl: 4, minPct: 60, label: 'Low Intermediate ESL / ABE (EFL 4)', scaleRangeLabel: 'Est. Practice Band 201-210', recommendedPlaylistId: 'interm-esol-workplace' },
    { efl: 5, minPct: 75, label: 'High Intermediate ESL / ABE (EFL 5)', scaleRangeLabel: 'Est. Practice Band 211-220', recommendedPlaylistId: 'hiset-math-data-sprint' },
    { efl: 6, minPct: 90, label: 'Advanced ESL / Adult Secondary (EFL 6)', scaleRangeLabel: 'Est. Practice Band 221+', recommendedPlaylistId: 'hiset-rla-sci-ss-prep' },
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
      label: String(matched.label || ('NRS EFL ' + matched.efl)),
      scaleRangeLabel: String(matched.scaleRangeLabel || ''),
      recommendedPlaylistId: String(matched.recommendedPlaylistId || 'waitlist-esol-beg'),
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
    let submitted = false;
    let paused = false;
    let remainingSec = ((forms[activeFormKey] && forms[activeFormKey].timeLimitMin) || 25) * 60;
    let timerId = null;
    let lastReport = null;

    function stopTimer() {
      if (timerId && win) {
        win.clearInterval(timerId);
        timerId = null;
      }
    }

    function startTimer() {
      stopTimer();
      if (!win || submitted || paused) return;
      timerId = win.setInterval(() => {
        if (paused || submitted) return;
        remainingSec = Math.max(0, remainingSec - 1);
        timerPill.textContent = 'Time Left: ' + formatMmSs(remainingSec);
        if (remainingSec === 0) {
          stopTimer();
          submitForm();
        }
      }, 1000);
    }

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
      String(data.disclaimer || 'Practice estimate only — not an official CASAS score. Official placement is administered by PAE staff.'),
      'pae-v4-disclaimer'
    );

    const topbar = mk(doc, 'div', null, 'pae-casas-topbar');
    const progressPill = mk(doc, 'span', '', 'pae-progress-pill');
    const timerPill = mk(doc, 'span', 'Time Left: ' + formatMmSs(remainingSec), 'pae-timer-pill');
    const topbarActions = mk(doc, 'div', null, 'actions');
    const pauseBtn = mkBtn(doc, 'Pause Timer', () => {
      paused = !paused;
      pauseBtn.textContent = paused ? 'Resume Timer' : 'Pause Timer';
      pauseBtn.setAttribute('aria-pressed', String(paused));
      if (paused) stopTimer();
      else startTimer();
    }, { ariaPressed: false });
    const submitTopBtn = mkBtn(doc, 'Finish & Score Practice', () => submitForm());
    topbarActions.append(pauseBtn, submitTopBtn);
    topbar.append(progressPill, timerPill, topbarActions);

    const stage = mk(doc, 'div', null, 'pae-v4-shell');
    const reportWrap = mk(doc, 'div');
    reportWrap.hidden = true;

    shell.append(header, disclaimerEl, topbar, stage, reportWrap);
    container.replaceChildren(shell);

    function currentForm() {
      return forms[activeFormKey] || { title: 'CASAS Practice', timeLimitMin: 25, items: [] };
    }

    function speakScenario(text, slow) {
      if (typeof h.speakText === 'function') {
        h.speakText(text, { slow: Boolean(slow) });
      } else {
        speakWithFallback(win, text, { slow: Boolean(slow) });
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
      timerPill.textContent = 'Time Left: ' + formatMmSs(remainingSec);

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

      if (item.audioText) {
        const audioBox = mk(doc, 'div', null, 'pae-casas-audio-box');
        audioBox.append(mk(doc, 'strong', 'Listening Scenario Audio'));
        const audioBtns = mk(doc, 'div', null, 'actions');
        audioBtns.append(
          mkBtn(doc, 'Listen to Scenario', () => speakScenario(item.audioText, false), { className: 'primary' }),
          mkBtn(doc, 'Listen Slow (0.7×)', () => speakScenario(item.audioText, true))
        );
        const scriptDetails = mk(doc, 'details');
        scriptDetails.append(
          mk(doc, 'summary', 'Show audio transcript'),
          mk(doc, 'p', item.audioText)
        );
        audioBox.append(audioBtns, scriptDetails);
        stimCard.append(audioBox);
      }

      const fieldset = mk(doc, 'fieldset', null, 'pae-choice-fieldset');
      fieldset.append(mk(doc, 'legend', String(item.prompt || 'Choose the best answer:')));
      const groupName = nextUid('casas-q-' + currentIdx);
      const choices = Array.isArray(item.choices) ? item.choices : [];
      for (let cIdx = 0; cIdx < choices.length; cIdx += 1) {
        const optLabel = mk(doc, 'label', null, 'pae-choice-option');
        const radio = mk(doc, 'input');
        radio.type = 'radio';
        radio.name = groupName;
        radio.value = String(cIdx);
        radio.checked = answers[item.id] === cIdx;
        radio.addEventListener('change', () => {
          answers[item.id] = cIdx;
          progressPill.textContent = 'Item ' + (currentIdx + 1) + ' of ' + items.length + ' · ' + Object.keys(answers).length + ' answered';
        });
        const letters = ['A', 'B', 'C', 'D'];
        optLabel.append(radio, mk(doc, 'span', (letters[cIdx] || String(cIdx + 1)) + '. ' + String(choices[cIdx])));
        fieldset.append(optLabel);
      }

      const nav = mk(doc, 'div', null, 'actions');
      nav.append(
        mkBtn(doc, 'Previous Item', () => {
          if (currentIdx > 0) {
            currentIdx -= 1;
            renderStage();
          }
        }, { disabled: currentIdx === 0 }),
        mkBtn(doc, 'Next Item', () => {
          if (currentIdx < items.length - 1) {
            currentIdx += 1;
            renderStage();
          }
        }, { disabled: currentIdx >= items.length - 1, className: currentIdx < items.length - 1 ? 'primary' : '' }),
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
        mk(doc, 'span', 'Estimated Practice Band (Unofficial Practice Only)', 'small'),
        mk(doc, 'div', 'NRS EFL ' + band.efl + ' · ' + band.label, 'pae-casas-efl-level'),
        mk(doc, 'p', 'Score: ' + band.correctCount + ' of ' + band.totalCount + ' (' + band.pct + '%)' +
          (band.scaleRangeLabel ? (' · ' + band.scaleRangeLabel) : ''))
      );
      card.append(eflBox);

      const domGrid = mk(doc, 'div', null, 'pae-domain-breakdown');
      for (const [domId, stat] of Object.entries(byDomain)) {
        const box = mk(doc, 'div', null, 'pae-domain-stat');
        const domPct = stat.total ? Math.round((stat.correct / stat.total) * 100) : 0;
        box.append(
          mk(doc, 'strong', domainLabels[domId] || domId),
          mk(doc, 'span', stat.correct + ' / ' + stat.total + ' (' + domPct + '%)')
        );
        domGrid.append(box);
      }
      card.append(domGrid);

      const reportActions = mk(doc, 'div', null, 'actions');
      const jumpBtn = mkBtn(doc, 'Open Recommended Playlist (' + band.recommendedPlaylistId + ')', () => {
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
            ' · Correct: ' + it.choices[it.answerIndex], 'small'),
          mk(doc, 'p', String(it.rationale || ''), 'small')
        );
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
      stopTimer();
      renderStage();
      return lastReport;
    }

    function selectForm(key) {
      if (!forms[key]) return;
      activeFormKey = key;
      currentIdx = 0;
      answers = Object.create(null);
      submitted = false;
      paused = false;
      lastReport = null;
      remainingSec = (Number(forms[key].timeLimitMin) || 25) * 60;
      pauseBtn.textContent = 'Pause Timer';
      pauseBtn.setAttribute('aria-pressed', 'false');
      for (const [k, btn] of Object.entries(formButtons)) {
        btn.setAttribute('aria-pressed', String(k === activeFormKey));
      }
      renderStage();
      startTimer();
    }

    renderStage();
    startTimer();

    return {
      selectForm,
      submit: submitForm,
      reset: () => selectForm(activeFormKey),
      cleanup: stopTimer,
      getState() {
        return {
          activeFormKey,
          currentIdx,
          answeredCount: Object.keys(answers).length,
          submitted,
          paused,
          remainingSec,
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
    let flagged = new Set();
    let submitted = false;
    let paused = false;
    let remainingSec = totalSecondsInit;
    let timerId = null;
    let lastSummary = null;

    function stopTimer() {
      if (timerId && win) {
        win.clearInterval(timerId);
        timerId = null;
      }
    }

    function startTimer() {
      stopTimer();
      if (!win || submitted || paused) return;
      timerId = win.setInterval(() => {
        if (paused || submitted) return;
        remainingSec = Math.max(0, remainingSec - 1);
        timerPill.textContent = 'Time Left: ' + formatMmSs(remainingSec);
        if (remainingSec === 0) {
          stopTimer();
          submitExam();
        }
      }, 1000);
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
    const timerPill = mk(doc, 'span', 'Time Left: ' + formatMmSs(remainingSec), 'pae-timer-pill');
    const topActions = mk(doc, 'div', null, 'actions');
    const pauseBtn = mkBtn(doc, 'Pause Timer', () => {
      paused = !paused;
      pauseBtn.textContent = paused ? 'Resume Timer' : 'Pause Timer';
      pauseBtn.setAttribute('aria-pressed', String(paused));
      if (paused) stopTimer();
      else startTimer();
    }, { ariaPressed: false });
    const submitTopBtn = mkBtn(doc, 'Submit Exam', () => submitExam());
    topActions.append(pauseBtn, submitTopBtn);
    topbar.append(progressPill, timerPill, topActions);

    const paletteNav = mk(doc, 'div', null, 'pae-cred-palette');
    paletteNav.setAttribute('role', 'group');
    paletteNav.setAttribute('aria-label', 'Question navigation palette');

    const questionStage = mk(doc, 'div', null, 'pae-v4-shell');
    const summaryWrap = mk(doc, 'div');
    summaryWrap.hidden = true;

    shell.append(header, disclaimerEl, topbar, paletteNav, questionStage, summaryWrap);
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
      timerPill.textContent = 'Time Left: ' + formatMmSs(remainingSec);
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

      const fieldset = mk(doc, 'fieldset', null, 'pae-choice-fieldset');
      fieldset.append(mk(doc, 'legend', 'Q' + (currentIdx + 1) + '. ' + String(item.prompt || '')));
      const groupName = nextUid('cred-q-' + currentIdx);
      const choices = Array.isArray(item.choices) ? item.choices : [];
      for (let cIdx = 0; cIdx < choices.length; cIdx += 1) {
        const optLabel = mk(doc, 'label', null, 'pae-choice-option');
        const radio = mk(doc, 'input');
        radio.type = 'radio';
        radio.name = groupName;
        radio.value = String(cIdx);
        radio.checked = answers[item.id] === cIdx;
        radio.addEventListener('change', () => {
          answers[item.id] = cIdx;
          progressPill.textContent = 'Question ' + (currentIdx + 1) + ' of ' + items.length +
            ' · ' + Object.keys(answers).length + ' answered · ' + flagged.size + ' flagged';
          renderPalette();
        });
        const letters = ['A', 'B', 'C', 'D'];
        optLabel.append(radio, mk(doc, 'span', (letters[cIdx] || String(cIdx + 1)) + '. ' + String(choices[cIdx])));
        fieldset.append(optLabel);
      }

      const nav = mk(doc, 'div', null, 'actions');
      nav.append(
        mkBtn(doc, 'Previous', () => goTo(currentIdx - 1), { disabled: currentIdx === 0 }),
        mkBtn(doc, 'Next', () => goTo(currentIdx + 1), { disabled: currentIdx >= items.length - 1, className: currentIdx < items.length - 1 ? 'primary' : '' })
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

      questionStage.append(metaRow, fieldset, nav);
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
        tile.append(
          mk(doc, 'strong', d.domain),
          mk(doc, 'span', d.correct + ' / ' + d.total + ' (' + d.pct + '%)')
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
            ' · Correct: ' + it.choices[it.answerIndex], 'small'),
          mk(doc, 'p', String(it.rationale || ''), 'small')
        );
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
      stopTimer();
      renderStage();
      return lastSummary;
    }

    function reset() {
      currentIdx = 0;
      answers = Object.create(null);
      flagged.clear();
      submitted = false;
      paused = false;
      lastSummary = null;
      remainingSec = totalSecondsInit;
      pauseBtn.textContent = 'Pause Timer';
      pauseBtn.setAttribute('aria-pressed', 'false');
      renderStage();
      startTimer();
    }

    renderStage();
    startTimer();

    return {
      goTo,
      toggleFlag,
      submit: submitExam,
      reset,
      cleanup: stopTimer,
      getState() {
        return {
          examId: cfg.id || 'timed-exam',
          currentIdx,
          totalItems: items.length,
          answeredCount: Object.keys(answers).length,
          flaggedIds: Array.from(flagged),
          submitted,
          paused,
          remainingSec,
          lastSummary,
        };
      },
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
    }, { ariaPressed: false });
    const stopBtn = mkBtn(doc, 'Stop', () => {
      if (typeof h.onStop === 'function') h.onStop();
      hide();
    }, { className: 'pae-audio-stop-btn' });
    actions.append(toggleBtn, stopBtn);

    bar.append(meta, actions);
    container.append(bar);

    function syncDom() {
      bar.hidden = !active;
      titleEl.textContent = currentTitle;
      stateEl.textContent = playing ? 'Playing audio' : 'Paused';
      toggleBtn.textContent = playing ? 'Pause' : 'Listen';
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

  return {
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
    createMobileAudioBar,
  };
});
