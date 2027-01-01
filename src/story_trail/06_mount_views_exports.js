    function renderHud() {
      topBar.textContent = '';
      var meta = htmlEl(doc, 'div', 'st-hud-meta');
      meta.setAttribute('data-st-bar-group', 'status');
      if (!focusTrail && view === 'cottage') {
        var player = htmlEl(doc, 'button', 'st-toggle-btn st-player-switch', profile === null ? 'Guest · unsaved' : (profile ? currentConfig.learner : 'Explorer') + ' · New learner');
        if (readerOnly) player.textContent = (profile === null ? 'Guest' : profile ? currentConfig.learner : 'Shared') + ' · Switch reader';
        player.type = 'button'; player.setAttribute('data-st-action', 'switch-player');
        player.addEventListener('click', function () { openPlayerPicker(player); });
        meta.appendChild(player);
      }
      if (!focusTrail && !readerOnly) meta.appendChild(htmlEl(doc, 'span', 'st-pill', 'Day ' + cottage.day));
      var weatherPill = htmlEl(doc, 'span', 'st-pill', activeWeather().label);
      weatherPill.setAttribute('data-st-weather-pill', '1');
      if (!focusTrail && !readerOnly && !run.adventure.world) meta.appendChild(weatherPill);
      if (!focusTrail && !readerOnly && (!run.adventure.world || satchel.length)) {
        var bagLabel = run.adventure.world ? 'To try again · ' : 'Satchel: ';
        meta.appendChild(htmlEl(doc, 'span', 'st-pill' + (satchel.length ? '' : ' st-empty-bag'), bagLabel + satchel.length));
      }
      if (meta.childNodes.length) {
        topBar.appendChild(meta);
        var barDiv = htmlEl(doc, 'span', 'st-bar-divider');
        barDiv.setAttribute('aria-hidden', 'true');
        topBar.appendChild(barDiv);
      }
      var toggles = htmlEl(doc, 'div', 'st-hud-toggles');
      toggles.setAttribute('data-st-bar-group', 'controls');
      wireRovingArrowKeys(toggles, '.st-toggle-btn');
      var primaryPairs = [['sound', 'Chimes'], ['readAloud', 'Read aloud']];
      var morePairs = [['calm', 'Calm paper'], ['reducedMotion', 'Reduced motion'], ['largePrint', 'Large print'], ['textSpacing', 'Wide spacing'], ['duskMode', 'Warm dusk'], ['boardView', 'Board view'], ['focusGuide', 'Focus guide'], ['vowelTint', 'Vowel & syllable tint'], ['cpaFade', 'CPA math fade'], ['switchScan', 'Switch auto-scan']];
      if (readerOnly) morePairs = morePairs.filter(function (pair) { return pair[0] !== 'cpaFade'; });
      var moreDetails = doc.createElement('details');
      moreDetails.className = 'st-hud-more';
      moreDetails.open = hudMoreOpen;
      moreDetails.addEventListener('toggle', function () { hudMoreOpen = !!moreDetails.open; });
      moreDetails.addEventListener('keydown', function (ev) {
        if (ev && ev.key === 'Escape' && moreDetails.open) {
          ev.preventDefault();
          ev.stopPropagation();
          moreDetails.open = false;
          hudMoreOpen = false;
          if (moreSummary && typeof moreSummary.focus === 'function') { try { moreSummary.focus(); } catch (_) {} }
        }
      });
      var moreSummary = doc.createElement('summary');
      moreSummary.className = 'st-toggle-btn st-hud-more-btn';
      moreSummary.setAttribute('data-st-hud-more', '1');
      moreSummary.title = 'Adjust voice speed, theme, text size, and reading comfort';
      moreSummary.setAttribute('aria-description', 'Adjust voice speed, theme, text size, and reading comfort');
      var morePanel = htmlEl(doc, 'div', 'st-hud-more-panel');
      function updateMoreLabel() {
        var activeCount = morePairs.filter(function (p) { return !!udl[p[0]]; }).length
          + (resolveAudioRate(udl) !== 1 ? 1 : 0)
          + (normalizeReadFont(udl.readFont) !== 'sans' ? 1 : 0);
        moreSummary.textContent = activeCount ? ('Display & pace (' + activeCount + ')') : 'Display & pace';
        moreSummary.setAttribute('data-st-active-count', String(activeCount));
      }
      function makeUdlBtn(pair) {
        var btn = htmlEl(doc, 'button', 'st-toggle-btn', pair[1]); btn.type = 'button';
        if (pair[0] === 'sound') btn.title = 'Play chimes when I make progress';
        if (pair[0] === 'readAloud') btn.title = 'Automatically play spoken directions and feedback';
        if (pair[0] === 'calm') btn.title = 'Use a quieter page with fewer illustrations';
        if (pair[0] === 'reducedMotion') btn.title = 'Turn off page animations and movement';
        if (pair[0] === 'largePrint') btn.title = readerOnly ? 'Use larger text on screen and on printable pages' : 'Use larger text across the cottage and trail';
        if (pair[0] === 'textSpacing') btn.title = 'Add extra space between letters, words, and lines for easier reading';
        if (pair[0] === 'duskMode') btn.title = 'Use a low-glare dark pine theme for sensitive eyes';
        if (pair[0] === 'boardView') btn.title = 'Widen and enlarge the trail for classroom smartboards and projectors (Shortcut: F)';
        if (pair[0] === 'focusGuide') btn.title = 'Spotlight the active prompt and dim surrounding clutter';
        if (pair[0] === 'vowelTint') btn.title = 'Tint vowels and alternating syllables for easier decoding';
        if (pair[0] === 'cpaFade') btn.title = 'Fade math visuals from visual model (Stop 1) to strategy clue (Stop 2) to mental check (Stop 3)';
        if (pair[0] === 'switchScan') btn.title = 'Step a high-contrast scan ring across choices; press Space or Enter to select';
        if (btn.title) btn.setAttribute('aria-label', pair[1] + '. ' + btn.title);
        btn.setAttribute('data-st-udl', pair[0]); btn.setAttribute('aria-pressed', udl[pair[0]] ? 'true' : 'false');
        btn.addEventListener('click', function () {
          udl[pair[0]] = !udl[pair[0]];
          if (pair[0] === 'readAloud') udl.autoWord=udl.readAloud;
          syncAutoWord();
          saveUdlPrefs(storage, udl);
          if (typeof options.onUdlChange === 'function') options.onUdlChange(normalizeUdlPrefs(udl, initMotion));
          btn.setAttribute('aria-pressed', udl[pair[0]] ? 'true' : 'false');
          updateMoreLabel();
          applyUdlAttrs();
          if (pair[0] === 'calm' || pair[0] === 'focusGuide') {
            var traySync = stage.querySelector('.st-cottage-tray[data-st-cottage-tray="1"]');
            if (traySync) traySync.open = !(cottage.homeFocused || udl.calm || udl.focusGuide);
          }
          announce(pair[1] + (udl[pair[0]] ? ' on' : ' off'));
          if (pair[0] === 'switchScan') syncSwitchScan();
          if ((pair[0] === 'vowelTint' || pair[0] === 'cpaFade') && view === 'trail' && !solved && !inInterlude) renderTrail();
          if (pair[0] === 'readAloud') {
            if (udl.readAloud) playCueKey('fb_keep_going', btn, 'Voice read aloud is on.');
            else stopKokoroVoice(win);
          }
        });
        return btn;
      }
      primaryPairs.forEach(function (pair) { toggles.appendChild(makeUdlBtn(pair)); });
      var profileBar = htmlEl(doc, 'div', 'st-udl-profile-bar');
      profileBar.setAttribute('data-st-udl-profile-bar', '1');
      profileBar.setAttribute('role', 'group');
      profileBar.setAttribute('aria-label', 'Quick display presets');
      profileBar.appendChild(htmlEl(doc, 'span', 'st-udl-seg-label', 'Presets:'));
      var profileChips = [];
      function syncProfileChips() {
        profileChips.forEach(function (entry) {
          entry.btn.setAttribute('aria-pressed', (entry.id !== 'default' && activeQuickProfile === entry.id) ? 'true' : 'false');
        });
      }
      applyQuickProfileNow = function (profileId) {
        var profObj = UDL_QUICK_PROFILE_BY_ID[cleanStr(profileId, 32).toLowerCase()];
        if (!profObj) return false;
        var nextUdl = applyUdlQuickProfile(udl, profObj.id);
        Object.keys(nextUdl).forEach(function (k) { udl[k] = nextUdl[k]; });
        activeQuickProfile = profObj.id === 'default' ? '' : profObj.id;
        saveUdlPrefs(storage, udl);
        if (typeof options.onUdlChange === 'function') options.onUdlChange(normalizeUdlPrefs(udl, initMotion));
        Array.prototype.forEach.call(topBar.querySelectorAll('[data-st-udl]'), function (tb) {
          var uk = tb.getAttribute('data-st-udl');
          if (uk && uk !== 'slowAudio' && Object.prototype.hasOwnProperty.call(udl, uk)) {
            tb.setAttribute('aria-pressed', udl[uk] ? 'true' : 'false');
          }
        });
        syncRateBtns();
        syncFontBtns();
        syncProfileChips();
        if (scanSpeedBtn) {
          var curMsNow = normalizeScanSpeed(udl.scanSpeedMs);
          scanSpeedBtn.setAttribute('data-st-scan-speed', String(curMsNow));
          scanSpeedBtn.textContent = 'Scan speed: ' + (curMsNow / 1000).toFixed(1) + 's';
        }
        updateMoreLabel();
        applyUdlAttrs();
        syncSwitchScan();
        if (view === 'trail' && !solved && !inInterlude) renderTrail();
        announce(profObj.id === 'default' ? 'Reset display settings to defaults.' : ('Applied ' + profObj.label + ' preset.'));
        return true;
      };
      UDL_QUICK_PROFILES.forEach(function (prof) {
        var pb = htmlEl(doc, 'button', 'st-udl-profile-chip', prof.label);
        pb.type = 'button';
        pb.title = prof.desc;
        pb.setAttribute('aria-label', prof.label + '. ' + prof.desc);
        pb.setAttribute('data-st-udl-profile', prof.id);
        pb.setAttribute('aria-pressed', (prof.id !== 'default' && activeQuickProfile === prof.id) ? 'true' : 'false');
        pb.addEventListener('click', function () {
          applyQuickProfileNow(prof.id);
        });
        profileChips.push({ id: prof.id, btn: pb });
        profileBar.appendChild(pb);
      });
      wireRovingArrowKeys(profileBar, '.st-udl-profile-chip');
      morePanel.appendChild(profileBar);
      if (!(win && win.AlloPacketUdl && win.AlloPacketUdl.isScreenReaderQuiet)) {
        var quietButton = htmlEl(doc, 'button', 'st-toggle-btn', 'Screen reader mode');
        quietButton.type = 'button';
        quietButton.setAttribute('data-st-quiet-toggle','1');
        quietButton.setAttribute('aria-pressed',String(fileQuiet));
        quietButton.title = 'Pause automatic speech, chimes and letter shortcuts. Listen buttons still work.';
        quietButton.addEventListener('click',function () {
          fileQuiet = !fileQuiet;
          quietButton.setAttribute('aria-pressed',String(fileQuiet));
          syncQuietAudio();
          announce(fileQuiet ? quietButton.title : 'Screen reader mode off.');
        });
        toggles.appendChild(quietButton);
      }
      var rateRow = htmlEl(doc, 'div', 'st-udl-seg-row');
      rateRow.setAttribute('role', 'group');
      rateRow.setAttribute('aria-label', 'Voice speed');
      rateRow.setAttribute('data-st-rate-group', '1');
      rateRow.appendChild(htmlEl(doc, 'span', 'st-udl-seg-label', 'Pace:'));
      var rateSpecs = [
        { val: 0.75, label: '0.75\u00d7', title: 'Very slow voice speed (0.75x)' },
        { val: 0.8, label: '0.8\u00d7', title: 'Slower voice speed (0.8x)', legacySlow: true },
        { val: 1, label: '1.0\u00d7', title: 'Normal voice speed (1.0x)' },
        { val: 1.15, label: '1.15\u00d7', title: 'Brisk voice speed (1.15x)' }
      ];
      var rateBtns = [];
      function syncRateBtns() {
        var curR = resolveAudioRate(udl);
        rateBtns.forEach(function (entry) {
          var isCur = curR === entry.val || (entry.legacySlow && curR === 0.85);
          entry.btn.setAttribute('aria-pressed', isCur ? 'true' : 'false');
        });
      }
      rateSpecs.forEach(function (sp) {
        var rb = htmlEl(doc, 'button', 'st-toggle-btn st-udl-seg-btn', sp.label);
        rb.type = 'button';
        rb.setAttribute('dir', 'ltr');
        rb.title = sp.title;
        rb.setAttribute('aria-label', sp.title);
        rb.setAttribute('data-st-rate', String(sp.val));
        if (sp.legacySlow) rb.setAttribute('data-st-udl', 'slowAudio');
        rb.addEventListener('click', function () {
          var curR = resolveAudioRate(udl);
          var nextR = (sp.legacySlow && (curR === 0.8 || curR === 0.85)) ? 1 : sp.val;
          udl.audioRate = nextR;
          udl.slowAudio = nextR < 1;
          saveUdlPrefs(storage, udl);
          if (typeof options.onUdlChange === 'function') options.onUdlChange(normalizeUdlPrefs(udl, initMotion));
          syncRateBtns();
          updateMoreLabel();
          applyUdlAttrs();
          announce('Voice speed ' + nextR + 'x');
        });
        rateBtns.push({ val: sp.val, legacySlow: !!sp.legacySlow, btn: rb });
        rateRow.appendChild(rb);
      });
      syncRateBtns();
      morePanel.appendChild(rateRow);

      var voiceTestRow = htmlEl(doc, 'div', 'st-udl-seg-row');
      var voiceTestBtn = htmlEl(doc, 'button', 'st-voice-test-btn', 'Test voice & pace');
      voiceTestBtn.type = 'button';
      voiceTestBtn.setAttribute('data-st-voice-test', '1');
      var voiceTestStatus = htmlEl(doc, 'p', 'st-voice-test-status', '');
      voiceTestStatus.setAttribute('data-st-voice-test-status', '1');
      voiceTestStatus.setAttribute('role', 'status');
      voiceTestStatus.setAttribute('aria-live', 'polite');
      voiceTestBtn.addEventListener('click', function () {
        if (voiceTestBtn.classList.contains('st-audio-playing')) {
          stopKokoroVoice(win);
          voiceTestStatus.textContent = 'Stopped sample.';
          return;
        }
        var curRate = resolveAudioRate(udl);
        var rateLbl = curRate === 1 ? '1.0' : String(curRate);
        var msg = 'Playing sample at ' + rateLbl + '\u00d7 pace';
        voiceTestStatus.textContent = msg;
        announce(msg);
        stopKokoroVoice(win);
        var doneTest = markPlaying(voiceTestBtn);
        withVoiceBank(function (bank) {
          var sampleUri = safeAudioUri(bank && bank.companion && bank.companion['greet:pip:0'])
            || safeAudioUri(bank && bank.cues && bank.cues.fb_nice);
          if (sampleUri && playRecordedAudioUri(win, sampleUri, function () { doneTest(); }, { rate: curRate })) {
            return;
          }
          doneTest();
        }, [], function () { doneTest(); }, ['companion']);
      });
      voiceTestRow.appendChild(voiceTestBtn);
      var stretchIdx = 0;
      var stretchOpen = false;
      var stretchBtn = htmlEl(doc, 'button', 'st-stretch-btn', 'Eye-rest & stretch break');
      stretchBtn.type = 'button';
      stretchBtn.setAttribute('data-st-stretch-break', '1');
      stretchBtn.setAttribute('aria-expanded', 'false');
      voiceTestRow.appendChild(stretchBtn);
      voiceTestRow.appendChild(voiceTestStatus);
      if (!focusTrail && !readerOnly) morePanel.appendChild(voiceTestRow);

      var stretchCard = htmlEl(doc, 'div', 'st-stretch-card');
      stretchCard.setAttribute('data-st-stretch-card', '1');
      stretchCard.setAttribute('role', 'region');
      stretchCard.setAttribute('aria-label', 'Cozy eye-rest and stretch break');
      stretchCard.hidden = true;
      var stretchStepLabel = htmlEl(doc, 'strong', 'st-stretch-step-label', '');
      stretchStepLabel.setAttribute('data-st-stretch-step-label', '1');
      var stretchStepEl = htmlEl(doc, 'p', 'st-stretch-step', '');
      stretchStepEl.setAttribute('data-st-stretch-step', '1');
      stretchStepEl.setAttribute('role', 'status');
      stretchStepEl.setAttribute('aria-live', 'polite');
      var stretchActions = htmlEl(doc, 'div', 'st-btn-row');
      var stretchGuideSlot = htmlEl(doc, 'span', 'st-stretch-guide-slot');
      stretchGuideSlot.setAttribute('data-st-stretch-guide-slot', '1');
      var stretchNextBtn = htmlEl(doc, 'button', 'st-btn st-btn-primary', 'Next step');
      stretchNextBtn.type = 'button';
      stretchNextBtn.setAttribute('data-st-stretch-next', '1');
      var stretchCloseBtn = htmlEl(doc, 'button', 'st-btn', 'Close');
      stretchCloseBtn.type = 'button';
      stretchCloseBtn.setAttribute('data-st-stretch-close', '1');
      stretchActions.appendChild(stretchGuideSlot);
      stretchActions.appendChild(stretchNextBtn);
      stretchActions.appendChild(stretchCloseBtn);
      stretchCard.appendChild(stretchStepLabel);
      stretchCard.appendChild(stretchStepEl);
      stretchCard.appendChild(stretchActions);

      function renderStretchStep() {
        var totalSteps = STRETCH_BREAK_STEPS.length;
        stretchGuideSlot.textContent = '';
        stretchGuideSlot.removeAttribute('data-st-guide-hook');
        if (stretchIdx < totalSteps) {
          var stepTag = 'Step ' + (stretchIdx + 1) + ' of ' + totalSteps;
          stretchStepLabel.textContent = stepTag;
          stretchStepEl.textContent = STRETCH_BREAK_STEPS[stretchIdx];
          stretchCard.setAttribute('data-st-stretch-stage', String(stretchIdx + 1));
          appendGuideHearHook(stretchGuideSlot, 'guide:stretch:' + stretchIdx, 'Hear step');
          stretchNextBtn.hidden = false;
          stretchNextBtn.textContent = (stretchIdx === totalSteps - 1) ? 'Finish break' : 'Next step';
          announce(stepTag + '. ' + STRETCH_BREAK_STEPS[stretchIdx]);
        } else {
          stretchStepLabel.textContent = 'Ready to continue!';
          stretchStepEl.textContent = 'Ready to continue! Your eyes and hands had a calm reset.';
          stretchCard.setAttribute('data-st-stretch-stage', 'done');
          stretchNextBtn.hidden = true;
          announce('Ready to continue!');
        }
      }
      function closeStretchCard() {
        stretchOpen = false;
        stretchIdx = 0;
        stretchCard.hidden = true;
        stretchBtn.setAttribute('aria-expanded', 'false');
        stretchBtn.focus({ preventScroll: true });
      }
      stretchBtn.addEventListener('click', function () {
        if (stretchOpen) {
          closeStretchCard();
          return;
        }
        stretchOpen = true;
        stretchIdx = 0;
        stretchCard.hidden = false;
        stretchBtn.setAttribute('aria-expanded', 'true');
        renderStretchStep();
      });
      stretchNextBtn.addEventListener('click', function () {
        if (stretchIdx < STRETCH_BREAK_STEPS.length) {
          stretchIdx += 1;
          renderStretchStep();
        }
      });
      stretchCloseBtn.addEventListener('click', closeStretchCard);
      if (!focusTrail && !readerOnly) morePanel.appendChild(stretchCard);

      var weatherStrip = htmlEl(doc, 'div', 'st-weather-strip');
      weatherStrip.setAttribute('data-st-weather-strip', '1');
      weatherStrip.setAttribute('role', 'group');
      weatherStrip.setAttribute('aria-label', 'Valley weather');
      weatherStrip.appendChild(htmlEl(doc, 'span', 'st-udl-seg-label', 'Weather:'));
      var weatherChips = [];
      function syncWeatherChips() {
        var curW = cottage.weatherPref || 'auto';
        weatherChips.forEach(function (entry) {
          var isSel = curW === entry.id || (entry.moodId && curW === entry.moodId);
          entry.btn.setAttribute('aria-pressed', isSel ? 'true' : 'false');
        });
      }
      VALLEY_WEATHER_CHOICES.forEach(function (wc) {
        var wb = htmlEl(doc, 'button', 'st-weather-chip', wc.label);
        wb.type = 'button';
        wb.setAttribute('data-st-weather-pref', wc.id);
        wb.addEventListener('click', function () {
          cottage.weatherPref = wc.id;
          saveProfile();
          syncWeatherChips();
          var effW = activeWeather();
          var livePill = topBar.querySelector('[data-st-weather-pill="1"]');
          if (livePill) livePill.textContent = effW.label;
          companionQuipText = getCompanionWeatherQuip(cottage.companion, effW.moodId || effW.id);
          companionQuipIdx = 0;
          companionHopPending = true;
          announce('Valley weather: ' + effW.label + '.');
          render();
          var refocusedW = topBar.querySelector('[data-st-weather-pref="' + wc.id + '"]');
          if (refocusedW && typeof refocusedW.focus === 'function') refocusedW.focus({ preventScroll: true });
        });
        weatherChips.push({ id: wc.id, moodId: wc.moodId, btn: wb });
        weatherStrip.appendChild(wb);
      });
      syncWeatherChips();
      wireRovingArrowKeys(weatherStrip, '.st-weather-chip');
      if (!focusTrail && !readerOnly) morePanel.appendChild(weatherStrip);

      var fontRow = htmlEl(doc, 'div', 'st-udl-seg-row');
      fontRow.setAttribute('role', 'group');
      fontRow.setAttribute('aria-label', 'Reading font');
      fontRow.setAttribute('data-st-font-group', '1');
      fontRow.appendChild(htmlEl(doc, 'span', 'st-udl-seg-label', 'Font:'));
      var fontSpecs = [
        { val: 'sans', label: 'Clean Sans', title: 'Clean sans-serif reading font' },
        { val: 'serif', label: 'Story Serif', title: 'Classic storybook serif font' },
        { val: 'friendly', label: 'Open Friendly', title: 'Wide-letter friendly reading font for clear letter shapes' }
      ];
      var fontBtns = [];
      function syncFontBtns() {
        var curF = normalizeReadFont(udl.readFont);
        fontBtns.forEach(function (entry) {
          entry.btn.setAttribute('aria-pressed', curF === entry.val ? 'true' : 'false');
        });
      }
      fontSpecs.forEach(function (sp) {
        var fb = htmlEl(doc, 'button', 'st-toggle-btn st-udl-seg-btn', sp.label);
        fb.type = 'button';
        fb.title = sp.title;
        fb.setAttribute('aria-label', sp.title);
        fb.setAttribute('data-st-font-choice', sp.val);
        fb.addEventListener('click', function () {
          udl.readFont = sp.val;
          saveUdlPrefs(storage, udl);
          if (typeof options.onUdlChange === 'function') options.onUdlChange(normalizeUdlPrefs(udl, initMotion));
          syncFontBtns();
          updateMoreLabel();
          applyUdlAttrs();
          announce('Reading font: ' + sp.label);
        });
        fontBtns.push({ val: sp.val, btn: fb });
        fontRow.appendChild(fb);
      });
      syncFontBtns();
      morePanel.appendChild(fontRow);

      morePairs.forEach(function (pair) { morePanel.appendChild(makeUdlBtn(pair)); });
      var scanSpeedBtn = htmlEl(doc, 'button', 'st-toggle-btn', 'Scan speed: ' + (normalizeScanSpeed(udl.scanSpeedMs) / 1000).toFixed(1) + 's');
      scanSpeedBtn.type = 'button';
      scanSpeedBtn.setAttribute('data-st-scan-speed', String(normalizeScanSpeed(udl.scanSpeedMs)));
      scanSpeedBtn.title = 'Cycle switch auto-scan speed between 1.5s, 2.5s, and 3.5s';
      scanSpeedBtn.setAttribute('aria-label', 'Switch scan speed ' + (normalizeScanSpeed(udl.scanSpeedMs) / 1000).toFixed(1) + ' seconds. Cycle between 1.5s, 2.5s, and 3.5s');
      scanSpeedBtn.addEventListener('click', function () {
        var curMs = normalizeScanSpeed(udl.scanSpeedMs);
        var nextMs = VALID_SCAN_SPEEDS[(VALID_SCAN_SPEEDS.indexOf(curMs) + 1) % VALID_SCAN_SPEEDS.length];
        udl.scanSpeedMs = nextMs;
        saveUdlPrefs(storage, udl);
        if (typeof options.onUdlChange === 'function') options.onUdlChange(normalizeUdlPrefs(udl, initMotion));
        scanSpeedBtn.setAttribute('data-st-scan-speed', String(nextMs));
        scanSpeedBtn.textContent = 'Scan speed: ' + (nextMs / 1000).toFixed(1) + 's';
        scanSpeedBtn.setAttribute('aria-label', 'Switch scan speed ' + (nextMs / 1000).toFixed(1) + ' seconds. Cycle between 1.5s, 2.5s, and 3.5s');
        if (udl.switchScan) syncSwitchScan();
        announce('Switch scan speed ' + (nextMs / 1000).toFixed(1) + ' seconds');
      });
      morePanel.appendChild(scanSpeedBtn);
      updateMoreLabel();
      moreDetails.appendChild(moreSummary);
      moreDetails.appendChild(morePanel);
      toggles.appendChild(moreDetails);
      var keysBtn = htmlEl(doc, 'button', 'st-toggle-btn st-keys-btn');
      keysBtn.type = 'button';
      keysBtn.setAttribute('data-st-action', 'shortcuts-help');
      keysBtn.setAttribute('aria-haspopup', 'dialog');
      keysBtn.setAttribute('aria-keyshortcuts', '?');
      keysBtn.setAttribute('aria-label', P12_STUDIO_COPY.shortcutsGuide.hudBtnAria);
      keysBtn.title = P12_STUDIO_COPY.shortcutsGuide.hudBtnAria;
      var keysSvg = buildShortcutsKeyIconSvg(doc);
      if (keysSvg) keysBtn.appendChild(keysSvg);
      keysBtn.appendChild(doc.createTextNode(' ' + P12_STUDIO_COPY.shortcutsGuide.hudBtnLabel));
      keysBtn.addEventListener('click', function () { openShortcutsDialog(keysBtn); });
      if (!readerOnly) toggles.appendChild(keysBtn);
      topBar.appendChild(toggles);
      syncQuietAudio();
    }

    // Placing a keepsake prepares another route. Keep the completed errand for
    // the recap, export callback and postcard until a new result replaces it.
    var completedRun = null;
    var routeRecordedForRun = false;
    var forkSceneCache = Object.create(null);
    var chosenBranchId = '';

    function applyEpisode(target, episode, plan) {
      target.episodeInfo = episode;
      target.plan = plan || resolveStoryPlan(target.visitor.id, episode.episode, target.adventure);
      if (target.plan.world) target.episodeInfo = Object.assign({}, episode, { title:target.plan.title, invite:target.plan.setup, ending:target.plan.finale });
      target.scenes.forEach(function (scene, idx) { setSceneJob(scene, idx, target); });
    }
    function getChosenBranch(runObj, branchId) {
      var vid = runObj && runObj.visitor && runObj.visitor.id;
      var spec = vid && (runObj.plan || resolveStoryPlan(vid, runObj.episodeInfo && runObj.episodeInfo.episode, runObj.adventure));
      if (!spec || !Array.isArray(spec.options) || !spec.options.length) return null;
      if (branchId) {
        for (var i = 0; i < spec.options.length; i++) if (spec.options[i].id === branchId) return spec.options[i];
      }
      return null;
    }

    function getIslandTotals() {
      var soundCount = soundStorySelection().length;
      if (!options.offlineStudent) soundCount = Object.keys(SOUND_STORIES).length;
      var listenTotal = (options.offlineStudent && isMultiPassageBundle(currentConfig.listening))
        ? listeningIds(currentConfig.listening, currentConfig.customPassage, currentConfig.customPassages).length
        : (LISTENING_TASKS.length + sanitizeCustomPassagesList(currentConfig.customPassages, currentConfig.customPassage).length);
      return { books: Object.keys(TRAIL_BOOKS).length, sound: soundCount, listen: listenTotal };
    }

    function recordCompletedRoute(runObj, firstTryPct) {
      if (routeRecordedForRun || !runObj || !Array.isArray(runObj.route) || !runObj.route.length) return;
      routeRecordedForRun = true;
      if (!cottage.visitedStops || typeof cottage.visitedStops !== 'object') cottage.visitedStops = Object.create(null);
      if (!Array.isArray(cottage.completedRoutes)) cottage.completedRoutes = [];
      runObj.route.forEach(function (sid) {
        if (SCENE_ARCHETYPES.indexOf(sid) >= 0) {
          cottage.visitedStops[sid] = Math.min(9999, (Number(cottage.visitedStops[sid]) || 0) + 1);
        }
      });
      var rk = normalizeRouteKey(runObj.route);
      if (rk && cottage.completedRoutes.indexOf(rk) < 0 && cottage.completedRoutes.length < PATHWAY_CYCLE.length) {
        cottage.completedRoutes.push(rk);
      }
      recordLandmarkStats(cottage, runObj, firstTryPct, records);
    }

    // A landmark in the Village is a practice set in another setting.
    // Name the actual tasks, including fallbacks for short or custom lists.
    function practiceSetName(set) {
      var tasks=[];
      var names={decoding:'Find the word',sound_sort:'Sort by sound',orthography:'Build a new word',
        missing_letter:'Complete words',pattern_match:'Match patterns',star_spell:'Check spelling',
        vocab_meaning:'Match meanings',vocab_word:'Choose words',vocab_blank:'Fill in blanks',
        vocab_apply:'Check word use',vocab_context:'Words in sentences',math_rehearsal:'Solve equations',
        math_family:'Related facts',math_missing:'Missing numbers'};
      (set.trials||[]).forEach(function (t) {
        if (t.firmUp) return;
        var label=t.fraction?'Fractions':t.meaningPair?'Word meanings':t.spellingOnly?'Spelling clues':
          t.village||t.harborLabel||t.harborMeaning?t.taskTitle:
          set.bins&&set.bins.length&&t.activity==='math_rehearsal'?'Sort numbers':
          set.bins&&set.bins.length&&t.activity==='vocab_word'?'Sort words':names[t.activity];
        if (label && tasks.indexOf(label)<0) tasks.push(label);
      });
      return tasks.join(' + ') || (run.subject==='math'?'Math':run.subject==='vocab'?'Vocabulary':'Word practice');
    }

    function isStopLocked(slotIdx) {
      var policy = normalizeAdventure(currentConfig.adventure).routePolicy;
      if (policy) return policy === 'fixed';
      if (currentConfig.route === 'classic') return true;
      if (currentConfig.route && normalizeRouteKey(currentConfig.route)) return true;
      if (slotIdx === 1 && STOP2_IDS.indexOf(currentConfig.stop2) >= 0) return true;
      if (slotIdx === 2 && STOP3_IDS.indexOf(currentConfig.stop3) >= 0) return true;
      return false;
    }

    function fixedPath() {
      return !!(currentConfig.adventure && currentConfig.adventure.routePolicy === 'fixed');
    }

    function launchStopsFromMap(stops) {
      if (fixedPath() || options.offlineStudent) return;
      if (view === 'trail') savePause();
      var nextCfg = Object.assign({}, currentConfig, { stop1: stops[0], stop2: stops[1], stop3: stops[2] });
      delete nextCfg.route;
      currentConfig = nextCfg;
      run = createStoryRun(Object.assign({}, currentConfig, { unlockedIds: cottage.unlockedIds, unlockedRooms: cottage.unlockedRooms, previousRoute: cottage.lastRoute }));
      notifyRunChange();
      startTrail();
    }

    function openTrailMap(opener) {
      var plan = run.plan, world = plan && trailWorld(plan.world);
      if (!world && !focusTrail) { openWorldMapDialog(opener); return; }
      var room = practiceRoom(opener, 'My story so far');
      var choice = getChosenBranch(run, chosenBranchId);
      var at = sceneIdx;
      room.screen('story-map','Stop ' + (at + 1) + ' of 3',plan.title,plan.setup);
      var phase = ['opening','choice','reply'][at];
      var art = world ? buildWorldScene(doc,plan.world,phase,choice && !choice.custom && choice.id,at / 3) :
        villagePicture(plan, phase, choice && choice.id, at / 3);
      room.body.appendChild(art);
      var route = htmlEl(doc,'ol','st-story-route');
      var spoken = [plan.setup];
      var jobs = world ? world.jobs : run.scenes.map(function (scene) { return scene.title; });
      jobs.forEach(function (place, index) {
        var item = htmlEl(doc,'li','');
        if (index === at) item.setAttribute('aria-current','step');
        item.appendChild(htmlEl(doc,'strong','',place));
        item.appendChild(htmlEl(doc,'span','st-copy',index < at ? 'Done' : index === at ? 'You are here' : 'Up next'));
        // Only recap events already revealed. Opening this map should never
        // supply the answer to a prediction or reveal the ending.
        var line = '';
        if (index === 0 && world && !plan.custom) line = at ? world.search : world.notice;
        if (index === 1 && at >= 1 && choice) line = at === 1 ? choice.label + '.' : choice.effect;
        if (index === 2 && world && at === 2 && !plan.custom) line = world.carry;
        if (line) { item.appendChild(htmlEl(doc,'p','st-copy',line)); spoken.push(line); }
        route.appendChild(item);
      });
      room.body.appendChild(route);
      var actions = htmlEl(doc,'div','st-btn-row');
      speakStoryButton(actions,'Hear the story so far',spoken.join(' '),room.body);
      practiceButton(actions,'map-return','Back to my question',room.close,'st-btn st-btn-primary');
      if (!focusTrail) practiceButton(actions,'map-valley','Valley Map',function () {
        room.close(); openWorldMapDialog(opener);
      });
      room.body.appendChild(actions);
    }
    function openWorldMapDialog(opener) {
      markDailyCozyGoal(cottage, 'explore');
      saveProfile();
      syncDailyGoalsBar();
      openWorldProgressMap({
        doc: doc,
        win: win,
        cottage: cottage,
        run: run,
        currentConfig: currentConfig,
        weather: activeWeather(),
        chapter: getCottageChapter(cottage),
        badges: getEarnedStoryBadges(cottage),
        offlineStudent: !!options.offlineStudent, fixedPath: fixedPath() || view === 'trail',
        hasAssignedListening: listeningIds(currentConfig.listening, currentConfig.customPassage, currentConfig.customPassages).length > 0,
        activeSceneIdx: view === 'trail' ? sceneIdx : 0,
        practiceRoom: practiceRoom,
        wireRovingArrowKeys: wireRovingArrowKeys,
        announce: announce,
        maybeChime: maybeChime,
        islandTotals: getIslandTotals(),
        summary: summarizeLongitudinalProgress(cottage),
        allowedListeningIds: options.offlineStudent ? listeningIds(currentConfig.listening, currentConfig.customPassage, currentConfig.customPassages) : null,
        onOpenProgress: function () { openProgressPortfolioDialog(opener); },
        onOpenStargazer: function () { openStargazerDialog(opener); },
        onOpenPassage: function (pid) { openListeningRoom(opener, pid); },
        onLaunchStop: function (stopId, routeKey, stops) { launchStopsFromMap(stops); },
        onLaunchCustomRoute: function (routeKey, stops) { launchStopsFromMap(stops); },
        onOpenIsland: function (islandId, origOpener) {
          if (islandId === 'books') {
            openBooks(origOpener);
          } else if (islandId === 'sound') {
            var assigned = soundBookChoice(currentConfig.soundBook);
            if (assigned && assigned !== 'all') openSoundStory(origOpener, assigned);
            else openSoundBooks(origOpener);
          } else if (islandId === 'listen') {
            openListeningRoom(origOpener);
          }
        }
      }, opener);
    }

    function clearRunHistory() {
      visitingEarlierEnding = false;
      stopKokoroVoice(win);
      completedRun = null;
      routeRecordedForRun = false;
      forkSceneCache = Object.create(null);
      chosenBranchId = '';
      lastSummary = null; lastResult = null; satchel = []; satchelSet = Object.create(null);
      feedbackText = ''; audioNote.textContent = '';
    }

    // Pauses are small and per cottage. Rebuild the deterministic lesson and
    // any chosen forks, never store a live DOM, media, mailbox or player name.
    var pauseKey = STORE_KEY + '/pauses', pauses = readPauses(), baseRoute = [], elapsed = 0, solved = false;
    var partialTiles = [], fractionTiles = [], boardValue = null, trialAttempts = 0, prediction = '', trailEvidenceChoice = '';
    var pauseId = '';
    var visitingEarlierEnding = false;
    function sameAssignment(saved, target) {
      return !!(target.assignmentKey && (saved.assignmentKey === target.assignmentKey || saved.entryKey === target.assignmentKey ||
        (target.entryKey && (saved.entryKey === target.entryKey || saved.assignmentKey === target.entryKey))));
    }
    function matchingPause(p) {
      return p.assignmentKey ? sameAssignment(p, run) : p.key === lessonIdentity(run);
    }
    function readPauses() {
      try {
        var list = safeJsonParse(storage.localStorage.getItem(pauseKey));
        return Array.isArray(list) ? list.slice(0, 5).filter(function (p) {
          return p && p.version === 1 && /^st-[a-z0-9-]{3,60}$/.test(p.id) && p.lesson &&
            typeof p.lesson.title === 'string' && Array.isArray(p.lesson.words) && p.lesson.words.length <= 24 &&
            cleanRoute(p.route).length && cleanRoute(p.base).length && Array.isArray(p.records) && p.records.length < 96;
        }) : [];
      } catch (_) { return []; }
    }
    function writePauses() {
      if (profile === null) return;
      try { storage.localStorage.setItem(pauseKey, JSON.stringify(pauses)); }
      catch (_) {
        saveNotice.hidden = false;
        saveNotice.textContent = 'This browser could not save your place. Keep this tab open to resume.';
      }
    }
    function lessonIdentity(obj, locks) {
      // The route as assigned stays stable even after a learner takes a fork.
      var fields = [obj.subject, obj.seedRaw, obj.title, obj.visitor.id, obj.contentKey, obj.skill,
        obj.phrases, obj.step, obj.pathway, obj.classicMechanics, obj.homeLang, obj.adventure,
        obj.originalRoute, locks || [isStopLocked(1), isStopLocked(2)]];
      return String(hashSeed(JSON.stringify(fields)));
    }
    function currentTimeOnItem() {
      return trailCount(elapsed + (trialStartMs && !inInterlude && !solved ? Date.now() - trialStartMs : 0), 86400000);
    }
    function forgetPause(id) {
      if (profile !== null) pauses = readPauses();
      pauses = pauses.filter(function (p) { return p.id !== id; });
      writePauses();
    }
    function savePause() {
      if (view !== 'trail' || !sessionId || !activeQueue[trialIdx] || !baseRoute.length) return;
      var lesson = { subject: run.subject, seed: run.seedRaw, title: run.title, story: run.visitor.id,
        words: lessonContent(run.subject, currentConfig.words || currentConfig.items, run.words),
        skill: run.skill, step: run.step, pathway: run.pathway, phrases: run.phrases, classicMechanics: run.classicMechanics,
        homeLang: run.homeLang, adventure: run.adventure, stop1: baseRoute[0], stop2: baseRoute[1], stop3: baseRoute[2] };
      var review = sceneIdx === 2 ? activeQueue.filter(function (t) { return t.firmUp; }) : satchel;
      var data = {
        version: 1, key: pauseId, id: sessionId, lesson: lesson, start: runStartMs, time: currentTimeOnItem(),
        assignmentKey: run.assignmentKey, entryKey: run.entryKey || run.assignmentKey,
        base: baseRoute, route: run.route, episode: run.episodeInfo.episode, locks: [isStopLocked(1), isStopLocked(2)],
        stop: sceneIdx, index: trialIdx, interlude: inInterlude, branch: chosenBranchId, solved: solved,
        prediction: prediction, evidence: trailEvidenceChoice,
        reviews: review.map(function (q) { return [q.fromStop, q.fromIndex]; }),
        records: records.map(function (r) { return Object.assign({}, r, { responses: trailResponsesList(r.responses) }); }),
        responses: trailResponsesList(trialResponses), attempts: trialAttempts, hint: trialHintUsed, model: trialModelUsed,
        tiles: partialTiles.slice(0, 12), fractions: fractionTiles.slice(0, 16), boardValue: boardValue, audio: trialAudioUsed,
        contrast: trialContrastUsed, usedTiles: trialTilesUsed, feedback: cleanStr(feedbackText, 380)
      };
      if (profile !== null) {
        var saved = readPauses();
        if (saved.length) pauses = saved;
      }
      pauses = [data].concat(pauses.filter(function (p) { return p.id !== sessionId && !matchingPause(p); })).slice(0, 5);
      writePauses();
    }
    function watchVisibility() {
      if (view !== 'trail') return;
      if (doc.hidden) {
        elapsed = currentTimeOnItem(); trialStartMs = 0; savePause();
      } else if (!trialStartMs) trialStartMs = Date.now();
    }
    function pauseTrail() {
      stopKokoroVoice(win); savePause();
      view = 'cottage'; inInterlude = false; satchel = []; satchelSet = Object.create(null);
      if (pendingCottageSync && !pendingItemId) applyCottageSync();
      render();
      var first = stage.querySelector('[data-st-action="resume-trail"], [data-st-action="start-trail"], [data-st-action="place-pending"]');
      if (first) first.focus();
    }
    function pauseButton(parent) {
      var btn = htmlEl(doc, 'button', 'st-btn st-pause', focusTrail ? 'Pause' : 'Pause · Back to Cottage');
      btn.type = 'button'; btn.setAttribute('data-st-action', 'back-home');
      if (!focusTrail) appendBilingualAction(btn, 'home');
      btn.addEventListener('click', pauseTrail); parent.appendChild(btn);
    }

    function resumeTrail(p) {
      var lesson = p.lesson;
      var same = matchingPause(p);
      var safe = {
        subject: lesson.subject, title: cleanStr(lesson.title, 64), story: storyChoice(lesson.story), seed: cleanStr(lesson.seed, 64),
        words: lesson.words, homeLang: lesson.homeLang, phrases: lesson.phrases, classicMechanics: !!lesson.classicMechanics, skill: cleanStr(lesson.skill, 64),
        adventure: normalizeAdventure(lesson.adventure), step: cleanStr(lesson.step, 8), pathway: cleanStr(lesson.pathway, 32),
        route: '', stop1: p.base[0], stop2: p.base[1], stop3: p.base[2], learner: currentConfig.learner, unlockedIds: cottage.unlockedIds
      };
      if (same) safe = Object.assign({}, currentConfig, safe);
      var restored = createStoryRun(safe);
      if (p.assignmentKey) restored.assignmentKey = cleanStr(p.assignmentKey, 20);
      restored.entryKey = cleanStr(p.entryKey, 20) || restored.assignmentKey;
      if (!Array.isArray(p.locks) || p.locks.length !== 2 || lessonIdentity(restored, p.locks) !== p.key || !Array.isArray(p.reviews)) return false;
      var stop = trailCount(p.stop, 2), n = trailCount(p.index, 96), cache = Object.create(null);
      for (var i = 1; i <= 2; i++) {
        if (p.route[i] === p.base[i]) continue;
        var changed = rebuildTrailStopScene(restored, i, p.route[i], safe);
        if (!changed || !changed.trials.length) return false;
        cache[i] = Object.create(null); cache[i][p.base[i]] = restored.scenes[i]; cache[i][p.route[i]] = changed;
        restored.route[i] = p.route[i]; restored.scenes[i] = changed;
      }
      var savedReviews = [];
      p.reviews.slice(0, 2).forEach(function (pos) {
        var source = Array.isArray(pos) && restored.scenes[pos[0]], q = source && source.trials && source.trials[pos[1]];
        if (!q || !q.word || !Array.isArray(q.choices)) return;
        savedReviews.push(Object.assign({}, q, { origScene: source.id, bins: source.bins || null, fromStop: pos[0], fromIndex: pos[1] }));
      });
      if (n >= restored.scenes[stop].trials.length + (stop === 2 ? savedReviews.length : 0)) return false;
      var totalBefore = restored.scenes.slice(0, stop).reduce(function (sum, scene) { return sum + scene.trials.length; }, 0);
      if (p.records.length !== totalBefore + n + (p.solved ? 1 : 0)) return false;
      var prior = restored.scenes.reduce(function (all, scene) { return all.concat(scene.trials); }, []).concat(savedReviews);
      var restoredRecords = [];
      for (var j = 0; j < p.records.length; j++) {
        var r = p.records[j], t = prior[j];
        if (!r || !t || t.word !== r.word || t.target !== r.target || !Array.isArray(r.responses) || !r.responses.length) return false;
        var responses = trailResponsesList(r.responses);
        var attempts = Math.max(responses.length, trailCount(r.attempts, 9999));
        restoredRecords.push({ activity: t.activity, word: t.word, target: t.target, scene: r.firmUp ? restored.route[2] : t.scene,
          firstTry: attempts === 1, correct: true, attempts: attempts, ms: trailCount(r.ms, 86400000), responses: responses,
          firmUp: j >= prior.length - savedReviews.length, hintUsed: !!r.hintUsed, modelUsed: !!r.modelUsed,
          audioUsed: !!r.audioUsed, contrastUsed: !!r.contrastUsed, tilesUsed: !!r.tilesUsed,
          wordBuild: !!r.wordBuild, buildSupport: !!r.buildSupport });
      }
      stowEarlierReward();
      clearRunHistory();
      if (!p.locks[0]) delete safe.stop2;
      if (!p.locks[1]) delete safe.stop3;
      if (!p.locks[0] && !p.locks[1]) delete safe.stop1;
      currentConfig = safe; run = restored;
      applyEpisode(run, episodeAt(run.visitor.id, trailCount(p.episode, 3) || 1));
      sceneIdx = stop; trialIdx = n; records = restoredRecords; solved = !!p.solved;
      activeQueue = run.scenes[stop].trials.slice();
      if (stop === 2) savedReviews.forEach(queueCampfireReview);
      satchel = savedReviews.filter(function (review) { return !records.some(function (x) { return x.firmUp && x.word === review.word; }); });
      satchel.forEach(function (q) { satchelSet[q.word] = true; });
      baseRoute = p.base.slice(); forkSceneCache = cache; sessionId = p.id; pauseId = p.key;
      runStartMs = Math.min(Date.now(), trailCount(p.start, Date.now())) || Date.now();
      elapsed = trailCount(p.time, 86400000); trialStartMs = Date.now();
      trialResponses = trailResponsesList(p.responses); trialAttempts = Math.max(trialResponses.length, trailCount(p.attempts, 9999));
      partialTiles = Array.isArray(p.tiles) ? p.tiles.slice(0, 12) : [];
      fractionTiles = Array.isArray(p.fractions) ? p.fractions.slice(0, 16) : [];
      boardValue = typeof p.boardValue === 'number' && p.boardValue >= 0 && p.boardValue <= 24 && p.boardValue % 1 === 0 ? p.boardValue : null;
      feedbackText = cleanStr(p.feedback, 380); trialHintUsed = !!p.hint; trialModelUsed = !!p.model;
      trialAudioUsed = !!p.audio; trialContrastUsed = !!p.contrast; trialTilesUsed = !!p.usedTiles;
      inInterlude = !!p.interlude; chosenBranchId = getChosenBranch(run, p.branch) ? p.branch : '';
      prediction = cleanStr(p.prediction, 72); trailEvidenceChoice = cleanStr(p.evidence, 72);
      view = 'trail'; notifyRunChange(); render(); announce('Resumed ' + run.title + ', stop ' + (stop + 1) + '.');
      if (!inInterlude) focusActiveStop();
      return true;
    }
    function resumeButton(parent, p, primary) {
      var label = 'Resume ' + (primary ? '' : cleanStr(p.lesson.title, 64) + ' · ') + 'stop ' + (p.stop + 1) + ' of 3';
      var world = trailWorld(p.lesson.adventure && p.lesson.adventure.world);
      if (world || run.adventure.world) label += ' · ' + (world ? world.label : 'Village');
      var btn = htmlEl(doc, 'button', primary ? 'st-btn st-btn-primary' : 'st-btn', label);
      btn.type = 'button'; btn.setAttribute('data-st-action', 'resume-trail');
      btn.addEventListener('click', function () {
        if (resumeTrail(p)) return;
        var msg = 'This lesson has changed. Start a fresh trail or reopen the original lesson file.';
        btn.insertAdjacentElement('afterend', htmlEl(doc, 'p', 'st-copy', msg)); announce(msg);
      });
      parent.appendChild(btn);
    }

    function focusActiveStop() {
      if (inInterlude) return;
      var target = stage.querySelector('[data-st-stop-heading]')
        || stage.querySelector('.st-scene-head h2')
        || stage.querySelector('.st-audio-btn:not(:disabled), .st-choice:not(:disabled)');
      if (target && typeof target.focus === 'function') {
        if (target.tagName !== 'BUTTON' && !target.hasAttribute('tabindex')) target.tabIndex = -1;
        target.focus({ preventScroll: true });
      }
    }

    function startTrail() {
      if (cottage.earned && !pendingItemId) stowEarlierReward();
      if (view === 'cottage' && run.originalRoute && run.route.join('-') !== run.originalRoute.join('-')) {
        run = createStoryRun(Object.assign({}, currentConfig, { unlockedIds: cottage.unlockedIds, unlockedRooms: cottage.unlockedRooms, previousRoute: cottage.lastRoute }));
      }
      if (pendingItemId && pendingMeta && pendingMeta.sessionId) {
        var request = run, lesson = currentConfig;
        placePendingItem('');
        if (request !== completedRun) { run = request; currentConfig = lesson; }
      }
      stopKokoroVoice(win);
      routeRecordedForRun = false;
      forkSceneCache = Object.create(null);
      chosenBranchId = '';
      view = 'trail'; sceneIdx = 0; trialIdx = 0; satchel = []; satchelSet = Object.create(null); records = []; trialResponses = []; feedbackText = ''; bilingualNote = ''; companionQuipText = ''; trialHintUsed = false; unlockCelebration = null; justPlacedZoneId = ''; visitorTipVisible = false; clockNoteText = ''; hotspotNoteId = ''; showPostcardPreview = false; pipPose = 'curious'; showJournal = false; showAlbum = false; inInterlude = false;
      trialModelUsed = false;
      sessionId = newTrailSessionId(); trialAudioUsed = trialContrastUsed = trialTilesUsed = false;
      baseRoute = run.route.slice(); pauseId = lessonIdentity(run);
      solved = false; elapsed = 0; partialTiles = []; fractionTiles = []; boardValue = null; trialAttempts = 0; prediction = ''; trailEvidenceChoice = '';
      applyEpisode(run, getVisitorEpisode(run.visitor.id, cottage));
      runStartMs = Date.now(); trialStartMs = runStartMs; activeQueue = run.scenes[0].trials.slice();
      announce('Started ' + (run.plan.world ? run.plan.title : run.scenes[0].title)); render();
      focusActiveStop();
    }

    function openVillageLessons(opener) {
      var room = practiceRoom(opener,'Village adventures');
      var subjects = {phonics:'Reading',vocab:'Vocabulary',math:'Math'};
      function browse() {
        room.screen('village-map','Six neighbors','Who needs a hand?', 'Choose a neighbor, then a job. Each visit brings a new story until you finish all three.');
        var map = htmlEl(doc,'div','st-village-map');
        room.body.appendChild(map);
        villageMenu().concat([{ id:'mina', name:'Mina', place:'Ferry' }]).forEach(function (stop) {
          var info = getVisitorEpisode(stop.id,cottage), plan = resolveStoryPlan(stop.id,info.episode);
          var tile = practiceButton(map,'visit-' + stop.id,'',function () {
            if (stop.id === 'mina') { room.close(); openFerryLessons(opener); }
            else choose(stop,plan);
          });
          var art = stop.id === 'mina' ? harborPicture('fog','',info.episode) : villagePicture(plan,'opening','',0);
          art.setAttribute('aria-hidden','true');
          tile.appendChild(art);
          tile.appendChild(htmlEl(doc,'strong','',stop.name + ' · ' + stop.place));
          tile.appendChild(htmlEl(doc,'span','st-visit-title',plan.title));
          tile.appendChild(htmlEl(doc,'small','',info.count >= 3 ? 'Visit again' : 'Visit ' + info.episode + ' of 3'));
        });
      }
      function choose(stop,plan) {
        room.screen('village-lessons',stop.name + ' · Visit ' + plan.episode + ' of 3',plan.title,plan.setup);
        var body = room.body;
        body.appendChild(villagePicture(plan,'opening','',0));
        speakStoryButton(body,'Hear the mission',plan.setup);
        var list = htmlEl(doc,'div','st-ferry-lessons st-village-lessons');
        body.appendChild(list);
        stop.lessons.forEach(function (lesson) {
          var key = stop.id + '-' + lesson.subject;
          var btn = practiceButton(list,key,'',function () {
            room.close();
            options.onFerryLesson(key);
            var target = stage.querySelector('[data-st-action="resume-trail"], [data-st-action="start-trail"], [data-st-action="place-pending"]');
            if (target) target.focus();
          });
          btn.appendChild(htmlEl(doc,'strong','',subjects[lesson.subject] + ' · ' + lesson.title));
          btn.appendChild(htmlEl(doc,'span','',lesson.goal));
        });
        practiceButton(body,'other-neighbors','All neighbors',browse);
      }
      browse();
    }

      function openFerryLessons(opener) {
        var room = practiceRoom(opener, 'Mina’s ferry');
        var ep = getVisitorEpisode('mina', cottage).episode;
        var plan = resolveStoryPlan('mina', ep);
        room.screen('ferry-lessons', 'Voyage ' + ep + ' of 3', 'Choose a job at the harbor', plan.setup);
        room.body.appendChild(harborPicture('fog', '', ep));
        speakStoryButton(room.body, 'Hear the mission', plan.setup);
        var list = htmlEl(doc, 'div', 'st-ferry-lessons');
        room.body.appendChild(list);
        [
          ['mina-pilot', 'Read the labels', 'Tell sh and ch apart.'],
          ['mina-signal', 'Keep the harbor log', 'Use words such as signal, pier and ferry.'],
          ['mina-fractions', 'Match the strips', 'Find fractions of the same length.']
        ].forEach(function (job) {
          var btn = practiceButton(list, job[0], '', function () {
            room.close();
            options.onFerryLesson(job[0]);
            var target = stage.querySelector('[data-st-action="resume-trail"], [data-st-action="start-trail"], [data-st-action="place-pending"]');
            if (target) target.focus();
          });
          btn.appendChild(htmlEl(doc, 'strong', '', job[1]));
          btn.appendChild(htmlEl(doc, 'span', '', job[2]));
        });
      }

      // Chapter 4+ Neighbor Crossovers modal (5 paired-neighbor quests + Village Friendship Stamps).
      function openCrossoverQuestRoom(opener) {
        var room = practiceRoom(opener, 'Neighbor Crossovers');
        var activeQuest = CROSSOVER_QUESTS.find(function (q) { return (cottage.crossovers || []).indexOf(q.id) < 0; }) || CROSSOVER_QUESTS[0];
        var stepIdx = 0;
        function renderQuest() {
          var doneList = Array.isArray(cottage.crossovers) ? cottage.crossovers : [];
          var isDone = doneList.indexOf(activeQuest.id) >= 0;
          room.screen('crossovers', 'Chapter 4+ Neighbor Crossovers · ' + doneList.length + ' of ' + CROSSOVER_QUESTS.length + ' stamps', activeQuest.title + ' (' + activeQuest.pairLabel + ')', activeQuest.intro);
          var body = room.body;
          var shelf = htmlEl(doc, 'div', 'st-btn-row st-crossover-shelf');
          shelf.setAttribute('data-st-crossover-shelf', '1');
          shelf.setAttribute('role', 'group');
          shelf.setAttribute('aria-label', 'Choose a neighbor crossover quest');
          CROSSOVER_QUESTS.forEach(function (q) {
            var qDone = doneList.indexOf(q.id) >= 0;
            var btn = htmlEl(doc, 'button', 'st-mini-pill', (qDone ? '✓ ' : '') + q.pairLabel);
            btn.type = 'button';
            btn.setAttribute('data-st-crossover-pick', q.id);
            btn.setAttribute('aria-pressed', String(q.id === activeQuest.id));
            btn.addEventListener('click', function () {
              activeQuest = q; stepIdx = 0; renderQuest();
            });
            shelf.appendChild(btn);
          });
          wireRovingArrowKeys(shelf, '.st-mini-pill');
          body.appendChild(shelf);
          var fakeTask = { id: 'cross-' + activeQuest.id, kind: 'read', data: { picture: activeQuest.scene, marks: [0], duration: 4 } };
          var artFrame = readingFrame(doc, fakeTask, coverLine(activeQuest.scene));
          if (artFrame && typeof artFrame.still === 'function') artFrame.still();
          if (artFrame && artFrame.svg) {
            var artWrap = htmlEl(doc, 'div', 'st-crossover-art');
            artWrap.appendChild(artFrame.svg);
            body.appendChild(artWrap);
          }
          speakStoryButton(body, 'Hear the story', activeQuest.intro);
          var totalSteps = activeQuest.questions.length + 1;
          if (stepIdx >= totalSteps) {
            var stampBox = htmlEl(doc, 'div', 'st-reward-box st-crossover-reward');
            stampBox.setAttribute('data-st-crossover-complete', activeQuest.id);
            stampBox.appendChild(htmlEl(doc, 'strong', '', '★ Village Friendship Stamp Earned: ' + activeQuest.stamp));
            stampBox.appendChild(htmlEl(doc, 'p', 'st-copy', activeQuest.keepsakeNote));
            body.appendChild(stampBox);
            var nextQ = CROSSOVER_QUESTS.find(function (q) { return (cottage.crossovers || []).indexOf(q.id) < 0 && q.id !== activeQuest.id; });
            var rowDone = htmlEl(doc, 'div', 'st-btn-row');
            if (nextQ) {
              var nBtn = htmlEl(doc, 'button', 'st-btn st-btn-primary', 'Next crossover: ' + nextQ.pairLabel);
              nBtn.type = 'button';
              nBtn.addEventListener('click', function () { activeQuest = nextQ; stepIdx = 0; renderQuest(); });
              rowDone.appendChild(nBtn);
            }
            var rBtn = htmlEl(doc, 'button', 'st-btn', 'Replay quest');
            rBtn.type = 'button';
            rBtn.addEventListener('click', function () { stepIdx = 0; renderQuest(); });
            rowDone.appendChild(rBtn);
            body.appendChild(rowDone);
            return;
          }
          var isEvidence = stepIdx === activeQuest.questions.length;
          var qData = isEvidence ? activeQuest.evidence : activeQuest.questions[stepIdx];
          var promptText = qData[0], correctAns = qData[1], distractors = qData[2];
          var hintText = isEvidence ? 'Re-read how both neighbors worked together.' : qData[3];
          var okText = isEvidence ? qData[3] : qData[4];
          var qBox = htmlEl(doc, 'div', 'st-crossover-question');
          qBox.setAttribute('data-st-crossover-step', String(stepIdx));
          qBox.appendChild(htmlEl(doc, 'strong', 'st-listen-label', isEvidence ? 'Final Evidence Check' : ('Question ' + (stepIdx + 1) + ' of ' + activeQuest.questions.length)));
          qBox.appendChild(htmlEl(doc, 'h4', 'st-listen-question', promptText));
          speakStoryButton(qBox, 'Hear question', promptText);
          var fb = htmlEl(doc, 'p', 'st-feedback', '');
          fb.setAttribute('role', 'status');
          var choicesEl = htmlEl(doc, 'div', 'st-choices');
          var optsList = shuffle([correctAns].concat(distractors), mulberry32(hashSeed('cross-' + activeQuest.id + '-' + stepIdx)));
          var nextBtn = htmlEl(doc, 'button', 'st-btn st-btn-primary', isEvidence ? ('Collect ' + activeQuest.stamp) : 'Next question');
          nextBtn.type = 'button'; nextBtn.hidden = true;
          nextBtn.setAttribute('data-st-crossover-next', '1');
          nextBtn.addEventListener('click', function () {
            stepIdx += 1;
            if (stepIdx >= totalSteps) {
              if (!Array.isArray(cottage.crossovers)) cottage.crossovers = [];
              if (cottage.crossovers.indexOf(activeQuest.id) < 0) {
                cottage.crossovers.push(activeQuest.id);
                recordStoryActiveSeconds(cottage, room.takeActiveSeconds());
                markDailyCozyGoal(cottage, 'explore');
                saveProfile();
                readingChangedDuringDialog = true;
                maybeChime('complete');
              }
              announce('Earned ' + activeQuest.stamp + ' for ' + activeQuest.pairLabel + '!');
            }
            renderQuest();
          });
          optsList.forEach(function (optText) {
            var cBtn = htmlEl(doc, 'button', 'st-choice', optText);
            cBtn.type = 'button';
            cBtn.setAttribute('data-st-crossover-choice', optText === correctAns ? 'correct' : 'wrong');
            cBtn.addEventListener('click', function () {
              if (optText === correctAns) {
                fb.textContent = okText;
                Array.prototype.forEach.call(choicesEl.querySelectorAll('button'), function (b) { b.disabled = true; });
                nextBtn.hidden = false;
                maybeChime('step');
                announce(okText);
              } else {
                fb.textContent = hintText;
                announce(hintText);
              }
            });
            choicesEl.appendChild(cBtn);
          });
          qBox.appendChild(choicesEl);
          qBox.appendChild(fb);
          qBox.appendChild(nextBtn);
          if (isDone) qBox.appendChild(htmlEl(doc, 'p', 'st-copy', '✓ Already earned: ' + activeQuest.stamp + ' — feel free to replay anytime.'));
          body.appendChild(qBox);
        }
        renderQuest();
      }

      // Word-Part (Morphology) Craft Bench — bridges Story Trail to prefix/root/suffix word building.
      function openMorphBenchModal(opener) {
        var room = practiceRoom(opener, 'Word-Part Craft Bench');
        var idx = 0;
        function renderBench() {
          var built = Array.isArray(cottage.morphBuilt) ? cottage.morphBuilt : [];
          var item = MORPH_BENCH_ITEMS[idx] || MORPH_BENCH_ITEMS[0];
          var isBuilt = built.indexOf(item.id) >= 0;
          room.screen('morph-bench', 'Morphology Bridge · ' + built.length + ' of ' + MORPH_BENCH_ITEMS.length + ' built', 'Word-Part Craft Bench', 'Snap the right prefix or suffix onto the root word to build the meaning!');
          var body = room.body;
          var nav = htmlEl(doc, 'div', 'st-btn-row');
          MORPH_BENCH_ITEMS.forEach(function (it, i) {
            var done = built.indexOf(it.id) >= 0;
            var b = htmlEl(doc, 'button', 'st-mini-pill', (done ? '\u2713 ' : '') + it.root);
            b.type = 'button';
            b.setAttribute('data-st-morph-pick', it.id);
            b.setAttribute('aria-pressed', i === idx ? 'true' : 'false');
            b.addEventListener('click', function () { idx = i; renderBench(); });
            nav.appendChild(b);
          });
          body.appendChild(nav);
          var card = htmlEl(doc, 'div', 'st-plaque');
          card.setAttribute('data-st-morph-card', item.id);
          card.appendChild(htmlEl(doc, 'h3', 'st-plaque-title', 'Meaning clue: ' + item.clue));
          var formula = item.slot === 'prefix' ? ('[ ___ ] + ' + item.root) : (item.root + ' + [ ___ ]');
          card.appendChild(htmlEl(doc, 'p', 'st-prompt', isBuilt ? (item.parts.join(' + ') + ' = ' + item.word) : formula));
          speakStoryButton(card, 'Hear the clue', item.clue + (isBuilt ? (' The built word is ' + item.word + '.') : ''));
          var fb = htmlEl(doc, 'p', 'st-feedback', isBuilt ? ('Crafted! ' + item.parts.join(' + ') + ' = ' + item.word + '.') : '');
          fb.setAttribute('role', 'status');
          fb.setAttribute('aria-live', 'polite');
          var optsRow = htmlEl(doc, 'div', 'st-btn-row');
          var expected = item.slot === 'prefix' ? item.prefix : item.suffix;
          item.options.forEach(function (opt) {
            var ob = htmlEl(doc, 'button', 'st-btn', opt);
            ob.type = 'button';
            ob.setAttribute('data-st-morph-opt', opt);
            ob.addEventListener('click', function () {
              if (opt === expected) {
                if (!Array.isArray(cottage.morphBuilt)) cottage.morphBuilt = [];
                if (cottage.morphBuilt.indexOf(item.id) < 0) cottage.morphBuilt.push(item.id);
                markDailyCozyGoal(cottage, 'explore');
                saveProfile();
                readingChangedDuringDialog = true;
                maybeChime('reward');
                announce('Built ' + item.word + '!');
                renderBench();
              } else {
                fb.textContent = 'Not quite "' + opt + '" — listen to the meaning clue and try another word part.';
                announce(fb.textContent);
              }
            });
            optsRow.appendChild(ob);
          });
          card.appendChild(optsRow);
          card.appendChild(fb);
          body.appendChild(card);
        }
        renderBench();
      }

      // Chapter 5 Capstone: Valley Lantern Festival (unlocks at 3+ Friendship Stamps, with warm preview before).
      function openLanternFestivalModal(opener) {
        var room = practiceRoom(opener, 'Valley Lantern Festival');
        var lit = Object.create(null);
        var activeWish = '';
        function renderFestival() {
          var stamps = Array.isArray(cottage.crossovers) ? cottage.crossovers.length : 0;
          var unlocked = stamps >= 3 || !!cottage.festivalVisited;
          room.screen('lantern-festival', unlocked ? 'Chapter 5 Finale · All 5 Neighbors Reunited' : ('Chapter 5 Preview · ' + stamps + ' of 3 Friendship Stamps'), 'Valley Lantern Festival', unlocked ? 'Tap each neighbor\'s lantern to light up the valley sky and hear their wish!' : 'Earn 3 Village Friendship Stamps in Neighbor Crossovers to open the full Valley Lantern Festival!');
          var body = room.body;
          var wrap = htmlEl(doc, 'div', 'st-plaque');
          wrap.setAttribute('data-st-lantern-festival', unlocked ? 'unlocked' : 'locked');
          var skySvg = svgEl(doc, 'svg', { viewBox: '0 0 420 120', width: '100%', height: '120', role: 'img', 'aria-label': 'Valley Lantern Festival evening sky' });
          skySvg.appendChild(svgEl(doc, 'rect', { x: 0, y: 0, width: 420, height: 120, rx: 10, fill: '#172d44' }));
          skySvg.appendChild(svgEl(doc, 'path', { d: 'M0 95 Q110 74 220 90 T420 84 L420 120 L0 120 Z', fill: '#22453b' }));
          LANTERN_FESTIVAL_WISHES.forEach(function (w, i) {
            var cx = 50 + i * 80, cy = (i % 2 === 0) ? 46 : 36;
            var isLit = !!(unlocked && (lit[w.id] || cottage.festivalVisited));
            if (isLit) skySvg.appendChild(svgEl(doc, 'circle', { cx: cx, cy: cy, r: 22, fill: w.color, opacity: '0.26' }));
            skySvg.appendChild(svgEl(doc, 'rect', { x: cx - 10, y: cy - 12, width: 20, height: 24, rx: 8, fill: isLit ? w.color : '#42596d', stroke: '#fff7d4', 'stroke-width': 1.5 }));
          });
          wrap.appendChild(skySvg);
          var wishNote = htmlEl(doc, 'p', 'st-feedback', activeWish);
          wishNote.setAttribute('role', 'status');
          wishNote.setAttribute('aria-live', 'polite');
          if (!unlocked) {
            wrap.appendChild(htmlEl(doc, 'p', 'st-copy', 'You have ' + stamps + ' of 3 Friendship Stamps so far. Visit Neighbor Crossovers to team up with two neighbors at once and light the festival lanterns!'));
            var goCross = htmlEl(doc, 'button', 'st-btn st-btn-primary', 'Open Neighbor Crossovers');
            goCross.type = 'button';
            goCross.addEventListener('click', function () { openCrossoverQuestRoom(opener); });
            wrap.appendChild(goCross);
          } else {
            var row = htmlEl(doc, 'div', 'st-btn-row');
            LANTERN_FESTIVAL_WISHES.forEach(function (w) {
              var isLit = !!(lit[w.id] || cottage.festivalVisited);
              var lb = htmlEl(doc, 'button', 'st-btn', (isLit ? '\u2728 ' : '\u25cb ') + w.neighbor);
              lb.type = 'button';
              lb.setAttribute('data-st-festival-lantern', w.id);
              lb.setAttribute('aria-pressed', isLit ? 'true' : 'false');
              lb.addEventListener('click', function () {
                lit[w.id] = true;
                activeWish = w.neighbor + ': "' + w.wish + '"';
                var litCount = Object.keys(lit).length;
                if (litCount >= LANTERN_FESTIVAL_WISHES.length && !cottage.festivalVisited) {
                  cottage.festivalVisited = true;
                  markDailyCozyGoal(cottage, 'explore');
                  saveProfile();
                  readingChangedDuringDialog = true;
                  maybeChime('reward');
                } else {
                  maybeChime('sparkle');
                }
                speakOfflineText(win, w.neighbor + ' says: ' + w.wish);
                renderFestival();
              });
              row.appendChild(lb);
            });
            wrap.appendChild(row);
            wrap.appendChild(wishNote);
            if (cottage.festivalVisited) {
              wrap.appendChild(htmlEl(doc, 'p', 'st-badge-chip st-badge-chip-earned', '\u2728 Lantern Festival Host badge earned! All 5 valley lanterns are glowing.'));
            }
          }
          body.appendChild(wrap);
        }
        renderFestival();
      }

    // A four-part creative response. This uses the same local gallery as
    // written postcards. Sketching and replay never advance a lesson.
    function openWorldStudio(opener,id,source,preview) {
      var world = trailWorld(id);
      if (!world) return false;
      var spec = WORLD_STUDIOS[id], room = practiceRoom(opener,spec.title,id);
      room.dialog.classList.add('st-design-room');
      room.screen('story-studio',world.label+(preview?' · Teacher preview':' · Story Trail'),spec.action,spec.task);
      var body=room.body, design=savedDesign(source && source.design);
      var directions=body.querySelector('.st-practice-instruction');
      directions.classList.add('st-design-directions');
      speakStoryButton(directions,'Hear directions',spec.task+' '+spec.items.join('. ')+'.',function () { return [directions,palette]; });
      directions.addEventListener('click',function (event) {
        if (event.target.closest('[data-st-story-voice]')) stop();
      },true);
      var marks=design && design.world===id ? design.marks.slice() : [null,null,null,null];
      var cursor=marks.indexOf(null), history=[], slots=[], tools=[];
      var art=htmlEl(doc,'div','st-design-art'), bar=htmlEl(doc,'div','st-design-grid');
      var info=htmlEl(doc,'p','st-design-info'), palette=htmlEl(doc,'div','st-design-palette');
      var controls=htmlEl(doc,'div','st-btn-row st-design-controls');
      var message=htmlEl(doc,'p','st-copy st-design-message');
      var fileNote=htmlEl(doc,'p','st-copy st-design-file-note');
      info.setAttribute('role','status'); info.setAttribute('aria-atomic','true');
      message.setAttribute('role','status'); fileNote.setAttribute('role','status');
      bar.setAttribute('role','group'); bar.setAttribute('aria-label','Choose a spot to change');
      palette.setAttribute('role','group'); palette.setAttribute('aria-label',spec.task);
      body.appendChild(art); body.appendChild(bar); body.appendChild(info); body.appendChild(palette);
      body.appendChild(controls); body.appendChild(message);
      var timer=null, toneStop=null, playing=false, beatIndex=0;
      // Direct activity links open over the comfort bar. Let learners turn
      // off only the notes, keeping spoken directions available on request.
      var muted=studioMuted;
      function notesAllowed() {
        return udl.sound && !udl.calm && !quietAudio() && !!(win.AudioContext || win.webkitAudioContext);
      }
      function canHear() { return !muted && notesAllowed(); }
      var notesButton=practiceButton(directions,'design-sound','',function () {
        if (!notesAllowed()) return;
        muted=!muted;
        if (!preview) studioMuted=muted;
        sync();
        if (canHear()) message.textContent='Notes on.';
      },'st-btn st-story-voice');
      function soundMark(n) {
        if (win.__stEndStoryVoice) stopKokoroVoice(win);
        if (toneStop) { toneStop(); toneStop=null; }
        if (!canHear() || (id==='forest' && n===2)) return;
        try {
          var Audio=win.AudioContext || win.webkitAudioContext;
          if (!Audio) return;
          var ctx=win.__stAudioCtx || (win.__stAudioCtx=new Audio());
          var node, gain=ctx.createGain(), now=ctx.currentTime;
          if (id==='forest'&&n===1 && ctx.createBuffer && ctx.createBufferSource) {
            // Three close, decaying bursts make the clap distinct from a tap.
            // Local noise uses no lesson randomness or microphone.
            var buf=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.18),ctx.sampleRate);
            var samples=buf.getChannelData(0), noise=7351;
            for(var q=0;q<samples.length;q++) {
              var t=q/ctx.sampleRate;
              noise=(noise*16807)%2147483647;
              samples[q]=(noise/1073741824-1)*Math.exp(-36*(t-Math.min(2,Math.floor(t/.014))*.014));
            }
            node=ctx.createBufferSource(); node.buffer=buf;
          } else {
            var notes={cave:[329.63,440,659.25],beach:[392,493.88,587.33],ocean:[261.63,329.63,392],space:[523.25,659.25,783.99],
              dino:[196,146.83,246.94],forest:[560,960],arctic:[587.33,739.99,880],castle:[293.66,369.99,440]};
            node=ctx.createOscillator();
            node.type=id==='space'||id==='forest'||id==='castle'?'triangle':'sine';
            var hz=notes[id][n];
            node.frequency.setValueAtTime(hz,now);
            if (id==='ocean') node.frequency.exponentialRampToValueAtTime(hz*1.45,now+.15);
            if (id==='forest'||id==='dino') node.frequency.exponentialRampToValueAtTime(hz*.41,now+.09);
          }
          gain.gain.setValueAtTime(.0001,now);
          gain.gain.exponentialRampToValueAtTime(.085,now+.014);
          gain.gain.exponentialRampToValueAtTime(.0001,now+(id==='forest' ? .18 : .35));
          node.connect(gain); gain.connect(ctx.destination);
          node.start(now); node.stop(now+.38);
          toneStop=function () { try { gain.disconnect(); node.stop(); } catch (_) {} };
          if (ctx.state==='suspended') ctx.resume().catch(toneStop);
        } catch (_) { /* The sequence, labels and active spot work silently. */ }
      }
      function highlight(i) {
        slots.forEach(function (button,n) {
          button.classList.toggle('is-playing',i===n);
          var spot=art.querySelector('[data-st-art-spot="'+n+'"]');
          if (spot) spot.classList.toggle('is-playing',i===n);
        });
      }
      function stop() {
        if (timer!==null) win.clearTimeout(timer);
        timer=null; playing=false;
        if (toneStop) toneStop();
        toneStop=null;
        highlight(-1);
        if (play) play.textContent=playLabel();
      }
      function sync() {
        stop();
        notesButton.disabled=!notesAllowed();
        notesButton.textContent=notesButton.disabled?'Notes off':muted?'Turn on notes':'Mute notes';
        message.textContent=canHear()?'':'Silent playback. Follow the numbered spots.';
      }
      function playLabel() { return id==='forest' ? 'Play my beat' : id==='cave' && canHear() ? 'Play my song' : 'Play my pattern'; }
      function playAll() {
        if (playing) { stop(); message.textContent='Stopped.'; return; }
        if (marks.indexOf(null)>=0) { message.textContent='Fill all four spots to play.'; return; }
        stopKokoroVoice(win);
        playing=true;
        var i=0;
        play.textContent='Stop';
        message.textContent=describeDesign(id,marks)+(canHear()?'':' Silent playback.');
        function beat() {
          if (!playing) return;
          if (i===4) { stop(); return; }
          highlight(i); soundMark(marks[i]); i++;
          timer=win.setTimeout(beat,udl.calm || udl.reducedMotion ? 950 : 670);
        }
        beat();
      }
      function draw(selected) {
        art.textContent='';
        art.appendChild(buildWorldScene(doc,id,'home','',1,false,marks));
        var ready=marks.indexOf(null)<0;
        slots.forEach(function (btn,n) {
          var value=marks[n], label=spec.items[value] || 'empty';
          btn.setAttribute('aria-label','Spot '+(n+1)+' of 4, '+label+'. Select to change.');
          btn.setAttribute('aria-pressed',String(cursor===n));
          btn.textContent='';
          btn.appendChild(htmlEl(doc,'span','st-spot-number',String(n+1)));
          if (value!==null) btn.appendChild(studioIcon(doc,id,value));
          else btn.appendChild(htmlEl(doc,'span','st-design-empty','+'));
          btn.appendChild(htmlEl(doc,'span','st-spot-name',label));
        });
        beatIndex=0;
        var hint=cursor<0?'Play it or pick a spot to change.':(marks[cursor]===null?'Fill':'Change')+' spot '+(cursor+1)+'.';
        info.textContent=(selected ? selected+' ' : '')+hint;
        tools.forEach(function (btn) { btn.setAttribute('aria-disabled',String(cursor<0)); });
        // Keep a stable button under the keyboard after the last change.
        undo.setAttribute('aria-disabled',String(!history.length));
        play.disabled=step.disabled=!ready;
        finish.hidden=!ready;
        if (ready) save.removeAttribute('aria-disabled');
        fileNote.textContent=''; message.textContent='';
      }
      function pick(n) {
        stop();
        if (cursor<0) { message.textContent='Choose a numbered spot first.'; return; }
        history.push({index:cursor,value:marks[cursor]});
        if (history.length>48) history.shift();
        marks[cursor]=n;
        cursor=marks.indexOf(null);
        draw(spec.items[n]+'.');
        soundMark(n);
      }
      for (var i=0;i<4;i++) (function (n) {
        var btn=practiceButton(bar,'design-spot','',function () {
          stop(); cursor=n; draw();
        },'st-btn st-design-spot');
        btn.setAttribute('data-st-slot-index',String(n));
        slots.push(btn);
      })(i);
      spec.items.forEach(function (label,n) {
        var btn=practiceButton(palette,'design-add','',function () { pick(n); },'st-btn st-design-add');
        btn.appendChild(studioIcon(doc,id,n));
        btn.appendChild(htmlEl(doc,'span','',label));
        btn.setAttribute('data-st-mark',String(n));
        tools.push(btn);
      });
      wireRovingArrowKeys(bar,'.st-design-spot');
      wireRovingArrowKeys(palette,'.st-design-add');
      var play=practiceButton(controls,'design-play',playLabel(),playAll,'st-btn st-btn-primary');
      var step=practiceButton(controls,'design-step','One at a time',function () {
        stop();
        if (marks.indexOf(null)>=0) return;
        highlight(beatIndex); soundMark(marks[beatIndex]);
        message.textContent='Spot '+(beatIndex+1)+' of 4 · '+spec.items[marks[beatIndex]]+'.';
        beatIndex=(beatIndex+1)%4;
      });
      var undo=practiceButton(controls,'design-undo','Undo',function () {
        stop();
        if (!history.length) { message.textContent='No changes yet.'; return; }
        var prior=history.pop();
        marks[prior.index]=prior.value; cursor=prior.index; draw('Undone.');
      });
      var finish=htmlEl(doc,'div','st-design-finish');
      var challenge=htmlEl(doc,'p','st-design-question',spec.example);
      speakStoryButton(challenge,'Hear the challenge',spec.example,challenge);
      challenge.addEventListener('click',function (event) {
        if (event.target.closest('[data-st-story-voice]')) stop();
      },true);
      finish.appendChild(challenge);
      var write=htmlEl(doc,'details','st-design-caption');
      write.appendChild(htmlEl(doc,'summary','','Write my own message'));
      var label=htmlEl(doc,'label','st-copy','Keep names and private details out of your postcard.');
      var field=htmlEl(doc,'textarea','st-retell-text');
      field.rows=2; field.maxLength=240; field.dir='auto'; field.autocomplete='off';
      field.value=design && source.caption ? cleanStr(source.caption,240) : spec.caption;
      field.addEventListener('input',function () { save.removeAttribute('aria-disabled'); fileNote.textContent=''; });
      label.appendChild(field); write.appendChild(label); finish.appendChild(write);
      var actions=htmlEl(doc,'div','st-btn-row st-design-actions');
      finish.appendChild(actions); finish.appendChild(fileNote);
      body.appendChild(finish);
      function postcard() {
        return {scene:'pond', design:{world:id,marks:marks.slice()}, caption:cleanStr(field.value,240)||spec.caption,
          season:activeSeason().id, id:'pc-'+Date.now().toString(36), createdAt:new Date().toISOString().slice(0,10)};
      }
      var save=practiceButton(actions,'design-save','Keep in gallery',function () {
        if (save.getAttribute('aria-disabled')==='true') return;
        stop();
        var card=postcard();
        if (marks.indexOf(null)>=0) return;
        if (!Array.isArray(cottage.postcards)) cottage.postcards=[];
        if (cottage.postcards.some(function(p) {
          return p.design && p.design.world===id && p.design.marks.join()===marks.join() && p.caption===card.caption;
        })) {
          fileNote.textContent='This postcard is already in your gallery.'; return;
        }
        if (cottage.postcards.length>=12) {
          fileNote.textContent='Your gallery has 12 cards. Download this card or remove one in Postcard Creator first.'; return;
        }
        cottage.postcards.unshift(card);
        var count=stage.querySelector('[data-st-action="open-postcard-studio"]');
        if (count) count.textContent='Postcard Creator ('+cottage.postcards.length+'/12)';
        var ok=saveProfile();
        fileNote.textContent=ok?'Saved on this device. Open Postcard Creator to see it again.':
          'Kept for this visit. Download your postcard to keep a copy.';
        // Preserve focus so the next Tab reaches Download postcard.
        save.setAttribute('aria-disabled','true');
      });
      if (preview) save.hidden=true;
      var download=practiceButton(actions,'design-download','Download postcard',function () {
        stop();
        if (marks.indexOf(null)>=0) return;
        var file=buildPrintableTrailPostcardHtml(postcard(),doc);
        fileNote.textContent=triggerOfflineHtmlDownload(win,doc,'Story-Trail-'+id+'-postcard.html',file)
          ? 'Open the saved HTML file in a browser to view or print it.' :
          preview ? 'Downloads are unavailable here.' : 'Downloads are unavailable here. Try keeping the card in your gallery.';
      });
      body.appendChild(htmlEl(doc,'p','st-copy st-design-note',preview?
        'Try it here or download an example. This preview leaves the lesson and gallery unchanged.':
        'Play for fun. Your score stays the same. Keep or download your card before closing.'));
      function onHide() { if (doc.hidden) stop(); }
      doc.addEventListener('visibilitychange',onHide);
      room.onLeave(function () {
        doc.removeEventListener('visibilitychange',onHide);
        stop();
        syncStudioAudio=null;
      });
      syncStudioAudio=sync;
      draw();
      sync();
      return true;
    }

      // Student postcard gallery, kept with this cottage on this device.
      function openPostcardCreatorModal(opener) {
        var room = practiceRoom(opener, 'Postcard from the Trail');
        var availScenes = VALID_PASSAGE_SCENES.filter(function (sc) { return READING_STAGE.has(sc); });
        if (!availScenes.length) availScenes = ['pond'];
        var selectedScene = availScenes[0];
        var draftCaption = '';
        function renderCreator() {
          var saved = Array.isArray(cottage.postcards) ? cottage.postcards : [];
          room.screen('postcard-creator', saved.length + ' of 12 saved here', 'Make a postcard', 'Create a picture pattern or write about a scene. Your saved cards are below.');
          var body = room.body;
          var studios=htmlEl(doc,'div','st-design-doors');
          Object.keys(WORLD_STUDIOS).forEach(function (id) {
            var door=practiceButton(studios,'open-studio','',function () { openWorldStudio(opener,id); });
            door.setAttribute('data-st-studio',id);
            door.appendChild(buildWorldScene(doc,id,'opening','',0,true));
            door.appendChild(htmlEl(doc,'span','',WORLD_STUDIOS[id].action));
          });
          wireRovingArrowKeys(studios,'button');
          body.appendChild(studios);
          var formWrap = htmlEl(doc, 'div', 'st-postcard-studio');
          formWrap.setAttribute('data-st-postcard-studio', '1');
          var sceneLabelEl = htmlEl(doc, 'label', 'st-search-label', 'Choose a trail scene');
          var sceneSel = htmlEl(doc, 'select', 'st-bank-select');
          sceneSel.setAttribute('data-st-postcard-scene-select', '1');
          availScenes.forEach(function (sc) {
            var opt = htmlEl(doc, 'option', '', SCENE_LABELS[sc] || sc);
            opt.value = sc;
            if (sc === selectedScene) opt.selected = true;
            sceneSel.appendChild(opt);
          });
          sceneLabelEl.appendChild(sceneSel);
          formWrap.appendChild(sceneLabelEl);
          var artHost = htmlEl(doc, 'div', 'st-postcard-studio-art');
          function drawPreview() {
            artHost.textContent = '';
            var preview=postcardPicture(doc,selectedScene);
            if (preview) artHost.appendChild(preview);
          }
          drawPreview();
          sceneSel.addEventListener('change', function () { selectedScene = sceneSel.value; drawPreview(); });
          formWrap.appendChild(artHost);
          var earnedWords = collectCottageWords(cottage).concat(Array.isArray(run.words) ? run.words : []).filter(function (w, i, arr) {
            return w && /^[a-z'-]+$/i.test(String(w)) && arr.indexOf(w) === i;
          }).slice(0, 14);
          if (earnedWords.length) {
            var chipLabel = htmlEl(doc, 'p', 'st-copy', 'Tap an earned word to add it to your postcard:');
            formWrap.appendChild(chipLabel);
            var chipRow = htmlEl(doc, 'div', 'st-word-chips');
            chipRow.setAttribute('data-st-postcard-word-chips', '1');
            earnedWords.forEach(function (w) {
              var wb = htmlEl(doc, 'button', 'st-word-chip st-word-chip-btn', w);
              wb.type = 'button';
              wb.setAttribute('data-st-postcard-word', w);
              wb.addEventListener('click', function () {
                var cur = ta.value;
                var sep = cur && !/\s$/.test(cur) ? ' ' : '';
                if ((cur + sep + w).length <= 240) {
                  ta.value = cur + sep + w;
                  draftCaption = ta.value;
                }
                ta.focus();
              });
              chipRow.appendChild(wb);
            });
            formWrap.appendChild(chipRow);
          }
          var capLbl = htmlEl(doc, 'label', 'st-search-label', 'Your trail message (1 to 3 sentences, no personal info)');
          var ta = htmlEl(doc, 'textarea', 'st-words-input');
          ta.rows = 3; ta.maxLength = 240;
          ta.value = draftCaption;
          ta.placeholder = 'Write about what you discovered on the trail today…';
          ta.setAttribute('data-st-postcard-caption', '1');
          ta.addEventListener('input', function () { draftCaption = ta.value; });
          capLbl.appendChild(ta);
          formWrap.appendChild(capLbl);
          var pcStatus = htmlEl(doc, 'p', 'st-feedback', '');
          pcStatus.setAttribute('role', 'status');
          var btnRow = htmlEl(doc, 'div', 'st-btn-row');
          var saveBtn = htmlEl(doc, 'button', 'st-btn st-btn-primary', 'Save postcard');
          saveBtn.type = 'button';
          saveBtn.setAttribute('data-st-postcard-save', '1');
          saveBtn.addEventListener('click', function () {
            var cleanCap = cleanStr(ta.value, 240);
            if (!cleanCap) { pcStatus.textContent = 'Write at least one short sentence before saving.'; ta.focus(); return; }
            if (!Array.isArray(cottage.postcards)) cottage.postcards = [];
            if (cottage.postcards.length >= 12) { pcStatus.textContent='Your gallery has 12 cards. Download this postcard or remove one first.'; return; }
            cottage.postcards.unshift({
              id: 'pc-' + Date.now().toString(36),
              scene: selectedScene,
              caption: cleanCap,
              season: activeSeason().id,
              createdAt: new Date().toISOString().slice(0, 10)
            });
            draftCaption = '';
            markDailyCozyGoal(cottage, 'explore');
            var stored=saveProfile();
            readingChangedDuringDialog = true;
            maybeChime('complete');
            renderCreator();
            var receipt=stored?'Saved on this device.':'Kept for this visit. Download your postcard to keep a copy.';
            room.body.querySelector('.st-feedback').textContent=receipt;
            announce(receipt);
          });
          var printDraftBtn = htmlEl(doc, 'button', 'st-btn', 'Print postcard (.html)');
          printDraftBtn.type = 'button';
          printDraftBtn.setAttribute('data-st-postcard-print', '1');
          printDraftBtn.addEventListener('click', function () {
            var cleanCap = cleanStr(ta.value, 240) || 'Greetings from Wordwright\'s Cottage! I explored the trail today.';
            var htmlP = buildPrintableTrailPostcardHtml({ scene: selectedScene, caption: cleanCap, season: activeSeason().id }, doc, { seasonPref: cottage.seasonPref });
            if (htmlP) {
              pcStatus.textContent = triggerOfflineHtmlDownload(win, doc, 'trail-postcard-' + selectedScene + '.html', htmlP)
                ? 'Open the downloaded file to print your postcard. Check your message before sharing.' : 'Downloads are unavailable here.';
            }
          });
          btnRow.appendChild(saveBtn);
          btnRow.appendChild(printDraftBtn);
          var storybookBtn = htmlEl(doc, 'button', 'st-btn', 'Print My Trail Storybook (.html)');
          storybookBtn.type = 'button';
          storybookBtn.setAttribute('data-st-postcard-storybook', '1');
          storybookBtn.addEventListener('click', function () {
            var htmlB = buildPrintableMyTrailBookHtml(cottage, doc, { seasonPref: cottage.seasonPref });
            if (htmlB) {
              pcStatus.textContent = triggerOfflineHtmlDownload(win, doc, 'my-trail-storybook.html', htmlB)
                ? 'Open the downloaded book to print. Check your messages before sharing.' : 'Downloads are unavailable here.';
            }
          });
          btnRow.appendChild(storybookBtn);
          formWrap.appendChild(btnRow);
          formWrap.appendChild(pcStatus);
          body.appendChild(formWrap);
          if (saved.length) {
            var galHead = htmlEl(doc, 'h4', 'st-album-group-title', 'Saved Postcards (' + saved.length + '/12)');
            body.appendChild(galHead);
            var gal = htmlEl(doc, 'div', 'st-album-grid st-postcard-gallery');
            gal.setAttribute('data-st-postcard-gallery', '1');
            saved.forEach(function (pc, idx) {
              var card = htmlEl(doc, 'div', 'st-album-card st-postcard-saved-card');
              var info = htmlEl(doc, 'div', '');
              var pattern=savedDesign(pc.design);
              if (pattern) info.appendChild(buildWorldScene(doc,pattern.world,'home','',1,false,pattern.marks));
              info.appendChild(htmlEl(doc, 'strong', '', pattern ? WORLD_STUDIOS[pattern.world].title : SCENE_LABELS[pc.scene] || pc.scene));
              var note=htmlEl(doc,'p','st-copy',pc.caption);
              note.dir='auto'; info.appendChild(note);
              var cBtns = htmlEl(doc, 'div', 'st-btn-row');
              if (pattern) practiceButton(cBtns,'design-reopen','Play or change a copy',function () {
                openWorldStudio(opener,pattern.world,pc);
              },'st-btn st-small');
              var pOne = htmlEl(doc, 'button', 'st-mini-pill', 'Print (.html)');
              pOne.type = 'button';
              pOne.addEventListener('click', function () {
                var hOne = buildPrintableTrailPostcardHtml(pc, doc, { seasonPref: pc.season || cottage.seasonPref });
                if (hOne && !triggerOfflineHtmlDownload(win, doc, 'trail-postcard-' + (pattern ? pattern.world : pc.scene) + '.html', hOne)) {
                  pcStatus.textContent='Downloads are unavailable here.';
                }
              });
              var delOne = htmlEl(doc, 'button', 'st-mini-pill', 'Remove');
              delOne.type = 'button';
              delOne.addEventListener('click', function () {
                if (!delOne.hasAttribute('data-st-confirm')) {
                  delOne.setAttribute('data-st-confirm','1'); delOne.textContent='Confirm removal'; return;
                }
                cottage.postcards.splice(idx, 1);
                saveProfile();
                renderCreator();
              });
              cBtns.appendChild(pOne);
              cBtns.appendChild(delOne);
              info.appendChild(cBtns);
              card.appendChild(info);
              gal.appendChild(card);
            });
            body.appendChild(gal);
          }
        }
        renderCreator();
      }

    function inspectOpening(opener,id) {
      var world=trailWorld(id), parts=WORLD_DETAILS[id];
      var room=practiceRoom(opener,world.title,id);
      room.dialog.classList.add('st-look-room');
      room.screen('look-closer',world.label+' · Picture clues','Look closer','Choose a detail to magnify. Listen or talk about what you notice.');
      var body=room.body, view=htmlEl(doc,'div','st-look-art');
      var lens=buildWorldScene(doc,id,'opening','',0);
      view.appendChild(lens); body.appendChild(view);
      var strip=htmlEl(doc,'div','st-look-strip');
      strip.setAttribute('role','group'); strip.setAttribute('aria-label','Picture details');
      body.appendChild(strip);
      var caption=htmlEl(doc,'p','st-look-caption');
      var notice=htmlEl(doc,'span','st-sr-only');
      notice.setAttribute('role','status'); notice.setAttribute('aria-atomic','true');
      body.appendChild(notice);
      body.appendChild(caption);
      var nav=htmlEl(doc,'div','st-btn-row st-look-nav');
      body.appendChild(nav);
      var details=htmlEl(doc,'details','st-look-description');
      details.appendChild(htmlEl(doc,'summary','','Picture description'));
      var description=htmlEl(doc,'p','st-copy');
      details.appendChild(description);
      speakStoryButton(details,'Hear description',function () { return description.textContent; },description);
      details.addEventListener('toggle',function () { if (!details.open) stopKokoroVoice(win); });
      body.appendChild(details);
      var shown=0, buttons=[];
      function crop(part) {
        return [part[1],part[2],part[3],part[3]/2].join(' ');
      }
      function setDetail(n) {
        stopKokoroVoice(win);
        shown=n;
        var part=parts[n];
        lens.setAttribute('viewBox',part ? crop(part) : '0 0 800 254');
        description.textContent=part ? part[5] : world.scenes[0];
        lens.setAttribute('aria-label',description.textContent);
        lens.setAttribute('data-st-zoom',part ? String(n+1) : 'all');
        caption.textContent=part ? part[4] : world.notice;
        notice.textContent=description.textContent+' '+caption.textContent;
        buttons.forEach(function (b,i) { b.setAttribute('aria-pressed',String(i===n)); });
        whole.setAttribute('aria-pressed',String(!part));
      }
      parts.forEach(function (part,i) {
        var button=practiceButton(strip,'detail','',function () { setDetail(i); });
        button.setAttribute('data-st-detail',String(i));
        var sample=buildWorldScene(doc,id,'opening','',0);
        sample.setAttribute('viewBox',crop(part)); sample.setAttribute('aria-hidden','true');
        sample.removeAttribute('aria-label'); sample.removeAttribute('role');
        button.appendChild(sample); button.appendChild(htmlEl(doc,'span','',part[0]));
        buttons.push(button);
      });
      wireRovingArrowKeys(strip,'button');
      speakStoryButton(nav,'Hear the clue',function () { return shown<0 ? world.notice : parts[shown][4]; },caption);
      var whole=practiceButton(nav,'whole','Whole picture',function () { setDetail(-1); });
      practiceButton(nav,'return','Back to the trail',room.close,'st-btn st-btn-primary');
      setDetail(0);
    }
    function chooseSetting(id) {
      if ((run.adventure.world || 'village') === id) return;
      stopKokoroVoice(win);
      // Keep the original assignment key. Resume restores the setting
      // and the exact question saved with that attempt.
      run.adventure = normalizeAdventure(Object.assign({}, run.adventure, { world:id }));
      currentConfig = Object.assign({}, currentConfig, { adventure:run.adventure });
      companionQuipText = ''; visitorTipVisible = false;
      render();
      if (typeof options.onSettingChange==='function') options.onSettingChange(run);
      var world=trailWorld(id);
      announce((world ? world.label : 'Village') + '. ' + run.plan.setup);
    }
    // Each picture shows the recognizable detail from that path, cropped
    // from the full scene so the picture and the spoken choice agree.
    function pathPicture(button,id,branch) {
      var box={beach:[451,94,250],ocean:[358,66,300],space:[256,0,272],cave:[362,53,306],
        dino:[322,94,318],forest:[316,2,318],arctic:[312,0,370],castle:[385,115,276]}[id];
      var pic=buildWorldScene(doc,id,'choice',branch,.5);
      pic.setAttribute('viewBox',box.join(' ')+' '+box[2]/2);
      pic.setAttribute('class','st-path-pic');
      pic.setAttribute('aria-hidden','true');
      ['aria-label','role','data-st-world-phase','data-st-world-path','data-st-landscape'].forEach(function(k){pic.removeAttribute(k);});
      button.insertBefore(pic,button.firstChild);
    }
    // A shared reading runs inside one temporary dialog. This path never
    // answers a trial, creates a result or saves a bookshelf entry.
    function readTogether(id,opener) {
      var book=trailWorld(id);
      if (!book) return false;
      var room=practiceRoom(opener,book.title,id), body=room.body, slot=-1;
      function readPage(n) {
        var branch=slot<0?'':id+'-'+book.choices[slot][0];
        var text=n===0?book.setup:n===1?book.search+' '+book.turn:n===2?
          book.choices[slot][1]+'. '+book.clue[slot]+' '+book.effects[slot]:book.lastStep+' '+book.finale;
        var line=[book.notice,book.question,book.carry,book.retell][n];
        room.screen('read-together','Read together · '+(n+1)+' of 4 · No score',
          ['The beginning','Choose a path','The clue','The ending'][n],text);
        var picture=buildWorldScene(doc,id,['opening','choice','reply','home'][n],n<2?'':branch,n/3);
        var heading=body.querySelector('h3');
        body.insertBefore(picture,heading);
        var prompt=htmlEl(doc,'p','st-read-prompt',line);
        body.appendChild(prompt);
        var parts=[body.querySelector('.st-practice-instruction'),prompt];
        var voice=htmlEl(doc,'div','st-read-actions'), nav=htmlEl(doc,'div','st-read-actions');
        body.appendChild(voice); body.appendChild(nav);
        var next='st-btn st-btn-primary';
        if (n===1) {
          book.choices.forEach(function(a,i){
            var pick=practiceButton(nav,'read-choice-'+i,a[1],function(){slot=i;readPage(2);},next);
            pathPicture(pick,id,id+'-'+a[0]);
            parts.push(pick);
          });
        } else if (n===3) {
          practiceButton(nav,'read-order','Order the pictures',function(){
            personalPage(room,{world:id,visitorId:'bram',episode:1,custom:true,branchId:branch,
              label:book.choices[slot][1],setup:book.setup,effect:book.effects[slot],title:book.title,
              finale:book.finale,retell:book.retell},function(){readPage(3);},true);
          },next);
          practiceButton(nav,'read-other','Try the other path',function(){slot=1-slot;readPage(2);});
        } else practiceButton(nav,'read-next',n?'See the ending':'Next page',function(){readPage(n+1);},next);
        speakStoryButton(voice,'Hear this page',text+' '+line+(n===1?' '+book.choices.map(function(a){return a[1]+'.';}).join(' '):''),function(){return parts;});
        if (n) practiceButton(voice,'read-back','Previous page',function(){readPage(n-1);});
        var details=htmlEl(doc,'details','st-look-description');
        details.appendChild(htmlEl(doc,'summary','','Picture description'));
        var desc=htmlEl(doc,'p','st-copy',book.scenes[n]);
        details.appendChild(desc);
        speakStoryButton(details,'Hear description',book.scenes[n],desc);
        details.addEventListener('toggle',function(){if(!details.open && details.isConnected) stopKokoroVoice(win);});
        body.appendChild(details);
      }
      readPage(0);
      return true;
    }

    // Keep the same controls mounted so a switch user can step through all nine.
    function browseSettings(opener,usePlace) {
      var places=storySettings(), selected=run.adventure.world || 'village';
      var index=places.findIndex(function(place){ return place.id===selected; });
      var room=practiceRoom(opener,'Choose a setting',selected), body=room.body;
      room.dialog.classList.add('st-browse-room');
      room.screen('setting-preview','One at a time','Browse stories','');
      var heading=body.querySelector('h3'), instruction=body.querySelector('.st-practice-instruction');
      var figure=htmlEl(doc,'div','st-browse-art'), summary=htmlEl(doc,'div','st-browse-intro');
      summary.setAttribute('role','status'); summary.setAttribute('aria-atomic','true');
      body.insertBefore(figure,instruction);
      body.insertBefore(summary,figure);
      summary.appendChild(heading);
      var count=htmlEl(doc,'strong','st-pill');
      summary.insertBefore(count,heading);
      summary.appendChild(instruction);
      var nav=htmlEl(doc,'div','st-browse-nav'), actions=htmlEl(doc,'div','st-browse-actions');
      body.appendChild(nav); body.appendChild(actions);
      practiceButton(nav,'place-previous','Previous',function(){ show(index-1); });
      speakStoryButton(nav,'Hear this choice',function(){
        return places[index].label+'. '+instruction.textContent;
      },function(){return [heading,instruction];});
      practiceButton(nav,'place-next','Next',function(){ show(index+1); });
      var pick=practiceButton(actions,'place-use','Choose',function(){
        var id=places[index].id;
        room.close();
        usePlace(id);
        var go=stage.querySelector('[data-st-action="start-trail"]');
        if (go) go.focus();
      },'st-btn st-btn-primary');
      var read=practiceButton(actions,'place-read','Read together · No score',function(){
        var id=places[index].id;
        room.close(); readTogether(id,opener);
      });
      function show(n) {
        stopKokoroVoice(win);
        index=(n+places.length)%places.length;
        var place=places[index], home=place.id==='village';
        room.dialog.setAttribute('data-st-room-world',place.id);
        var portrait=room.dialog.querySelector('.st-workshop-head .st-setting-portrait');
        portrait.parentNode.replaceChild(buildWorldScene(doc,place.id,'opening','',0,true),portrait);
        count.textContent=(index+1)+' of '+places.length+(place.id===selected?' · Current setting':'');
        heading.textContent=place.label;
        instruction.textContent=run.adventure.setup || place.invitation;
        figure.textContent='';
        figure.appendChild(buildWorldScene(doc,place.id,'opening','',0,home));
        pick.textContent='Choose '+place.label;
        read.hidden=home || !!run.adventure.setup || !!run.adventure.question || !!run.adventure.options || !!run.adventure.finale || !!run.adventure.retell;
        var note=nav.querySelector('.st-story-voice-note');
        if (note) note.remove();
      }
      room.dialog.addEventListener('keydown',function(e){
        if (e.altKey || e.ctrlKey || e.metaKey || e.repeat) return;
        if (e.key==='ArrowLeft' || e.key==='ArrowRight' || e.key==='Home' || e.key==='End') {
          e.preventDefault();
          show(e.key==='Home'?0:e.key==='End'?places.length-1:index+(e.key==='ArrowLeft'?-1:1));
        }
      });
      show(index);
      heading.focus({preventScroll:true});
    }
    function settingPicker() {
      var picker = htmlEl(doc, 'div', 'st-settings');
      var heading = htmlEl(doc, 'div', 'st-settings-head');
      heading.appendChild(htmlEl(doc, 'strong', '', 'Pick a setting'));
      heading.appendChild(htmlEl(doc, 'span', '', 'Same practice in every story'));
      var current=run.adventure.world || 'village', world=trailWorld(current);
      var toggle=practiceButton(heading,'toggle-places','',function(){
        expose(toggle.getAttribute('aria-expanded')!=='true');
      },'st-btn st-places-toggle');
      toggle.appendChild(buildWorldScene(doc,current,'opening','',0,true));
      var name=htmlEl(doc,'b','',world ? world.label : 'Village');
      var caption=htmlEl(doc,'small');
      name.appendChild(caption);
      toggle.appendChild(name);
      var browse=practiceButton(heading,'browse-places','Browse & listen',function(btn){
        browseSettings(btn,usePlace);
      },'st-btn st-browse-btn');
      browse.setAttribute('aria-haspopup','dialog');
      browse.setAttribute('aria-label','Browse & listen. One setting at a time.');
      picker.appendChild(heading);
      var list = htmlEl(doc, 'div', 'st-settings-list');
      list.setAttribute('role', 'group');
      list.setAttribute('aria-label', 'Pick a story setting');
      list.id='st-places-'+mountId;
      toggle.setAttribute('aria-controls',list.id);
      function expose(open) {
        placesExpanded=open;
        toggle.setAttribute('aria-expanded',String(open));
        picker.setAttribute('data-st-places-open',String(open));
        caption.textContent=open ? 'Hide choices' : 'Change setting';
      }
      function usePlace(id) {
        var compact=!!toggle.offsetWidth;
        expose(false);
        chooseSetting(id);
        if (compact) {
          var control=stage.querySelector('.st-places-toggle');
          if (control) {
            control.focus({preventScroll:true});
            var box=stage.querySelector('.st-settings');
            if (box && box.scrollIntoView) box.scrollIntoView({block:'start',behavior:'instant'});
          }
        }
      }
      expose(placesExpanded===null ? !run.adventure.world : placesExpanded);
      storySettings().forEach(function (place) {
        var id=place.id, label=place.label;
        var button = htmlEl(doc, 'button', 'st-setting');
        button.type = 'button';
        button.setAttribute('data-st-setting', id);
        button.setAttribute('aria-pressed', String((run.adventure.world || 'village') === id));
        button.appendChild(buildWorldScene(doc,id,'opening','',0,true));
        button.appendChild(htmlEl(doc, 'span', 'st-setting-label', label));
        var check = htmlEl(doc, 'span', 'st-setting-check', '✓');
        check.setAttribute('aria-hidden','true');
        button.appendChild(check);
        button.addEventListener('click', function () { usePlace(id); });
        list.appendChild(button);
      });
      wireRovingArrowKeys(list, '.st-setting', true);
      picker.appendChild(list);
      return picker;
    }
    function buildDailyChecklist() {
      var cozyToday = computeDailyCozyGoals(cottage);
      var cozyCard = htmlEl(doc, 'section', 'st-daily-goals');
      cozyCard.setAttribute('data-st-daily-goals', '1');
      cozyCard.setAttribute('aria-label', 'Daily checklist');
      var cozyHead = htmlEl(doc, 'div', 'st-daily-goals-head');
      cozyHead.appendChild(htmlEl(doc, 'strong', 'st-daily-goals-title', 'Daily checklist (' + cozyToday.doneCount + '/3)'));
      if (cozyToday.complete) {
        var cozyDonePill = htmlEl(doc, 'span', 'st-pill st-daily-complete-pill', '\u2605 Cozy day complete!');
        cozyDonePill.setAttribute('data-st-daily-complete', '1');
        cozyHead.appendChild(cozyDonePill);
      } else {
        cozyHead.appendChild(htmlEl(doc, 'span', 'st-daily-goals-sub', 'Gentle daily check-ins \u2014 no streaks, go at your own pace.'));
      }
      cozyCard.appendChild(cozyHead);
      var cozyRow = htmlEl(doc, 'div', 'st-daily-goals-row');
      var assignedPacket = readingPacketPlan(currentConfig.listening);
      var canListenHome = !options.offlineStudent || isMultiPassageBundle(currentConfig.listening) ||
        !!listeningTask(currentConfig.listening, currentConfig.customPassage, currentConfig.customPassages);
      var gardenDueNow = gardenCount();
      var crossRemain = CROSSOVER_QUESTS.length - (Array.isArray(cottage.crossovers) ? cottage.crossovers.length : 0);
      var listenedDoneIds = (cottage.completedStories || []).filter(function (k) { return k.indexOf('listen:') === 0; }).map(function (k) { return k.slice(7); });
      var earlyDoneCnt = EARLY_READ_IDS.filter(function (id) { return listenedDoneIds.indexOf(id) >= 0; }).length;
      var growDoneCnt = GROWING_READ_IDS.filter(function (id) { return listenedDoneIds.indexOf(id) >= 0; }).length;
      var nextReadBandLbl = earlyDoneCnt < EARLY_READ_IDS.length ? 'Early' : (growDoneCnt < GROWING_READ_IDS.length ? 'Growing' : 'Fluent');
      [
        { key: 'trail', done: cozyToday.trail, label: gardenDueNow > 0 ? ('Review Garden (' + gardenDueNow + ') or Trail') : 'Walk a trail', onClick: function (btn) { if (gardenDueNow > 0) openReviewGarden(btn); else startTrail(); } },
        { key: 'story', done: cozyToday.story, label: canListenHome ? ('Read or listen · ' + (assignedPacket ? assignedPacket.title : nextReadBandLbl)) : 'Read a storybook', onClick: function (btn) { if (canListenHome) openListeningRoom(btn); else openBooks(btn); } },
        { key: 'explore', done: cozyToday.explore, label: crossRemain > 0 ? ('Neighbor Crossover (' + crossRemain + ' left)') : 'Explore map or stars', onClick: function (btn) { if (crossRemain > 0) openCrossoverQuestRoom(btn); else openStargazerDialog(btn); } }
      ].forEach(function (gSpec) {
        var gBtn = htmlEl(doc, 'button', 'st-btn st-daily-goal-btn' + (gSpec.done ? ' is-done' : ''), (gSpec.done ? '\u2713 ' : '\u25cb ') + gSpec.label);
        gBtn.type = 'button';
        gBtn.setAttribute('data-st-daily-goal', gSpec.key);
        gBtn.setAttribute('data-st-done', gSpec.done ? '1' : '0');
        gBtn.addEventListener('click', function () { gSpec.onClick(gBtn); });
        cozyRow.appendChild(gBtn);
      });
      cozyCard.appendChild(cozyRow);
      return cozyCard;
    }

    // A focused download runs as a guest. Pauses live in this tab only.
    // The selected route still uses the same trials, story, hints and result.
    function renderFocusHome() {
      stage.textContent = '';
      var done = !!(completedRun && lastSummary && lastResult && pendingItemId);
      var place = trailWorld(run.adventure.world);
      var plan = done ? completedRun.plan : resolveStoryPlan(run.visitor.id, getVisitorEpisode(run.visitor.id, cottage).episode, run.adventure);
      var panel = htmlEl(doc, 'section', 'st-focus-card');
      var title = htmlEl(doc, 'h2', 'st-title', done ? 'Trail complete' : plan.title);
      title.id = 'st-focus-title-' + mountId;
      panel.setAttribute('aria-labelledby', title.id);
      if (done) title.classList.add('st-quest-ending');
      panel.appendChild(title);
      var picture = done ? endingPicture(completedRun) :
        place ? buildWorldScene(doc, run.adventure.world, 'opening', '', 0) : villagePicture(plan, 'opening', '', 0);
      panel.appendChild(picture);
      var text = done ? ((lastSummary.branchEcho || '') + ' ' + plan.finale).trim() : plan.setup;
      var line = htmlEl(doc, 'p', 'st-copy', text);
      panel.appendChild(line);
      if (text) speakStoryButton(panel, done ? 'Hear the ending' : 'Hear story', text, line);
      var info = done ? 'You earned ' + completedRun.reward.name + '. You finished all three stops.' :
        (run.subject === 'math' ? 'Math' : run.subject === 'vocab' ? 'Word meanings' : 'Word sounds') + ' · 3 stops';
      panel.appendChild(htmlEl(doc, 'p', 'st-copy st-focus-info', info));
      var actions = htmlEl(doc, 'div', 'st-btn-row');
      var status = htmlEl(doc, 'p', 'st-copy');
      status.setAttribute('role', 'status');
      if (done && typeof options.onExportResult === 'function') {
        var result = htmlEl(doc, 'button', 'st-btn st-btn-primary', 'Save my results');
        result.type = 'button';
        result.setAttribute('data-st-action', 'export-result');
        result.addEventListener('click', function () {
          options.onExportResult(lastResult, completedRun, function (msg) { status.textContent = msg; });
        });
        actions.appendChild(result);
      }
      var here = !done && pauses.find(matchingPause);
      if (here) resumeButton(actions, here, true);
      var start = htmlEl(doc, 'button', done || here ? 'st-btn' : 'st-btn st-btn-primary',
        done ? 'Play again' : here ? 'Start over' : 'Start trail');
      start.type = 'button';
      start.setAttribute('data-st-action', 'start-trail');
      start.addEventListener('click', function () {
        if (here && !start.hasAttribute('data-st-confirm')) {
          start.setAttribute('data-st-confirm', '1');
          start.textContent = 'Replace my saved place';
          return;
        }
        if (done) {
          cottage = normalizeCottageObj(null);
          pendingItemId = ''; pendingMeta = null; completedRun = null; lastSummary = null; lastResult = null;
          run = createStoryRun(currentConfig);
        }
        startTrail();
      });
      actions.appendChild(start);
      panel.appendChild(actions);
      panel.appendChild(status);
      panel.appendChild(htmlEl(doc, 'p', 'st-copy st-focus-note', done ?
        'Save your results before you play again or close this tab.' :
        'You can pause and come back while this tab stays open.'));
      stage.appendChild(panel);
    }

    function renderCottage() {
      if (focusTrail) { renderFocusHome(); return; }
      if (readerOnly) {
        stage.textContent = '';
        renderPacketShelf();
        return;
      }
      renderFullCottage();
    }
    function renderFullCottage() {
      if (stage.querySelector('[data-st-cottage-line].st-audio-playing')) stopKokoroVoice(win);
      var wasCustomizing = stage.querySelector('.st-custom-drawer[open]');
      var wasExploring = !!stage.querySelector('.st-explore[open]');
      stage.textContent = '';
      var porchOpen = isPorchUnlocked(cottage) || (pendingItemId && ITEM_BY_ID[pendingItemId] && ITEM_BY_ID[pendingItemId].room === 'porch');
      var obsOpen = isObservatoryUnlocked(cottage) || (pendingItemId && ITEM_BY_ID[pendingItemId] && ITEM_BY_ID[pendingItemId].room === 'observatory');
      var indoorCount = countPlacedInRoom(cottage.placed, 'cottage'), porchCount = countPlacedInRoom(cottage.placed, 'porch'), obsCount = countPlacedInRoom(cottage.placed, 'observatory');
      var totalCount = indoorCount + porchCount + obsCount;
      var roomLabel = activeRoom === 'observatory' ? 'Attic Observatory' : (activeRoom === 'porch' ? 'Front Porch & Garden' : "Wordwright's Cottage");

      var header = htmlEl(doc, 'div', 'st-cottage-header');
      var packetPlan = readingPacketPlan(currentConfig.listening);
      var directStart = !pendingItemId && !packetPlan;
      // A saved ending can belong to a different setting from the launch link.
      var endingId=pendingItemId && completedRun && completedRun.adventure.world;
      var world = trailWorld(pendingItemId && completedRun ? endingId : run.adventure.world);
      var finale, storyActions, endingVoice;
      if (endingId && world && lastSummary) {
        header.classList.add('st-story-finish');
        finale=htmlEl(doc,'div','st-finale');
        finale.appendChild(htmlEl(doc,'span','st-pill',world.label+' · Trail complete'));
        finale.appendChild(htmlEl(doc,'h2','st-title',world.title));
        storyActions=htmlEl(doc,'div','st-btn-row st-finale-actions');
      }
      if (!pendingItemId) {
        stage.appendChild(settingPicker());
        header.classList.add('st-start-card');
      }
      var compObj = COMPANION_BY_ID[cottage.companion] || COMPANIONS[0];
      function readCottageLine(kind) {
        var btn = stage.querySelector('[data-st-cottage-line="' + kind + '"]');
        if (btn && udl.readAloud && !quietAudio()) btn.click();
        else maybeChime('step');
      }
      function greetCompanion() {
        var weatherLine = getCompanionWeatherQuip(cottage.companion, activeWeather().id);
        var list = [weatherLine].concat(COMPANION_QUIPS[cottage.companion] || COMPANION_QUIPS.pip);
        companionQuipIdx = (companionQuipIdx + 1) % list.length;
        companionQuipText = list[companionQuipIdx];
        companionHopPending = true;
        announce(compObj.name + ' says: ' + companionQuipText);
        render();
        readCottageLine('greeting');
      }
      var fieldNotes = run.adventure.style === 'field';
      var observation = fieldNotes && !world && !pendingItemId && htmlEl(doc, 'div', 'st-field-observation');
      var greetBtn = htmlEl(doc, 'button', 'st-companion-greet-btn' + (companionHopPending ? ' st-companion-hop' : ''));
      greetBtn.type = 'button';
      greetBtn.setAttribute('data-st-companion-greet', '1');
      if (pendingItemId && completedRun) {
        var replayEp = completedRun.episodeInfo || getVisitorEpisode(completedRun.visitor && completedRun.visitor.id, cottage);
        greetBtn.classList.add('st-ending-panel');
        greetBtn.setAttribute('aria-label', 'Replay the ending of ' + (completedRun.plan && completedRun.plan.title || replayEp.title));
        greetBtn.appendChild(endingPicture(completedRun));
        greetBtn.appendChild(htmlEl(doc, 'span', 'st-greet-tag', 'Replay ending'));
        greetBtn.addEventListener('click', function () {
          greetBtn.replaceChild(endingPicture(completedRun), greetBtn.firstChild);
          var line = (lastSummary && lastSummary.branchEcho || '') + ' ' + (completedRun.plan ? completedRun.plan.finale : replayEp.ending);
          announce(line);
          if (udl.readAloud && !quietAudio()) {
            if (endingVoice) {
              stopKokoroVoice(win);
              endingVoice.click();
            } else speakPromptOrFeedback(line);
          } else maybeChime('complete');
        });
      } else {
        var inspect = world ? 'Look closer' : run.visitor.id === 'mina' ? 'Inspect the pier' : 'Study the scene';
        greetBtn.setAttribute('aria-label', world || observation ? inspect : 'Say hello to ' + compObj.name);
        if (world) {
          greetBtn.appendChild(buildWorldScene(doc,run.adventure.world,'opening','',0));
        } else if (run.visitor.id === 'mina') {
          greetBtn.appendChild(harborPicture('fog', '', getVisitorEpisode('mina', cottage).episode));
        } else {
          var firstPlan = resolveStoryPlan(run.visitor.id,getVisitorEpisode(run.visitor.id,cottage).episode,run.adventure);
          greetBtn.appendChild(villagePicture(firstPlan,'opening','',0));
        }
        var tag = htmlEl(doc, 'span', 'st-greet-tag', world || observation ? inspect : 'Say hello to ' + compObj.name.split(' ')[0]);
        greetBtn.appendChild(tag);
        if (world) {
          var magnify=svgEl(doc,'svg',{viewBox:'0 0 24 24','aria-hidden':'true',focusable:'false'});
          magnify.appendChild(svgEl(doc,'path',{d:'M17 10A7 7 0 1 1 3 10A7 7 0 0 1 17 10M15 15L21 21M7 10H13M10 7V13',fill:'none',stroke:'currentColor','stroke-width':2.3,'stroke-linecap':'round'}));
          tag.insertBefore(magnify,tag.firstChild);
          greetBtn.setAttribute('aria-haspopup','dialog');
          greetBtn.addEventListener('click',function () { inspectOpening(greetBtn,run.adventure.world); });
        } else if (observation) {
          var setting = greetBtn.firstChild.getAttribute('aria-label') || '';
          var fieldQuestion = firstPlan && villageChapter(firstPlan) ? villageChapter(firstPlan).notice : 'What detail could help you decide what to do next?';
          if (run.visitor.id === 'mina' && !run.adventure.setup && !run.adventure.question) {
            fieldQuestion = [
              'What might the captain hear more easily than see in this weather?',
              'Why would a bell beside the rocks be a problem for the captain?',
              'What might happen if the first two boats formed a pair?'
            ][getVisitorEpisode('mina', cottage).episode - 1];
          }
          observation.hidden = true;
          observation.appendChild(htmlEl(doc, 'strong', '', 'Observation'));
          observation.appendChild(htmlEl(doc, 'p', 'st-copy', (setting ? setting + ' ' : '') + fieldQuestion));
          greetBtn.setAttribute('aria-expanded', 'false');
          greetBtn.addEventListener('click', function () {
            observation.hidden = !observation.hidden;
            greetBtn.setAttribute('aria-expanded', String(!observation.hidden));
            tag.textContent = observation.hidden ? inspect : 'Close field notes';
            greetBtn.setAttribute('aria-label', tag.textContent);
            if (!observation.hidden) announce(observation.lastChild.textContent);
          });
        } else greetBtn.addEventListener('click', greetCompanion);
      }
      if (greetBtn.querySelector('.st-mina-harbor, .st-village-scene, .st-expedition')) header.classList.add('st-harbor-cover');
      header.appendChild(greetBtn);
      var bubble = htmlEl(doc, 'div', 'st-speech');
      var homeCrest = buildCompanionPortraitFrameSvg(doc, cottage.companion);
      if (homeCrest) bubble.appendChild(homeCrest);
      var chapter = getCottageChapter(cottage);
      var chPill = htmlEl(doc, 'span', 'st-pill st-chapter-pill', fieldNotes ? 'Field notebook · Day ' + cottage.day : chapter.title);
      chPill.setAttribute('data-st-chapter', String(chapter.num));
      if (!world) bubble.appendChild(chPill);
      else if (pendingItemId && !finale) bubble.appendChild(htmlEl(doc, 'span', 'st-pill', world.title));
      var curSeason = activeSeason();
      var seasonBadge = htmlEl(doc, 'span', 'st-pill st-season-pill', curSeason.icon + ' ' + curSeason.label + ' · ' + curSeason.keepsake);
      seasonBadge.setAttribute('data-st-season-banner', curSeason.id);
      seasonBadge.title = curSeason.tagline;
      if (pendingItemId && !world) bubble.appendChild(seasonBadge);
      if (!pendingItemId) {
        var tasks = run.scenes.reduce(function (sum,scene) { return sum + scene.trials.length; },0);
        var lessonCount = htmlEl(doc, 'span', 'st-setting-count',
          run.scenes.length + ' stops · ' + tasks + (tasks === 1 ? ' question' : ' questions'));
        if (!directStart) { lessonCount.classList.add('st-pill'); bubble.appendChild(lessonCount); }
      }
      bubble.appendChild(htmlEl(doc, finale ? 'h3' : 'h2', 'st-title', pendingItemId ? ('You earned the ' + ITEM_BY_ID[pendingItemId].name) : world ? world.title : (run.title || roomLabel)));
      var goalText = htmlEl(doc, 'p', 'st-copy st-lesson-goal', pendingItemId ? ('Choose the highlighted ' + ZONE_BY_ID[ITEM_BY_ID[pendingItemId].zone].label + ' spot or use the button below.') : run.goal);
      if (finale) goalText.textContent='Place your keepsake now or save it for later.';
      if (!directStart && (!world || pendingItemId)) bubble.appendChild(goalText);
      if (observation) bubble.appendChild(observation);
      if (!pendingItemId && companionQuipText) {
        var qEl = htmlEl(doc, 'p', 'st-companion-quip', compObj.name.split(' ')[0] + ': "' + companionQuipText + '"');
        qEl.setAttribute('data-st-companion-quip', '1');
        bubble.appendChild(qEl);
        if (COMPANION_LINE_KEYS[companionQuipText]) {
          speakStoryButton(bubble, 'Hear greeting', companionQuipText, qEl).setAttribute('data-st-cottage-line', 'greeting');
        }
      }
      if (!pendingItemId) {
        var homeValleyHit = lookupLivingValleyContinuity(cottage, run.visitor && run.visitor.id, '');
        if (homeValleyHit) {
          var homeEchoRow = htmlEl(doc, 'div', 'st-valley-echo-row');
          var homeEchoEl = htmlEl(doc, 'p', 'st-valley-echo', homeValleyHit.text);
          homeEchoEl.setAttribute('data-st-valley-echo', '1');
          homeEchoRow.appendChild(homeEchoEl);
          var homeEchoBtn = htmlEl(doc, 'button', 'st-audio-btn st-valley-echo-btn', 'Hear echo');
          homeEchoBtn.type = 'button';
          homeEchoBtn.setAttribute('data-st-hear-valley-echo', homeValleyHit.key);
          homeEchoBtn.setAttribute('aria-label', 'Hear valley note');
          homeEchoBtn.addEventListener('click', function () {
            if (homeEchoBtn.classList.contains('st-audio-playing')) { stopKokoroVoice(win); return; }
            playCompanionClip('valley:' + homeValleyHit.key, homeValleyHit.text, homeEchoBtn, true);
          });
          homeEchoRow.appendChild(homeEchoBtn);
          bubble.appendChild(homeEchoRow);
        }
      }
      if (!pendingItemId) appendBilingual(bubble, 'greet');
      if (!pendingItemId && run.visitor) {
        var vRow = htmlEl(doc, 'div', 'st-visitor-row');
        var vBtn = htmlEl(doc, 'button', 'st-visitor-btn');
        vBtn.type = 'button';
        vBtn.setAttribute('data-st-visitor-greet', '1');
        vBtn.setAttribute('aria-pressed', visitorTipVisible ? 'true' : 'false');
        vBtn.setAttribute('aria-label', 'Show a trail tip from ' + run.visitor.name);
        vBtn.appendChild(buildVisitorSvg(doc, run.visitor.id));
        var vTipPack = VISITOR_TIPS[run.visitor.id] || VISITOR_TIPS.oren;
        var vTipText = vTipPack[run.subject] || vTipPack.phonics;
        vBtn.addEventListener('click', function () {
          visitorTipVisible = !visitorTipVisible;
          if (visitorTipVisible) {
            announce(run.visitor.name + ' tip: ' + vTipText);
          } else {
            stopKokoroVoice(win);
          }
          render();
          var vRef = stage.querySelector('[data-st-visitor-greet="1"]');
          if (visitorTipVisible) readCottageLine('tip');
          if (vRef && typeof vRef.focus === 'function') vRef.focus();
        });
        if (!world) vRow.appendChild(vBtn);
        var vCopy = htmlEl(doc, 'div', 'st-visitor-copy');
        var vEp = getVisitorEpisode(run.visitor.id, cottage);
        if (vEp.episode > 1 && !world) {
          var epBadge = htmlEl(doc, 'span', 'st-episode-pill', 'Episode ' + vEp.episode + ' \u00b7 ' + vEp.title);
          epBadge.setAttribute('data-st-visitor-episode', String(vEp.episode));
          vCopy.appendChild(epBadge);
        }
        var visitorNote = htmlEl(doc, 'p', 'st-visitor-note');
        if (!world && run.visitor.id !== 'mina' && !run.adventure.setup) visitorNote.appendChild(htmlEl(doc, 'strong', '', run.visitor.name + ' · '));
        var visitorPlan = resolveStoryPlan(run.visitor.id, vEp.episode, run.adventure);
        applyEpisode(run, vEp, visitorPlan);
        visitorNote.appendChild(doc.createTextNode(visitorPlan.setup));
        vCopy.appendChild(visitorNote);
        var memoryText = world ? '' : lastVisitText(run.visitor.id);
        if (memoryText) vCopy.appendChild(htmlEl(doc, 'p', 'st-neighbor-memory', memoryText));
        speakStoryButton(vCopy, 'Hear the mission', visitorPlan.setup + ' ' + memoryText);
        var keepNote = getVisitorKeepsakeNote(run.visitor.id, cottage);
        if (!world && keepNote && !memoryText) {
          var knEl = htmlEl(doc, 'p', 'st-visitor-keepsake', keepNote);
          knEl.setAttribute('data-st-visitor-keepsake', run.visitor.id);
          vCopy.appendChild(knEl);
        }
        if (visitorTipVisible) {
          var vTipEl = htmlEl(doc, 'p', 'st-visitor-tip', run.visitor.name.split(' ')[0] + '\'s tip: ' + vTipText);
          vTipEl.setAttribute('data-st-visitor-tip', '1');
          vCopy.appendChild(vTipEl);
          speakStoryButton(vCopy, 'Hear tip', vTipText, vTipEl).setAttribute('data-st-cottage-line', 'tip');
        }
        vRow.appendChild(vCopy);
        bubble.appendChild(vRow);
      }
      if (world && !pendingItemId && !directStart) {
        if (run.title) goalText.insertBefore(htmlEl(doc,'strong','',run.title + ' · '),goalText.firstChild);
        bubble.appendChild(goalText);
      }
      if (lastSummary) {
        var canExport=!!lastResult && typeof options.onExportResult==='function';
        var sumStop3 = stop3Copy(completedRun || run);
        var sumBox = htmlEl(doc, 'div', 'st-errand-summary');
        sumBox.setAttribute('data-st-errand-summary', '1');
        if (pendingItemId && ITEM_BY_ID[pendingItemId]) sumBox.appendChild(buildCharmSvg(doc, ITEM_BY_ID[pendingItemId].charm, 26));
        var ribbonTxt = (lastSummary.independentCount === lastSummary.totalCount && lastSummary.totalCount > 0)
          ? '100% First-Try Star'
          : (lastSummary.missedWords.length ? sumStop3.rematchRibbon : 'Trail Complete');
        var ribbonEl = htmlEl(doc, 'span', 'st-badge-chip st-badge-chip-earned st-summary-ribbon', ribbonTxt);
        ribbonEl.setAttribute('data-st-summary-ribbon', '1');
        sumBox.appendChild(ribbonEl);
        if (pendingItemId && completedRun) {
          var endEp = completedRun.episodeInfo || getVisitorEpisode(completedRun.visitor && completedRun.visitor.id, cottage);
          var endLine = endEp.episode === 1 && trailStory(completedRun).endingsByStop3 && trailStory(completedRun).endingsByStop3[completedRun.route[2]]
            ? trailStory(completedRun).endingsByStop3[completedRun.route[2]]
            : endEp.ending;
          if (completedRun.plan) endLine = completedRun.plan.finale;
          if (lastSummary.branchEcho) endLine = lastSummary.branchEcho + ' ' + endLine;
          (finale || sumBox).appendChild(htmlEl(doc, 'p', 'st-quest-ending', endLine));
          endingVoice = speakStoryButton(storyActions || sumBox, 'Hear the ending', endLine);
          endingVoice.setAttribute('data-st-cottage-line', 'ending');
          if (finale) {
            finale.appendChild(storyActions);
            header.appendChild(finale);
          }
        }
        var recapText = lastSummary.recap;
        if (recapText) {
          var recapEl = htmlEl(doc, 'p', 'st-recap-story', recapText);
          recapEl.setAttribute('data-st-recap-story', '1');
          sumBox.appendChild(recapEl);
        }
        if (completedRun) {
          var dispatch = buildFieldDispatch(completedRun);
          if (dispatch && dispatch.lines.length >= 2) {
            var dispCard = htmlEl(doc, 'section', 'st-field-dispatch');
            dispCard.setAttribute('data-st-field-dispatch', '1');
            dispCard.setAttribute('aria-label', dispatch.title);
            dispCard.appendChild(htmlEl(doc, 'h3', 'st-title', dispatch.title));
            dispCard.appendChild(htmlEl(doc, 'p', 'st-copy', dispatch.subtitle));
            var dispLineEls = [];
            var dispWordBtns = [];
            var breakdownBox = htmlEl(doc, 'div', 'st-dispatch-breakdown');
            breakdownBox.setAttribute('data-st-dispatch-breakdown', '1');
            breakdownBox.setAttribute('role', 'region');
            breakdownBox.setAttribute('aria-label', 'Word sound breakdown');
            breakdownBox.hidden = true;
            function openWordBreakdown(wordStr, triggerBtn) {
              var wClean = cleanStr(wordStr, 32);
              var wLow = wClean.toLowerCase();
              if (!wLow) return;
              var sameOpen = !breakdownBox.hidden && breakdownBox.getAttribute('data-st-breakdown-word') === wLow;
              dispWordBtns.forEach(function (wb) {
                wb.setAttribute('aria-expanded', String(!sameOpen && wb === triggerBtn));
              });
              if (sameOpen) {
                breakdownBox.hidden = true;
                breakdownBox.removeAttribute('data-st-breakdown-word');
                breakdownBox.textContent = '';
                return;
              }
              breakdownBox.hidden = false;
              breakdownBox.setAttribute('data-st-breakdown-word', wLow);
              breakdownBox.textContent = '';
              var bdHead = htmlEl(doc, 'div', 'st-btn-row');
              bdHead.appendChild(htmlEl(doc, 'strong', '', 'Word check: ' + wClean));
              var bdClose = htmlEl(doc, 'button', 'st-btn', 'Close');
              bdClose.type = 'button';
              bdClose.setAttribute('data-st-breakdown-close', '1');
              bdClose.addEventListener('click', function () {
                breakdownBox.hidden = true;
                breakdownBox.removeAttribute('data-st-breakdown-word');
                dispWordBtns.forEach(function (wb) { wb.setAttribute('aria-expanded', 'false'); });
                if (triggerBtn && typeof triggerBtn.focus === 'function') triggerBtn.focus();
              });
              bdHead.appendChild(bdClose);
              breakdownBox.appendChild(bdHead);
              if (soundTiles(wLow).length) {
                breakdownBox.appendChild(buildSoundBoxesEl(doc, wLow, 'solved', -1, playPhonemeTile, playPhonemeWave));
              }
              var bdSyls = getWordSyllables(wLow);
              if (Array.isArray(bdSyls) && bdSyls.length >= 2) {
                var sylNote = htmlEl(doc, 'p', 'st-copy', 'Syllables: ' + bdSyls.join(' \u00b7 '));
                sylNote.setAttribute('data-st-dispatch-syllables', bdSyls.join('-'));
                breakdownBox.appendChild(sylNote);
              }
              if (VOCAB_BY_WORD[wLow] && VOCAB_BY_WORD[wLow].def) {
                breakdownBox.appendChild(htmlEl(doc, 'p', 'st-copy', 'Meaning: ' + VOCAB_BY_WORD[wLow].def));
              }
              playWordAudio(wClean, '', triggerBtn);
              announce('Word breakdown for ' + wClean + '.');
            }
            dispatch.lines.forEach(function (dLine, lineIdx) {
              var sentRow = htmlEl(doc, 'div', 'st-dispatch-sentence');
              sentRow.setAttribute('data-st-dispatch-sentence', String(lineIdx));
              var pEl = htmlEl(doc, 'p', 'st-dispatch-line');
              pEl.setAttribute('data-st-dispatch-word', dLine.word);
              var escW = dLine.word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
              var reW = new RegExp('\\b(' + escW + ')\\b', 'i');
              var mW = reW.exec(dLine.text);
              if (mW) {
                if (mW.index > 0) pEl.appendChild(doc.createTextNode(dLine.text.slice(0, mW.index)));
                var matchedWord = mW[1];
                var wordBtn = htmlEl(doc, 'button', 'st-dispatch-word-btn');
                wordBtn.type = 'button';
                wordBtn.setAttribute('data-st-dispatch-word', dLine.word);
                wordBtn.setAttribute('aria-expanded', 'false');
                wordBtn.setAttribute('aria-label', 'Hear and break apart ' + matchedWord);
                if (dispatch.subject === 'phonics' && dLine.focusPart && dLine.focusIndex >= 0 && dLine.focusIndex + dLine.focusPart.length <= matchedWord.length && dLine.focusPart.length < matchedWord.length) {
                  if (dLine.focusIndex > 0) wordBtn.appendChild(doc.createTextNode(matchedWord.slice(0, dLine.focusIndex)));
                  wordBtn.appendChild(htmlEl(doc, 'mark', 'st-dispatch-mark', matchedWord.slice(dLine.focusIndex, dLine.focusIndex + dLine.focusPart.length)));
                  if (dLine.focusIndex + dLine.focusPart.length < matchedWord.length) wordBtn.appendChild(doc.createTextNode(matchedWord.slice(dLine.focusIndex + dLine.focusPart.length)));
                } else {
                  wordBtn.appendChild(htmlEl(doc, 'mark', 'st-dispatch-mark', matchedWord));
                }
                wordBtn.addEventListener('click', function () { openWordBreakdown(dLine.word, wordBtn); });
                dispWordBtns.push(wordBtn);
                pEl.appendChild(wordBtn);
                if (mW.index + matchedWord.length < dLine.text.length) pEl.appendChild(doc.createTextNode(dLine.text.slice(mW.index + matchedWord.length)));
              } else {
                pEl.textContent = dLine.text;
              }
              sentRow.appendChild(pEl);
              var hearLineBtn = htmlEl(doc, 'button', 'st-audio-btn', 'Hear line');
              hearLineBtn.type = 'button';
              hearLineBtn.setAttribute('data-st-dispatch-line', String(lineIdx));
              hearLineBtn.setAttribute('aria-label', 'Hear sentence ' + (lineIdx + 1));
              hearLineBtn.addEventListener('click', function () {
                if (hearLineBtn.classList.contains('st-audio-playing')) { stopKokoroVoice(win); return; }
                var doneLn = markPlaying(hearLineBtn);
                var finishedLn = false;
                var finishLn = function () {
                  if (finishedLn) return;
                  finishedLn = true;
                  if (win && win.__stEndStoryVoice === finishLn) win.__stEndStoryVoice = null;
                  popEndSequence(win, finishLn);
                  if (pEl && pEl.classList) pEl.classList.remove('st-line-spoken');
                  hearLineBtn.textContent = 'Hear line';
                  doneLn();
                };
                if (win) win.__stEndStoryVoice = finishLn;
                pushEndSequence(win, finishLn);
                if (pEl && pEl.classList) pEl.classList.add('st-line-spoken');
                hearLineBtn.textContent = 'Stop';
                speakWithHeartFast(dLine.text, finishLn, function () {
                  finishLn();
                  playWordAudio(dLine.word, '', hearLineBtn);
                }, pEl);
              });
              sentRow.appendChild(hearLineBtn);
              dispLineEls.push(pEl);
              dispCard.appendChild(sentRow);
            });
            dispCard.appendChild(breakdownBox);
            var hearDispBtn = htmlEl(doc, 'button', 'st-audio-btn', 'Hear dispatch');
            hearDispBtn.type = 'button';
            hearDispBtn.setAttribute('data-st-hear-dispatch', '1');
            hearDispBtn.addEventListener('click', function () {
              if (hearDispBtn.classList.contains('st-audio-playing')) { stopKokoroVoice(win); return; }
              var doneDisp = markPlaying(hearDispBtn);
              var finishedDisp = false;
              var finishDisp = function () {
                if (finishedDisp) return;
                finishedDisp = true;
                if (win && win.__stEndStoryVoice === finishDisp) win.__stEndStoryVoice = null;
                popEndSequence(win, finishDisp);
                dispLineEls.forEach(function (el) {
                  if (el && el.classList) el.classList.remove('st-line-spoken');
                });
                hearDispBtn.textContent = 'Hear dispatch';
                doneDisp();
              };
              if (win) win.__stEndStoryVoice = finishDisp;
              pushEndSequence(win, finishDisp);
              hearDispBtn.textContent = 'Stop reading';
              speakWithHeartFast(dispatch.fullText, finishDisp, function () {
                finishDisp();
                playCollection(dispatch.words, hearDispBtn);
              }, dispCard);
            });
            dispCard.appendChild(hearDispBtn);
            var prosodyRow = htmlEl(doc, 'div', 'st-dispatch-prosody');
            prosodyRow.setAttribute('role', 'group');
            prosodyRow.setAttribute('aria-label', 'Reading reflection');
            var prosodyStatus = htmlEl(doc, 'p', 'st-copy');
            prosodyStatus.setAttribute('role', 'status');
            prosodyStatus.setAttribute('data-st-prosody-status', '1');
            var smoothBtn = htmlEl(doc, 'button', 'st-btn', 'Read it smoothly!');
            smoothBtn.type = 'button';
            smoothBtn.setAttribute('data-st-prosody', 'smooth');
            smoothBtn.setAttribute('aria-pressed', 'false');
            var trickyBtn = htmlEl(doc, 'button', 'st-btn', 'Practice a tricky word');
            trickyBtn.type = 'button';
            trickyBtn.setAttribute('data-st-prosody', 'tricky');
            trickyBtn.setAttribute('aria-pressed', 'false');
            smoothBtn.addEventListener('click', function () {
              smoothBtn.setAttribute('aria-pressed', 'true');
              trickyBtn.setAttribute('aria-pressed', 'false');
              var msgS = 'Wonderful smooth reading \u2014 your voice carried the dispatch cleanly!';
              prosodyStatus.textContent = msgS;
              maybeChime('step');
              announce(msgS);
            });
            trickyBtn.addEventListener('click', function () {
              trickyBtn.setAttribute('aria-pressed', 'true');
              smoothBtn.setAttribute('aria-pressed', 'false');
              var msgT = 'Great spotting! Tap any highlighted word above to hear its sounds and break it apart.';
              prosodyStatus.textContent = msgT;
              if (breakdownBox.hidden && dispWordBtns.length) {
                openWordBreakdown(dispWordBtns[0].getAttribute('data-st-dispatch-word'), dispWordBtns[0]);
              }
              announce(msgT);
            });
            prosodyRow.appendChild(smoothBtn);
            prosodyRow.appendChild(trickyBtn);
            dispCard.appendChild(prosodyRow);
            dispCard.appendChild(prosodyStatus);
            sumBox.appendChild(dispCard);
          }
        }
        if (canExport) {
          var fileBox=htmlEl(doc,'div','st-btn-row st-result-file');
          var fileHint=htmlEl(doc,'span','','This file has your answers and the name on this lesson. Ask your teacher before sharing.');
          fileHint.id='st-result-hint-'+mountId;
          var expBtn=htmlEl(doc,'button','st-btn','Save results (.json)');
          expBtn.type='button';
          expBtn.setAttribute('data-st-action','save-result');
          expBtn.setAttribute('aria-describedby',fileHint.id);
          var fileStatus=htmlEl(doc,'span','');
          fileStatus.setAttribute('role','status');
          fileStatus.setAttribute('aria-atomic','true');
          expBtn.addEventListener('click',function () {
            fileStatus.textContent='';
            options.onExportResult(lastResult,completedRun,function (msg) { fileStatus.textContent=msg; });
          });
          fileBox.appendChild(expBtn);
          fileBox.appendChild(fileHint);
          fileBox.appendChild(fileStatus);
          sumBox.appendChild(fileBox);
        }
        var celebratedGoal = getTrailGoalMeta(cottage.trailGoal);
        if (celebratedGoal) {
          var goalBanner = htmlEl(doc, 'p', 'st-goal-celebration', '\u2605 Cozy goal: ' + celebratedGoal.label + ' \u2014 ' + celebratedGoal.celebration);
          goalBanner.setAttribute('data-st-goal-celebration', '1');
          goalBanner.setAttribute('data-st-goal-id', celebratedGoal.id);
          sumBox.appendChild(goalBanner);
        }
        var cheerLangs = { es: 1, fr: 1, pt: 1, zh: 1, ar: 1, hi: 1 };
        var homeLangCode = cleanStr(currentConfig.homeLang || '', 8).toLowerCase();
        var trailCheerKey = cheerLangs[homeLangCode] ? ('cheer:lang:' + homeLangCode) : 'cheer:effort:final_stop';
        var trailCheerSlot = htmlEl(doc, 'div', 'st-cheer-slot');
        trailCheerSlot.setAttribute('data-st-cheer-slot', 'trail-done');
        appendCheerHearHook(trailCheerSlot, trailCheerKey, 'Hear cheer');
        sumBox.appendChild(trailCheerSlot);
        if (!isCozyGardenHidden()) {
          var walkInfo = lastSummary.gardenWalk || (cottage.storyGarden && cottage.storyGarden.lastWalkSummary) || { wateredCount: 0, readyToHarvestCount: 0, seedsEarned: [] };
          var readyNoticeCount = getVillageNotices(cottage).filter(function (n) { return n.ready && !n.claimed; }).length;
          var hearthBox = htmlEl(doc, 'section', 'st-hearth-summary');
          hearthBox.setAttribute('data-st-hearth-summary', '1');
          hearthBox.setAttribute('aria-label', 'End-of-walk hearth summary');
          hearthBox.appendChild(htmlEl(doc, 'strong', 'st-hearth-title', 'Fireside Hearth Summary'));
          var hearthStats = htmlEl(doc, 'div', 'st-hearth-stat-row');
          hearthStats.appendChild(htmlEl(doc, 'span', 'st-pill', (walkInfo.wateredCount || 0) + ' plots watered'));
          if ((walkInfo.readyToHarvestCount || 0) > 0) {
            hearthStats.appendChild(htmlEl(doc, 'span', 'st-pill', walkInfo.readyToHarvestCount + ' ready to harvest'));
          }
          if (Array.isArray(walkInfo.seedsEarned) && walkInfo.seedsEarned.length) {
            var earnedNames = walkInfo.seedsEarned.map(function (cid) { return (GARDEN_CROP_BY_ID[cid] && GARDEN_CROP_BY_ID[cid].label) || cid; });
            hearthStats.appendChild(htmlEl(doc, 'span', 'st-pill', '+' + earnedNames.length + ' seed: ' + earnedNames.join(', ')));
          }
          if (readyNoticeCount > 0) {
            hearthStats.appendChild(htmlEl(doc, 'span', 'st-pill', readyNoticeCount + ' notice' + (readyNoticeCount === 1 ? '' : 's') + ' ready'));
          }
          hearthBox.appendChild(hearthStats);
          var hearthActs = htmlEl(doc, 'div', 'st-btn-row');
          var hearthGardenBtn = htmlEl(doc, 'button', 'st-btn', 'Visit Story Garden');
          hearthGardenBtn.type = 'button';
          hearthGardenBtn.setAttribute('data-st-hearth-open-garden', '1');
          hearthGardenBtn.addEventListener('click', function () { openStoryGarden(hearthGardenBtn); });
          hearthActs.appendChild(hearthGardenBtn);
          var hearthNoticeBtn = htmlEl(doc, 'button', 'st-btn', 'Check Notice Board');
          hearthNoticeBtn.type = 'button';
          hearthNoticeBtn.setAttribute('data-st-hearth-open-notices', '1');
          hearthNoticeBtn.addEventListener('click', function () { openNoticeBoard(hearthNoticeBtn); });
          hearthActs.appendChild(hearthNoticeBtn);
          hearthBox.appendChild(hearthActs);
          sumBox.appendChild(hearthBox);
        }
        sumBox.insertBefore(buildStorybookFlourishSvg(doc, 'top'), sumBox.firstChild);
        sumBox.appendChild(buildStorybookFlourishSvg(doc, 'bottom'));
        if (Array.isArray(lastSummary.graduatedWords) && lastSummary.graduatedWords.length) {
          var gradEl = htmlEl(doc, 'span', 'st-badge-chip st-first-try-badge', 'Graduated from tricky words: ' + lastSummary.graduatedWords.slice(0, 6).join(', '));
          gradEl.setAttribute('data-st-graduated-words', '1');
          sumBox.appendChild(gradEl);
        }
        if (Array.isArray(lastSummary.reviewWords) && lastSummary.reviewWords.length) {
          var revHint = htmlEl(doc, 'span', 'st-copy', 'For more practice, choose Explore, then Trail Journal.');
          revHint.setAttribute('data-st-revisit-note', '1');
          sumBox.appendChild(revHint);
        }
        if (!pendingItemId && lastSummary.reviewWords.length) {
          var firmBtn = htmlEl(doc, 'button', 'st-btn', sumStop3.firmUpButtonLabel);
          firmBtn.type = 'button';
          firmBtn.setAttribute('data-st-action', 'practice-firmup');
          firmBtn.addEventListener('click', function () {
            var focus = lastSummary.reviewWords.slice();
            (Array.isArray(run.words) ? run.words : []).forEach(function (w) { if (focus.length < 4 && focus.indexOf(w) < 0) focus.push(w); });
            var firmWords = run.subject === 'vocab' ? hydrateVocabWords(focus, pendingMeta && pendingMeta.vocabNotes) : lessonContent(run.subject, currentConfig.words, focus);
            currentConfig = Object.assign({}, currentConfig, { words: firmWords, seed: 'firmup-' + cottage.day });
            run = createStoryRun(Object.assign({}, currentConfig, { unlockedIds: cottage.unlockedIds, unlockedRooms: cottage.unlockedRooms, previousRoute: cottage.lastRoute }));
            notifyRunChange();
            startTrail();
          });
          sumBox.appendChild(firmBtn);
        }
        var nextSkillStep = computeNextSkillSuggestion(cottage, currentConfig, completedRun || run, {
          summary: lastSummary,
          fixedPath: fixedPath(),
          offlineStudent: !!options.offlineStudent
        });
        if (nextSkillStep) {
          var nextSkillCard = htmlEl(doc, 'section', 'st-next-skill-card');
          nextSkillCard.setAttribute('data-st-next-skill-card', '1');
          nextSkillCard.setAttribute('data-st-next-skill-id', nextSkillStep.id);
          nextSkillCard.setAttribute('aria-label', 'Suggested next skill step');
          nextSkillCard.appendChild(htmlEl(doc, 'strong', 'st-next-skill-title', 'Ready for the next skill step: ' + nextSkillStep.title));
          nextSkillCard.appendChild(htmlEl(doc, 'p', 'st-copy', nextSkillStep.reason));
          var nextSkillBtn = htmlEl(doc, 'button', 'st-btn st-btn-primary st-next-skill-btn', 'Try ' + nextSkillStep.title);
          nextSkillBtn.type = 'button';
          nextSkillBtn.setAttribute('data-st-action', 'launch-next-skill');
          nextSkillBtn.addEventListener('click', function () {
            currentConfig = Object.assign({}, currentConfig, {
              subject: nextSkillStep.subject,
              title: nextSkillStep.title,
              words: nextSkillStep.words,
              seed: 'next-' + nextSkillStep.id + '-' + cottage.day
            });
            delete currentConfig.items;
            run = createStoryRun(Object.assign({}, currentConfig, { unlockedIds: cottage.unlockedIds, unlockedRooms: cottage.unlockedRooms, previousRoute: cottage.lastRoute }));
            notifyRunChange();
            startTrail();
          });
          nextSkillCard.appendChild(nextSkillBtn);
          sumBox.appendChild(nextSkillCard);
        }
        if (completedRun) {
          var practice = transferFor(completedRun);
          var extension = htmlEl(doc, 'details', 'st-transfer');
          extension.setAttribute('data-st-transfer','1');
          extension.appendChild(htmlEl(doc, 'summary', '', 'Try a new example'));
          extension.appendChild(htmlEl(doc, 'p', '', practice.prompt));
          var explanation = htmlEl(doc, 'details', 'st-check-work');
          explanation.appendChild(htmlEl(doc, 'summary', '', 'Check your thinking'));
          explanation.appendChild(htmlEl(doc, 'p', '', practice.explanation));
          extension.appendChild(explanation);
          sumBox.appendChild(extension);
        }
        var summaryFold;
        if (finale) {
          summaryFold=htmlEl(doc,'details','st-finish-practice');
          summaryFold.appendChild(htmlEl(doc,'summary','','Review practice'+(canExport?' and save results':'')));
          summaryFold.appendChild(sumBox);
        } else bubble.appendChild(sumBox);
      }
      if (pendingItemId && completedRun && Array.isArray(completedRun.rewardOptions) && completedRun.rewardOptions.length >= 2) {
        var kSwitch = htmlEl(doc, 'div', 'st-keepsake-switch');
        kSwitch.setAttribute('data-st-keepsake-switch', '1');
        kSwitch.setAttribute('role', 'group');
        kSwitch.setAttribute('aria-label', 'Choose which earned blueprint to place');
        kSwitch.appendChild(htmlEl(doc, 'span', 'st-custom-label', 'Choose your earned keepsake:'));
        completedRun.rewardOptions.forEach(function (opt) {
          var kBtn = htmlEl(doc, 'button', 'st-keepsake-opt', opt.name + ' (' + ZONE_BY_ID[opt.zone].label + ')');
          kBtn.type = 'button';
          kBtn.setAttribute('data-st-keepsake-opt', opt.id);
          kBtn.setAttribute('aria-pressed', pendingItemId === opt.id ? 'true' : 'false');
          kBtn.addEventListener('click', function () {
            if (pendingItemId === opt.id) return;
            pendingItemId = opt.id;
            completedRun.reward = opt;
            if (cottage.earned) {
              cottage.earned.itemId = opt.id;
              var earnedEntry = cottage.log.find(function (e) { return e.sessionId === cottage.earned.sessionId; });
              if (earnedEntry) earnedEntry.itemName = opt.name;
              saveProfile();
            }
            activeRoom = opt.room || 'cottage';
            if (lastSummary) lastSummary.recap = buildErrandStoryRecap(lastSummary, completedRun, cottage);
            maybeChime('step');
            announce('Switched keepsake to ' + opt.name + ' for the ' + ZONE_BY_ID[opt.zone].label + '.');
            render();
            var kRef = stage.querySelector('[data-st-keepsake-opt="' + opt.id + '"]');
            if (kRef && typeof kRef.focus === 'function') kRef.focus();
          });
          kSwitch.appendChild(kBtn);
        });
        wireRovingArrowKeys(kSwitch, '.st-keepsake-opt');
        bubble.appendChild(kSwitch);
      }
      var actions = htmlEl(doc, 'div', 'st-btn-row st-journey-actions');
      var launchActions = actions;
      if (directStart) {
        // Lead with the actual lesson. A setting change should never obscure
        // the teacher's goal or require a new choice before starting.
        var launch = htmlEl(doc, 'section', 'st-packet-launch st-lesson-launch');
        launch.setAttribute('data-st-lesson-launch', '1');
        var intro = htmlEl(doc, 'div');
        var topic = run.subject === 'math' ? 'Math' : run.subject === 'vocab' ? 'Vocabulary' : 'Phonics';
        intro.appendChild(htmlEl(doc, 'strong', 'st-packet-position', topic + ' · '));
        intro.appendChild(lessonCount);
        intro.appendChild(htmlEl(doc, 'h2', '', run.title || topic + ' practice'));
        intro.appendChild(goalText);
        launch.appendChild(intro);
        launchActions = htmlEl(doc, 'div', 'st-btn-row st-journey-actions');
        launch.appendChild(launchActions);
        stage.insertBefore(launch, stage.firstChild);
      }
      var explore = htmlEl(doc, 'details', 'st-explore');
      explore.setAttribute('data-st-explore', '1');
      explore.open = cottage.homeFocused ? (showAlbum || showJournal || !!wasCustomizing) : (wasExploring || showAlbum || showJournal || !!wasCustomizing);
      explore.appendChild(htmlEl(doc, 'summary', '', 'Explore · garden, workbench, books and map'));
      if (pendingItemId && world) { explore.appendChild(chPill); explore.appendChild(seasonBadge); }
      if (!pendingItemId && !world) explore.appendChild(seasonBadge);
      var ctaRow = htmlEl(doc, 'div', 'st-btn-row st-explore-actions');
      var moreRoomsTray = htmlEl(doc, 'details', 'st-more-rooms-tray');
      moreRoomsTray.setAttribute('data-st-more-rooms', '1');
      var moreRoomsSummary = htmlEl(doc, 'summary', 'st-more-rooms-summary', 'More cottage rooms & keepsakes \u25be');
      moreRoomsSummary.setAttribute('data-st-more-rooms-toggle', '1');
      moreRoomsTray.appendChild(moreRoomsSummary);
      var moreRoomsBtns = htmlEl(doc, 'div', 'st-btn-row st-more-rooms-btns');
      moreRoomsTray.appendChild(moreRoomsBtns);
      function practiceDoor(parent, id, text, open) {
        var btn = htmlEl(doc, 'button', 'st-btn st-room-door', text);
        btn.type = 'button'; btn.setAttribute('data-st-action', id); btn.setAttribute('aria-haspopup', 'dialog');
        btn.addEventListener('click', function () { open(btn); });
        parent.appendChild(btn);
      }
      practiceDoor(ctaRow, 'review-garden', gardenButtonText(), openReviewGarden);
      practiceDoor(moreRoomsBtns, 'workbench', run.phrases.length ? 'Build my phrases' : 'Workbench', openWorkbench);
      practiceDoor(moreRoomsBtns, 'discovery-stars', 'Observatory', openStargazerDialog);
      if (!pendingItemId) {
        if (cottage.earned) {
          var earlier = htmlEl(doc, 'button', 'st-btn', 'Previous ending · ' + cottage.earned.title);
          earlier.setAttribute('data-st-action', 'previous-ending'); earlier.type = 'button';
          earlier.addEventListener('click', function () { recoverEarnedTrail(true); render(); });
          ctaRow.appendChild(earlier);
        }
        var here = pauses.find(matchingPause);
        if (here) resumeButton(launchActions, here, true);
        var goBtn = htmlEl(doc, 'button', here ? 'st-btn' : 'st-btn st-btn-primary', here ? 'Start over' : "Start today’s trail");
        goBtn.type = 'button'; goBtn.setAttribute('data-st-action', 'start-trail');
        goBtn.addEventListener('click', function () {
          if (here && !goBtn.hasAttribute('data-st-confirm')) {
            goBtn.setAttribute('data-st-confirm', '1'); goBtn.textContent = 'Replace my saved place'; return;
          }
          startTrail();
        });
        launchActions.appendChild(goBtn);
        if (world && !here) {
          var artId=run.adventure.world;
          practiceDoor(actions, 'make-start', WORLD_STUDIOS[artId].action, function (button) {
            openWorldStudio(button,artId);
          });
        }
        if (!world && !here && !cottage.earned && !options.offlineStudent && typeof options.onFerryLesson === 'function') {
          var fresh = !currentConfig.story && !lastSummary && options.showFerryLessons && options.showFerryLessons(run);
          if (fresh || options.showVillageLessons && options.showVillageLessons(run)) practiceDoor(actions,'village-lessons','Meet the neighbors',openVillageLessons);
          if (fresh) practiceDoor(actions, 'ferry-lessons', 'Mina’s ferry', openFerryLessons);
        }
        if (gardenCount()) actions.appendChild(ctaRow.querySelector('[data-st-action="review-garden"]'));
        if (run.phrases.length) actions.appendChild(moreRoomsBtns.querySelector('[data-st-action="workbench"]'));
        var otherPauses = pauses.filter(function (p) { return p !== here; });
        if (otherPauses.length && !options.offlineStudent) {
          var paused = htmlEl(doc, 'details', 'st-paused');
          paused.appendChild(htmlEl(doc, 'summary', '', 'Other paused trails (' + otherPauses.length + ')'));
          otherPauses.forEach(function (p) { resumeButton(paused, p, false); });
          ctaRow.appendChild(paused);
        }
      } else {
        var tItem = ITEM_BY_ID[pendingItemId];
        var placeQuick = htmlEl(doc, 'button', 'st-btn st-btn-primary', 'Place at the ' + ZONE_BY_ID[tItem.zone].label);
        placeQuick.type = 'button'; placeQuick.setAttribute('data-st-action', 'place-pending'); placeQuick.addEventListener('click', function () { placePendingItem(tItem.zone); }); actions.appendChild(placeQuick);
        var keep = htmlEl(doc, 'button', 'st-btn', 'Decorate later');
        keep.type = 'button'; keep.setAttribute('data-st-action', 'keep-in-album');
        keep.addEventListener('click', function () { placePendingItem(''); }); actions.appendChild(keep);
      }
      if (completedRun) {
        var myPage = pendingMeta && pendingMeta.page || savedStory(completedRun.visitor.id, completedRun.episodeInfo && completedRun.episodeInfo.episode);
        var ownWorld = myPage && trailWorld(myPage.world);
        var storyBtn = htmlEl(doc, 'button', 'st-btn st-read-errand', ownWorld ? 'Retell my story' : 'Read the story');
        storyBtn.type = 'button'; storyBtn.setAttribute('data-st-action', 'read-story');
        storyBtn.setAttribute('aria-haspopup','dialog');
        storyBtn.addEventListener('click', function () {
          if (ownWorld) openMyStory(storyBtn,myPage);
          else openStoryBook(storyBtn, completedRun);
        });
        if (myPage) {
          var mine = htmlEl(doc, 'button', 'st-btn st-open-own', pageName(myPage)); mine.type = 'button';
          mine.setAttribute('data-st-action', 'my-rescue');
          mine.addEventListener('click', function () { openMyStory(mine, myPage); });
          (ownWorld ? ctaRow : actions).appendChild(mine);
        }
        (storyActions || (ownWorld ? ctaRow : actions)).appendChild(storyBtn);
        if (storyActions) {
          var studioBtn=htmlEl(doc,'button','st-btn st-art-door');
          studioBtn.type='button'; studioBtn.setAttribute('data-st-action','make-ending');
          studioBtn.setAttribute('aria-haspopup','dialog');
          studioBtn.appendChild(studioIcon(doc,endingId,1));
          studioBtn.appendChild(htmlEl(doc,'span','',WORLD_STUDIOS[endingId].action));
          studioBtn.addEventListener('click',function () { openWorldStudio(studioBtn,endingId); });
          storyActions.appendChild(studioBtn);
        }
      } else {
        var booksBtn = htmlEl(doc,'button','st-btn st-open-books');
        booksBtn.type = 'button'; booksBtn.setAttribute('data-st-action','bookshelf');
        booksBtn.setAttribute('aria-haspopup','dialog');
        var icon = svgEl(doc,'svg',{viewBox:'0 0 28 24',width:24,height:22,'aria-hidden':'true',focusable:'false'});
        var pen = storyBrush(doc);
        pen.path(icon,'M1 6Q7 5 14 9Q21 5 27 6V22Q19 20 14 23Q9 20 1 22Z','#e7ab49','#704219',1.4);
        pen.path(icon,'M3 2Q10 2 14 6Q18 2 25 2V18Q19 17 14 21Q9 17 3 18ZM14 6V21','#fff7d4','#704219',1.4);
        pen.path(icon,'M6 7L11 9M6 11L11 13M17 9L22 7M17 13L22 11',null,'#20725b',1.6);
        booksBtn.appendChild(icon); booksBtn.appendChild(doc.createTextNode('Storybooks'));
        var bookDoorBadge = htmlEl(doc, 'span', 'st-door-count', '');
        bookDoorBadge.setAttribute('data-st-door-count', 'book');
        bookDoorBadge.hidden = true;
        booksBtn.appendChild(bookDoorBadge);
        booksBtn.addEventListener('click',function () { openBooks(booksBtn); });
        ctaRow.appendChild(booksBtn);
      }
      var soundBooks=soundStorySelection();
      if (soundBooks.length) {
        var assigned=soundBookChoice(currentConfig.soundBook);
        var pencilBtn=htmlEl(doc,'button','st-btn st-pencil-open');
        pencilBtn.type='button';pencilBtn.setAttribute('data-st-action','sound-stories');
        pencilBtn.setAttribute('aria-haspopup','dialog');
        var nib=svgEl(doc,'svg',{viewBox:'0 0 28 28',width:24,height:24,'aria-hidden':'true',focusable:'false'});
        var brush=storyBrush(doc);
        brush.path(nib,'M3 25L5 17L20 2L26 8L11 23Z','#ffbf54','#764521',1.6);
        brush.path(nib,'M5 17L11 23M17 5L23 11M2 26L6 22',null,'#4f351b',1.7);
        brush.path(nib,'M8 19L18 9',null,'#fff2b4',2);
        brush.path(nib,'M5 1L6 5L10 6L6 7L5 11L4 7L0 6L4 5Z','#257b6c');
        pencilBtn.appendChild(nib);
        pencilBtn.appendChild(doc.createTextNode(assigned&&assigned!=='all'?'Sound story · '+SOUND_STORIES[assigned].title:'Sound stories'));
        var soundDoorBadge = htmlEl(doc, 'span', 'st-door-count', '');
        soundDoorBadge.setAttribute('data-st-door-count', 'sound');
        soundDoorBadge.hidden = true;
        pencilBtn.appendChild(soundDoorBadge);
        pencilBtn.addEventListener('click',function () {
          if (assigned&&assigned!=='all') openSoundStory(pencilBtn,assigned);
          else openSoundBooks(pencilBtn);
        });
        (assigned ? actions : ctaRow).appendChild(pencilBtn);
      }
      var journalPanelId = 'st-journal-' + mountId;
      var journalBtn = htmlEl(doc, 'button', 'st-btn', 'Trail Journal (' + cottage.log.length + ')');
      journalBtn.type = 'button'; journalBtn.setAttribute('data-st-action', 'toggle-journal'); journalBtn.setAttribute('aria-expanded', showJournal ? 'true' : 'false');
      if (showJournal) journalBtn.setAttribute('aria-controls', journalPanelId);
      journalBtn.addEventListener('click', function () { showJournal = !showJournal; if (showJournal) showAlbum = false; else showPostcardPreview = false; render(); var jf = stage.querySelector('[data-st-action="toggle-journal"]'); if (jf && typeof jf.focus === 'function') jf.focus(); }); moreRoomsBtns.appendChild(journalBtn);
      var progressBtn = htmlEl(doc, 'button', 'st-btn st-progress-open-btn');
      progressBtn.type = 'button';
      progressBtn.setAttribute('data-st-action', 'open-progress');
      progressBtn.setAttribute('aria-haspopup', 'dialog');
      progressBtn.setAttribute('aria-label', PORTFOLIO_COPY.openBtnAria);
      progressBtn.appendChild(buildPortfolioBadgeSvg(doc));
      progressBtn.appendChild(doc.createTextNode(' ' + PORTFOLIO_COPY.openBtnLabel));
      progressBtn.addEventListener('click', function () { openProgressPortfolioDialog(progressBtn); });
      moreRoomsBtns.appendChild(progressBtn);
      var homeTricky = !pendingItemId ? collectActiveTrickyWords(cottage, run, !!options.offlineStudent) : null;
      if (homeTricky && homeTricky.total > 0) {
        var trickyShortcut = htmlEl(doc, 'button', 'st-btn', 'Tricky words (' + homeTricky.total + ')');
        trickyShortcut.type = 'button';
        trickyShortcut.setAttribute('data-st-action', 'open-tricky-words');
        trickyShortcut.addEventListener('click', function () {
          showJournal = true;
          showAlbum = false;
          render();
          var targetBtn = stage.querySelector('[data-st-action^="review-tricky-"]');
          if (targetBtn && typeof targetBtn.focus === 'function') targetBtn.focus();
        });
        ctaRow.appendChild(trickyShortcut);
      }
      var albumPanelId = 'st-album-' + mountId;
      activeCompanionAccessory = ACCESSORY_BY_ID[cottage.accessory] ? cottage.accessory : 'none';
      var albumBtn = htmlEl(doc, 'button', 'st-btn', 'Craft Album (' + (cottage.unlockedIds || []).length + '/' + CRAFT_ITEMS.length + ')');
      albumBtn.type = 'button'; albumBtn.setAttribute('data-st-action', 'toggle-album'); albumBtn.setAttribute('aria-expanded', showAlbum ? 'true' : 'false');
      if (showAlbum) albumBtn.setAttribute('aria-controls', albumPanelId);
      albumBtn.addEventListener('click', function () { showAlbum = !showAlbum; if (showAlbum) showJournal = false; render(); var af = stage.querySelector('[data-st-action="toggle-album"]'); if (af && typeof af.focus === 'function') af.focus(); }); moreRoomsBtns.appendChild(albumBtn);
      var wwBtn = htmlEl(doc, 'button', 'st-btn', completedRun ? 'Word Wall \u00b7 review' : 'Word Wall');
      wwBtn.type = 'button'; wwBtn.setAttribute('data-st-action', 'open-word-wall'); wwBtn.setAttribute('aria-haspopup', 'dialog');
      if (completedRun) wwBtn.setAttribute('data-st-ww-post-trail', '1');
      wwBtn.addEventListener('click', function () { openWordWallDialog(wwBtn); });
      ctaRow.appendChild(wwBtn);
      if (!isCozyGardenHidden()) {
        var sgBtn = htmlEl(doc, 'button', 'st-btn st-garden-open-btn', 'Story Garden');
        sgBtn.type = 'button';
        sgBtn.setAttribute('data-st-action', 'open-story-garden');
        sgBtn.setAttribute('data-st-open-story-garden', '1');
        sgBtn.setAttribute('aria-haspopup', 'dialog');
        syncStoryGardenBadge(sgBtn);
        sgBtn.addEventListener('click', function () { openStoryGarden(sgBtn); });
        ctaRow.appendChild(sgBtn);
        var nbBtn = htmlEl(doc, 'button', 'st-btn st-notice-open-btn', 'Notice Board');
        nbBtn.type = 'button';
        nbBtn.setAttribute('data-st-action', 'open-notice-board');
        nbBtn.setAttribute('data-st-open-notice-board', '1');
        nbBtn.setAttribute('aria-haspopup', 'dialog');
        nbBtn.addEventListener('click', function () { openNoticeBoard(nbBtn); });
        ctaRow.appendChild(nbBtn);
      }
      var exploreDock = htmlEl(doc, 'div', 'st-explore-dock');
      exploreDock.setAttribute('data-st-explore-dock', '1');
      exploreDock.setAttribute('role', 'group');
      exploreDock.setAttribute('aria-label', 'Cottage Explorer Rooms');
      function makeExploreTile(cls, iconName, labelText, actionName, flagAttr, onOpen) {
        var tileBtn = htmlEl(doc, 'button', 'st-btn ' + cls + ' st-explore-tile');
        tileBtn.type = 'button';
        tileBtn.setAttribute('data-st-action', actionName);
        tileBtn.setAttribute(flagAttr, '1');
        tileBtn.setAttribute('aria-haspopup', 'dialog');
        tileBtn.appendChild(buildStoryTrailIconSvg(doc, iconName));
        tileBtn.appendChild(htmlEl(doc, 'span', 'st-explore-tile-label', labelText));
        tileBtn.addEventListener('click', function () { onOpen(tileBtn); });
        return tileBtn;
      }
      exploreDock.appendChild(makeExploreTile('st-sound-wall-open-btn', 'sound-wall', 'Sound Wall', 'open-sound-wall', 'data-st-open-sound-wall', openSoundWall));
      exploreDock.appendChild(makeExploreTile('st-deck-open-btn', 'study-cards', 'Study Cards', 'open-study-deck', 'data-st-open-deck', openQuickStudyDeck));
      exploreDock.appendChild(makeExploreTile('st-journal-open-btn', 'journal', 'My Trail Journal', 'open-journal-modal', 'data-st-open-journal', openTrailJournal));
      var sbSummary = getStickerStampbookState(cottage);
      exploreDock.appendChild(makeExploreTile('st-stampbook-open-btn', 'stampbook', 'Stampbook (' + sbSummary.earnedCount + '/' + sbSummary.totalCount + ')', 'open-stampbook', 'data-st-open-stampbook', openStickerStampbook));
      var crossDoneCount = Array.isArray(cottage.crossovers) ? cottage.crossovers.length : 0;
      var crossBtn = htmlEl(doc, 'button', 'st-btn', 'Neighbor Crossovers (' + crossDoneCount + '/' + CROSSOVER_QUESTS.length + ')');
      crossBtn.type = 'button'; crossBtn.setAttribute('data-st-action', 'open-crossovers'); crossBtn.setAttribute('aria-haspopup', 'dialog');
      crossBtn.addEventListener('click', function () { openCrossoverQuestRoom(crossBtn); });
      moreRoomsBtns.appendChild(crossBtn);
      var pcStudioBtn = htmlEl(doc, 'button', 'st-btn', 'Postcard Creator (' + ((cottage.postcards || []).length) + '/12)');
      pcStudioBtn.type = 'button'; pcStudioBtn.setAttribute('data-st-action', 'open-postcard-studio'); pcStudioBtn.setAttribute('aria-haspopup', 'dialog');
      pcStudioBtn.addEventListener('click', function () { openPostcardCreatorModal(pcStudioBtn); });
      moreRoomsBtns.appendChild(pcStudioBtn);
      var morphBtn = htmlEl(doc, 'button', 'st-btn', 'Word-Part Bench (' + ((cottage.morphBuilt || []).length) + '/' + MORPH_BENCH_ITEMS.length + ')');
      morphBtn.type = 'button'; morphBtn.setAttribute('data-st-action', 'open-morph-bench'); morphBtn.setAttribute('aria-haspopup', 'dialog');
      morphBtn.addEventListener('click', function () { openMorphBenchModal(morphBtn); });
      moreRoomsBtns.appendChild(morphBtn);
      var festBtn = htmlEl(doc, 'button', 'st-btn', cottage.festivalVisited ? 'Lantern Festival \u2728' : 'Lantern Festival');
      festBtn.type = 'button'; festBtn.setAttribute('data-st-action', 'open-lantern-festival'); festBtn.setAttribute('aria-haspopup', 'dialog');
      festBtn.addEventListener('click', function () { openLanternFestivalModal(festBtn); });
      moreRoomsBtns.appendChild(festBtn);
      if (pendingItemId) bubble.appendChild(actions);
      if (summaryFold) bubble.appendChild(summaryFold);
      var rhythmGroup = htmlEl(doc, 'div', 'st-rhythm-group');
      rhythmGroup.setAttribute('data-st-rhythm-group', '1');
      var goalStrip = htmlEl(doc, 'div', 'st-goal-strip');
      goalStrip.setAttribute('data-st-trail-goal-strip', '1');
      goalStrip.setAttribute('role', 'group');
      goalStrip.setAttribute('aria-label', 'Choose a cozy goal for today\u2019s walk');
      var goalLbl = htmlEl(doc, 'span', 'st-goal-strip-label');
      goalLbl.appendChild(buildCardEmblem('goal'));
      goalLbl.appendChild(doc.createTextNode('Today\u2019s walk focus (optional):'));
      goalStrip.appendChild(goalLbl);
      var goalChipBtns = [];
      var goalHearBtn = htmlEl(doc, 'button', 'st-audio-btn st-goal-hear-btn', 'Hear goal');
      goalHearBtn.type = 'button';
      var syncGoalHearAttr = function () {
        var gid = (cottage.trailGoal && Object.prototype.hasOwnProperty.call(BADGE_GOAL_AUDIO_LINES, 'goal:' + cottage.trailGoal))
          ? cottage.trailGoal
          : (TRAIL_GOALS[0] ? TRAIL_GOALS[0].id : 'sound-check');
        goalHearBtn.setAttribute('data-st-hear-goal', gid);
        var gm = getTrailGoalMeta(gid);
        goalHearBtn.setAttribute('aria-label', 'Hear goal: ' + (gm ? gm.label : gid));
      };
      syncGoalHearAttr();
      goalHearBtn.addEventListener('click', function () {
        if (goalHearBtn.classList.contains('st-audio-playing')) { stopKokoroVoice(win); return; }
        var gid = goalHearBtn.getAttribute('data-st-hear-goal') || (TRAIL_GOALS[0] ? TRAIL_GOALS[0].id : 'sound-check');
        var gKey = 'goal:' + gid;
        var gm = getTrailGoalMeta(gid);
        var gTxt = (BADGE_GOAL_AUDIO_LINES && BADGE_GOAL_AUDIO_LINES[gKey]) || ('Today\u2019s trail goal: ' + (gm ? gm.label : gid) + '.');
        playCompanionClip(gKey, gTxt, goalHearBtn, true);
      });
      TRAIL_GOALS.forEach(function (goalItem) {
        var gBtn = htmlEl(doc, 'button', 'st-goal-chip', goalItem.label);
        gBtn.type = 'button';
        gBtn.setAttribute('data-st-trail-goal', goalItem.id);
        gBtn.setAttribute('aria-pressed', cottage.trailGoal === goalItem.id ? 'true' : 'false');
        gBtn.addEventListener('click', function () {
          var nextGoal = cottage.trailGoal === goalItem.id ? '' : goalItem.id;
          cottage.trailGoal = nextGoal;
          saveProfile();
          syncGoalHearAttr();
          goalChipBtns.forEach(function (btnEl) {
            btnEl.setAttribute('aria-pressed', btnEl.getAttribute('data-st-trail-goal') === nextGoal ? 'true' : 'false');
          });
          announce(nextGoal ? ('Cozy walk goal chosen: ' + goalItem.label + '.') : 'Cleared cozy walk goal.');
          if (lastSummary) {
            render();
            var refocused = stage.querySelector('[data-st-trail-goal="' + goalItem.id + '"]');
            if (refocused && typeof refocused.focus === 'function') refocused.focus({ preventScroll: true });
          }
        });
        goalChipBtns.push(gBtn);
        goalStrip.appendChild(gBtn);
      });
      wireRovingArrowKeys(goalStrip, '.st-goal-chip');
      goalStrip.appendChild(goalHearBtn);
      rhythmGroup.appendChild(goalStrip);
      var moodStrip = htmlEl(doc, 'div', 'st-mood-strip');
      moodStrip.setAttribute('data-st-mood-strip', '1');
      moodStrip.setAttribute('role', 'group');
      moodStrip.setAttribute('aria-label', 'How are you feeling today?');
      var moodLbl = htmlEl(doc, 'span', 'st-mood-strip-label');
      moodLbl.appendChild(buildCardEmblem('mood'));
      moodLbl.appendChild(doc.createTextNode('Check-in (optional):'));
      moodStrip.appendChild(moodLbl);
      var moodChipBtns = [];
      var moodSuggestEl = htmlEl(doc, 'div', 'st-mood-suggest');
      moodSuggestEl.setAttribute('data-st-mood-suggest', '1');
      moodSuggestEl.setAttribute('role', 'status');
      moodSuggestEl.setAttribute('aria-live', 'polite');
      moodSuggestEl.hidden = true;
      function syncMoodSuggest() {
        var curMeta = getMoodCheckInMeta(cottage.moodCheckIn);
        var sugId = curMeta && curMeta.suggestProfile ? curMeta.suggestProfile : '';
        var sugProf = sugId ? UDL_QUICK_PROFILE_BY_ID[sugId] : null;
        moodSuggestEl.textContent = '';
        if (!sugProf) {
          moodSuggestEl.hidden = true;
          return;
        }
        moodSuggestEl.hidden = false;
        moodSuggestEl.appendChild(htmlEl(doc, 'span', 'st-mood-suggest-copy', 'Want a gentle boost? Try ' + sugProf.label + ' (' + sugProf.desc + ').'));
        var applyBtn = htmlEl(doc, 'button', 'st-btn st-mood-apply-btn', activeQuickProfile === sugProf.id ? ('Using ' + sugProf.label) : ('Try ' + sugProf.label));
        applyBtn.type = 'button';
        applyBtn.setAttribute('data-st-mood-apply-profile', sugProf.id);
        applyBtn.setAttribute('aria-pressed', activeQuickProfile === sugProf.id ? 'true' : 'false');
        applyBtn.addEventListener('click', function () {
          if (typeof applyQuickProfileNow === 'function') {
            applyQuickProfileNow(sugProf.id);
          } else {
            var nextUdl = applyUdlQuickProfile(udl, sugProf.id);
            Object.keys(nextUdl).forEach(function (k) { udl[k] = nextUdl[k]; });
            activeQuickProfile = sugProf.id;
            saveUdlPrefs(storage, udl);
            applyUdlAttrs();
            announce('Applied ' + sugProf.label + ' preset.');
          }
          syncMoodSuggest();
        });
        moodSuggestEl.appendChild(applyBtn);
      }
      MOOD_CHECKIN_CHOICES.forEach(function (moodItem) {
        var mBtn = htmlEl(doc, 'button', 'st-mood-chip', moodItem.label);
        mBtn.type = 'button';
        mBtn.setAttribute('data-st-mood-choice', moodItem.id);
        mBtn.setAttribute('aria-pressed', cottage.moodCheckIn === moodItem.id ? 'true' : 'false');
        mBtn.addEventListener('click', function () {
          var nextMood = cottage.moodCheckIn === moodItem.id ? '' : moodItem.id;
          cottage.moodCheckIn = nextMood;
          saveProfile();
          moodChipBtns.forEach(function (btnEl) {
            btnEl.setAttribute('aria-pressed', btnEl.getAttribute('data-st-mood-choice') === nextMood ? 'true' : 'false');
          });
          syncMoodSuggest();
          announce(nextMood ? ('Check-in chosen: ' + moodItem.label + '.') : 'Cleared check-in.');
        });
        moodChipBtns.push(mBtn);
        moodStrip.appendChild(mBtn);
      });
      wireRovingArrowKeys(moodStrip, '.st-mood-chip');
      syncMoodSuggest();
      rhythmGroup.appendChild(moodStrip);
      rhythmGroup.appendChild(moodSuggestEl);
      var badgeTrayMs = getNextBadgeMilestones(cottage, 2);
      var cottageTray = htmlEl(doc, 'details', 'st-cottage-tray');
      cottageTray.setAttribute('data-st-cottage-tray', '1');
      cottageTray.open = !(cottage.homeFocused || udl.calm || udl.focusGuide);
      var traySummary = htmlEl(doc, 'summary', 'st-cottage-tray-summary', 'Check-In, Goal & Badges \u00b7 ' + badgeTrayMs.earnedCount + '/' + badgeTrayMs.totalCount + ' earned');
      traySummary.setAttribute('data-st-cottage-tray-toggle', '1');
      cottageTray.appendChild(traySummary);
      cottageTray.appendChild(rhythmGroup);
      var homeFocusBtn = htmlEl(doc, 'button', 'st-btn st-home-focus-btn', cottage.homeFocused ? 'Focused Home: On' : 'Focused Home');
      homeFocusBtn.type = 'button';
      homeFocusBtn.setAttribute('data-st-home-focus-toggle', '1');
      homeFocusBtn.setAttribute('aria-pressed', cottage.homeFocused ? 'true' : 'false');
      homeFocusBtn.addEventListener('click', function () {
        cottage.homeFocused = !cottage.homeFocused;
        saveProfile();
        rootEl.setAttribute('data-st-home-focused', cottage.homeFocused ? '1' : '0');
        homeFocusBtn.setAttribute('aria-pressed', cottage.homeFocused ? 'true' : 'false');
        homeFocusBtn.textContent = cottage.homeFocused ? 'Focused Home: On' : 'Focused Home';
        cottageTray.open = !(cottage.homeFocused || udl.calm || udl.focusGuide);
        if (cottage.homeFocused) {
          explore.open = false;
          moreRoomsTray.open = false;
        }
        announce(cottage.homeFocused ? 'Focused Home on. Check-In, Goal, and Badges tucked away.' : 'Focused Home off. Check-In, Goal, and Badges shown.');
      });
      actions.appendChild(homeFocusBtn);
      explore.appendChild(exploreDock);
      explore.appendChild(ctaRow);
      explore.appendChild(moreRoomsTray);
      if (homeTricky && homeTricky.total > 0 && !showJournal) {
        var homeTrickyFlat = [];
        homeTricky.keys.forEach(function (sk) {
          (homeTricky.bySubj[sk] || []).forEach(function (w) { homeTrickyFlat.push(w); });
        });
        if (homeTrickyFlat.length) {
          var htStrip = htmlEl(doc, 'div', 'st-home-tricky-strip');
          htStrip.setAttribute('data-st-home-tricky', '1');
          wireRovingArrowKeys(htStrip, '.st-word-chip-btn');
          htStrip.appendChild(htmlEl(doc, 'span', 'st-home-tricky-label', 'Revisit out loud:'));
          homeTrickyFlat.slice(0, 4).forEach(function (tw) {
            var hBtn = htmlEl(doc, 'button', 'st-word-chip st-word-chip-btn st-tricky-chip', tw);
            hBtn.type = 'button';
            hBtn.setAttribute('data-st-home-tricky-word', tw.toLowerCase());
            hBtn.setAttribute('aria-label', (trailClock(tw) ? 'Hear tricky time ' : parseMathFact(tw) ? 'Hear tricky fact ' : (soundTiles(tw).length || villageWordSection(run.visitor.id,tw)) ? 'Hear tricky word ' : 'Hear tricky spelling ') + tw);
            hBtn.addEventListener('click', function () { playCollection([tw], hBtn); });
            htStrip.appendChild(hBtn);
          });
          if (homeTrickyFlat.length > 4) {
            htStrip.appendChild(htmlEl(doc, 'span', 'st-word-chip', '+' + (homeTrickyFlat.length - 4) + ' more'));
          }
          explore.appendChild(htStrip);
        }
      }
      if (!pendingItemId && !cottage.welcomeDismissed && (!Array.isArray(cottage.log) || cottage.log.length === 0)) {
        var welcomeEl = htmlEl(doc, 'div', 'st-welcome-strip');
        welcomeEl.setAttribute('data-st-welcome-strip', '1');
        welcomeEl.setAttribute('role', 'region');
        welcomeEl.setAttribute('aria-label', 'Quick start guide');
        var stepsEl = htmlEl(doc, 'div', 'st-welcome-steps');
        [
          ['1', 'Tap Start today\u2019s trail'],
          ['2', 'Tap Hear or Hint anytime'],
          ['3', 'Earn a keepsake for your cottage']
        ].forEach(function (stPair, si) {
          if (si > 0) stepsEl.appendChild(htmlEl(doc, 'span', 'st-welcome-sep', '\u00b7'));
          var stepSpan = htmlEl(doc, 'span', 'st-welcome-step');
          stepSpan.appendChild(htmlEl(doc, 'span', 'st-welcome-num', stPair[0]));
          stepSpan.appendChild(doc.createTextNode(' ' + stPair[1]));
          stepsEl.appendChild(stepSpan);
        });
        welcomeEl.appendChild(stepsEl);
        var dismissBtn = htmlEl(doc, 'button', 'st-btn st-welcome-dismiss', 'Got it');
        dismissBtn.type = 'button';
        dismissBtn.setAttribute('data-st-dismiss-welcome', '1');
        dismissBtn.addEventListener('click', function () {
          cottage.welcomeDismissed = true;
          saveProfile();
          if (welcomeEl.parentNode) welcomeEl.parentNode.removeChild(welcomeEl);
          announce('Welcome guide dismissed.');
        });
        welcomeEl.appendChild(dismissBtn);
        stage.appendChild(welcomeEl);
      }
      if (packetPlan) stage.insertBefore(buildPacketLaunch(packetPlan), stage.firstChild);
      if (!pendingItemId && actions.childNodes.length) header.appendChild(actions);
      header.appendChild(bubble);
      stage.appendChild(header);
      var toolsRow = htmlEl(doc, 'div', 'st-home-tools');
      if (!options.offlineStudent || (run.subject !== 'math' && getVoiceBank(win))) toolsRow.appendChild(buildSoundShelf());
      var attached = listeningTask(currentConfig.listening, currentConfig.customPassage, currentConfig.customPassages);
      var isMultiOffline = !!(options.offlineStudent && isMultiPassageBundle(currentConfig.listening));
      var multiOfflineCount = isMultiOffline ? listeningIds(currentConfig.listening, currentConfig.customPassage, currentConfig.customPassages).length : 0;
      if (!options.offlineStudent || (!packetPlan && (attached || isMultiOffline))) {
        var listenDoorLabel = isMultiOffline
          ? ('Listening \u00b7 ' + listeningBundleLabel(currentConfig.listening, currentConfig.customPassage, currentConfig.customPassages))
          : (options.offlineStudent && attached ? 'Listen \u00b7 ' + attached.title : 'Listening library');
        var openListening = htmlEl(doc, 'button', 'st-listening-door', listenDoorLabel);
        openListening.type = 'button'; openListening.setAttribute('data-st-action', packetPlan ? 'browse-library' : 'listen-library');
        openListening.setAttribute('aria-haspopup', 'dialog');
        if (!options.offlineStudent || isMultiOffline) {
          var listenDoorBadge = htmlEl(doc, 'span', 'st-door-count', '');
          listenDoorBadge.setAttribute('data-st-door-count', 'listen');
          listenDoorBadge.hidden = true;
          openListening.appendChild(listenDoorBadge);
          if (!options.offlineStudent) {
            var readCountHome = ALL_READ_IDS.length + sanitizeCustomPassagesList(currentConfig.customPassages, currentConfig.customPassage).length;
            openListening.appendChild(htmlEl(doc, 'span', 'st-listening-sub', readCountHome + ' animated passages \u00b7 ' + ALL_MATH_IDS.length + ' math \u00b7 ' + ALL_SENTENCE_IDS.length + ' sentences'));
          }
        }
        openListening.addEventListener('click', function () { openListeningRoom(openListening); });
        (attached || isMultiOffline ? actions : toolsRow).appendChild(openListening);
      }
      var atlas = htmlEl(doc, 'details', 'st-travel-fold');
      atlas.appendChild(htmlEl(doc, 'summary', 'st-shelf-summary', 'Today\u2019s route preview'));
      atlas.addEventListener('toggle', function () {
        if (!atlas.open) { stopFlight(); return; }
        if (!atlas.querySelector('.st-journey-map')) {
          var atlasRun = (pendingItemId && completedRun) || run;
          var atlasEp = atlasRun.episodeInfo || getVisitorEpisode(atlasRun.visitor.id,cottage);
          var atlasPlan = atlasRun.plan || resolveStoryPlan(atlasRun.visitor.id,atlasEp.episode,atlasRun.adventure);
          var journey = buildJourneyMap(doc, atlasRun, pendingItemId ? 3 : 0, cottage.companion);
          atlas.appendChild(htmlEl(doc, 'h3', 'st-title', atlasPlan.title));
          atlas.appendChild(journey);
          var effect = lastSummary && lastSummary.branchEcho;
          atlas.appendChild(htmlEl(doc, 'p', 'st-copy', pendingItemId ?
            (effect ? effect + ' ' : '') + atlasPlan.finale : atlasPlan.setup));
          if (pendingItemId) walkJourney(journey);
        }
      });
      toolsRow.appendChild(atlas);
      var drawer = htmlEl(doc, 'details', 'st-custom-drawer');
      drawer.open = !!wasCustomizing;
      var drawerHeading = htmlEl(doc, 'summary', 'st-shelf-summary', 'Make it yours');
      drawerHeading.appendChild(htmlEl(doc, 'span', '', 'Companion, cottage, sky & keepsake'));
      drawer.appendChild(drawerHeading);
      toolsRow.appendChild(drawer);
      explore.appendChild(toolsRow);
      explore.appendChild(buildNextShelfCard());
      cottageTray.appendChild(buildBadgeProgressStrip());
      explore.appendChild(cottageTray);
      stage.appendChild(explore);
      var reviewHomeCard = buildReviewHomeCard();
      if (reviewHomeCard) stage.appendChild(reviewHomeCard);
      cottageTray.appendChild(buildDailyChecklist());
      var islandTotalsNow = getIslandTotals();
      var nextAdvObj = computeNextAdventureSuggestion(cottage, run, !!options.offlineStudent || fixedPath(), {
        collectTricky: collectActiveTrickyWords,
        bookTotal: islandTotalsNow.books,
        soundTotal: islandTotalsNow.sound,
        listenTotal: islandTotalsNow.listen,
        hasSoundBooks: soundStorySelection().length > 0,
        hasAssignedListening: listeningIds(currentConfig.listening, currentConfig.customPassage, currentConfig.customPassages).length > 0
      });
      explore.appendChild(buildWorldProgressCard(doc, cottage, run, function (btn) { openWorldMapDialog(btn); }, {
        islandTotals: islandTotalsNow,
        weather: activeWeather(),
        nextAdventure: nextAdvObj,
        onNextAdventure: function (adv, btn) {
          if (!adv) return;
          if (adv.kind === 'tricky-stop' && Array.isArray(adv.route) && adv.route.length === 3 && !options.offlineStudent) {
            var td = collectActiveTrickyWords(cottage, run, false);
            var sk = td.keys[0] || run.subject;
            var tGroup = trickyGroups(sk,td.bySubj[sk] || [])[0], tWords = tGroup ? tGroup.words : [];
            if (tWords.length) {
              var nextCfg = Object.assign({}, currentConfig, {
                subject: sk, title: 'Tricky Words · ' + (SCENE_SHORT_LABELS[adv.stopId] || adv.stopId),
                seed: 'tricky-' + cottage.day,
                words: sk === 'vocab' ? hydrateVocabWords(tWords, td.vocabNotes) : tWords,
                stop1: adv.route[0], stop2: adv.route[1], stop3: adv.route[2]
              });
              delete nextCfg.route;
              delete nextCfg.items;
              currentConfig = nextCfg;
              run = createStoryRun(Object.assign({}, currentConfig, { unlockedIds: cottage.unlockedIds, unlockedRooms: cottage.unlockedRooms, previousRoute: cottage.lastRoute }));
              notifyRunChange();
              startTrail();
              return;
            }
            launchStopsFromMap(adv.route);
            return;
          }
          if (adv.focusTricky) {
            showJournal = true; showAlbum = false; render();
            var tBtn = stage.querySelector('[data-st-action^="review-tricky-"]');
            if (tBtn && typeof tBtn.focus === 'function') tBtn.focus();
            return;
          }
          if (Array.isArray(adv.route) && adv.route.length === 3 && !options.offlineStudent) {
            launchStopsFromMap(adv.route);
            return;
          }
          if (adv.visitorId && !options.offlineStudent) {
            currentConfig = Object.assign({}, currentConfig, { story: adv.visitorId });
            run = createStoryRun(Object.assign({}, currentConfig, { unlockedIds: cottage.unlockedIds, unlockedRooms: cottage.unlockedRooms, previousRoute: cottage.lastRoute }));
            notifyRunChange();
            startTrail();
            return;
          }
          if (adv.islandId === 'books') { openBooks(btn); return; }
          if (adv.islandId === 'sound') {
            var ass = soundBookChoice(currentConfig.soundBook);
            if (ass && ass !== 'all') openSoundStory(btn, ass); else openSoundBooks(btn);
            return;
          }
          if (adv.islandId === 'listen') { openListeningRoom(btn); return; }
          openWorldMapDialog(btn);
        }
      }));
      syncReadingDoorBadges();

      function renderAndRefocus(selector) {
        render();
        var el = selector ? stage.querySelector(selector) : null;
        if (el && typeof el.focus === 'function') el.focus();
      }
      // Compact Companion & Wall Paint customizer
      var custom = htmlEl(doc, 'div', 'st-customize-bar');
      var compGroup = htmlEl(doc, 'div', 'st-custom-group');
      wireRovingArrowKeys(compGroup, '.st-mini-pill');
      compGroup.appendChild(htmlEl(doc, 'span', 'st-custom-label', 'Companion:'));
      COMPANIONS.forEach(function (c) {
        var b = htmlEl(doc, 'button', 'st-mini-pill', c.name.split(' ')[0]); b.type = 'button';
        b.setAttribute('data-st-companion', c.id); b.setAttribute('aria-pressed', cottage.companion === c.id ? 'true' : 'false'); b.title = c.name;
        b.addEventListener('click', function () { if (cottage.companion !== c.id) { companionQuipText = ''; companionQuipIdx = -1; } cottage.companion = c.id; saveProfile(); announce('Companion: ' + c.name); renderAndRefocus('[data-st-companion="' + c.id + '"]'); });
        compGroup.appendChild(b);
      });
      custom.appendChild(compGroup);
      var accGroup = htmlEl(doc, 'div', 'st-custom-group');
      wireRovingArrowKeys(accGroup, '.st-mini-pill');
      accGroup.appendChild(htmlEl(doc, 'span', 'st-custom-label', 'Wear:'));
      COMPANION_ACCESSORIES.forEach(function (ac) {
        var b = htmlEl(doc, 'button', 'st-mini-pill', ac.label); b.type = 'button';
        b.setAttribute('data-st-accessory', ac.id);
        b.setAttribute('aria-pressed', (cottage.accessory || 'none') === ac.id ? 'true' : 'false');
        b.title = ac.desc;
        b.addEventListener('click', function () {
          cottage.accessory = ac.id;
          activeCompanionAccessory = ac.id;
          companionHopPending = true;
          saveProfile();
          maybeChime('step');
          announce('Companion accessory: ' + ac.label);
          renderAndRefocus('[data-st-accessory="' + ac.id + '"]');
        });
        accGroup.appendChild(b);
      });
      custom.appendChild(accGroup);
      var wallGroup = htmlEl(doc, 'div', 'st-custom-group');
      wireRovingArrowKeys(wallGroup, '.st-mini-pill');
      wallGroup.appendChild(htmlEl(doc, 'span', 'st-custom-label', 'Wall paint:'));
      WALL_PALETTES.forEach(function (wp) {
        var b = htmlEl(doc, 'button', 'st-mini-pill', wp.label.split(' ')[1] || wp.label); b.type = 'button';
        b.setAttribute('data-st-wall', wp.id); b.setAttribute('aria-pressed', cottage.wallPalette === wp.id ? 'true' : 'false'); b.title = wp.label;
        b.addEventListener('click', function () { cottage.wallPalette = wp.id; saveProfile(); announce('Wall paint: ' + wp.label); renderAndRefocus('[data-st-wall="' + wp.id + '"]'); });
        wallGroup.appendChild(b);
      });
      custom.appendChild(wallGroup);
      var skyGroup = htmlEl(doc, 'div', 'st-custom-group');
      wireRovingArrowKeys(skyGroup, '.st-mini-pill');
      skyGroup.appendChild(htmlEl(doc, 'span', 'st-custom-label', 'Sky:'));
      [['auto', 'Auto'], ['sunny-meadow', 'Sunny'], ['golden-hour', 'Golden'], ['misty-morning', 'Misty'], ['autumn-breeze', 'Autumn'], ['rainy-window', 'Rainy'], ['snowy-evening', 'Snowy']].forEach(function (pair) {
        var b = htmlEl(doc, 'button', 'st-mini-pill', pair[1]); b.type = 'button';
        b.setAttribute('data-st-sky', pair[0]); b.setAttribute('aria-pressed', (cottage.weatherPref || 'auto') === pair[0] ? 'true' : 'false');
        b.addEventListener('click', function () {
          cottage.weatherPref = pair[0];
          saveProfile();
          companionQuipText = getCompanionWeatherQuip(cottage.companion, activeWeather().id);
          companionQuipIdx = 0;
          companionHopPending = true;
          announce('Sky mood: ' + pair[1] + '. ' + compObj.name + ' says: ' + companionQuipText);
          renderAndRefocus('[data-st-sky="' + pair[0] + '"]');
          if (udl.readAloud && !quietAudio()) readCottageLine('greeting');
        });
        skyGroup.appendChild(b);
      });
      custom.appendChild(skyGroup);
      var seasonGroup = htmlEl(doc, 'div', 'st-custom-group');
      wireRovingArrowKeys(seasonGroup, '.st-mini-pill');
      seasonGroup.appendChild(htmlEl(doc, 'span', 'st-custom-label', 'Season:'));
      [['auto', 'Auto']].concat(VILLAGE_SEASONS.map(function (sv) { return [sv.id, sv.short]; })).forEach(function (pair) {
        var sb = htmlEl(doc, 'button', 'st-mini-pill', pair[1]); sb.type = 'button';
        sb.setAttribute('data-st-season-pick', pair[0]);
        sb.setAttribute('aria-pressed', (cottage.seasonPref || 'auto') === pair[0] ? 'true' : 'false');
        sb.addEventListener('click', function () {
          cottage.seasonPref = pair[0];
          var nowS = activeSeason();
          if (!Array.isArray(cottage.seasonsSeen)) cottage.seasonsSeen = [];
          if (cottage.seasonsSeen.indexOf(nowS.id) < 0) cottage.seasonsSeen.push(nowS.id);
          companionQuipText = SEASON_GREETINGS[nowS.id] || nowS.tagline;
          companionQuipIdx = 0;
          companionHopPending = true;
          saveProfile();
          applyUdlAttrs();
          var saySeason = 'Village season: ' + nowS.label + '. ' + companionQuipText;
          announce(saySeason);
          if (udl.readAloud) speakPromptOrFeedback(saySeason);
          renderAndRefocus('[data-st-season-pick="' + pair[0] + '"]');
        });
        seasonGroup.appendChild(sb);
      });
      custom.appendChild(seasonGroup);
      drawer.appendChild(custom);

      function appendBadgeShelf(hostEl, earnedOnly) {
        var eBadges = getEarnedStoryBadges(cottage);
        var eSet = Object.create(null); eBadges.forEach(function (b) { eSet[b.id] = true; });
        var list = earnedOnly ? STORY_BADGES.filter(function (b) { return !!eSet[b.id]; }) : STORY_BADGES;
        if (!list.length) return eSet;
        var shelf = htmlEl(doc, 'div', 'st-badges-row');
        if (!earnedOnly) shelf.setAttribute('data-st-badges', '1');
        shelf.setAttribute('role', 'group');
        shelf.setAttribute('aria-label', earnedOnly ? 'Earned cottage badges' : 'Cottage badges and goals');
        list.forEach(function (b) {
          var isEarned = !!eSet[b.id];
          var progStr = b.progress ? b.progress(cottage, totalCount) : '';
          var bc = htmlEl(doc, 'button', 'st-badge-chip st-badge-btn' + (isEarned ? ' st-badge-chip-earned' : ''), b.label);
          bc.type = 'button';
          bc.title = b.desc + (progStr ? (' (' + progStr + ')') : '');
          bc.setAttribute('data-st-badge-btn', b.id);
          bc.setAttribute('aria-pressed', selectedBadgeId === b.id ? 'true' : 'false');
          if (isEarned && !earnedOnly) bc.setAttribute('data-st-badge-earned', b.id);
          bc.addEventListener('click', function () {
            selectedBadgeId = (selectedBadgeId === b.id) ? '' : b.id;
            announce(selectedBadgeId ? (b.label + ': ' + b.desc + (isEarned ? ' (earned!)' : (' — ' + progStr))) : ('Closed goal for ' + b.label));
            renderAndRefocus('[data-st-badge-btn="' + b.id + '"]');
          });
          shelf.appendChild(bc);
        });
        wireRovingArrowKeys(shelf, '.st-badge-btn');
        hostEl.appendChild(shelf);
        if (selectedBadgeId) {
          var sb = list.filter(function (x) { return x.id === selectedBadgeId; })[0];
          if (sb) {
            var sbEarned = !!eSet[sb.id];
            var sbProg = sb.progress ? sb.progress(cottage, totalCount) : '';
            var sbNote = htmlEl(doc, 'p', 'st-badge-note', sb.label + ' — ' + sb.desc + (sbEarned ? ' · Earned!' : (sbProg ? (' · Progress: ' + sbProg) : '')));
            sbNote.setAttribute('data-st-badge-note', sb.id);
            sbNote.setAttribute('role', 'status');
            hostEl.appendChild(sbNote);
            if (!sbEarned && sb.id === 'listening-explorer' && (!options.offlineStudent || listeningIds(currentConfig.listening, currentConfig.customPassage, currentConfig.customPassages).length > 0)) {
              var goListen = htmlEl(doc, 'button', 'st-btn st-badge-go-btn', 'Open Listening library');
              goListen.type = 'button';
              goListen.setAttribute('data-st-badge-go', 'listen-library');
              goListen.addEventListener('click', function () { openListeningRoom(goListen); });
              hostEl.appendChild(goListen);
            } else if (!sbEarned && sb.id === 'storybook-finisher') {
              var goBooks = htmlEl(doc, 'button', 'st-btn st-badge-go-btn', 'Open Storybooks');
              goBooks.type = 'button';
              goBooks.setAttribute('data-st-badge-go', 'bookshelf');
              goBooks.addEventListener('click', function () { openBooks(goBooks); });
              hostEl.appendChild(goBooks);
            }
          }
        }
        return eSet;
      }

      if (showJournal) {
        var jBox = htmlEl(doc, 'div', 'st-journal'); jBox.id = journalPanelId; jBox.setAttribute('data-st-journal', '1'); jBox.setAttribute('role', 'region'); jBox.setAttribute('aria-label', 'Trail Journal');
        jBox.appendChild(htmlEl(doc, 'h3', 'st-plaque-title', 'Trail Journal'));
        var jSum = htmlEl(doc, 'p', 'st-journal-summary', 'Collection: ' + (cottage.unlockedIds || []).length + ' / ' + CRAFT_ITEMS.length + ' pieces crafted · ' + totalCount + ' / ' + ALL_ZONES.length + ' cottage spots furnished.');
        jSum.setAttribute('data-st-collection-summary', '1');
        jBox.appendChild(jSum);
        var trickyData = collectActiveTrickyWords(cottage, run, !!options.offlineStudent);
        var masteredAll = collectMasteredWords(cottage);
        if (cottage.log.length) {
          var logSubjs = ['phonics', 'vocab', 'math'].filter(function (sk) {
            return cottage.log.some(function (e) { return e.subject === sk; });
          });
          var unitOne = (logSubjs.length === 1 && logSubjs[0] === 'math') ? 'fact' : (logSubjs.indexOf('math') < 0 ? 'word' : 'item');
          var unitMany = unitOne + 's';
          var gParts = [cottage.log.length + (cottage.log.length === 1 ? ' errand finished' : ' errands finished')];
          if (masteredAll.length) gParts.push(masteredAll.length + ' ' + (masteredAll.length === 1 ? unitOne : unitMany) + ' mastered on first try');
          if (trickyData.total) gParts.push(trickyData.total + ' tricky ' + (trickyData.total === 1 ? unitOne : unitMany) + ' to revisit');
          else if (masteredAll.length) gParts.push('all tricky ' + unitMany + ' cleared');
          var jGrowth = htmlEl(doc, 'p', 'st-journal-growth', 'Trail growth: ' + gParts.join(' \u00b7 ') + '.');
          jGrowth.setAttribute('data-st-growth-summary', '1');
          jBox.appendChild(jGrowth);
        }
        var jReadingLine = formatReadingShelfLine();
        var jStoryChipNodes = [], jStoriesMoreEl = null, jStoriesBoxEl = null;
        if (jReadingLine) {
          var jReadP = htmlEl(doc, 'p', 'st-journal-reading', jReadingLine);
          jReadP.setAttribute('data-st-journal-reading', '1');
          jBox.appendChild(jReadP);
          var doneList = Array.isArray(cottage.completedStories) ? cottage.completedStories : [];
          if (doneList.length) {
            jStoriesBoxEl = htmlEl(doc, 'div', 'st-word-chips st-journal-stories');
            jStoriesBoxEl.setAttribute('data-st-journal-stories', '1');
            wireRovingArrowKeys(jStoriesBoxEl, 'button.st-story-done-chip');
            doneList.slice(0, 12).forEach(function (key) {
              var label = '', kind = '';
              if (key.indexOf('listen:') === 0) {
                var lt = listeningTask(key.slice(7), currentConfig.customPassage, currentConfig.customPassages);
                if (lt) { kind = 'Listen'; label = lt.title; }
              } else if (key.indexOf('book:') === 0) {
                var bkId = storyChoice(key.slice(5));
                if (bkId && TRAIL_STORIES[bkId]) { kind = 'Book'; label = TRAIL_STORIES[bkId].title; }
              } else if (key.indexOf('sound:') === 0) {
                var stObj = SOUND_STORIES[key.slice(6)];
                if (stObj) { kind = 'Sound'; label = stObj.title; }
              }
              if (!label) return;
              var canReopen = (key.indexOf('listen:') === 0 && (!options.offlineStudent || listeningIds(currentConfig.listening, currentConfig.customPassage, currentConfig.customPassages).indexOf(key.slice(7)) >= 0))
                || (key.indexOf('book:') === 0)
                || (key.indexOf('sound:') === 0 && soundStorySelection().indexOf(key.slice(6)) >= 0);
              var sChip;
              if (canReopen) {
                sChip = htmlEl(doc, 'button', 'st-word-chip st-word-chip-btn st-story-done-chip', '✓ ' + kind + ': ' + label);
                sChip.type = 'button';
                sChip.setAttribute('aria-label', 'Reopen ' + kind.toLowerCase() + ' ' + label);
                sChip.addEventListener('click', function () {
                  if (key.indexOf('listen:') === 0) openListeningRoom(sChip, key.slice(7));
                  else if (key.indexOf('sound:') === 0) openSoundStory(sChip, key.slice(6));
                  else if (key.indexOf('book:') === 0) {
                    var bId = storyChoice(key.slice(5));
                    var bVis = VILLAGE_VISITORS.filter(function (v) { return v.id === bId; })[0];
                    if (bVis) openStoryBook(sChip, { visitor: bVis, seed: run.seed + '-reader-' + bVis.id }, true);
                  }
                });
              } else {
                sChip = htmlEl(doc, 'span', 'st-word-chip st-story-done-chip', '✓ ' + kind + ': ' + label);
              }
              sChip.setAttribute('data-st-journal-story', key);
              jStoryChipNodes.push({ el: sChip, key: (kind + ' ' + label).toLowerCase() });
              jStoriesBoxEl.appendChild(sChip);
            });
            if (doneList.length > 12) {
              jStoriesMoreEl = htmlEl(doc, 'span', 'st-word-chip', '+' + (doneList.length - 12) + ' more');
              jStoriesBoxEl.appendChild(jStoriesMoreEl);
            }
            if (jStoriesBoxEl.childNodes.length) jBox.appendChild(jStoriesBoxEl);
          }
        }
        var jBadges = getEarnedStoryBadges(cottage);
        appendBadgeShelf(jBox, true);
        var pcPanelId = 'st-postcard-preview-' + mountId;
        var pcRow = htmlEl(doc, 'div', 'st-btn-row');
        var pcBtn = htmlEl(doc, 'button', 'st-btn', showPostcardPreview ? 'Hide postcard preview' : 'Preview keepsake postcard');
        pcBtn.type = 'button';
        pcBtn.setAttribute('data-st-action', 'toggle-postcard-preview');
        pcBtn.setAttribute('aria-pressed', showPostcardPreview ? 'true' : 'false');
        pcBtn.setAttribute('aria-expanded', showPostcardPreview ? 'true' : 'false');
        if (showPostcardPreview) pcBtn.setAttribute('aria-controls', pcPanelId);
        pcBtn.addEventListener('click', function () { showPostcardPreview = !showPostcardPreview; render(); var pf = stage.querySelector('[data-st-action="toggle-postcard-preview"]'); if (pf && typeof pf.focus === 'function') pf.focus(); });
        pcRow.appendChild(pcBtn);
        var jCertBtn = htmlEl(doc, 'button', 'st-btn', 'Download certificate (.html)');
        jCertBtn.type = 'button';
        jCertBtn.setAttribute('data-st-action', 'download-certificate');
        jCertBtn.addEventListener('click', function () {
          try {
            var certHtml = buildCertificateHtml(cottage, completedRun || run || cottage.log[0] || null, doc);
            var BlobCtor = (win && win.Blob) || (typeof Blob === 'function' ? Blob : null);
            var UrlApi = (win && win.URL) || (typeof URL !== 'undefined' ? URL : null);
            if (!BlobCtor || !UrlApi || typeof UrlApi.createObjectURL !== 'function') { announce('Certificate download unavailable in this browser.'); return; }
            var blob = new BlobCtor([certHtml], { type: 'text/html;charset=utf-8' });
            var bUrl = UrlApi.createObjectURL(blob);
            var a = doc.createElement('a');
            a.href = bUrl;
            a.download = 'Packets-trail-certificate.html';
            doc.body.appendChild(a);
            try { a.click(); } finally {
              a.remove();
              setTimeout(function () { try { UrlApi.revokeObjectURL(bUrl); } catch (_) {} }, 1200);
            }
            announce('Saved printable trail certificate (no student name included).');
          } catch (_) {
            announce('Certificate download unavailable in this browser.');
          }
        });
        pcRow.appendChild(jCertBtn);
        jBox.appendChild(pcRow);
        if (showPostcardPreview) {
          var pcCard = htmlEl(doc, 'div', 'st-postcard-preview');
          pcCard.id = pcPanelId;
          pcCard.setAttribute('data-st-postcard-preview', '1');
          pcCard.setAttribute('role', 'region');
          pcCard.setAttribute('aria-label', 'Keepsake postcard preview');
          var pcChapter = getCottageChapter(cottage);
          var pcBadgeStr = jBadges.length ? (' · Badges: ' + jBadges.map(function (b) { return b.label; }).join(', ')) : '';
          var pcReadTotal = (cottage.completedStories || []).length;
          var pcReadStr = pcReadTotal ? (' · ' + pcReadTotal + ' reading activit' + (pcReadTotal === 1 ? 'y' : 'ies') + ' done') : '';
          pcCard.appendChild(htmlEl(doc, 'p', 'st-journal-summary', pcChapter.title + ' · Day ' + cottage.day + ' · ' + totalCount + ' placed piece(s)' + pcReadStr + pcBadgeStr));
          var pcMini = htmlEl(doc, 'div', 'st-postcard-mini');
          pcMini.appendChild(buildCottageSvg(doc, activeWeather(), cottage.placed, '', { companionId: cottage.companion, dimmedItems: dimmedItems }, cottage.wallPalette));
          if (porchCount > 0) pcMini.appendChild(buildPorchSvg(doc, activeWeather(), cottage.placed, '', { companionId: cottage.companion, dimmedItems: dimmedItems }));
          if (obsCount > 0) pcMini.appendChild(buildObservatorySvg(doc, activeWeather(), cottage.placed, '', { companionId: cottage.companion, dimmedItems: dimmedItems }, cottage.wallPalette));
          pcCard.appendChild(pcMini);
          var pcKeys = Object.keys(cottage.placed || {}).filter(function (zk) { return ZONE_BY_ID[zk] && cottage.placed[zk] && ITEM_BY_ID[cottage.placed[zk].itemId]; });
          if (pcKeys.length) {
            var pcUl = htmlEl(doc, 'ul', 'st-journal-list');
            pcKeys.forEach(function (zk) {
              var pr = cottage.placed[zk], pi = ITEM_BY_ID[pr.itemId], pz = ZONE_BY_ID[zk];
              pcUl.appendChild(htmlEl(doc, 'li', '', pi.name + ' (' + pz.label + ') — ' + (pr.words && pr.words.length ? pr.words.join(', ') : 'Starter set')));
            });
            pcCard.appendChild(pcUl);
          } else {
            pcCard.appendChild(htmlEl(doc, 'p', 'st-copy', 'Your cottage is ready for its first keepsake piece.'));
          }
          jBox.appendChild(pcCard);
        }
        var fRow = htmlEl(doc, 'div', 'st-badges-row st-friendship-row');
        fRow.setAttribute('data-st-friendships', '1');
        fRow.setAttribute('role', 'group');
        fRow.setAttribute('aria-label', 'Village neighbor episodes');
        wireRovingArrowKeys(fRow, '.st-friend-btn');
        VILLAGE_VISITORS.forEach(function (v) {
          var ep = getVisitorEpisode(v.id, cottage);
          var isSelFriend = selectedFriendId === v.id;
          var fp = htmlEl(doc, 'button', 'st-badge-chip st-friend-btn' + (ep.episode > 1 ? ' st-badge-chip-earned' : ''), v.name.split(' ')[0] + ' \u00b7 Ep ' + ep.episode);
          fp.type = 'button';
          fp.title = v.name + ' — ' + ep.title + (ep.count ? (' (' + ep.count + ' visit' + (ep.count === 1 ? '' : 's') + ')') : ' (not yet visited)');
          fp.setAttribute('data-st-friend-ep', v.id + ':' + ep.episode);
          fp.setAttribute('aria-pressed', isSelFriend ? 'true' : 'false');
          fp.addEventListener('click', function () {
            selectedFriendId = (selectedFriendId === v.id) ? '' : v.id;
            announce(selectedFriendId ? (v.name + ', Episode ' + ep.episode + ': ' + ep.title) : ('Closed card for ' + v.name));
            renderAndRefocus('[data-st-friend-ep^="' + v.id + ':"]');
          });
          fRow.appendChild(fp);
        });
        jBox.appendChild(fRow);
        if (selectedFriendId && storyChoice(selectedFriendId)) {
          var sfVisitor = VILLAGE_VISITORS.filter(function (v) { return v.id === selectedFriendId; })[0];
          if (sfVisitor) {
            var sfEp = getVisitorEpisode(sfVisitor.id, cottage);
            var sfCard = htmlEl(doc, 'div', 'st-friend-card');
            sfCard.setAttribute('data-st-friend-card', sfVisitor.id);
            sfCard.appendChild(buildVisitorSvg(doc, sfVisitor.id));
            var sfCopy = htmlEl(doc, 'div', 'st-friend-copy');
            sfCopy.appendChild(htmlEl(doc, 'strong', 'st-friend-title', sfVisitor.name + ' \u00b7 Episode ' + sfEp.episode + ': ' + sfEp.title));
            if (sfEp.isRegular) {
              var regPill = htmlEl(doc, 'span', 'st-episode-pill st-regular-pill', 'Trusted helper \u00b7 ' + sfEp.count + ' visits together!');
              regPill.setAttribute('data-st-friend-regular', sfVisitor.id);
              sfCopy.appendChild(regPill);
            }
            var invitation = resolveStoryPlan(sfVisitor.id, sfEp.episode).setup;
            sfCopy.appendChild(htmlEl(doc, 'p', 'st-copy', (sfEp.count ? (sfEp.count + ' errand' + (sfEp.count === 1 ? '' : 's') + ' together. ') : 'Ready for your first errand together. ') + invitation));
            var past = savedStory(sfVisitor.id);
            if (past) {
              sfCopy.appendChild(htmlEl(doc, 'p', 'st-copy', 'Last time · ' + past.effect));
              practiceButton(sfCopy, 'friend-memory', pageName(past), function (btn) { openMyStory(btn, past); });
            }
            var sfKeep = getVisitorKeepsakeNote(sfVisitor.id, cottage);
            if (sfKeep) sfCopy.appendChild(htmlEl(doc, 'p', 'st-visitor-keepsake', sfKeep));
            sfCard.appendChild(sfCopy);
            jBox.appendChild(sfCard);
          }
        }
        var craftedWords = collectCottageWords(cottage);
        var jStats = null, jEmptyEl = null, logItemsMeta = [], wallChipNodes = [], wallGroupNodes = [], masteredChipNodes = [], masteredBoxEl = null, masteredMoreEl = null, trickyBoxEl = null, trickyChipNodes = [];
        var availSubjects = ['phonics', 'vocab', 'math'].filter(function (sk) {
          return cottage.log.some(function (e) { return e.subject === sk; });
        });
        if (journalFilter !== 'all' && availSubjects.indexOf(journalFilter) < 0) journalFilter = 'all';
        var showJournalSearch = cottage.log.length >= 2 || craftedWords.length >= 4 || ((cottage.completedStories || []).length >= 2);
        var jClearBtn = null, jSearchInput = null;
        if (!cottage.log.length) jBox.appendChild(htmlEl(doc, 'p', 'st-copy', 'No completed errands yet. Step outside to record your first trip!'));
        else {
          if (cottage.log.length >= 2 && availSubjects.length >= 2) {
            var jfRow = htmlEl(doc, 'div', 'st-journal-filters');
            jfRow.setAttribute('data-st-journal-filters', '1');
            jfRow.setAttribute('role', 'group');
            jfRow.setAttribute('aria-label', 'Filter trail journal by subject');
            wireRovingArrowKeys(jfRow, '.st-mini-pill');
            var subjLabels = { all: 'All', phonics: 'Phonics', vocab: 'Vocab', math: 'Math' };
            ['all'].concat(availSubjects).forEach(function (sk) {
              var fb = htmlEl(doc, 'button', 'st-mini-pill', subjLabels[sk] || sk);
              fb.type = 'button';
              fb.setAttribute('data-st-journal-filter', sk);
              fb.setAttribute('aria-pressed', journalFilter === sk ? 'true' : 'false');
              fb.addEventListener('click', function () {
                journalFilter = sk;
                announce('Showing ' + (subjLabels[sk] || sk) + ' journal errands');
                renderAndRefocus('[data-st-journal-filter="' + sk + '"]');
              });
              jfRow.appendChild(fb);
            });
            jBox.appendChild(jfRow);
          }
        }
        if (showJournalSearch) {
          var jsRow = htmlEl(doc, 'div', 'st-journal-search-row');
          var jsLbl = htmlEl(doc, 'label', 'st-sr-only', 'Search errands, words, neighbors, or keepsake pieces');
          jsLbl.setAttribute('for', 'st-journal-search-input');
          jsRow.appendChild(jsLbl);
          jSearchInput = htmlEl(doc, 'input', 'st-journal-search');
          jSearchInput.type = 'search';
          jSearchInput.id = 'st-journal-search-input';
          jSearchInput.setAttribute('data-st-journal-search', '1');
          jSearchInput.placeholder = 'Search errands, words, neighbors, or pieces…';
          jSearchInput.value = journalQuery;
          jsRow.appendChild(jSearchInput);
          jClearBtn = htmlEl(doc, 'button', 'st-mini-pill', 'Clear');
          jClearBtn.type = 'button';
          jClearBtn.setAttribute('data-st-journal-clear', '1');
          jClearBtn.hidden = !journalQuery;
          jsRow.appendChild(jClearBtn);
          jBox.appendChild(jsRow);
        }
        var visibleLog = cottage.log.length ? (journalFilter === 'all' ? cottage.log : cottage.log.filter(function (e) { return e.subject === journalFilter; })) : [];
        if (cottage.log.length) {
          jStats = htmlEl(doc, 'p', 'st-journal-stats', '');
          jStats.setAttribute('data-st-journal-stats', '1');
          jBox.appendChild(jStats);
          var ul = htmlEl(doc, 'ul', 'st-journal-list');
          var wordsByItemName = Object.create(null), wordsBySeed = Object.create(null);
          function addJournalSearchTerms(rec, itemId) {
            if (!rec || !ITEM_BY_ID[itemId] || !Array.isArray(rec.words)) return;
            var nm = ITEM_BY_ID[itemId].name.toLowerCase();
            var terms = rec.words.slice();
            if (rec.subject === 'vocab' && rec.vocabNotes && typeof rec.vocabNotes === 'object') {
              Object.keys(rec.vocabNotes).forEach(function (vk) {
                var vn = rec.vocabNotes[vk];
                if (vn && vn.def) terms.push(vn.def);
              });
            }
            wordsByItemName[nm] = (wordsByItemName[nm] || []).concat(terms);
            if (rec.seed) wordsBySeed[String(rec.seed).toLowerCase()] = (wordsBySeed[String(rec.seed).toLowerCase()] || []).concat(terms);
          }
          Object.keys(cottage.placed || {}).forEach(function (zk) {
            var pr = cottage.placed[zk];
            if (pr) addJournalSearchTerms(pr, pr.itemId);
          });
          Object.keys(cottage.memories || {}).forEach(function (mid) {
            addJournalSearchTerms(cottage.memories[mid], mid);
          });
          visibleLog.forEach(function (entry) {
            var details = [];
            if (entry.visitorId) {
              var vMatch = VILLAGE_VISITORS.filter(function (v) { return v.id === entry.visitorId; })[0];
              if (vMatch) details.push('helped ' + vMatch.name);
            }
            if (Array.isArray(entry.route) && entry.route.length) {
              details.push(entry.route.map(function (rid) { return SCENE_SHORT_LABELS[rid] || rid; }).join(' \u2192 '));
            }
            if (entry.weatherId) {
              var wMatch = WEATHER_MOODS.filter(function (m) { return m.id === entry.weatherId; })[0];
              if (wMatch) details.push(wMatch.label);
            }
            var extra = details.length ? (' (' + details.join(' \u00b7 ') + ')') : '';
            var liText = 'Day ' + entry.day + ' \u00b7 ' + entry.title + ' (' + entry.subject + ')' + extra + ' \u2014 crafted ' + entry.itemName + (typeof entry.firstTryPct === 'number' ? ' \u00b7 ' + entry.firstTryPct + '% first-try' : '');
            var li = htmlEl(doc, 'li', '', liText);
            var storyPage = savedStory(entry.visitorId, entry.episode, entry.day);
            var strategy = learningMemory(entry);
            if (entry.branchTag) li.appendChild(htmlEl(doc, 'p', 'st-copy', entry.branchTag + (storyPage ? ' · ' + storyPage.effect : '')));
            if (strategy) li.appendChild(htmlEl(doc, 'p', 'st-copy st-journal-strategy', strategy));
            if (storyPage) practiceButton(li, 'revisit-story', pageName(storyPage), function (btn) { openMyStory(btn, storyPage); });
            var matchedWords = (wordsBySeed[String(entry.seed || '').toLowerCase()] || []).concat(wordsByItemName[String(entry.itemName || '').toLowerCase()] || [], Array.isArray(entry.reviewWords) ? entry.reviewWords : []);
            logItemsMeta.push({ el: li, pct: entry.firstTryPct, hay: [liText, entry.branchTag, strategy, storyPage && storyPage.effect, matchedWords.join(' ')].join(' ').toLowerCase() });
            ul.appendChild(li);
          });
          jBox.appendChild(ul);
          jEmptyEl = htmlEl(doc, 'p', 'st-copy st-journal-empty', 'No matching errands — clear search to see all.');
          jEmptyEl.setAttribute('data-st-journal-empty', '1');
          jEmptyEl.hidden = true;
          jBox.appendChild(jEmptyEl);
        }
        if (craftedWords.length) {
          var ww = htmlEl(doc, 'div', 'st-word-wall');
          ww.setAttribute('data-st-word-wall', '1');
          ww.appendChild(htmlEl(doc, 'p', 'st-journal-summary', 'Crafted in your cottage (' + craftedWords.length + '):'));
          var wordSubjMap = Object.create(null);
          function recordWordSubj(rec) {
            if (!rec || !Array.isArray(rec.words)) return;
            rec.words.forEach(function (rw) {
              var k = cleanStr(rw, 24).toLowerCase();
              if (!k || wordSubjMap[k]) return;
              if (parseMathFact(rw)) wordSubjMap[k] = 'math';
              else if (rec.subject === 'vocab' || VOCAB_BY_WORD[k]) wordSubjMap[k] = 'vocab';
              else if (rec.subject === 'phonics') wordSubjMap[k] = 'phonics';
            });
          }
          Object.keys(cottage.placed || {}).forEach(function (zk) { recordWordSubj(cottage.placed[zk]); });
          Object.keys(cottage.memories || {}).forEach(function (mk) { recordWordSubj(cottage.memories[mk]); });
          var groups = { phonics: [], vocab: [], math: [] };
          craftedWords.forEach(function (cw) {
            var ck = cw.toLowerCase();
            var grp = parseMathFact(cw) ? 'math' : (wordSubjMap[ck] || (VOCAB_BY_WORD[ck] ? 'vocab' : 'phonics'));
            groups[grp].push(cw);
          });
          var activeGroupKeys = ['phonics', 'vocab', 'math'].filter(function (gk) { return groups[gk].length > 0; });
          var groupTitles = { phonics: 'Phonics', vocab: 'Vocabulary', math: 'Math' };
          function buildChipNode(cw) {
            if (/^[a-z'-]{2,30}$/i.test(cw) || parseMathFact(cw)) {
              var wBtn = htmlEl(doc, 'button', 'st-word-chip st-word-chip-btn', cw);
              wBtn.type = 'button';
              wBtn.setAttribute('data-st-wall-word', cw.toLowerCase());
              wBtn.setAttribute('aria-label', (trailClock(cw) ? 'Hear time ' : parseMathFact(cw) ? 'Hear fact ' : (soundTiles(cw).length || villageWordSection(run.visitor.id,cw)) ? 'Hear word ' : 'Hear spelling ') + cw);
              wBtn.addEventListener('click', function () { playCollection([cw], wBtn); });
              return wBtn;
            }
            var sp = htmlEl(doc, 'span', 'st-word-chip', cw);
            sp.setAttribute('data-st-wall-raw', cw.toLowerCase());
            return sp;
          }
          if (activeGroupKeys.length >= 2) {
            activeGroupKeys.forEach(function (gk) {
              var gWrap = htmlEl(doc, 'div', 'st-wall-group');
              gWrap.setAttribute('data-st-wall-group', gk);
              var gLabel = htmlEl(doc, 'p', 'st-wall-group-label', groupTitles[gk] + ' (' + groups[gk].length + ')');
              gWrap.appendChild(gLabel);
              var gChips = htmlEl(doc, 'div', 'st-word-chips');
              var gNodes = [];
              groups[gk].forEach(function (cw) {
                var cNode = buildChipNode(cw);
                gNodes.push({ el: cNode, key: cw.toLowerCase() });
                wallChipNodes.push({ el: cNode, key: cw.toLowerCase() });
                gChips.appendChild(cNode);
              });
              gWrap.appendChild(gChips);
              wallGroupNodes.push({ el: gWrap, labelEl: gLabel, title: groupTitles[gk], chips: gNodes });
              ww.appendChild(gWrap);
            });
          } else {
            var chips = htmlEl(doc, 'div', 'st-word-chips');
            craftedWords.forEach(function (cw) {
              var cNode = buildChipNode(cw);
              wallChipNodes.push({ el: cNode, key: cw.toLowerCase() });
              chips.appendChild(cNode);
            });
            ww.appendChild(chips);
          }
          var reviewPhonics = groups.phonics.filter(function (w) {
            return /^[a-z'-]{2,24}$/i.test(w) && (!options.offlineStudent || (run.subject === 'phonics' && run.words.indexOf(w) >= 0));
          });
          var reviewVocab = groups.vocab.filter(function (w) {
            return /^[a-z'-]{2,24}$/i.test(w) && (!options.offlineStudent || (run.subject === 'vocab' && run.words.indexOf(w) >= 0));
          });
          var reviewMath = groups.math.filter(function (w) {
            return !!parseMathFact(w) && (!options.offlineStudent || (run.subject === 'math' && run.words.indexOf(w) >= 0));
          });
          var reviewCountKinds = (reviewPhonics.length >= 4 ? 1 : 0) + (reviewVocab.length >= 4 ? 1 : 0) + (reviewMath.length >= 4 ? 1 : 0);
          if (reviewCountKinds > 0) {
            var revRow = htmlEl(doc, 'div', 'st-btn-row');
            if (reviewPhonics.length >= 4) {
              var revBtn = htmlEl(doc, 'button', 'st-btn st-btn-primary', reviewCountKinds > 1 ? 'Review phonics' : 'Review from my cottage');
              revBtn.type = 'button';
              revBtn.setAttribute('data-st-action', 'review-cottage-words');
              revBtn.addEventListener('click', function () {
                var picked = shuffle(reviewPhonics, mulberry32(hashSeed('review-' + cottage.day))).slice(0, 8);
                currentConfig = Object.assign({}, currentConfig, { subject: 'phonics', title: 'Cottage Cumulative Review', seed: 'review-' + cottage.day, words: picked });
                run = createStoryRun(Object.assign({}, currentConfig, { unlockedIds: cottage.unlockedIds, unlockedRooms: cottage.unlockedRooms, previousRoute: cottage.lastRoute }));
                notifyRunChange();
                startTrail();
              });
              revRow.appendChild(revBtn);
            }
            if (reviewVocab.length >= 4) {
              var revVocBtn = htmlEl(doc, 'button', 'st-btn', 'Review vocabulary');
              revVocBtn.type = 'button';
              revVocBtn.setAttribute('data-st-action', 'review-cottage-vocab');
              revVocBtn.addEventListener('click', function () {
                var pickedV = shuffle(reviewVocab, mulberry32(hashSeed('review-vocab-' + cottage.day))).slice(0, 8);
                currentConfig = Object.assign({}, currentConfig, { subject: 'vocab', title: 'Cottage Vocab Review', seed: 'review-vocab-' + cottage.day, words: hydrateVocabWords(pickedV) });
                run = createStoryRun(Object.assign({}, currentConfig, { unlockedIds: cottage.unlockedIds, unlockedRooms: cottage.unlockedRooms, previousRoute: cottage.lastRoute }));
                notifyRunChange();
                startTrail();
              });
              revRow.appendChild(revVocBtn);
            }
            if (reviewMath.length >= 4) {
              var revMathBtn = htmlEl(doc, 'button', 'st-btn', 'Review math facts');
              revMathBtn.type = 'button';
              revMathBtn.setAttribute('data-st-action', 'review-cottage-math');
              revMathBtn.addEventListener('click', function () {
                var pickedM = shuffle(reviewMath, mulberry32(hashSeed('review-math-' + cottage.day))).slice(0, 8);
                currentConfig = Object.assign({}, currentConfig, { subject: 'math', title: 'Cottage Math Review', seed: 'review-math-' + cottage.day, words: pickedM });
                run = createStoryRun(Object.assign({}, currentConfig, { unlockedIds: cottage.unlockedIds, unlockedRooms: cottage.unlockedRooms, previousRoute: cottage.lastRoute }));
                notifyRunChange();
                startTrail();
              });
              revRow.appendChild(revMathBtn);
            }
            ww.appendChild(revRow);
          }
          jBox.appendChild(ww);
        }
        if (masteredAll.length) {
          masteredBoxEl = htmlEl(doc, 'div', 'st-mastered-box');
          masteredBoxEl.setAttribute('data-st-journal-mastered', '1');
          masteredBoxEl.appendChild(htmlEl(doc, 'p', 'st-journal-summary', 'Mastered on first try (' + masteredAll.length + '):'));
          var mChips = htmlEl(doc, 'div', 'st-word-chips');
          wireRovingArrowKeys(mChips, '.st-word-chip-btn');
          masteredAll.slice(0, 18).forEach(function (mw) {
            var mBtn = htmlEl(doc, 'button', 'st-word-chip st-word-chip-btn st-mastered-chip', mw);
            mBtn.type = 'button';
            mBtn.setAttribute('data-st-mastered-word', mw.toLowerCase());
            mBtn.setAttribute('aria-label', (parseMathFact(mw) ? 'Hear mastered fact ' : soundTiles(mw).length ? 'Hear mastered word ' : 'Hear mastered spelling ') + mw);
            mBtn.addEventListener('click', function () { playCollection([mw], mBtn); });
            masteredChipNodes.push({ el: mBtn, key: mw.toLowerCase() });
            mChips.appendChild(mBtn);
          });
          if (masteredAll.length > 18) {
            masteredMoreEl = htmlEl(doc, 'span', 'st-word-chip', '+' + (masteredAll.length - 18) + ' more');
            mChips.appendChild(masteredMoreEl);
          }
          masteredBoxEl.appendChild(mChips);
          jBox.appendChild(masteredBoxEl);
        }
        var trickyBySubj = trickyData.bySubj;
        var trickyVocabNotes = trickyData.vocabNotes;
        var trickySubjKeys = trickyData.keys;
        if (trickySubjKeys.length) {
          trickyBoxEl = htmlEl(doc, 'div', 'st-tricky-box');
          trickyBoxEl.setAttribute('data-st-tricky-words', '1');
          var trickyHeading = (trickySubjKeys.length === 1 && trickySubjKeys[0] === 'math')
            ? 'Tricky math to revisit:'
            : (trickySubjKeys.indexOf('math') >= 0 ? 'Tricky items to revisit:' : 'Tricky words to revisit:');
          trickyBoxEl.appendChild(htmlEl(doc, 'p', 'st-journal-summary', trickyHeading));
          var tChips = htmlEl(doc, 'div', 'st-word-chips');
          wireRovingArrowKeys(tChips, '.st-word-chip-btn');
          trickySubjKeys.forEach(function (sk) {
            trickyBySubj[sk].slice(0, 8).forEach(function (tw) {
              var chip = htmlEl(doc, 'button', 'st-word-chip st-word-chip-btn st-tricky-chip', tw);
              chip.type = 'button';
              chip.setAttribute('data-st-tricky-word', tw.toLowerCase());
              chip.setAttribute('aria-label', (trailClock(tw) ? 'Hear tricky time ' : parseMathFact(tw) ? 'Hear tricky fact ' : (soundTiles(tw).length || villageWordSection(run.visitor.id,tw)) ? 'Hear tricky word ' : 'Hear tricky spelling ') + tw);
              chip.addEventListener('click', function () { playCollection([tw], chip); });
              trickyChipNodes.push({ el: chip, key: tw.toLowerCase() });
              tChips.appendChild(chip);
            });
          });
          trickyBoxEl.appendChild(tChips);
          var tRow = htmlEl(doc, 'div', 'st-btn-row');
          var tTitles = { phonics: 'Tricky Phonics Review', vocab: 'Tricky Vocab Review', math: 'Tricky Math Review',
            fractions:'Tricky Fraction Review', times:'Tricky Clock Review' };
          trickySubjKeys.forEach(function (sk) {
            trickyGroups(sk,trickyBySubj[sk]).forEach(function (group) {
              var list = group.words, type = group.type;
              var tBtn = htmlEl(doc, 'button', 'st-btn', 'Practice tricky ' + type + ' (' + list.length + ')');
              tBtn.type = 'button';
              tBtn.setAttribute('data-st-action', 'review-tricky-' + type);
              tBtn.addEventListener('click', function () {
                currentConfig = Object.assign({}, currentConfig, {
                  subject: sk, title: tTitles[type],
                  seed: 'tricky-' + type + '-' + cottage.day,
                  words: sk === 'vocab' ? hydrateVocabWords(list, trickyVocabNotes) : list
                });
                delete currentConfig.items;
                run = createStoryRun(Object.assign({}, currentConfig, { unlockedIds: cottage.unlockedIds, unlockedRooms: cottage.unlockedRooms, previousRoute: cottage.lastRoute }));
                notifyRunChange();
                startTrail();
              });
              tRow.appendChild(tBtn);
            });
          });
          trickyBoxEl.appendChild(tRow);
          jBox.appendChild(trickyBoxEl);
        }
        function applyJournalSearch() {
          var q = cleanStr(journalQuery, 60).toLowerCase();
          if (jClearBtn) jClearBtn.hidden = !q;
          var shownCount = 0, pctSum = 0, scoredCount = 0;
          logItemsMeta.forEach(function (meta) {
            var match = !q || meta.hay.indexOf(q) >= 0;
            meta.el.hidden = !match;
            if (match) shownCount++;
            if (match && typeof meta.pct === 'number') { scoredCount++; pctSum += meta.pct; }
          });
          if (jStats) {
            var label = shownCount + (q ? ' matching errand' : ' errand') + (shownCount === 1 ? '' : 's');
            if (!q && journalFilter !== 'all') label += ' (' + journalFilter + ')';
            if (scoredCount) label += ' · ' + Math.round(pctSum / scoredCount) + '% avg first-try';
            if (!q && journalFilter === 'all' && availSubjects.length >= 2) label += ' · ' + availSubjects.length + ' subjects';
            jStats.textContent = label;
          }
          if (jEmptyEl) jEmptyEl.hidden = !logItemsMeta.length || shownCount > 0;
          wallChipNodes.forEach(function (cn) { cn.el.hidden = !!q && cn.key.indexOf(q) < 0; });
          wallGroupNodes.forEach(function (gn) {
            var visChips = gn.chips.filter(function (cn) { return !cn.el.hidden; }).length;
            gn.el.hidden = visChips === 0;
            if (gn.labelEl) gn.labelEl.textContent = gn.title + ' (' + visChips + ')';
          });
          if (masteredBoxEl) {
            var visMastered = 0;
            masteredChipNodes.forEach(function (mn) {
              var mMatch = !q || mn.key.indexOf(q) >= 0;
              mn.el.hidden = !mMatch;
              if (mMatch) visMastered += 1;
            });
            if (masteredMoreEl) masteredMoreEl.hidden = !!q;
            masteredBoxEl.hidden = !!q && visMastered === 0;
          }
          if (trickyBoxEl) {
            var visTricky = 0;
            trickyChipNodes.forEach(function (tn) {
              var tMatch = !q || tn.key.indexOf(q) >= 0;
              tn.el.hidden = !tMatch;
              if (tMatch) visTricky += 1;
            });
            trickyBoxEl.hidden = !!q && visTricky === 0;
          }
          if (jStoriesBoxEl) {
            var visStories = 0;
            jStoryChipNodes.forEach(function (sn) {
              var sMatch = !q || sn.key.indexOf(q) >= 0;
              sn.el.hidden = !sMatch;
              if (sMatch) visStories += 1;
            });
            if (jStoriesMoreEl) jStoriesMoreEl.hidden = !!q;
            jStoriesBoxEl.hidden = !!q && visStories === 0;
          }
        }
        if (jSearchInput) {
          jSearchInput.addEventListener('input', function () {
            journalQuery = jSearchInput.value;
            applyJournalSearch();
          });
        }
        if (jClearBtn) {
          jClearBtn.addEventListener('click', function () {
            journalQuery = '';
            if (jSearchInput) { jSearchInput.value = ''; jSearchInput.focus(); }
            applyJournalSearch();
          });
        }
        applyJournalSearch();
        stage.appendChild(jBox);
      }

      if (showAlbum) {
        var aBox = htmlEl(doc, 'div', 'st-album'); aBox.id = albumPanelId; aBox.setAttribute('data-st-album', '1'); aBox.setAttribute('role', 'region'); aBox.setAttribute('aria-label', 'Craft Album');
        var aHeadRow = htmlEl(doc, 'div', 'st-btn-row st-album-head-row');
        aHeadRow.appendChild(htmlEl(doc, 'h3', 'st-plaque-title', 'Craft Album (' + (cottage.unlockedIds || []).length + ' / ' + CRAFT_ITEMS.length + ')'));
        var sgAlbBtn = htmlEl(doc, 'button', 'st-btn', 'Stargazer sky (' + ((cottage.completedRoutes || []).length) + '/18)');
        sgAlbBtn.type = 'button';
        sgAlbBtn.setAttribute('data-st-action', 'open-stargazer');
        sgAlbBtn.setAttribute('aria-haspopup', 'dialog');
        sgAlbBtn.addEventListener('click', function () { openStargazerDialog(sgAlbBtn); });
        aHeadRow.appendChild(sgAlbBtn);
        var scrapBtn = htmlEl(doc, 'button', 'st-btn', 'Print keepsake scrapbook');
        scrapBtn.type = 'button';
        scrapBtn.setAttribute('data-st-action', 'print-scrapbook');
        scrapBtn.addEventListener('click', function () {
          var scHtml = buildPrintableScrapbookHtml(cottage, doc, { weather: activeWeather(), homeLang: currentConfig.homeLang });
          if (scHtml) {
            triggerOfflineHtmlDownload(win, doc, 'wordwright-keepsake-scrapbook.html', scHtml);
            announce('Saved printable cottage keepsake scrapbook.');
          }
        });
        aHeadRow.appendChild(scrapBtn);
        var albCrossBtn = htmlEl(doc, 'button', 'st-btn', 'Friendship Stamps (' + ((cottage.crossovers || []).length) + '/' + CROSSOVER_QUESTS.length + ')');
        albCrossBtn.type = 'button';
        albCrossBtn.setAttribute('data-st-action', 'album-open-crossovers');
        albCrossBtn.addEventListener('click', function () { openCrossoverQuestRoom(albCrossBtn); });
        aHeadRow.appendChild(albCrossBtn);
        var albPcBtn = htmlEl(doc, 'button', 'st-btn', 'Create trail postcard');
        albPcBtn.type = 'button';
        albPcBtn.setAttribute('data-st-action', 'album-open-postcard');
        albPcBtn.addEventListener('click', function () { openPostcardCreatorModal(albPcBtn); });
        aHeadRow.appendChild(albPcBtn);
        aBox.appendChild(aHeadRow);
        var savedZinesList = Array.isArray(cottage.zines) ? cottage.zines : [];
        var albumTabSpecs = [
          { id: 'all', label: 'All rooms' },
          { id: 'cottage', label: 'Inside Cottage' },
          { id: 'porch', label: 'Front Porch' },
          { id: 'observatory', label: 'Attic Observatory' },
          { id: 'zines', label: 'Saved Zines (' + savedZinesList.length + ')' }
        ];
        var albumTabs = htmlEl(doc, 'div', 'st-album-tabs');
        albumTabs.setAttribute('data-st-album-tabs', '1');
        albumTabs.setAttribute('role', 'group');
        albumTabs.setAttribute('aria-label', 'Filter Craft Album');
        albumTabSpecs.forEach(function (tab) {
          var tb = htmlEl(doc, 'button', 'st-btn', tab.label);
          tb.type = 'button';
          tb.setAttribute('data-st-album-filter', tab.id);
          tb.setAttribute('aria-pressed', String(albumFilter === tab.id));
          tb.addEventListener('click', function () {
            albumFilter = tab.id;
            announce('Showing ' + tab.label);
            renderAndRefocus('[data-st-album-filter="' + tab.id + '"]');
          });
          albumTabs.appendChild(tb);
        });
        wireRovingArrowKeys(albumTabs, 'button');
        aBox.appendChild(albumTabs);
        if (Array.isArray(cottage.crossovers) && cottage.crossovers.length && albumFilter !== 'zines') {
          var stampRow = htmlEl(doc, 'div', 'st-badges-row st-crossover-stamps');
          stampRow.setAttribute('data-st-crossover-stamps', '1');
          cottage.crossovers.forEach(function (cid) {
            var cq = CROSSOVER_BY_ID[cid];
            if (cq) stampRow.appendChild(htmlEl(doc, 'span', 'st-badge-chip st-badge-chip-earned', '★ ' + cq.stamp + ' (' + cq.pairLabel + ')'));
          });
          aBox.appendChild(stampRow);
        }
        if (albumFilter !== 'zines') appendBadgeShelf(aBox, false);
        if (albumFilter === 'zines') {
          aBox.appendChild(htmlEl(doc, 'p', 'st-album-group-title', 'Saved Retell Zines (' + savedZinesList.length + ')'));
          if (!savedZinesList.length) {
            var emptyZ = htmlEl(doc, 'p', 'st-copy', 'No saved retell zines yet. Open a story from My Adventures in Storybooks to stamp and save a 3-panel zine!');
            emptyZ.setAttribute('data-st-album-zines-empty', '1');
            aBox.appendChild(emptyZ);
          } else {
            var zGrid = htmlEl(doc, 'div', 'st-album-grid');
            zGrid.setAttribute('data-st-album-zines', '1');
            savedZinesList.forEach(function (z) {
              var zCard = htmlEl(doc, 'article', 'st-album-zine-card');
              zCard.setAttribute('data-st-album-zine-card', z.id);
              zCard.appendChild(htmlEl(doc, 'strong', '', z.title || 'My Picture-Tile Zine'));
              zCard.appendChild(htmlEl(doc, 'span', 'hint', 'Day ' + (Number(z.day) || 1)));
              var zPanelsRow = htmlEl(doc, 'div', 'st-zine-stamps');
              (Array.isArray(z.panels) ? z.panels : []).forEach(function (p) {
                var pChip = htmlEl(doc, 'span', 'st-pill');
                pChip.appendChild(buildZineStampSvg(doc, p.stamp));
                var stLabel = (ZINE_STAMP_BY_ID[p.stamp] && ZINE_STAMP_BY_ID[p.stamp].label) || p.stamp;
                var wText = Array.isArray(p.words) && p.words.length ? (' · ' + p.words.join(', ')) : '';
                pChip.appendChild(doc.createTextNode(' ' + p.stage + ': ' + stLabel + wText));
                zPanelsRow.appendChild(pChip);
              });
              zCard.appendChild(zPanelsRow);
              var printZBtn = htmlEl(doc, 'button', 'st-btn', 'Print Zine');
              printZBtn.type = 'button';
              printZBtn.setAttribute('data-st-album-print-zine', z.id);
              printZBtn.addEventListener('click', function () {
                var htmlStr = buildPrintableRetellZineHtml(z, doc);
                triggerOfflineHtmlDownload(win, doc, 'story-trail-retell-zine.html', htmlStr);
                announce('Downloaded printable retell zine.');
              });
              zCard.appendChild(printZBtn);
              zGrid.appendChild(zCard);
            });
            aBox.appendChild(zGrid);
          }
        } else {
        var placedIds = Object.create(null);
        var placedZoneByItemId = Object.create(null);
        Object.keys(cottage.placed || {}).forEach(function (zk) { if (cottage.placed[zk] && cottage.placed[zk].itemId) { placedIds[cottage.placed[zk].itemId] = true; placedZoneByItemId[cottage.placed[zk].itemId] = zk; } });
        var roomMeta = [['cottage', 'Inside Cottage'], ['porch', 'Front Porch'], ['observatory', 'Attic Observatory']];
        var visibleRooms = albumFilter === 'all' ? roomMeta : roomMeta.filter(function (pair) { return pair[0] === albumFilter; });
        visibleRooms.forEach(function (pair) {
          var rKey = pair[0], rLabel = pair[1];
          aBox.appendChild(htmlEl(doc, 'p', 'st-album-group-title', rLabel));
          var grid = htmlEl(doc, 'div', 'st-album-grid');
          CRAFT_ITEMS.filter(function (it) { return it.room === rKey; }).forEach(function (it) {
            var unlockedItem = (cottage.unlockedIds || []).indexOf(it.id) >= 0;
            var isPlaced = unlockedItem && !!placedIds[it.id];
            var card = htmlEl(doc, unlockedItem ? 'button' : 'div', 'st-album-card' + (unlockedItem ? ' st-album-card-btn' : '') + (unlockedItem ? '' : ' st-album-locked'));
            if (unlockedItem) {
              card.type = 'button';
              card.setAttribute('data-st-album-jump', it.id);
              card.addEventListener('click', function () {
                activeRoom = it.room;
                selectedPlaqueZone = isPlaced ? (placedZoneByItemId[it.id] || it.zone) : it.zone;
                showAlbum = false;
                announce((isPlaced ? 'Viewing ' : 'Opening storage for ') + it.name + ' in ' + rLabel);
                renderAndRefocus((isPlaced ? '[data-st-plaque="' : '[data-st-storage-plaque="') + selectedPlaqueZone + '"] button');
              });
            }
            if (!unlockedItem) {
              card.setAttribute('data-st-album-locked', '1');
              var lockCharm = htmlEl(doc, 'span', 'st-album-charm-locked');
              lockCharm.appendChild(buildCharmSvg(doc, it.charm, 20));
              card.appendChild(lockCharm);
            } else {
              card.appendChild(buildCharmSvg(doc, it.charm, 24));
            }
            var info = htmlEl(doc, 'div', '');
            info.appendChild(htmlEl(doc, 'strong', '', it.name));
            var zLabel = ZONE_BY_ID[it.zone] ? ZONE_BY_ID[it.zone].label : it.zone;
            var subText = unlockedItem
              ? (placedIds[it.id] ? 'Placed' : 'In storage')
              : (rKey === 'porch' && !porchOpen ? 'Unlocks with Front Porch (3 inside)' : (rKey === 'observatory' && !obsOpen ? 'Unlocks with Observatory (6 total)' : "Available on today's trail"));
            if (unlockedItem && !isPlaced && cottage.memories && cottage.memories[it.id] && cottage.memories[it.id].words && cottage.memories[it.id].words.length) {
              card.title = 'Remembered words: ' + cottage.memories[it.id].words.join(', ');
            }
            var metaLine = htmlEl(doc, 'div', 'hint', zLabel);
            info.appendChild(metaLine);
            info.appendChild(htmlEl(doc, 'span', 'st-album-badge' + (isPlaced ? ' st-album-badge-placed' : ''), subText));
            card.appendChild(info);
            grid.appendChild(card);
          });
          aBox.appendChild(grid);
        });
        }
        stage.appendChild(aBox);
      }

      if (!pendingItemId && Array.isArray(run.rewardOptions) && run.rewardOptions.length >= 2) {
        var wishBar = htmlEl(doc, 'div', 'st-wish-bar');
        wishBar.setAttribute('data-st-wish-bar', '1');
        wishBar.appendChild(htmlEl(doc, 'span', 'st-custom-label', "Today's blueprint wish:"));
        var wishGroup = htmlEl(doc, 'div', 'st-custom-group');
        run.rewardOptions.forEach(function (opt) {
          var wb = htmlEl(doc, 'button', 'st-mini-pill', opt.name + ' (' + ZONE_BY_ID[opt.zone].label + ')');
          wb.type = 'button';
          wb.setAttribute('data-st-wish', opt.id);
          wb.setAttribute('aria-pressed', run.reward.id === opt.id ? 'true' : 'false');
          wb.addEventListener('click', function () {
            run.reward = opt;
            announce('Chosen blueprint: ' + opt.name);
            renderAndRefocus('[data-st-wish="' + opt.id + '"]');
          });
          wishGroup.appendChild(wb);
        });
        wishBar.appendChild(wishGroup);
        drawer.appendChild(wishBar);
      }

      if (unlockCelebration && !pendingItemId) {
        var uBanner = htmlEl(doc, 'div', 'st-unlock-banner');
        uBanner.setAttribute('data-st-unlock-banner', unlockCelebration.id);
        uBanner.setAttribute('role', 'status');
        uBanner.appendChild(htmlEl(doc, 'h3', 'st-plaque-title', unlockCelebration.title));
        uBanner.appendChild(htmlEl(doc, 'p', 'st-copy', unlockCelebration.copy));
        var uRow = htmlEl(doc, 'div', 'st-btn-row');
        var uGo = htmlEl(doc, 'button', 'st-btn st-btn-primary', unlockCelebration.actionLabel);
        uGo.type = 'button'; uGo.setAttribute('data-st-action', 'visit-unlock');
        uGo.addEventListener('click', function () {
          var targetRoom = unlockCelebration.targetRoom;
          var openAlb = !!unlockCelebration.openAlbum;
          unlockCelebration = null; selectedPlaqueZone = '';
          if (openAlb) { showAlbum = true; showJournal = false; announce('Opened Craft Album for Chapter 5: Harbor Festival.'); }
          else if (targetRoom) { activeRoom = targetRoom; announce('Entered ' + (targetRoom === 'observatory' ? 'Attic Observatory' : 'Front Porch') + '.'); }
          render();
          var uFocus = openAlb ? stage.querySelector('[data-st-action="toggle-album"]') : (targetRoom ? stage.querySelector('[data-st-room="' + targetRoom + '"]') : null);
          if (uFocus && typeof uFocus.focus === 'function') uFocus.focus();
        });
        uRow.appendChild(uGo);
        var uDis = htmlEl(doc, 'button', 'st-btn', 'Dismiss');
        uDis.type = 'button'; uDis.setAttribute('data-st-action', 'dismiss-unlock');
        uDis.addEventListener('click', function () { unlockCelebration = null; render(); var dFocus = stage.querySelector('[data-st-room="' + activeRoom + '"]'); if (dFocus && typeof dFocus.focus === 'function') dFocus.focus(); });
        uRow.appendChild(uDis);
        uBanner.appendChild(uRow);
        stage.appendChild(uBanner);
      }

      var tabs = htmlEl(doc, 'div', 'st-room-tabs'); tabs.setAttribute('role', 'group'); tabs.setAttribute('aria-label', 'Choose cottage room');
      wireRovingArrowKeys(tabs, '.st-room-tab');
      [['cottage', 'Inside Cottage (' + indoorCount + '/6)', true], ['porch', porchOpen ? ('Front Porch (' + porchCount + '/6)') : ('Front Porch (' + Math.min(3, indoorCount) + '/3 inside)'), porchOpen], ['observatory', obsOpen ? ('Observatory (' + obsCount + '/6)') : ('Observatory (' + Math.min(6, totalCount) + '/6 total)'), obsOpen]].forEach(function (spec) {
        var b = htmlEl(doc, 'button', 'st-room-tab', spec[1]); b.type = 'button';
        b.setAttribute('data-st-room', spec[0]); b.setAttribute('aria-pressed', activeRoom === spec[0] ? 'true' : 'false'); b.disabled = !spec[2];
        b.addEventListener('click', function () { if (spec[2]) { activeRoom = spec[0]; selectedPlaqueZone = ''; itemNoteText = ''; itemNoteId = ''; clockNoteText = ''; hotspotNoteId = ''; render(); var rf = stage.querySelector('[data-st-room="' + spec[0] + '"]'); if (rf && typeof rf.focus === 'function') rf.focus(); } });
        tabs.appendChild(b);
      });
      if (obsOpen) {
        var sgTabBtn = htmlEl(doc, 'button', 'st-room-tab st-stargazer-tab', '\u2605 Stargazer (' + ((cottage.completedRoutes || []).length) + '/18)');
        sgTabBtn.type = 'button';
        sgTabBtn.setAttribute('data-st-action', 'open-stargazer');
        sgTabBtn.setAttribute('aria-haspopup', 'dialog');
        sgTabBtn.addEventListener('click', function () { openStargazerDialog(sgTabBtn); });
        tabs.appendChild(sgTabBtn);
      }
      stage.appendChild(tabs);
      var progWrap = htmlEl(doc, 'div', 'st-progress-wrap');
      progWrap.setAttribute('data-st-room-progress', '1');
      var progPct = Math.round((totalCount / ALL_ZONES.length) * 100);
      var progLabel = !porchOpen
        ? ((3 - Math.min(3, indoorCount)) + ' more inside to unlock Front Porch')
        : (!obsOpen ? ((6 - Math.min(6, totalCount)) + ' more total to unlock Observatory') : ('All 3 rooms open — ' + totalCount + ' / ' + ALL_ZONES.length + ' spots furnished'));
      var progBar = htmlEl(doc, 'progress', 'st-progress-bar');
      progBar.max = ALL_ZONES.length;
      progBar.value = totalCount;
      progBar.setAttribute('aria-label', 'Cottage furnishing progress: ' + progLabel);
      progWrap.appendChild(progBar);
      progWrap.appendChild(htmlEl(doc, 'span', 'st-progress-label', progLabel));
      stage.appendChild(progWrap);
      if (clockNoteText) {
        var clkEl = htmlEl(doc, 'p', 'st-clock-note', clockNoteText);
        clkEl.setAttribute('data-st-clock-note', '1');
        clkEl.setAttribute('data-st-hotspot-id', hotspotNoteId || 'clock');
        stage.appendChild(clkEl);
      }

      var svgWrap = htmlEl(doc, 'div', 'st-svg-wrap st-hero-frame');
      svgWrap.setAttribute('data-st-hero-frame', '1');
      var cottageGarden = cottage.storyGarden ? normalizeStoryGarden(cottage.storyGarden) : null;
      var hideGardenHere = isCozyGardenHidden();
      var readyNoticeCountHere = hideGardenHere ? 0 : getVillageNotices(cottage).filter(function (n) { return n.ready && !n.claimed; }).length;
      var zoneHandlers = {
        selectedZoneId: selectedPlaqueZone,
        justPlacedZoneId: justPlacedZoneId,
        companionId: cottage.companion,
        dimmedItems: dimmedItems,
        hideCozyGarden: hideGardenHere,
        gardenCrafted: (!hideGardenHere && cottageGarden && Array.isArray(cottageGarden.crafted)) ? cottageGarden.crafted : [],
        gardenPlots: (!hideGardenHere && cottageGarden && Array.isArray(cottageGarden.plots)) ? cottageGarden.plots : [],
        readyNoticeCount: readyNoticeCountHere,
        onGardenKeepsakeClick: function (recipeId) {
          clockNoteText = GARDEN_KEEPSAKE_NOTES[recipeId] || 'Handcrafted from your Story Garden harvest!';
          hotspotNoteId = 'keepsake-' + recipeId;
          var craftAudioKey = 'garden:craft:' + recipeId;
          if (udl.sound && Object.prototype.hasOwnProperty.call(GARDEN_AUDIO_LINES, craftAudioKey)) {
            playGardenAudioClip(craftAudioKey, GARDEN_AUDIO_LINES[craftAudioKey], null);
          } else {
            maybeChime('step');
          }
          announce(clockNoteText);
          renderAndRefocus('[data-st-cottage-keepsake="' + recipeId + '"]');
        },
        onOpenGardenFromWindow: function () {
          var wbEl = stage.querySelector('[data-st-cottage-window-garden="1"], [data-st-porch-garden-bed="1"]');
          openStoryGarden(wbEl || stage);
        },
        onOpenNoticeFromPorch: function () {
          var npEl = stage.querySelector('[data-st-porch-notice-post="1"]');
          openNoticeBoard(npEl || stage);
        },
        onCompanionClick: greetCompanion,
        onClockClick: function (moodId) {
          clockNoteText = CLOCK_MOOD_NOTES[moodId] || CLOCK_MOOD_NOTES['sunny-meadow'];
          hotspotNoteId = 'clock';
          maybeChime('step');
          announce(clockNoteText);
          renderAndRefocus('[data-st-art="wall-clock"]');
        },
        onHotspotClick: function (id) {
          clockNoteText = HOTSPOT_NOTES[id] || '';
          hotspotNoteId = id;
          maybeChime('step');
          announce(clockNoteText);
          renderAndRefocus('[data-st-room-hotspot="' + id + '"]');
        },
        onZoneClick: function (zoneId) {
          if (pendingItemId && ITEM_BY_ID[pendingItemId].zone === zoneId) { placePendingItem(zoneId); return; }
          if (cottage.placed[zoneId]) { selectedPlaqueZone = zoneId; renderAndRefocus('[data-st-plaque="' + zoneId + '"] button'); announce('Opened memory plaque for ' + ITEM_BY_ID[cottage.placed[zoneId].itemId].name); return; }
          var storedHere = CRAFT_ITEMS.filter(function (cand) { return cand.zone === zoneId && cottage.unlockedIds.indexOf(cand.id) >= 0; });
          if (storedHere.length) { selectedPlaqueZone = zoneId; renderAndRefocus('[data-st-storage-plaque="' + zoneId + '"] button'); announce('Opened storage for ' + ZONE_BY_ID[zoneId].label); return; }
          if (zoneId === 'hearth') {
            clockNoteText = HOTSPOT_NOTES.hearth;
            hotspotNoteId = 'hearth';
          } else {
            var possible = CRAFT_ITEMS.filter(function (cand) { return cand.zone === zoneId; }).map(function (cand) { return cand.name; });
            clockNoteText = ZONE_BY_ID[zoneId].label + ' · ' + (possible.length ? 'Finish a trail to craft a piece for this spot, like the ' + possible[0] + '.' : 'An empty spot for your next keepsake.');
            hotspotNoteId = zoneId;
          }
          maybeChime('step');
          announce(clockNoteText);
          renderAndRefocus('[data-st-zone="' + zoneId + '"]');
        }
      };
      var heroSvg = (activeRoom === 'observatory' && obsOpen)
        ? buildObservatorySvg(doc, activeWeather(), cottage.placed, pendingItemId, zoneHandlers, cottage.wallPalette)
        : ((activeRoom === 'porch' && porchOpen)
          ? buildPorchSvg(doc, activeWeather(), cottage.placed, pendingItemId, Object.assign({}, zoneHandlers, { seasonId: activeSeason().id }))
          : buildCottageSvg(doc, activeWeather(), cottage.placed, pendingItemId, Object.assign({}, zoneHandlers, { seasonId: activeSeason().id }), cottage.wallPalette));
      appendWeatherAtmosphereLayer(heroSvg, doc, activeWeather().id);
      svgWrap.appendChild(heroSvg);
      if (companionHopPending) {
        var hopBadge = svgWrap.querySelector('[data-st-room-companion]');
        if (hopBadge) addSvgClassToken(hopBadge, 'st-companion-hop');
        companionHopPending = false;
      }
      justPlacedZoneId = '';
      stage.appendChild(svgWrap);

      if (selectedPlaqueZone && cottage.placed[selectedPlaqueZone]) {
        var rec = cottage.placed[selectedPlaqueZone], item = ITEM_BY_ID[rec.itemId];
        var plaque = htmlEl(doc, 'div', 'st-plaque'); plaque.setAttribute('data-st-plaque', selectedPlaqueZone);
        plaque.appendChild(htmlEl(doc, 'h3', 'st-plaque-title', item.name + ' (' + ZONE_BY_ID[selectedPlaqueZone].label + ')'));
        plaque.appendChild(htmlEl(doc, 'p', 'st-copy', item.desc));
        plaque.appendChild(htmlEl(doc, 'p', 'st-plaque-words', 'Crafted with: ' + (rec.words && rec.words.length ? rec.words.join(', ') : 'Starter set')));
        var interactSpec = ITEM_INTERACTIONS[item.id];
        if (interactSpec && itemNoteId === item.id && itemNoteText) {
          var iNoteEl = htmlEl(doc, 'p', 'st-item-note', itemNoteText);
          iNoteEl.setAttribute('data-st-item-note', item.id);
          iNoteEl.setAttribute('role', 'status');
          plaque.appendChild(iNoteEl);
        }
        var prow = htmlEl(doc, 'div', 'st-btn-row');
        if (interactSpec) {
          var iBtn = htmlEl(doc, 'button', 'st-btn', interactSpec.toggleGlow ? (dimmedItems[item.id] ? 'Relight glow' : interactSpec.label) : interactSpec.label);
          iBtn.type = 'button';
          iBtn.setAttribute('data-st-item-interact', item.id);
          if (interactSpec.toggleGlow) iBtn.setAttribute('aria-pressed', dimmedItems[item.id] ? 'false' : 'true');
          iBtn.addEventListener('click', function () {
            if (interactSpec.toggleGlow) {
              dimmedItems[item.id] = !dimmedItems[item.id];
              cottage.dimmedIds = Object.keys(dimmedItems).filter(function (dk) { return !!dimmedItems[dk] && ITEM_INTERACTIONS[dk] && ITEM_INTERACTIONS[dk].toggleGlow; });
              saveProfile();
              itemNoteText = dimmedItems[item.id] ? interactSpec.offNote : interactSpec.onNote;
            } else {
              itemNoteText = interactSpec.note;
            }
            itemNoteId = item.id;
            maybeChime(interactSpec.chime || 'step');
            announce(itemNoteText);
            renderAndRefocus('[data-st-item-interact="' + item.id + '"]');
          });
          prow.appendChild(iBtn);
        }
        if (item.id === 'brass-telescope' || item.id === 'star-spyglass') {
          var sgPlaqueBtn = htmlEl(doc, 'button', 'st-btn', 'Open Stargazer sky');
          sgPlaqueBtn.type = 'button';
          sgPlaqueBtn.setAttribute('data-st-action', 'open-stargazer');
          sgPlaqueBtn.setAttribute('aria-haspopup', 'dialog');
          sgPlaqueBtn.addEventListener('click', function () { openStargazerDialog(sgPlaqueBtn); });
          prow.appendChild(sgPlaqueBtn);
        }
        var replayBtn = htmlEl(doc, 'button', 'st-btn st-btn-primary', 'Replay this set'); replayBtn.type = 'button';
        var recSubject = rec.subject || (rec.words.length && rec.words.every(function (w) { return parseMathFact(w) || trailFraction(w) || trailClock(w); }) ? 'math' : (run.subject === 'vocab' ? 'vocab' : 'phonics'));
        var unavailable = options.offlineStudent && (run.subject !== recSubject || rec.words.some(function (w) { return run.words.indexOf(w) < 0; }));
        replayBtn.disabled = !!unavailable || !rec.words.length;
        if (unavailable) replayBtn.textContent = 'Replay in the original lesson file';
        replayBtn.addEventListener('click', function () {
          currentConfig = Object.assign({}, currentConfig, { subject: recSubject, title: rec.title || run.title,
            story:rec.page && rec.page.village || currentConfig.story,
            words: recSubject === 'vocab' ? hydrateVocabWords(rec.words, rec.vocabNotes) : lessonContent(recSubject, currentConfig.words, rec.words), seed: rec.seed || 'replay-' + cottage.day });
          run = createStoryRun(Object.assign({}, currentConfig, { unlockedIds: cottage.unlockedIds, unlockedRooms: cottage.unlockedRooms, previousRoute: cottage.lastRoute }));
          if (typeof options.onReplayWords === 'function') options.onReplayWords(rec);
          notifyRunChange();
          startTrail();
        });
        prow.appendChild(replayBtn);
        keepsakeActivities(prow, rec);
        if (rec.words && rec.words.length) {
          var readPlaqueBtn = htmlEl(doc, 'button', 'st-audio-btn', 'Hear plaque words');
          readPlaqueBtn.type = 'button'; readPlaqueBtn.setAttribute('data-st-read-plaque', '1');
          readPlaqueBtn.addEventListener('click', function () { playCollection(rec.words, readPlaqueBtn); });
          prow.appendChild(readPlaqueBtn);
        }
        CRAFT_ITEMS.filter(function (cand) { return cand.zone === selectedPlaqueZone && cand.id !== item.id && cottage.unlockedIds.indexOf(cand.id) >= 0; }).forEach(function (alt) {
          var swBtn = htmlEl(doc, 'button', 'st-btn', 'Swap to ' + alt.name); swBtn.type = 'button'; swBtn.setAttribute('data-st-swap', alt.id);
          swBtn.addEventListener('click', function () {
            if (!cottage.memories) cottage.memories = Object.create(null);
            if (rec.words && rec.words.length) { var outMem = normalizeMemoryRec(rec); if (outMem) cottage.memories[item.id] = outMem; }
            var altMem = cottage.memories[alt.id];
            cottage.placed[selectedPlaqueZone] = (altMem && altMem.words && altMem.words.length)
              ? Object.assign({ itemId: alt.id, zone: selectedPlaqueZone }, altMem)
              : Object.assign({}, rec, { itemId: alt.id });
            itemNoteText = ''; itemNoteId = ''; saveProfile(); announce('Swapped to ' + alt.name); renderAndRefocus('[data-st-plaque="' + selectedPlaqueZone + '"] button');
          });
          prow.appendChild(swBtn);
        });
        var storeBtn = htmlEl(doc, 'button', 'st-btn', 'Move to storage'); storeBtn.type = 'button'; storeBtn.setAttribute('data-st-remove-zone', selectedPlaqueZone);
        storeBtn.addEventListener('click', function () {
          if (!cottage.memories) cottage.memories = Object.create(null);
          if (rec.words && rec.words.length) { var savedMem = normalizeMemoryRec(rec); if (savedMem) cottage.memories[item.id] = savedMem; }
          var prevZoneStore = selectedPlaqueZone;
          delete cottage.placed[selectedPlaqueZone]; saveProfile(); announce('Moved ' + item.name + ' to storage.'); selectedPlaqueZone = ''; itemNoteText = ''; itemNoteId = ''; render();
          var zfStore = prevZoneStore && stage.querySelector('[data-st-zone="' + prevZoneStore + '"]');
          if (zfStore && typeof zfStore.focus === 'function') zfStore.focus();
        });
        prow.appendChild(storeBtn);
        var closeBtn = htmlEl(doc, 'button', 'st-btn', 'Close plaque'); closeBtn.type = 'button'; closeBtn.setAttribute('data-st-action', 'close-plaque'); closeBtn.addEventListener('click', function () { var prevZone = selectedPlaqueZone; selectedPlaqueZone = ''; itemNoteText = ''; itemNoteId = ''; render(); var zf = prevZone && stage.querySelector('[data-st-zone="' + prevZone + '"]'); if (zf && typeof zf.focus === 'function') zf.focus(); });
        prow.appendChild(closeBtn); plaque.appendChild(prow); stage.appendChild(plaque);
      } else if (selectedPlaqueZone && ZONE_BY_ID[selectedPlaqueZone]) {
        var restoreList = CRAFT_ITEMS.filter(function (cand) { return cand.zone === selectedPlaqueZone && cottage.unlockedIds.indexOf(cand.id) >= 0; });
        if (restoreList.length) {
          var sPlaque = htmlEl(doc, 'div', 'st-plaque'); sPlaque.setAttribute('data-st-storage-plaque', selectedPlaqueZone);
          sPlaque.appendChild(htmlEl(doc, 'h3', 'st-plaque-title', ZONE_BY_ID[selectedPlaqueZone].label + ' Storage'));
          sPlaque.appendChild(htmlEl(doc, 'p', 'st-copy', 'Bring back a stored piece for this spot.'));
          var sRow = htmlEl(doc, 'div', 'st-btn-row');
          restoreList.forEach(function (cand) {
            var rBtn = htmlEl(doc, 'button', 'st-btn st-btn-primary', 'Place ' + cand.name);
            rBtn.type = 'button'; rBtn.setAttribute('data-st-restore-item', cand.id);
            rBtn.addEventListener('click', function () {
              var candMem = cottage.memories && cottage.memories[cand.id];
              cottage.placed[selectedPlaqueZone] = (candMem && candMem.words && candMem.words.length)
                ? Object.assign({ itemId: cand.id, zone: selectedPlaqueZone }, candMem)
                : { itemId: cand.id, zone: selectedPlaqueZone, words: [], title: cand.name, seed: 'storage', day: cottage.day };
              itemNoteText = ''; itemNoteId = '';
              saveProfile(); announce('Placed ' + cand.name + ' back in ' + ZONE_BY_ID[selectedPlaqueZone].label + '.'); renderAndRefocus('[data-st-plaque="' + selectedPlaqueZone + '"] button');
            });
            sRow.appendChild(rBtn);
            keepsakeActivities(sRow, cottage.memories[cand.id]);
          });
          var sClose = htmlEl(doc, 'button', 'st-btn', 'Close'); sClose.type = 'button'; sClose.setAttribute('data-st-action', 'close-storage'); sClose.addEventListener('click', function () { var prevZone = selectedPlaqueZone; selectedPlaqueZone = ''; render(); var zf = prevZone && stage.querySelector('[data-st-zone="' + prevZone + '"]'); if (zf && typeof zf.focus === 'function') zf.focus(); });
          sRow.appendChild(sClose); sPlaque.appendChild(sRow); stage.appendChild(sPlaque);
        }
      }
      if (!pendingItemId) {
        var rName = run.reward.room === 'observatory' ? 'Observatory · ' : (run.reward.room === 'porch' ? 'Front Porch · ' : '');
        var stops = world ? world.jobs : run.route.map(function (key) { return SCENE_SHORT_LABELS[key] || key; });
        stage.appendChild(htmlEl(doc, 'p', 'st-errand-note', "Today’s keepsake is the " + run.reward.name + ' (' + rName + ZONE_BY_ID[run.reward.zone].label + ') · ' + stops.join(' → ') + ' · ' + run.words.length + ' items ready.'));
      }
    }

    // Work with the material that earned the piece, even when a different
    // lesson is open. This never changes the active assignment or its marks.
    function keepsakeActivities(parent, rec) {
      if (!rec || !rec.words || !rec.words.length) return;
      var page = rec.page, subject = rec.subject || 'phonics';
      var word = page && rec.words.indexOf(page.word) >= 0 ? page.word : rec.words[0];
      if (page && page.effect) {
        practiceButton(parent, 'keepsake-story', 'Day ' + rec.day + ' · ' + pageName(page), function (b) {
          openMyStory(b, page);
        });
      }
      if (subject === 'math' && !trailFraction(word) && !trailClock(word) && !parseMathFact(word)) return;
      var clue = subject === 'vocab' && ((rec.vocabNotes && rec.vocabNotes[word]) || VOCAB_BY_WORD[word]);
      practiceButton(parent, 'keepsake-build', (subject === 'math' ? 'Model ' : 'Build with ') + word, function (b) {
        openWorkbench(b, { word:word, subject:subject, village:page && page.village, def:clue && clue.def, blank:clue && clue.blank });
      });
    }

    function hydrateVocabWords(wordList, preferredNotes) {
      var list = Array.isArray(wordList) ? wordList.slice(0, 24) : [];
      var liveNotes = currentConfig.subject === 'vocab' ? extractCustomVocabNotes(currentConfig.words, list) : null;
      return list.map(function (rawWord) {
        var key = cleanStr(rawWord, 30).toLowerCase();
        if (!key || PROTO_BLOCK[key]) return rawWord;
        var note = (preferredNotes && Object.prototype.hasOwnProperty.call(preferredNotes, key) && preferredNotes[key])
          || (liveNotes && Object.prototype.hasOwnProperty.call(liveNotes, key) && liveNotes[key])
          || null;
        if (!note && cottage.placed) {
          Object.keys(cottage.placed).some(function (z) {
            var pr = cottage.placed[z];
            if (pr && pr.subject === 'vocab' && pr.vocabNotes && Object.prototype.hasOwnProperty.call(pr.vocabNotes, key)) {
              note = pr.vocabNotes[key];
              return true;
            }
            return false;
          });
        }
        if (!note && cottage.memories) {
          Object.keys(cottage.memories).some(function (id) {
            var mr = cottage.memories[id];
            if (mr && mr.subject === 'vocab' && mr.vocabNotes && Object.prototype.hasOwnProperty.call(mr.vocabNotes, key)) {
              note = mr.vocabNotes[key];
              return true;
            }
            return false;
          });
        }
        if (note && note.def) return { word: key, def: note.def, blank: note.blank || '', group: note.group || '' };
        return currentConfig.subject === 'vocab' ? lessonContent('vocab', currentConfig.words, [key])[0] : rawWord;
      });
    }

    function notifyRunChange() {
      if (typeof options.onRunChange === 'function') options.onRunChange(run, Object.assign({}, currentConfig));
    }

    // A different assignment can open immediately. Starting it puts the
    // earlier keepsake in the same album used by “Decorate later”.
    function stowEarlierReward() {
      var previous = cottage.earned;
      if (!previous) return;
      if (cottage.unlockedIds.indexOf(previous.itemId) < 0) cottage.unlockedIds.push(previous.itemId);
      var memory = normalizeMemoryRec(previous);
      if (memory) cottage.memories[previous.itemId] = memory;
      cottage.day++; delete cottage.earned; saveProfile();
    }

    function placePendingItem(zoneId) {
      if (!pendingItemId || !ITEM_BY_ID[pendingItemId]) return;
      reconcilePendingCottageSync();
      var wasPorch = isPorchUnlocked(cottage), wasObs = isObservatoryUnlocked(cottage), wasFest = countAllPlaced(cottage.placed) >= 10;
      var itemId = pendingItemId, meta = pendingMeta || { words: run.words.slice(0, 24), title: run.title, seed: run.seedRaw, firstTryPct: null };
      var placedSubj = meta.subject || run.subject;
      var placedWords = (meta.words || []).slice(0, 24);
      var keepsake = { itemId: itemId, zone: zoneId, subject: placedSubj, words: placedWords, title: meta.title || run.title, seed: String(meta.seed || run.seedRaw), day: cottage.day };
      if (meta.page) keepsake.page = meta.page;
      if (zoneId) cottage.placed[zoneId] = keepsake;
      if (placedSubj === 'vocab') {
        var pNotes = normalizeVocabNotes(meta.vocabNotes || (currentConfig.subject === 'vocab' ? extractCustomVocabNotes(currentConfig.words, placedWords) : null), placedWords);
        if (pNotes) keepsake.vocabNotes = pNotes;
      }
      if (!cottage.memories) cottage.memories = Object.create(null);
      var placedMem = normalizeMemoryRec(keepsake);
      if (placedMem && placedMem.words.length) cottage.memories[itemId] = placedMem;
      if (cottage.unlockedIds.indexOf(itemId) < 0) cottage.unlockedIds.push(itemId);
      cottage.unlockedRooms = { porch: isPorchUnlocked(cottage), observatory: isObservatoryUnlocked(cottage) };
      var graduated = (meta.summary && meta.summary.graduatedWords) || [];
      // An imported packet has no visitor, route or first-try evidence here.
      if (!meta.sessionId) {
        cottage.log = [{ day: cottage.day, date: todayDateKeyP8(), title: meta.title, subject: placedSubj,
          itemName: ITEM_BY_ID[itemId].name, seed: meta.seed, imported: true }].concat(cottage.log).slice(0, MAX_JOURNAL);
        if ((placedSubj === 'phonics' || placedSubj === 'vocab' || placedSubj === 'math') && (!cottage.lifetimeSubjects || cottage.lifetimeSubjects.indexOf(placedSubj) < 0)) {
          cottage.lifetimeSubjects = (cottage.lifetimeSubjects || []).concat([placedSubj]);
        }
      } else if (cottage.earned && cottage.earned.sessionId === meta.sessionId) delete cottage.earned;
      cottage.earnedBadgeIds = getEarnedStoryBadges(cottage).map(function (b) { return b.id; });
      completePlacement(zoneId, itemId, graduated, wasPorch, wasObs, wasFest);
    }

    function rememberEnding(meta) {
      var vid = meta.visitorId;
      var saved = cottage.neighbors[vid] || { visits: getVisitorEpisode(vid, cottage).count, stories: [] };
      var memory = storyMemoryRecord({
        visitorId: vid, episode: meta.episode, day: meta.day, branchId: meta.branchId,
        title: meta.title, world: run.adventure.world, authored: !!(run.plan && run.plan.custom), custom: !!(run.plan && (run.plan.custom || run.plan.world) || (getChosenBranch(run, meta.branchId) || {}).custom), label: lastSummary.branchTag, effect: lastSummary.branchEcho,
        setup: run.plan && run.plan.setup, finale: run.plan && run.plan.finale, retell: run.plan && run.plan.retell,
        village:run.villageStudy, word: run.villageStudy ? run.words[0] : run.harborVocab ? 'signal' : run.harborStudy ? 'ship' :
          run.skill === 'equivalent-fractions' && meta.words.indexOf('1/2') >= 0 ? '1/2' : meta.words[0], subject: meta.subject
      });
      meta.page = memory;
      saved.stories = [memory].concat(saved.stories.filter(function (m) { return m.episode !== memory.episode; })).slice(0, 3);
      saved.lastBranch = meta.branchId;
      saved.visits += 1;
      cottage.neighbors[vid] = saved;
    }

    function recoverEarnedTrail(force) {
      var saved = cottage.earned;
      if (!saved || !ITEM_BY_ID[saved.itemId]) return;
      var matches = saved.assignmentKey ? sameAssignment(saved, run) :
        run.title === saved.title && run.subject === saved.subject && run.seedRaw === saved.seed &&
        run.words.join('|') === saved.words.join('|') && (!currentConfig.story || currentConfig.story === saved.visitorId) &&
        (!saved.contentKey || String(run.contentKey) === saved.contentKey);
      if (!force && !matches) return;
      visitingEarlierEnding = !matches;
      pendingItemId = saved.itemId;
      pendingMeta = saved;
      lastSummary = saved.summary;
      activeRoom = ITEM_BY_ID[pendingItemId].room;
      var words = saved.subject === 'vocab' ? hydrateVocabWords(saved.words, saved.vocabNotes) : saved.words;
      completedRun = createStoryRun({ subject: saved.subject, words: words, seed: saved.seed, title: saved.title,
        learner: currentConfig.learner, story: saved.visitorId, stop1: saved.route[0], stop2: saved.route[1], stop3: saved.route[2],
        adventure: saved.adventure, skill: saved.skill, pathway: saved.pathway, step: saved.step });
      completedRun.reward = ITEM_BY_ID[pendingItemId];
      completedRun.rewardOptions = saved.rewardIds.map(function (id) { return ITEM_BY_ID[id]; });
      applyEpisode(completedRun, episodeAt(saved.visitorId, saved.episode));
      completedRun.branchId = saved.branchId;
      lastSummary.recap = buildErrandStoryRecap(lastSummary, completedRun, cottage);
      var entry = cottage.progressEntries.find(function (p) { return p.session && p.session.sessionId === saved.sessionId; });
      if (entry && matches) {
        var s = entry.session;
        completedRun.prediction = s.trailMeta.prediction; completedRun.evidence = s.trailMeta.evidence; completedRun.phrases = s.trailMeta.phrases;
        var recovered = s.items.map(function (item) {
          var rec = { activity: item.activity, scene: item.scene, word: item.word, target: item.target, responses: item.responses,
            correct: item.correct, attempts: item.tries, firstTry: item.firstTry, ms: item.timeMs, firmUp: item.practice };
          var flags = item.supports.split(';');
          ['hint', 'model', 'wordBuild', 'buildSupport', 'audio', 'contrast', 'tiles'].forEach(function (key) {
            if (flags.indexOf(key + ':1') !== -1) rec[key === 'wordBuild' || key === 'buildSupport' ? key : key + 'Used'] = true;
          });
          return rec;
        });
        lastResult = buildTakeHomeResult({ run: completedRun, sessionId: s.sessionId, records: recovered, durationMs: s.durationMs,
          startedAt: new Date(s.start - s.durationMs).toISOString(), finishedAt: new Date(s.start).toISOString() }, cottage);
      }
    }

    function logEarnedTrail(meta, itemId) {
      var placedSubj = meta.subject;
      rememberEnding(meta);
      var logEntry = { day: cottage.day, date: todayDateKeyP8(), sessionId: meta.sessionId, episode: meta.episode, branchId: meta.branchId, title: meta.title || run.title, subject: meta.subject || run.subject, firstTryPct: Math.max(0, Math.min(100, Number(meta.firstTryPct) || 0)), itemName: ITEM_BY_ID[itemId].name, seed: String(meta.seed || run.seedRaw), route: run.route.slice(), weatherId: activeWeather().id };
      if (run.visitor && storyChoice(run.visitor.id)) logEntry.visitorId = run.visitor.id;
      if (meta.summary && meta.summary.branchTag) logEntry.branchTag = cleanStr(meta.summary.branchTag, 48);
      var prevTricky = collectActiveTrickyWords(cottage, run, false);
      var prevSet = Object.create(null);
      (prevTricky.bySubj[placedSubj] || []).forEach(function (tw) { prevSet[tw.toLowerCase()] = tw; });
      if (meta.summary && Array.isArray(meta.summary.reviewWords) && meta.summary.reviewWords.length) {
        var rwSeen = Object.create(null), rwList = [];
        meta.summary.reviewWords.forEach(function (rw) {
          var cw = cleanStr(rw, 30), ck = cw.toLowerCase();
          if (cw && !PROTO_BLOCK[ck] && !rwSeen[ck] && rwList.length < 8) { rwSeen[ck] = true; rwList.push(cw); }
        });
        if (rwList.length) {
          logEntry.reviewWords = rwList;
          if (placedSubj === 'vocab' && meta.vocabNotes) {
            var rvn = normalizeVocabNotes(meta.vocabNotes, rwList);
            if (rvn) logEntry.vocabNotes = rvn;
          }
        }
      }
      var graduated = [];
      if (meta.summary && Array.isArray(meta.summary.masteredWords) && meta.summary.masteredWords.length) {
        var mwSeen = Object.create(null), mwList = [];
        meta.summary.masteredWords.forEach(function (mw) {
          var cm = cleanStr(mw, 30), mk = cm.toLowerCase();
          if (cm && !PROTO_BLOCK[mk] && !mwSeen[mk] && mwList.length < 24) {
            mwSeen[mk] = true;
            mwList.push(cm);
            if (prevSet[mk] && !(logEntry.reviewWords || []).some(function (x) { return x.toLowerCase() === mk; })) {
              graduated.push(prevSet[mk]);
            }
          }
        });
        if (mwList.length) logEntry.masteredWords = mwList;
      }
      if (graduated.length && lastSummary) {
        lastSummary = Object.assign({}, lastSummary, { graduatedWords: graduated });
      }
      cottage.log = [logEntry].concat(cottage.log || []).slice(0, MAX_JOURNAL);
      if (!Array.isArray(cottage.lifetimeSubjects)) cottage.lifetimeSubjects = [];
      if ((logEntry.subject === 'phonics' || logEntry.subject === 'vocab' || logEntry.subject === 'math') && cottage.lifetimeSubjects.indexOf(logEntry.subject) < 0) {
        cottage.lifetimeSubjects.push(logEntry.subject);
      }
      if (!Array.isArray(cottage.lifetimeVisitors)) cottage.lifetimeVisitors = [];
      if (logEntry.visitorId && cottage.lifetimeVisitors.indexOf(logEntry.visitorId) < 0) {
        cottage.lifetimeVisitors.push(logEntry.visitorId);
      }
      if (Array.isArray(logEntry.masteredWords) && logEntry.masteredWords.length) {
        if (!Array.isArray(cottage.lifetimeMasteredWords)) cottage.lifetimeMasteredWords = [];
        var lmwHave = Object.create(null);
        cottage.lifetimeMasteredWords.forEach(function (w) { lmwHave[String(w).toLowerCase()] = true; });
        logEntry.masteredWords.forEach(function (mw) {
          var wk = String(mw).toLowerCase();
          if (!lmwHave[wk] && cottage.lifetimeMasteredWords.length < 500) { lmwHave[wk] = true; cottage.lifetimeMasteredWords.push(mw); }
        });
      }
      cottage.earnedBadgeIds = getEarnedStoryBadges(cottage).map(function (b) { return b.id; });
    }

    function completePlacement(zoneId, itemId, graduated, wasPorch, wasObs, wasFest) {
      cottage.day += 1; saveProfile();
      justPlacedZoneId = zoneId;
      var nowPorch = isPorchUnlocked(cottage), nowObs = isObservatoryUnlocked(cottage), nowFest = countAllPlaced(cottage.placed) >= 10;
      if (!wasPorch && nowPorch) unlockCelebration = { id: 'porch', title: 'New Room Unlocked: Front Porch!', copy: 'Your three indoor pieces opened the porch door \u2014 step outside to decorate!', actionLabel: 'Visit Front Porch', targetRoom: 'porch' };
      else if (!wasObs && nowObs) unlockCelebration = { id: 'observatory', title: 'New Room Unlocked: Attic Observatory!', copy: 'Six crafted pieces opened the loft hatch \u2014 climb up to stargaze!', actionLabel: 'Visit Observatory', targetRoom: 'observatory' };
      else if (!wasFest && nowFest) unlockCelebration = { id: 'festival', title: 'Chapter 5: Harbor Festival!', copy: 'Ten handmade pieces make your cottage, porch, and observatory glow for the village!', actionLabel: 'Open Craft Album', openAlbum: true };
      if (unlockCelebration && udl.readAloud && !quietAudio()) playCueKey('fb_excellent');
      else maybeChime('place');
      activeRoom = ZONE_BY_ID[zoneId] ? ZONE_BY_ID[zoneId].room : 'cottage';
      pendingItemId = ''; pendingMeta = null; selectedPlaqueZone = zoneId;
      if (visitingEarlierEnding) {
        clearRunHistory();
        announce('Keepsake saved. Your current trail is ready.');
        render();
        var startButton = stage.querySelector('[data-st-action="resume-trail"], [data-st-action="start-trail"]');
        if (startButton) startButton.focus();
        return;
      }
      var entryKey = run.entryKey || run.assignmentKey;
      var finishedConfig = currentConfig;
      var daySuffix = '-' + cottage.day;
      var nextSeed = String(currentConfig.seed).replace(/-\d+$/, '').slice(0, 40 - daySuffix.length) + daySuffix;
      var nextCfg = Object.assign({}, currentConfig, { seed: nextSeed });
      if (fixedPath()) {
        nextCfg.stop1 = run.route[0]; nextCfg.stop2 = run.route[1]; nextCfg.stop3 = run.route[2];
      } else {
        delete nextCfg.route; delete nextCfg.stop1; delete nextCfg.stop2; delete nextCfg.stop3;
      }
      currentConfig = nextCfg;
      run = createStoryRun(Object.assign({}, currentConfig, { unlockedIds: cottage.unlockedIds, unlockedRooms: cottage.unlockedRooms, previousRoute: cottage.lastRoute }));
      run.entryKey = entryKey;
      var destination = zoneId ? ZONE_BY_ID[zoneId].label : 'your Craft Album';
      announce('Placed ' + ITEM_BY_ID[itemId].name + ' in ' + destination + '!' + (graduated.length ? (' Graduated ' + graduated.length + ' tricky word' + (graduated.length === 1 ? '' : 's') + ': ' + graduated.join(', ') + '!') : '')); render();
      if (typeof options.onNextDay === 'function') options.onNextDay(run, finishedConfig);
      var first = stage.querySelector('[data-st-action="resume-trail"], [data-st-action="start-trail"]');
      if (first && !zoneId) first.focus();
    }

    function openProgressPortfolioDialog(opener) {
      var room = practiceRoom(opener, PORTFOLIO_COPY.dialogTitle);
      room.dialog.classList.add('st-progress-dialog');
      room.dialog.setAttribute('data-st-progress-dialog', '1');
      var activeTab = 'student';
      var teacherUnlocked = false;
      var sessionPasscode = '';
      var statusMsg = '';

      function paintPortfolio() {
        var sum = summarizeLongitudinalProgress(cottage);
        var lockRec = loadPasscodeLock(win);
        var cryptoOk = isCryptoAvailable(win);
        room.screen('progress', 'Local Portfolio', PORTFOLIO_COPY.dialogTitle, '');
        var body = room.body;

        var who = profile === null ? 'Guest · this visit is temporary. ' : 'Local cottage · ' + (cleanStr(currentConfig.learner, 40) || 'Explorer') + '. ';
        var priv = htmlEl(doc, 'p', 'st-portfolio-privacy', who + (profile === null ? 'A backup includes this guest visit.' : PORTFOLIO_COPY.privacyNotice));
        priv.setAttribute('data-st-portfolio-privacy', '1');
        body.appendChild(priv);

        var tabs = htmlEl(doc, 'div', 'st-progress-tabs');
        tabs.setAttribute('role', 'group');
        tabs.setAttribute('aria-label', 'Progress portfolio sections');
        [['student', PORTFOLIO_COPY.tabs.student], ['teacher', PORTFOLIO_COPY.tabs.teacher]].forEach(function (pair) {
          var tb = htmlEl(doc, 'button', 'st-progress-tab', pair[1]);
          tb.type = 'button';
          tb.setAttribute('data-st-progress-tab', pair[0]);
          tb.setAttribute('aria-pressed', String(activeTab === pair[0]));
          tb.addEventListener('click', function () {
            if (activeTab === pair[0]) return;
            activeTab = pair[0];
            statusMsg = '';
            paintPortfolio();
            var focusTab = room.dialog.querySelector('[data-st-progress-tab="' + pair[0] + '"]');
            if (focusTab && typeof focusTab.focus === 'function') focusTab.focus({ preventScroll: true });
          });
          tabs.appendChild(tb);
        });
        wireRovingArrowKeys(tabs, '.st-progress-tab');
        body.appendChild(tabs);

        var statusEl = htmlEl(doc, 'p', 'st-book-evidence', statusMsg);
        statusEl.setAttribute('role', 'status');
        statusEl.setAttribute('aria-live', 'polite');
        statusEl.setAttribute('data-st-portfolio-status', '1');

        function appendProgressBridge(parentEl) {
          var bridge = htmlEl(doc, 'div', 'st-progress-bridge');
          bridge.setAttribute('data-st-progress-bridge', '1');
          bridge.appendChild(htmlEl(doc, 'p', 'st-copy', P9_STUDIO_COPY.progressBridge.bridgeNote));
          var nSessions = cottage.progressEntries.filter(function (entry) { return entry.session; }).length;
          bridge.appendChild(htmlEl(doc, 'p', 'st-copy st-export-scope', 'This cottage · ' +
            (profile === null ? 'Guest' : currentConfig.learner || 'Explorer') + ' · ' + nSessions +
            ' recorded trail' + (nSessions === 1 ? '' : 's') + '. The download omits your code. Older milestones stay separate from scores.'));
          var bridgeActions = htmlEl(doc, 'div', 'st-btn-row');
          var exportProgBtn = htmlEl(doc, 'button', 'st-btn', P10_STUDIO_COPY.resultsBundle.exportBtnLabel);
          exportProgBtn.type = 'button';
          exportProgBtn.setAttribute('data-st-action', 'export-my-progress');
          exportProgBtn.addEventListener('click', function () {
            var payloadObj = buildMyProgressResultsBundle(cottage, run, { summary: sum });
            var jsonStr = JSON.stringify(payloadObj, null, 2);
            if (win && doc && typeof win.Blob === 'function' && win.URL && typeof win.URL.createObjectURL === 'function') {
              var blob = new win.Blob([jsonStr], { type: 'application/json;charset=utf-8' });
              var url = win.URL.createObjectURL(blob);
              var a = doc.createElement('a');
              a.href = url; a.download = 'alloflow-story-trail-results-bundle.json'; a.style.display = 'none';
              doc.body.appendChild(a); a.click(); a.remove();
              if (typeof win.setTimeout === 'function') win.setTimeout(function () { try { win.URL.revokeObjectURL(url); } catch (_) {} }, 1500);
            }
            statusMsg = nSessions ? P10_STUDIO_COPY.resultsBundle.downloadedNotice : 'Saved a progress summary with no scored trails yet.';
            statusEl.textContent = statusMsg;
            announce(statusMsg);
          });
          bridgeActions.appendChild(exportProgBtn);
          if (!options.offlineStudent) {
            var openLink = htmlEl(doc, 'a', 'st-btn', P9_STUDIO_COPY.progressBridge.openLinkLabel);
            openLink.href = 'packets-my-progress.html';
            openLink.setAttribute('data-st-progress-bridge-link', '1');
            openLink.setAttribute('aria-label', P9_STUDIO_COPY.progressBridge.openLinkAria);
            bridgeActions.appendChild(openLink);
          }
          bridge.appendChild(bridgeActions);
          parentEl.appendChild(bridge);
        }

        if (activeTab === 'student') {
          var studWrap = htmlEl(doc, 'div', 'st-portfolio-student');
          studWrap.setAttribute('data-st-portfolio-panel', 'student');
          studWrap.appendChild(buildGrowthSparkbarsSvg(doc, sum));

          var grid = htmlEl(doc, 'div', 'st-portfolio-grid');
          [
            [String(sum.totalSessions), PORTFOLIO_COPY.studentTab.sessionsLabel],
            [String(sum.distinctDays), PORTFOLIO_COPY.studentTab.activeDaysLabel],
            [sum.smoothStarsTotal + ' / ' + sum.smoothStarsMax, PORTFOLIO_COPY.studentTab.starsLabel],
            [sum.pathways.done + ' / ' + sum.pathways.total, PORTFOLIO_COPY.studentTab.pathwaysLabel],
            [sum.books.done + ' / ' + sum.books.total, 'Storybooks'],
            [sum.soundStories.done + ' / ' + sum.soundStories.total, 'Sound Stories'],
            [sum.mathStories.done + ' / ' + sum.mathStories.total, 'Math Stories'],
            [sum.sentences.done + ' / ' + sum.sentences.total, 'Sentence Builder']
          ].forEach(function (st) {
            var card = htmlEl(doc, 'div', 'st-portfolio-stat');
            card.appendChild(htmlEl(doc, 'strong', 'st-portfolio-stat-val', st[0]));
            card.appendChild(htmlEl(doc, 'span', 'st-portfolio-stat-lbl', st[1]));
            grid.appendChild(card);
          });
          studWrap.appendChild(grid);

          var nextCard = htmlEl(doc, 'div', 'st-portfolio-next');
          nextCard.setAttribute('data-st-portfolio-next', '1');
          nextCard.appendChild(htmlEl(doc, 'strong', '', PORTFOLIO_COPY.studentTab.nextStepHeading + ': '));
          nextCard.appendChild(doc.createTextNode(sum.nextStep));
          studWrap.appendChild(nextCard);
          appendProgressBridge(studWrap);
          studWrap.appendChild(statusEl);
          body.appendChild(studWrap);
          return;
        }

        // Teacher summary & backup tab
        var teachWrap = htmlEl(doc, 'div', 'st-portfolio-teacher');
        teachWrap.setAttribute('data-st-portfolio-panel', 'teacher');
        if (lockRec && !teacherUnlocked) {
          var lockCard = htmlEl(doc, 'form', 'st-passcode-card');
          lockCard.setAttribute('data-st-passcode-gate', '1');
          lockCard.appendChild(htmlEl(doc, 'p', 'st-copy', PORTFOLIO_COPY.passcode.unlockPrompt));
          var row = htmlEl(doc, 'div', 'st-passcode-row');
          var input = htmlEl(doc, 'input', 'st-passcode-input');
          input.type = 'password';
          input.setAttribute('autocomplete', 'off');
          input.setAttribute('aria-label', 'Teacher passcode');
          input.setAttribute('data-st-passcode-unlock-input', '1');
          input.placeholder = PORTFOLIO_COPY.passcode.inputPlaceholder;
          var unlockBtn = htmlEl(doc, 'button', 'st-btn st-btn-primary', PORTFOLIO_COPY.passcode.unlockBtnLabel);
          unlockBtn.type = 'submit';
          unlockBtn.setAttribute('data-st-action', 'unlock-teacher-tab');
          row.appendChild(input);
          row.appendChild(unlockBtn);
          lockCard.appendChild(row);
          lockCard.appendChild(statusEl);
          lockCard.addEventListener('submit', function (ev) {
            ev.preventDefault();
            var guess = String(input.value || '').trim();
            verifyPasscode(win, guess, lockRec).then(function (ok) {
              if (ok) {
                teacherUnlocked = true;
                sessionPasscode = guess;
                statusMsg = PORTFOLIO_COPY.passcode.unlockedSuccess;
                announce(statusMsg);
                paintPortfolio();
              } else {
                statusMsg = PORTFOLIO_COPY.passcode.wrongCodeError;
                statusEl.textContent = statusMsg;
                announce(statusMsg);
                input.focus();
              }
            });
          });
          teachWrap.appendChild(lockCard);
          body.appendChild(teachWrap);
          return;
        }

        teachWrap.appendChild(htmlEl(doc, 'p', 'st-copy', PORTFOLIO_COPY.teacherTab.intro));
        var resultCard = htmlEl(doc, 'section', 'st-teacher-evidence');
        resultCard.appendChild(htmlEl(doc, 'h3', 'st-title', 'Latest recorded trail'));
        evidenceLines(recentEvidence(cottage)).forEach(function (line) { resultCard.appendChild(htmlEl(doc, 'p', 'st-copy', line)); });
        teachWrap.appendChild(resultCard);
        teacherGarden(teachWrap);
        if (!cryptoOk) {
          var fileNote = htmlEl(doc, 'p', 'st-portfolio-file-note', PORTFOLIO_COPY.passcode.fileProtocolNotice);
          fileNote.setAttribute('data-st-crypto-fallback', '1');
          teachWrap.appendChild(fileNote);
        }

        var actionsRow = htmlEl(doc, 'div', 'st-btn-row st-portfolio-actions');
        var printRepBtn = htmlEl(doc, 'button', 'st-btn st-btn-primary', PORTFOLIO_COPY.teacherTab.printBtnLabel);
        printRepBtn.type = 'button';
        printRepBtn.setAttribute('data-st-action', 'print-progress-report');
        printRepBtn.addEventListener('click', function () {
          var sparkSvg = buildGrowthSparkbarsSvg(doc, sum);
          var repHtml = buildPrintableProgressReportHtml(sum, cottage, { sparkbarsSvg: sparkSvg, doc: doc, homeLang: currentConfig.homeLang });
          triggerOfflineHtmlDownload(win, doc, 'wordwright-progress-report.html', repHtml);
          statusMsg = 'Saved printable progress report (.html).';
          statusEl.textContent = statusMsg;
          announce(statusMsg);
        });
        actionsRow.appendChild(printRepBtn);

        var exportBtn = htmlEl(doc, 'button', 'st-btn', PORTFOLIO_COPY.teacherTab.exportBtnLabel);
        exportBtn.type = 'button';
        exportBtn.setAttribute('data-st-action', 'export-progress-backup');
        exportBtn.addEventListener('click', function () {
          var passForEnc = (lockRec && sessionPasscode && cryptoOk) ? sessionPasscode : '';
          encryptProgressBackup(win, exportCottageBackup(cottage), passForEnc).then(function (envObj) {
            var jsonStr = JSON.stringify(envObj, null, 2);
            if (win && doc && typeof win.Blob === 'function' && win.URL && typeof win.URL.createObjectURL === 'function') {
              var blob = new win.Blob([jsonStr], { type: 'application/json;charset=utf-8' });
              var url = win.URL.createObjectURL(blob);
              var a = doc.createElement('a');
              a.href = url; a.download = 'wordwright-progress.alloflow-progress.json'; a.style.display = 'none';
              doc.body.appendChild(a); a.click(); a.remove();
              if (typeof win.setTimeout === 'function') win.setTimeout(function () { try { win.URL.revokeObjectURL(url); } catch (_) {} }, 1500);
            }
            statusMsg = envObj.encrypted ? PORTFOLIO_COPY.teacherTab.exportEncryptedSuccess : PORTFOLIO_COPY.teacherTab.exportPlainSuccess;
            statusEl.textContent = statusMsg;
            announce(statusMsg);
          });
        });
        actionsRow.appendChild(exportBtn);

        var restoreLabel = htmlEl(doc, 'label', 'st-btn', PORTFOLIO_COPY.teacherTab.importBtnLabel);
        var restoreInput = htmlEl(doc, 'input', 'st-sr-only');
        restoreInput.type = 'file';
        restoreInput.accept = '.json,application/json';
        restoreInput.setAttribute('data-st-action', 'import-progress-backup');
        restoreLabel.appendChild(restoreInput);
        restoreInput.addEventListener('change', function () {
          var file = restoreInput.files && restoreInput.files[0];
          if (!file) return;
          // An encrypted envelope also contains base64 framing.
          if (file.size > 2 * MAX_BACKUP_BYTES) {
            statusEl.textContent = 'This file is too large for a progress backup.';
            restoreInput.value = ''; return;
          }
          var restoringFor = profile;
          var handleText = function (rawText) {
            var parsed = safeJsonParse(rawText);
            if (profile !== restoringFor || !room.body.isConnected) return;
            if (parsed && parsed.kind === 'alloflow-story-trail-cottage-save') {
              var legacy = importCottageBackup(parsed);
              if (legacy.ok) {
                restoreCottage(legacy.cottage);
                statusMsg = PORTFOLIO_COPY.teacherTab.importSuccess;
                announce(statusMsg); paintPortfolio(); render();
              } else {
                statusMsg = PORTFOLIO_COPY.teacherTab.importInvalid;
                statusEl.textContent = statusMsg;
              }
              restoreInput.value = '';
              return;
            }
            var decField = (room.dialog && room.dialog.querySelector('[data-st-backup-passcode]')) || doc.querySelector('[data-st-backup-passcode]');
            var explicitPass = decField ? String(decField.value || '').trim() : '';
            var passForDec = explicitPass || sessionPasscode;
            decryptProgressBackup(win, parsed || rawText, passForDec).then(function (payload) {
              if (profile !== restoringFor || !room.body.isConnected) return;
              var res = importCottageBackup(payload && payload.cottage ? payload : { kind: 'alloflow-story-trail-cottage-save', cottage: payload });
              if (res.ok) {
                restoreCottage(res.cottage);
                statusMsg = PORTFOLIO_COPY.teacherTab.importSuccess;
                announce(statusMsg); paintPortfolio(); render();
              } else {
                statusMsg = PORTFOLIO_COPY.teacherTab.importInvalid;
                statusEl.textContent = statusMsg;
              }
              restoreInput.value = '';
            }, function () {
              statusMsg = PORTFOLIO_COPY.teacherTab.importWrongPasscode;
              statusEl.textContent = statusMsg;
              announce(statusMsg);
              if (parsed && parsed.kind === 'alloflow-progress-backup' && parsed.encrypted && decField && typeof decField.focus === 'function') {
                decField.focus();
              }
              restoreInput.value = '';
            });
          };
          if (typeof file.text === 'function') file.text().then(handleText, function () { statusEl.textContent = PORTFOLIO_COPY.teacherTab.importInvalid; });
          else if (typeof win.FileReader === 'function') {
            var fr = new win.FileReader();
            fr.onload = function () { handleText(String(fr.result || '')); };
            fr.readAsText(file);
          }
        });
        actionsRow.appendChild(restoreLabel);
        teachWrap.appendChild(actionsRow);

        var backupDecRow = htmlEl(doc, 'div', 'st-passcode-row st-backup-passcode-row');
        var backupDecId = 'st-backup-passcode-' + mountId;
        var backupDecLbl = htmlEl(doc, 'label', 'st-code-label', 'Encrypted backup passcode (if restoring from another device)');
        backupDecLbl.setAttribute('for', backupDecId);
        var backupDecInput = htmlEl(doc, 'input', 'st-passcode-input');
        backupDecInput.type = 'password';
        backupDecInput.id = backupDecId;
        backupDecInput.setAttribute('autocomplete', 'off');
        backupDecInput.placeholder = 'Optional passcode for encrypted backup';
        backupDecInput.setAttribute('aria-label', 'Passcode to restore an encrypted progress backup');
        backupDecInput.setAttribute('data-st-backup-passcode', '1');
        backupDecRow.appendChild(backupDecLbl);
        backupDecRow.appendChild(backupDecInput);
        teachWrap.appendChild(backupDecRow);

        // Optional Passcode management card
        var passCard = htmlEl(doc, 'div', 'st-passcode-card');
        passCard.setAttribute('data-st-passcode-card', '1');
        passCard.appendChild(htmlEl(doc, 'strong', '', PORTFOLIO_COPY.passcode.sectionHeading));
        passCard.appendChild(htmlEl(doc, 'p', 'st-copy', PORTFOLIO_COPY.passcode.sectionNote));
        if (cryptoOk) {
          var setForm = htmlEl(doc, 'form', 'st-passcode-row');
          var p1 = htmlEl(doc, 'input', 'st-passcode-input');
          p1.type = 'password'; p1.setAttribute('autocomplete', 'new-password');
          p1.placeholder = PORTFOLIO_COPY.passcode.inputPlaceholder;
          p1.setAttribute('aria-label', 'New teacher passcode');
          p1.setAttribute('data-st-passcode-new', '1');
          var p2 = htmlEl(doc, 'input', 'st-passcode-input');
          p2.type = 'password'; p2.setAttribute('autocomplete', 'new-password');
          p2.placeholder = PORTFOLIO_COPY.passcode.confirmPlaceholder;
          p2.setAttribute('aria-label', 'Confirm teacher passcode');
          p2.setAttribute('data-st-passcode-confirm', '1');
          var setBtn = htmlEl(doc, 'button', 'st-btn', PORTFOLIO_COPY.passcode.setBtnLabel);
          setBtn.type = 'submit'; setBtn.setAttribute('data-st-action', 'set-passcode');
          setForm.appendChild(p1); setForm.appendChild(p2); setForm.appendChild(setBtn);
          setForm.addEventListener('submit', function (ev) {
            ev.preventDefault();
            var v1 = String(p1.value || '').trim(), v2 = String(p2.value || '').trim();
            if (v1.length < 4) { statusEl.textContent = PORTFOLIO_COPY.passcode.tooShortError; p1.focus(); return; }
            if (v1 !== v2) { statusEl.textContent = PORTFOLIO_COPY.passcode.mismatchError; p2.focus(); return; }
            hashPasscode(win, v1).then(function (rec) {
              savePasscodeLock(win, rec);
              sessionPasscode = v1;
              teacherUnlocked = true;
              statusMsg = PORTFOLIO_COPY.passcode.setSuccess;
              announce(statusMsg);
              paintPortfolio();
            });
          });
          passCard.appendChild(setForm);
          if (lockRec) {
            var lockActions = htmlEl(doc, 'div', 'st-btn-row');
            var lockNowBtn = htmlEl(doc, 'button', 'st-btn', PORTFOLIO_COPY.passcode.lockNowLabel);
            lockNowBtn.type = 'button'; lockNowBtn.setAttribute('data-st-action', 'lock-teacher-tab');
            lockNowBtn.addEventListener('click', function () {
              teacherUnlocked = false; sessionPasscode = ''; statusMsg = '';
              paintPortfolio();
            });
            var clrBtn = htmlEl(doc, 'button', 'st-btn', PORTFOLIO_COPY.passcode.clearBtnLabel);
            clrBtn.type = 'button'; clrBtn.setAttribute('data-st-action', 'clear-passcode');
            clrBtn.addEventListener('click', function () {
              clearPasscodeLock(win);
              teacherUnlocked = false; sessionPasscode = '';
              statusMsg = PORTFOLIO_COPY.passcode.clearedSuccess;
              announce(statusMsg);
              paintPortfolio();
            });
            lockActions.appendChild(lockNowBtn);
            lockActions.appendChild(clrBtn);
            passCard.appendChild(lockActions);
          }
        }
        teachWrap.appendChild(passCard);
        appendProgressBridge(teachWrap);
        teachWrap.appendChild(statusEl);
        body.appendChild(teachWrap);
      }
      paintPortfolio();
    }

    function finishRun() {
      stopKokoroVoice(win);
      reconcilePendingCottageSync();
      var now = Date.now();
      // Question timings already exclude pauses. Placing a reward, restoring
      // a saved ending or importing a result does not add practice minutes.
      var practiceMs = records.reduce(function (total, r) {
        return total + Math.max(0, Math.min(90000, Number(r.ms) || 0));
      }, 0);
      recordStoryActiveSeconds(cottage, Math.floor(practiceMs / 1000));
      run.branchId = chosenBranchId; run.prediction = prediction; run.evidence = trailEvidenceChoice;
      if (chosenBranchId) {
        var cleanBid = cleanStr(chosenBranchId, 40);
        if (cleanBid && !PROTO_BLOCK[cleanBid]) {
          cottage.branchHistory = [cleanBid].concat((Array.isArray(cottage.branchHistory) ? cottage.branchHistory : []).filter(function (b) { return b !== cleanBid; })).slice(0, 12);
        }
      }
      lastResult = buildTakeHomeResult({ sessionId: sessionId, run: run, records: records, cpaFade: !!udl.cpaFade, startedAt: new Date(runStartMs || now).toISOString(), finishedAt: new Date(now).toISOString(), durationMs: Math.max(0, now - (runStartMs || now)) }, cottage);
      var initial = records.filter(function (r) { return !r.firmUp; });
      var firstOk = initial.filter(function (r) { return r.firstTry; }).length;
      var firstTryPctVal = initial.length ? Math.round((firstOk / initial.length) * 100) : null;
      var independent = initial.filter(function (r) { return r.firstTry && !r.hintUsed && !r.modelUsed; }).length;
      var missedWords = [], seenMiss = Object.create(null);
      records.forEach(function (r) { if (!r.firstTry && r.word && !seenMiss[r.word] && missedWords.length < 8) { seenMiss[r.word] = true; missedWords.push(r.word); } });
      var review = missedWords.slice();
      initial.forEach(function (r) {
        if ((r.hintUsed || r.modelUsed) && review.length < 8 && review.indexOf(r.word) < 0) review.push(r.word);
      });
      var mastered = [], seenMast = Object.create(null);
      initial.forEach(function (r) {
        if (r.firstTry && !r.hintUsed && !r.modelUsed && r.word) {
          var mk = String(r.word).toLowerCase();
          if (!PROTO_BLOCK[mk] && !seenMast[mk] && mastered.length < 24 && review.indexOf(r.word) < 0) {
            seenMast[mk] = true;
            mastered.push(r.word);
          }
        }
      });
      var pickedBranch = getChosenBranch(run, chosenBranchId);
      lastSummary = { firstTryCount: firstOk, totalCount: initial.length, independentCount: independent, missedWords: missedWords, reviewWords: review, masteredWords: mastered, title: run.title, subject: run.subject, branchEcho: pickedBranch ? pickedBranch.endingEcho : '', branchTag: pickedBranch ? pickedBranch.journalTag : '' };
      completedRun = run;
      recordCompletedRoute(run, firstTryPctVal);
      var hintsUsedCount = initial.filter(function (r) { return !!(r.hintUsed || r.modelUsed); }).length;
      appendProgressEntry(cottage, {
        kind: 'trail',
        id: run.seedRaw || run.title || 'trail',
        subject: run.subject,
        firstTryPct: firstTryPctVal,
        hintsUsed: hintsUsedCount, session: sessionFromTrail(lastResult, run.subject)
      });
      markDailyCozyGoal(cottage, 'trail');
      lastSummary.recap = buildErrandStoryRecap(lastSummary, completedRun, cottage);
      pendingItemId = run.reward.id;
      var customVocabNotes = run.subject === 'vocab' ? extractCustomVocabNotes(currentConfig.words, run.words) : null;
      pendingMeta = { subject: run.subject, words: run.words.slice(0, 24), title: run.title, seed: run.seedRaw, firstTryPct: firstTryPctVal, summary: lastSummary };
      if (customVocabNotes) pendingMeta.vocabNotes = customVocabNotes;
      Object.assign(pendingMeta, { day: cottage.day, sessionId: sessionId, route: run.route.slice(), visitorId: run.visitor.id,
        contentKey: String(run.contentKey), assignmentKey: run.assignmentKey, entryKey: run.entryKey || run.assignmentKey,
        episode: run.episodeInfo.episode, branchId: chosenBranchId, itemId: pendingItemId, adventure: run.adventure,
        skill: run.skill, pathway: run.pathway, step: run.step, rewardIds: run.rewardOptions.map(function (item) { return item.id; }) });
      logEarnedTrail(pendingMeta, pendingItemId);
      pendingMeta.summary = lastSummary;
      cottage.earned = pendingMeta;
      plantReview(cottage, run, initial);
      var gardenWaterRes = waterGardenAfterTrail(cottage.storyGarden, {
        companionId: cottage.companion,
        seasonId: activeSeason().id,
        bonusSeed: firstOk === initial.length && initial.length > 0
      });
      cottage.storyGarden = gardenWaterRes.garden;
      lastSummary.gardenWalk = {
        wateredCount: gardenWaterRes.wateredCount,
        readyToHarvestCount: gardenWaterRes.readyToHarvestCount,
        seedsEarned: gardenWaterRes.seedsEarned.slice()
      };
      cottage.lastRoute = run.route.slice();
      if (saveProfile() || profile === null) forgetPause(sessionId);
      activeRoom = run.reward.room || 'cottage'; view = 'cottage'; inInterlude = false; pipPose = 'cheering'; satchel = []; satchelSet = Object.create(null); maybeChime('complete');
      if (typeof options.onRunComplete === 'function') options.onRunComplete(lastResult, run, cottage);
      announce((run.plan && run.plan.world ? 'Trail complete! ' : 'Errand complete! ') + 'You earned ' + run.reward.name + '.'); render();
      var ending = stage.querySelector('.st-quest-ending') || stage.querySelector('[data-st-action="place-pending"]');
      if (ending) {
        if (ending.tagName !== 'BUTTON') ending.tabIndex = -1;
        ending.focus({ preventScroll: true });
        if (rootEl.scrollIntoView) rootEl.scrollIntoView({ block: 'start' });
      }
    }

    function queueCampfireReview(missed) {
      var stop3Id = (run && Array.isArray(run.route) && isStop3(run.route[2])) ? run.route[2] : 'lantern';
      var s3c = stop3Copy(run);
      var copy = Object.assign({}, missed, {
        scene: stop3Id, origScene: missed.origScene || missed.scene,
        firmUp: true, prompt: missed.listenMatch || missed.rhymeExamples || missed.harborLabel || missed.harborMeaning || missed.village || missed.fraction ?
          missed.prompt : (s3c.firmUpPrefix + missed.prompt)
      });
      copy.choices = shuffle(missed.choices, mulberry32(hashSeed(run.seedRaw + '-review-' + missed.word)));
      // Reorder the sounds with the labels. The review badge identifies a
      // retry without changing the printed key of its recorded question.
      if (missed.rhymeExamples) copy.rhymeExamples = copy.choices.map(function (choice) {
        return missed.rhymeExamples[missed.choices.indexOf(choice)];
      });
      activeQueue.push(copy);
    }

    function advanceTrial() {
      if (!solved || view !== 'trail') return;
      solved = false; elapsed = 0; trialAttempts = 0; partialTiles = []; fractionTiles = []; boardValue = null;
      stopKokoroVoice(win);
      trialModelUsed = false;
      trialAudioUsed = trialContrastUsed = trialTilesUsed = false;
      trialResponses = []; trialStartMs = Date.now(); feedbackText = ''; bilingualNote = ''; trialHintUsed = false; trialIdx += 1;
      if (trialIdx >= activeQueue.length) {
        if (sceneIdx + 1 >= run.scenes.length) { finishRun(); return; }
        sceneIdx += 1;
        var nextScene = run.scenes[sceneIdx]; activeQueue = nextScene.trials.slice();
        if (isStop3(nextScene.id) && satchel.length) {
          satchel.forEach(queueCampfireReview);
        }
        trialIdx = 0; pipPose = 'cheering'; inInterlude = true; announce('Finished stop — ready for ' + nextScene.title);
      }
      render();
    }

    function appendRetryPair(host, pair) {
      if (!pair || (options.offlineStudent && !getVoiceBank(win))) return;
      var compare = htmlEl(doc,'button','st-audio-btn st-retry-pair','Compare sounds');
      compare.type = 'button';
      compare.setAttribute('data-st-retry-pair','1');
      var labels = ['Your choice','Clue'].map(function (name) {
        var pill = htmlEl(doc,'span','',name);
        compare.appendChild(pill); return pill;
      });
      compare.addEventListener('click',function () {
        if (compare.classList.contains('st-audio-playing')) { stopKokoroVoice(win); return; }
        var done = markPlaying(compare);
        trialContrastUsed = true; savePause();
        function light(i) { labels.forEach(function (el,n) { el.classList.toggle('st-retry-current',n === i); }); }
        withVoiceBank(function (bank) {
          var clips = clipsForKeys(bank.phonemes,pair);
          if (clips.length !== 2) { done(); audioNote.textContent = 'Say the two sounds with a partner.'; return; }
          playKokoroSequence(win,clips,550,function () { light(-1); done(); },light,function () {
            audioNote.textContent = 'Say the two sounds with a partner.';
          });
        });
      });
      host.appendChild(compare);
    }
    function handleAnswer(choiceVal, btnEl, plankRetry) {
      var scene = run.scenes[sceneIdx], trial = activeQueue[trialIdx]; if (!trial) return;
      if (solved || inInterlude || view !== 'trail') return;
      var soundPlanks=trial.activity==='plank_build';
      if (!soundPlanks) stopKokoroVoice(win);
      trialAttempts += 1;
      trialResponses.push(String(choiceVal));
      if (plankRetry || String(choiceVal) !== String(trial.target)) {
        pipPose = 'thinking'; if (!soundPlanks && !udl.readAloud) maybeChime('wobble');
        if (btnEl && btnEl.classList) {
          btnEl.classList.remove('st-wobble');
          try { void btnEl.offsetWidth; } catch (_) {}
          btnEl.classList.add('st-wobble');
        }
        if (btnEl && typeof btnEl.setAttribute === 'function') {
          btnEl.setAttribute('data-st-tried', '1');
          if (!btnEl.querySelector || !btnEl.querySelector('.st-tried-tag')) {
            var triedTag = htmlEl(doc, 'span', 'st-tried-tag', 'Tried');
            triedTag.setAttribute('aria-hidden', 'true');
            btnEl.appendChild(triedTag);
          }
        }
        var saved = !trial.firmUp && !satchelSet[trial.word] && satchel.length < 2;
        if (saved) {
          satchelSet[trial.word] = true;
          var missed = Object.assign({}, trial, { fromStop: sceneIdx, fromIndex: trialIdx, origScene: scene.id, bins: Array.isArray(scene.bins) ? scene.bins.slice() : null });
          satchel.push(missed);
          // Include a miss on the last signpost too. Reviews never add reviews.
          if (isStop3(scene.id)) queueCampfireReview(missed);
        }
        var effScene = trial.mechanic || trial.origScene || scene.id;
        var effBins = (Array.isArray(trial.bins) && trial.bins.length) ? trial.bins : scene.bins;
        var isPhonicsWord = !trial.meaningPair && run.subject === 'phonics' && (isDecodeStop(effScene) || effScene === 'train') && trial.activity !== 'plank_build' && trial.activity !== 'pattern_match';
        var chosenStr = String(choiceVal);
        var biomeRetry = buildBiomeRetryNote(trial, chosenStr, plankRetry);
        var contrastInfo;
        if (trial.village) {
          contrastInfo = { note:villageRetry(trial,chosenStr), diffIdx:trial.partIndex == null ? -1 : trial.partIndex };
          if (trial.strand === 'phonics') trialContrastUsed = true;
        } else if (trial.harborLabel) {
          contrastInfo = harborContrast(trial, chosenStr); trialContrastUsed = true;
        } else if (biomeRetry) {
          contrastInfo = { note: biomeRetry, diffIdx: -1 };
        } else if (trial.meaningPair) {
          var wrongSense = MEANING_PAIRS[chosenStr];
          contrastInfo = {note:(wrongSense ? '“' + chosenStr + '” means “' + wrongSense.sense + '.” ' :
            'What does “' + trial.word + '” mean here? ') + trial.hint, diffIdx:-1};
        } else if (trial.activity === 'orthography') {
          contrastInfo = { note: trialResponses.length === 1 ? trial.hint : verbChange(trial.word).tip, diffIdx:-1 };
        } else if (trial.rhymeExamples) {
          var compared=trial.rhymeExamples[trial.choices.indexOf(chosenStr)];
          var same=compared && rhymeShape(compared).vowel===rhymeShape(trial.word).vowel;
          contrastInfo = {note:'Say “'+trial.word+'” and “'+compared+'”. '+(same ?
            'The vowels match. Listen for a different last sound.' :
            'The vowels sound different. Try a pair with the same vowel, then check the ending.'),diffIdx:-1};
        } else if (isPhonicsWord) {
          contrastInfo = findContrastInfo(trial.target, chosenStr);
        } else if (trial.listenMatch) {
          contrastInfo = { note: 'Say “' + trial.word + '” and “' + chosenStr + '” slowly. ' + trial.hint, diffIdx: -1 };
        } else if (run.subject === 'phonics' && isStop3(effScene) && trial.masked) {
          contrastInfo = { note: 'Putting "' + chosenStr + '" makes "' + trial.masked.replace('___', chosenStr) + '". ' +
            (verbChange(trial.word) ? 'Think about the base word and its ending.' : 'Read the clue again and check the missing part.'), diffIdx: -1 };
        } else if (run.subject === 'phonics' && effScene === 'crates' && Array.isArray(effBins)) {
          var pickedBin = null;
          for (var bi = 0; bi < effBins.length; bi++) if (effBins[bi].id === chosenStr) { pickedBin = effBins[bi]; break; }
          contrastInfo = { note: pickedBin ? sortRetry(trial.word,pickedBin.label,studyId(run.words)) : trial.hint, diffIdx: -1 };
        } else if (run.subject === 'math') {
          contrastInfo = { note: trial.fraction ? fractionRetry(trial, chosenStr) : buildMathRetryCoach(Object.assign({}, trial, { scene: effScene }), chosenStr), diffIdx: -1 };
        } else {
          contrastInfo = { note: trial.hint, diffIdx: -1 };
        }
        feedbackText = (contrastInfo.note || trial.hint) + (saved ? stop3Copy(run).retrySavedSuffix : '');
        bilingualNote = 'retry'; announce(feedbackText); renderHud();
        var fbEl = stage.querySelector('.st-feedback'); if (fbEl) fbEl.textContent = feedbackText;
        var boxHost = stage.querySelector('.st-feedback-boxes');
        if (boxHost) {
          boxHost.textContent = '';
          if (trial.village && trial.part) {
            var label = htmlEl(doc,'div','st-repair-label');
            label.appendChild(htmlEl(doc,'strong','','Read it again'));
            var example = htmlEl(doc,'span','st-village-word');
            markVillagePart(doc,example,trial);
            label.appendChild(example); boxHost.appendChild(label);
          } else if (trial.harborLabel) {
            var correction = htmlEl(doc, 'div', 'st-repair-label');
            correction.appendChild(htmlEl(doc, 'strong', '', 'Repair the label'));
            correction.appendChild(buildSoundBoxesEl(doc, trial.word, 'retry', 0, playPhonemeTile, playPhonemeWave));
            appendRetryPair(correction, contrastInfo.pair);
            boxHost.appendChild(correction);
          } else if (isPhonicsWord && /^[a-z'-]+$/i.test(String(choiceVal))) {
            boxHost.appendChild(buildSoundBoxesEl(doc, String(choiceVal), 'retry', contrastInfo.diffIdx, playPhonemeTile, playPhonemeWave, function (btn) {
              playGardenAudioClip('garden:blend_rail', GARDEN_AUDIO_LINES['garden:blend_rail'], btn);
            }));
            appendRetryPair(boxHost,contrastInfo.pair);
          }
          else if (run.subject === 'math' && !trial.board) appendMathVisualWithHook(boxHost, effScene === 'train' ? chosenStr : trial.word, trial.activity === 'math_missing' ? 'missing' : (trial.activity === 'math_bridge' ? 'bridge' : 'retry'), null, trial.missingSlot, { bridgeInfo: trial.bridgeInfo, onHopAnnounce: announce });
          else if (run.subject === 'vocab') boxHost.appendChild(buildVocabScaffoldEl(doc, trial, 'retry'));
        }
        if (!soundPlanks && udl.readAloud) speakPromptOrFeedback(feedbackText, null, pickRetryKey());
        // After 2 wrong attempts, reveal hidden Listen-First text AND open the adaptive non-punitive Micro-Model.
        if (trialResponses.length >= 2) {
          var hiddenP = stage.querySelector('[data-st-hidden-prompt="1"]');
          if (hiddenP && hiddenP.hidden) {
            hiddenP.hidden = false;
            var togBtn = stage.querySelector('[data-st-toggle-prompt="1"]');
            if (togBtn) { togBtn.textContent = 'Hide words'; togBtn.setAttribute('aria-pressed', 'true'); }
          }
          trialModelUsed = true;
          var microHost = stage.querySelector('.st-model');
          if (microHost) {
            var compObj = COMPANION_BY_ID[cottage.companion] || COMPANIONS[0];
            var compFirst = (compObj && compObj.name) ? compObj.name.split(' ')[0] : 'Pip';
            var mInfo = buildAdaptiveMicroModelInfo(trial, run.subject, chosenStr, contrastInfo);
            microHost.hidden = false;
            microHost.setAttribute('data-st-micro-model', '1');
            microHost.textContent = '';
            var mWrap = htmlEl(doc, 'div', 'st-micro-model-card');
            mWrap.setAttribute('data-st-micro-model-card', mInfo.subject);
            mWrap.appendChild(htmlEl(doc, 'span', 'st-sound-caption', compFirst + ' \u00b7 Step-by-step coach'));
            mWrap.appendChild(htmlEl(doc, 'h3', 'st-title st-micro-model-head', mInfo.heading));
            mWrap.appendChild(htmlEl(doc, 'p', 'st-copy', mInfo.stepTip));
            var microStratBtn = buildStrategyHearBtn(trial, mInfo.subject, mInfo.stepTip);
            if (microStratBtn) mWrap.appendChild(microStratBtn);
            if (mInfo.subject === 'phonics' && isPhonicsWord && /^[a-z'-]+$/i.test(chosenStr)) {
              mWrap.appendChild(buildSoundBoxesEl(doc, chosenStr, 'retry', contrastInfo.diffIdx, playPhonemeTile, playPhonemeWave));
            } else if (mInfo.subject === 'math' && mInfo.showMathManipulative && mInfo.factExpr) {
              appendMathVisualWithHook(mWrap, mInfo.factExpr, mInfo.mathVisualMode || (trial.activity === 'math_bridge' ? 'bridge' : 'retry'), null, mInfo.missingSlot, { bridgeInfo: trial.bridgeInfo, onHopAnnounce: announce });
            } else if (mInfo.subject === 'vocab') {
              if (mInfo.clueText) {
                var clueP = htmlEl(doc, 'p', 'st-micro-clue');
                clueP.appendChild(htmlEl(doc, 'strong', '', 'Clue spotlight: '));
                clueP.appendChild(htmlEl(doc, 'mark', 'st-clue-mark', mInfo.clueText));
                mWrap.appendChild(clueP);
              }
              if (mInfo.morphParts && mInfo.morphParts.length >= 2) {
                var partsRow = buildInteractiveMorphPartsEl(doc, mInfo.morphParts, {
                  playMorpheme: playMorphemeClip,
                  onSelect: function (part, gloss) { if (gloss) announce(gloss); }
                });
                if (partsRow) mWrap.appendChild(partsRow);
              }
            }
            if (mInfo.subject === 'phonics') {
              var retryMouth = buildMouthCueEl(trial);
              if (retryMouth) mWrap.appendChild(retryMouth);
            }
            microHost.appendChild(mWrap);
            var mToggle = stage.querySelector('[data-st-action="show-model"]');
            if (mToggle) {
              mToggle.setAttribute('aria-expanded', 'true');
              mToggle.textContent = 'Hide example';
            }
          }
        }
        savePause();
        var biHost = stage.querySelector('.st-feedback-bi'); if (biHost) { biHost.textContent = ''; appendBilingual(biHost, 'retry'); }
        var pipHost = stage.querySelector('.st-pip-host'); if (pipHost) { pipHost.textContent = ''; pipHost.appendChild(buildCompanionSvg(doc, cottage.companion, 'thinking')); }
        showPracticeRange(stage.querySelector('.st-choice:focus') || fbEl, boxHost && boxHost.offsetHeight ? boxHost : fbEl);
        return;
      }
      if (!soundPlanks && !udl.readAloud) maybeChime('step');
      if (trial.firmUp) { satchel = satchel.filter(function (s) { return s.word !== trial.word; }); delete satchelSet[trial.word]; }
      records.push({ scene: scene.id, audioUsed: trialAudioUsed, contrastUsed: trialContrastUsed, tilesUsed: trialTilesUsed, activity: trial.activity, word: trial.word, target: trial.target, responses: trialResponses.slice(), attempts: trialAttempts, firstTry: trialAttempts === 1, correct: true, firmUp: !!trial.firmUp, hintUsed: trialHintUsed, ms: currentTimeOnItem() });
      records[records.length - 1].modelUsed = trialModelUsed;
      solved = true; savePause();
      renderSolved(scene, trial);
      syncSwitchScan();
      // On a quick answer the sound can still be playing when the board is replaced.
      if (soundPlanks && showPlayingPart) showPlayingPart();
    }

    // A newly revealed example or explanation can sit entirely below the fold.
    // Keep the active control and the start of the explanation together when they fit.
    function showPracticeRange(first, last) {
      if (!first || !last || !first.scrollIntoView || !last.scrollIntoView || !win) return;
      var a = first.getBoundingClientRect(), b = last.getBoundingClientRect();
      var viewport = win.visualViewport, top = viewport ? viewport.offsetTop : 0;
      var height = viewport ? viewport.height : win.innerHeight;
      if (!height || (!a.height && !b.height) || (a.top >= top && b.bottom <= top + height)) return;
      if (a.top < top || b.bottom - a.top > height) first.scrollIntoView({block:'start',behavior:'instant'});
      else last.scrollIntoView({block:'end',behavior:'instant'});
    }

    function renderSolved(scene, trial) {
      pipPose = 'cheering';
      var note = run.subject === 'phonics' ? studyNote(trial.word, run.words) : null;
      var fact = run.subject === 'math' ? parseMathFact(trial.word) : null;
      var setting = trailWorld(run.adventure.world);
      if (trial.village) feedbackText = trial.explain;
      else if (trial.fraction) feedbackText = fractionExplanation(trial);
      else if (note) feedbackText = note.text;
      else if (fact) feedbackText = mathExplanation(fact);
      else if (trial.spellingOnly) feedbackText = 'Cover the word and spell it aloud. Look back to check each letter.';
      else if (trial.standardMeaning !== false && MORPH_PARTS_BY_WORD[trial.word]) feedbackText = 'Read the parts. How does each one help build the meaning?';
      else feedbackText = 'Use the word in a new sentence about ' + (setting ? setting.place : 'the village') + '.';
      if (trial.firmUp) feedbackText = 'You came back to it! ' + feedbackText;
      announce('Correct. ' + trial.word + '. ' + feedbackText);
      stage.textContent = '';
      stage.appendChild(buildTrailMapRibbon(doc, run.route, sceneIdx, { world:run.plan.world, recap:focusTrail, onOpenWorldMap:openTrailMap }));
      showStop(scene, true);
      var rewardBox = htmlEl(doc, 'div', 'st-reward-box');
      rewardBox.setAttribute('data-st-post-decode', '1');
      rewardBox.setAttribute('data-st-celebrating', '1');
      rewardBox.appendChild(buildCompanionSvg(doc, cottage.companion, 'cheering'));
      var rewardText = htmlEl(doc, 'div', 'st-speech');
      var rewardHead = htmlEl(doc, 'div', 'st-reward-head');
      if (trial.part && trial.village) {
        var decoded = htmlEl(doc,'h2','st-title');
        markVillagePart(doc,decoded,trial); rewardHead.appendChild(decoded);
      } else if (note && note.form) {
        var pairTitle = htmlEl(doc, 'h2', 'st-title st-verb-pair st-solved-pair');
        var baseLabel = htmlEl(doc, 'strong'), newLabel = htmlEl(doc, 'strong');
        pairTitle.setAttribute('aria-label', note.form.base + ' becomes ' + trial.word);
        pairTitle.appendChild(baseLabel);
        pairTitle.appendChild(htmlEl(doc,'span','','→'));
        pairTitle.appendChild(newLabel);
        paintVerbChange(note.form,baseLabel,newLabel);
        rewardHead.appendChild(pairTitle);
      } else if (trial.activity === 'pattern_match' && trial.highlightPart) {
        var patH2 = htmlEl(doc, 'h2', 'st-title');
        var hiIdx = trial.word.toLowerCase().lastIndexOf(trial.highlightPart.toLowerCase());
        if (hiIdx >= 0) {
          if (hiIdx > 0) patH2.appendChild(doc.createTextNode(trial.word.slice(0, hiIdx)));
          patH2.appendChild(htmlEl(doc, 'mark', 'st-pattern-mark', trial.word.slice(hiIdx, hiIdx + trial.highlightPart.length)));
          if (hiIdx + trial.highlightPart.length < trial.word.length) patH2.appendChild(doc.createTextNode(trial.word.slice(hiIdx + trial.highlightPart.length)));
        } else {
          patH2.textContent = trial.word;
        }
        rewardHead.appendChild(patH2);
      } else if (trial.activity === 'math_family' && trial.hiveEquation) {
        rewardHead.appendChild(htmlEl(doc, 'h2', 'st-title', trial.hiveEquation + ' \u2194 ' + trial.target));
      } else rewardHead.appendChild(htmlEl(doc, 'h2', 'st-title', fact ? fact.expr + ' = ' + fact.answer : trial.word));
      if (trial.pictureAfter && safeImageUri(trial.pictureAfter)) { var img = doc.createElement('img'); img.className = 'st-post-pic'; img.src = safeImageUri(trial.pictureAfter); img.alt = trial.word; rewardHead.appendChild(img); }
      else rewardHead.appendChild(buildCharmSvg(doc, trial.charm, 34));
      var solveBurstEl = buildSolveBurstSvg(doc);
      if (solveBurstEl) rewardHead.appendChild(solveBurstEl);
      if (trial.firmUp && satchel.length === 0) {
        var clrBadge = htmlEl(doc, 'span', 'st-badge st-firmup-badge', setting ? 'Review complete!' : 'Satchel cleared!');
        clrBadge.setAttribute('data-st-firmup-cleared', '1');
        rewardHead.appendChild(clrBadge);
      } else if (!trial.firmUp && trialResponses.length === 1 && !trialHintUsed && !trialModelUsed) {
        var ftBadge = htmlEl(doc, 'span', 'st-badge st-first-try-badge', 'First try');
        ftBadge.setAttribute('data-st-first-try', '1');
        rewardHead.appendChild(ftBadge);
      }
      rewardText.appendChild(rewardHead);
      rewardText.appendChild(htmlEl(doc, 'p', 'st-copy', feedbackText));
      if (run.subject === 'phonics' && /^[a-z'-]+$/i.test(String(trial.word))) {
        var patLabel = detectPhonicsPattern(trial.word);
        if (patLabel) {
          var patEl = htmlEl(doc, 'span', 'st-badge st-pattern-pill', patLabel);
          patEl.setAttribute('data-st-pattern-pill', patLabel);
          rewardHead.appendChild(patEl);
        }
        appendSyllableButtons(rewardText, trial.word, trial.audioUri);
        rewardText.appendChild(buildSoundBoxesEl(doc, trial.word, 'solved', -1, playPhonemeTile, playPhonemeWave, function (btn) {
          playGardenAudioClip('garden:blend_rail', GARDEN_AUDIO_LINES['garden:blend_rail'], btn);
        }));
        var solvedSylTypeEl = buildSyllableTypeStripEl(doc, trial.word);
        if (solvedSylTypeEl) rewardText.appendChild(solvedSylTypeEl);
        var solvedRhymes = getWordFamilyFriends(trial.word, 4);
        if (solvedRhymes) {
          var solvedRhymeEl = buildWordFamilyStripEl(doc, solvedRhymes, {
            playWord: function (w, btn) { playWordAudio(w, null, btn); },
            announce: announce,
            onFamHook: appendFamHearHook
          });
          if (solvedRhymeEl) rewardText.appendChild(solvedRhymeEl);
        }
        appendReadBack(rewardText, trial);
      }
      var swapPairPlayFn = null;
      if (run.subject === 'phonics' && trial.clueWord && trial.clueWord !== trial.word) {
        var pairRow = htmlEl(doc, 'div', 'st-swap-pair st-done-swap');
        pairRow.setAttribute('data-st-post-swap-pair', '1');
        pairRow.setAttribute('aria-label', trial.clueWord + ' becomes ' + trial.word);
        var fromParts = splitWordGraphemes(trial.clueWord);
        var toParts = splitWordGraphemes(trial.word);
        var diffPos = typeof trial.swapIdx === 'number' && trial.swapIdx >= 0 ? trial.swapIdx : -1;
        if (diffPos < 0) {
          for (var dp = 0; dp < Math.max(fromParts.length, toParts.length); dp++) {
            if (fromParts[dp] !== toParts[dp]) { diffPos = dp; break; }
          }
        }
        var fromWrap = htmlEl(doc, 'span', 'st-swap-spelling'); fromWrap.setAttribute('data-st-swap-word', 'from');
        var isMagicE = (trial.clueWord + 'e' === trial.word) || (trial.word + 'e' === trial.clueWord);
        function appendSwapTiles(wrap, wordStr, parts) {
          var wTiles = soundTiles(wordStr);
          parts.forEach(function (g, gi) {
            var isDiff = gi === diffPos || (isMagicE && (gi === parts.length - 1 || /^[aeiou]$/i.test(g)));
            if (isDiff) {
              var tBtn = htmlEl(doc, 'button', 'st-changed-sound', g);
              tBtn.type = 'button';
              tBtn.setAttribute('data-st-swap-tile', '1');
              tBtn.setAttribute('aria-label', 'Hear sound ' + g + ' in ' + wordStr);
              tBtn.addEventListener('click', function () {
                playPhonemeTile(g, tBtn, wordStr, gi < wTiles.length ? gi : undefined);
              });
              wrap.appendChild(tBtn);
            } else {
              wrap.appendChild(htmlEl(doc, 'span', '', g));
            }
          });
        }
        appendSwapTiles(fromWrap, trial.clueWord, fromParts);
        var toWrap = htmlEl(doc, 'span', 'st-swap-spelling'); toWrap.setAttribute('data-st-swap-word', 'to');
        appendSwapTiles(toWrap, trial.word, toParts);
        pairRow.appendChild(fromWrap);
        pairRow.appendChild(htmlEl(doc, 'span', 'st-swap-arrow', '→'));
        pairRow.appendChild(toWrap);
        rewardText.appendChild(pairRow);
        swapPairPlayFn = function (triggerBtn) {
          var done = triggerBtn ? markPlaying(triggerBtn) : function () {};
          function lightSwap(idx) {
            fromWrap.classList.toggle('st-swap-active', idx === 0);
            toWrap.classList.toggle('st-swap-active', idx === 1);
          }
          withVoiceBank(function () {
            var u1 = lookupKokoroWord(win, trial.clueWord);
            var u2 = safeAudioUri(trial.audioUri) || lookupKokoroWord(win, trial.word);
            var uris = [u1, u2].filter(Boolean);
            if (!uris.length) { lightSwap(-1); done(); return; }
            playKokoroSequence(win, uris, 380, function () { lightSwap(-1); done(); }, function (i) {
              lightSwap(uris.length === 2 ? i : (u1 ? 0 : 1));
            }, function () { lightSwap(-1); done(); });
          }, [trial.clueWord, trial.word]);
        };
      }
      else if (trial.board) villageBoard(rewardText,trial,true);
      else if (trial.fraction) fractionBoard(rewardText, trial, true);
      else if (run.subject === 'math') {
        appendMathVisualWithHook(rewardText, trial.word, trial.activity === 'math_bridge' ? 'bridge-solved' : 'solved', null, trial.missingSlot, { bridgeInfo: trial.bridgeInfo, onHopAnnounce: announce });
        var stratTip = buildMathStrategyTip(trial.word, 'solved');
        if (stratTip) {
          var stEl = htmlEl(doc, 'p', 'st-vocab-scaffold st-strategy-tip', stratTip);
          stEl.setAttribute('data-st-strategy-tip', '1');
          rewardText.appendChild(stEl);
        }
        var ffEl = buildFactFamilyEl(doc, trial.word, { announce: announce });
        if (ffEl) rewardText.appendChild(ffEl);
      }
      else if (run.subject === 'vocab') rewardText.appendChild(buildVocabScaffoldEl(doc, trial, 'solved', appendReadBack, currentConfig.homeLang, playMorphemeClip, playCognateClip, function (w, btn) { playWordAudio(w, null, btn); }));
      appendBilingual(rewardText, 'praise');
      var rewardActions = htmlEl(doc, 'div', 'st-btn-row st-reward-actions');
      var moreSounds = htmlEl(doc, 'details', 'st-transfer st-more-sounds');
      var soundActions = htmlEl(doc, 'div', 'st-btn-row');
      moreSounds.appendChild(htmlEl(doc, 'summary', '', 'More word practice'));
      if (run.subject === 'math' && !trial.fraction && !trial.board) appendFactAudio(rewardActions, trial.word, 'solved');
      if ((run.subject === 'phonics' || run.subject === 'vocab') && (trial.village || trial.audioUri || soundTiles(trial.word).length)) {
        var readSolved = htmlEl(doc, 'button', 'st-audio-btn', note && note.form ? 'Hear both words' : 'Hear word');
        readSolved.type = 'button'; readSolved.setAttribute('data-st-audio', '1');
        if (trial.activity==='plank_build' && !(note && note.form)) readSolved.setAttribute('data-st-solved-word','');
        readSolved.addEventListener('click', function () {
          if (note && note.form) playVerbPair(note.form, baseLabel, newLabel, readSolved, audioNote);
          else playWordAudio(trial.word, trial.audioUri, readSolved);
        });
        // Keep the word replay with its sounds, before any note about silent letters.
        var plankMap = readSolved.hasAttribute('data-st-solved-word') &&
          rewardText.querySelector('[data-st-sound-box="solved"]');
        if (plankMap) {
          readSolved.classList.add('st-map-replay');
          var blend = plankMap.querySelector('[data-st-blend-seq]');
          plankMap.insertBefore(readSolved, blend ? blend.nextSibling : plankMap.querySelector('.st-silent-note'));
        } else rewardActions.appendChild(readSolved);
        if (swapPairPlayFn) {
          var swapBtn = htmlEl(doc, 'button', 'st-audio-btn', 'Hear ' + trial.clueWord + ' → ' + trial.word);
          swapBtn.type = 'button';
          swapBtn.setAttribute('data-st-play-swap-pair', '1');
          swapBtn.addEventListener('click', function () { swapPairPlayFn(swapBtn); });
          rewardActions.appendChild(swapBtn);
        }
        if (run.subject === 'phonics') appendWorkshop(soundActions, trial.word, trial.audioUri, records[records.length - 1]);
      }
      if (run.subject === 'phonics' && hasWordSentence(trial.word)) {
        var sentSolved = htmlEl(doc, 'button', 'st-audio-btn', trial.word === 'star' ? 'Hear the plural “stars”' : (TRAIL_LINES[trial.word] ? 'Hear another sentence' : 'Hear sentence'));
        sentSolved.type = 'button'; sentSolved.setAttribute('data-st-word-sent', '1');
        var printed = htmlEl(doc, 'p', 'st-other-line', RECORDED_LINES[resolveSentenceKey(trial.word)]);
        printed.hidden = true;
        moreSounds.appendChild(printed);
        sentSolved.addEventListener('click', function () { printed.hidden = false; playWordSentence(trial.word, sentSolved); });
        soundActions.appendChild(sentSolved);
      }
      if (note && note.label && SOUND_GUIDES[note.label]) {
        var guide = guideButton(note.label, 'Sound tip', 'model');
        var tip = htmlEl(doc, 'p', 'st-other-line', soundExample(note.label) + ' · ' + SOUND_GUIDES[note.label].say);
        tip.hidden = true;
        guide.addEventListener('click', function () { tip.hidden = false; });
        moreSounds.appendChild(tip);
        soundActions.appendChild(guide);
        appendSoundComparison(note.label, moreSounds, soundActions, trial);
      }
      if (soundActions.childElementCount) {
        moreSounds.appendChild(soundActions);
        moreSounds.addEventListener('toggle', function () {
          if (moreSounds.open) showPracticeRange(moreSounds, moreSounds);
        });
        rewardActions.appendChild(moreSounds);
      }
      if (run.subject === 'vocab' && trial.standardMeaning && VOCAB_AUDIO_WORDS[String(trial.word || '').toLowerCase()]) {
        var defSolved = htmlEl(doc, 'button', 'st-audio-btn', 'Hear meaning');
        defSolved.type = 'button'; defSolved.setAttribute('data-st-vocab-def', '1');
        defSolved.addEventListener('click', function () { playVocabClip('def', trial.word, defSolved); });
        rewardActions.appendChild(defSolved);
        var exSolved = htmlEl(doc, 'button', 'st-audio-btn', 'Hear example');
        exSolved.type = 'button'; exSolved.setAttribute('data-st-vocab-ex', '1');
        exSolved.addEventListener('click', function () { playVocabClip('ex', trial.word, exSolved); });
        if (trial.standardExample) rewardActions.appendChild(exSolved);
      }
      if (run.subject === 'vocab' && trial.standardMeaning && MORPH_AUDIO_WORDS[String(trial.word || '').toLowerCase()]) {
        var morphSolved = htmlEl(doc, 'button', 'st-audio-btn', 'Hear word parts');
        morphSolved.type = 'button'; morphSolved.setAttribute('data-st-morph-ex', '1');
        morphSolved.addEventListener('click', function () { playMorphExplain(trial.word, morphSolved); });
        rewardActions.appendChild(morphSolved);
      }
      if (trial.activity !== 'plank_build' && udl.readAloud && !quietAudio()) {
        if (swapPairPlayFn) {
          swapPairPlayFn(null);
        } else {
          withVoiceBank(function () {
            var seq = [];
            var pUri = lookupKokoroCue(win, pickPraiseKey());
            if (pUri) seq.push(pUri);
            if (run.subject === 'phonics' || run.subject === 'vocab') {
              var wUri = safeAudioUri(trial.audioUri) || lookupKokoroWord(win, trial.word);
              if (wUri) seq.push(wUri);
            }
            if (seq.length) playKokoroSequence(win, seq, 140);
            else speakWithHeartFast('Correct. ' + trial.word + '. ' + feedbackText);
          }, run.subject === 'math' || trial.audioUri ? [] : [trial.word], function () {
            speakWithHeartFast('Correct. ' + trial.word + '. ' + feedbackText);
          });
        }
      }
      var isFinalTrial = (trialIdx + 1 >= activeQueue.length && sceneIdx + 1 >= run.scenes.length);
      var nextBtn = htmlEl(doc, 'button', 'st-btn st-btn-primary', isFinalTrial ? 'Return to Cottage' : 'Continue');
      nextBtn.type = 'button'; nextBtn.title = 'Shortcut: N'; nextBtn.setAttribute('aria-keyshortcuts', 'n'); nextBtn.setAttribute('data-st-action', 'next-trial'); nextBtn.addEventListener('click', advanceTrial);
      appendBilingualAction(nextBtn, isFinalTrial ? 'home' : 'next');
      rewardActions.appendChild(nextBtn); pauseButton(rewardActions); rewardText.appendChild(rewardActions); rewardBox.appendChild(rewardText); stage.appendChild(rewardBox);
      var destination = nextBtn;
      // With magnification the explanation and Continue can be more than a screen apart.
      // Start at the answer in that case. N still advances, and Tab reaches its supports.
      var visibleHeight = win && (win.visualViewport ? win.visualViewport.height : win.innerHeight);
      if (visibleHeight && nextBtn.getBoundingClientRect().bottom - rewardHead.getBoundingClientRect().top > visibleHeight) {
        destination = rewardHead.querySelector('h2') || rewardHead;
        destination.tabIndex = -1;
      }
      if (typeof destination.focus === 'function') destination.focus({preventScroll:true});
      if (visibleHeight && rewardBox.getBoundingClientRect().height <= visibleHeight) showPracticeRange(rewardBox, rewardBox);
      else showPracticeRange(rewardHead, nextBtn);
    }

    function villagePicture(plan, stageKey, branchId, progress, custom) {
      return buildVillageScene(doc,{ visitorId:plan.visitorId, episode:plan.episode, branchId:branchId, stage:stageKey,
        custom:custom || plan.custom, progress:progress, calm:!!udl.calm });
    }
    function playVillageCueButton(host,plan,idx) {
      if (idx < 0 || plan.world || plan.custom || !udl.sound || udl.calm) return;
      var pattern = plan.visitorId === 'bram' ? (plan.episode === 1 ? (idx ? 'brass' : 'bronze') :
        plan.episode === 3 ? (idx ? 'highLow' : 'lowHigh') : '') :
        plan.visitorId === 'cora' && plan.episode === 2 ? 'foghorn' : '';
      if (!pattern) return;
      var cue = htmlEl(doc,'button','st-audio-btn',pattern === 'foghorn' ? 'Play the foghorn' : 'Play the chime');
      cue.setAttribute('data-st-play-story-cue',pattern);
      cue.type = 'button';
      cue.addEventListener('click',function () { stopKokoroVoice(win); playChime(win,pattern); });
      host.appendChild(cue);
    }
    function checkVillageClue(host, c, choice) {
      var idx = villageSlot(run.plan,choice);
      if (idx < 0) return;
      var box = htmlEl(doc,'div','st-response-check');
      var prompt = 'Which clue did you find?';
      var heading = htmlEl(doc,'p','st-traveler-prompt',prompt);
      box.appendChild(heading);
      var options = htmlEl(doc,'div','st-response-options');
      options.setAttribute('role','group'); options.setAttribute('aria-label',prompt);
      var feedback = htmlEl(doc,'p','st-copy'); feedback.setAttribute('role','status');
      var possibilities = c.evidence.slice(1);
      if (possibilities.indexOf(prediction) >= 0) box.appendChild(htmlEl(doc,'p','st-copy st-first-idea','Your prediction · ' + prediction));
      function update(value) {
        Array.prototype.forEach.call(options.children,function (b) {
          b.setAttribute('aria-pressed',String(b.getAttribute('data-st-evidence') === value));
        });
        feedback.textContent = value === possibilities[idx] ? c.clue[idx] + (prediction ?
          (prediction === value ? ' That matches your prediction.' : ' You changed your mind after looking again.') : '') :
          value ? 'Look again. ' + c.tryIt[idx] : '';
      }
      possibilities.forEach(function (label) {
        var button = htmlEl(doc,'button','st-btn st-evidence-btn',label);
        button.type = 'button'; button.setAttribute('data-st-evidence',label);
        button.addEventListener('click',function () {
          trailEvidenceChoice = label; update(label); savePause();
        });
        options.appendChild(button);
      });
      update(trailEvidenceChoice);
      box.appendChild(options); box.appendChild(feedback);
      speakStoryButton(box,'Hear the clue',c.clue[idx] + ' ' + prompt + ' ' +
        (run.plan.world ? possibilities.join('. ') + '.' : possibilities.join(' ')));
      playVillageCueButton(box,run.plan,idx);
      host.appendChild(box);
    }
    function harborPicture(state, signal, episode, progress) {
      return buildMinaHarborScene(doc, { stage: state, signal: signal, episode: episode,
        progress: progress || 0, calm: !!udl.calm });
    }
    function endingPicture(finished) {
      if (finished.adventure && finished.adventure.world) {
        return buildWorldScene(doc,finished.adventure.world,'home',finished.branchId,1);
      }
      if (finished.visitor.id !== 'mina') {
        var page = finished.plan || resolveStoryPlan(finished.visitor.id,finished.episodeInfo && finished.episodeInfo.episode,finished.adventure);
        var end = villagePicture(page,'home',finished.branchId,1);
        end.setAttribute('data-st-ending',page.visitorId);
        end.setAttribute('data-st-finale',page.visitorId);
        return end;
      }
      var choice = getChosenBranch(finished, finished.branchId);
      var art = harborPicture('home', choice && !choice.custom ? finished.branchId : '', finished.episodeInfo.episode, 1);
      art.setAttribute('data-st-ending', 'mina');
      art.setAttribute('data-st-finale', 'mina');
      return art;
    }
    function speakStoryButton(host, label, text, source) {
      var voice = htmlEl(doc, 'button', 'st-audio-btn st-story-voice', label);
      voice.type = 'button'; voice.setAttribute('data-st-story-voice', '1');
      appendBilingualAction(voice, 'listen');
      voice.addEventListener('click', function () {
        if (voice.classList.contains('st-audio-playing')) { stopKokoroVoice(win); return; }
        var line = typeof text === 'function' ? text() : text;
        var unmark = markPlaying(voice);
        voice.textContent = 'Stop reading';
        function end() {
          if (win.__stEndStoryVoice !== end) return;
          win.__stEndStoryVoice = null;
          unmark(); voice.textContent = label; appendBilingualAction(voice, 'listen');
        }
        win.__stEndStoryVoice = end;
        function unavailable() {
          end();
          var msg = 'Voice unavailable here. Read this part with a partner.';
          var box = host.querySelector('.st-story-voice-note');
          if (!box) { box = htmlEl(doc, 'span', 'st-copy st-story-voice-note'); box.setAttribute('role', 'status'); host.appendChild(box); }
          box.textContent = msg;
        }
        var oldNote = host.querySelector('.st-story-voice-note');
        if (oldNote) oldNote.remove();
        speakWithHeartFast(line, end, unavailable, source || host);
      });
      host.appendChild(voice);
      return voice;
    }
    function lastVisitText(vid) {
      var history = cottage.neighbors[vid], last = history && history.stories[0];
      if (!last || last.world || !last.effect) return '';
      if (vid !== 'mina' && !last.custom) {
        var lastPlan = resolveStoryPlan(vid,last.episode), idx = villageSlot(lastPlan,{ id:last.branchId });
        if (idx >= 0 && villageChapter(lastPlan)) return villageChapter(lastPlan).memory[idx];
      }
      if (vid !== 'mina' || last.custom) return 'Last visit · ' + last.effect;
      return HARBOR_MEMORY[last.branchId] || 'Last visit · ' + last.effect;
    }
    function harborBeat(won) {
      var t = activeQueue[trialIdx], selected = getChosenBranch(run, chosenBranchId);
      return harborLine(run.plan, sceneIdx, (t.firmUp ? 0 : trialIdx) + (won ? 1 : 0),
        run.scenes[sceneIdx].trials.length, selected, t.firmUp ? 'review' : run.skill);
    }
    function signalVerb(branch) {
      if (!branch) return 'Choose for me and continue';
      if (run.plan.world) return 'Continue with my choice';
      var idx = villageSlot(run.plan,branch);
      if (idx >= 0 && villageChapter(run.plan)) return VILLAGE_WORK[run.visitor.id][run.plan.episode - 1][idx][0];
      if (branch.custom || run.visitor.id !== 'mina') return 'Continue with my choice';
      if (branch.id === 'gold-pennant') return ['Raise it above the fog', 'Wave it from the rail', 'Lift it for the lead boat'][run.plan.episode - 1];
      return 'Blow one long note';
    }
    function signalPanel(host) {
      var choice = getChosenBranch(run, chosenBranchId);
      host.textContent = '';
      if (!choice) return;
      var chapter = trailWorld(run.plan.world) || villageChapter(run.plan), idx = villageSlot(run.plan,choice);
      if ((!chapter && run.visitor.id !== 'mina') || choice.custom) {
        host.appendChild(htmlEl(doc, 'p', 'st-copy', 'Your choice · ' + choice.label));
        return;
      }
      var clue = chapter ? chapter.tryIt[idx] : run.plan.episode > 1 ? choice.detail : HARBOR_TRY[choice.id];
      var labels = chapter ? chapter.evidence.slice(1) : ['A white flag','Two toots'];
      var ask = chapter ? 'What do you think you will notice?' : 'What could tell us it worked?';
      host.appendChild(htmlEl(doc, 'p', 'st-copy', clue));
      speakStoryButton(host, 'Hear the plan', clue + ' ' + ask + (chapter ? ' ' +
        (run.plan.world ? labels.join('. ') + '.' : labels.join(' ')) : ''));
      var guess = htmlEl(doc, 'div', 'st-predict');
      guess.setAttribute('role', 'group'); guess.setAttribute('aria-label', 'Make a prediction');
      guess.appendChild(htmlEl(doc, 'span', '', ask));
      labels.forEach(function (label, i) {
        var id = chapter ? label : i ? 'two-toots' : 'white-flag';
        var option = htmlEl(doc, 'button', 'st-btn', label);
        option.type = 'button'; option.setAttribute('data-st-predict', id);
        option.setAttribute('aria-pressed', String(prediction === id));
        option.addEventListener('click', function () {
          prediction = id;
          Array.prototype.forEach.call(guess.querySelectorAll('button'), function (b) {
            b.setAttribute('aria-pressed', String(b === option));
          });
          savePause(); announce('Your prediction is ' + label + (chapter ? ' Look for a clue.' : '. Watch for the crew’s reply.'));
        });
        guess.appendChild(option);
      });
      host.appendChild(guess);
    }
    function responseQuestion(host, id, episode, onSelect, answered) {
      var flag = id === 'gold-pennant';
      var answer = flag ? 'white-flag' : 'two-toots';
      var question = htmlEl(doc, 'div', 'st-response-check');
      var heading = htmlEl(doc, 'p', 'st-traveler-prompt', 'How did you know the crew noticed you?');
      question.appendChild(heading);
      var options = htmlEl(doc, 'div', 'st-response-options');
      options.setAttribute('role', 'group'); options.setAttribute('aria-label', heading.textContent);
      var feedback = htmlEl(doc, 'p', 'st-copy'); feedback.setAttribute('role', 'status');
      var correct = flag ? 'Yes. We raised gold and the crew waved white.' : 'Yes. We sent one long note and heard two short toots.';
      if (prediction && onSelect) {
        question.appendChild(htmlEl(doc, 'p', 'st-copy st-first-idea', prediction === 'white-flag' ?
          'You predicted a white flag. What did you notice?' : 'You predicted two toots. What did you notice?'));
        correct += prediction === answer ? ' That matches your prediction.' : ' You used the new clue to change your mind.';
      }
      if (answered === answer) feedback.textContent = correct;
      [['white-flag', 'They waved a white flag'], ['two-toots', 'They gave two toots']].forEach(function (pair) {
        var button = htmlEl(doc, 'button', 'st-btn st-evidence-btn');
        button.type = 'button'; button.setAttribute('data-st-evidence', pair[0]);
        button.setAttribute('aria-pressed', String(answered === pair[0]));
        var icon = svgEl(doc, 'svg', { viewBox: '0 0 60 42', width: 58, height: 40, 'aria-hidden': 'true', focusable: 'false' });
        icon.appendChild(svgEl(doc, 'rect', { x: 0, y: 0, width: 60, height: 42, rx: 8, fill: '#26566a' }));
        if (pair[0] === 'white-flag') {
          icon.appendChild(svgEl(doc, 'path', { d: 'M17 36V6 M18 8 Q26 4 33 9 T49 9 V25 Q40 29 32 24 T18 24Z', stroke: '#fff', 'stroke-width': 2.6, fill: '#fff' }));
        } else {
          icon.appendChild(svgEl(doc, 'path', { d: 'M10 21h4m3-7v14m5-18v22m5-18v14m6-7h3m3-7v14m5-18v22m5-18v14', stroke: '#ffe092', 'stroke-linecap': 'round', 'stroke-width': 3, fill: 'none' }));
        }
        button.appendChild(icon); button.appendChild(doc.createTextNode(pair[1]));
        button.addEventListener('click', function () {
          var yes = pair[0] === answer;
          Array.prototype.forEach.call(options.children, function (b) { b.setAttribute('aria-pressed', String(b === button)); });
          feedback.textContent = yes ? correct : flag ? 'Look above the boat. Find the shape blowing in the wind.' : 'Follow the two reply marks above the boat. Try again.';
          if (yes && !flag) maybeChime('reply');
          if (onSelect) onSelect(pair[0], yes);
        });
        options.appendChild(button);
      });
      question.appendChild(options); question.appendChild(feedback);
      speakStoryButton(question, 'Hear the clue', heading.textContent + ' ' + HARBOR_CLUES[id]);
      host.appendChild(question);
    }

    function showStop(scene, solved) {
      var progress = htmlEl(doc, 'div', 'st-scene-head');
      var world = trailWorld(run.plan.world);
      var title = world ? world.jobs[sceneIdx] : activeQueue[trialIdx].taskTitle || scene.title;
      var review = activeQueue[trialIdx].firmUp;
      var position = review ? trialIdx + 1 - scene.trials.length : trialIdx + 1;
      var count = review ? activeQueue.length - scene.trials.length : scene.trials.length;
      var stopHeading = htmlEl(doc, 'h2', 'st-title', title);
      // Keep the position in the focused heading and show it just once.
      stopHeading.appendChild(htmlEl(doc, 'span', 'st-sr-only', (review ? ' · Review ' : ' (') +
        position + ' of ' + count + (review ? '' : ')')));
      stopHeading.tabIndex = -1;
      stopHeading.setAttribute('data-st-stop-heading', '1');
      var activeCrest = buildStopLandmarkCrestSvg(doc, scene.id);
      if (activeCrest) stopHeading.insertBefore(activeCrest, stopHeading.firstChild);
      progress.appendChild(stopHeading);
      var qPill = htmlEl(doc, 'span', 'st-q-pill', (review ? 'Review ' : 'Question ') + position + ' of ' + count);
      qPill.setAttribute('aria-hidden', 'true');
      qPill.setAttribute('data-st-q-pill', '1');
      progress.appendChild(qPill);
      var harbor = !world && run.visitor.id === 'mina', active = activeQueue[trialIdx];
      var activeBranch = getChosenBranch(run,chosenBranchId);
      var n = trialIdx + (solved ? 1 : 0), original = scene.trials.length;
      var beat = world ? (active.firmUp ? 'One more look at a question from the trail.' : worldLine(run.plan,sceneIdx,n,original,activeBranch)) :
        harbor ? harborBeat(solved) : villageLine(run.plan,sceneIdx,trialIdx + (solved ? 1 : 0),
        scene.trials.length,activeBranch,active.firmUp,active.village === run.visitor.id ? run.subject : '');
      var story = harbor || world ? beat : run.visitor.name + ' · ' + beat;
      progress.appendChild(htmlEl(doc, 'p', 'st-story-beat', story));
      stage.appendChild(progress);
      var state = sceneIdx === 0 ? 'fog' : sceneIdx === 1 && n < Math.min(2, original) ? 'signal' :
        sceneIdx === 2 && n >= original ? 'home' : 'answer';
      var percent = (sceneIdx + Math.min(1,n / original)) / 3;
      var signal = activeBranch && !activeBranch.custom ? chosenBranchId : '';
      var art = world ? buildWorldScene(doc,run.plan.world,sceneIdx === 2 && n >= original ? 'home' :
        ['opening','choice','reply'][sceneIdx],signal,percent) : harbor ? harborPicture(state,signal,run.plan.episode,percent) :
        villagePicture(run.plan,({fog:'opening',signal:'choice',answer:'reply',home:'home'})[state],signal,percent);
      if (!harbor) {
        art.classList.add('st-backdrop-svg');
        art.setAttribute('data-st-progress',n + '/' + activeQueue.length);
        art.setAttribute('data-st-scene-bg',scene.id);
        // Each solved task lights one star on this stop. Use a separate
        // practice star on return items so the original count stays clear.
        var lights = active.firmUp ? 1 : original, filled = active.firmUp ? (solved ? 1 : 0) : Math.min(n,original);
        var ribbon = svgEl(doc,'g',{ 'aria-hidden':'true', transform:run.visitor.id === 'cora' ? 'translate(' + (796 - 22 * lights) + ' 10)' : 'translate(12 10)' });
        ribbon.appendChild(svgEl(doc,'rect',{ width:12 + 22 * lights, height:29, rx:14, fill:'#192e40', opacity:0.87 }));
        for (var j = 0; j < lights; j++) {
          var spot = svgEl(doc,'g',{ transform:'translate(' + (17 + 22 * j) + ' 14.5)' });
          var star = svgEl(doc,'path',{ d:'M0-9L2.6-3L9-2L4 2L5 8L0 5L-5 8L-4 2L-9-2L-2.6-3Z',
            fill:j < filled ? '#ffda73' : 'none', stroke:j < filled ? '#fff3b1' : '#bdcbd1', 'stroke-width':1.3, 'stroke-linejoin':'round' });
          if (solved && j === filled - 1) {
            star.setAttribute('data-st-scene-pop','1');
            if (!udl.calm && !udl.reducedMotion) star.setAttribute('class','st-scene-pop');
          }
          spot.appendChild(star); ribbon.appendChild(spot);
        }
        art.appendChild(ribbon);
      }
      stage.appendChild(art);
      if (harbor && sceneIdx === 1 && solved && n === Math.min(2, original) && signal === 'brass-whistle') maybeChime('reply');
      var band = htmlEl(doc, 'div', 'st-mission-strip');
      var labels = world ? [] : !harbor ? run.plan.custom ? ['Start','Choice','Ending'] : run.plan.jobs :
        run.plan.episode === 2 ? ['Chart', 'Tug crew', 'Channel'] : run.plan.episode === 3 ? ['Boat list', 'Lead pair', 'Lanterns'] : ['Chart', 'Crew reply', 'Berth lamp'];
      labels.forEach(function (label, i) {
        var ready = i < sceneIdx || (i === sceneIdx && n >= (i === 1 ? Math.min(2, original) : i === 0 && harbor ? 1 : original));
        var tab = htmlEl(doc, 'span', ready ? 'is-ready' : '', (ready ? '✓ ' : '') + label);
        if (i === 0 && ready && run.harborStudy) tab.appendChild(htmlEl(doc, 'b', 'st-chart-label', 'ship'));
        band.appendChild(tab);
      });
      if (world) band.appendChild(htmlEl(doc,'span','st-world-step',world.label + ' · Stop ' + (sceneIdx + 1) + ' of 3'));
      speakStoryButton(band, 'Hear story', beat, progress);
      if (!harbor && state === 'answer' && sceneIdx === 1) playVillageCueButton(band,run.plan,villageSlot(run.plan,activeBranch));
      stage.appendChild(band);
    }

    // Both notes use the same pitch and time scale. The student can hear
    // whether two different partitions describe the same amount of time.
    function compareWhistleLengths(button, first, second, message) {
      if (button.classList.contains('st-audio-playing')) { stopKokoroVoice(win); return; }
      var notes = [], finish = markPlaying(button), bus;
      var Ctx = win.AudioContext || win.webkitAudioContext;
      function stop() {
        if (win.__stStopLengths !== stop) return;
        win.__stStopLengths = null;
        notes.forEach(function (n) { n.onended = null; try { n.stop(); } catch (_) {} });
        if (bus) bus.disconnect();
        button.textContent = 'Compare notes'; finish();
      }
      win.__stStopLengths = stop;
      try {
        var ctx = win.__stAudioCtx || (win.__stAudioCtx = new Ctx());
        function unavailable() {
          if (win.__stStopLengths !== stop) return;
          stop(); message.textContent = 'Sound is unavailable. Compare the lengths marked on both strips.';
        }
        if (ctx.state === 'suspended') ctx.resume().catch(unavailable);
        bus = ctx.createGain(); bus.connect(ctx.destination);
        var at = ctx.currentTime + .04;
        [first, second].forEach(function (amount) {
          var duration = amount * 1.6, voice = ctx.createOscillator(), gain = ctx.createGain();
          voice.frequency.value = 610; voice.type = 'sine';
          gain.gain.setValueAtTime(0, at);
          gain.gain.linearRampToValueAtTime(.08, at + .01);
          gain.gain.setValueAtTime(.08, at + duration - .015);
          gain.gain.linearRampToValueAtTime(0, at + duration);
          voice.connect(gain); gain.connect(bus); notes.push(voice);
          voice.start(at); voice.stop(at + duration);
          at += duration + .35;
        });
        notes[1].onended = stop;
        button.textContent = 'Stop notes';
      } catch (_) { stop(); message.textContent = 'Use the marked lengths to compare both notes.'; }
    }

    function villageBoard(host,t,answer,practiceAnswer) {
      var m = villageBoardModel(t), b = t.board;
      var value = answer ? m.answer : !practiceAnswer && boardValue != null && boardValue >= 0 && boardValue <= m.max ? boardValue : m.initial;
      var box = htmlEl(doc,'div','st-village-board');
      box.setAttribute('data-st-board-kind',b.kind); box.setAttribute('data-st-board-mode',answer ? 'solution' : 'build');
      var diagram = htmlEl(doc,'div','st-village-model');
      if (b.kind === 'bram' && b.slot === 0 && !answer) {
        var captions = htmlEl(doc,'div','st-clock-captions');
        captions.setAttribute('aria-hidden','true');
        captions.appendChild(htmlEl(doc,'span','','Read this clock'));
        captions.appendChild(htmlEl(doc,'span','','My clock'));
        box.appendChild(captions);
      }
      box.appendChild(diagram);
      var clockCounter = null;
      var rulerCounter = null;
      var seqCounter = null;
      if (b.kind === 'bram') {
        clockCounter = htmlEl(doc, 'p', 'st-clock-counter', 'Tap any clock number to skip-count by 5s');
        clockCounter.setAttribute('data-st-clock-counter', '1');
        clockCounter.setAttribute('role', 'status');
        clockCounter.setAttribute('aria-live', 'polite');
        box.appendChild(clockCounter);
      } else if (b.kind === 'tessa') {
        rulerCounter = htmlEl(doc, 'p', 'st-ruler-counter', 'Tap ruler ticks to count units');
        rulerCounter.setAttribute('data-st-ruler-counter', '1');
        rulerCounter.setAttribute('role', 'status');
        rulerCounter.setAttribute('aria-live', 'polite');
        box.appendChild(rulerCounter);
      } else if (b.kind === 'cora') {
        seqCounter = htmlEl(doc, 'p', 'st-seq-counter', 'Tap any step to trace the pattern jump');
        seqCounter.setAttribute('data-st-seq-counter', '1');
        seqCounter.setAttribute('role', 'status');
        seqCounter.setAttribute('aria-live', 'polite');
        box.appendChild(seqCounter);
      }
      var status = htmlEl(doc,'output','st-board-status');
      function paint() {
        diagram.textContent = '';
        var diagOpts = b.kind === 'bram'
          ? { onClockTick: function (num, skipText) { if (clockCounter) clockCounter.textContent = skipText; announce(skipText); } }
          : (b.kind === 'tessa'
            ? { onRulerTick: function (unitVal, rulerNote) { if (rulerCounter) rulerCounter.textContent = rulerNote; announce(rulerNote); } }
            : (b.kind === 'cora'
              ? { onSeqNode: function (qIdx, seqDesc) { if (seqCounter) seqCounter.textContent = seqDesc; announce(seqDesc); } }
              : null));
        diagram.appendChild(villageDiagram(doc,t,value,answer,diagOpts));
        status.textContent = villageBoardText(t,value);
        if (answer) return;
        check.disabled = !value && b.kind !== 'bram';
        Array.prototype.forEach.call(controls.querySelectorAll('[data-st-build-step]'),function (button) {
          var step = +button.getAttribute('data-st-build-step');
          button.setAttribute('aria-disabled',String(step ? b.kind !== 'bram' &&
            (step < 0 ? !value : value === m.max) : value === m.initial));
        });
      }
      function change(step) {
        var next = !step ? m.initial : b.kind === 'bram' ? (value+step+24)%24 : Math.max(0,Math.min(value+step,m.max));
        if (value === next) return;
        value = next;
        if (!practiceAnswer) { boardValue = value; trialTilesUsed = true; savePause(); }
        check.textContent = m.check; appendBilingualAction(check, 'check'); check.removeAttribute('data-st-tried');
        paint();
      }
      if (!answer) {
        var controls = htmlEl(doc,'div','st-board-controls');
        controls.setAttribute('role','group'); controls.setAttribute('aria-label',m.instructions);
        m.controls.concat([['Reset',0]]).forEach(function (pair) {
          var button = htmlEl(doc,'button','st-btn',pair[0]);
          button.type = 'button'; button.setAttribute('data-st-build-step',String(pair[1]));
          button.addEventListener('click',function () { change(pair[1]); });
          controls.appendChild(button);
        });
        var submit = htmlEl(doc,'div','st-board-controls');
        var check = htmlEl(doc,'button','st-btn st-btn-primary',m.check);
        check.type = 'button'; check.setAttribute('data-st-action','check-board');
        appendBilingualAction(check, 'check');
        check.addEventListener('click',function () {
          var response = b.kind === 'bram' ? timeAt(value) : String(b.kind === 'cora' ? b.a + value : value);
          if (!practiceAnswer) trialTilesUsed = true;
          (practiceAnswer || handleAnswer)(response,check);
        });
        submit.appendChild(status); submit.appendChild(check);
        box.appendChild(htmlEl(doc,'p','st-fraction-caption',m.instructions));
        box.appendChild(controls); box.appendChild(submit);
        if (!practiceAnswer) box.appendChild(htmlEl(doc,'span','st-fraction-caption st-choice-alternative','Or choose an answer.'));
      }
      paint(); host.appendChild(box);
    }

    function fractionBoard(host, trial, answer, practiceAnswer) {
      var f = trial.fraction;
      var board = htmlEl(doc, 'div', 'st-fraction-board');
      board.setAttribute('data-st-fraction-board', answer ? 'solution' : 'build');
      var whistle = trial.signalTask === 'brass-whistle';
      var refLabel = f.slot === 0 ? 'Tide gauge' :
        (whistle ? 'Length of Mina’s note' : trial.signalTask === 'gold-pennant' ? 'Stripe on the original flag' : 'Reference strip');
      var fracCounter = htmlEl(doc, 'p', 'st-frac-counter', 'Tap strip parts to count');
      fracCounter.setAttribute('data-st-frac-counter', '1');
      fracCounter.setAttribute('role', 'status');
      fracCounter.setAttribute('aria-live', 'polite');
      board.appendChild(fractionStrip(doc, f.n, f.d, refLabel, {
        interactive: true,
        onCountChange: function (counted, total, msg) {
          fracCounter.textContent = msg;
          if (counted > 0) announce(msg);
        }
      }));
      board.appendChild(fracCounter);
      var fracToolSlot = htmlEl(doc, 'div', 'st-tool-hook-slot');
      fracToolSlot.setAttribute('data-st-tool-slot', 'fraction-strip');
      appendToolHearHook(fracToolSlot, 'tool:fraction_strip', 'Hear helper tip');
      board.appendChild(fracToolSlot);
      if (answer && f.slot) board.appendChild(fractionStrip(doc, f.count, f.parts, 'Equivalent strip'));
      if (!answer && f.slot) {
        var builder = htmlEl(doc, 'div', 'st-fraction-strip st-fraction-builder');
        builder.setAttribute('role', 'group'); builder.setAttribute('aria-label', 'Build the matching length');
        var selected = practiceAnswer ? [] : fractionTiles.slice();
        var labels = htmlEl(doc, 'div', 'st-fraction-controls');
        var count = htmlEl(doc, 'output', 'st-fraction-count');
        var build = htmlEl(doc, 'button', 'st-btn', 'Check my strip');
        build.type = 'button'; build.setAttribute('data-st-action', 'submit-fraction');
        appendBilingualAction(build, 'check');
        function paint() {
          var units = 0;
          Array.prototype.forEach.call(builder.children, function (btn, index) {
            var on = !!selected[index];
            btn.classList.toggle('st-striped', on); btn.setAttribute('aria-pressed', String(on));
            if (overview) overview.children[index].classList.toggle('st-striped', on);
            btn.setAttribute('aria-label', 'Part ' + (index + 1) + ' of ' + f.parts + (on ? ', striped' : ', blank'));
            if (on) units++;
          });
          count.textContent = units + '/' + f.parts + ' marked';
          build.disabled = !units;
          if (compare) compare.disabled = !units;
          if (adjust) {
            adjust.firstChild.setAttribute('aria-disabled', String(units === 0));
            adjust.lastChild.setAttribute('aria-disabled', String(units === f.parts));
          }
          return units;
        }
        function togglePart(position) {
          if (win.__stStopLengths) win.__stStopLengths();
          selected[position] = !selected[position];
          if (!practiceAnswer) { fractionTiles = selected.slice(); trialTilesUsed = true; savePause(); }
          paint();
        }
        // When a strip has as many as 16 parts the individual targets may be
        // narrow. Provide the same manipulation with two large controls.
        if (f.parts > 8) {
          var adjust = htmlEl(doc, 'div', 'st-fraction-adjust');
          builder.classList.add('st-many-parts');
          var overview = htmlEl(doc, 'div', 'st-fraction-strip st-fraction-overview');
          overview.setAttribute('aria-hidden', 'true');
          for (var part = 0; part < f.parts; part++) overview.appendChild(htmlEl(doc, 'span'));
          board.appendChild(overview);
          [-1, 1].forEach(function (step) {
            var button = htmlEl(doc, 'button', 'st-btn', step > 0 ? '+1 part' : '−1 part');
            button.type = 'button';
            button.setAttribute('data-st-adjust', String(step));
            button.setAttribute('aria-label', step > 0 ? 'Add one marked part' : 'Remove one marked part');
            button.addEventListener('click', function () {
              for (var j = step > 0 ? 0 : f.parts - 1; j >= 0 && j < f.parts; j += step) {
                if (!!selected[j] === (step < 0)) { togglePart(j); break; }
              }
            });
            adjust.appendChild(button);
          });
          labels.appendChild(adjust);
        }
        for (var i = 0; i < f.parts; i++) {
          var piece = htmlEl(doc, 'button', 'st-fraction-tile');
          piece.type = 'button'; piece.setAttribute('data-st-fraction-tile', String(i));
          piece.addEventListener('click', function () { togglePart(Number(this.getAttribute('data-st-fraction-tile'))); });
          builder.appendChild(piece);
        }
        wireRovingArrowKeys(builder, '.st-fraction-tile');
        build.addEventListener('click', function () { (practiceAnswer || handleAnswer)(paint() + '/' + f.parts, build); });
        if (whistle) {
          var compare = htmlEl(doc, 'button', 'st-audio-btn', 'Compare notes');
          compare.type = 'button'; compare.setAttribute('data-st-note-lengths', '1');
          compare.addEventListener('click', function () {
            var parts = paint();
            if (parts) compareWhistleLengths(compare, f.n / f.d, parts / f.parts, noteInfo);
          });
          labels.appendChild(compare);
        }
        labels.appendChild(count); labels.appendChild(build);
        board.appendChild(builder); board.appendChild(labels); paint();
        if (whistle) {
          var noteInfo = htmlEl(doc, 'p', 'st-fraction-caption', 'Mina’s note plays first, then yours. Do they last the same time?');
          noteInfo.setAttribute('role', 'status'); board.appendChild(noteInfo);
        }
        var instruction = adjust ? 'Use + and − to match the marked length.' : 'Tap pieces to build a strip.';
        if (!practiceAnswer) instruction += ' You can also choose a label below.';
        board.appendChild(htmlEl(doc, 'p', 'st-fraction-caption', instruction));
      }
      host.appendChild(board);
    }

    function renderTrail() {
      stopFlight();
      var scene = run.scenes[sceneIdx], trial = activeQueue[trialIdx]; if (!scene || !trial) { finishRun(); return; }
      var world = trailWorld(run.plan.world);
      if (!world && !inInterlude && chosenBranchId) {
        var picked = getChosenBranch(run,chosenBranchId);
        trial = activeQueue[trialIdx] = run.visitor.id === 'mina' ? signalTask(trial,picked) : villageTask(trial,run.plan,picked);
      }
      stage.textContent = '';
      savePause();
      if (solved) { renderSolved(scene, trial); return; }
      if (inInterlude) {
        var journey = world ? buildTrailMapRibbon(doc,run.route,sceneIdx,{world:run.plan.world}) :
          buildJourneyMap(doc, run, sceneIdx, cottage.companion);
        var caption = htmlEl(doc, 'div', 'st-quest-caption');
        var iEp = run.episodeInfo;
        caption.appendChild(htmlEl(doc, 'strong', 'st-title', iEp ? iEp.title : trailStory(run).title));
        if (!world && iEp && iEp.episode > 1) {
          var iEpPill = htmlEl(doc, 'span', 'st-episode-pill', 'Episode ' + iEp.episode);
          iEpPill.setAttribute('data-st-interlude-episode', String(iEp.episode));
          caption.appendChild(iEpPill);
        }
        if (sceneIdx > 0) {
          var clearedPill = htmlEl(doc, 'span', 'st-badge st-cleared-stop', 'Stop ' + sceneIdx + ' cleared');
          clearedPill.setAttribute('data-st-cleared-stop', String(sceneIdx));
          caption.appendChild(clearedPill);
        }
        caption.appendChild(htmlEl(doc, 'span', 'st-pill', 'Stop ' + (sceneIdx + 1) + ' of ' + run.route.length));
        stage.appendChild(caption);
        stage.appendChild(journey);
        if (!world) walkJourney(journey);
        var card = htmlEl(doc, 'div', 'st-interlude st-waypoint'); card.setAttribute('data-st-interlude', '1');
        var body = htmlEl(doc, 'div', 'st-speech');
        var stopTitle = htmlEl(doc, 'h2', 'st-title', world ? world.jobs[sceneIdx] : scene.title);
        var interCrest = buildStopLandmarkCrestSvg(doc, scene.id);
        if (interCrest) stopTitle.insertBefore(interCrest, stopTitle.firstChild);
        body.appendChild(stopTitle);
        if (run.visitor) {
          var ivRow = htmlEl(doc, 'div', 'st-visitor-row');
          if (!world) ivRow.appendChild(buildVisitorSvg(doc, run.visitor.id));
          var narration = htmlEl(doc, 'p', 'st-copy');
          narration.textContent = (iEp && iEp.note ? (iEp.note + ' ') : '') + trailTransition(run, sceneIdx);
          var chosen = getChosenBranch(run, chosenBranchId);
          var visit = villageChapter(run.plan);
          if (world) {
            narration.textContent = sceneIdx === 1 ? (run.plan.custom ? run.plan.setup : world.turn) :
              (chosen ? chosen.effect : world.carry);
          } else if (visit) {
            narration.textContent = sceneIdx === 1 ? visit.turn :
              (chosen ? chosen.effect : visit.carry);
          } else if (run.visitor.id === 'mina' || run.plan.custom) {
            narration.textContent = sceneIdx === 1 ? (run.plan.custom ? run.plan.setup :
              MINA_VOYAGES[run.plan.episode - 1].turn) :
              (chosen ? chosen.effect : 'The crew is ready.');
          }
          ivRow.appendChild(narration);
          body.appendChild(ivRow);
        } else {
          body.appendChild(htmlEl(doc, 'p', 'st-copy', scene.subtitle));
        }
        if (satchel.length) body.appendChild(htmlEl(doc, 'p', 'st-story-beat', stop3Copy(run).satchelHint));
        var isHarbor = !world && run.visitor.id === 'mina';
        function previewSignal(opt) {
          var signal = opt && !opt.custom ? opt : null;
          if (world) {
            var landscape = card.querySelector('.st-expedition');
            if (landscape) card.replaceChild(waypointPicture(signal && signal.id),landscape);
            return;
          }
          if (!isHarbor) {
            var picture = card.querySelector('.st-village-scene'), job = villageTask(trial,run.plan,signal);
            stopTitle.textContent = job.taskTitle || (run.plan.custom ? scene.title : run.plan.jobs[sceneIdx]);
            if (picture) {
              var after = villagePicture(run.plan,'choice',signal && signal.id,1 / 3);
              after.setAttribute('data-st-scene-bg',scene.id);
              card.replaceChild(after,picture);
            }
            return;
          }
          var task = signalTask(trial, signal);
          stopTitle.textContent = task.taskTitle || (trial.fraction ? 'Prepare the signal' : scene.title);
          var art = card.querySelector('.st-mina-harbor');
          if (art) card.replaceChild(harborPicture(signal ? 'signal' : 'fog', signal ? signal.id : '', run.plan.episode, 1 / 3), art);
        }
        if (sceneIdx === 1) previewSignal(chosen);
        if (sceneIdx === 2 && (visit || world) && chosen) {
          stopTitle.textContent = run.plan.jobs[2];
          checkVillageClue(body,world || visit,chosen);
        }
        if (sceneIdx === 2 && isHarbor && chosen && !chosen.custom) {
          responseQuestion(body, chosenBranchId, run.plan.episode, function (answer) {
            trailEvidenceChoice = answer; savePause();
          }, trailEvidenceChoice);
        }
        if (sceneIdx === 1 && run.visitor && STORY_BRANCH_CHOICES[run.visitor.id]) {
          var bSpec = run.plan;
          // A story choice is independent of the teacher's route controls.
          var tcPanel = htmlEl(doc, 'div', 'st-traveler-choice');
          tcPanel.setAttribute('data-st-traveler-choice', '1');
          tcPanel.appendChild(htmlEl(doc, 'p', 'st-traveler-prompt', bSpec.question));
          var tcOpts = htmlEl(doc, 'div', 'st-traveler-options');
          tcOpts.setAttribute('role', 'group'); tcOpts.setAttribute('aria-label', 'Story choice');
          bSpec.options.forEach(function (opt) {
            var oBtn = htmlEl(doc, 'button', 'st-traveler-opt');
            oBtn.type = 'button';
            oBtn.setAttribute('data-st-branch-opt', opt.id);
            oBtn.setAttribute('aria-pressed', chosenBranchId === opt.id ? 'true' : 'false');
            oBtn.appendChild(htmlEl(doc, 'strong', 'st-traveler-opt-label', opt.label));
            oBtn.appendChild(htmlEl(doc, 'span', 'st-traveler-opt-detail', opt.detail));
            if (world && !bSpec.custom) pathPicture(oBtn,run.plan.world,opt.id);
            oBtn.addEventListener('click', function () {
              if (chosenBranchId !== opt.id) prediction = '';
              chosenBranchId = opt.id;
              previewSignal(opt);
              signalPanel(decision);
              savePause();
              goStop.textContent = signalVerb(opt);
              Array.prototype.forEach.call(tcOpts.querySelectorAll('.st-traveler-opt'), function (b) {
                b.setAttribute('aria-pressed', b.getAttribute('data-st-branch-opt') === chosenBranchId ? 'true' : 'false');
              });
              maybeChime('step');
              announce('Chosen: ' + opt.label + '. ' + opt.detail);
            });
            tcOpts.appendChild(oBtn);
          });
          wireRovingArrowKeys(tcOpts, '.st-traveler-opt');
          tcPanel.appendChild(tcOpts);
          speakStoryButton(tcPanel, 'Hear choices', bSpec.question + ' ' + bSpec.options.map(function (o) { return o.label + '. ' + o.detail; }).join(' '));
          var decision = htmlEl(doc, 'div', 'st-signal-decision');
          decision.setAttribute('aria-live', 'polite');
          tcPanel.appendChild(decision); signalPanel(decision);
          body.appendChild(tcPanel);
        }
        if ((sceneIdx === 1 || sceneIdx === 2) && !isStopLocked(sceneIdx)) {
          var forkSlotNum = sceneIdx + 1;
          var forkOptions = sceneIdx === 1 ? STOP2_IDS : STOP3_IDS;
          var forkPanel = htmlEl(doc, 'div', 'st-fork-panel');
          forkPanel.setAttribute('data-st-fork', '1');
          forkPanel.setAttribute('data-st-fork-slot', String(forkSlotNum));
          forkPanel.setAttribute('data-st-fork-selected', scene.id);
          var forkTitle=world ? 'Choose practice for '+world.jobs[sceneIdx] : sceneIdx === 1 ? FORK_PROMPTS.slot2Title : FORK_PROMPTS.slot3Title;
          forkPanel.appendChild(htmlEl(doc, 'h3', 'st-fork-heading', forkTitle));
          forkPanel.appendChild(htmlEl(doc, 'p', 'st-fork-hint', world ? 'Keep this set or pick another. Your story choice stays the same.' :
            sceneIdx === 1 ? FORK_PROMPTS.slot2Hint : FORK_PROMPTS.slot3Hint));
          var forkGrid = htmlEl(doc, 'div', 'st-fork-grid');
          forkGrid.setAttribute('data-st-fork-count', String(forkOptions.length));
          forkGrid.setAttribute('role', 'group');
          forkGrid.setAttribute('aria-label', world ? forkTitle : sceneIdx === 1 ? 'Choose your second stop' : 'Choose your final destination');
          var previews=Object.create(null);
          forkOptions.forEach(function (optId, number) {
            var isSel = optId === scene.id;
            var optMeta = LANDMARK_LORE[optId] || { title: SCENE_SHORT_LABELS[optId] || optId };
            var optPrompt = (FORK_PROMPTS.choices && FORK_PROMPTS.choices[optId]) || { tagline: '' };
            var visitedCount = Number(cottage.visitedStops && cottage.visitedStops[optId]) || 0;
            var cardBtn = htmlEl(doc, 'button', 'st-fork-card');
            cardBtn.type = 'button';
            cardBtn.setAttribute('data-st-fork-choice', optId);
            cardBtn.setAttribute('aria-pressed', isSel ? 'true' : 'false');
            var cardHead = htmlEl(doc, 'span', 'st-fork-card-head');
            if (!world) cardHead.appendChild(buildForkMedallionSvg(doc, optId, visitedCount > 0));
            cardHead.appendChild(htmlEl(doc, 'span', 'st-fork-card-title', world ? 'Set '+(number+1) : optMeta.title));
            cardBtn.appendChild(cardHead);
            if (world) cardBtn.appendChild(htmlEl(doc,'span','st-fork-card-desc',isSel?practiceSetName(scene):''));
            else if (optPrompt.tagline) cardBtn.appendChild(htmlEl(doc, 'span', 'st-fork-card-desc', optPrompt.tagline));
            cardBtn.appendChild(htmlEl(doc, 'span', 'st-fork-badge', isSel ? 'Selected' : (world ? 'Choose' : visitedCount > 0 ? ('Visited ' + visitedCount + '\u00d7') : 'New stop')));
            cardBtn.addEventListener('click', function () {
              if (optId === run.route[sceneIdx]) return;
              if (!forkSceneCache[sceneIdx]) {
                forkSceneCache[sceneIdx] = Object.create(null);
                forkSceneCache[sceneIdx][run.route[sceneIdx]] = run.scenes[sceneIdx];
              }
              var rebuilt = forkSceneCache[sceneIdx][optId] || previews[optId] || rebuildTrailStopScene(run, sceneIdx, optId, currentConfig);
              if (!rebuilt) return;
              connectScene(rebuilt, run.visitor, sceneIdx);
              forkSceneCache[sceneIdx][optId] = rebuilt;
              run.route[sceneIdx] = optId;
              run.scenes[sceneIdx] = rebuilt;
              activeQueue = rebuilt.trials.slice();
              if (sceneIdx === 2 && satchel.length) satchel.forEach(queueCampfireReview);
              maybeChime('step');
              announce(world ? 'Practice changed. '+practiceSetName(rebuilt) : 'Pathway updated: ' + rebuilt.title);
              render();
              var refBtn = stage.querySelector('[data-st-fork-choice="' + optId + '"]');
              if (refBtn && refBtn.closest('details')) refBtn.closest('details').open = true;
              if (refBtn && typeof refBtn.focus === 'function') refBtn.focus();
            });
            forkGrid.appendChild(cardBtn);
          });
          wireRovingArrowKeys(forkGrid, '.st-fork-card');
          forkPanel.appendChild(forkGrid);
          var routes = htmlEl(doc, 'details', 'st-switch-route');
          routes.appendChild(htmlEl(doc, 'summary', '', world ? 'Change practice · '+practiceSetName(scene) :
            'Route · '+(SCENE_SHORT_LABELS[scene.id] || scene.id)+' · Change stop'));
          // Only prepare optional choices when the picker opens. Its own
          // seeded trials are reused on selection and never advance the run.
          if (world) routes.addEventListener('toggle',function () {
            if (!routes.open || !routes.isConnected || scene!==run.scenes[sceneIdx]) return;
            forkOptions.forEach(function (id,i) {
              if (id===scene.id || previews[id]) return;
              var set=previews[id]=forkSceneCache[sceneIdx] && forkSceneCache[sceneIdx][id] ||
                rebuildTrailStopScene(run,sceneIdx,id,currentConfig);
              var btn=forkGrid.children[i];
              if (!set || !set.trials.length) { btn.disabled=true; return; }
              btn.querySelector('.st-fork-card-desc').textContent=practiceSetName(set);
            });
          });
          routes.appendChild(forkPanel);
          body.appendChild(routes);
        }
        var goStopLabel = scene.id === 'garden' ? 'Pick the apples' : (scene.id === 'crates' ? 'Head to the dock' : (scene.id === 'meadow' ? NEW_STOP_META.meadow.ctaLabel : (scene.id === 'lighthouse' ? NEW_STOP_META.lighthouse.ctaLabel : (scene.id === 'bridge' ? NEW_STOP_META.bridge.ctaLabel : 'Light the path'))));
        if (bSpec) goStopLabel = signalVerb(getChosenBranch(run, chosenBranchId));
        else if (world) goStopLabel = 'Go to ' + world.jobs[2];
        else if (chosen && chosen.custom) goStopLabel = 'Finish the adventure';
        else if (isHarbor) goStopLabel = ['Light the berth', 'Mark the channel', 'Light the parade'][run.plan.episode - 1];
        else if (!run.plan.custom) goStopLabel = run.plan.jobs[2];
        var goStop = htmlEl(doc, 'button', 'st-btn st-btn-primary', bSpec && !chosenBranchId ? 'Choose for me and continue' : goStopLabel);
        goStop.type = 'button'; goStop.title = 'Shortcut: N'; goStop.setAttribute('aria-keyshortcuts', 'n'); goStop.setAttribute('data-st-action', 'enter-stop');
        appendBilingualAction(goStop, 'next');
        goStop.addEventListener('click', function () {
          stopCalmBreath();
          if (bSpec && !chosenBranchId) chosenBranchId = bSpec.options[run.seed % bSpec.options.length].id;
          if (bSpec && isHarbor && chosenBranchId === 'brass-whistle' && !getChosenBranch(run, chosenBranchId).custom) maybeChime('signal');
          stopKokoroVoice(win); inInterlude = false; pipPose = 'curious'; trialStartMs = Date.now(); announce('Arrived at ' + (world ? world.jobs[sceneIdx] : scene.title)); render();
          focusActiveStop();
        });
        var breathBox = htmlEl(doc, 'div', 'st-calm-breath');
        breathBox.setAttribute('data-st-calm-breath-box', '1');
        var breathBtn = htmlEl(doc, 'button', 'st-btn', 'Take a calm breath');
        breathBtn.type = 'button';
        breathBtn.setAttribute('data-st-calm-breath', '1');
        breathBtn.setAttribute('aria-expanded', 'false');
        var breathSteps = htmlEl(doc, 'div', 'st-breath-steps');
        breathSteps.setAttribute('data-st-breath-steps', '1');
        breathSteps.hidden = true;
        var breathStatus = htmlEl(doc, 'p', 'st-copy', '');
        breathStatus.setAttribute('data-st-breath-status', '1');
        breathStatus.setAttribute('role', 'status');
        breathStatus.setAttribute('aria-live', 'polite');
        breathStatus.hidden = true;
        var breathPhaseIdx = -1;
        var breathStepBtns = [];
        function isBreathStatic() {
          return !!(udl.calm || udl.reducedMotion || (motionQuery && motionQuery.matches));
        }
        function activateBreathPhase(idx) {
          stopCalmBreath();
          breathPhaseIdx = idx;
          var ph = CALM_BREATH_PHASES[idx];
          if (!ph) return;
          breathStepBtns.forEach(function (sb, si) {
            var on = si === idx;
            sb.setAttribute('data-st-breath-active', on ? '1' : '0');
            if (on) sb.setAttribute('aria-current', 'step');
            else sb.removeAttribute('aria-current');
          });
          breathStatus.hidden = false;
          breathStatus.textContent = ph.text;
          announce(ph.text);
          if (udl.sound) playCompanionClip('breath:' + ph.id, ph.text, breathBtn, true);
          if (isBreathStatic()) {
            breathBtn.textContent = idx < CALM_BREATH_PHASES.length - 1 ? 'Next breath step' : 'Take a calm breath again';
          } else if (idx < CALM_BREATH_PHASES.length - 1) {
            breathBtn.textContent = 'Next breath step';
            var schedBreath = (win && typeof win.setTimeout === 'function') ? function (fn, ms) { return win.setTimeout(fn, ms); } : setTimeout;
            breathTimer = schedBreath(function () {
              breathTimer = null;
              activateBreathPhase(idx + 1);
            }, 2600);
          } else {
            breathBtn.textContent = 'Take a calm breath again';
          }
        }
        CALM_BREATH_PHASES.forEach(function (ph, idx) {
          var sb = htmlEl(doc, 'button', 'st-breath-step', ph.label);
          sb.type = 'button';
          sb.setAttribute('data-st-breath-phase', ph.id);
          sb.setAttribute('data-st-breath-active', '0');
          sb.addEventListener('click', function () {
            breathSteps.hidden = false;
            breathBtn.setAttribute('aria-expanded', 'true');
            activateBreathPhase(idx);
          });
          breathStepBtns.push(sb);
          breathSteps.appendChild(sb);
        });
        breathBtn.addEventListener('click', function () {
          if (breathSteps.hidden) {
            breathSteps.hidden = false;
            breathBtn.setAttribute('aria-expanded', 'true');
            activateBreathPhase(0);
          } else if (breathPhaseIdx < CALM_BREATH_PHASES.length - 1) {
            activateBreathPhase(breathPhaseIdx + 1);
          } else {
            activateBreathPhase(0);
          }
        });
        breathBox.appendChild(breathBtn);
        breathBox.appendChild(breathSteps);
        breathBox.appendChild(breathStatus);
        body.appendChild(breathBox);
        body.appendChild(goStop); pauseButton(body); card.appendChild(body);
        card.classList.add('st-harbor-waypoint');
        var cue = chosen && !chosen.custom ? chosenBranchId : '';
        function waypointPicture(id) {
          var phase = sceneIdx === 1 ? 'choice' : 'reply';
          var art = world ? buildWorldScene(doc,run.plan.world,phase,id,sceneIdx / 3) :
            isHarbor ? harborPicture(sceneIdx === 1 ? (id ? 'signal' : 'fog') : 'answer',id,run.plan.episode,sceneIdx / 3) :
              villagePicture(run.plan,phase,id,sceneIdx / 3);
          art.setAttribute('data-st-scene-bg',scene.id);
          return art;
        }
        card.insertBefore(waypointPicture(cue),body);
        if (!world) journey.classList.add('st-route-compact');
        stage.appendChild(card);
        var question = stage.querySelector('.st-traveler-prompt') || stage.querySelector('.st-switch-route summary') || goStop;
        if (question !== goStop && question.tagName !== 'BUTTON') question.tabIndex = -1;
        question.focus({ preventScroll: true });
        if (question.scrollIntoView) question.scrollIntoView({ block: 'center', behavior: 'instant' });
        syncSwitchScan();
        return;
      }
      stage.appendChild(buildTrailMapRibbon(doc, run.route, sceneIdx, { world:run.plan.world, recap:focusTrail, onOpenWorldMap:openTrailMap }));
      showStop(scene, false);
      var dialog = htmlEl(doc, 'div', 'st-dialog');
      var pipHost = htmlEl(doc, 'div', 'st-pip-host'); pipHost.appendChild(buildCompanionSvg(doc, cottage.companion, pipPose)); dialog.appendChild(pipHost);
      var bubble = htmlEl(doc, 'div', 'st-speech');
      var biomeNoteMap = COMPANION_BIOME_NOTES[cottage.companion] || COMPANION_BIOME_NOTES.pip;
      var isPlankBuild = trial.activity === 'plank_build' || trial.activity === 'vocab_build';
      if (isPlankBuild) dialog.classList.add('st-plank-dialog');
      if (!world && trialIdx === 0 && run.visitor.id !== 'mina' && !run.villageStudy && biomeNoteMap && biomeNoteMap[scene.id]) {
        var bCompId = COMPANION_QUIPS[cottage.companion] ? cottage.companion : 'pip';
        var bCompName = (COMPANION_BY_ID[cottage.companion] || COMPANIONS[0]).name.split(' ')[0];
        var bNoteText = isPlankBuild ? 'Pick a plank to add it. Pick it on the bridge to undo.' : biomeNoteMap[scene.id];
        var bNote = htmlEl(doc, 'p', 'st-companion-biome-note', bCompName + ': \u201c' + bNoteText + '\u201d ');
        bNote.setAttribute('data-st-companion-biome-note', scene.id);
        var bHearBtn = htmlEl(doc, 'button', 'st-audio-btn st-biome-note-btn', 'Hear note');
        bHearBtn.type = 'button';
        bHearBtn.setAttribute('data-st-hear-biome-note', scene.id);
        bHearBtn.setAttribute('aria-label', 'Hear ' + bCompName + '\u2019s trail note');
        bHearBtn.addEventListener('click', function () {
          if (bHearBtn.classList.contains('st-audio-playing')) { stopKokoroVoice(win); return; }
          playCompanionClip('biome:' + bCompId + ':' + scene.id, bNoteText, bHearBtn, true);
        });
        // The recorded scenery note does not describe the plank directions.
        if (!isPlankBuild) bNote.appendChild(bHearBtn);
        bubble.appendChild(bNote);
      }
      if (trialIdx === 0) {
        var trailValleyHit = lookupLivingValleyContinuity(cottage, run.visitor && run.visitor.id, scene.id);
        if (trailValleyHit) {
          var trailEchoRow = htmlEl(doc, 'div', 'st-valley-echo-row');
          var trailEchoEl = htmlEl(doc, 'p', 'st-valley-echo', trailValleyHit.text);
          trailEchoEl.setAttribute('data-st-valley-echo', '1');
          trailEchoRow.appendChild(trailEchoEl);
          var trailEchoBtn = htmlEl(doc, 'button', 'st-audio-btn st-valley-echo-btn', 'Hear echo');
          trailEchoBtn.type = 'button';
          trailEchoBtn.setAttribute('data-st-hear-valley-echo', trailValleyHit.key);
          trailEchoBtn.setAttribute('aria-label', 'Hear valley note');
          trailEchoBtn.addEventListener('click', function () {
            if (trailEchoBtn.classList.contains('st-audio-playing')) { stopKokoroVoice(win); return; }
            playCompanionClip('valley:' + trailValleyHit.key, trailValleyHit.text, trailEchoBtn, true);
          });
          trailEchoRow.appendChild(trailEchoBtn);
          bubble.appendChild(trailEchoRow);
        }
      }
      if (trial.villageTask) bubble.setAttribute('data-st-village-task',trial.villageTask);
      if (trial.signalTask) bubble.setAttribute('data-st-signal-task', trial.signalTask);
      var effScene = trial.mechanic || trial.origScene || scene.id;
      var effBins = (Array.isArray(trial.bins) && trial.bins.length) ? trial.bins : scene.bins;
      var trainBoxRef = null;
      var meaningClue = run.subject === 'vocab' && effScene === 'train' && trial.standardMeaning && vocabularyReading(trial.word);
      if (meaningClue) appendReadBack(bubble, trial, true, meaningClue.meaning, 'Meaning');
      else if (trial.meaningPair) appendReadBack(bubble, trial, true);
      else if (run.subject === 'phonics' && effScene === 'train' && /^[a-z'-]+$/i.test(String(trial.word))) {
        trainBoxRef = buildSoundBoxesEl(doc, trial.word, 'train', -1, playPhonemeTile, playPhonemeWave, function (btn) {
          playGardenAudioClip('garden:blend_rail', GARDEN_AUDIO_LINES['garden:blend_rail'], btn);
        });
        bubble.appendChild(trainBoxRef);
      } else if (trial.activity === 'orthography') bubble.appendChild(htmlEl(doc, 'div', 'st-crate-card', trial.baseVerb + ' + ' + trial.suffix));
      else if (trial.activity === 'pattern_match' || trial.activity === 'math_family') {
        var mAnchor = htmlEl(doc, 'div', 'st-meadow-anchor', trial.activity === 'pattern_match' ? (trial.anchorWord + '  \u2194  ?') : (trial.hiveEquation || trial.masked));
        mAnchor.setAttribute('data-st-meadow-anchor', '1');
        bubble.appendChild(mAnchor);
      } else if (trial.activity === 'math_missing' || trial.activity === 'vocab_apply') {
        var bCard = htmlEl(doc, 'div', 'st-beacon-card', trial.activity === 'math_missing' ? trial.masked : trial.word);
        bCard.setAttribute('data-st-beacon-card', '1');
        bubble.appendChild(bCard);
      } else if (trial.masked) bubble.appendChild(htmlEl(doc, 'div', 'st-masked-word', trial.masked));
      else if (trial.signalTask && trial.harborLabel && trial.activity === 'sound_sort') {
        var signalWord = htmlEl(doc, 'div', 'st-signal-word', trial.word);
        bubble.appendChild(signalWord);
      } else if (!trial.fraction && (effScene === 'crates' || trial.listenMatch)) bubble.appendChild(htmlEl(doc, 'div', 'st-crate-card', trial.word));
      var promptText = htmlEl(doc, 'p', 'st-prompt st-focus-line');
      if (udl.cpaFade && run.subject === 'math') {
        var cpaSpec = sceneIdx === 0
          ? { stage: 'concrete', label: 'Step 1 \u00b7 Visual model' }
          : (sceneIdx === 1
            ? { stage: 'pictorial', label: 'Step 2 \u00b7 Strategy clue' }
            : { stage: 'abstract', label: 'Step 3 \u00b7 Mental check' });
        var cpaBadge = htmlEl(doc, 'span', 'st-cpa-badge', cpaSpec.label);
        cpaBadge.setAttribute('data-st-cpa-stage', cpaSpec.stage);
        bubble.appendChild(cpaBadge);
      }
      var adaptPlan = sceneIdx >= 1 ? computeAdaptiveScaffoldPlan(records) : { mode: 'balanced', autoShowVisual: false, autoShowClues: false, offerStretch: false, message: '' };
      if (adaptPlan.mode === 'supportive') {
        var adaptBanner = htmlEl(doc, 'p', 'st-adaptive-banner', adaptPlan.message);
        adaptBanner.setAttribute('data-st-adaptive-mode', 'supportive');
        adaptBanner.setAttribute('role', 'status');
        bubble.appendChild(adaptBanner);
      }
      var displayPrompt = trailPrompt(trial, run.adventure.world);
      if (run.subject === 'math') promptText.textContent = displayPrompt;
      else renderTintedText(doc, promptText, displayPrompt, !!udl.vowelTint);
      bubble.appendChild(promptText);
      var autoShowCpa = (udl.cpaFade && sceneIdx === 0) || (adaptPlan.mode === 'supportive' && adaptPlan.autoShowVisual);
      if (autoShowCpa && run.subject === 'math' && !trial.board && !trial.fraction && effScene !== 'train' && trial.activity !== 'math_missing') {
        var cpaVisWrap = htmlEl(doc, 'div', 'st-cpa-visual');
        cpaVisWrap.setAttribute('data-st-cpa-visual', '1');
        appendMathVisualWithHook(cpaVisWrap, trial.word, trial.activity === 'math_bridge' ? 'bridge' : 'retry', null, trial.missingSlot, { bridgeInfo: trial.bridgeInfo, onHopAnnounce: announce });
        if (cpaVisWrap.firstChild) bubble.appendChild(cpaVisWrap);
      } else if (adaptPlan.mode === 'supportive' && adaptPlan.autoShowClues && run.subject === 'phonics' && trial.clueWord && String(trial.clueWord).toLowerCase() !== String(trial.word || '').toLowerCase()) {
        var clueStr = cleanStr(trial.clueWord, 32);
        var adaptClueWrap = htmlEl(doc, 'div', 'st-adaptive-clue');
        adaptClueWrap.setAttribute('data-st-adaptive-clue', '1');
        adaptClueWrap.appendChild(htmlEl(doc, 'p', 'st-copy', 'Sound helper: Tap the sounds in \u201c' + clueStr + '\u201d to listen closely.'));
        if (/^[a-z'-]+$/i.test(clueStr) && soundTiles(clueStr).length > 0) {
          adaptClueWrap.appendChild(buildSoundBoxesEl(doc, clueStr, 'solved', -1, playPhonemeTile, playPhonemeWave));
        }
        bubble.appendChild(adaptClueWrap);
      }
      appendBilingual(bubble, taskSlotForTrial(trial, run.subject, effScene));
      var hiddenWord = run.subject === 'vocab' && (effScene === 'train' || isStop3(effScene) || trial.activity === 'vocab_build' || trial.activity === 'vocab_context') && trial.activity !== 'vocab_apply';
      if (run.subject === 'vocab' && !hiddenWord && currentConfig.homeLang) {
        var preCog = lookupVocabCognate(trial.word, currentConfig.homeLang);
        if (preCog) {
          var preCogEl = htmlEl(doc, 'p', 'st-bilingual-line st-vocab-cognate', 'Cognate (' + preCog.label + '): ' + preCog.cognate);
          preCogEl.setAttribute('lang', preCog.lang);
          preCogEl.setAttribute('data-st-vocab-cognate', '1');
          preCogEl.setAttribute('data-st-cognate-word', String(trial && trial.word || '').trim().toLowerCase());
          var preCogBtn = buildCognateHearBtn(doc, trial && trial.word, playCognateClip);
          if (preCogBtn) { preCogEl.appendChild(doc.createTextNode(' ')); preCogEl.appendChild(preCogBtn); }
          bubble.appendChild(preCogEl);
        }
      }
      if (trial.village) speakStoryButton(bubble,trial.strand === 'vocab' ? 'Hear question and choices' : 'Hear question',villageQuestion(trial),function () {
        return [promptText,bubble.querySelector('.st-masked-word')].concat(trial.strand === 'vocab' ?
          Array.prototype.slice.call(stage.querySelectorAll('.st-choice-label')) : []);
      });
      if (trial.harborLabel || trial.harborMeaning || (trial.fraction && run.visitor.id === 'mina')) {
        speakStoryButton(bubble, trial.harborMeaning ? 'Hear question and choices' : 'Hear question', harborTask(trial));
      }
      if (trial.board) villageBoard(bubble,trial,false);
      else if (trial.fraction) fractionBoard(bubble, trial, false);
      else if (run.subject === 'math') {
        appendFactAudio(bubble, trial.word, effScene === 'train' ? 'engine' : (trial.activity === 'math_missing' ? 'missing' : 'prompt'), trial.missingSlot);
      }
      if (trial.baseVerb) {
        var pairBtn = htmlEl(doc, 'button', 'st-audio-btn', 'Hear both words');
        pairBtn.type = 'button';
        pairBtn.setAttribute('data-st-audio','1');
        pairBtn.setAttribute('data-st-hear-change',trial.baseVerb);
        appendBilingualAction(pairBtn, 'listen');
        pairBtn.addEventListener('click',function () { playCollection([trial.baseVerb,trial.word],pairBtn); });
        bubble.appendChild(pairBtn);
      } else if (trial.meaningPair) {
        // The sentence control above already reads the word in context.
      } else if (trial.activity === 'plank_build') {
        bubble.classList.add('st-plank-cue');
        var pbAudBtn = plankListen(bubble, trial);
      } else if (trial.activity === 'pattern_match' && trial.anchorWord) {
        var pmAudBtn = htmlEl(doc, 'button', 'st-audio-btn', 'Hear anchor word'); pmAudBtn.type = 'button'; pmAudBtn.title = 'Shortcut: H'; pmAudBtn.setAttribute('aria-keyshortcuts', 'h'); pmAudBtn.setAttribute('data-st-read-clue', '1');
        appendBilingualAction(pmAudBtn, 'listen');
        pmAudBtn.addEventListener('click', function () { playWordAudio(trial.anchorWord, '', pmAudBtn); });
        bubble.appendChild(pmAudBtn);
      } else if (trial.audioUri && safeAudioUri(trial.audioUri) && !hiddenWord && !(run.subject === 'math' && effScene === 'train')) {
        var audBtn = htmlEl(doc, 'button', 'st-audio-btn', 'Hear word'); audBtn.type = 'button'; audBtn.title = 'Shortcut: H'; audBtn.setAttribute('data-st-audio', '1');
        appendBilingualAction(audBtn, 'listen');
        audBtn.addEventListener('click', function () { playWordAudio(trial.word, trial.audioUri, audBtn); });
        bubble.appendChild(audBtn);
      } else if (!soundTiles(trial.word).length && run.subject === 'phonics' && effScene !== 'train') {
        var spellingBtn = htmlEl(doc, 'button', 'st-audio-btn', 'Hear letter names');
        spellingBtn.type = 'button';
        spellingBtn.title = 'Shortcut: H';
        spellingBtn.setAttribute('aria-keyshortcuts', 'h');
        spellingBtn.setAttribute('data-st-read-clue', '1');
        appendBilingualAction(spellingBtn, 'listen');
        spellingBtn.addEventListener('click', function () { playPhonemeSeq(trial.word, spellingBtn); });
        bubble.appendChild(spellingBtn);
      } else if (run.subject === 'phonics' && isDecodeStop(effScene) && trial.clueWord) {
        var listenFirst = !!(!quietAudio() && udl.sound && !(options.offlineStudent && !getVoiceBank(win)));
        var isSwap = !!(trial.swapFrom && trial.swapTo);
        var silentEAction = !isSwap ? (trial.clueWord + 'e' === trial.word ? 'add' : (trial.word + 'e' === trial.clueWord ? 'remove' : '')) : '';
        var swapWhich = '';
        if (isSwap) {
          var baseParts = splitWordGraphemes(trial.clueWord);
          if (baseParts.indexOf(trial.swapFrom) !== baseParts.lastIndexOf(trial.swapFrom)) {
            swapWhich = trial.swapIdx === 0 ? 'the first ' : 'the last ';
          }
        }
        var swapStepBtns = [];
        if (listenFirst) {
          promptText.hidden = true;
          promptText.setAttribute('data-st-hidden-prompt', '1');
          var listenCopy = isSwap
            ? ('Listen to the word. Change ' + (swapWhich ? swapWhich + 'sound.' : 'one sound.'))
            : (silentEAction === 'add'
              ? 'Listen to the word. Add a silent e.'
              : (silentEAction === 'remove'
                ? 'Listen to the word. Take off the silent e.'
                : 'Listen to the word.'));
          var listenPrompt = htmlEl(doc, 'p', 'st-copy st-listen-first-note', listenCopy);
          listenPrompt.setAttribute('data-st-listen-first', '1');
          bubble.insertBefore(listenPrompt, promptText);
          if (isSwap) {
            var stepRow = htmlEl(doc, 'div', 'st-sound-boxes');
            stepRow.setAttribute('data-st-swap-clue-steps', '1');
            stepRow.setAttribute('role', 'group');
            stepRow.setAttribute('aria-label', 'Sound change clue parts');
            var makeStepBtn = function (stepKey, label, onPlay) {
              var sb = htmlEl(doc, 'button', 'st-sound-tile', label);
              sb.type = 'button';
              sb.setAttribute('data-st-swap-clue-step', stepKey);
              sb.addEventListener('click', function () { onPlay(sb); });
              swapStepBtns.push(sb);
              return sb;
            };
            stepRow.appendChild(makeStepBtn('start', 'Word', function (sb) {
              playWordAudio(trial.clueWord, '', sb);
            }));
            stepRow.appendChild(htmlEl(doc, 'span', 'st-map-sep', '\u2192'));
            stepRow.appendChild(makeStepBtn('from', swapWhich ? (swapWhich === 'the first ' ? 'First sound' : 'Last sound') : 'Old sound', function (sb) {
              playPhonemeTile(trial.swapFrom, sb, trial.clueWord, trial.swapIdx >= 0 ? trial.swapIdx : undefined);
            }));
            stepRow.appendChild(htmlEl(doc, 'span', 'st-map-sep', '\u2192'));
            stepRow.appendChild(makeStepBtn('to', 'New sound', function (sb) {
              playPhonemeTile(trial.swapTo, sb, trial.word, trial.swapIdx >= 0 ? trial.swapIdx : undefined);
            }));
            bubble.insertBefore(stepRow, promptText);
          }
        }
        var clearSwapStepHighlights = function () {
          swapStepBtns.forEach(function (sb) {
            if (sb && sb.classList) sb.classList.remove('st-audio-playing');
          });
        };
        var highlightSwapStep = function (idx) {
          clearSwapStepHighlights();
          if (idx >= 0 && swapStepBtns[idx] && swapStepBtns[idx].classList) {
            swapStepBtns[idx].classList.add('st-audio-playing');
          }
        };
        var hasSpokenBridge = function () {
          return !!(win && (
            (win._kokoroFastTTS && typeof win._kokoroFastTTS.speak === 'function') ||
            typeof options.speakFallback === 'function' ||
            typeof win.__stSpeakFallback === 'function'
          ));
        };
        var playSwapClue = function () {
          if (isSwap) {
            var doneBtn = markPlaying(clueBtn);
            var seq = win ? win.__stVoiceSeq : 0;
            var finished = false;
            var swapTimer = null;
            var clearSwapTimer = (win && typeof win.clearTimeout === 'function') ? function (t) { win.clearTimeout(t); } : clearTimeout;
            var finishAll = function () {
              if (finished) return;
              finished = true;
              if (swapTimer !== null) { clearSwapTimer(swapTimer); swapTimer = null; }
              popEndSequence(win, finishAll);
              if (win && win.__stEndSequence === finishAll) win.__stEndSequence = null;
              clearSwapStepHighlights();
              doneBtn();
            };
            pushEndSequence(win, finishAll);
            withVoiceBank(function (bank) {
              if (finished || (win && win.__stVoiceSeq !== seq)) { finishAll(); return; }
              var baseUri = lookupKokoroWord(win, trial.clueWord);
              var fromClips = resolvePhonemeClips(bank, trial.swapFrom, trial.clueWord, trial.swapIdx >= 0 ? trial.swapIdx : undefined);
              var toClips = resolvePhonemeClips(bank, trial.swapTo, trial.word, trial.swapIdx >= 0 ? trial.swapIdx : undefined);
              if (!baseUri && !fromClips.length && !toClips.length) {
                finishAll();
                if (hasSpokenBridge()) speakPromptOrFeedback(trial.prompt, clueBtn);
                else playWordAudio(trial.clueWord, '', clueBtn);
                return;
              }
              var sched = (win && typeof win.setTimeout === 'function') ? function (fn, ms) { return win.setTimeout(fn, ms); } : setTimeout;
              var useBridge = hasSpokenBridge();
              var changeCueKey = swapWhich === 'the first ' ? 'st_bridge_change_first'
                : (swapWhich === 'the last ' ? 'st_bridge_change_last' : 'st_bridge_change');
              var steps = [];
              if (baseUri) {
                steps.push({ stepIdx: 0, bridgeCueKey: 'st_bridge_listen', bridge: 'Listen to the word', uris: [baseUri] });
              } else if (useBridge) {
                steps.push({ stepIdx: 0, bridgeCueKey: '', bridge: 'Listen to the word ' + trial.clueWord + '.', uris: [] });
              }
              if (fromClips.length && toClips.length) {
                steps.push({ stepIdx: 1, bridgeCueKey: changeCueKey, bridge: 'Change ' + swapWhich, uris: fromClips });
                steps.push({ stepIdx: 2, bridgeCueKey: 'st_bridge_to', bridge: 'to', uris: toClips });
              }
              var pos = 0;
              var runStep = function () {
                swapTimer = null;
                if (finished || (win && win.__stVoiceSeq !== seq) || pos >= steps.length) { finishAll(); return; }
                var cur = steps[pos++];
                highlightSwapStep(cur.stepIdx);
                var afterClips = function () {
                  if (finished || (win && win.__stVoiceSeq !== seq)) { finishAll(); return; }
                  if (pos >= steps.length) { finishAll(); return; }
                  swapTimer = sched(runStep, 220);
                };
                var clipsStarted = false;
                var playClips = function () {
                  if (clipsStarted) return;
                  clipsStarted = true;
                  if (finished || (win && win.__stVoiceSeq !== seq)) { finishAll(); return; }
                  if (!cur.uris.length) { afterClips(); return; }
                  if (cur.uris.length === 1) {
                    var ok = playRecordedAudioUri(win, cur.uris[0], null, { keepSeq: true, rate: resolveAudioRate(udl), onEnded: afterClips, onError: afterClips });
                    if (!ok) afterClips();
                  } else {
                    playKokoroSequence(win, cur.uris, 80, afterClips, null, afterClips, null, resolveAudioRate(udl), true);
                  }
                };
                var bridgeUri = cur.bridgeCueKey ? lookupKokoroCue(win, cur.bridgeCueKey) : '';
                if (bridgeUri) {
                  var bOk = playRecordedAudioUri(win, bridgeUri, null, { keepSeq: true, rate: resolveAudioRate(udl), onEnded: playClips, onError: playClips });
                  if (!bOk) playClips();
                } else if (useBridge && cur.bridge) {
                  speakWithHeartFast(cur.bridge.trim(), playClips, playClips, null, true);
                } else {
                  playClips();
                }
              };
              runStep();
            }, [trial.clueWord]);
          } else if (silentEAction) {
            var doneSe = markPlaying(clueBtn);
            var seqSe = win ? win.__stVoiceSeq : 0;
            var finishSeDone = false;
            var finishSe = function () {
              if (finishSeDone) return;
              finishSeDone = true;
              popEndSequence(win, finishSe);
              doneSe();
            };
            pushEndSequence(win, finishSe);
            withVoiceBank(function () {
              if (finishSeDone || (win && win.__stVoiceSeq !== seqSe)) { finishSe(); return; }
              var baseUriSe = lookupKokoroWord(win, trial.clueWord);
              var actionLine = silentEAction === 'add' ? 'Add a silent e.' : 'Take off the silent e.';
              var listenUriSe = lookupKokoroCue(win, 'st_bridge_listen');
              var actionUriSe = lookupKokoroCue(win, silentEAction === 'add' ? 'st_bridge_add_silent_e' : 'st_bridge_remove_silent_e');
              if (baseUriSe && listenUriSe && actionUriSe) {
                playKokoroSequence(win, [listenUriSe, baseUriSe, actionUriSe], 160, finishSe, null, finishSe, null, resolveAudioRate(udl), true);
                return;
              }
              if (!hasSpokenBridge()) {
                if (baseUriSe) {
                  var okOnly = playRecordedAudioUri(win, baseUriSe, finishSe, { keepSeq: true, rate: resolveAudioRate(udl), onError: finishSe });
                  if (!okOnly) finishSe();
                } else {
                  finishSe();
                }
                return;
              }
              if (!baseUriSe) {
                speakWithHeartFast('Listen to the word ' + trial.clueWord + '. ' + actionLine, finishSe, finishSe, null, true);
                return;
              }
              var tailStarted = false;
              var playTail = function () {
                if (tailStarted) return;
                tailStarted = true;
                if (finishSeDone || (win && win.__stVoiceSeq !== seqSe)) { finishSe(); return; }
                speakWithHeartFast(actionLine, finishSe, finishSe, null, true);
              };
              var baseStarted = false;
              var playBase = function (withTail) {
                if (baseStarted) return;
                baseStarted = true;
                if (finishSeDone || (win && win.__stVoiceSeq !== seqSe)) { finishSe(); return; }
                var next = withTail ? playTail : finishSe;
                var ok = playRecordedAudioUri(win, baseUriSe, null, { keepSeq: true, rate: resolveAudioRate(udl), onEnded: next, onError: next });
                if (!ok) next();
              };
              speakWithHeartFast('Listen to the word', function () { playBase(true); }, function () { playBase(false); }, null, true);
            }, [trial.clueWord]);
          } else {
            playWordAudio(trial.clueWord, '', clueBtn);
          }
        };
        var clueBtn = htmlEl(doc, 'button', 'st-audio-btn', 'Hear clue'); clueBtn.type = 'button'; clueBtn.title = 'Shortcut: H'; clueBtn.setAttribute('aria-keyshortcuts', 'h'); clueBtn.setAttribute('data-st-read-clue', '1');
        appendBilingualAction(clueBtn, 'listen');
        clueBtn.addEventListener('click', playSwapClue);
        bubble.appendChild(clueBtn);
        var clueKbd = htmlEl(doc, 'kbd', 'st-kbd-hint', 'R');
        clueKbd.setAttribute('aria-hidden', 'true');
        bubble.appendChild(clueKbd);
        if (isSwap) {
          var trailSwapSlotIdx = (typeof trial.swapIdx === 'number' && trial.swapIdx >= 0) ? trial.swapIdx : 0;
          var trailSwapDesc = 'Sound slot ' + (trailSwapSlotIdx + 1) + ' changes: /' + trial.swapFrom + '/ \u2192 /' + trial.swapTo + '/';
          var trailSwapCompareOn = false;
          var trailSwapBtn = htmlEl(doc, 'button', 'st-audio-btn st-swap-compare-btn', 'Compare sounds');
          trailSwapBtn.type = 'button';
          trailSwapBtn.setAttribute('data-st-swap-compare', '1');
          trailSwapBtn.setAttribute('aria-pressed', 'false');
          var trailSwapNote = htmlEl(doc, 'p', 'st-swap-compare-note', '');
          trailSwapNote.setAttribute('data-st-swap-compare-note', '1');
          trailSwapNote.setAttribute('role', 'status');
          trailSwapNote.setAttribute('aria-live', 'polite');
          trailSwapNote.hidden = true;
          var baseSlotWrap = null;
          var baseSlotTiles = [];
          if (!swapStepBtns.length) {
            baseSlotWrap = htmlEl(doc, 'div', 'st-sound-boxes');
            baseSlotWrap.setAttribute('data-st-swap-slots', '1');
            baseSlotWrap.setAttribute('role', 'group');
            baseSlotWrap.setAttribute('aria-label', 'Sound slots for starting word');
            splitWordGraphemes(trial.clueWord).forEach(function (gPart, gIdx) {
              var stTile = htmlEl(doc, 'span', 'st-sound-tile', gPart);
              stTile.setAttribute('data-st-swap-slot-idx', String(gIdx));
              stTile.setAttribute('data-st-swap-slot-focus', '0');
              baseSlotTiles.push(stTile);
              baseSlotWrap.appendChild(stTile);
            });
            baseSlotWrap.hidden = true;
          }
          trailSwapBtn.addEventListener('click', function () {
            trailSwapCompareOn = !trailSwapCompareOn;
            trailSwapBtn.setAttribute('aria-pressed', trailSwapCompareOn ? 'true' : 'false');
            if (swapStepBtns.length >= 3) {
              swapStepBtns[1].setAttribute('data-st-swap-slot-focus', trailSwapCompareOn ? '1' : '0');
              swapStepBtns[2].setAttribute('data-st-swap-slot-focus', trailSwapCompareOn ? '1' : '0');
            } else if (baseSlotWrap) {
              baseSlotWrap.hidden = !trailSwapCompareOn;
              baseSlotTiles.forEach(function (tileEl, gIdx) {
                tileEl.setAttribute('data-st-swap-slot-focus', (trailSwapCompareOn && gIdx === trailSwapSlotIdx) ? '1' : '0');
              });
            }
            if (trailSwapCompareOn) {
              trailSwapNote.textContent = trailSwapDesc;
              trailSwapNote.hidden = false;
              announce(trailSwapDesc);
            } else {
              trailSwapNote.textContent = '';
              trailSwapNote.hidden = true;
            }
          });
          bubble.appendChild(trailSwapBtn);
          if (baseSlotWrap) bubble.appendChild(baseSlotWrap);
          bubble.appendChild(trailSwapNote);
        }
        if (listenFirst && udl.readAloud) {
          (win && typeof win.setTimeout === 'function' ? win.setTimeout : setTimeout)(function () {
            if (!quietAudio() && udl.readAloud && stage.contains(clueBtn)) playSwapClue();
          }, 180);
        }
        if (listenFirst) {
          var togglePromptBtn = htmlEl(doc, 'button', 'st-btn', 'Show words');
          togglePromptBtn.type = 'button';
          togglePromptBtn.setAttribute('data-st-toggle-prompt', '1');
          togglePromptBtn.setAttribute('aria-pressed', 'false');
          togglePromptBtn.addEventListener('click', function () {
            var showing = promptText.hidden;
            promptText.hidden = !showing;
            togglePromptBtn.textContent = showing ? 'Hide words' : 'Show words';
            togglePromptBtn.setAttribute('aria-pressed', showing ? 'true' : 'false');
          });
          bubble.appendChild(togglePromptBtn);
        }
      } else if (run.subject === 'phonics' && isDecodeStop(effScene) && trial.soundBlendFallback) {
        var fbBlendBtn = htmlEl(doc, 'button', 'st-audio-btn', 'Hear each sound'); fbBlendBtn.type = 'button'; fbBlendBtn.title = 'Shortcut: H'; fbBlendBtn.setAttribute('aria-keyshortcuts', 'h'); fbBlendBtn.setAttribute('data-st-read-clue', '1');
        appendBilingualAction(fbBlendBtn, 'listen');
        fbBlendBtn.addEventListener('click', function () { playPhonemeSeq(trial.word, fbBlendBtn); });
        bubble.appendChild(fbBlendBtn);
        if (/^Riddle:/i.test(String(trial.prompt || ''))) {
          var riddleBtn = htmlEl(doc, 'button', 'st-audio-btn', 'Hear riddle');
          riddleBtn.type = 'button';
          riddleBtn.setAttribute('data-st-read-riddle', '1');
          appendBilingualAction(riddleBtn, 'listen');
          riddleBtn.addEventListener('click', function () {
            if (riddleBtn.classList.contains('st-audio-playing')) { stopKokoroVoice(win); return; }
            var rdKey = getWordClueAudioKey(trial.word);
            var rdBankNow = getVoiceBank(win);
            var readyRdUri = rdKey && rdBankNow && rdBankNow.riddles ? safeAudioUri(rdBankNow.riddles[rdKey]) : '';
            if (readyRdUri) {
              var doneRdReady = markPlaying(riddleBtn);
              playRecordedAudioUri(win, readyRdUri, doneRdReady);
              return;
            }
            var isJsdomRd = Boolean(win && win.navigator && /jsdom/i.test(String(win.navigator.userAgent || '')));
            if (rdKey && (rdBankNow || (!isJsdomRd && !options.offlineStudent))) {
              var doneRdLoad = markPlaying(riddleBtn);
              withVoiceBank(function (loadedBank) {
                var uri = loadedBank && loadedBank.riddles ? safeAudioUri(loadedBank.riddles[rdKey]) : '';
                if (uri) {
                  playRecordedAudioUri(win, uri, doneRdLoad);
                  return;
                }
                speakWithHeartFast(trial.prompt, doneRdLoad, null, riddleBtn);
              }, [], function () {
                speakWithHeartFast(trial.prompt, doneRdLoad, null, riddleBtn);
              }, ['riddles']);
              return;
            }
            var doneRdFb = markPlaying(riddleBtn);
            speakWithHeartFast(trial.prompt, doneRdFb, null, riddleBtn);
          });
          bubble.appendChild(riddleBtn);
        }
      } else if (run.subject === 'phonics' && effScene === 'train' && !trainBoxRef) {
        var blendBtn = htmlEl(doc, 'button', 'st-audio-btn', 'Hear each sound'); blendBtn.type = 'button'; blendBtn.title = 'Shortcut: H'; blendBtn.setAttribute('aria-keyshortcuts', 'h'); blendBtn.setAttribute('data-st-read-clue', '1');
        appendBilingualAction(blendBtn, 'listen');
        blendBtn.addEventListener('click', function () {
          var tBtns = trainBoxRef ? Array.prototype.slice.call(trainBoxRef.querySelectorAll('[data-st-phoneme-tile]')) : null;
          playPhonemeWave(trial.word, tBtns, blendBtn);
        });
        bubble.appendChild(blendBtn);
      } else if ((run.subject === 'phonics' && effScene === 'crates') || (run.subject === 'vocab' && !hiddenWord && (trial.village || soundTiles(trial.word).length))) {
        var wordBtn = htmlEl(doc, 'button', 'st-audio-btn', 'Hear word'); wordBtn.type = 'button'; wordBtn.title = 'Shortcut: H'; wordBtn.setAttribute('aria-keyshortcuts', 'h'); wordBtn.setAttribute('data-st-audio', '1');
        appendBilingualAction(wordBtn, 'listen');
        wordBtn.addEventListener('click', function () { playWordAudio(trial.word, '', wordBtn); });
        bubble.appendChild(wordBtn);
      } else if (run.subject === 'phonics' && isStop3(effScene)) {
        var spWordBtn = htmlEl(doc, 'button', 'st-audio-btn', 'Hear word'); spWordBtn.type = 'button'; spWordBtn.title = 'Shortcut: H'; spWordBtn.setAttribute('aria-keyshortcuts', 'h'); spWordBtn.setAttribute('data-st-audio', '1');
        appendBilingualAction(spWordBtn, 'listen');
        spWordBtn.addEventListener('click', function () { playWordAudio(trial.word, '', spWordBtn); });
        bubble.appendChild(spWordBtn);
        if (hasWordSentence(trial.word) && trial.word !== 'star') {
          var spSentBtn = htmlEl(doc, 'button', 'st-audio-btn', 'Hear sentence'); spSentBtn.type = 'button'; spSentBtn.setAttribute('data-st-word-sent', '1');
          spSentBtn.addEventListener('click', function () { playWordSentence(trial.word, spSentBtn); });
          bubble.appendChild(spSentBtn);
        }
        if (!trial.village && !trial.harborLabel && !trial.listenMatch && !trial.rhymeExamples) {
          var spDirSpec = resolveDirectionCue(trial, 'phonics', effScene);
          var spDirText = trial.activity === 'missing_letter' ? 'Listen to the word. Pick the missing letters.' : trial.prompt;
          var spDirBtn = htmlEl(doc, 'button', 'st-audio-btn', 'Hear direction'); spDirBtn.type = 'button'; spDirBtn.title = 'Shortcut: H'; spDirBtn.setAttribute('aria-keyshortcuts', 'h'); spDirBtn.setAttribute('data-st-read-clue', '1');
          appendBilingualAction(spDirBtn, 'listen');
          spDirBtn.addEventListener('click', function () {
            playDirectionCue(spDirSpec.primary, spDirSpec.legacy, spDirText, spDirBtn);
            announce('Played direction');
          });
          bubble.appendChild(spDirBtn);
        }
      } else if (run.subject === 'vocab' && effScene === 'train' && trial.standardMeaning && VOCAB_AUDIO_WORDS[String(trial.word || '').toLowerCase()]) {
        var defBtn = htmlEl(doc, 'button', 'st-audio-btn', 'Hear meaning'); defBtn.type = 'button'; defBtn.title = 'Shortcut: H'; defBtn.setAttribute('aria-keyshortcuts', 'h'); defBtn.setAttribute('data-st-vocab-def', '1');
        appendBilingualAction(defBtn, 'listen');
        defBtn.addEventListener('click', function () { playVocabClip('def', trial.word, defBtn); });
        bubble.appendChild(defBtn);
        var vTrainDirText = (trial.prompt || 'Read or listen to the meaning. Choose the matching word.')
          + (trial.masked && String(trial.prompt || '').indexOf(String(trial.masked)) < 0 ? (' ' + String(trial.masked).replace(/___+/g, 'blank')) : '');
        var vTrainDirBtn = htmlEl(doc, 'button', 'st-audio-btn', 'Hear direction'); vTrainDirBtn.type = 'button'; vTrainDirBtn.setAttribute('data-st-read-clue', '1');
        appendBilingualAction(vTrainDirBtn, 'listen');
        vTrainDirBtn.addEventListener('click', function () {
          playDirectionCue('st_dir_vocab_word', 'di_vocab_context', vTrainDirText, vTrainDirBtn);
          announce('Played direction');
        });
        bubble.appendChild(vTrainDirBtn);
      } else if (!trial.village && !trial.fraction && !trial.harborMeaning && (isStop3(effScene) || (run.subject === 'vocab' && (effScene === 'train' || trial.activity === 'vocab_build' || trial.activity === 'vocab_context')))) {
        var dirSpec = resolveDirectionCue(trial, run.subject, effScene);
        var dirText = trial.prompt || '';
        if (run.subject === 'math') {
          dirText = dirText
            .replace(/___+/g, 'blank')
            .replace(/\s*=\s*\?/g, ' equals what?')
            .replace(/\s*×\s*/g, ' times ')
            .replace(/\s*÷\s*/g, ' divided by ')
            .replace(/\s*\+\s*/g, ' plus ')
            .replace(/\s*[−-]\s*/g, ' minus ')
            .replace(/\s*=\s*/g, ' equals ');
        } else if (run.subject === 'vocab' && trial.masked && dirText.indexOf(String(trial.masked)) < 0) {
          dirText = dirText + ' ' + String(trial.masked).replace(/___+/g, 'blank');
        }
        var dirBtn = htmlEl(doc, 'button', 'st-audio-btn', 'Hear direction'); dirBtn.type = 'button'; dirBtn.title = 'Shortcut: H'; dirBtn.setAttribute('aria-keyshortcuts', 'h'); dirBtn.setAttribute('data-st-read-clue', '1');
        appendBilingualAction(dirBtn, 'listen');
        dirBtn.addEventListener('click', function () {
          playDirectionCue(dirSpec.primary, dirSpec.legacy, dirText, dirBtn);
          announce('Played direction');
        });
        bubble.appendChild(dirBtn);
      }
      if (trial.activity === 'vocab_apply' && Array.isArray(trial.choices) && trial.choices.length) {
        var readChoicesBtn = htmlEl(doc, 'button', 'st-audio-btn', 'Hear choices');
        readChoicesBtn.type = 'button';
        readChoicesBtn.setAttribute('data-st-read-choices', '1');
        appendBilingualAction(readChoicesBtn, 'listen');
        readChoicesBtn.addEventListener('click', function () {
          if (readChoicesBtn.classList.contains('st-audio-playing')) { stopKokoroVoice(win); return; }
          var doneRC = markPlaying(readChoicesBtn);
          var seqRC = win ? win.__stVoiceSeq : 0;
          var finishedRC = false;
          var rcTimer = null;
          var clearRcTimer = (win && typeof win.clearTimeout === 'function') ? function (t) { win.clearTimeout(t); } : clearTimeout;
          var schedRc = (win && typeof win.setTimeout === 'function') ? function (fn, ms) { return win.setTimeout(fn, ms); } : setTimeout;
          var focusChoiceRC = function (idx) {
            if (!grid || !grid.children) return;
            Array.prototype.forEach.call(grid.children, function (btn, bi) {
              if (btn && btn.classList) btn.classList.toggle('st-listen-focus', idx === bi);
            });
          };
          var finishRC = function () {
            if (finishedRC) return;
            finishedRC = true;
            if (rcTimer !== null) { clearRcTimer(rcTimer); rcTimer = null; }
            popEndSequence(win, finishRC);
            if (win && win.__stEndSequence === finishRC) win.__stEndSequence = null;
            focusChoiceRC(-1);
            readChoicesBtn.textContent = 'Hear choices';
            appendBilingualAction(readChoicesBtn, 'listen');
            doneRC();
          };
          pushEndSequence(win, finishRC);
          readChoicesBtn.textContent = 'Stop reading';
          var idxRC = 0;
          var readNextRC = function (activeBank) {
            rcTimer = null;
            if (finishedRC || (win && win.__stVoiceSeq !== seqRC) || idxRC >= trial.choices.length) { finishRC(); return; }
            var curIdx = idxRC++;
            focusChoiceRC(curIdx);
            var choiceText = String(trial.choices[curIdx] || '');
            var line = 'Choice ' + (curIdx + 1) + '. ' + choiceText;
            var afterLine = function () {
              if (finishedRC || (win && win.__stVoiceSeq !== seqRC)) { finishRC(); return; }
              if (idxRC >= trial.choices.length) { finishRC(); return; }
              rcTimer = schedRc(function () { readNextRC(activeBank); }, 260);
            };
            var vaKey = getVocabScenarioAudioKey(trial.word, choiceText);
            var vaUri = vaKey && activeBank && activeBank.vocabApply ? safeAudioUri(activeBank.vocabApply[vaKey]) : '';
            if (vaUri) {
              if (!playRecordedAudioUri(win, vaUri, afterLine, { keepSeq: true })) {
                speakWithHeartFast(line, afterLine, function () {
                  finishRC();
                  audioNote.textContent = 'Read the trail notes with a partner.';
                }, null, true);
              }
              return;
            }
            speakWithHeartFast(line, afterLine, function () {
              finishRC();
              audioNote.textContent = 'Read the trail notes with a partner.';
            }, null, true);
          };
          var vaBankNow = getVoiceBank(win);
          var isJsdomRC = Boolean(win && win.navigator && /jsdom/i.test(String(win.navigator.userAgent || '')));
          if (vaBankNow && vaBankNow.vocabApply) {
            readNextRC(vaBankNow);
          } else if (vaBankNow || (!isJsdomRC && !options.offlineStudent)) {
            withVoiceBank(function (loadedBank) {
              if (finishedRC || (win && win.__stVoiceSeq !== seqRC)) { finishRC(); return; }
              readNextRC(loadedBank);
            }, [], function () {
              if (finishedRC || (win && win.__stVoiceSeq !== seqRC)) { finishRC(); return; }
              readNextRC(null);
            }, ['vocab_apply']);
          } else {
            readNextRC(null);
          }
        });
        bubble.appendChild(readChoicesBtn);
      }
      if (trial.listenMatch || trial.rhymeExamples) {
        var ask=questionButton(bubble,'hear-direction','Hear direction',function () { return [promptText]; });
        if (ask) { ask.setAttribute('data-st-read-clue','1'); ask.setAttribute('aria-keyshortcuts','h'); ask.title='Shortcut: H'; }
        var compare = htmlEl(doc, 'button', 'st-audio-btn', trial.rhymeExamples?'Hear each pair':'Hear the choices');
        compare.type = 'button'; compare.setAttribute('data-st-listen-match', trial.listenMatch || 'rhymes');
        compare.addEventListener('click', function () {
          if (compare.classList.contains('st-audio-playing')) { stopKokoroVoice(win); return; }
          var done = markPlaying(compare);
          function focusChoice(i) {
            Array.prototype.forEach.call(grid.children, function (btn, index) { btn.classList.toggle('st-listen-focus', i === index); });
          }
          var spoken = trial.choices;
          if (trial.rhymeExamples) {
            spoken=[];
            trial.rhymeExamples.forEach(function (other) { spoken.push(trial.word,other); });
          }
          withVoiceBank(function (bank) {
            var uris=spoken.map(function (word) {
              return safeAudioUri(currentConfig.audioClips && currentConfig.audioClips[word]) || lookupKokoroWord(win,word);
            });
            if (!uris.every(Boolean)) { done(); audioNote.textContent = 'Read the choices with a partner.'; return; }
            var wait=trial.rhymeExamples ? function (i) { return i%2 ? 550 : 150; } : 420;
            playKokoroSequence(win, uris, wait, function () { focusChoice(-1); done(); }, function (i) {
              focusChoice(trial.rhymeExamples?Math.floor(i/2):i);
            }, function () { audioNote.textContent = 'Read the choices with a partner.'; });
          }, spoken);
        });
        bubble.appendChild(compare);
      }
      if (trial.firmUp) bubble.appendChild(htmlEl(doc, 'span', 'st-badge',
        world ? 'Practice only. Your score stays the same.' : 'Satchel firm-up'));
      dialog.appendChild(bubble); stage.appendChild(dialog);
      var grid;
      if (isPlankBuild) {
        grid = renderPlankBuilder(doc, trial, {
          wireRovingArrowKeys: wireRovingArrowKeys,
          announce: announce,
          onEdit: function () { stopKokoroVoice(win); },
          onReplay: trial.activity === 'plank_build' ? replayPlanks : null,
          onPlayPartCue: trial.activity==='plank_build' ? plankPlayer(trial) : function () { maybeChime('step'); },
          initialTiles: partialTiles,
          onTiles: function (indexes) { partialTiles = indexes; savePause(); },
          onSubmit: handleAnswer
        });
        stage.appendChild(grid);
      } else {
        grid = htmlEl(doc, 'div', 'st-choices st-choices-' + scene.id + ' st-choices-' + trial.choices.length);
        wireRovingArrowKeys(grid, '.st-choice');
        var labelsByBin = Object.create(null); if (effBins) effBins.forEach(function (b) { labelsByBin[b.id] = b.label; });
        var isWide = run.subject === 'vocab' && trial.choices.some(function (choice) { return String(labelsByBin[choice] || choice).length > 24; });
        if (isWide) grid.classList.add('st-choices-wide');
        if (trial.choices.some(function (choice) { return String(labelsByBin[choice] || choice).length > 11; })) grid.setAttribute('data-st-length', 'long');
        trial.choices.forEach(function (choice, idx) {
          var btn = htmlEl(doc, 'button', 'st-choice st-choice-' + scene.id);
          btn.type = 'button'; btn.setAttribute('data-st-choice', String(choice)); btn.setAttribute('data-st-key', String(idx + 1)); btn.setAttribute('aria-keyshortcuts', String(idx + 1));
          if (trialResponses.indexOf(String(choice)) >= 0 && String(choice) !== String(trial.target)) btn.setAttribute('data-st-tried', '1');
          var kSpan = htmlEl(doc, 'span', 'st-choice-key', String(idx + 1)); kSpan.setAttribute('aria-hidden', 'true');
          btn.appendChild(kSpan);
          var cLabel = htmlEl(doc, 'span', 'st-choice-label');
          var cText = labelsByBin[choice] || String(choice);
          if (run.subject === 'math') cLabel.textContent = cText;
          else renderTintedText(doc, cLabel, cText, !!udl.vowelTint);
          btn.appendChild(cLabel);
          btn.addEventListener('click', function () { handleAnswer(choice, btn); }); grid.appendChild(btn);
        });
        stage.appendChild(grid);
      }
      if (sceneIdx >= run.route.length - 1 && !inInterlude) {
        var stretchPlan = computeAdaptiveScaffoldPlan(records);
        if (stretchPlan.mode === 'stretch' && stretchPlan.offerStretch) {
          var sBonus = htmlEl(doc, 'div', 'st-stretch-bonus-card');
          sBonus.setAttribute('data-st-stretch-bonus', '1');
          sBonus.appendChild(htmlEl(doc, 'p', 'st-copy', stretchPlan.message));
          var tryBonusBtn = htmlEl(doc, 'button', 'st-btn st-stretch-bonus-btn', 'Try Bonus Stretch');
          tryBonusBtn.type = 'button';
          tryBonusBtn.setAttribute('data-st-try-stretch-bonus', '1');
          var bonusBody = htmlEl(doc, 'div', 'st-stretch-bonus-body');
          bonusBody.hidden = true;
          tryBonusBtn.addEventListener('click', function () {
            if (!bonusBody.firstChild) {
              var bChal = buildBonusStretchChallenge(run.subject, run.words);
              bonusBody.appendChild(htmlEl(doc, 'p', 'st-prompt', bChal.prompt));
              var bChoices = htmlEl(doc, 'div', 'st-btn-row');
              var bFb = htmlEl(doc, 'p', 'st-copy', '');
              bFb.setAttribute('role', 'status');
              bFb.setAttribute('aria-live', 'polite');
              bChal.choices.forEach(function (ch) {
                var cBtn = htmlEl(doc, 'button', 'st-btn', ch);
                cBtn.type = 'button';
                cBtn.setAttribute('data-st-stretch-choice', ch);
                cBtn.addEventListener('click', function () {
                  if (ch === bChal.target) {
                    bFb.textContent = '\u2605 Nice bonus thinking! ' + bChal.target + ' fits!';
                    maybeChime('complete');
                  } else {
                    bFb.textContent = 'Good try! Hint: ' + bChal.hint;
                  }
                  announce(bFb.textContent);
                });
                bChoices.appendChild(cBtn);
              });
              bonusBody.appendChild(bChoices);
              bonusBody.appendChild(bFb);
            }
            bonusBody.hidden = !bonusBody.hidden;
            tryBonusBtn.setAttribute('aria-expanded', String(!bonusBody.hidden));
          });
          sBonus.appendChild(tryBonusBtn);
          sBonus.appendChild(bonusBody);
          stage.appendChild(sBonus);
        }
      }
      var fb = htmlEl(doc, 'p', 'st-feedback', feedbackText); fb.setAttribute('role', 'status'); stage.appendChild(fb);
      stage.appendChild(htmlEl(doc, 'div', 'st-feedback-boxes'));
      var fbBi = htmlEl(doc, 'div', 'st-feedback-bi'); if (bilingualNote) appendBilingual(fbBi, bilingualNote); stage.appendChild(fbBi);
      var backRow = htmlEl(doc, 'div', 'st-btn-row st-back-row st-stop-helper-bar');
      backRow.setAttribute('data-st-stop-helper-bar', '1');
      var hintBtn = htmlEl(doc, 'button', 'st-btn', trialHintUsed ? 'Hint shown' : 'Need a hint?');
      hintBtn.type = 'button'; hintBtn.title = 'Shortcut: I, ?, or Shift+H'; hintBtn.setAttribute('aria-keyshortcuts', 'i ? Shift+H'); hintBtn.setAttribute('data-st-action', 'show-hint');
      hintBtn.disabled = !!trialHintUsed;
      if (!trialHintUsed) {
        var hintKbd = htmlEl(doc, 'kbd', 'st-kbd-hint', 'H');
        hintKbd.setAttribute('aria-hidden', 'true');
        hintBtn.appendChild(hintKbd);
      }
      hintBtn.addEventListener('click', function () {
        stopKokoroVoice(win);
        trialHintUsed = true;
        hintBtn.disabled = true;
        hintBtn.textContent = 'Hint shown';
        var msg = 'Hint: ' + (trial.hint || 'Read each clue carefully and compare the choices.');
        feedbackText = msg;
        savePause(); announce(msg);
        if (udl.readAloud) speakPromptOrFeedback(trial.village || trial.harborLabel || trial.harborMeaning || trial.fraction ? trial.hint : msg, hintBtn, 'fb_listen_again');
        var fbNow = stage.querySelector('.st-feedback');
        if (fbNow) { fbNow.textContent = msg; fbNow.setAttribute('data-st-hint-shown', '1'); }
        var bh = stage.querySelector('.st-feedback-boxes');
        if (bh) {
          bh.textContent = '';
          if (trial.board) bh.appendChild(htmlEl(doc,'p','st-copy',villageBoardModel(trial).instructions));
          else if (run.subject === 'math' && effScene !== 'train') appendMathVisualWithHook(bh, trial.word, trial.activity === 'math_missing' ? 'missing' : (trial.activity === 'math_bridge' ? 'bridge' : 'retry'), null, trial.missingSlot, { bridgeInfo: trial.bridgeInfo, onHopAnnounce: announce });
          else if (run.subject === 'math') {
            var testRow = htmlEl(doc, 'div', 'st-btn-row');
            var workspace = htmlEl(doc, 'div', '');
            workspace.setAttribute('role', 'region');
            workspace.setAttribute('aria-label', 'Rail car visual model');
            var testBtns = [];
            trial.choices.forEach(function (expr) {
              var testBtn = htmlEl(doc, 'button', 'st-audio-btn', 'Model ' + expr);
              testBtn.type = 'button';
              testBtn.setAttribute('data-st-math-model-btn', '1');
              testBtn.setAttribute('aria-pressed', 'false');
              testBtns.push(testBtn);
              testBtn.addEventListener('click', function () {
                testBtns.forEach(function (b) { b.setAttribute('aria-pressed', String(b === testBtn)); });
                workspace.textContent = '';
                appendMathVisualWithHook(workspace, expr, 'retry');
                if (!workspace.firstChild) workspace.textContent = 'Try ' + expr + ' on paper and compare it to the engine number.';
                announce('Showing model for ' + expr);
              });
              testRow.appendChild(testBtn);
            });
            bh.appendChild(testRow); bh.appendChild(workspace);
          }
          else if (run.subject === 'vocab') {
            var vScaf = buildVocabScaffoldEl(doc, trial, 'retry');
            if (msg.indexOf(vScaf.textContent.trim()) === -1) bh.appendChild(vScaf);
          }
          else if (run.subject === 'phonics') {
            var hintMouth = buildMouthCueEl(trial);
            if (hintMouth) bh.appendChild(hintMouth);
          }
          var hintStratBtn = buildStrategyHearBtn(trial, run.subject, trial.hint || '');
          if (hintStratBtn) bh.appendChild(hintStratBtn);
        }
        var nextFocus = (bh && bh.querySelector('button:not(:disabled)')) || stage.querySelector('.st-choice:not(:disabled), [data-st-action="back-home"]');
        if (nextFocus && typeof nextFocus.focus === 'function') nextFocus.focus({ preventScroll: true });
        showPracticeRange(nextFocus && nextFocus.classList.contains('st-choice') ? nextFocus : fbNow, bh && bh.offsetHeight ? bh : fbNow);
      });
      var modelPanelId = 'st-model-' + mountId + '-' + scene.id + '-' + sceneIdx + '-' + trialIdx;
      var modelBtn = htmlEl(doc, 'button', 'st-btn st-model-btn', 'Show me how');
      modelBtn.type = 'button'; modelBtn.title = 'Shortcut: M'; modelBtn.setAttribute('aria-keyshortcuts', 'm'); modelBtn.setAttribute('data-st-action', 'show-model'); modelBtn.setAttribute('aria-expanded', 'false'); modelBtn.setAttribute('aria-controls', modelPanelId);
      var exampleBox = htmlEl(doc, 'div', 'st-model');
      exampleBox.id = modelPanelId;
      exampleBox.hidden = true;
      modelBtn.addEventListener('click', function () {
        var open = exampleBox.hidden;
        exampleBox.hidden = !open;
        modelBtn.setAttribute('aria-expanded', String(open));
        modelBtn.textContent = open ? 'Hide example' : 'Show me how';
        if (!open) return;
        trialModelUsed = true; savePause();
        var example = modelForTrial(trial, run.subject);
        exampleBox.textContent = '';
        exampleBox.appendChild(htmlEl(doc, 'span', 'st-sound-caption', 'Another example'));
        exampleBox.appendChild(htmlEl(doc, 'h3', 'st-title', example.title));
        exampleBox.appendChild(htmlEl(doc, 'p', 'st-copy', example.text));
        var modelStratBtn = buildStrategyHearBtn(trial, run.subject, example.text);
        if (modelStratBtn) exampleBox.appendChild(modelStratBtn);
        if (example.expr) appendMathVisualWithHook(exampleBox, example.expr, trial.activity === 'math_bridge' ? 'bridge-solved' : 'solved', null, null, { onHopAnnounce: announce });
        announce(example.title + '. ' + example.text);
        showPracticeRange(modelBtn, exampleBox);
        if (udl.readAloud) speakPromptOrFeedback(trial.village || trial.harborLabel || trial.harborMeaning || trial.fraction ? example.text : example.title + '. ' + example.text, modelBtn);
      });
      backRow.appendChild(modelBtn); backRow.appendChild(hintBtn); pauseButton(backRow); stage.appendChild(backRow);
      stage.appendChild(exampleBox);
      if (pbAudBtn) {
        syncAutoWord();
        if (autoPlayWord() && !partialTiles.length && !trialAttempts)
          playWordAudio(trial.word,trial.audioUri,pbAudBtn,true);
      }
      var promptEl = bubble.querySelector('.st-prompt');
      if (trial.contextLine) promptEl.setAttribute('aria-label', promptText.textContent + ' ' + trial.contextLine.replace('_____', 'blank'));
      if (meaningClue) promptEl.setAttribute('aria-label',promptText.textContent + ' ' + meaningClue.meaning);
      promptEl.setAttribute('tabindex', '-1');
      if (typeof promptEl.focus === 'function') promptEl.focus({ preventScroll: true });
      if (rootEl.scrollIntoView) {
        var bounds = rootEl.getBoundingClientRect();
        if (bounds.top < 0 || bounds.bottom > win.innerHeight) {
          var chapterHead = trial.village && stage.querySelector('.st-scene-head');
          if (bounds.height < win.innerHeight + 20) rootEl.scrollIntoView({ block: 'start' });
          else if (chapterHead && chapterHead.scrollIntoView && promptEl.getBoundingClientRect().bottom - chapterHead.getBoundingClientRect().top < win.innerHeight * .78)
            chapterHead.scrollIntoView({block:'start',behavior:'instant'});
          else if (promptEl.scrollIntoView) promptEl.scrollIntoView({ block: 'center' });
        }
      }
      syncSwitchScan();
    }

    function render() {
      if (closePractice) closePractice();
      stopSwitchScan(false);
      stopCalmBreath();
      var active = doc.activeElement;
      var key = view === 'cottage' && stage.contains(active) && [
        'action', 'setting', 'room', 'room-companion', 'wall', 'sky', 'companion', 'companion-greet', 'visitor-greet', 'zone', 'room-hotspot', 'item-interact', 'friend-ep', 'journal-filter', 'badge-btn'
      ].find(function (k) { return active.hasAttribute('data-st-' + k); });
      activeCompanionAccessory = ACCESSORY_BY_ID[cottage.accessory] ? cottage.accessory : 'none';
      stage.setAttribute('data-st-view', view === 'trail' ? 'trail' : 'cottage');
      stage.setAttribute('data-st-world', (pendingItemId && completedRun || run).adventure.world || 'village');
      rootEl.setAttribute('data-st-style', run.adventure && run.adventure.style === 'field' ? 'field' : 'classic');
      applyUdlAttrs();
      renderHud();
      if (view === 'trail') renderTrail();
      else {
        stopFlight(); renderCottage();
        // The home controls are rebuilt after a choice. Preserve keyboard
        // position so changing a companion or opening a room costs one step.
        if (key) {
          var attr = 'data-st-' + key, value = active.getAttribute(attr);
          var replacement = Array.prototype.find.call(stage.querySelectorAll('[' + attr + ']'), function (el) { return el.getAttribute(attr) === value; });
          if (replacement && replacement.focus) replacement.focus({ preventScroll: true });
        }
      }
      syncSwitchScan();
    }
    function onRootKeyDown(ev) {
      var openHudMore = topBar && topBar.querySelector ? topBar.querySelector('.st-hud-more[open]') : null;
      if (ev && ev.key === 'Escape' && openHudMore) {
        ev.preventDefault();
        openHudMore.open = false;
        hudMoreOpen = false;
        var hmSum = openHudMore.querySelector('summary');
        if (hmSum && typeof hmSum.focus === 'function') { try { hmSum.focus(); } catch (_) {} }
        return;
      }
      if (closePractice) return;
      if (udl.switchScan && !ev.defaultPrevented && !ev.ctrlKey && !ev.metaKey && !ev.altKey && (ev.key === ' ' || ev.key === 'Spacebar' || ev.key === 'Enter')) {
        var scTarget = ev.target;
        var scTag = scTarget && scTarget.tagName ? String(scTarget.tagName).toLowerCase() : '';
        var scInField = scTag === 'input' || scTag === 'textarea' || scTag === 'select' || (scTarget && (scTarget.isContentEditable || (scTarget.closest && scTarget.closest('[contenteditable="true"]'))));
        var scInHud = !!(scTarget && topBar && typeof topBar.contains === 'function' && topBar.contains(scTarget));
        var scHasDlg = !!(doc && doc.querySelector && doc.querySelector('dialog[open], [role="dialog"]:not([hidden]):not([aria-hidden="true"])'));
        if (!scInField && !scInHud && !scHasDlg) {
          var activeScanEl = stage.querySelector('[data-st-scan-active="1"]');
          if (activeScanEl && !activeScanEl.disabled && !activeScanEl.hidden) {
            ev.preventDefault();
            activeScanEl.click();
            return;
          }
        }
      }
      if (quietAudio() && ev.key !== 'Escape') return;
      var openDrawer = stage.querySelector('.st-sound-shelf[open], .st-travel-fold[open], .st-custom-drawer[open]');
      if (ev.key === 'Escape' && openDrawer) {
        ev.preventDefault();
        if (ev.target && ev.target.classList && ev.target.classList.contains('st-sound-search') && ev.target.value) {
          ev.target.value = '';
          try { ev.target.dispatchEvent(new (win.Event || Event)('input', { bubbles: true })); } catch (_) {}
          return;
        }
        openDrawer.open = false;
        var dSum = openDrawer.querySelector('summary');
        if (dSum && typeof dSum.focus === 'function') dSum.focus();
        return;
      }
      if (view === 'cottage' && ev.key === 'Escape' && (showJournal || showAlbum || selectedPlaqueZone)) {
        ev.preventDefault();
        if (ev.target && ev.target.getAttribute && ev.target.getAttribute('data-st-journal-search') === '1' && ev.target.value) {
          ev.target.value = '';
          journalQuery = '';
          try { ev.target.dispatchEvent(new (win.Event || Event)('input')); } catch (_) {}
          return;
        }
        var wasJournal = showJournal, wasAlbum = showAlbum, wasZone = selectedPlaqueZone;
        showJournal = false; showAlbum = false; selectedPlaqueZone = ''; showPostcardPreview = false;
        render();
        var refocus = wasJournal
          ? stage.querySelector('[data-st-action="toggle-journal"]')
          : (wasAlbum ? stage.querySelector('[data-st-action="toggle-album"]') : (wasZone ? stage.querySelector('[data-st-zone="' + wasZone + '"]') : null));
        if (refocus && typeof refocus.focus === 'function') refocus.focus();
        return;
      }
      if (!ev.defaultPrevented && !ev.ctrlKey && !ev.metaKey && !ev.altKey && (ev.key === 'f' || ev.key === 'F')) {
        var fTarget = ev.target;
        var fTag = fTarget && fTarget.tagName ? String(fTarget.tagName).toLowerCase() : '';
        var fInField = fTag === 'input' || fTag === 'textarea' || fTag === 'select' || (fTarget && (fTarget.isContentEditable || (fTarget.closest && fTarget.closest('[contenteditable="true"]'))));
        var fHasDialog = !!(doc && doc.querySelector && doc.querySelector('dialog[open], [role="dialog"]:not([hidden]):not([aria-hidden="true"])'));
        if (!fInField && !fHasDialog) {
          ev.preventDefault();
          udl.boardView = !udl.boardView;
          saveUdlPrefs(storage, udl);
          if (typeof options.onUdlChange === 'function') options.onUdlChange(normalizeUdlPrefs(udl, initMotion));
          applyUdlAttrs();
          renderHud();
          announce('Board view ' + (udl.boardView ? 'on' : 'off'));
          return;
        }
      }
      if (!readerOnly && !ev.defaultPrevented && !ev.ctrlKey && !ev.metaKey && !ev.altKey && ev.key === '?') {
        var qTarget = ev.target;
        var qTag = qTarget && qTarget.tagName ? String(qTarget.tagName).toLowerCase() : '';
        var qInField = qTag === 'input' || qTag === 'textarea' || qTag === 'select' || (qTarget && (qTarget.isContentEditable || (qTarget.closest && qTarget.closest('[contenteditable="true"]'))));
        var qHasDialog = !!(doc && doc.querySelector && doc.querySelector('dialog[open], [role="dialog"]:not([hidden]):not([aria-hidden="true"])'));
        if (!qInField && !qHasDialog) {
          var activeHint = (view === 'trail') ? stage.querySelector('[data-st-action="show-hint"]') : null;
          var hintUsable = !!(activeHint && !activeHint.disabled && !activeHint.hidden && !(activeHint.getAttribute && activeHint.getAttribute('aria-disabled') === 'true') && !(activeHint.closest && activeHint.closest('[hidden]')));
          if (!hintUsable) {
            ev.preventDefault();
            var qReturnFocus = (doc && doc.activeElement && doc.activeElement !== doc.body) ? doc.activeElement : (topBar.querySelector('[data-st-action="shortcuts-help"]') || rootEl);
            openShortcutsDialog(qReturnFocus);
            return;
          }
        }
      }
      if (view !== 'trail') return;
      if (ev.defaultPrevented || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      var targetEl = ev.target;
      var tag = targetEl && targetEl.tagName ? String(targetEl.tagName).toLowerCase() : '';
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (targetEl && (targetEl.isContentEditable || (targetEl.closest && targetEl.closest('[contenteditable="true"]')))) return;
      if (doc && doc.querySelector && doc.querySelector('dialog[open], [role="dialog"]:not([hidden]):not([aria-hidden="true"])')) return;
      var isVisibleEnabled = function (el) {
        if (!el || el.disabled || el.hidden) return false;
        if (el.getAttribute && el.getAttribute('aria-disabled') === 'true') return false;
        if (el.closest && el.closest('[hidden]')) return false;
        return true;
      };
      var clueSelector = '[data-st-follow-clue="1"], [data-st-read-clue="1"], [data-st-vocab-def="1"], [data-st-audio="1"], [data-st-blend-seq="1"], [data-st-fact-audio], [data-st-practice="hear-direction"]';
      var isInteractive = tag === 'button' || tag === 'a' || tag === 'summary' || (targetEl && targetEl.getAttribute && targetEl.getAttribute('role') === 'button');
      if (/^[1-4]$/.test(ev.key)) {
        var btn = stage.querySelector('[data-st-key="' + ev.key + '"]');
        if (isVisibleEnabled(btn)) { ev.preventDefault(); btn.click(); }
      } else if (ev.key === 'Backspace') {
        var undoBtn = stage.querySelector('[data-st-plank-undo="1"]');
        if (isVisibleEnabled(undoBtn)) { ev.preventDefault(); undoBtn.click(); }
      } else if ((ev.key === ' ' || ev.code === 'Space') && !isInteractive) {
        var spBtn = stage.querySelector(clueSelector);
        if (isVisibleEnabled(spBtn)) { ev.preventDefault(); spBtn.click(); }
        else if (udl.readAloud) {
          var spPrompt = stage.querySelector('.st-prompt');
          if (spPrompt && spPrompt.textContent) { ev.preventDefault(); speakPromptOrFeedback(spPrompt.textContent); }
        }
      } else if ((ev.shiftKey && (ev.key === 'H' || ev.key === 'h')) || ev.key === '?' || ev.key === 'i' || ev.key === 'I') {
        var hintTarget = stage.querySelector('[data-st-action="show-hint"]');
        if (isVisibleEnabled(hintTarget)) { ev.preventDefault(); hintTarget.click(); }
        else if (ev.key === '?') {
          var keysReturnFocus = (doc && doc.activeElement && doc.activeElement !== doc.body) ? doc.activeElement : (topBar.querySelector('[data-st-action="shortcuts-help"]') || rootEl);
          ev.preventDefault();
          openShortcutsDialog(keysReturnFocus);
        }
      } else if (!ev.shiftKey && (ev.key === 'h' || ev.key === 'H')) {
        var aBtn = stage.querySelector(clueSelector);
        if (isVisibleEnabled(aBtn)) { ev.preventDefault(); aBtn.click(); }
        else if (udl.readAloud) {
          var hPrompt = stage.querySelector('.st-prompt');
          if (hPrompt && hPrompt.textContent) { ev.preventDefault(); speakPromptOrFeedback(hPrompt.textContent); }
        }
      } else if (ev.key === 'm' || ev.key === 'M') {
        var mBtn = stage.querySelector('[data-st-action="show-model"]');
        if (isVisibleEnabled(mBtn)) { ev.preventDefault(); mBtn.click(); }
      } else if (ev.key === 'r' || ev.key === 'R') {
        var rBtn = stage.querySelector('[data-st-word-sent="1"], [data-st-read-back="1"], [data-st-vocab-ex="1"], [data-st-listen-match], [data-st-audio="1"], [data-st-fact-audio], [data-st-vocab-def="1"], [data-st-follow-clue="1"], [data-st-read-clue="1"], [data-st-blend-seq="1"], [data-st-practice="hear-direction"]');
        if (isVisibleEnabled(rBtn)) { ev.preventDefault(); rBtn.click(); }
        else if (udl.readAloud) {
          var rPrompt = stage.querySelector('.st-prompt');
          if (rPrompt && rPrompt.textContent) { ev.preventDefault(); speakPromptOrFeedback(rPrompt.textContent); }
        }
      } else if (ev.key === 'b' || ev.key === 'B') {
        var bBtn = stage.querySelector('[data-st-blend-seq="1"]');
        if (isVisibleEnabled(bBtn)) { ev.preventDefault(); bBtn.click(); }
      } else if (ev.key === 's' || ev.key === 'S') {
        var sBtn = stage.querySelector('[data-st-ol-hop="1"], [data-st-arr-split="1"], [data-st-share="1"], [data-st-math-model-btn="1"]');
        if (isVisibleEnabled(sBtn)) { ev.preventDefault(); sBtn.click(); }
      } else if (ev.key === 'n' || ev.key === 'N') {
        var nBtn = stage.querySelector('[data-st-action="next-trial"], [data-st-action="enter-stop"]');
        if (isVisibleEnabled(nBtn)) { ev.preventDefault(); nBtn.click(); }
      }
    }
    function onDocKeyDown(ev) {
      if (!ev || ev.defaultPrevented) return;
      if (rootEl.contains(ev.target)) return;
      if (ev.target && ev.target.closest && ev.target.closest('.st-shell')) return;
      if (doc && typeof doc.contains === 'function' && !doc.contains(rootEl)) return;
      onRootKeyDown(ev);
    }
    function onDocOutsideClick(ev) {
      var openHudMore = topBar && topBar.querySelector ? topBar.querySelector('.st-hud-more[open]') : null;
      if (!openHudMore) return;
      if (ev && ev.target && openHudMore.contains(ev.target)) return;
      openHudMore.open = false;
      hudMoreOpen = false;
    }
    var pendingCottageSync = false;
    function clampActiveRoomForCottage() {
      var porchAllowed = isPorchUnlocked(cottage) || (pendingItemId && ITEM_BY_ID[pendingItemId] && ITEM_BY_ID[pendingItemId].room === 'porch');
      var obsAllowed = isObservatoryUnlocked(cottage) || (pendingItemId && ITEM_BY_ID[pendingItemId] && ITEM_BY_ID[pendingItemId].room === 'observatory');
      if (activeRoom === 'observatory' && !obsAllowed) activeRoom = porchAllowed ? 'porch' : 'cottage';
      else if (activeRoom === 'porch' && !porchAllowed) activeRoom = 'cottage';
    }
    function mergeCottageStatesForSync(localRaw, remoteRaw) {
      var local = normalizeCottageObj(localRaw), remote = normalizeCottageObj(remoteRaw);
      var mergedUnlocked = [], uSeen = Object.create(null);
      remote.unlockedIds.concat(local.unlockedIds).forEach(function (id) {
        if (id && !uSeen[id] && mergedUnlocked.length < MAX_UNLOCKED) { uSeen[id] = true; mergedUnlocked.push(id); }
      });
      var mergedPlaced = Object.create(null);
      Object.keys(remote.placed).forEach(function (z) { mergedPlaced[z] = remote.placed[z]; });
      Object.keys(local.placed).forEach(function (z) {
        if (!mergedPlaced[z] || (local.day > remote.day && mergedPlaced[z].itemId === local.placed[z].itemId)) {
          mergedPlaced[z] = local.placed[z];
        }
      });
      var mergedMemories = Object.create(null);
      Object.keys(local.memories).forEach(function (k) { mergedMemories[k] = local.memories[k]; });
      Object.keys(remote.memories).forEach(function (k) { mergedMemories[k] = remote.memories[k]; });
      var mergedLog = [], lSeen = Object.create(null);
      function logKey(e) {
        if (e && e.sessionId) return 's:' + e.sessionId;
        return 'k:' + [e.day, e.date, e.title, e.subject, e.itemName, e.seed].join('|');
      }
      remote.log.concat(local.log).forEach(function (e) {
        if (!e || mergedLog.length >= MAX_JOURNAL) return;
        var k = logKey(e);
        if (lSeen[k]) return;
        lSeen[k] = true;
        mergedLog.push(e);
      });
      var mergedStories = [], csSeen = Object.create(null);
      remote.completedStories.concat(local.completedStories).forEach(function (k) {
        if (k && !csSeen[k] && mergedStories.length < MAX_COMPLETED_STORIES) { csSeen[k] = true; mergedStories.push(k); }
      });
      var mergedVisits = Object.create(null);
      SCENE_ARCHETYPES.forEach(function (sid) {
        var n = Math.max(Number(remote.visitedStops[sid]) || 0, Number(local.visitedStops[sid]) || 0);
        if (n > 0) mergedVisits[sid] = Math.min(9999, n);
      });
      var mergedRoutes = [], rSeen = Object.create(null);
      remote.completedRoutes.concat(local.completedRoutes).forEach(function (rk) {
        if (rk && !rSeen[rk] && mergedRoutes.length < PATHWAY_CYCLE.length) { rSeen[rk] = true; mergedRoutes.push(rk); }
      });
      var mergedStats = Object.create(null);
      SCENE_ARCHETYPES.forEach(function (sid) {
        var rs = remote.landmarkStats && remote.landmarkStats[sid];
        var ls = local.landmarkStats && local.landmarkStats[sid];
        if (!rs && !ls) return;
        var subjs = [], sSeen = Object.create(null);
        ((rs && rs.subjects) || []).concat((ls && ls.subjects) || []).forEach(function (sk) {
          if (sk && !sSeen[sk]) { sSeen[sk] = true; subjs.push(sk); }
        });
        mergedStats[sid] = {
          visits: Math.max((rs && rs.visits) || 0, (ls && ls.visits) || 0),
          bestPct: Math.max((rs && rs.bestPct) || 0, (ls && ls.bestPct) || 0),
          subjects: subjs
        };
      });
      var mergedProg = [], pSeen = Object.create(null);
      remote.progressEntries.concat(local.progressEntries).forEach(function (pe) {
        if (!pe || mergedProg.length >= MAX_PROGRESS_ENTRIES) return;
        var pk = (pe.session && pe.session.sessionId) ? ('s:' + pe.session.sessionId) : ([pe.date, pe.kind, pe.id, pe.subject, pe.firstTryPct].join('|'));
        if (pSeen[pk]) return;
        pSeen[pk] = true;
        mergedProg.push(pe);
      });
      var mergedStars = Object.create(null);
      Object.keys(local.smoothStars || {}).forEach(function (k) { mergedStars[k] = local.smoothStars[k]; });
      Object.keys(remote.smoothStars || {}).forEach(function (k) {
        mergedStars[k] = remote.smoothStars[k].map(function (star, i) { return star || !!(mergedStars[k] && mergedStars[k][i]); });
      });
      var mergedBookmarks = Object.create(null);
      Object.keys(local.bookBookmarks || {}).forEach(function (k) { mergedBookmarks[k] = local.bookBookmarks[k]; });
      Object.keys(remote.bookBookmarks || {}).forEach(function (k) { mergedBookmarks[k] = remote.bookBookmarks[k]; });
      var mergedReactions = Object.create(null);
      Object.keys(local.bookReactions || {}).forEach(function (k) { mergedReactions[k] = local.bookReactions[k]; });
      Object.keys(remote.bookReactions || {}).forEach(function (k) { mergedReactions[k] = remote.bookReactions[k]; });
      var mergedCozy = remote.dailyCozy || local.dailyCozy || null;
      if (remote.dailyCozy && local.dailyCozy) {
        if (remote.dailyCozy.date === local.dailyCozy.date) {
          mergedCozy = {
            date: remote.dailyCozy.date,
            trail: !!(remote.dailyCozy.trail || local.dailyCozy.trail),
            story: !!(remote.dailyCozy.story || local.dailyCozy.story),
            explore: !!(remote.dailyCozy.explore || local.dailyCozy.explore)
          };
        } else {
          mergedCozy = remote.dailyCozy.date >= local.dailyCozy.date ? remote.dailyCozy : local.dailyCozy;
        }
      }
      var mergedNeighbors = Object.create(null);
      Object.keys(local.neighbors || {}).concat(Object.keys(remote.neighbors || {})).forEach(function (vid) {
        if (mergedNeighbors[vid]) return;
        var ln = local.neighbors && local.neighbors[vid];
        var rn = remote.neighbors && remote.neighbors[vid];
        if (!ln) { mergedNeighbors[vid] = rn; return; }
        if (!rn) { mergedNeighbors[vid] = ln; return; }
        var stList = [], epSeen = Object.create(null);
        (rn.stories || []).concat(ln.stories || []).forEach(function (m) {
          if (m && !epSeen[m.episode] && stList.length < 3) { epSeen[m.episode] = true; stList.push(m); }
        });
        mergedNeighbors[vid] = {
          visits: Math.max(ln.visits || 0, rn.visits || 0),
          lastBranch: (rn.visits >= ln.visits ? rn.lastBranch : ln.lastBranch) || rn.lastBranch || ln.lastBranch || '',
          stories: stList
        };
      });
      var mergedGarden = [], gSeen = Object.create(null);
      remote.reviewGarden.concat(local.reviewGarden).forEach(function (c) {
        if (c && c.id && !gSeen[c.id] && mergedGarden.length < 20) { gSeen[c.id] = true; mergedGarden.push(c); }
      });
      var mergedSeasons = [], ssSeen = Object.create(null);
      (remote.seasonsSeen || []).concat(local.seasonsSeen || []).forEach(function (s) {
        if (s && !ssSeen[s]) { ssSeen[s] = true; mergedSeasons.push(s); }
      });
      var mergedCross = [], crSeen = Object.create(null);
      (remote.crossovers || []).concat(local.crossovers || []).forEach(function (c) {
        if (c && !crSeen[c]) { crSeen[c] = true; mergedCross.push(c); }
      });
      var mergedPostcards = [], pcSeen = Object.create(null);
      (remote.postcards || []).concat(local.postcards || []).forEach(function (p) {
        if (!p) return;
        var pk = typeof p === 'string' ? p : JSON.stringify(p);
        if (!pcSeen[pk]) { pcSeen[pk] = true; mergedPostcards.push(p); }
      });
      var mergedWeekly = Object.assign({}, local.weeklyLog || {});
      Object.keys(remote.weeklyLog || {}).forEach(function (k) {
        mergedWeekly[k] = Math.max(Number(mergedWeekly[k]) || 0, Number(remote.weeklyLog[k]) || 0);
      });
      var mergedMorph = [], mbSeen = Object.create(null);
      (Array.isArray(remote.morphBuilt) ? remote.morphBuilt : []).concat(Array.isArray(local.morphBuilt) ? local.morphBuilt : []).forEach(function (mid) {
        if (typeof mid === 'string' && !mbSeen[mid]) { mbSeen[mid] = true; mergedMorph.push(mid); }
      });
      var mergedRooms = {
        porch: !!((local.unlockedRooms && local.unlockedRooms.porch) || (remote.unlockedRooms && remote.unlockedRooms.porch)),
        observatory: !!((local.unlockedRooms && local.unlockedRooms.observatory) || (remote.unlockedRooms && remote.unlockedRooms.observatory))
      };
      var mergedLifeMastered = [], lmSeen = Object.create(null);
      (remote.lifetimeMasteredWords || []).concat(local.lifetimeMasteredWords || []).forEach(function (w) {
        var wk = String(w || '').toLowerCase();
        if (w && !lmSeen[wk] && mergedLifeMastered.length < 500) { lmSeen[wk] = true; mergedLifeMastered.push(w); }
      });
      var mergedLifeSubjects = [], lsuSeen = Object.create(null);
      (remote.lifetimeSubjects || []).concat(local.lifetimeSubjects || []).forEach(function (s) {
        if (s && !lsuSeen[s]) { lsuSeen[s] = true; mergedLifeSubjects.push(s); }
      });
      var mergedLifeVisitors = [], lviSeen = Object.create(null);
      (remote.lifetimeVisitors || []).concat(local.lifetimeVisitors || []).forEach(function (v) {
        if (v && !lviSeen[v]) { lviSeen[v] = true; mergedLifeVisitors.push(v); }
      });
      var mergedBadgeIds = [], biSeen = Object.create(null);
      (remote.earnedBadgeIds || []).concat(local.earnedBadgeIds || []).forEach(function (id) {
        if (id && !biSeen[id]) { biSeen[id] = true; mergedBadgeIds.push(id); }
      });
      var mergedBranches = [], brSeen = Object.create(null);
      (remote.branchHistory || []).concat(local.branchHistory || []).forEach(function (bid) {
        if (bid && !brSeen[bid] && mergedBranches.length < 12) { brSeen[bid] = true; mergedBranches.push(bid); }
      });
      var mergedZines = [], mzSeen = Object.create(null);
      (remote.zines || []).concat(local.zines || []).forEach(function (z) {
        var nz = normalizeZineEntry(z);
        if (nz && !mzSeen[nz.id] && mergedZines.length < MAX_ZINES) { mzSeen[nz.id] = true; mergedZines.push(nz); }
      });
      return normalizeCottageObj({
        placed: mergedPlaced,
        unlockedIds: mergedUnlocked,
        unlockedRooms: mergedRooms,
        lifetimeMasteredWords: mergedLifeMastered,
        lifetimeSubjects: mergedLifeSubjects,
        lifetimeVisitors: mergedLifeVisitors,
        earnedBadgeIds: mergedBadgeIds,
        day: Math.max(local.day, remote.day),
        log: mergedLog,
        companion: remote.companion,
        accessory: remote.accessory,
        wallPalette: remote.wallPalette,
        weatherPref: (remote.weatherPref && remote.weatherPref !== 'auto') ? remote.weatherPref : (local.weatherPref || 'auto'),
        seasonPref: remote.seasonPref || local.seasonPref,
        seasonsSeen: mergedSeasons,
        crossovers: mergedCross,
        postcards: mergedPostcards,
        morphBuilt: mergedMorph,
        festivalVisited: !!(local.festivalVisited || remote.festivalVisited),
        lastRoute: remote.lastRoute.length ? remote.lastRoute : local.lastRoute,
        dimmedIds: remote.dimmedIds,
        memories: mergedMemories,
        completedStories: mergedStories,
        visitedStops: mergedVisits,
        completedRoutes: mergedRoutes,
        landmarkStats: mergedStats,
        progressEntries: mergedProg,
        smoothStars: mergedStars,
        readingPackets: (remote.readingPackets || []).concat(local.readingPackets || []),
        retoldPassages: (remote.retoldPassages || []).concat(local.retoldPassages || []),
        fluencyChecks: (remote.fluencyChecks || []).concat(local.fluencyChecks || []).filter(function (check, i, checks) {
          return checks.findIndex(function (other) {
            return check.passageId === other.passageId && check.date === other.date && check.attempt === other.attempt &&
              check.elapsedSec === other.elapsedSec && check.wordsRead === other.wordsRead;
          }) === i;
        }).sort(function (a, b) { return b.date.localeCompare(a.date) || b.attempt - a.attempt; }),
        bookBookmarks: mergedBookmarks,
        bookReactions: mergedReactions,
        trailGoal: remote.trailGoal || local.trailGoal || '',
        moodCheckIn: remote.moodCheckIn || local.moodCheckIn || '',
        homeFocused: !!(remote.homeFocused || local.homeFocused),
        welcomeDismissed: !!(remote.welcomeDismissed || local.welcomeDismissed),
        dailyCozy: mergedCozy,
        branchHistory: mergedBranches,
        zines: mergedZines,
        neighbors: mergedNeighbors,
        reviewGarden: mergedGarden,
        storyGarden: mergeStoryGardens(local.storyGarden, remote.storyGarden),
        earned: local.earned || remote.earned || null,
        activeSeconds: Math.max(Number(local.activeSeconds) || 0, Number(remote.activeSeconds) || 0),
        weeklyLog: mergedWeekly
      });
    }
    function reconcilePendingCottageSync() {
      if (!pendingCottageSync || profile === null) return false;
      cottage = mergeCottageStatesForSync(cottage, loadCottageState(storage));
      activeCompanionAccessory = ACCESSORY_BY_ID[cottage.accessory] ? cottage.accessory : 'none';
      dimmedItems = dimmedMapFromIds(cottage.dimmedIds);
      clampActiveRoomForCottage();
      pendingCottageSync = false;
      return true;
    }
    function applyCottageSync() {
      var prevCompanion = cottage.companion;
      cottage = loadCottageState(storage);
      recoverEarnedTrail();
      if (cottage.companion !== prevCompanion) { companionQuipText = ''; companionQuipIdx = -1; }
      activeCompanionAccessory = ACCESSORY_BY_ID[cottage.accessory] ? cottage.accessory : 'none';
      dimmedItems = dimmedMapFromIds(cottage.dimmedIds);
      clampActiveRoomForCottage();
      selectedPlaqueZone = ''; itemNoteId = ''; itemNoteText = ''; justPlacedZoneId = ''; unlockCelebration = null;
      run = createStoryRun(Object.assign({}, currentConfig, { unlockedIds: cottage.unlockedIds, unlockedRooms: cottage.unlockedRooms, previousRoute: cottage.lastRoute }));
      pendingCottageSync = false;
    }
    function restoreCottage(restored) {
      clearRunHistory(); view = 'cottage'; pendingCottageSync = false;
      cottage = restored; saveProfile();
      activeCompanionAccessory = ACCESSORY_BY_ID[cottage.accessory] ? cottage.accessory : 'none';
      activeRoom = 'cottage'; inInterlude = false; pendingItemId = ''; pendingMeta = null;
      selectedPlaqueZone = ''; showJournal = false; showAlbum = false;
      companionQuipText = ''; unlockCelebration = null; justPlacedZoneId = '';
      visitorTipVisible = false; clockNoteText = ''; hotspotNoteId = ''; showPostcardPreview = false;
      itemNoteText = ''; itemNoteId = ''; dimmedItems = dimmedMapFromIds(cottage.dimmedIds);
      journalFilter = 'all'; journalQuery = ''; albumFilter = 'all'; selectedFriendId = ''; selectedBadgeId = '';
      run = createStoryRun(Object.assign({}, currentConfig, { unlockedIds: cottage.unlockedIds, unlockedRooms: cottage.unlockedRooms, previousRoute: cottage.lastRoute }));
      recoverEarnedTrail();
    }
    function onCottageStorage(ev) {
      if (profile === null || !ev) return;
      if (ev.key === pauseKey + profile || ev.key === null) {
        pauses = readPauses();
        if (ev.key !== null) { if (view === 'cottage' && !closePractice) render(); return; }
      }
      if (ev.key !== STORE_KEY + profile && ev.key !== null) return;
      if (view === 'cottage' && !pendingItemId && !inInterlude) {
        applyCottageSync();
        // A normal save in another tab should not close the reading or the log
        // confirmation. Explicit resets and removals still refresh the whole view.
        if (ev.key !== null && ev.newValue !== null && closePractice &&
            rootEl.querySelector('dialog[data-st-reading-packet], dialog [data-st-bookmark-file]')) {
          if (syncOpenPacket) syncOpenPacket();
          readingChangedDuringDialog = true;
          return;
        }
        render();
      } else {
        pendingCottageSync = true;
      }
    }
    function onUdlStorage(ev) {
      if (profile === null || !ev || (ev.key !== UDL_STORE_KEY + profile && ev.key !== null)) return;
      var prevVowelTint = !!udl.vowelTint;
      var prevCpaFade = !!udl.cpaFade;
      var prevSwitchScan = !!udl.switchScan;
      var prevScanSpeed = normalizeScanSpeed(udl.scanSpeedMs);
      udl = loadUdlPrefs(storage, initMotion, defaultUdl);
      applyUdlAttrs();
      syncAutoWord();
      if (!udl.readAloud) stopKokoroVoice(win);
      var hudBtns = topBar.querySelectorAll('[data-st-udl]');
      if (hudBtns.length) {
        var curR = resolveAudioRate(udl);
        var curF = normalizeReadFont(udl.readFont);
        var curScanMs = normalizeScanSpeed(udl.scanSpeedMs);
        Array.prototype.forEach.call(hudBtns, function (b) {
          var k = b.getAttribute('data-st-udl');
          if (!k || k === 'slowAudio') return;
          if (Object.prototype.hasOwnProperty.call(udl, k)) b.setAttribute('aria-pressed', udl[k] ? 'true' : 'false');
        });
        Array.prototype.forEach.call(topBar.querySelectorAll('[data-st-rate]'), function (rb) {
          rb.setAttribute('aria-pressed', Number(rb.getAttribute('data-st-rate')) === curR ? 'true' : 'false');
        });
        Array.prototype.forEach.call(topBar.querySelectorAll('[data-st-font-choice]'), function (fb) {
          fb.setAttribute('aria-pressed', fb.getAttribute('data-st-font-choice') === curF ? 'true' : 'false');
        });
        var speedEl = topBar.querySelector('[data-st-scan-speed]');
        if (speedEl) {
          speedEl.setAttribute('data-st-scan-speed', String(curScanMs));
          speedEl.textContent = 'Scan speed: ' + (curScanMs / 1000).toFixed(1) + 's';
        }
        var moreSummaryEl = topBar.querySelector('[data-st-hud-more="1"]');
        if (moreSummaryEl) {
          var activeCount = ['calm', 'reducedMotion', 'largePrint', 'textSpacing', 'duskMode', 'boardView', 'focusGuide', 'vowelTint', 'cpaFade', 'switchScan']
            .filter(function (k) { return !!udl[k]; }).length
            + (curR !== 1 ? 1 : 0)
            + (curF !== 'sans' ? 1 : 0);
          moreSummaryEl.textContent = activeCount ? ('Display & pace (' + activeCount + ')') : 'Display & pace';
          moreSummaryEl.setAttribute('data-st-active-count', String(activeCount));
        }
      } else {
        renderHud();
      }
      if ((prevVowelTint !== !!udl.vowelTint || prevCpaFade !== !!udl.cpaFade) && view === 'trail' && !solved && !inInterlude) renderTrail();
      if (prevSwitchScan !== !!udl.switchScan || prevScanSpeed !== normalizeScanSpeed(udl.scanSpeedMs)) syncSwitchScan();
      if (typeof options.onUdlChange === 'function') options.onUdlChange(normalizeUdlPrefs(udl, initMotion));
    }
    function trackAccess(ev) {
      if (view !== 'trail' || solved || inInterlude || !ev.target || !ev.target.closest) return;
      if (ev.target.closest('.st-audio-btn,[data-st-phoneme-tile]')) { trialAudioUsed = true; savePause(); }
    }
    stage.addEventListener('click', trackAccess, true);
    doc.addEventListener('visibilitychange', watchVisibility);
    if (win && win.addEventListener) win.addEventListener('pagehide', savePause);
    rootEl.addEventListener('keydown', onRootKeyDown);
    if (doc && typeof doc.addEventListener === 'function') {
      doc.addEventListener('keydown', onDocKeyDown);
      doc.addEventListener('click', onDocOutsideClick);
    }
    if (win && typeof win.addEventListener === 'function') {
      win.addEventListener('storage', onUdlStorage);
      win.addEventListener('storage', onCottageStorage);
      win.addEventListener('alloflow:udl-change', syncQuietAudio);
    }
    recoverEarnedTrail();
    render();
    // A book cover in a local classroom kit can open the assigned book or
    // shelf. Direct file opens keep the cottage. No audio starts on arrival.
    if (options.offlineStudent && win && win.location && win.location.hash==='#sound-stories') {
      var bookDoor=container.querySelector('[data-st-action="sound-stories"]');
      if (bookDoor) bookDoor.click();
    }

    return {
      updateConfig: changeLesson,
      previewReadingPacket: function (opener, key, simple) {
        if (!options.offlineStudent && readingPacketIds(key).length) openListeningRoom(opener, null, key, simple);
      },
      // Comfort changes are independent of the teacher's assignment. Never
      // restart a question or replace the student's choice of setting.
      setHomeLanguage: function (code) {
        var lang = Object.prototype.hasOwnProperty.call(HOME_ENCOURAGEMENT, code) ? code : '';
        if (currentConfig.homeLang === lang && run.homeLang === lang) return;
        currentConfig.homeLang = run.homeLang = lang;
        if (view === 'trail') pauseId = lessonIdentity(run);
        bilingualNote = '';
        render();
      },
      startTrail: startTrail,
      importResultJson: function (rawText) {
        var res = importPacketResultToCottage(rawText, cottage); if (!res.ok) return res;
        clearRunHistory();
        pendingItemId = res.item.id; pendingMeta = { words: res.words, title: res.title, seed: res.seed, firstTryPct: null };
        activeRoom = res.item.room || 'cottage'; view = 'cottage'; inInterlude = false; selectedPlaqueZone = ''; pipPose = 'cheering'; maybeChime('complete');
        announce('Imported ' + res.title + '! Earned ' + res.item.name + '.'); render(); return res;
      },
      exportBackupJson: function () { return JSON.stringify(exportCottageBackup(cottage)); },
      importBackupJson: function (rawText) {
        var res = importCottageBackup(rawText); if (!res.ok) return res;
        restoreCottage(res.cottage);
        announce('Restored cottage backup (Day ' + cottage.day + ').'); render(); return res;
      },
      getCottageState: function () { return normalizeCottageObj(cottage); },
      getUdlPrefs: function () { return normalizeUdlPrefs(udl, initMotion); },
      setUdlPrefs: function (patch) {
        if (!patch || typeof patch !== 'object') return normalizeUdlPrefs(udl, initMotion);
        var prevVowelTint = !!udl.vowelTint;
        var prevCpaFade = !!udl.cpaFade;
        var prevSwitchScan = !!udl.switchScan;
        var prevScanSpeed = normalizeScanSpeed(udl.scanSpeedMs);
        var merged = Object.assign({}, udl, patch);
        if (typeof patch.audioRate === 'number' && VALID_AUDIO_RATES.indexOf(patch.audioRate) >= 0) {
          merged.audioRate = patch.audioRate;
          merged.slowAudio = patch.audioRate < 1;
        } else if (typeof patch.slowAudio === 'boolean') {
          merged.audioRate = patch.slowAudio ? 0.8 : 1;
        }
        udl = normalizeUdlPrefs(merged, initMotion);
        saveUdlPrefs(storage, udl);
        applyUdlAttrs();
        renderHud();
        if ((prevVowelTint !== !!udl.vowelTint || prevCpaFade !== !!udl.cpaFade) && view === 'trail' && !solved && !inInterlude) renderTrail();
        if (prevSwitchScan !== !!udl.switchScan || prevScanSpeed !== normalizeScanSpeed(udl.scanSpeedMs)) syncSwitchScan();
        if (typeof options.onUdlChange === 'function') options.onUdlChange(normalizeUdlPrefs(udl, initMotion));
        return normalizeUdlPrefs(udl, initMotion);
      },
      getCurrentConfig: function () { return Object.assign({}, currentConfig); },
      previewWorldStudio: function (world,opener) { return openWorldStudio(opener,world,null,true); },
      openStorySetting: function (id) {
        if ((id!=='village' && !trailWorld(id)) || closePractice || view!=='cottage' ||
            pendingItemId || pauses.some(matchingPause) || run.plan.custom) return false;
        placesExpanded=false;
        chooseSetting(id);
        return true;
      },
      openReadTogether: function (id,opener) {
        if (!trailWorld(id) || closePractice || (!opener && (view!=='cottage' || run.plan.custom || run.adventure.retell))) return false;
        if (!opener && !pendingItemId && !pauses.some(matchingPause)) chooseSetting(id);
        return readTogether(id,opener || stage.querySelector('[data-st-action="resume-trail"],[data-st-action="place-pending"],[data-st-action="start-trail"]'));
      },
      openPostcardActivity: function (id, matchPreview) {
        if (!trailWorld(id) || closePractice || view !== 'cottage') return false;
        // An explicit activity link can leave its matching picture selected.
        // Always preserve an authored story, saved place or pending ending.
        var here=pauses.some(matchingPause);
        if (matchPreview && !pendingItemId && !here && !run.plan.custom) chooseSetting(id);
        var from=stage.querySelector('[data-st-action="resume-trail"],[data-st-action="place-pending"]');
        if (!from && run.adventure.world===id) from=stage.querySelector('[data-st-action="make-start"]');
        if (!from) {
          var choice=stage.querySelector('[data-st-setting][aria-pressed="true"]');
          from=choice && choice.offsetWidth ? choice : stage.querySelector('.st-places-toggle');
        }
        return openWorldStudio(from,id);
      },
      getCurrentRun: function () { return run; },
      getLastResult: function () { return lastResult; },
      getPostcardHtml: function () { return buildCottagePostcardHtml(cottage, completedRun || cottage.log[0] || null, doc, dimmedItems); },
      getWorksheetHtml: function () { return buildTrailWorksheetHtml(run, cottage, doc); },
      getFamilyCardHtml: function () { return buildFamilyCardHtml(run, cottage); },
      getWeekStripHtml: function () { return buildWeekStripHtml(currentConfig, cottage); },
      getCertificateHtml: function () { return buildCertificateHtml(cottage, completedRun || run || cottage.log[0] || null, doc); },
      getScrapbookHtml: function () { return buildPrintableScrapbookHtml(cottage, doc, { weather: activeWeather(), homeLang: currentConfig.homeLang }); },
      getRetellZineHtml: function (optZine) {
        var targetZine = optZine || (Array.isArray(cottage.zines) && cottage.zines[0]) || {
          id: 'zine-default',
          day: cottage.day,
          title: run.title || 'My Picture-Tile Zine',
          panels: ZINE_STAGE_NAMES.map(function (stName, pi) {
            return { stage: stName, stamp: ZINE_DEFAULT_STAMPS[pi], words: (Array.isArray(run.words) ? run.words : []).slice(pi * 2, pi * 2 + 2) };
          })
        };
        return buildPrintableRetellZineHtml(targetZine, doc);
      },
      getFlashcardsHtml: function () { return buildPrintableFlashcardsHtml(run, doc, { homeLang: currentConfig.homeLang }); },
      getBingoHtml: function () { return buildPrintableBingoHtml(run, doc, { homeLang: currentConfig.homeLang }); },
      getWordSearchHtml: function () { return buildPrintableWordSearchHtml(run, doc, { homeLang: currentConfig.homeLang }); },
      getStationPackHtml: function () { return buildPrintableStationPackHtml(run, doc, { homeLang: currentConfig.homeLang }); },
      getValleyPassportHtml: function () { return buildValleyPassportHtml(cottage, completedRun || run, doc, { weather: activeWeather(), islandTotals: getIslandTotals(), chapter: getCottageChapter(cottage), badges: getEarnedStoryBadges(cottage) }); },
      resetCottage: function () { clearRunHistory(); pauses = []; writePauses(); view = 'cottage'; pendingCottageSync = false; cottage = normalizeCottageObj(null); activeCompanionAccessory = 'none'; saveProfile(); activeRoom = 'cottage'; inInterlude = false; pendingItemId = ''; pendingMeta = null; selectedPlaqueZone = ''; showJournal = false; showAlbum = false; companionQuipText = ''; unlockCelebration = null; justPlacedZoneId = ''; visitorTipVisible = false; clockNoteText = ''; hotspotNoteId = ''; showPostcardPreview = false; itemNoteText = ''; itemNoteId = ''; dimmedItems = Object.create(null); journalFilter = 'all'; journalQuery = ''; selectedFriendId = ''; selectedBadgeId = ''; lastSummary = null; run = createStoryRun(Object.assign({}, currentConfig, { unlockedIds: [] })); render(); },
      destroy: function () {
        stopSwitchScan(false);
        stopCalmBreath();
        if (closePractice) closePractice();
        stopKokoroVoice(win);
        if (win) win.__stDefaultAudioRate = 1;
        stopFlight();
        savePause();
        stage.removeEventListener('click', trackAccess, true);
        doc.removeEventListener('visibilitychange', watchVisibility);
        if (win && win.removeEventListener) win.removeEventListener('pagehide', savePause);
        rootEl.removeEventListener('keydown', onRootKeyDown);
        if (doc && typeof doc.removeEventListener === 'function') {
          doc.removeEventListener('keydown', onDocKeyDown);
          doc.removeEventListener('click', onDocOutsideClick);
        }
        if (win && typeof win.removeEventListener === 'function') {
          win.removeEventListener('storage', onUdlStorage);
          win.removeEventListener('storage', onCottageStorage);
          win.removeEventListener('alloflow:udl-change', syncQuietAudio);
        }
      }
    };
  }

  var api = {
    trailReadout: trailReadout,
    resolveStoryPlan: resolveStoryPlan, shareAdventure: shareAdventure,
    trailWorld: trailWorld, storySettings: storySettings, buildWorldScene: buildWorldScene, trailPrompt: trailPrompt,
    studioActivity: function (id) {
      var s=trailWorld(id) && WORLD_STUDIOS[id];
      return s ? {action:s.action,task:s.task,example:s.example} : null;
    },
    buildVillageScene: buildVillageScene, villageLesson: villageLesson, villageMenu: villageMenu, villageTask: villageTask,
    villageWordSection: villageWordSection, villageWordClip: villageWordClip, villageVoiceMap: villageVoiceMap,
    trailClock: trailClock, clockList: clockList,
    harborVocabulary: harborVocabulary,
    trailFraction: trailFraction, fractionList: fractionList,
    MAX_BACKUP_BYTES: MAX_BACKUP_BYTES,
    normalizeAdventure: normalizeAdventure, lessonSupport: lessonSupport,
    STORE_KEY: STORE_KEY, UDL_STORE_KEY: UDL_STORE_KEY, STOP1_IDS: STOP1_IDS, STOP2_IDS: STOP2_IDS, STOP3_IDS: STOP3_IDS,
    PATHWAY_CYCLE: PATHWAY_CYCLE, PATHWAY_NAMES: PATHWAY_NAMES, getPathwayName: getPathwayName, SCENE_ARCHETYPES: SCENE_ARCHETYPES, SCENE_SHORT_LABELS: SCENE_SHORT_LABELS,
    LANDMARK_LORE: LANDMARK_LORE, FORK_PROMPTS: FORK_PROMPTS, normalizeRouteKey: normalizeRouteKey,
    stop3Noun: stop3Noun, stop3Copy: stop3Copy, BIOME_ACTIVITY_TITLES: BIOME_ACTIVITY_TITLES,
    STORY_BRANCH_CHOICES: STORY_BRANCH_CHOICES, COMPANION_BIOME_NOTES: COMPANION_BIOME_NOTES, BIOME_REWARD_AFFINITY: BIOME_REWARD_AFFINITY,
    normalizeLandmarkStats: normalizeLandmarkStats, landmarkStarTier: landmarkStarTier, computeNextAdventureSuggestion: computeNextAdventureSuggestion,
    COMPANIONS: COMPANIONS, COMPANION_ACCESSORIES: COMPANION_ACCESSORIES, WALL_PALETTES: WALL_PALETTES,
    HOME_ENCOURAGEMENT: HOME_ENCOURAGEMENT, WEATHER_MOODS: WEATHER_MOODS, VALLEY_WEATHER_CHOICES: VALLEY_WEATHER_CHOICES, getEffectiveValleyWeather: getEffectiveValleyWeather, VILLAGE_VISITORS: VILLAGE_VISITORS,
    COTTAGE_CHAPTERS: COTTAGE_CHAPTERS, getCottageChapter: getCottageChapter, getVisitorEpisode: getVisitorEpisode, getVisitorKeepsakeNote: getVisitorKeepsakeNote, ITEM_INTERACTIONS: ITEM_INTERACTIONS, TRAIL_BOOKS: TRAIL_BOOKS, STORY_MOMENTS: STORY_MOMENTS, storyTokens: storyTokens, narrationScripts: narrationScripts,
    storyChoice: storyChoice, storyTitle: function (id) { return storyChoice(id) ? TRAIL_STORIES[id].title : ''; },
    listeningTask: listeningTask, listeningChoice: listeningChoice, listeningIds: listeningIds, isMultiPassageBundle: isMultiPassageBundle, listeningBundleLabel: listeningBundleLabel, listeningBundleKind: listeningBundleKind,
    MAX_PACKET_READS: MAX_PACKET_READS, STORY_PACKET_STARTERS: STORY_PACKET_STARTERS, PACKET_DIRECTIONS: PACKET_DIRECTIONS, readingPacketIds: readingPacketIds,
    READING_SKILLS: READING_SKILLS, READING_PAIRS: READING_PAIRS,
    readingPacketChoice: readingPacketChoice, readingPacketPlan: readingPacketPlan, readingUnit: readingUnit,
    packetClue: packetClue, packetResponseLines: packetResponseLines,
    passageWordCount: passageWordCount, packetPrintedWords: packetPrintedWords, packetWordsReady: packetWordsReady,
    buildReadingLogHtml: buildReadingLogHtml, readingPacketProgress: readingPacketProgress,
    inspectCustomPassageText: inspectCustomPassageText,
    ALL_MATH_IDS: ALL_MATH_IDS, MATH_COMBINE_IDS: MATH_COMBINE_IDS, MATH_CHANGE_IDS: MATH_CHANGE_IDS, MATH_COMPARE_IDS: MATH_COMPARE_IDS, MATH_EQUAL_IDS: MATH_EQUAL_IDS, MATH_MULTISTEP_IDS: MATH_MULTISTEP_IDS, ALL_SENTENCE_IDS: ALL_SENTENCE_IDS, SENTENCE_EVIDENCE_IDS: SENTENCE_EVIDENCE_IDS,
    VILLAGE_SEASONS: VILLAGE_SEASONS, SEASON_GREETINGS: SEASON_GREETINGS, getActiveSeason: getActiveSeason, appendSeasonalRoomDecor: appendSeasonalRoomDecor, CROSSOVER_QUESTS: CROSSOVER_QUESTS, MORPH_BENCH_ITEMS: MORPH_BENCH_ITEMS, LANTERN_FESTIVAL_WISHES: LANTERN_FESTIVAL_WISHES, formatWordWithSyllableDots: formatWordWithSyllableDots, formatSentenceWithSyllableDots: formatSentenceWithSyllableDots, summarizeClassBackups: summarizeClassBackups, buildClassRollupHtml: buildClassRollupHtml, buildBilingualCaregiverNoteHtml: buildBilingualCaregiverNoteHtml, buildPrintableZineHtml: buildPrintableZineHtml, buildPrintableTrailPostcardHtml: buildPrintableTrailPostcardHtml, buildPrintableMyTrailBookHtml: buildPrintableMyTrailBookHtml,
    buildPrintableMathPackHtml: buildPrintableMathPackHtml, buildPrintableSentencePackHtml: buildPrintableSentencePackHtml, buildPrintableListeningPackHtml: buildPrintableListeningPackHtml, buildPrintableFlashcardsHtml: buildPrintableFlashcardsHtml, buildPrintableBingoHtml: buildPrintableBingoHtml, buildPrintableWordSearchHtml: buildPrintableWordSearchHtml, buildPrintableStationPackHtml: buildPrintableStationPackHtml,
    RECORDED_READ_IDS: RECORDED_READ_IDS, MINIBOOK_READS: MINIBOOK_READS, adoptMinibookReads: adoptMinibookReads, minibookRecording: minibookRecording, minibookTiming: minibookTiming, SIMPLE_READ_SENTENCES: SIMPLE_READ_SENTENCES, FLUENT_READ_IDS: FLUENT_READ_IDS, CUSTOM_READ_IDS: CUSTOM_READ_IDS, MAX_CUSTOM_PASSAGES: MAX_CUSTOM_PASSAGES, isCustomReadId: isCustomReadId, READ_PASSAGE_META: READ_PASSAGE_META, VALID_PASSAGE_SCENES: VALID_PASSAGE_SCENES, SCENE_LABELS: SCENE_LABELS, SCENE_BEAT_LABELS: SCENE_BEAT_LABELS, SENTENCE_TOPIC_MAP: SENTENCE_TOPIC_MAP, buildMathStoryScene: buildMathStoryScene, attachMathSceneBarSync: attachMathSceneBarSync,
    P9_STUDIO_COPY: P9_STUDIO_COPY, getScenePreviewDescription: getScenePreviewDescription, PREVIEW_SCENE_META: PREVIEW_SCENE_META, createLiveScenePreviewController: createLiveScenePreviewController, buildSoundSwapArrowSvg: buildSoundSwapArrowSvg, buildPrintableSoundStoryHtml: buildPrintableSoundStoryHtml, buildPrintSoundStoryButton: buildPrintSoundStoryButton,
    P10_STUDIO_COPY: P10_STUDIO_COPY, formatBilingualReadingCue: formatBilingualReadingCue, buildPrintableBilingualHtml: buildPrintableBilingualHtml, buildBilingualReadTogetherCue: buildBilingualReadTogetherCue, buildMyProgressResultsBundle: buildMyProgressResultsBundle, renderEchoPhraseGroups: renderEchoPhraseGroups, buildEchoWordHelpAndKaraoke: buildEchoWordHelpAndKaraoke, buildWorldMapReadingSummaryCard: buildWorldMapReadingSummaryCard, buildWorldMapPortfolioShortcutBtn: buildWorldMapPortfolioShortcutBtn,
    P11_STUDIO_COPY: P11_STUDIO_COPY, formatAnthologyButtonLabel: formatAnthologyButtonLabel, getAnthologyPackTitle: getAnthologyPackTitle, formatBookStepAnnouncement: formatBookStepAnnouncement, buildPrintableAnthologyHtml: buildPrintableAnthologyHtml, buildPrintAnthologyButton: buildPrintAnthologyButton, buildStorybookStepper: buildStorybookStepper, countSmoothStars: countSmoothStars, applyLivingPorchAccents: applyLivingPorchAccents, applyAmbientBookAccents: applyAmbientBookAccents,
    P12_STUDIO_COPY: P12_STUDIO_COPY, formatSoundStepAnnouncement: formatSoundStepAnnouncement, resolveKaraokeTokenAtTime: resolveKaraokeTokenAtTime, buildSoundStoryStepper: buildSoundStoryStepper, applyAmbientSoundSceneAccents: applyAmbientSoundSceneAccents, buildShortcutsKeyIconSvg: buildShortcutsKeyIconSvg, buildPrintableBookPackHtml: buildPrintableBookPackHtml, buildPrintableSoundPackHtml: buildPrintableSoundPackHtml, buildShortcutsGuideContent: buildShortcutsGuideContent,
    renderKaraokeSentenceContent: renderKaraokeSentenceContent, highlightKaraokeToken: highlightKaraokeToken, clearKaraokeHighlights: clearKaraokeHighlights,
    COMPANION_LINE_KEYS: COMPANION_LINE_KEYS,
    COMPANION_WEATHER_QUIPS: COMPANION_WEATHER_QUIPS, getCompanionWeatherQuip: getCompanionWeatherQuip, UDL_STUDIO_COPY: UDL_STUDIO_COPY, STORY_GLOSSARY: STORY_GLOSSARY, STORY_GLOSSARY_AUDIO_LINES: STORY_GLOSSARY_AUDIO_LINES, getStoryGlossaryAudioKey: getStoryGlossaryAudioKey, lookupStoryGlossaryEntry: lookupStoryGlossaryEntry, collectPassageGlossaryEntries: collectPassageGlossaryEntries, buildPrintablePassageHtml: buildPrintablePassageHtml,
    buildPrintableStorybookHtml: buildPrintableStorybookHtml, buildPrintableProgressReportHtml: buildPrintableProgressReportHtml, buildPrintableMathStoryHtml: buildPrintableMathStoryHtml, buildPrintableSentenceHtml: buildPrintableSentenceHtml,
    summarizeLongitudinalProgress: summarizeLongitudinalProgress, appendProgressEntry: appendProgressEntry, computeDailyCozyGoals: computeDailyCozyGoals, markDailyCozyGoal: markDailyCozyGoal,
    isCryptoAvailable: isCryptoAvailable, hashPasscode: hashPasscode, verifyPasscode: verifyPasscode, encryptProgressBackup: encryptProgressBackup, decryptProgressBackup: decryptProgressBackup,
    loadPasscodeLock: loadPasscodeLock, savePasscodeLock: savePasscodeLock, clearPasscodeLock: clearPasscodeLock,
    loadSavedCustomPassages: loadSavedCustomPassages, saveCustomPassageToLibrary: saveCustomPassageToLibrary, deleteSavedCustomPassage: deleteSavedCustomPassage, exportCustomLibraryJson: exportCustomLibraryJson, importCustomLibraryJson: importCustomLibraryJson,
    buildGrowthSparkbarsSvg: buildGrowthSparkbarsSvg, buildSmoothStarSvg: buildSmoothStarSvg, buildPortfolioBadgeSvg: buildPortfolioBadgeSvg,
    SMOOTH_READING_STARS_COPY: SMOOTH_READING_STARS_COPY, PORTFOLIO_COPY: PORTFOLIO_COPY, CUSTOM_LIBRARY_COPY: CUSTOM_LIBRARY_COPY,
    sanitizeCustomPassage: sanitizeCustomPassage, sanitizeCustomPassagesList: sanitizeCustomPassagesList, buildCustomPassageTask: buildCustomPassageTask, buildCustomPassageTasks: buildCustomPassageTasks, passageSentencesOf: passageSentencesOf, collectStandalonePassageTokens: collectStandalonePassageTokens, animateReadingFrame: animateReadingFrame,
    fillListeningOptions: fillListeningOptions, listeningQuestionScripts: listeningQuestionScripts, LISTENING_TASKS: LISTENING_TASKS, LISTENING_TEXT: LISTENING_TEXT, LISTENING_EXT_MATH_SENT_LINES: LISTENING_EXT_MATH_SENT_LINES, LISTENING_EXT_QUESTION_LINES: LISTENING_EXT_QUESTION_LINES, STRATEGY_TIP_AUDIO_LINES: STRATEGY_TIP_AUDIO_LINES, resolveStrategyTipKey: resolveStrategyTipKey, MORPHEME_GLOSSES: MORPHEME_GLOSSES, lookupMorphemeGloss: lookupMorphemeGloss, MORPHEME_AUDIO_LINES: MORPHEME_AUDIO_LINES, getMorphemeAudioKey: getMorphemeAudioKey, buildInteractiveMorphPartsEl: buildInteractiveMorphPartsEl, classifyMathStoryToken: classifyMathStoryToken, classifyReadingStoryToken: classifyReadingStoryToken, WORD_FAMILY_BANKS: WORD_FAMILY_BANKS, getWordFamilyFriends: getWordFamilyFriends, buildWordFamilyStripEl: buildWordFamilyStripEl, READING_STRATEGY_AUDIO_LINES: READING_STRATEGY_AUDIO_LINES, resolveReadingStrategyKey: resolveReadingStrategyKey, VOCAB_WORD_WEB: VOCAB_WORD_WEB, getVocabWordWeb: getVocabWordWeb, buildVocabWordWebEl: buildVocabWordWebEl, BOOK_BLURB_AUDIO_LINES: BOOK_BLURB_AUDIO_LINES, getBookBlurbAudioKey: getBookBlurbAudioKey, classifySyllableType: classifySyllableType, getWordSyllableAnalysis: getWordSyllableAnalysis, buildSyllableTypeStripEl: buildSyllableTypeStripEl, COTTAGE_GUIDE_AUDIO_LINES: COTTAGE_GUIDE_AUDIO_LINES, buildFactFamilyInfo: buildFactFamilyInfo, buildFactFamilyEl: buildFactFamilyEl, CHEER_MILESTONE_AUDIO_LINES: CHEER_MILESTONE_AUDIO_LINES, buildWordSortChallenge: buildWordSortChallenge, TOOL_COACH_AUDIO_LINES: TOOL_COACH_AUDIO_LINES, buildSentenceFrameChallenge: buildSentenceFrameChallenge, SYL_FAMILY_AUDIO_LINES: SYL_FAMILY_AUDIO_LINES, resolveWordFamilyAudioKey: resolveWordFamilyAudioKey, COGNATE_AUDIO_LINES: COGNATE_AUDIO_LINES, getCognateAudioKey: getCognateAudioKey, ARTICULATION_EXT_AUDIO_LINES: ARTICULATION_EXT_AUDIO_LINES, BADGE_GOAL_AUDIO_LINES: BADGE_GOAL_AUDIO_LINES,
    STORY_BADGES: STORY_BADGES, getEarnedStoryBadges: getEarnedStoryBadges, getNextBadgeMilestones: getNextBadgeMilestones, buildErrandStoryRecap: buildErrandStoryRecap, buildFieldDispatch: buildFieldDispatch,
    plantReview: plantReview, reviewChallenge: reviewChallenge, getReviewGardenSummary: getReviewGardenSummary, VOCAB_SCENARIOS: VOCAB_SCENARIOS, VOCAB_SCENARIOS_AUDIO_LINES: VOCAB_SCENARIOS_AUDIO_LINES, getVocabScenarioAudioKey: getVocabScenarioAudioKey, WORD_CLUES_AUDIO_LINES: WORD_CLUES_AUDIO_LINES, getWordClueAudioKey: getWordClueAudioKey,
    LIVING_VALLEY_AUDIO_LINES: LIVING_VALLEY_AUDIO_LINES, lookupLivingValleyContinuity: lookupLivingValleyContinuity, getLivingValleyContinuityLine: getLivingValleyContinuityLine, getNextShelfStory: getNextShelfStory, TRAIL_GOALS: TRAIL_GOALS, getTrailGoalMeta: getTrailGoalMeta, BOOK_REACTIONS: BOOK_REACTIONS, getBookReactionMeta: getBookReactionMeta,
    ZINE_STAMPS: ZINE_STAMPS, buildZineStampSvg: buildZineStampSvg, buildPrintableRetellZineHtml: buildPrintableRetellZineHtml,
    COTTAGE_ZONES: COTTAGE_ZONES, PORCH_ZONES: PORCH_ZONES, OBSERVATORY_ZONES: OBSERVATORY_ZONES, CRAFT_ITEMS: CRAFT_ITEMS,
    DEFAULT_PHONICS_WORDS: DEFAULT_PHONICS_WORDS, DEFAULT_MATH_FACTS: DEFAULT_MATH_FACTS, DEFAULT_VOCAB_ENTRIES: DEFAULT_VOCAB_ENTRIES, ACADEMIC_VOCAB_ENTRIES: ACADEMIC_VOCAB_ENTRIES, MORPH_VOCAB_ENTRIES: MORPH_VOCAB_ENTRIES, VOCAB_COGNATES: VOCAB_COGNATES, lookupVocabCognate: lookupVocabCognate, renderTintedText: renderTintedText, ARTICULATION_CUES: ARTICULATION_CUES, lookupArticulationCue: lookupArticulationCue, SOUND_WALL_GROUPS: SOUND_WALL_GROUPS, STRETCH_BREAK_STEPS: STRETCH_BREAK_STEPS, UDL_QUICK_PROFILES: UDL_QUICK_PROFILES, applyUdlQuickProfile: applyUdlQuickProfile, MOOD_CHECKIN_CHOICES: MOOD_CHECKIN_CHOICES, getMoodCheckInMeta: getMoodCheckInMeta, VILLAGE_STAMPS: VILLAGE_STAMPS, getStickerStampbookState: getStickerStampbookState, buildQuickStudyDeckItems: buildQuickStudyDeckItems, getCottageJournalSummary: getCottageJournalSummary, buildPrintableLearnerJournalHtml: buildPrintableLearnerJournalHtml, VALID_SCAN_SPEEDS: VALID_SCAN_SPEEDS,
    hashSeed: hashSeed, mulberry32: mulberry32, playChime: playChime, speakOfflineText: speakOfflineText,
    packetRecordingsReady: packetRecordingsReady,
    ensureKokoroVoices: ensureKokoroVoices, voiceClipsReady: voiceClipsReady, stopKokoroVoice: stopKokoroVoice, playRecordedAudioUri: playRecordedAudioUri, playKokoroSequence: playKokoroSequence,
    lookupKokoroWord: lookupKokoroWord, lookupKokoroPhonemes: lookupKokoroPhonemes, lookupKokoroPhonemeSteps: lookupKokoroPhonemeSteps, resolvePhonemeClips: resolvePhonemeClips, lookupKokoroCue: lookupKokoroCue, lookupVocabDef: lookupVocabDef, lookupVocabExample: lookupVocabExample, lookupWordSentence: lookupWordSentence, lookupMorphExplain: lookupMorphExplain,
    buildPhonicsClueInfo: buildPhonicsClueInfo, detectPhonicsPattern: detectPhonicsPattern, buildMathStrategyTip: buildMathStrategyTip, buildMathRetryCoach: buildMathRetryCoach, buildMathStoryJumpSteps: buildMathStoryJumpSteps, arraySplitPlan: arraySplitPlan, getWordSyllables: getWordSyllables, getMorphParts: getMorphParts, parseMathFact: parseMathFact, inspectRunScaffolds: inspectRunScaffolds, createStoryRun: createStoryRun,
    soundLabels: soundLabels, syllableSounds: syllableSounds, factWords: factWords, modelForTrial: modelForTrial, buildAdaptiveMicroModelInfo: buildAdaptiveMicroModelInfo, ROOT_VOCAB_ENTRIES: ROOT_VOCAB_ENTRIES, TRAIL_LINES: TRAIL_LINES, lessonItems: lessonItems,
    vocabularyReading: vocabularyReading, transferFor: transferFor, adventureTeachingNotes: adventureTeachingNotes, wordFamily: wordFamily, verbChange: verbChange,
    CLASSROOM_TOPICS: CLASSROOM_TOPICS,
    soundSwap: soundSwap, soundMove:soundMove, soundExample:bookSoundModel, storyEvidence:storyEvidence, storyChallenge: storyChallenge, soundPartners: soundPartners,
    echoSentence: echoSentence, echoClip: echoClip, readingFrame: readingFrame, coverLine: coverLine,
    buildSoundScene: buildSoundScene, storyActions: storyActions, SOUND_STORIES: SOUND_STORIES, soundBookChoice: soundBookChoice, soundBookIds: soundBookIds, soundStoryWords: soundStoryWords,
    hasRecording: function (word) { return soundTiles(word).length > 0; }, lessonMedia: lessonMedia, lessonRecordings: lessonRecordings,
    buildMinaHarborScene: buildMinaHarborScene,
    buildCharmSvg: buildCharmSvg, buildCompanionSvg: buildCompanionSvg, buildPipSvg: buildPipSvg, buildVisitorSvg: buildVisitorSvg, buildMathVisualSvg: buildMathVisualSvg, buildBridgeNumberLineSvg: buildBridgeNumberLineSvg,
    buildCottageSvg: buildCottageSvg, buildPorchSvg: buildPorchSvg, buildObservatorySvg: buildObservatorySvg, buildStargazerSkySvg: buildStargazerSkySvg, STORY_TRAIL_ICON_NAMES: STORY_TRAIL_ICON_NAMES, buildStoryTrailIconSvg: buildStoryTrailIconSvg, appendWeatherAtmosphereLayer: appendWeatherAtmosphereLayer, buildCompanionPortraitFrameSvg: buildCompanionPortraitFrameSvg, buildStopLandmarkCrestSvg: buildStopLandmarkCrestSvg, buildStorybookFlourishSvg: buildStorybookFlourishSvg, computeAdaptiveScaffoldPlan: computeAdaptiveScaffoldPlan, buildBonusStretchChallenge: buildBonusStretchChallenge, buildBadgeEmblemSvg: buildBadgeEmblemSvg, getPlainStopInstruction: getPlainStopInstruction, GARDEN_CROPS: GARDEN_CROPS, GARDEN_CRAFT_RECIPES: GARDEN_CRAFT_RECIPES, normalizeStoryGarden: normalizeStoryGarden, plantGardenSeed: plantGardenSeed, waterGardenAfterTrail: waterGardenAfterTrail, harvestGardenPlot: harvestGardenPlot, giftHarvestToNeighbor: giftHarvestToNeighbor, getVillageNotices: getVillageNotices, claimVillageNotice: claimVillageNotice, craftGardenKeepsake: craftGardenKeepsake, getStoryGardenReadyCounts: getStoryGardenReadyCounts, GARDEN_AUDIO_LINES: GARDEN_AUDIO_LINES, NEXT_SKILL_PATHWAY: NEXT_SKILL_PATHWAY, computeNextSkillSuggestion: computeNextSkillSuggestion, computeWordKaraokeSchedule: computeWordKaraokeSchedule, buildSoundBoxesEl: buildSoundBoxesEl, isPassagesExtReadId: isPassagesExtReadId, PASSAGES_EXT_GLOSSARY_KEYS: PASSAGES_EXT_GLOSSARY_KEYS, listeningExtQuestionScriptsForTask: listeningExtQuestionScriptsForTask, rewardGardenFromFluency: rewardGardenFromFluency, FLUENCY_RUBRIC_ITEMS: FLUENCY_RUBRIC_ITEMS, computeFluencyPaceBand: computeFluencyPaceBand, normalizeFluencyChecks: normalizeFluencyChecks, recordFluencyCheck: recordFluencyCheck, normalizeRetoldPassages: normalizeRetoldPassages, markPassageRetold: markPassageRetold, buildShelfMasterySummary: buildShelfMasterySummary, buildGardenPlotSvg: buildGardenPlotSvg, buildSolveBurstSvg: buildSolveBurstSvg, STARGAZER_CONSTELLATIONS: STARGAZER_CONSTELLATIONS, buildPrintableScrapbookHtml: buildPrintableScrapbookHtml, buildSceneBackdropSvg: buildSceneBackdropSvg, buildWorldProgressMapSvg: buildWorldProgressMapSvg,
    loadCottageState: loadCottageState, saveCottageState: saveCottageState, loadUdlPrefs: loadUdlPrefs, saveUdlPrefs: saveUdlPrefs, VALID_AUDIO_RATES: VALID_AUDIO_RATES, VALID_READ_FONTS: VALID_READ_FONTS, resolveAudioRate: resolveAudioRate, normalizeReadFont: normalizeReadFont, collectCottageWords: collectCottageWords,
    exportCottageBackup: exportCottageBackup, importCottageBackup: importCottageBackup, importPacketResultToCottage: importPacketResultToCottage,
    buildTakeHomeResult: buildTakeHomeResult, buildCottagePostcardHtml: buildCottagePostcardHtml, buildTrailWorksheetHtml: buildTrailWorksheetHtml, buildFamilyCardHtml: buildFamilyCardHtml, buildWeekStripHtml: buildWeekStripHtml, buildCertificateHtml: buildCertificateHtml, buildValleyPassportHtml: buildValleyPassportHtml,
    // BEGIN teacher exports
    buildTeacherPrepHtml: buildTeacherPrepHtml, buildStandaloneStoryTrailHtml: buildStandaloneStoryTrailHtml,
    buildSoundCardsHtml: buildSoundCardsHtml, buildStoryReaderHtml: buildStoryReaderHtml, buildSoundStoriesHtml: buildSoundStoriesHtml,
    buildSettingBoardHtml: buildSettingBoardHtml, buildStudioSheetsHtml: buildStudioSheetsHtml,
    // END teacher exports
    mountStoryTrail: mountStoryTrail
  };
  if (root) root.AlloPacketStoryTrail = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
}

storyTrailModule(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : null));
