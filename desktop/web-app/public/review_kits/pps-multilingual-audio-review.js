/* AlloFlow — Portland Public Schools MMC Multilingual Audio Review Audition Sheet
 * UMD/window export: AlloMmcAudioReview
 * Strict CSP, zero external URLs, zero browser storage writes, zero innerHTML, zero inline styles.
 * Local relative manifest fetches only (../<bank>/manifest.json), with graceful fallback if absent.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.AlloMmcAudioReview = factory();
  }
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var PPS_LANGUAGES = Object.freeze([
    Object.freeze({ code: 'en', label: 'English', englishName: 'English', dir: 'ltr' }),
    Object.freeze({ code: 'es', label: 'Espa\u00f1ol', englishName: 'Spanish', dir: 'ltr' }),
    Object.freeze({ code: 'fr', label: 'Fran\u00e7ais', englishName: 'French', dir: 'ltr' }),
    Object.freeze({ code: 'pt', label: 'Portugu\u00eas', englishName: 'Portuguese', dir: 'ltr' }),
    Object.freeze({ code: 'ar', label: '\u0627\u0644\u0639\u0631\u0628\u064a\u0629', englishName: 'Arabic', dir: 'rtl' }),
    Object.freeze({ code: 'so', label: 'Soomaali', englishName: 'Somali', dir: 'ltr' }),
    Object.freeze({ code: 'ln', label: 'Ling\u00e1la', englishName: 'Lingala', dir: 'ltr' }),
    Object.freeze({ code: 'rw', label: 'Ikinyarwanda', englishName: 'Kinyarwanda', dir: 'ltr' }),
    Object.freeze({ code: 'vi', label: 'Ti\u1ebfng Vi\u1ec7t', englishName: 'Vietnamese', dir: 'ltr' }),
    Object.freeze({ code: 'zh', label: '\u4e2d\u6587', englishName: 'Chinese', dir: 'ltr' }),
    Object.freeze({ code: 'km', label: '\u1797\u17b6\u179f\u17b6\u1781\u17d2\u1798\u17c2\u179a', englishName: 'Khmer', dir: 'ltr' }),
    Object.freeze({ code: 'uk', label: '\u0423\u043a\u0440\u0430\u0457\u043d\u0441\u044c\u043a\u0430', englishName: 'Ukrainian', dir: 'ltr' })
  ]);

  var EXTRA_LANGUAGE_META = Object.freeze({
    sw: Object.freeze({ code: 'sw', label: 'Kiswahili', englishName: 'Swahili', dir: 'ltr' }),
    ht: Object.freeze({ code: 'ht', label: 'Krey\u00f2l Ayisyen', englishName: 'Haitian Creole', dir: 'ltr' })
  });

  var AUDIO_BANKS = Object.freeze([
    Object.freeze({
      id: 'allopedia',
      label: 'AlloPedia K\u20133',
      manifestUrl: '../allopedia_audio/manifest.json',
      audioBase: '../allopedia_audio/',
      defaultLang: 'en'
    }),
    Object.freeze({
      id: 'pae_multilingual',
      label: 'PAE 12-Lang Phrasebook',
      manifestUrl: '../pae_multilingual_audio/manifest.json',
      audioBase: '../pae_multilingual_audio/',
      defaultLang: 'en'
    }),
    Object.freeze({
      id: 'pae_prelit',
      label: 'PAE Pre-Lit 12-Lang Glosses',
      manifestUrl: '../pae_prelit_audio/manifest.json',
      audioBase: '../pae_prelit_audio/',
      defaultLang: 'en'
    }),
    Object.freeze({
      id: 'pae_en',
      label: 'PAE English Studio',
      manifestUrl: '../pae_audio/manifest.json',
      audioBase: '../pae_audio/',
      defaultLang: 'en'
    }),
    Object.freeze({
      id: 'phs_hilo',
      label: 'PHS Hi-Lo',
      manifestUrl: '../phs_hilo_audio/manifest.json',
      audioBase: '../phs_hilo_audio/',
      defaultLang: 'en'
    }),
    Object.freeze({
      id: 'orf_model',
      label: 'ORF Model',
      manifestUrl: '../orf_model_audio/manifest.json',
      audioBase: '../orf_model_audio/',
      defaultLang: 'en'
    })
  ]);

  var ALLOWED_SPEEDS = Object.freeze([0.85, 1]);
  var DEFAULT_PAGE_SIZE = 50;

  var CSV_HEADERS = Object.freeze([
    'bank',
    'bank_label',
    'language',
    'language_name',
    'clip_id',
    'title',
    'voice',
    'audio_file',
    'status',
    'pronunciation_note',
    'sha256',
    'reviewed_at'
  ]);

  function normalizeLangCode(raw) {
    if (!raw || typeof raw !== 'string') return 'en';
    var cleaned = raw.trim().toLowerCase();
    if (!cleaned) return 'en';
    if (cleaned === 'all') return 'all';
    var primary = cleaned.split(/[-_]/)[0];
    return primary || 'en';
  }

  function getLanguageMeta(code) {
    var norm = normalizeLangCode(code);
    for (var i = 0; i < PPS_LANGUAGES.length; i++) {
      if (PPS_LANGUAGES[i].code === norm) return PPS_LANGUAGES[i];
    }
    if (EXTRA_LANGUAGE_META[norm]) return EXTRA_LANGUAGE_META[norm];
    return { code: norm, label: norm.toUpperCase(), englishName: norm.toUpperCase(), dir: norm === 'ar' ? 'rtl' : 'ltr' };
  }

  function getBankById(bankId) {
    for (var i = 0; i < AUDIO_BANKS.length; i++) {
      if (AUDIO_BANKS[i].id === bankId) return AUDIO_BANKS[i];
    }
    return null;
  }

  function humanizeSlug(slug) {
    if (!slug) return '';
    return String(slug)
      .replace(/^pb-/, 'Phrase ')
      .replace(/^esol-/, 'ESOL ')
      .replace(/^hilo_/, '')
      .replace(/^orf-/, 'ORF ')
      .replace(/[-_]+/g, ' ')
      .replace(/\b[a-z]/g, function (c) { return c.toUpperCase(); })
      .trim();
  }

  function formatKb(bytes) {
    var num = Number(bytes);
    if (!Number.isFinite(num) || num <= 0) return '';
    if (num < 1024) return num + ' B';
    return (num / 1024).toFixed(1) + ' KB';
  }

  function resolveRelativeAudioPath(bank, rawFile, langCode) {
    var file = String(rawFile || '').replace(/\\/g, '/').replace(/^\/+/, '');
    if (!file) return '';
    var prefix = bank.audioBase.replace(/^\.\.\//, '');
    if (file.indexOf(prefix) === 0) {
      file = file.slice(prefix.length);
    }
    if ((bank.id === 'pae_multilingual' || bank.id === 'pae_prelit') && file.indexOf('/') === -1 && langCode) {
      file = langCode + '/' + file;
    }
    if (file.indexOf('..') !== -1 || /^[a-z][a-z0-9+.-]*:/i.test(file)) {
      return '';
    }
    return file;
  }

  function buildClipRecord(bank, manifest, keyHint, item, langOverride) {
    if (!item || typeof item !== 'object') return null;
    var rawLang = langOverride || item.lang || item.language || item.languageCode || bank.defaultLang || 'en';
    var lang = normalizeLangCode(rawLang);
    var id = String(item.id || item.phraseId || item.itemId || item.articleId || keyHint || '').trim();
    if (!id) return null;

    var rawFile = item.file || item.path || item.relPath || '';
    if (!rawFile && (bank.id === 'pae_multilingual' || bank.id === 'pae_prelit')) {
      rawFile = lang + '/' + id + '.mp3';
    }
    var relFile = resolveRelativeAudioPath(bank, rawFile, lang);
    if (!relFile) return null;

    var title = String(item.title || item.text || item.phrase || item.label || '').trim();
    if (!title) {
      title = humanizeSlug(item.articleId || item.itemId || item.phraseId || id);
    }
    var voice = String(item.voice || item.voiceName || '').trim();
    var model = String(item.model || (manifest && (manifest.model || manifest.voiceTier)) || '').trim();
    var category = String(item.category || '').trim();
    var clipId = String(keyHint || ((bank.id === 'pae_multilingual' || bank.id === 'pae_prelit') ? (lang + '/' + id) : id));
    var clipKey = bank.id + '::' + clipId;

    return {
      clipKey: clipKey,
      bankId: bank.id,
      bankLabel: bank.label,
      clipId: clipId,
      itemId: id,
      title: title,
      category: category,
      lang: lang,
      voice: voice,
      model: model,
      relFile: relFile,
      audioSrc: bank.audioBase + relFile,
      bytes: Number.isFinite(Number(item.bytes)) ? Number(item.bytes) : 0,
      sha256: String(item.sha256 || '').trim()
    };
  }

  function normalizeManifestClips(bankOrId, manifest) {
    var bank = typeof bankOrId === 'string' ? getBankById(bankOrId) : bankOrId;
    if (!bank || !manifest || typeof manifest !== 'object') return [];

    var out = [];
    var seen = Object.create(null);
    var pushRecord = function (rec) {
      if (!rec || seen[rec.clipKey]) return;
      seen[rec.clipKey] = true;
      out.push(rec);
    };

    var clips = manifest.clips;
    if (Array.isArray(clips)) {
      for (var i = 0; i < clips.length; i++) {
        pushRecord(buildClipRecord(bank, manifest, clips[i] && clips[i].id, clips[i], null));
      }
    } else if (clips && typeof clips === 'object') {
      var keys = Object.keys(clips);
      for (var k = 0; k < keys.length; k++) {
        var key = keys[k];
        var val = clips[key];
        if (Array.isArray(val)) {
          for (var j = 0; j < val.length; j++) {
            pushRecord(buildClipRecord(bank, manifest, key + '/' + (val[j] && val[j].id ? val[j].id : j), val[j], key));
          }
        } else if (val && typeof val === 'object') {
          if (typeof val.file === 'string' || typeof val.path === 'string' || typeof val.relPath === 'string') {
            pushRecord(buildClipRecord(bank, manifest, key, val, null));
          } else {
            // Nested object by language: { es: { 'pb-lab-01': { file: ... } } }
            var nestedKeys = Object.keys(val);
            for (var n = 0; n < nestedKeys.length; n++) {
              var nKey = nestedKeys[n];
              var nVal = val[nKey];
              if (nVal && typeof nVal === 'object') {
                pushRecord(buildClipRecord(bank, manifest, key + '/' + nKey, nVal, key));
              }
            }
          }
        }
      }
    } else if (manifest.languages && typeof manifest.languages === 'object' && !Array.isArray(manifest.languages)) {
      var langKeys = Object.keys(manifest.languages);
      for (var l = 0; l < langKeys.length; l++) {
        var lk = langKeys[l];
        var lVal = manifest.languages[lk];
        if (Array.isArray(lVal)) {
          for (var m = 0; m < lVal.length; m++) {
            pushRecord(buildClipRecord(bank, manifest, lk + '/' + (lVal[m] && lVal[m].id ? lVal[m].id : m), lVal[m], lk));
          }
        } else if (lVal && typeof lVal === 'object') {
          var sub = lVal.clips && typeof lVal.clips === 'object' ? lVal.clips : lVal;
          var subKeys = Object.keys(sub);
          for (var s = 0; s < subKeys.length; s++) {
            var sk = subKeys[s];
            if (sub[sk] && typeof sub[sk] === 'object') {
              pushRecord(buildClipRecord(bank, manifest, lk + '/' + sk, sub[sk], lk));
            }
          }
        }
      }
    }

    out.sort(function (a, b) {
      if (a.lang !== b.lang) return a.lang < b.lang ? -1 : 1;
      if (a.clipId !== b.clipId) return a.clipId < b.clipId ? -1 : 1;
      return 0;
    });

    return out;
  }

  /**
   * Neutralizes spreadsheet formula injection (=, +, -, @, \t, \r) and encodes RFC 4180 CSV cells.
   */
  function sanitizeCsvCell(value) {
    var str = value == null ? '' : String(value);
    if (/^[=+\-@\t\r]/.test(str) || /^\s+[=+\-@]/.test(str)) {
      str = "'" + str;
    }
    if (/[",\r\n]/.test(str)) {
      return '"' + str.replace(/"/g, '""') + '"';
    }
    return str;
  }

  function buildReviewCsv(records) {
    var list = Array.isArray(records) ? records : [];
    var lines = [CSV_HEADERS.map(sanitizeCsvCell).join(',')];
    for (var i = 0; i < list.length; i++) {
      var r = list[i] || {};
      var langMeta = getLanguageMeta(r.language || r.lang || 'en');
      var row = [
        r.bank || r.bankId || '',
        r.bank_label || r.bankLabel || '',
        r.language || r.lang || '',
        r.language_name || langMeta.englishName || '',
        r.clip_id || r.clipId || '',
        r.title || '',
        r.voice || '',
        r.audio_file || r.relFile || '',
        r.status || 'unreviewed',
        r.pronunciation_note != null ? r.pronunciation_note : (r.note || ''),
        r.sha256 || '',
        r.reviewed_at || r.reviewedAt || ''
      ];
      lines.push(row.map(sanitizeCsvCell).join(','));
    }
    return lines.join('\r\n') + '\r\n';
  }

  function parseInitialParams(win) {
    var result = { lang: 'all', bank: 'all' };
    try {
      var search = (win && win.location && win.location.search) || '';
      var hash = (win && win.location && win.location.hash) || '';
      var combined = (search.replace(/^\?/, '') + '&' + hash.replace(/^#/, '')).split('&');
      for (var i = 0; i < combined.length; i++) {
        var pair = combined[i];
        if (!pair) continue;
        var eq = pair.indexOf('=');
        if (eq < 0) continue;
        var k = decodeURIComponent(pair.slice(0, eq)).trim().toLowerCase();
        var v = decodeURIComponent(pair.slice(eq + 1)).trim().toLowerCase();
        if (k === 'lang' && v) result.lang = v;
        if (k === 'bank' && v) result.bank = v;
      }
    } catch (_) {}
    return result;
  }

  function initMmcAudioReview(doc, win, options) {
    var d = doc || (typeof document !== 'undefined' ? document : null);
    var w = win || (typeof window !== 'undefined' ? window : null);
    var opts = options || {};
    if (!d) return null;

    var fetchFn = typeof opts.fetch === 'function'
      ? opts.fetch
      : (w && typeof w.fetch === 'function' ? w.fetch.bind(w) : null);

    var langSelect = d.getElementById('mmc-lang-select');
    var bankSelect = d.getElementById('mmc-bank-select');
    var statusSelect = d.getElementById('mmc-status-select');
    var searchInput = d.getElementById('mmc-search-input');
    var exportBtn = d.getElementById('mmc-export-csv-btn');
    var exportAllCheckbox = d.getElementById('mmc-export-all-filtered');
    var reloadBtn = d.getElementById('mmc-reload-btn');
    var clearBtn = d.getElementById('mmc-clear-reviews-btn');
    var contrastBtn = d.getElementById('mmc-contrast-btn');
    var speed085Btn = d.getElementById('mmc-speed-085');
    var speed100Btn = d.getElementById('mmc-speed-100');
    var stopBtn = d.getElementById('mmc-stop-btn');
    var audioEl = d.getElementById('mmc-audio-player');
    var nowPlayingEl = d.getElementById('mmc-now-playing');
    var nowPlayingSubEl = d.getElementById('mmc-now-playing-sub');
    var bankStatusListEl = d.getElementById('mmc-bank-status-list');
    var summaryTotalEl = d.getElementById('mmc-summary-total');
    var summaryReviewedEl = d.getElementById('mmc-summary-reviewed');
    var summaryApprovedEl = d.getElementById('mmc-summary-approved');
    var summaryFlaggedEl = d.getElementById('mmc-summary-flagged');
    var liveStatusEl = d.getElementById('mmc-live-status');
    var clipListEl = d.getElementById('mmc-clip-list');
    var pagerBarEl = d.getElementById('mmc-pager-bar');
    var showMoreBtn = d.getElementById('mmc-show-more-btn');
    var showAllBtn = d.getElementById('mmc-show-all-btn');

    var state = {
      lang: 'all',
      bank: 'all',
      statusFilter: 'all',
      search: '',
      playbackRate: 1,
      highContrast: false,
      visibleLimit: DEFAULT_PAGE_SIZE,
      activeClipKey: null,
      isPlaying: false,
      bankStates: Object.create(null),
      clipsByBank: Object.create(null),
      reviews: Object.create(null) // clipKey -> { status: 'approved'|'flagged'|'unreviewed', note: '', reviewedAt: '' }
    };

    for (var b = 0; b < AUDIO_BANKS.length; b++) {
      state.bankStates[AUDIO_BANKS[b].id] = { status: 'idle', count: 0, error: '' };
      state.clipsByBank[AUDIO_BANKS[b].id] = [];
    }

    var listeners = [];
    function on(el, ev, fn) {
      if (!el) return;
      el.addEventListener(ev, fn);
      listeners.push({ el: el, ev: ev, fn: fn });
    }

    function setLiveStatus(msg) {
      if (liveStatusEl) liveStatusEl.textContent = msg;
    }

    function applyLanguageDirection(langCode) {
      var code = langCode === 'all' ? 'all' : normalizeLangCode(langCode);
      state.lang = code;
      if (langSelect && langSelect.value !== code) {
        var hasOpt = false;
        for (var i = 0; i < langSelect.options.length; i++) {
          if (langSelect.options[i].value === code) { hasOpt = true; break; }
        }
        if (hasOpt) langSelect.value = code;
        else state.lang = langSelect.value || 'all';
      }
      var docEl = d.documentElement;
      if (docEl) {
        if (state.lang === 'ar') {
          docEl.lang = 'ar';
          docEl.dir = 'rtl';
        } else if (state.lang === 'all') {
          docEl.lang = 'en';
          docEl.dir = 'ltr';
        } else {
          var meta = getLanguageMeta(state.lang);
          docEl.lang = meta.code;
          docEl.dir = meta.dir;
        }
      }
    }

    function getReview(clipKey) {
      return state.reviews[clipKey] || { status: 'unreviewed', note: '', reviewedAt: '' };
    }

    function setReview(clipKey, patch) {
      var prev = getReview(clipKey);
      var nextStatus = patch.status !== undefined ? patch.status : prev.status;
      var nextNote = patch.note !== undefined ? String(patch.note) : prev.note;
      var hasActivity = nextStatus === 'approved' || nextStatus === 'flagged' || nextNote.trim().length > 0;
      if (!hasActivity) {
        delete state.reviews[clipKey];
        return { status: 'unreviewed', note: '', reviewedAt: '' };
      }
      var next = {
        status: nextStatus,
        note: nextNote,
        reviewedAt: new Date().toISOString()
      };
      state.reviews[clipKey] = next;
      return next;
    }

    function getAllLoadedClips() {
      var all = [];
      for (var i = 0; i < AUDIO_BANKS.length; i++) {
        var list = state.clipsByBank[AUDIO_BANKS[i].id];
        if (list && list.length) {
          for (var j = 0; j < list.length; j++) all.push(list[j]);
        }
      }
      return all;
    }

    function getFilteredClips() {
      var all = getAllLoadedClips();
      var q = state.search.trim().toLowerCase();
      var out = [];
      for (var i = 0; i < all.length; i++) {
        var clip = all[i];
        if (state.bank !== 'all' && clip.bankId !== state.bank) continue;
        if (state.lang !== 'all' && clip.lang !== state.lang) continue;
        var rev = getReview(clip.clipKey);
        if (state.statusFilter !== 'all' && rev.status !== state.statusFilter) continue;
        if (q) {
          var hay = (
            clip.clipId + ' ' +
            clip.title + ' ' +
            clip.category + ' ' +
            clip.voice + ' ' +
            clip.bankLabel + ' ' +
            clip.lang + ' ' +
            rev.note
          ).toLowerCase();
          if (hay.indexOf(q) === -1) continue;
        }
        out.push(clip);
      }
      return out;
    }

    function renderBankStatus() {
      if (!bankStatusListEl) return;
      while (bankStatusListEl.firstChild) bankStatusListEl.removeChild(bankStatusListEl.firstChild);
      for (var i = 0; i < AUDIO_BANKS.length; i++) {
        var bank = AUDIO_BANKS[i];
        var bs = state.bankStates[bank.id];
        var li = d.createElement('li');
        var cls = 'bank-pill';
        var suffix = 'Not loaded';
        if (bs.status === 'loading') {
          suffix = 'Loading\u2026';
        } else if (bs.status === 'loaded') {
          cls += ' bank-pill-loaded';
          suffix = bs.count + ' clips';
        } else if (bs.status === 'unavailable') {
          cls += ' bank-pill-unavailable';
          suffix = 'Not loaded yet (skipped)';
        }
        li.className = cls;
        li.setAttribute('data-bank-status', bs.status);
        li.textContent = bank.label + ': ' + suffix;
        bankStatusListEl.appendChild(li);
      }
    }

    function updateSummary(filteredCount) {
      var reviewed = 0;
      var approved = 0;
      var flagged = 0;
      var keys = Object.keys(state.reviews);
      for (var i = 0; i < keys.length; i++) {
        var r = state.reviews[keys[i]];
        if (!r) continue;
        if (r.status === 'approved') {
          approved++;
          reviewed++;
        } else if (r.status === 'flagged') {
          flagged++;
          reviewed++;
        } else if (r.note && r.note.trim()) {
          reviewed++;
        }
      }
      if (summaryTotalEl) summaryTotalEl.textContent = String(filteredCount);
      if (summaryReviewedEl) summaryReviewedEl.textContent = String(reviewed);
      if (summaryApprovedEl) summaryApprovedEl.textContent = String(approved);
      if (summaryFlaggedEl) summaryFlaggedEl.textContent = String(flagged);
    }

    function updateSpeedButtons() {
      if (speed085Btn) speed085Btn.setAttribute('aria-pressed', state.playbackRate === 0.85 ? 'true' : 'false');
      if (speed100Btn) speed100Btn.setAttribute('aria-pressed', state.playbackRate === 1 ? 'true' : 'false');
      if (audioEl) {
        try { audioEl.playbackRate = state.playbackRate; } catch (_) {}
      }
      updatePlayerMeta();
    }

    function findClipByKey(clipKey) {
      if (!clipKey) return null;
      var all = getAllLoadedClips();
      for (var i = 0; i < all.length; i++) {
        if (all[i].clipKey === clipKey) return all[i];
      }
      return null;
    }

    function updatePlayerMeta() {
      var speedLabel = state.playbackRate === 0.85 ? '0.85x Slow' : '1.0x Normal';
      var clip = findClipByKey(state.activeClipKey);
      if (!clip) {
        if (nowPlayingEl) nowPlayingEl.textContent = 'Ready to audition \u2014 select Play on any clip below.';
        if (nowPlayingSubEl) nowPlayingSubEl.textContent = 'Playback speed: ' + speedLabel + ' \u00b7 MP3 files stream on demand only when played.';
        if (stopBtn) stopBtn.disabled = true;
        return;
      }
      var langMeta = getLanguageMeta(clip.lang);
      if (nowPlayingEl) {
        nowPlayingEl.textContent = (state.isPlaying ? 'Playing: ' : 'Paused: ') + clip.title + ' (' + langMeta.englishName + ')';
      }
      if (nowPlayingSubEl) {
        var bits = [clip.bankLabel, clip.relFile, 'Speed: ' + speedLabel];
        if (clip.voice) bits.push('Voice: ' + clip.voice);
        nowPlayingSubEl.textContent = bits.join(' \u00b7 ');
      }
      if (stopBtn) stopBtn.disabled = false;
    }

    function stopPlayback() {
      state.isPlaying = false;
      state.activeClipKey = null;
      if (audioEl) {
        try { audioEl.pause(); } catch (_) {}
        try { audioEl.currentTime = 0; } catch (_) {}
      }
      updatePlayerMeta();
      renderClipList();
    }

    function playClip(clip) {
      if (!clip) return;
      if (state.activeClipKey === clip.clipKey && state.isPlaying) {
        state.isPlaying = false;
        if (audioEl) {
          try { audioEl.pause(); } catch (_) {}
        }
        updatePlayerMeta();
        renderClipList();
        setLiveStatus('Paused ' + clip.title + '.');
        return;
      }

      state.activeClipKey = clip.clipKey;
      state.isPlaying = true;
      if (audioEl) {
        if (audioEl.getAttribute('src') !== clip.audioSrc) {
          audioEl.setAttribute('src', clip.audioSrc);
        }
        try { audioEl.playbackRate = state.playbackRate; } catch (_) {}
        if (typeof audioEl.play === 'function') {
          try {
            var p = audioEl.play();
            if (p && typeof p.catch === 'function') {
              p.catch(function () {
                state.isPlaying = false;
                updatePlayerMeta();
                renderClipList();
                setLiveStatus('Audio file could not play automatically for ' + clip.relFile + '. Use the player controls or check local audio availability.');
              });
            }
          } catch (_) {}
        }
      }
      updatePlayerMeta();
      renderClipList();
      setLiveStatus('Auditioning ' + clip.title + ' (' + clip.lang + ') at ' + (state.playbackRate === 0.85 ? '0.85x' : '1.0x') + '.');
    }

    function renderClipList() {
      if (!clipListEl) return;
      var filtered = getFilteredClips();
      updateSummary(filtered.length);

      while (clipListEl.firstChild) clipListEl.removeChild(clipListEl.firstChild);

      if (filtered.length === 0) {
        var empty = d.createElement('div');
        empty.className = 'empty-state';
        var anyLoaded = AUDIO_BANKS.some(function (b) { return state.bankStates[b.id].status === 'loaded' && state.bankStates[b.id].count > 0; });
        empty.textContent = anyLoaded
          ? 'No audio clips match the current language, bank, status, or search filter.'
          : 'No local manifests are loaded yet. Check bank status above or click Reload Manifests.';
        clipListEl.appendChild(empty);
        if (pagerBarEl) pagerBarEl.hidden = true;
        return;
      }

      var limit = Math.min(filtered.length, state.visibleLimit);
      var frag = d.createDocumentFragment();

      for (var i = 0; i < limit; i++) {
        (function (clip, idx) {
          var rev = getReview(clip.clipKey);
          var langMeta = getLanguageMeta(clip.lang);
          var isPlayingThis = state.activeClipKey === clip.clipKey && state.isPlaying;

          var card = d.createElement('article');
          var cardClass = 'clip-card';
          if (isPlayingThis) cardClass += ' clip-card-playing';
          if (rev.status === 'approved') cardClass += ' clip-card-approved';
          if (rev.status === 'flagged') cardClass += ' clip-card-flagged';
          card.className = cardClass;
          card.setAttribute('data-clip-key', clip.clipKey);
          card.setAttribute('data-bank-id', clip.bankId);
          card.setAttribute('data-lang', clip.lang);

          // Left info column
          var infoCol = d.createElement('div');

          var badges = d.createElement('div');
          badges.className = 'clip-badges';

          var bankBadge = d.createElement('span');
          bankBadge.className = 'badge';
          bankBadge.textContent = clip.bankLabel;
          badges.appendChild(bankBadge);

          var langBadge = d.createElement('span');
          langBadge.className = 'badge';
          langBadge.textContent = langMeta.label + ' (' + clip.lang + ')';
          badges.appendChild(langBadge);

          if (clip.category) {
            var catBadge = d.createElement('span');
            catBadge.className = 'badge';
            catBadge.textContent = clip.category;
            badges.appendChild(catBadge);
          }

          if (rev.status === 'approved' || rev.status === 'flagged') {
            var statusBadge = d.createElement('span');
            statusBadge.className = 'badge ' + (rev.status === 'approved' ? 'badge-approved' : 'badge-flagged');
            statusBadge.textContent = rev.status === 'approved' ? 'Approved' : 'Flagged for Re-Record';
            badges.appendChild(statusBadge);
          }

          infoCol.appendChild(badges);

          var titleEl = d.createElement('h3');
          titleEl.className = 'clip-title';
          titleEl.textContent = clip.title;
          if (clip.lang === 'ar') {
            titleEl.setAttribute('lang', 'ar');
            titleEl.setAttribute('dir', 'rtl');
          }
          infoCol.appendChild(titleEl);

          var metaBits = ['ID: ' + clip.clipId, 'File: ' + clip.relFile];
          if (clip.voice) metaBits.push('Voice: ' + clip.voice);
          var kb = formatKb(clip.bytes);
          if (kb) metaBits.push(kb);
          if (clip.sha256) metaBits.push('SHA-256: ' + clip.sha256.slice(0, 12));

          var metaLine = d.createElement('p');
          metaLine.className = 'clip-meta-line';
          metaLine.textContent = metaBits.join(' \u00b7 ');
          infoCol.appendChild(metaLine);

          // Right actions column
          var actionsCol = d.createElement('div');
          actionsCol.className = 'clip-actions-col';

          var btnRow = d.createElement('div');
          btnRow.className = 'clip-btn-row';

          var playBtn = d.createElement('button');
          playBtn.type = 'button';
          playBtn.className = 'btn btn-play';
          playBtn.setAttribute('data-action', 'play');
          playBtn.setAttribute('aria-pressed', isPlayingThis ? 'true' : 'false');
          playBtn.setAttribute('aria-label', (isPlayingThis ? 'Pause ' : 'Play ') + clip.title + ' (' + langMeta.englishName + ')');
          playBtn.textContent = isPlayingThis ? 'Pause' : 'Play';
          playBtn.addEventListener('click', function () {
            playClip(clip);
          });
          btnRow.appendChild(playBtn);

          var approveBtn = d.createElement('button');
          approveBtn.type = 'button';
          approveBtn.className = 'btn btn-approve';
          approveBtn.setAttribute('data-action', 'approve');
          approveBtn.setAttribute('aria-pressed', rev.status === 'approved' ? 'true' : 'false');
          approveBtn.setAttribute('aria-label', 'Approve ' + clip.title + ' (' + langMeta.englishName + ')');
          approveBtn.textContent = rev.status === 'approved' ? 'Approved' : 'Approve';
          approveBtn.addEventListener('click', function () {
            var cur = getReview(clip.clipKey);
            var next = cur.status === 'approved' ? 'unreviewed' : 'approved';
            setReview(clip.clipKey, { status: next });
            renderClipList();
            setLiveStatus((next === 'approved' ? 'Approved ' : 'Cleared approval for ') + clip.title + '.');
          });
          btnRow.appendChild(approveBtn);

          var flagBtn = d.createElement('button');
          flagBtn.type = 'button';
          flagBtn.className = 'btn btn-flag';
          flagBtn.setAttribute('data-action', 'flag');
          flagBtn.setAttribute('aria-pressed', rev.status === 'flagged' ? 'true' : 'false');
          flagBtn.setAttribute('aria-label', 'Flag for Re-Record: ' + clip.title + ' (' + langMeta.englishName + ')');
          flagBtn.textContent = rev.status === 'flagged' ? 'Flagged' : 'Flag for Re-Record';
          flagBtn.addEventListener('click', function () {
            var cur = getReview(clip.clipKey);
            var next = cur.status === 'flagged' ? 'unreviewed' : 'flagged';
            setReview(clip.clipKey, { status: next });
            renderClipList();
            setLiveStatus((next === 'flagged' ? 'Flagged for re-record: ' : 'Cleared re-record flag for ') + clip.title + '.');
          });
          btnRow.appendChild(flagBtn);

          actionsCol.appendChild(btnRow);

          var noteWrap = d.createElement('div');
          var noteId = 'mmc-note-' + idx;
          var noteLabel = d.createElement('label');
          noteLabel.className = 'clip-note-label';
          noteLabel.setAttribute('for', noteId);
          noteLabel.textContent = 'Pronunciation / dialect note (tab memory only, optional)';
          noteWrap.appendChild(noteLabel);

          var noteInput = d.createElement('input');
          noteInput.type = 'text';
          noteInput.id = noteId;
          noteInput.className = 'clip-note-input';
          noteInput.setAttribute('data-action', 'note');
          noteInput.setAttribute('autocomplete', 'off');
          noteInput.placeholder = 'Optional MMC interpreter note (e.g. vowel stress, dialect preference)...';
          noteInput.value = rev.note || '';
          noteInput.addEventListener('input', function () {
            setReview(clip.clipKey, { note: noteInput.value });
            updateSummary(getFilteredClips().length);
          });
          noteWrap.appendChild(noteInput);

          actionsCol.appendChild(noteWrap);

          card.appendChild(infoCol);
          card.appendChild(actionsCol);
          frag.appendChild(card);
        }(filtered[i], i));
      }

      clipListEl.appendChild(frag);

      if (pagerBarEl) {
        var remaining = filtered.length - limit;
        pagerBarEl.hidden = remaining <= 0;
        if (showMoreBtn && remaining > 0) {
          showMoreBtn.textContent = 'Show ' + Math.min(DEFAULT_PAGE_SIZE, remaining) + ' More Clips (' + remaining + ' remaining)';
        }
      }
    }

    function loadBankManifest(bankId, forceReload) {
      var bank = getBankById(bankId);
      if (!bank) return Promise.resolve({ bankId: bankId, ok: false, count: 0 });
      var existing = state.bankStates[bank.id];
      if (!forceReload && existing && (existing.status === 'loaded' || existing.status === 'loading')) {
        return Promise.resolve({ bankId: bank.id, ok: existing.status === 'loaded', count: existing.count });
      }
      if (!fetchFn) {
        state.bankStates[bank.id] = { status: 'unavailable', count: 0, error: 'Fetch unavailable' };
        state.clipsByBank[bank.id] = [];
        renderBankStatus();
        return Promise.resolve({ bankId: bank.id, ok: false, count: 0 });
      }

      state.bankStates[bank.id] = { status: 'loading', count: 0, error: '' };
      renderBankStatus();

      return Promise.resolve()
        .then(function () {
          return fetchFn(bank.manifestUrl, { cache: 'no-cache' });
        })
        .then(function (resp) {
          if (!resp || !resp.ok) {
            throw new Error('HTTP ' + (resp ? resp.status : 'error'));
          }
          return resp.json();
        })
        .then(function (json) {
          var normalized = normalizeManifestClips(bank, json);
          state.clipsByBank[bank.id] = normalized;
          state.bankStates[bank.id] = { status: 'loaded', count: normalized.length, error: '' };
          renderBankStatus();
          return { bankId: bank.id, ok: true, count: normalized.length };
        })
        .catch(function (err) {
          state.clipsByBank[bank.id] = [];
          state.bankStates[bank.id] = {
            status: 'unavailable',
            count: 0,
            error: err && err.message ? err.message : 'Manifest unavailable'
          };
          renderBankStatus();
          return { bankId: bank.id, ok: false, count: 0 };
        });
    }

    function loadSelectedBanks(forceReload) {
      var targetIds = state.bank === 'all'
        ? AUDIO_BANKS.map(function (b) { return b.id; })
        : [state.bank];
      setLiveStatus('Loading local audio manifests...');
      return Promise.all(targetIds.map(function (id) {
        return loadBankManifest(id, forceReload);
      })).then(function (results) {
        renderClipList();
        var loadedBanks = 0;
        var totalClips = 0;
        for (var i = 0; i < results.length; i++) {
          if (results[i].ok) {
            loadedBanks++;
            totalClips += results[i].count;
          }
        }
        var filtered = getFilteredClips();
        setLiveStatus('Loaded ' + totalClips + ' clips across ' + loadedBanks + ' of ' + results.length + ' selected bank(s). Showing ' + filtered.length + ' matching clip(s).');
        return results;
      });
    }

    function getExportRows(includeUnreviewed) {
      var all = getAllLoadedClips();
      var clipByKey = Object.create(null);
      for (var i = 0; i < all.length; i++) clipByKey[all[i].clipKey] = all[i];

      var reviewedRows = [];
      var revKeys = Object.keys(state.reviews);
      for (var r = 0; r < revKeys.length; r++) {
        var key = revKeys[r];
        var clip = clipByKey[key];
        var rev = state.reviews[key];
        if (!clip || !rev) continue;
        reviewedRows.push({
          bank: clip.bankId,
          bank_label: clip.bankLabel,
          language: clip.lang,
          language_name: getLanguageMeta(clip.lang).englishName,
          clip_id: clip.clipId,
          title: clip.title,
          voice: clip.voice,
          audio_file: clip.relFile,
          status: rev.status,
          pronunciation_note: rev.note || '',
          sha256: clip.sha256,
          reviewed_at: rev.reviewedAt || ''
        });
      }

      if (!includeUnreviewed && reviewedRows.length > 0) {
        return reviewedRows;
      }

      var filtered = getFilteredClips();
      var rows = [];
      for (var f = 0; f < filtered.length; f++) {
        var fc = filtered[f];
        var fr = getReview(fc.clipKey);
        rows.push({
          bank: fc.bankId,
          bank_label: fc.bankLabel,
          language: fc.lang,
          language_name: getLanguageMeta(fc.lang).englishName,
          clip_id: fc.clipId,
          title: fc.title,
          voice: fc.voice,
          audio_file: fc.relFile,
          status: fr.status,
          pronunciation_note: fr.note || '',
          sha256: fc.sha256,
          reviewed_at: fr.reviewedAt || ''
        });
      }
      return rows;
    }

    function exportReviewCsv() {
      var includeUnreviewed = Boolean(exportAllCheckbox && exportAllCheckbox.checked);
      var rows = getExportRows(includeUnreviewed);
      var csv = buildReviewCsv(rows);
      var dateStamp = new Date().toISOString().slice(0, 10);
      var fileName = 'pps-mmc-audio-review-' + state.lang + '-' + dateStamp + '.csv';

      if (typeof opts.onExportCsv === 'function') {
        opts.onExportCsv({ fileName: fileName, csv: csv, rowCount: rows.length });
      } else if (w && typeof Blob !== 'undefined' && w.URL && typeof w.URL.createObjectURL === 'function') {
        var blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' });
        var url = w.URL.createObjectURL(blob);
        var a = d.createElement('a');
        a.href = url;
        a.download = fileName;
        d.body.appendChild(a);
        a.click();
        d.body.removeChild(a);
        if (typeof w.URL.revokeObjectURL === 'function') {
          w.URL.revokeObjectURL(url);
        }
      }

      setLiveStatus('Exported ' + rows.length + ' row(s) to ' + fileName + ' (formula-injection guarded).');
      return { fileName: fileName, csv: csv, rowCount: rows.length };
    }

    // Wire events
    on(langSelect, 'change', function () {
      state.visibleLimit = DEFAULT_PAGE_SIZE;
      applyLanguageDirection(langSelect.value);
      renderClipList();
      var meta = state.lang === 'all' ? 'All 12 PPS Languages' : getLanguageMeta(state.lang).englishName;
      setLiveStatus('Filtered language to ' + meta + ' (' + getFilteredClips().length + ' clip(s)).');
    });

    on(bankSelect, 'change', function () {
      state.bank = bankSelect.value || 'all';
      state.visibleLimit = DEFAULT_PAGE_SIZE;
      loadSelectedBanks(false);
    });

    on(statusSelect, 'change', function () {
      state.statusFilter = statusSelect.value || 'all';
      state.visibleLimit = DEFAULT_PAGE_SIZE;
      renderClipList();
    });

    on(searchInput, 'input', function () {
      state.search = searchInput.value || '';
      state.visibleLimit = DEFAULT_PAGE_SIZE;
      renderClipList();
    });

    on(speed085Btn, 'click', function () {
      state.playbackRate = 0.85;
      updateSpeedButtons();
      setLiveStatus('Playback speed set to 0.85x Slow Audition.');
    });

    on(speed100Btn, 'click', function () {
      state.playbackRate = 1;
      updateSpeedButtons();
      setLiveStatus('Playback speed set to 1.0x Normal.');
    });

    on(stopBtn, 'click', function () {
      stopPlayback();
      setLiveStatus('Playback stopped.');
    });

    on(audioEl, 'ended', function () {
      state.isPlaying = false;
      updatePlayerMeta();
      renderClipList();
    });

    on(audioEl, 'pause', function () {
      if (state.isPlaying) {
        state.isPlaying = false;
        updatePlayerMeta();
        renderClipList();
      }
    });

    on(exportBtn, 'click', function () {
      exportReviewCsv();
    });

    on(reloadBtn, 'click', function () {
      loadSelectedBanks(true);
    });

    on(clearBtn, 'click', function () {
      state.reviews = Object.create(null);
      renderClipList();
      setLiveStatus('Cleared all in-tab review marks and notes.');
    });

    on(contrastBtn, 'click', function () {
      state.highContrast = !state.highContrast;
      contrastBtn.setAttribute('aria-pressed', state.highContrast ? 'true' : 'false');
      contrastBtn.textContent = state.highContrast ? 'High Contrast: On' : 'High Contrast: Off';
      if (d.documentElement) {
        if (state.highContrast) d.documentElement.setAttribute('data-theme', 'high-contrast');
        else d.documentElement.removeAttribute('data-theme');
      }
    });

    on(showMoreBtn, 'click', function () {
      state.visibleLimit += DEFAULT_PAGE_SIZE;
      renderClipList();
    });

    on(showAllBtn, 'click', function () {
      state.visibleLimit = Math.max(getFilteredClips().length, DEFAULT_PAGE_SIZE);
      renderClipList();
    });

    // Apply URL params (?lang=ar, ?bank=allopedia)
    var initParams = parseInitialParams(w);
    if (initParams.bank && (initParams.bank === 'all' || getBankById(initParams.bank))) {
      state.bank = initParams.bank;
      if (bankSelect) bankSelect.value = state.bank;
    }
    applyLanguageDirection(initParams.lang || 'all');
    updateSpeedButtons();
    renderBankStatus();

    var initialLoadPromise = opts.autoLoad === false
      ? Promise.resolve([])
      : loadSelectedBanks(false);

    return {
      ready: initialLoadPromise,
      loadSelectedBanks: loadSelectedBanks,
      loadBankManifest: loadBankManifest,
      setLanguage: function (code) {
        applyLanguageDirection(code);
        renderClipList();
      },
      setBank: function (bankId) {
        state.bank = bankId || 'all';
        if (bankSelect) bankSelect.value = state.bank;
        return loadSelectedBanks(false);
      },
      setPlaybackRate: function (rate) {
        if (ALLOWED_SPEEDS.indexOf(Number(rate)) !== -1) {
          state.playbackRate = Number(rate);
          updateSpeedButtons();
        }
      },
      playClipByKey: function (clipKey) {
        var clip = findClipByKey(clipKey);
        if (clip) playClip(clip);
      },
      stopPlayback: stopPlayback,
      getState: function () {
        return {
          lang: state.lang,
          bank: state.bank,
          statusFilter: state.statusFilter,
          search: state.search,
          playbackRate: state.playbackRate,
          activeClipKey: state.activeClipKey,
          isPlaying: state.isPlaying,
          bankStates: state.bankStates,
          reviews: state.reviews
        };
      },
      getFilteredClips: getFilteredClips,
      exportReviewCsv: exportReviewCsv,
      destroy: function () {
        for (var i = 0; i < listeners.length; i++) {
          listeners[i].el.removeEventListener(listeners[i].ev, listeners[i].fn);
        }
        listeners.length = 0;
      }
    };
  }

  if (typeof document !== 'undefined' && typeof window !== 'undefined' && !window.__ALLO_MMC_REVIEW_NO_AUTO_INIT__) {
    var boot = function () {
      if (document.getElementById('mmc-clip-list')) {
        window.__alloMmcAudioReviewController = initMmcAudioReview(document, window);
      }
    };
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', boot);
    } else {
      boot();
    }
  }

  return {
    PPS_LANGUAGES: PPS_LANGUAGES,
    AUDIO_BANKS: AUDIO_BANKS,
    CSV_HEADERS: CSV_HEADERS,
    normalizeLangCode: normalizeLangCode,
    getLanguageMeta: getLanguageMeta,
    getBankById: getBankById,
    normalizeManifestClips: normalizeManifestClips,
    sanitizeCsvCell: sanitizeCsvCell,
    buildReviewCsv: buildReviewCsv,
    initMmcAudioReview: initMmcAudioReview
  };
}));
