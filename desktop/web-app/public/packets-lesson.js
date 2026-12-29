// This page receives data only. The local player builds the sandboxed document.
(function (w, doc) {
  'use strict';
  const $ = id => doc.getElementById(id), loader = w.AlloWordSoundsTakeHome;
  const kind = 'alloflow-packet-store', initialFragment = location.hash;
  const UDL_KEY = 'alloflow-packets-udl/1';
  const UDL_RTL = { ar: 1, fa: 1, ps: 1, ur: 1 };
  const UDL_LANGS = [
    ['en', 'English'], ['es', 'Espa\u00f1ol'], ['pt', 'Portugu\u00eas'], ['fr', 'Fran\u00e7ais'],
    ['ar', '\u0627\u0644\u0639\u0631\u0628\u064a\u0629'], ['vi', 'Ti\u1ebfng Vi\u1ec7t'], ['zh', '\u7b80\u4f53\u4e2d\u6587'], ['so', 'Soomaali'],
    ['ht', 'Krey\u00f2l Ayisyen'], ['sw', 'Kiswahili'], ['fa', '\u0641\u0627\u0631\u0633\u06cc / \u062f\u0631\u06cc'], ['ln', 'Ling\u00e1la'],
    ['rw', 'Ikinyarwanda'], ['rn', 'Ikirundi'], ['ps', '\u067e\u069a\u062a\u0648'], ['uk', '\u0423\u043a\u0440\u0430\u0457\u043d\u0441\u044c\u043a\u0430'],
    ['ru', '\u0420\u0443\u0441\u0441\u043a\u0438\u0439'], ['hi', '\u0939\u093f\u0928\u094d\u0926\u0940'], ['bn', '\u09ac\u09be\u0982\u09b2\u09be'], ['ur', '\u0627\u0631\u062f\u0648'],
    ['ne', '\u0928\u0947\u092a\u093e\u0932\u0940'], ['ko', '\ud55c\uad6d\uc5b4'], ['tl', 'Tagalog'],
  ];
  let activeFragment = initialFragment;
  let activePlay = null;
  let udlButtons = {};
  let udlLangSel = null;
  let cvdToggleBtn = null;
  const fail = 'This lesson could not open. Ask your teacher to check the link.';
  const loaded = new Map();

  function ensureSrStatus() {
    let node = $('packets-sr-status');
    if (!node && doc && doc.body) {
      node = doc.createElement('div');
      node.id = 'packets-sr-status';
      node.className = 'sr-only';
      doc.body.appendChild(node);
    }
    if (node) {
      if (!node.classList.contains('sr-only')) node.classList.add('sr-only');
      node.setAttribute('role', 'status');
      node.setAttribute('aria-live', 'polite');
      node.setAttribute('aria-atomic', 'true');
    }
    return node;
  }
  function announce(msg) {
    const sr = ensureSrStatus();
    if (sr) sr.textContent = msg == null ? '' : String(msg);
  }
  function prefersReducedMotion() {
    try {
      return !!(w && typeof w.matchMedia === 'function'
        && w.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (_) {
      return false;
    }
  }
  function scrollIntoViewRespectingMotion(node, opts) {
    if (!node || typeof node.scrollIntoView !== 'function') return;
    const behavior = prefersReducedMotion() ? 'auto' : ((opts && opts.behavior) || 'smooth');
    const block = (opts && opts.block) || 'nearest';
    try {
      node.scrollIntoView({ behavior, block });
    } catch (_) {
      try { node.scrollIntoView(); } catch (__) {}
    }
  }
  function isEditableTarget(target) {
    if (!target) return false;
    const tag = target.tagName;
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || !!target.isContentEditable;
  }
  function bindRovingGroup(container, selector) {
    if (!container || container.getAttribute('data-roving-bound') === '1') return;
    container.setAttribute('data-roving-bound', '1');
    container.addEventListener('keydown', ev => {
      if (!ev || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      if (ev.key !== 'ArrowRight' && ev.key !== 'ArrowLeft' && ev.key !== 'Home' && ev.key !== 'End') return;
      const items = Array.prototype.filter.call(container.querySelectorAll(selector), n => !n.hidden && !n.disabled);
      if (items.length < 2) return;
      const idx = items.indexOf(doc.activeElement);
      if (idx < 0) return;
      ev.preventDefault();
      const nextIdx = ev.key === 'Home' ? 0 : ev.key === 'End' ? items.length - 1
        : (idx + (ev.key === 'ArrowRight' ? 1 : -1) + items.length) % items.length;
      if (items[nextIdx] && typeof items[nextIdx].focus === 'function') items[nextIdx].focus();
    });
  }

  function normLang(code) {
    const c = String(code || 'en').trim().toLowerCase().split(/[-_]/)[0];
    return UDL_LANGS.some(p => p[0] === c) ? c : 'en';
  }
  function readUdlPrefs() {
    const out = { large: false, spacing: false, warm: false, hc: false, font: false, slow: false, cvd: false, lang: 'en' };
    try {
      const rawUdl = localStorage.getItem('alloflow-packets-udl/1');
      if (rawUdl) {
        const up = JSON.parse(rawUdl);
        if (up && typeof up === 'object') {
          out.large = !!up.large;
          out.spacing = !!up.spacing;
          out.warm = !!up.warm && !up.hc;
          out.hc = !!up.hc;
          out.font = !!up.font;
          out.slow = !!up.slow;
          out.cvd = !!up.cvd;
          out.lang = normLang(up.lang);
        }
      }
    } catch (_) {}
    return out;
  }
  function writeUdlPrefs(up) {
    try {
      localStorage.setItem(UDL_KEY, JSON.stringify({
        large: !!up.large,
        spacing: !!up.spacing,
        warm: !!up.warm && !up.hc,
        hc: !!up.hc,
        font: !!up.font,
        slow: !!up.slow,
        cvd: !!up.cvd,
        lang: normLang(up.lang),
      }));
    } catch (_) {}
  }
  function clearUdlPrefs() {
    try { localStorage.removeItem(UDL_KEY); } catch (_) {}
  }
  function buildUdlCss(up) {
    if (!up || typeof up !== 'object') return '';
    const rules = [];
    if (up.large) rules.push('html{font-size:118%!important}');
    if (up.spacing) rules.push('body{letter-spacing:0.06em!important;word-spacing:0.14em!important;line-height:1.75!important}svg{letter-spacing:normal!important;word-spacing:normal!important}');
    if (up.font) rules.push('body{font-family:Verdana,"Trebuchet MS","Segoe UI",system-ui,sans-serif!important}');
    if (up.hc) rules.push(':root{color-scheme:dark;--bg:#000;--surface:#000;--card:#000;--paper:#000;--soft:#000;--ink:#fff;--text:#fff;--muted:#fff;--line:#fbbf24;--line-strong:#fbbf24;--accent:#ff0;--accent-dark:#fde047;--accent-ink:#000;--on-accent:#000;--note:#000}body{background:#000!important;color:#fff!important}button,.btn,.lt-aa,.lt-slow,[data-name-mode]{background:#000!important;color:#fff!important;border:2px solid #ff0!important}input,select,textarea{background:#000!important;color:#fff!important;border-color:#ff0!important}button:focus-visible,.btn:focus-visible,.lt-aa:focus-visible,.lt-slow:focus-visible,[data-name-mode]:focus-visible{outline:3px solid #ff0!important;outline-offset:2px!important}.lt-slow[aria-pressed="true"],.lt-slow.is-on,button[aria-pressed="true"],.btn[aria-pressed="true"],.btn-primary,.primary{background:#ff0!important;color:#000!important;border-color:#ff0!important}');
    else if (up.warm) rules.push(':root{color-scheme:light;--bg:#fdf6ec;--surface:#fffaf5;--card:#fffaf5;--paper:#fffaf5;--ink:#432714;--text:#432714;--muted:#5c381c;--line:#d4b895;--line-strong:#9a7449;--accent:#7c2d12;--accent-dark:#5c1d0c;--accent-soft:#f7ebd9;--note:#f7ebd9}body{background:#fdf6ec!important;color:#432714!important}');
    if (up.cvd) rules.push(':root[data-cvd-palette="okabe-ito"]{--accent:#0072B2;--accent-dark:#005282;--ok:#009E73;--warn:#E69F00;--err:#D55E00;--cvd-blue:#0072B2;--cvd-vermillion:#D55E00;--cvd-green:#009E73;--cvd-orange:#E69F00;--cvd-purple:#CC79A7;--cvd-sky:#56B4E9}');
    const langBase = normLang(up.lang);
    if (UDL_RTL[langBase]) rules.push('html{direction:rtl}');
    if (rules.length || prefersReducedMotion()) {
      rules.push('@media (prefers-reduced-motion: reduce){*,*::before,*::after{animation-duration:0.01ms!important;animation-iteration-count:1!important;transition-duration:0.01ms!important;scroll-behavior:auto!important}}');
    }
    return rules.join('');
  }
  function applyOuterUdl(up) {
    const r = doc.documentElement;
    if (!r) return;
    if (up.large) r.setAttribute('data-udl-large', '1'); else r.removeAttribute('data-udl-large');
    if (up.spacing) r.setAttribute('data-udl-spacing', '1'); else r.removeAttribute('data-udl-spacing');
    if (up.warm && !up.hc) r.setAttribute('data-udl-warm', '1'); else r.removeAttribute('data-udl-warm');
    if (up.hc) r.setAttribute('data-udl-hc', '1'); else r.removeAttribute('data-udl-hc');
    if (up.font) r.setAttribute('data-udl-font', '1'); else r.removeAttribute('data-udl-font');
    if (up.slow) r.setAttribute('data-udl-slow', '1'); else r.removeAttribute('data-udl-slow');
    if (up.cvd) r.setAttribute('data-cvd-palette', 'okabe-ito'); else r.removeAttribute('data-cvd-palette');
    Object.keys(udlButtons).forEach(k => {
      if (udlButtons[k]) udlButtons[k].setAttribute('aria-pressed', up[k] ? 'true' : 'false');
    });
    if (cvdToggleBtn) {
      cvdToggleBtn.setAttribute('aria-pressed', up.cvd ? 'true' : 'false');
      cvdToggleBtn.textContent = up.cvd ? 'Colorblind palette: On' : 'Colorblind palette';
      cvdToggleBtn.setAttribute('data-cvd-cue', up.cvd ? 'cvd-on' : 'cvd-off');
    }
    if (udlLangSel && udlLangSel.value !== up.lang) udlLangSel.value = up.lang;
  }
  function toggleCvdPalette() {
    const prefs = readUdlPrefs();
    prefs.cvd = !prefs.cvd;
    writeUdlPrefs(prefs);
    applyOuterUdl(prefs);
    syncActiveFrameComfort(prefs, false);
    announce(prefs.cvd ? 'Okabe-Ito colorblind palette turned on.' : 'Okabe-Ito colorblind palette turned off.');
  }
  function buildSrcdocWithComfort(html, key, local, up) {
    const items = {};
    const slowOn = !!(up && up.slow);
    try {
      const _h = w && w.AlloPacketStudioHelpers;
      const prior = _h && typeof _h.readStorageItem === 'function' ? _h.readStorageItem(w, local, null) : localStorage.getItem(local);
      if (prior) {
        try {
          const parsed = JSON.parse(prior);
          if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
            const t = parsed.tools && typeof parsed.tools === 'object' ? Object.assign({}, parsed.tools) : {};
            if (slowOn) {
              if (!t.speed) { t.speed = 1; t.audioSpeed = 1; }
              parsed.tools = t;
              items[key] = JSON.stringify(parsed);
            } else if (parsed.tools && typeof parsed.tools === 'object') {
              if (t.speed === 1 || t.speed === '1') t.speed = 0;
              delete t.audioSpeed;
              parsed.tools = t;
              items[key] = JSON.stringify(parsed);
            } else {
              items[key] = prior;
            }
          } else {
            items[key] = prior;
          }
        } catch (_) { items[key] = prior; }
      } else if (slowOn) {
        items[key] = JSON.stringify({ tools: { speed: 1, audioSpeed: 1 } });
      }
    } catch (_) { warn('Keep this tab open until your teacher receives your work.'); }
    const snap = JSON.stringify({
      kind,
      items,
      parentOrigin: location.origin,
      udlSlow: slowOn,
      playbackRate: slowOn ? 0.85 : 1,
    }).replace(/</g, '\\u003c');
    const css = buildUdlCss(up);
    const udlStyle = css ? '<style id="packet-udl-comfort">' + css + '</style>' : '';
    const block = '<script type="application/json" id="packet-store-snapshot">' + snap + '</script>' + udlStyle;
    let clean = String(html || '')
      .replace(/<script\b[^>]*id="packet-store-snapshot"[^>]*>[\s\S]*?<\/script>/gi, '')
      .replace(/<style\b[^>]*id="packet-udl-comfort"[^>]*>[\s\S]*?<\/style>/gi, '');
    if (up && up.cvd && !/data-cvd-palette="okabe-ito"/i.test(clean)) {
      clean = clean.replace(/<html\b([^>]*)>/i, '<html$1 data-cvd-palette="okabe-ito">');
    }
    return clean.replace(/<\/head>/i, () => block + '</head>');
  }
  async function syncActiveFrameComfort(up, langChanged, forceReload) {
    if (!activePlay || !activePlay.frame) return;
    const css = buildUdlCss(up);
    try {
      if (activePlay.frame.contentWindow) {
        activePlay.frame.contentWindow.postMessage({
          type: 'alloflow-udl-comfort',
          css: css,
          prefs: Object.assign({}, up),
          lang: up.lang,
          slow: !!(up && up.slow),
          playbackRate: up && up.slow ? 0.85 : 1,
        }, '*');
      }
    } catch (_) {}
    try {
      if (langChanged && activePlay.rawLesson) {
        activePlay.html = await render({ ...activePlay.rawLesson }, activePlay.submit);
      }
      activePlay.frame.srcdoc = buildSrcdocWithComfort(activePlay.html, activePlay.key, activePlay.local, up);
    } catch (_) {}
  }
  function mountLessonComfort() {
    const pop = $('lesson-comfort-pop');
    if (!pop || pop.getAttribute('data-bound') === '1') return;
    pop.setAttribute('data-bound', '1');
    let prefs = readUdlPrefs();
    const labels = { large: 'Larger text', spacing: 'Extra spacing', warm: 'Warm paper', font: 'Clear font', hc: 'High contrast', slow: 'Slower voice' };
    ['large', 'spacing', 'warm', 'font', 'hc', 'slow'].forEach(k => {
      const b = doc.createElement('button');
      b.type = 'button';
      b.className = 'btn btn-small udl-comfort-btn';
      b.setAttribute('data-lesson-udl', k);
      b.setAttribute('data-cvd-cue', 'comfort-' + k);
      b.setAttribute('aria-pressed', prefs[k] ? 'true' : 'false');
      b.textContent = labels[k];
      b.addEventListener('click', () => {
        prefs = readUdlPrefs();
        prefs[k] = !prefs[k];
        if (k === 'hc' && prefs.hc) prefs.warm = false;
        if (k === 'warm' && prefs.warm) prefs.hc = false;
        writeUdlPrefs(prefs);
        applyOuterUdl(prefs);
        syncActiveFrameComfort(prefs, false);
        announce(labels[k] + (prefs[k] ? ' turned on.' : ' turned off.'));
      });
      udlButtons[k] = b;
      pop.appendChild(b);
    });
    const chrome = $('lesson-chrome') || pop;
    if (!$('lesson-cvd-toggle') && chrome) {
      cvdToggleBtn = doc.createElement('button');
      cvdToggleBtn.type = 'button';
      cvdToggleBtn.id = 'lesson-cvd-toggle';
      cvdToggleBtn.className = 'btn btn-small udl-comfort-btn';
      cvdToggleBtn.setAttribute('data-cvd-toggle', '1');
      cvdToggleBtn.setAttribute('aria-pressed', prefs.cvd ? 'true' : 'false');
      cvdToggleBtn.setAttribute('data-cvd-cue', prefs.cvd ? 'cvd-on' : 'cvd-off');
      cvdToggleBtn.textContent = prefs.cvd ? 'Colorblind palette: On' : 'Colorblind palette';
      cvdToggleBtn.addEventListener('click', toggleCvdPalette);
      chrome.appendChild(cvdToggleBtn);
    }
    udlLangSel = doc.createElement('select');
    udlLangSel.id = 'lesson-comfort-lang';
    udlLangSel.className = 'udl-comfort-lang';
    udlLangSel.setAttribute('aria-label', 'Language');
    UDL_LANGS.forEach(pair => {
      const opt = doc.createElement('option');
      opt.value = pair[0];
      opt.textContent = pair[1];
      udlLangSel.appendChild(opt);
    });
    udlLangSel.value = prefs.lang;
    udlLangSel.addEventListener('change', () => {
      prefs = readUdlPrefs();
      prefs.lang = normLang(udlLangSel.value);
      writeUdlPrefs(prefs);
      applyOuterUdl(prefs);
      syncActiveFrameComfort(prefs, true);
      announce('Language changed to ' + prefs.lang + '.');
    });
    pop.appendChild(udlLangSel);
    const resetBtn = doc.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'btn btn-small udl-comfort-reset';
    resetBtn.setAttribute('data-lesson-udl-reset', '1');
    resetBtn.textContent = 'Reset';
    resetBtn.addEventListener('click', () => {
      prefs = { large: false, spacing: false, warm: false, hc: false, font: false, slow: false, cvd: false, lang: 'en' };
      clearUdlPrefs();
      applyOuterUdl(prefs);
      syncActiveFrameComfort(prefs, true);
      announce('Reading comfort settings reset.');
    });
    pop.appendChild(resetBtn);
    bindRovingGroup(pop, 'button');
    if (prefs.large || prefs.spacing || prefs.warm || prefs.hc || prefs.font || prefs.slow || prefs.cvd || prefs.lang !== 'en') {
      applyOuterUdl(prefs);
    }
  }
  function needScript(src, ready) {
    if (ready()) return Promise.resolve();
    if (loaded.has(src)) return loaded.get(src);
    const p = new Promise((resolve, reject) => {
      const s = doc.createElement('script');
      s.src = src;
      s.async = false;
      s.onerror = () => { loaded.delete(src); s.remove(); reject(Error(fail)); };
      s.onload = () => ready() ? resolve() : s.onerror();
      doc.head.appendChild(s);
    });
    loaded.set(src, p);
    return p;
  }
  async function render(lesson, submit) {
    const kit = w.AlloPacketClass, id = lesson.blocks[0].activity;
    if (!kit.codeValid(lesson.classCode) || lesson.blocks.length !== 1 ||
        !Object.prototype.hasOwnProperty.call(kit.focus, id) || lesson.blocks[0].items.length > 120 ||
        typeof lesson.revision !== 'string' || !/^[a-z0-9._-]{1,120}$/i.test(lesson.revision)) throw Error(fail);
    const code = lesson.classCode;
    delete lesson.classCode;
    delete lesson.goDeeper;
    lesson.submit = submit;
    const up = readUdlPrefs();
    const effectiveHomeLangs = up.lang && up.lang !== 'en' && w.AlloPacketStationBilingual
      ? [up.lang]
      : lesson.homeLanguages;
    const opts = { loader, homeLanguages: effectiveHomeLangs, stationBilingual: w.AlloPacketStationBilingual };
    let html;
    if (id === 'math_ccc') {
      await needScript('packet_math_practice_builder.js', () => !!w.AlloPacketMathPractice);
      html = w.AlloPacketMathPractice.buildMathPracticePacket({ ...opts, lesson }).html;
    } else if (id && id.indexOf('manip_') === 0) {
      await needScript('packet_manipulative_builder.js', () => !!w.AlloPacketManipulatives);
      html = w.AlloPacketManipulatives.buildManipulativePacket({ ...opts, lesson }).html;
    } else if (id === 'read_along') {
      await Promise.all([
        needScript('packet_read_along_builder.js', () => !!w.AlloPacketReadAlong),
        needScript('packets_class_recordings.js', () => !!w.AlloPacketClassRecordings),
      ]);
      html = w.AlloPacketReadAlong.buildReadAlongPacket({ ...opts, made: w.AlloPacketClassRecordings.forPlayer(lesson) }).html;
    } else {
      await needScript('word_sounds_core.js', () => typeof w.createWordSoundsCore === 'function');
      opts.core = w.createWordSoundsCore({});
      opts.attributions = Array.isArray(lesson.classCredits) ? lesson.classCredits.filter(t => typeof t === 'string') : [];
      if (id === 'vocab_meaning') opts.labels = { intro: loader.CHECK_ADAPTERS[id].labels.vocab_meaning_intro };
      html = loader.buildHtml(lesson, opts);
    }
    if (submit?.lite && !html.includes('alloflow-packet-lite-submit')) throw Error('Refresh this page to load the encrypted Lite player.');
    return w.AlloPacketBuilder.withCodeName(html, code);
  }
  function warn(message) {
    const el = $('warning');
    el.hidden = false;
    el.setAttribute('data-cvd-cue', 'lesson-warning');
    el.textContent = message;
    scrollIntoViewRespectingMotion(el, { block: 'nearest' });
    announce(message);
  }
  function play(html, lesson, submitLite, submit) {
    const frame = doc.createElement('iframe');
    frame.title = 'My practice';
    frame.setAttribute('sandbox', 'allow-scripts allow-downloads');
    frame.setAttribute('allow', 'autoplay');
    const key = 'alloflow-take-home:' + lesson.lessonId + ':' + lesson.revision + ':' + encodeURIComponent(lesson.classCode.toLowerCase());
    const local = 'packets-private:' + loader.sha256(activeFragment).hex;
    const up = readUdlPrefs();
    applyOuterUdl(up);
    frame.srcdoc = buildSrcdocWithComfort(html, key, local, up);
    activePlay = { frame, html, rawLesson: { ...lesson }, submit: submit || null, key, local };
    let last = 0;
    w.addEventListener('message', e => {
      if (e.source !== frame.contentWindow || e.origin !== 'null' || !e.data) return;
      const m = e.data;
      if (m.kind === kind && m.key === key) {
        try {
          if (m.value == null) localStorage.removeItem(local);
          else if (typeof m.value === 'string' && m.value.length <= 2000000) localStorage.setItem(local, m.value);
          else throw Error();
        } catch (_) { warn('Keep this tab open until your teacher receives your work.'); }
      }
      if (m.kind === 'alloflow-packet-lite-submit' && typeof submitLite === 'function'
          && typeof m.reqId === 'string' && typeof m.sid === 'string' && typeof m.payload === 'string') {
        submitLite(m.sid, m.payload, () => {
          frame.contentWindow?.postMessage({ kind: 'alloflow-packet-lite-collected', reqId: m.reqId }, '*');
        }).then(
          receipt => frame.contentWindow?.postMessage({ kind: 'alloflow-packet-lite-submit-reply', reqId: m.reqId, ok: receipt?.ok === true, filename: receipt?.filename }, '*'),
          err => frame.contentWindow?.postMessage({ kind: 'alloflow-packet-lite-submit-reply', reqId: m.reqId, ok: false, error: err?.message || 'failed' }, '*')
        );
      }
      if (m.kind === 'alloflow-packet-save' && typeof m.text === 'string' && m.text.length <= 4000000 &&
          /\.(csv|json)$/i.test(m.name) && Date.now() - last > 800) {
        last = Date.now();
        const _hb = w && w.AlloPacketStudioHelpers;
        const outName = 'Practice-results.' + (/\.csv$/i.test(m.name) ? 'csv' : 'json');
        if (_hb && typeof _hb.downloadBlob === 'function') {
          _hb.downloadBlob(doc, w, outName, m.text, 'application/octet-stream', { revokeMs: 30000 });
        } else {
          const a = doc.createElement('a');
          const href = URL.createObjectURL(new Blob([m.text], { type: 'application/octet-stream' }));
          a.href = href;
          a.download = outName;
          let ok = false;
          try {
            a.click();
            ok = true;
          } finally {
            setTimeout(() => { try { URL.revokeObjectURL(href); } catch (_) {} }, ok ? 30000 : 0);
          }
        }
      }
    });
    $('welcome').hidden = true;
    doc.body.appendChild(frame);
  }
  const offlineMeta = doc.querySelector('meta[name="alloflow-offline-only"]');
  const isOfflineOnly = !!(offlineMeta && String(offlineMeta.getAttribute('content') || '').trim() === '1');
  if (isOfflineOnly) {
    Array.prototype.forEach.call(doc.querySelectorAll('a[href*="packets-feedback.html"]'), function (a) { a.hidden = true; });
    const foot = doc.querySelector('footer');
    if (foot && !foot.querySelector('a:not([hidden])')) foot.hidden = true;
  }
  function showRosterPicker(roster) {
    const picker = $('roster-picker'), choices = $('roster-choices'), pinWrap = $('roster-pin-wrap'), pinInput = $('roster-pin'), filter = $('roster-filter'), errEl = $('roster-error');
    if (!picker || !choices) throw Error(fail);
    $('status').textContent = 'Pick your code name to open your lesson.';
    $('status').setAttribute('data-cvd-cue', 'lesson-roster');
    picker.hidden = false;
    scrollIntoViewRespectingMotion(picker, { block: 'nearest' });
    announce('Pick your code name to open your lesson.');
    if (pinWrap) pinWrap.hidden = !roster.pin;
    if (errEl) { errEl.hidden = true; errEl.textContent = ''; errEl.setAttribute('data-cvd-cue', 'lesson-error'); }
    const sorted = roster.entries.slice().sort((a, b) => a.code.localeCompare(b.code, undefined, { numeric: true, sensitivity: 'base' }));
    if (filter) filter.hidden = sorted.length <= 8;
    bindRovingGroup(choices, 'button');
    const renderChoices = (query) => {
      const q = String(query || '').trim().toLowerCase();
      choices.replaceChildren();
      for (const entry of sorted) {
        if (q && !entry.code.toLowerCase().includes(q)) continue;
        const btn = doc.createElement('button');
        btn.type = 'button';
        btn.className = 'btn';
        btn.setAttribute('data-cvd-cue', 'student-code');
        btn.style.minHeight = '44px';
        btn.style.margin = '4px';
        btn.textContent = entry.code;
        btn.onclick = async () => {
          if (roster.pin && String(pinInput?.value || '').trim() !== roster.pin) {
            if (errEl) { errEl.hidden = false; errEl.textContent = 'Check the class PIN on the board and try again.'; scrollIntoViewRespectingMotion(errEl, { block: 'nearest' }); }
            announce('Check the class PIN on the board and try again.');
            pinInput?.focus();
            return;
          }
          if (errEl) { errEl.hidden = true; errEl.textContent = ''; }
          picker.hidden = true;
          $('status').textContent = 'Opening ' + entry.code + '’s lesson…';
          $('status').setAttribute('data-cvd-cue', 'lesson-loading');
          announce('Opening ' + entry.code + '’s lesson.');
          try {
            activeFragment = entry.fragment;
            const opened = await w.AlloPacketClassMailbox.open(entry.fragment);
            const html = await render({ ...opened.lesson }, opened.submit);
            play(html, opened.lesson, opened.submitLite, opened.submit);
          } catch (err) {
            picker.hidden = false;
            $('status').textContent = 'Pick your code name to open your lesson.';
            if (errEl) { errEl.hidden = false; errEl.textContent = err?.message || fail; }
          }
        };
        choices.appendChild(btn);
      }
    };
    if (filter) filter.oninput = () => renderChoices(filter.value);
    renderChoices('');
  }
  async function start() {
    if (isOfflineOnly) {
      $('again').hidden = true;
      $('status').textContent = 'This school site is set up for offline files only. Ask your teacher for your offline practice file.';
      return;
    }
    $('again').hidden = true;
    if ($('roster-picker')) $('roster-picker').hidden = true;
    $('status').textContent = 'Opening your lesson…';
    $('status').setAttribute('data-cvd-cue', 'lesson-loading');
    let ready;
    try {
      activeFragment = initialFragment;
      ready = await w.AlloPacketClassMailbox.open(initialFragment);
      if (ready && ready.kind === 'class-roster') {
        showRosterPicker(ready);
        return;
      }
      const html = await render({ ...ready.lesson }, ready.submit);
      $('status').setAttribute('data-cvd-cue', 'lesson-ready');
      play(html, ready.lesson, ready.submitLite, ready.submit);
    } catch (e) {
      const msg = ready ? fail : e.message || fail;
      $('status').textContent = msg;
      $('status').setAttribute('data-cvd-cue', 'lesson-error');
      $('again').hidden = false;
      announce(msg);
    }
  }
  doc.addEventListener('keydown', ev => {
    if (!ev || ev.repeat || ev.isComposing || ev.keyCode === 229 || ev.ctrlKey || ev.metaKey || ev.altKey) return;
    if (ev.key === 'Escape') {
      const comfort = $('lesson-comfort');
      if (comfort && comfort.open) {
        ev.preventDefault();
        comfort.open = false;
        const sum = comfort.querySelector('summary');
        if (sum && typeof sum.focus === 'function') sum.focus();
        announce('Closed reading comfort panel.');
        return;
      }
      const wEl = $('warning');
      if (wEl && !wEl.hidden) {
        ev.preventDefault();
        wEl.hidden = true;
        announce('Dismissed warning.');
        return;
      }
      const rErr = $('roster-error');
      if (rErr && !rErr.hidden) {
        ev.preventDefault();
        rErr.hidden = true;
        announce('Dismissed PIN message.');
      }
      return;
    }
    if ((ev.key === 'c' || ev.key === 'C') && !isEditableTarget(ev.target)) {
      ev.preventDefault();
      toggleCvdPalette();
    }
  });
  ensureSrStatus();
  mountLessonComfort();
  $('again').onclick = start;
  start();
})(window, document);
