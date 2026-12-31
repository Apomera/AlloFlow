// Classroom Projector & SmartBoard Launch Wall controller (packets-projector.html).
// Strict CSP-safe: zero inline styles (uses data-pct attributes), zero innerHTML, zero network calls.
(function () {
  'use strict';

  var stationEl = document.getElementById('proj-station');
  var goalEl = document.getElementById('proj-goal');
  var minutesEl = document.getElementById('proj-minutes');
  var kickerEl = document.getElementById('proj-wall-kicker');
  var roundBadgeEl = document.getElementById('proj-wall-round-badge');
  var headingEl = document.getElementById('proj-wall-heading');
  var wallGoalEl = document.getElementById('proj-wall-goal');
  var qrHost = document.getElementById('proj-qr-host');
  var qrCaptionEl = document.getElementById('proj-qr-caption');
  var deckGridEl = document.getElementById('proj-deck-grid');
  var cuesEl = document.getElementById('proj-cues');
  var timerLabelEl = document.getElementById('proj-timer-label');
  var timerToggleBtn = document.getElementById('proj-timer-toggle');
  var timerResetBtn = document.getElementById('proj-timer-reset');
  var turninToggleBtn = document.getElementById('proj-turnin-toggle');
  var bilingualBtn = document.getElementById('proj-bilingual-btn');
  var deckToggleBtn = document.getElementById('proj-deck-toggle');
  var deckPanelEl = document.getElementById('proj-deck-panel');
  var deckCountEl = document.getElementById('proj-deck-count');
  var deckNextBtn = document.getElementById('proj-deck-next-btn');
  var hideQrBtn = document.getElementById('proj-hide-qr-btn');
  var wallTimerBtn = document.getElementById('proj-wall-timer-btn');
  var wallResetBtn = document.getElementById('proj-wall-reset-btn');
  var wallNextBtn = document.getElementById('proj-wall-next-btn');
  var wallTurninBtn = document.getElementById('proj-wall-turnin-btn');
  var wallQrBtn = document.getElementById('proj-wall-qr-btn');
  var wallModeBtn = document.getElementById('proj-wall-mode');
  var exitWallBtn = document.getElementById('proj-exit-wall');
  var printPosterBtn = document.getElementById('proj-print-poster-btn');
  var subSheetBtn = document.getElementById('proj-sub-sheet-btn');
  var copyLinkBtn = document.getElementById('proj-copy-link-btn');
  var chimeOptEl = document.getElementById('proj-chime-opt');
  var quickPicksEl = document.getElementById('proj-quick-picks');
  var statusEl = document.getElementById('proj-status');
  var timerDisplayEl = document.getElementById('proj-timer-display');
  var progressEl = document.getElementById('proj-progress');
  var barFillEl = document.getElementById('proj-bar-fill');
  var stretchBannerEl = document.getElementById('proj-stretch-banner');
  var turninBannerEl = document.getElementById('proj-turnin-banner');

  var deckStationSelects = [
    document.getElementById('proj-deck-st-1'),
    document.getElementById('proj-deck-st-2'),
    document.getElementById('proj-deck-st-3'),
    document.getElementById('proj-deck-st-4'),
  ];
  var deckGroupInputs = [
    document.getElementById('proj-deck-grp-1'),
    document.getElementById('proj-deck-grp-2'),
    document.getElementById('proj-deck-grp-3'),
    document.getElementById('proj-deck-grp-4'),
  ];
  var deckRow3 = document.getElementById('proj-deck-row-3');
  var deckRow4 = document.getElementById('proj-deck-row-4');

  var totalSec = 15 * 60;
  var remainingSec = totalSec;
  var running = false;
  var endAtMs = 0;
  var timerId = null;
  var bilingualOn = false;
  var deckEnabled = false;
  var activeRound = 0;
  var manualTurnInOverride = false;
  var announcedStretch = false;
  var announcedWrapup = false;
  var announcedDone = false;

  var STEM_RE = /^packets-(graphcalc|algebra|stats|calculus|physics|optics|magnetism|chemistry|genetics|dna)\.html/;
  var PATHWAY_RE = /^packets-(pathway|math-pathway|my-progress)\.html/;
  var SAFE_STATION_RE = /^packets-[a-z0-9-]+\.html(?:#[a-zA-Z0-9_=&%.,:;()\-+ '~!*\/]*)?$/;

  var DEFAULT_DECK_VALUES = [
    'packets-typing.html#zen=1&autoStart=next-lesson',
    'packets-pathway.html#zen=1',
    'packets-math-pathway.html#zen=1',
    'packets-graphcalc.html#zen=1',
  ];

  function populateDeckSelects() {
    if (!stationEl || !stationEl.options) return;
    for (var s = 0; s < deckStationSelects.length; s++) {
      var sel = deckStationSelects[s];
      if (!sel) continue;
      while (sel.firstChild) sel.removeChild(sel.firstChild);
      for (var o = 0; o < stationEl.options.length; o++) {
        var srcOpt = stationEl.options[o];
        var opt = document.createElement('option');
        opt.value = srcOpt.value;
        opt.textContent = srcOpt.textContent;
        sel.appendChild(opt);
      }
      var defVal = DEFAULT_DECK_VALUES[s];
      if (defVal) sel.value = defVal;
    }
  }
  populateDeckSelects();

  function baseDir() {
    if (window.location && /^https?:/.test(window.location.protocol)) {
      return window.location.origin + window.location.pathname.replace(/[^/]*$/, '');
    }
    return '';
  }

  function buildUrlForStation(rel, goalText) {
    var r = String(rel || 'packets-typing.html#zen=1&autoStart=next-lesson').trim();
    var goal = String(goalText == null ? ((goalEl && goalEl.value) || '') : goalText).replace(/\s+/g, ' ').trim().slice(0, 160);
    var isStem = STEM_RE.test(r);
    var full = baseDir() + r;
    if (isStem && goal.length >= 5) {
      full += (full.indexOf('#') >= 0 ? '&' : '#') + 'task=' + encodeURIComponent(goal);
    }
    return full;
  }

  function buildStationUrl() {
    var rel = (stationEl && stationEl.value) || 'packets-typing.html#zen=1&autoStart=next-lesson';
    return buildUrlForStation(rel);
  }

  function getStationFamily(rel) {
    var s = String(rel || '');
    if (STEM_RE.test(s)) return 'stem';
    if (PATHWAY_RE.test(s)) return 'pathway';
    return 'typing';
  }

  function getCuesForStation(rel, isBilingual) {
    var fam = getStationFamily(rel);
    var bi = !!isBilingual;
    if (fam === 'stem') {
      return [
        {
          title: bi ? '1. Run 3+ Trials · Haz 3+ pruebas' : '1. Run 3+ Trials',
          body: bi ? 'Change one variable at a time and record exact numbers. · Cambia una variable a la vez y anota los datos.' : 'Change one variable at a time and record exact numbers.',
        },
        {
          title: bi ? '2. Capture Evidence · Registra evidencia' : '2. Capture Evidence',
          body: bi ? 'Fill in your CER table or tap Print Work Summary. · Completa tu tabla CER o imprime tu resumen.' : 'Fill in your CER table or tap Print Work Summary.',
        },
        {
          title: bi ? '3. State Your Claim · Explica tu conclusión' : '3. State Your Claim',
          body: bi ? 'Connect your lab data to the math or science rule. · Conecta tus datos con la regla científica o matemática.' : 'Connect your lab data to the math or science rule.',
        },
      ];
    }
    if (fam === 'pathway') {
      return [
        {
          title: bi ? '1. Use Reading Tools (Aa) · Usa tus herramientas (Aa)' : '1. Use Reading Tools (Aa)',
          body: bi ? 'Turn on Read-Aloud, Larger Text, or the Reading Ruler anytime. · Activa lectura en voz alta, texto grande o regla.' : 'Turn on Read-Aloud, Larger Text, or the Reading Ruler anytime.',
        },
        {
          title: bi ? '2. Try Before Hinting · Inténtalo primero' : '2. Try Before Hinting',
          body: bi ? 'Work calmly and review any missed items before moving on. · Trabaja con calma y revisa las preguntas difíciles.' : 'Work calmly and review any missed items before moving on.',
        },
        {
          title: bi ? '3. Save Before Closing · Guarda tu trabajo' : '3. Save Before Closing',
          body: bi ? 'Show your Turn-in QR or save your results file at wrap-up. · Muestra tu código QR o guarda tu archivo al final.' : 'Show your Turn-in QR or save your results file at wrap-up.',
        },
      ];
    }
    return [
      {
        title: bi ? '1. Feet Flat & Wrists Floating · Pies planos y muñecas firmes' : '1. Feet Flat & Wrists Floating',
        body: bi ? 'Sit tall with curved fingers on F & J bumps. · Siéntate derecho con los dedos curvos en las teclas F y J.' : 'Sit tall with curved fingers on F & J bumps.',
      },
      {
        title: bi ? '2. Eyes on the Screen · Ojos en la pantalla' : '2. Eyes on the Screen',
        body: bi ? 'Feel for the bumps instead of looking down. · Siente las marcas en F y J sin mirar el teclado.' : 'Feel for the bumps instead of looking down.',
      },
      {
        title: bi ? '3. Accuracy First · Precisión primero' : '3. Accuracy First',
        body: bi ? 'Calm, steady rhythm builds real speed. · Un ritmo tranquilo y constante desarrolla verdadera velocidad.' : 'Calm, steady rhythm builds real speed.',
      },
    ];
  }

  function renderCues(rel) {
    if (!cuesEl) return;
    var list = getCuesForStation(rel, bilingualOn);
    while (cuesEl.firstChild) cuesEl.removeChild(cuesEl.firstChild);
    list.forEach(function (cue) {
      var box = document.createElement('div');
      box.className = 'proj-cue';
      var st = document.createElement('strong');
      st.textContent = cue.title;
      var sp = document.createElement('span');
      sp.textContent = cue.body;
      box.append(st, sp);
      cuesEl.appendChild(box);
    });
  }

  function getActiveDeckSlots() {
    var count = Math.max(2, Math.min(4, Number((deckCountEl && deckCountEl.value) || 3) || 3));
    var slots = [];
    for (var i = 0; i < count; i++) {
      var sel = deckStationSelects[i];
      var grp = deckGroupInputs[i];
      var rel = (sel && sel.value) || DEFAULT_DECK_VALUES[i] || 'packets-typing.html#zen=1';
      var opt = sel && sel.options && sel.options[sel.selectedIndex];
      var title = (opt && opt.textContent) || ('Station ' + (i + 1));
      var baseGroup = String((grp && grp.value) || ('Group ' + String.fromCharCode(65 + i))).trim() || ('Group ' + String.fromCharCode(65 + i));
      slots.push({ index: i, rel: rel, title: title, baseGroup: baseGroup });
    }
    return slots;
  }

  function renderQrImg(url, scale, alt) {
    var api = window.AlloPacketQrCrypto;
    if (!api || typeof api.qrPngDataUrl !== 'function') return null;
    try {
      var res = api.qrPngDataUrl(url, scale);
      var src = typeof res === 'string' ? res : ((res && res.url) || '');
      if (!src) return null;
      var img = document.createElement('img');
      img.src = src;
      img.alt = alt || 'Classroom station QR code';
      return img;
    } catch (_) {
      return null;
    }
  }

  function renderDeckGrid() {
    if (!deckGridEl) return;
    while (deckGridEl.firstChild) deckGridEl.removeChild(deckGridEl.firstChild);
    if (!deckEnabled) {
      deckGridEl.hidden = true;
      if (roundBadgeEl) roundBadgeEl.hidden = true;
      return;
    }
    var slots = getActiveDeckSlots();
    var n = slots.length;
    var rot = ((activeRound % n) + n) % n;
    deckGridEl.hidden = false;
    if (roundBadgeEl) {
      roundBadgeEl.hidden = false;
      roundBadgeEl.textContent = bilingualOn
        ? ('Rotation ' + (rot + 1) + ' of ' + n + ' · Rotación ' + (rot + 1) + ' de ' + n)
        : ('Rotation ' + (rot + 1) + ' of ' + n);
    }
    slots.forEach(function (slot, i) {
      var assignedGroup = slots[(i + rot) % n].baseGroup;
      var tile = document.createElement('article');
      tile.className = 'proj-deck-tile';
      var head = document.createElement('div');
      head.className = 'proj-deck-tile-head';
      var stNum = document.createElement('span');
      stNum.textContent = bilingualOn ? ('Station ' + (i + 1) + ' · Estación ' + (i + 1)) : ('Station ' + (i + 1));
      var grpPill = document.createElement('span');
      grpPill.className = 'proj-deck-group-pill';
      grpPill.textContent = assignedGroup;
      head.append(stNum, grpPill);
      var titleEl = document.createElement('h3');
      titleEl.className = 'proj-deck-tile-title';
      titleEl.textContent = slot.title;
      var url = buildUrlForStation(slot.rel);
      var img = renderQrImg(url, 5, 'Station ' + (i + 1) + ' QR code for ' + slot.title);
      tile.append(head, titleEl);
      if (img) {
        tile.appendChild(img);
      } else {
        var fallback = document.createElement('p');
        fallback.textContent = 'Shorten goal text to fit QR.';
        tile.appendChild(fallback);
      }
      deckGridEl.appendChild(tile);
    });
  }

  function updateTurnInBannerCopy(mode) {
    if (!turninBannerEl) return;
    while (turninBannerEl.firstChild) turninBannerEl.removeChild(turninBannerEl.firstChild);
    var strong = document.createElement('strong');
    var rest = document.createElement('span');
    if (mode === 'wrapup') {
      strong.textContent = bilingualOn
        ? '2-Minute Wrap-Up · Faltan 2 minutos: '
        : '2-Minute Wrap-Up: ';
      rest.textContent = bilingualOn
        ? 'Finish your current item and click Turn-in QR or Turn in (.json). · Termina y haz clic en Turn-in QR o guardar.'
        : 'Finish your current item and click Turn-in QR or Turn in (.json) at the top of your screen.';
    } else if (mode === 'done' && deckEnabled) {
      strong.textContent = bilingualOn
        ? 'Rotation Complete · Rotación lista: '
        : 'Rotation Complete: ';
      rest.textContent = bilingualOn
        ? 'Show your Turn-in QR, then rotate calmly to your next station! · Muestra tu código QR y cambia de estación con calma.'
        : 'Show your Turn-in QR or save work, then click Next Rotation to advance groups calmly!';
    } else {
      strong.textContent = bilingualOn
        ? 'Wrap-Up & Turn-In Time · Hora de entregar: '
        : 'Wrap-Up & Turn-In Time: ';
      rest.textContent = bilingualOn
        ? 'Click Turn-in QR or Turn in (.json) at the top of your screen. · Haz clic en Turn-in QR o Turn in (.json) arriba.'
        : 'Click Turn-in QR or Turn in (.json) at the top of your screen so your teacher can collect today\'s progress!';
    }
    turninBannerEl.append(strong, rest);
  }

  function syncWall() {
    var selOpt = stationEl && stationEl.options && stationEl.options[stationEl.selectedIndex];
    var title = (selOpt && selOpt.textContent) || 'Classroom Practice Station';
    var goal = String((goalEl && goalEl.value) || '').trim() || 'Accuracy comes first — steady pace follows naturally!';
    var rel = (stationEl && stationEl.value) || 'packets-typing.html#zen=1&autoStart=next-lesson';

    if (kickerEl) {
      kickerEl.textContent = bilingualOn
        ? 'Zero-AI Classroom Station · Scan to Start (No Login) · Escanea para empezar (Sin cuenta)'
        : 'Zero-AI Classroom Station · Scan to Start (No Login)';
    }
    if (qrCaptionEl) {
      qrCaptionEl.textContent = bilingualOn
        ? 'Point Chromebook or iPad camera here · Apunta la cámara aquí'
        : 'Point Chromebook or iPad camera here';
    }
    if (timerLabelEl) {
      timerLabelEl.textContent = bilingualOn ? 'Calm Station Timer · Temporizador tranquilo' : 'Calm Station Timer';
    }
    if (stretchBannerEl) {
      stretchBannerEl.textContent = bilingualOn
        ? '20-20-20 Check · Pausa visual: Shake out wrists gently and look 20 feet away for 20 seconds. · Relaja las manos y mira lejos 20 segundos.'
        : '20-20-20 Ergonomic Check: Shake out wrists gently and look 20 feet away for 20 seconds.';
    }

    if (headingEl) {
      headingEl.textContent = deckEnabled
        ? (bilingualOn ? 'Multi-Station Classroom Rotation · Rotación de estaciones' : 'Multi-Station Classroom Rotation')
        : title;
    }
    if (wallGoalEl) wallGoalEl.textContent = goal;

    var cueRel = deckEnabled ? (getActiveDeckSlots()[0] ? getActiveDeckSlots()[0].rel : rel) : rel;
    renderCues(cueRel);

    var url = buildStationUrl();
    if (qrHost) {
      while (qrHost.firstChild) qrHost.removeChild(qrHost.firstChild);
      var img = renderQrImg(url, 6, 'Classroom station QR code for ' + title);
      if (img) qrHost.appendChild(img);
      else qrHost.textContent = 'Shorten goal text to fit QR code.';
    }
    renderDeckGrid();
    return url;
  }

  function syncTimerButtons() {
    if (timerToggleBtn) timerToggleBtn.textContent = running ? 'Pause calm timer' : 'Start calm timer';
    if (wallTimerBtn) wallTimerBtn.textContent = running ? 'Pause timer' : 'Start timer';
  }

  function renderTimer() {
    var m = Math.floor(remainingSec / 60);
    var s = remainingSec % 60;
    if (timerDisplayEl) {
      timerDisplayEl.textContent = String(m) + ':' + (s < 10 ? '0' : '') + String(s);
    }
    var pct = totalSec > 0 ? Math.max(0, Math.min(100, Math.round((remainingSec / totalSec) * 100))) : 0;
    var bucket = Math.round(pct / 5) * 5;
    if (progressEl) progressEl.setAttribute('aria-valuenow', String(pct));
    if (barFillEl) barFillEl.setAttribute('data-pct', String(bucket));
    if (stretchBannerEl) {
      var showStretch = !!(running && remainingSec > 0 && remainingSec <= Math.round(totalSec / 2) && remainingSec >= Math.round(totalSec / 2) - 45);
      stretchBannerEl.hidden = !showStretch;
      if (showStretch && !announcedStretch) {
        announcedStretch = true;
        if (statusEl) statusEl.textContent = stretchBannerEl.textContent;
      }
    }
    if (turninBannerEl) {
      if (remainingSec === 0) {
        updateTurnInBannerCopy('done');
        turninBannerEl.hidden = false;
        if (!announcedDone) {
          announcedDone = true;
          if (statusEl) statusEl.textContent = 'Station time complete. ' + turninBannerEl.textContent;
        }
      } else if (running && totalSec >= 240 && remainingSec > 0 && remainingSec <= 120) {
        updateTurnInBannerCopy('wrapup');
        turninBannerEl.hidden = false;
        if (!announcedWrapup) {
          announcedWrapup = true;
          if (statusEl) statusEl.textContent = turninBannerEl.textContent;
        }
      } else if (!manualTurnInOverride) {
        turninBannerEl.hidden = true;
      }
    }
  }

  function stopTimer() {
    running = false;
    endAtMs = 0;
    if (timerId) { clearInterval(timerId); timerId = null; }
    syncTimerButtons();
  }
  if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
    window.addEventListener('pagehide', stopTimer);
  }

  function resetTimer() {
    stopTimer();
    var mins = Math.max(1, Math.min(60, Number((minutesEl && minutesEl.value) || 15) || 15));
    totalSec = mins * 60;
    remainingSec = totalSec;
    manualTurnInOverride = false;
    announcedStretch = false;
    announcedWrapup = false;
    announcedDone = false;
    if (turninBannerEl) turninBannerEl.hidden = true;
    if (stretchBannerEl) stretchBannerEl.hidden = true;
    if (turninToggleBtn) turninToggleBtn.setAttribute('aria-pressed', 'false');
    if (wallTurninBtn) wallTurninBtn.setAttribute('aria-pressed', 'false');
    updateTurnInBannerCopy('manual');
    renderTimer();
  }

  function isSrQuiet() {
    try {
      if (typeof window !== 'undefined' && window.AlloPacketUdl && typeof window.AlloPacketUdl.isScreenReaderQuiet === 'function' && window.AlloPacketUdl.isScreenReaderQuiet()) return true;
      var de = typeof document !== 'undefined' && document.documentElement;
      if (de && de.dataset && (de.dataset.udlSrQuiet === '1' || de.dataset.alloSrQuiet === '1')) return true;
    } catch (_) {}
    return false;
  }

  function playCalmChime() {
    if (isSrQuiet()) return false;
    var Ctx = (typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext)) || null;
    if (typeof Ctx !== 'function') return false;
    try {
      var ctx = new Ctx();
      var now = ctx.currentTime || 0;
      var master = ctx.createGain();
      master.gain.setValueAtTime(0.06, now);
      master.gain.exponentialRampToValueAtTime(0.0001, now + 1.2);
      master.connect(ctx.destination);

      var freqs = [440, 660];
      freqs.forEach(function (hz) {
        var osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(hz, now);
        osc.connect(master);
        osc.start(now);
        osc.stop(now + 1.22);
      });
      if (typeof setTimeout === 'function') {
        setTimeout(function () { try { ctx.close(); } catch (_) {} }, 1400);
      }
      return true;
    } catch (_) {
      return false;
    }
  }

  var QUICK_PICKS = {
    'typing-15': {
      station: 'packets-typing.html#zen=1&autoStart=next-lesson',
      min: '15',
      bilingual: false,
      label: 'Typing Lesson (15m)'
    },
    'timed-10': {
      station: 'packets-typing.html#zen=1&autoStart=timed-3',
      min: '10',
      bilingual: false,
      label: '3-Min Test (10m)'
    },
    'dli-15': {
      station: 'packets-typing.html#zen=1&autoStart=es-accents',
      min: '15',
      bilingual: true,
      label: 'Spanish DLI (15m)'
    },
    'chem-20': {
      station: 'packets-chemistry.html#zen=1',
      min: '20',
      bilingual: false,
      label: 'NGSS Chemistry Lab (20m)'
    }
  };

  function applyQuickPick(pickKey) {
    var cfg = QUICK_PICKS[pickKey];
    if (!cfg) return false;
    if (deckEnabled) setDeckMode(false);
    if (stationEl) stationEl.value = cfg.station;
    if (minutesEl) minutesEl.value = cfg.min;
    setBilingual(!!cfg.bilingual);
    resetTimer();
    syncWall();
    if (quickPicksEl) {
      var chips = quickPicksEl.querySelectorAll('[data-proj-pick]');
      for (var i = 0; i < chips.length; i++) {
        chips[i].setAttribute('aria-pressed', chips[i].getAttribute('data-proj-pick') === pickKey ? 'true' : 'false');
      }
    }
    if (statusEl) {
      statusEl.textContent = 'Loaded quick-pick: ' + cfg.label + (cfg.bilingual ? ' (Bilingual EN / ES enabled).' : '.');
    }
    return true;
  }

  if (quickPicksEl) {
    var pickBtns = quickPicksEl.querySelectorAll('[data-proj-pick]');
    for (var qp = 0; qp < pickBtns.length; qp++) {
      pickBtns[qp].addEventListener('click', function () {
        applyQuickPick(this.getAttribute('data-proj-pick'));
      });
    }
  }

  function toggleTimer() {
    if (running) {
      if (endAtMs > 0) {
        remainingSec = Math.max(0, Math.ceil((endAtMs - Date.now()) / 1000));
      }
      stopTimer();
      renderTimer();
      return;
    }
    if (remainingSec <= 0) resetTimer();
    running = true;
    endAtMs = Date.now() + remainingSec * 1000;
    syncTimerButtons();
    timerId = setInterval(function () {
      var nextRem = Math.max(0, Math.ceil((endAtMs - Date.now()) / 1000));
      if (nextRem !== remainingSec) {
        remainingSec = nextRem;
        renderTimer();
      }
      if (remainingSec <= 0) {
        stopTimer();
        if (chimeOptEl && chimeOptEl.checked) playCalmChime();
        renderTimer();
      }
    }, 500);
  }

  function toggleTurnInBanner() {
    if (!turninBannerEl) return;
    var showNext = turninBannerEl.hidden;
    manualTurnInOverride = showNext;
    updateTurnInBannerCopy('manual');
    turninBannerEl.hidden = !showNext;
    if (turninToggleBtn) turninToggleBtn.setAttribute('aria-pressed', showNext ? 'true' : 'false');
    if (wallTurninBtn) wallTurninBtn.setAttribute('aria-pressed', showNext ? 'true' : 'false');
  }

  function setBilingual(on) {
    bilingualOn = !!on;
    if (bilingualBtn) bilingualBtn.setAttribute('aria-pressed', bilingualOn ? 'true' : 'false');
    updateTurnInBannerCopy(remainingSec === 0 ? 'done' : 'manual');
    syncWall();
  }

  function syncDeckRowVisibility() {
    var count = Math.max(2, Math.min(4, Number((deckCountEl && deckCountEl.value) || 3) || 3));
    if (deckRow3) deckRow3.hidden = count < 3;
    if (deckRow4) deckRow4.hidden = count < 4;
  }

  function setDeckMode(on) {
    deckEnabled = !!on;
    document.body.classList.toggle('proj-deck-active', deckEnabled);
    if (deckToggleBtn) deckToggleBtn.setAttribute('aria-pressed', deckEnabled ? 'true' : 'false');
    if (deckPanelEl) deckPanelEl.hidden = !deckEnabled;
    if (wallNextBtn) wallNextBtn.hidden = !(deckEnabled && document.body.classList.contains('proj-wall-fullscreen'));
    syncDeckRowVisibility();
    syncWall();
  }

  function nextDeckRound() {
    if (!deckEnabled) return;
    var n = getActiveDeckSlots().length;
    activeRound = (activeRound + 1) % n;
    resetTimer();
    renderDeckGrid();
    if (statusEl) {
      statusEl.textContent = 'Advanced to Rotation ' + (activeRound + 1) + ' of ' + n + ' and reset the calm timer.';
    }
  }

  if (timerToggleBtn) timerToggleBtn.addEventListener('click', toggleTimer);
  if (wallTimerBtn) wallTimerBtn.addEventListener('click', toggleTimer);
  if (timerResetBtn) timerResetBtn.addEventListener('click', resetTimer);
  if (wallResetBtn) wallResetBtn.addEventListener('click', resetTimer);
  if (minutesEl) minutesEl.addEventListener('change', resetTimer);
  if (stationEl) stationEl.addEventListener('change', syncWall);
  if (goalEl) goalEl.addEventListener('input', syncWall);
  if (turninToggleBtn) turninToggleBtn.addEventListener('click', toggleTurnInBanner);
  if (wallTurninBtn) wallTurninBtn.addEventListener('click', toggleTurnInBanner);
  if (bilingualBtn) bilingualBtn.addEventListener('click', function () { setBilingual(!bilingualOn); });
  if (deckToggleBtn) deckToggleBtn.addEventListener('click', function () { setDeckMode(!deckEnabled); });
  if (deckNextBtn) deckNextBtn.addEventListener('click', nextDeckRound);
  if (wallNextBtn) wallNextBtn.addEventListener('click', nextDeckRound);
  if (deckCountEl) {
    deckCountEl.addEventListener('change', function () {
      activeRound = 0;
      syncDeckRowVisibility();
      syncWall();
    });
  }
  deckStationSelects.forEach(function (sel) { if (sel) sel.addEventListener('change', syncWall); });
  deckGroupInputs.forEach(function (inp) { if (inp) inp.addEventListener('input', syncWall); });

  function setQrHidden(hidden) {
    var on = !!hidden;
    document.body.classList.toggle('proj-qr-hidden', on);
    if (hideQrBtn) {
      hideQrBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
      hideQrBtn.textContent = on ? 'Show QR Code' : 'Hide QR (Timer Focus)';
    }
    if (wallQrBtn) {
      wallQrBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
      wallQrBtn.textContent = on ? 'Show QR' : 'Hide QR';
    }
  }

  function setWallFullscreen(on) {
    var active = !!on;
    document.body.classList.toggle('proj-wall-fullscreen', active);
    if (wallModeBtn) wallModeBtn.setAttribute('aria-pressed', active ? 'true' : 'false');
    if (exitWallBtn) exitWallBtn.hidden = !active;
    if (wallQrBtn) wallQrBtn.hidden = !active;
    if (wallTimerBtn) wallTimerBtn.hidden = !active;
    if (wallResetBtn) wallResetBtn.hidden = !active;
    if (wallTurninBtn) wallTurninBtn.hidden = !active;
    if (wallNextBtn) wallNextBtn.hidden = !(active && deckEnabled);
    try {
      if (active && !document.fullscreenElement && document.documentElement && typeof document.documentElement.requestFullscreen === 'function') {
        var req = document.documentElement.requestFullscreen();
        if (req && typeof req.catch === 'function') req.catch(function () {});
      } else if (!active && document.fullscreenElement && typeof document.exitFullscreen === 'function') {
        var ex = document.exitFullscreen();
        if (ex && typeof ex.catch === 'function') ex.catch(function () {});
      }
    } catch (_) {}
  }

  function applyHashPrefill() {
    var rawHash = String((window.location && window.location.hash) || '').replace(/^#/, '');
    if (!rawHash || typeof URLSearchParams === 'undefined') return;
    var params = new URLSearchParams(rawHash);
    var st = String(params.get('station') || '').trim();
    if (st && stationEl) {
      var matched = false;
      for (var i = 0; i < stationEl.options.length; i++) {
        if (stationEl.options[i].value === st) {
          stationEl.selectedIndex = i;
          matched = true;
          break;
        }
      }
      if (!matched && SAFE_STATION_RE.test(st)) {
        var opt = document.createElement('option');
        opt.value = st;
        opt.textContent = String(params.get('title') || 'Custom Classroom Station').trim().slice(0, 80);
        stationEl.appendChild(opt);
        stationEl.value = st;
      }
    }
    var g = String(params.get('goal') || '').replace(/\s+/g, ' ').trim().slice(0, 160);
    if (g && goalEl) goalEl.value = g;
    var m = Number(params.get('min'));
    if (isFinite(m) && m >= 1 && m <= 60 && minutesEl) {
      var foundMin = false;
      for (var j = 0; j < minutesEl.options.length; j++) {
        if (Number(minutesEl.options[j].value) === Math.round(m)) {
          minutesEl.selectedIndex = j;
          foundMin = true;
          break;
        }
      }
      if (!foundMin) {
        var mOpt = document.createElement('option');
        mOpt.value = String(Math.round(m));
        mOpt.textContent = String(Math.round(m)) + ' minutes';
        minutesEl.appendChild(mOpt);
        minutesEl.value = mOpt.value;
      }
    }
    if (params.get('bi') === '1') {
      bilingualOn = true;
      if (bilingualBtn) bilingualBtn.setAttribute('aria-pressed', 'true');
    }
    var deckRaw = String(params.get('deck') || '').trim();
    if (deckRaw) {
      var deckParts = deckRaw.split('|').filter(Boolean).slice(0, 4);
      if (deckParts.length >= 2) {
        if (deckCountEl) deckCountEl.value = String(deckParts.length);
        var groupsRaw = String(params.get('groups') || '').split('|');
        deckParts.forEach(function (item, idx) {
          var sel = deckStationSelects[idx];
          if (sel && SAFE_STATION_RE.test(item)) {
            var hasOpt = false;
            for (var k = 0; k < sel.options.length; k++) {
              if (sel.options[k].value === item) { hasOpt = true; break; }
            }
            if (!hasOpt) {
              var extra = document.createElement('option');
              extra.value = item;
              extra.textContent = 'Station ' + (idx + 1);
              sel.appendChild(extra);
            }
            sel.value = item;
          }
          if (deckGroupInputs[idx] && groupsRaw[idx]) {
            deckGroupInputs[idx].value = String(groupsRaw[idx]).trim().slice(0, 40);
          }
        });
        deckEnabled = true;
        document.body.classList.add('proj-deck-active');
        if (deckToggleBtn) deckToggleBtn.setAttribute('aria-pressed', 'true');
        if (deckPanelEl) deckPanelEl.hidden = false;
        syncDeckRowVisibility();
      }
    }
  }

  if (hideQrBtn) {
    hideQrBtn.addEventListener('click', function () {
      setQrHidden(!document.body.classList.contains('proj-qr-hidden'));
    });
  }
  if (wallQrBtn) {
    wallQrBtn.addEventListener('click', function () {
      setQrHidden(!document.body.classList.contains('proj-qr-hidden'));
    });
  }
  if (wallModeBtn) {
    wallModeBtn.addEventListener('click', function () {
      setWallFullscreen(!document.body.classList.contains('proj-wall-fullscreen'));
    });
  }
  if (exitWallBtn) {
    exitWallBtn.addEventListener('click', function () { setWallFullscreen(false); });
  }
  document.addEventListener('fullscreenchange', function () {
    if (!document.fullscreenElement && document.body.classList.contains('proj-wall-fullscreen')) {
      setWallFullscreen(false);
    }
  });
  document.addEventListener('keydown', function (ev) {
    var tag = ev.target && ev.target.tagName ? ev.target.tagName.toUpperCase() : '';
    var inInput = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'BUTTON' || tag === 'A';
    if (ev.key === 'Escape' && document.body.classList.contains('proj-wall-fullscreen')) {
      ev.preventDefault();
      setWallFullscreen(false);
    } else if (ev.key === ' ' && !inInput && timerToggleBtn) {
      ev.preventDefault();
      timerToggleBtn.click();
    }
  });

  function escHtml(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  function buildProjectorShareUrl() {
    var rel = (stationEl && stationEl.value) || 'packets-typing.html#zen=1&autoStart=next-lesson';
    var selOpt = stationEl && stationEl.options && stationEl.options[stationEl.selectedIndex];
    var title = (selOpt && selOpt.textContent) || 'Classroom Practice Station';
    var goal = String((goalEl && goalEl.value) || '').replace(/\s+/g, ' ').trim().slice(0, 160);
    var mins = String((minutesEl && minutesEl.value) || '15');
    var parts = ['station=' + encodeURIComponent(rel), 'title=' + encodeURIComponent(title), 'min=' + encodeURIComponent(mins)];
    if (goal) parts.push('goal=' + encodeURIComponent(goal));
    if (bilingualOn) parts.push('bi=1');
    if (deckEnabled) {
      var slots = getActiveDeckSlots();
      parts.push('deck=' + encodeURIComponent(slots.map(function (s) { return s.rel; }).join('|')));
      parts.push('groups=' + encodeURIComponent(slots.map(function (s) { return s.baseGroup; }).join('|')));
    }
    return baseDir() + 'packets-projector.html#' + parts.join('&');
  }

  function qrDataUrlSafe(url, scale) {
    try {
      var api = window.AlloPacketQrCrypto;
      if (api && typeof api.qrPngDataUrl === 'function') {
        var res = api.qrPngDataUrl(url, scale || 6);
        return typeof res === 'string' ? res : ((res && res.url) || '');
      }
    } catch (_) {}
    return '';
  }

  function buildPosterHtml() {
    var goal = String((goalEl && goalEl.value) || '').trim() || 'Accuracy comes first — steady pace follows naturally!';
    var kicker = bilingualOn
      ? 'Zero-AI Classroom Station · Scan to Start (No Login) · Escanea para empezar'
      : 'Zero-AI Classroom Station · Scan to Start (No Login)';
    var qrCap = bilingualOn
      ? 'Point Chromebook or iPad camera here · Apunta la cámara aquí'
      : 'Point Chromebook or iPad camera here';

    if (deckEnabled) {
      var slots = getActiveDeckSlots();
      var n = slots.length;
      var rot = ((activeRound % n) + n) % n;
      var mins = Math.max(1, Math.min(60, Number((minutesEl && minutesEl.value) || 15) || 15));
      var deckTitle = bilingualOn
        ? ('Multi-Station Classroom Rotation (' + n + ' Stations) · Rotación de estaciones')
        : ('Multi-Station Classroom Rotation (' + n + ' Stations)');
      var deckSubtitle = bilingualOn
        ? ('Rotation ' + (rot + 1) + ' of ' + n + ' · ' + mins + ' min per station · ' + goal)
        : ('Rotation ' + (rot + 1) + ' of ' + n + ' · ' + mins + ' minutes per station · ' + goal);
      var tilesHtml = slots.map(function (slot, i) {
        var assignedGroup = slots[(i + rot) % n].baseGroup;
        var stUrl = buildUrlForStation(slot.rel, goal);
        var stQr = qrDataUrlSafe(stUrl, 5);
        var stLabel = bilingualOn ? ('Station ' + (i + 1) + ' · Estación ' + (i + 1)) : ('Station ' + (i + 1));
        return '<article class="deck-card">' +
          '<div class="deck-head"><span>' + escHtml(stLabel) + '</span><span class="grp-pill">' + escHtml(assignedGroup) + '</span></div>' +
          '<h2>' + escHtml(slot.title) + '</h2>' +
          (stQr ? ('<div class="deck-qr"><img src="' + escHtml(stQr) + '" alt="Station ' + (i + 1) + ' QR code"></div>') : '<p class="qr-cap">Shorten goal text to fit QR.</p>') +
          '<p class="qr-cap">' + escHtml(qrCap) + '</p>' +
          '</article>';
      }).join('');
      return '<!doctype html><html lang="en"><head><meta charset="utf-8">' +
        '<meta name="viewport" content="width=device-width,initial-scale=1">' +
        '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; img-src data:; form-action \'none\'; base-uri \'none\'">' +
        '<title>Classroom Multi-Station Poster — AlloFlow Packets</title>' +
        '<style>body{font-family:system-ui,-apple-system,sans-serif;max-width:820px;margin:14px auto;padding:18px;color:#0f172a;background:#fff;text-align:center;line-height:1.4}' +
        '.kicker{font-size:.86rem;font-weight:800;text-transform:uppercase;letter-spacing:.08em;color:#1d4ed8;margin:0 0 4px}' +
        'h1{margin:0 0 6px;font-size:1.65rem;color:#0f172a}.goal{font-size:1.02rem;font-weight:700;color:#334155;margin:0 0 14px;padding:8px 12px;border:2px solid #1d4ed8;border-radius:10px;background:#eff6ff}' +
        '.deck-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;text-align:center}' +
        '.deck-card{border:2.5px solid #0f172a;border-radius:14px;padding:12px;background:#fff;break-inside:avoid;page-break-inside:avoid}' +
        '.deck-head{display:flex;justify-content:space-between;align-items:center;gap:6px;font-size:.82rem;font-weight:800;text-transform:uppercase;color:#1e3a8a;margin-bottom:4px}' +
        '.grp-pill{padding:2px 9px;border-radius:999px;background:#eff6ff;border:1px solid #93c5fd;color:#1e3a8a;text-transform:none}' +
        '.deck-card h2{margin:0 0 8px;font-size:1rem;color:#0f172a;line-height:1.25}' +
        '.deck-qr img{width:176px;height:176px;display:block;margin:0 auto 6px;padding:4px;background:#fff;image-rendering:pixelated}' +
        '.qr-cap{font-size:.82rem;font-weight:700;margin:0;color:#334155}' +
        '.foot{margin:12px 0 0;font-size:.82rem;font-weight:600;color:#475569}' +
        '@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}' +
        '@media (forced-colors:active){body,.goal,.deck-card,.grp-pill{background:Canvas!important;color:CanvasText!important;border-color:CanvasText!important}}' +
        '@media print{body{margin:0;padding:8px}}</style></head><body><main>' +
        '<p class="kicker">' + escHtml(kicker) + '</p>' +
        '<h1>' + escHtml(deckTitle) + '</h1>' +
        '<p class="goal">' + escHtml(deckSubtitle) + '</p>' +
        '<section class="deck-grid">' + tilesHtml + '</section>' +
        '<p class="foot">When the calm timer finishes, click Turn-in QR or Turn in (.json), then rotate calmly to the next station.</p>' +
        '</main></body></html>';
    }

    var rel = (stationEl && stationEl.value) || 'packets-typing.html#zen=1&autoStart=next-lesson';
    var selOpt = stationEl && stationEl.options && stationEl.options[stationEl.selectedIndex];
    var title = (selOpt && selOpt.textContent) || 'Classroom Practice Station';
    var url = buildStationUrl();
    var qrSrc = qrDataUrlSafe(url, 7);
    var cues = getCuesForStation(rel, bilingualOn);
    return '<!doctype html><html lang="en"><head><meta charset="utf-8">' +
      '<meta name="viewport" content="width=device-width,initial-scale=1">' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; img-src data:; form-action \'none\'; base-uri \'none\'">' +
      '<title>Classroom Station Poster — ' + escHtml(title) + '</title>' +
      '<style>body{font-family:system-ui,-apple-system,sans-serif;max-width:760px;margin:20px auto;padding:24px;color:#0f172a;background:#fff;text-align:center;line-height:1.45}' +
      '.kicker{font-size:.9rem;font-weight:800;text-transform:uppercase;letter-spacing:.08em;color:#1d4ed8;margin:0 0 6px}' +
      'h1{margin:0 0 8px;font-size:2rem;color:#0f172a}.goal{font-size:1.2rem;font-weight:700;color:#334155;margin:0 0 20px;padding:10px 14px;border:2px solid #1d4ed8;border-radius:12px;background:#eff6ff}' +
      '.qr-box{display:inline-block;padding:18px;border:3px solid #0f172a;border-radius:16px;margin-bottom:18px;background:#fff}.qr-box img{width:290px;height:290px;display:block;image-rendering:pixelated}' +
      '.qr-cap{font-size:1.05rem;font-weight:800;margin:10px 0 0}.cues{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;text-align:left;margin-top:16px}' +
      '.cue{border:1.5px solid #64748b;border-radius:10px;padding:10px 12px;font-size:.9rem}.cue strong{display:block;margin-bottom:3px;color:#1e3a8a}' +
      '@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}' +
      '@media (forced-colors:active){body,.goal,.qr-box,.cue{background:Canvas!important;color:CanvasText!important;border-color:CanvasText!important}}' +
      '@media print{body{margin:0;padding:10px}}</style></head><body><main>' +
      '<p class="kicker">' + escHtml(kicker) + '</p>' +
      '<h1>' + escHtml(title) + '</h1>' +
      '<p class="goal">' + escHtml(goal) + '</p>' +
      (qrSrc ? ('<div class="qr-box"><img src="' + escHtml(qrSrc) + '" alt="Station QR code"><p class="qr-cap">' + escHtml(qrCap) + '</p></div>') : '') +
      '<div class="cues">' +
      cues.map(function (c) { return '<div class="cue"><strong>' + escHtml(c.title) + '</strong>' + escHtml(c.body) + '</div>'; }).join('') +
      '</div></main></body></html>';
  }

  function buildSubLaunchSheetHtml() {
    var mins = Math.max(1, Math.min(60, Number((minutesEl && minutesEl.value) || 15) || 15));
    var goal = String((goalEl && goalEl.value) || '').trim() || 'Accuracy comes first — steady pace follows naturally!';
    var stations = deckEnabled
      ? getActiveDeckSlots().map(function (s, idx) {
          var u = buildUrlForStation(s.rel, goal);
          return { label: 'Station ' + (idx + 1) + ' (' + s.baseGroup + ')', title: s.title, url: u, qr: qrDataUrlSafe(u, 5) };
        })
      : (function () {
          var selOpt = stationEl && stationEl.options && stationEl.options[stationEl.selectedIndex];
          var title = (selOpt && selOpt.textContent) || 'Classroom Practice Station';
          var u = buildStationUrl();
          return [{ label: 'Today\'s Station', title: title, url: u, qr: qrDataUrlSafe(u, 5) }];
        })();
    var scanUrl = baseDir() + 'packets-qr.html#scan';
    var scanQr = qrDataUrlSafe(scanUrl, 5);
    var wallUrl = buildProjectorShareUrl();
    var stationCardsHtml = stations.map(function (st) {
      return '<div class="st-card"><strong>' + escHtml(st.label) + '</strong>' +
        '<div class="st-title">' + escHtml(st.title) + '</div>' +
        (st.qr ? ('<img src="' + escHtml(st.qr) + '" alt="QR code for ' + escHtml(st.title) + '">') : '') +
        '</div>';
    }).join('');
    return '<!doctype html><html lang="en"><head><meta charset="utf-8">' +
      '<meta name="viewport" content="width=device-width,initial-scale=1">' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; img-src data:; form-action \'none\'; base-uri \'none\'">' +
      '<title>Substitute Teacher 1-Page Launch Sheet — AlloFlow Packets</title>' +
      '<style>body{font-family:system-ui,-apple-system,sans-serif;max-width:820px;margin:12px auto;padding:18px;color:#0f172a;background:#fff;line-height:1.45;font-size:.92rem}' +
      '.banner{padding:12px 14px;border:2px solid #1d4ed8;border-radius:12px;background:#eff6ff;margin-bottom:14px}' +
      '.banner h1{margin:0 0 4px;font-size:1.35rem;color:#1e3a8a}.banner p{margin:0;font-weight:700;color:#1e293b}' +
      'h2{margin:14px 0 6px;font-size:1.02rem;border-bottom:1.5px solid #cbd5e1;padding-bottom:3px}' +
      '.st-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;margin:8px 0 12px}' +
      '.st-card{border:1.5px solid #0f172a;border-radius:10px;padding:8px;text-align:center;background:#fff;break-inside:avoid}' +
      '.st-card strong{display:block;font-size:.78rem;text-transform:uppercase;color:#1d4ed8}.st-title{font-size:.86rem;font-weight:700;margin:3px 0 6px}' +
      '.st-card img{width:128px;height:128px;display:block;margin:0 auto;image-rendering:pixelated}' +
      '.two-col{display:grid;grid-template-columns:1.35fr 1fr;gap:14px;align-items:start}' +
      'ol,ul{margin:4px 0 10px;padding-left:20px}li{margin:4px 0}' +
      '.scan-box{border:2px solid #0f172a;border-radius:12px;padding:10px;text-align:center;background:#f8fafc}' +
      '.scan-box img{width:132px;height:132px;display:block;margin:6px auto;background:#fff;padding:4px;image-rendering:pixelated}' +
      '.small{font-size:.78rem;color:#475569;word-break:break-all}' +
      '@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}' +
      '@media (forced-colors:active){body,.banner,.st-card,.scan-box{background:Canvas!important;color:CanvasText!important;border-color:CanvasText!important}}' +
      '@media print{body{margin:0;padding:10px}}</style></head><body><main>' +
      '<div class="banner"><h1>Guest / Substitute Teacher 1-Page Launch Sheet</h1>' +
      '<p>Zero logins, zero passwords, zero AI. Rotation duration: ' + escHtml(String(mins)) + ' minutes · Goal: ' + escHtml(goal) + '</p></div>' +
      '<h2>1. Student Launch QR Code' + (stations.length > 1 ? 's (Multi-Station Rotation)' : '') + '</h2>' +
      '<div class="st-grid">' + stationCardsHtml + '</div>' +
      '<div class="two-col"><div>' +
      '<h2>2. 3-Step Classroom Routine</h2>' +
      '<ol><li><strong>Launch:</strong> Project the Wall Link on the SmartBoard (or hold up this sheet). Students scan with Chromebook or iPad camera — no login needed.</li>' +
      '<li><strong>Timer:</strong> Tap <em>Start timer</em> on the SmartBoard wall. A calm 2-minute wrap-up banner appears automatically before time ends.</li>' +
      '<li><strong>Turn-In:</strong> Students click <em>Turn-in QR</em> at the top of their screen and hold it up to the teacher laptop/tablet running <em>Collect by QR</em>.</li></ol>' +
      '<h2>3. Quick Troubleshooting</h2>' +
      '<ul><li><strong>Camera glare on Chromebook?</strong> Tilt screen slightly or have student click <em>Turn in (.json)</em>.</li>' +
      '<li><strong>Early finishers?</strong> Students can run a second practice round or check <em>My Progress</em> — never an account screen.</li>' +
      '<li><strong>SmartBoard link:</strong> <span class="small">' + escHtml(wallUrl) + '</span></li></ul>' +
      '</div><div class="scan-box">' +
      '<strong>Teacher Turn-In Scanner</strong>' +
      '<p class="small">Scan on the teacher laptop/tablet to open <code>packets-qr.html#scan</code> (no password needed for Typing &amp; STEM Turn-In QRs).</p>' +
      (scanQr ? ('<img src="' + escHtml(scanQr) + '" alt="Teacher QR scanner link">') : '') +
      '<p class="small">' + escHtml(scanUrl) + '</p>' +
      '</div></div></main></body></html>';
  }

  function openHtmlBlobPopup(html, filename, okMsg) {
    if (typeof Blob !== 'undefined' && typeof URL !== 'undefined' && URL.createObjectURL) {
      var blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      var blobUrl = URL.createObjectURL(blob);
      var w = typeof window.open === 'function' ? window.open(blobUrl, '_blank', 'noopener') : null;
      if (!w) {
        var a = document.createElement('a');
        a.href = blobUrl;
        a.download = filename;
        a.rel = 'noopener';
        document.body.appendChild(a);
        a.click();
        a.remove();
      }
      if (typeof setTimeout === 'function' && typeof URL.revokeObjectURL === 'function') {
        setTimeout(function () { try { URL.revokeObjectURL(blobUrl); } catch (_) {} }, 60000);
      }
      if (statusEl && okMsg) statusEl.textContent = okMsg;
    }
  }

  if (printPosterBtn) {
    printPosterBtn.addEventListener('click', function () {
      openHtmlBlobPopup(buildPosterHtml(), 'classroom-station-poster.html', 'Opened 1-page printable Classroom Station Wall Poster.');
    });
  }

  if (subSheetBtn) {
    subSheetBtn.addEventListener('click', function () {
      openHtmlBlobPopup(buildSubLaunchSheetHtml(), 'substitute-teacher-launch-sheet.html', 'Opened 1-page printable Substitute Teacher Launch Sheet.');
    });
  }

  if (copyLinkBtn) {
    copyLinkBtn.addEventListener('click', function () {
      var shareUrl = buildProjectorShareUrl();
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard.writeText(shareUrl).then(function () {
          if (statusEl) statusEl.textContent = 'Copied preconfigured Projector Wall link to clipboard.';
        }).catch(function () {
          if (statusEl) statusEl.textContent = 'Projector Wall link: ' + shareUrl;
        });
      } else if (statusEl) {
        statusEl.textContent = 'Projector Wall link: ' + shareUrl;
      }
    });
  }

  applyHashPrefill();
  resetTimer();
  syncWall();
  if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
    window.addEventListener('pagehide', stopTimer);
  }

  window.AlloPacketsProjector = {
    buildStationUrl: buildStationUrl,
    buildProjectorShareUrl: buildProjectorShareUrl,
    buildPosterHtml: buildPosterHtml,
    buildSubLaunchSheetHtml: buildSubLaunchSheetHtml,
    getCuesForStation: getCuesForStation,
    syncWall: syncWall,
    resetTimer: resetTimer,
    setWallFullscreen: setWallFullscreen,
    setQrHidden: setQrHidden,
    setBilingual: setBilingual,
    setDeckMode: setDeckMode,
    nextDeckRound: nextDeckRound,
    applyQuickPick: applyQuickPick,
    playCalmChime: playCalmChime,
    applyHashPrefill: applyHashPrefill
  };
})();
