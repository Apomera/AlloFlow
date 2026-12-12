// The preview page (packets-try.html). Makers open it with the blob: address of the built file after #.
// That address is held in the maker tab's memory: read here, never sent. The file runs in a sandboxed frame.
// Teacher tools connect to the open maker tab over BroadcastChannel on this origin.
(function () {
  'use strict';
  if (typeof window !== 'object' || window === null || typeof document !== 'object' || document === null || !window.location) return;
  var doc = document;
  var CHANNEL = 'alloflow-packets-preview';
  var STORE_KIND = 'alloflow-packet-store';
  var NAV_KIND = 'alloflow-packet-nav';
  var SAVE_KIND = 'alloflow-packet-save';
  var PRINT_KIND = 'alloflow-packet-print';
  var MAX_SAVE = 20 * 1024 * 1024;
  var MAX_PRINT_HTML = 4 * 1024 * 1024;
  var SAVE_TYPES = { csv: 'text/csv;charset=utf-8', json: 'application/json' };
  var PRINT_CSP = "default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; form-action 'none'; base-uri 'none'";
  var activeDlUrls = typeof Set === 'function' ? new Set() : null;
  var printFrame = null;
  var lastSave = 0;
  var lastPrint = 0;
  var busyTimer = null;
  var fail = function () {
    clearBusyTimer();
    stopSpeech();
    revokeBlob();
    revokeAllDlUrls();
    removePrintFrame();
    if (frame && frame.parentNode) { try { frame.parentNode.removeChild(frame); } catch (_) {} }
    frame = null;
    if (channel && typeof channel.close === 'function') {
      try { channel.close(); } catch (_) {}
      channel = null;
    }
    if (presentBtn) presentBtn.hidden = true;
    if (barHost) barHost.hidden = true;
    var waitEl = doc.getElementById('try-wait');
    var probEl = doc.getElementById('try-problem');
    if (waitEl) waitEl.hidden = true;
    if (probEl) probEl.hidden = false;
  };
  var origin = String(window.location.origin || '');
  var address = String(window.location.hash || '').slice(1);
  var mine = 'blob:' + origin + '/';
  if (!origin || origin === 'null' || address.indexOf(mine) !== 0 || typeof window.fetch !== 'function') { fail(); return; }

  // A class presentation may still be open when the teacher personalizes a
  // later copy. Check the actual file before displaying any live replacement.
  var classView = window.location.search === '?present=1';
  function canDisplay(html) {
    if (!classView) return true;
    var block = /<script type="application\/json" id="packet-manifest">([\s\S]*?)<\/script>/.exec(html);
    try {
      var manifest = block && JSON.parse(block[1]);
      if (manifest && manifest.kind === 'alloflow-packet-manifest' && !manifest.learner) return true;
    } catch (_) {}
    if (presenting) setPresent(false);
    fail();
    var problem = doc.getElementById('try-problem');
    if (problem) {
      problem.querySelector('h2').textContent = 'Use a shared file to present';
      problem.querySelector('p').textContent = 'Go back to the maker and choose one shared file without a student code name.';
    }
    return false;
  }

  var barHost = doc.getElementById('try-edit');
  var frame = null;
  var blobUrl = '';
  var navToken = '';
  var snapItems = Object.create(null);
  var MAX_SNAP_KEYS = 64;
  var MAX_SNAP_VALUE = 512 * 1024;
  var MAX_HTML_CHARS = 60 * 1024 * 1024;
  function isSafeSnapKey(key) {
    return typeof key === 'string' && key.length > 0 && key.length <= 256
      && key !== '__proto__' && key !== 'constructor' && key !== 'prototype';
  }
  function makeNavToken() {
    var hex = '0123456789abcdef';
    var out = '';
    var bytes = null;
    try {
      if (window.crypto && typeof window.crypto.getRandomValues === 'function') {
        bytes = window.crypto.getRandomValues(new window.Uint8Array(16));
      }
    } catch (_) {}
    for (var i = 0; i < 16; i++) {
      var b = bytes ? bytes[i] : Math.floor(Math.random() * 256);
      out += hex[(b >> 4) & 15] + hex[b & 15];
    }
    return out;
  }
  var channel = null;
  var pendingFocus = '';
  var pendingNavFocus = '';
  var navAnnounced = false;
  var busyBar = false;
  var closed = false;

  function withSnapshot(html, items, token) {
    var clean = String(html || '').replace(/<script\b[^>]*id="packet-store-snapshot"[^>]*>[\s\S]*?<\/script>/gi, '');
    var payload = { kind: STORE_KIND, items: items || {} };
    if (typeof token === 'string' && token.length >= 16) payload.nav = token;
    var json = JSON.stringify(payload)
      .replace(/</g, '\\u003c')
      .replace(/>/g, '\\u003e')
      .replace(/&/g, '\\u0026')
      .replace(/\u2028/g, '\\u2028')
      .replace(/\u2029/g, '\\u2029');
    var block = '<script type="application/json" id="packet-store-snapshot">' + json + '</script>';
    // In the head, BEFORE the file's own script: the player reads the block once, while it starts. Put before
    // </body> (as it was until 2026-11-16) it came after the script, the player found nothing, said "This browser
    // cannot keep your work" on every screen and never told this page which question was showing, so the teacher
    // bar stayed on question 1 and "Remove question" removed question 1. packets-open.js has always done it this way.
    var at = clean.search(/<\/head\s*>/i);
    return at >= 0 ? clean.slice(0, at) + block + clean.slice(at) : block + clean;
  }

  function revokeBlob() {
    if (blobUrl && typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
      try { URL.revokeObjectURL(blobUrl); } catch (_) {}
      blobUrl = '';
    }
  }
  function revokeDlUrl(u) {
    if (!u) return;
    if (activeDlUrls) activeDlUrls.delete(u);
    if (typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
      try { URL.revokeObjectURL(u); } catch (_) {}
    }
  }
  function revokeAllDlUrls() {
    if (!activeDlUrls) return;
    activeDlUrls.forEach(function (u) {
      if (typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
        try { URL.revokeObjectURL(u); } catch (_) {}
      }
    });
    activeDlUrls.clear();
  }
  function removePrintFrame() {
    if (printFrame && printFrame.parentNode) {
      try { printFrame.parentNode.removeChild(printFrame); } catch (_) {}
    }
    printFrame = null;
  }
  function clearBusyTimer() {
    if (busyTimer !== null) { clearTimeout(busyTimer); busyTimer = null; }
  }
  function armBusyTimer() {
    clearBusyTimer();
    busyTimer = setTimeout(function () {
      busyTimer = null;
      if (!busyBar || closed) return;
      busyBar = false;
      if (lastBar) {
        var recovered = Object.assign({}, lastBar, { busy: false, said: 'The maker tab did not respond in time. Try again.' });
        renderBar(recovered);
      } else if (barHost) {
        Array.prototype.forEach.call(barHost.querySelectorAll('button, select'), function (b) { b.disabled = false; });
      }
    }, 12000);
  }
  function saveFor(data) {
    var name = data.name;
    var ext = typeof name === 'string' ? (/\.(csv|json)$/.exec(name) || [])[1] : '';
    if (!ext || name.length > 160 || /[\\/:*?"<>|]/.test(name) || !Array.prototype.every.call(name, function (c) { return c.charCodeAt(0) >= 32; })) return;
    var typeOk = data.type === SAVE_TYPES[ext] || (ext === 'json' && data.type === 'application/json;charset=utf-8');
    if (!typeOk || typeof data.text !== 'string' || data.text.length > MAX_SAVE) return;
    var now = Date.now();
    if (now - lastSave < 800) return;
    var pressed = !window.navigator || !window.navigator.userActivation || window.navigator.userActivation.isActive;
    if (!pressed) return;
    if (typeof Blob !== 'function' || typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function') return;
    lastSave = now;
    var url = URL.createObjectURL(new Blob([data.text], { type: data.type }));
    if (activeDlUrls) activeDlUrls.add(url);
    var a = doc.createElement('a');
    a.href = url;
    a.download = name;
    a.hidden = true;
    doc.body.appendChild(a);
    a.click();
    if (a.parentNode) a.parentNode.removeChild(a);
    setTimeout(function () { revokeDlUrl(url); }, 60000);
  }
  function sanitizePrintHtml(rawHtml) {
    if (typeof rawHtml !== 'string' || !rawHtml.trim() || rawHtml.length > MAX_PRINT_HTML) return '';
    if (typeof window.DOMParser !== 'function') return '';
    var parsed = null;
    try { parsed = new window.DOMParser().parseFromString(rawHtml, 'text/html'); } catch (_) { return ''; }
    if (!parsed || !parsed.documentElement) return '';
    Array.prototype.forEach.call(parsed.querySelectorAll('script, iframe, object, embed, applet, link[rel="import"], base'), function (n) {
      if (n && n.parentNode) n.parentNode.removeChild(n);
    });
    Array.prototype.forEach.call(parsed.querySelectorAll('meta[http-equiv]'), function (m) {
      var eq = String(m.getAttribute('http-equiv') || '').trim().toLowerCase();
      if (eq === 'refresh' || eq === 'content-security-policy') {
        if (m.parentNode) m.parentNode.removeChild(m);
      }
    });
    Array.prototype.forEach.call(parsed.querySelectorAll('*'), function (el) {
      var attrs = el.attributes ? Array.prototype.slice.call(el.attributes) : [];
      attrs.forEach(function (a) {
        var an = String(a.name || '').toLowerCase();
        var av = String(a.value || '').replace(/[\x00-\x20]+/g, '');
        if (an.indexOf('on') === 0 || an === 'srcdoc') {
          el.removeAttribute(a.name);
        } else if ((an === 'href' || an === 'src' || an === 'xlink:href' || an === 'action' || an === 'formaction')
          && (/^(?:javascript|vbscript):/i.test(av) || /^data:text\/html/i.test(av))) {
          el.removeAttribute(a.name);
        }
      });
    });
    var head = parsed.head || parsed.documentElement;
    var cspMeta = parsed.createElement('meta');
    cspMeta.setAttribute('http-equiv', 'Content-Security-Policy');
    cspMeta.setAttribute('content', PRINT_CSP);
    if (head.firstChild) head.insertBefore(cspMeta, head.firstChild);
    else head.appendChild(cspMeta);
    return '<!doctype html>\n' + parsed.documentElement.outerHTML;
  }
  function printFor(data) {
    var rawHtml = typeof data.html === 'string' ? data.html : '';
    if (!rawHtml || rawHtml.length > MAX_PRINT_HTML) return;
    var now = Date.now();
    if (now - lastPrint < 800) return;
    var pressed = !window.navigator || !window.navigator.userActivation || window.navigator.userActivation.isActive;
    if (!pressed) return;
    var safeHtml = sanitizePrintHtml(rawHtml);
    if (!safeHtml) return;
    lastPrint = now;
    removePrintFrame();
    var pf = doc.createElement('iframe');
    pf.setAttribute('sandbox', 'allow-same-origin allow-modals');
    pf.setAttribute('aria-hidden', 'true');
    pf.tabIndex = -1;
    pf.style.position = 'fixed';
    pf.style.width = '0';
    pf.style.height = '0';
    pf.style.border = '0';
    pf.style.opacity = '0';
    pf.style.pointerEvents = 'none';
    printFrame = pf;
    var cleanupTimer = setTimeout(function () { if (printFrame === pf) removePrintFrame(); }, 30000);
    pf.addEventListener('load', function () {
      if (closed || printFrame !== pf) return;
      try {
        if (pf.contentWindow && typeof pf.contentWindow.addEventListener === 'function') {
          pf.contentWindow.addEventListener('afterprint', function () {
            clearTimeout(cleanupTimer);
            if (printFrame === pf) removePrintFrame();
          });
        }
        if (pf.contentWindow && typeof pf.contentWindow.print === 'function') pf.contentWindow.print();
      } catch (_) {}
    });
    pf.srcdoc = safeHtml;
    doc.body.appendChild(pf);
  }
  function onFrameMessage(event) {
    if (closed || !frame || event.source !== frame.contentWindow || event.origin !== 'null') return;
    var d = event.data;
    if (!d || typeof d !== 'object') return;
    if (d.kind === SAVE_KIND) { saveFor(d); return; }
    if (d.kind === PRINT_KIND) { printFor(d); return; }
    if (d.kind !== STORE_KIND || !isSafeSnapKey(d.key)) return;
    if (d.value == null) {
      delete snapItems[d.key];
    } else {
      var strVal = String(d.value);
      if (strVal.length > MAX_SNAP_VALUE) return;
      if (!Object.prototype.hasOwnProperty.call(snapItems, d.key) && Object.keys(snapItems).length >= MAX_SNAP_KEYS) return;
      snapItems[d.key] = strVal;
    }
    postChannel({ type: 'preview-store', id: address, key: d.key, value: d.value == null ? null : String(d.value) });
  }
  window.addEventListener('message', onFrameMessage);

  function stopSpeech() {
    try {
      if (window.speechSynthesis && typeof window.speechSynthesis.cancel === 'function') {
        window.speechSynthesis.cancel();
      }
    } catch (_) {}
  }

  function postChannel(msg) {
    if (!channel || closed) return;
    try { channel.postMessage(msg); } catch (_) {}
  }

  function showHtml(html) {
    if (!frame || closed) return;
    if (typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function' || typeof Blob !== 'function') { fail(); return; }
    stopSpeech();
    revokeBlob();
    navToken = makeNavToken();
    blobUrl = URL.createObjectURL(new Blob([withSnapshot(html, snapItems, navToken)], { type: 'text/html' }));
    frame.src = blobUrl;
  }
  function sendNav(action, index, focusKey) {
    if (!frame || !frame.contentWindow || !navToken || busyBar) return;
    pendingNavFocus = focusKey || '';
    navAnnounced = true;
    var msg = { kind: NAV_KIND, token: navToken, action: action };
    if (index !== undefined) msg.index = index;
    try { frame.contentWindow.postMessage(msg, '*'); } catch (_) {}
  }
  window.addEventListener('pagehide', function () {
    closed = true;
    clearFetchTimer();
    clearBusyTimer();
    if (fetchCtrl) { try { fetchCtrl.abort(); } catch (_) {} }
    stopSpeech();
    revokeBlob();
    revokeAllDlUrls();
    removePrintFrame();
    if (channel && typeof channel.close === 'function') {
      try { channel.close(); } catch (_) {}
      channel = null;
    }
  });

  // 2026-11-18: "Hide answers" leaves the question's word out of the bar (the word is the answer in Word Sounds and
  // vocabulary), for a preview shown to a class. Off when a preview opens; this page keeps nothing in the browser.
  var hideAnswers = false;
  var moreOpen = false;
  var lastBar = null;
  function renderBar(bar) {
    if (!barHost) return;
    var activeNav = doc.activeElement && barHost.contains(doc.activeElement)
      ? String(doc.activeElement.getAttribute('data-preview-nav') || '')
      : '';
    var activeAct = !activeNav && doc.activeElement && barHost.contains(doc.activeElement)
      ? String(doc.activeElement.getAttribute('data-preview-act') || '')
      : '';
    var activeControl = '';
    if (!activeNav && !activeAct && doc.activeElement && barHost.contains(doc.activeElement)) {
      if (doc.activeElement.hasAttribute('data-preview-more')) activeControl = 'more';
      else if (doc.activeElement.hasAttribute('data-preview-hide')) activeControl = 'hide';
    }
    lastBar = bar;
    // Mirror only the position in the collapsed teacher menu, never the word or answer.
    if (menuProgress) {
      var position = bar && !bar.hidden && bar.nav;
      menuProgress.hidden = !position || !(position.total > 0);
      if (!menuProgress.hidden) {
        menuProgress.max = position.total;
        menuProgress.value = position.finished ? position.total : position.started ? position.index + 1 : 0;
      }
    }
    barHost.textContent = '';
    if (!bar || bar.hidden) { clearBusyTimer(); busyBar = false; barHost.hidden = true; return; }
    busyBar = !!bar.busy;
    if (!busyBar) clearBusyTimer();
    barHost.classList.toggle('try-more-open', moreOpen);
    var hide = doc.createElement('button');
    hide.type = 'button';
    hide.className = 'btn btn-small try-hide try-edit-extra';
    hide.setAttribute('data-preview-hide', '');
    hide.setAttribute('aria-pressed', String(hideAnswers));
    hide.textContent = 'Hide answers';
    hide.addEventListener('click', function () {
      hideAnswers = !hideAnswers;
      answersByPresent = false;
      renderBar(lastBar);
      var again = barHost.querySelector('[data-preview-hide]');
      if (again) again.focus();
    });
    barHost.appendChild(hide);
    var shown = hideAnswers && typeof bar.whereQuiet === 'string' ? bar.whereQuiet : bar.where;
    if (shown) {
      var where = doc.createElement('span');
      where.className = 'try-edit-where';
      where.textContent = String(shown);
      barHost.appendChild(where);
    }
    var nav = bar.nav && typeof bar.nav === 'object' ? bar.nav : null;
    if (nav && Number(nav.total) > 0) {
      var navGroup = doc.createElement('div');
      navGroup.className = 'try-edit-nav';
      var prevBtn = doc.createElement('button');
      prevBtn.type = 'button';
      prevBtn.className = 'btn btn-small';
      prevBtn.setAttribute('data-preview-nav', 'prev');
      prevBtn.disabled = !!(busyBar || !nav.canPrev);
      prevBtn.textContent = 'Previous';
      prevBtn.addEventListener('click', function () {
        if (prevBtn.disabled) return;
        sendNav('prev', undefined, 'prev');
      });
      navGroup.appendChild(prevBtn);
      var skipBtn = doc.createElement('button');
      skipBtn.type = 'button';
      skipBtn.className = 'btn btn-small';
      skipBtn.setAttribute('data-preview-nav', 'next');
      skipBtn.disabled = !!(busyBar || !nav.canNext);
      skipBtn.textContent = 'Skip';
      skipBtn.addEventListener('click', function () {
        if (skipBtn.disabled) return;
        sendNav('next', undefined, 'next');
      });
      navGroup.appendChild(skipBtn);
      var navItems = Array.isArray(nav.items) ? nav.items : [];
      if (navItems.length) {
        var jump = doc.createElement('select');
        jump.className = 'try-nav-select try-edit-extra';
        jump.setAttribute('data-preview-nav', 'goto');
        jump.setAttribute('aria-label', 'Jump to question');
        jump.disabled = !!busyBar;
        if (!nav.started && !nav.finished) {
          var startOpt = doc.createElement('option');
          startOpt.value = '';
          startOpt.disabled = true;
          startOpt.hidden = true;
          startOpt.textContent = 'Start screen';
          jump.appendChild(startOpt);
        }
        navItems.forEach(function (entry, idx) {
          if (!entry || typeof entry !== 'object') return;
          var opt = doc.createElement('option');
          var val = typeof entry.index === 'number' ? entry.index : idx;
          opt.value = String(val);
          opt.textContent = hideAnswers && typeof entry.quietLabel === 'string'
            ? entry.quietLabel
            : String(entry.label || ('Question ' + (val + 1)));
          jump.appendChild(opt);
        });
        var endOpt = doc.createElement('option');
        endOpt.value = 'end';
        endOpt.textContent = 'End screen';
        jump.appendChild(endOpt);
        jump.value = nav.finished ? 'end' : (!nav.started ? '' : String(Math.max(0, Math.min(Number(nav.index) || 0, navItems.length - 1))));
        jump.addEventListener('change', function () {
          if (jump.disabled) return;
          var chosen = jump.value;
          if (!chosen) return;
          if (chosen === 'end') sendNav('goto', 'end', 'goto');
          else sendNav('goto', Number(chosen), 'goto');
        });
        navGroup.appendChild(jump);
      }
      barHost.appendChild(navGroup);
    }
    var list = Array.isArray(bar.buttons) ? bar.buttons : [];
    if (list.length) {
      var group = doc.createElement('div');
      group.className = 'try-edit-actions try-edit-extra';
      list.forEach(function (spec) {
        if (!spec || !spec.action) return;
        var btn = doc.createElement('button');
        btn.type = 'button';
        btn.className = 'btn btn-small';
        btn.setAttribute('data-preview-act', String(spec.action));
        btn.disabled = !!(busyBar || spec.disabled);
        btn.textContent = String(spec.label || spec.action);
        btn.addEventListener('click', function () {
          if (!channel || busyBar || btn.disabled) return;
          pendingFocus = String(spec.action);
          pendingNavFocus = '';
          navAnnounced = false;
          busyBar = true;
          armBusyTimer();
          Array.prototype.forEach.call(barHost.querySelectorAll('button, select'), function (b) { b.disabled = true; });
          postChannel({ type: 'preview-act', id: address, action: String(spec.action) });
        });
        group.appendChild(btn);
      });
      barHost.appendChild(group);
    }
    var moreBtn = doc.createElement('button');
    moreBtn.type = 'button';
    moreBtn.className = 'btn btn-small try-more-btn';
    moreBtn.setAttribute('data-preview-more', '');
    moreBtn.setAttribute('aria-expanded', String(moreOpen));
    moreBtn.textContent = moreOpen ? 'Less' : 'More';
    moreBtn.addEventListener('click', function () {
      moreOpen = !moreOpen;
      barHost.classList.toggle('try-more-open', moreOpen);
      moreBtn.setAttribute('aria-expanded', String(moreOpen));
      moreBtn.textContent = moreOpen ? 'Less' : 'More';
    });
    barHost.appendChild(moreBtn);
    var editSaid = String(bar.said || '');
    if (editSaid && !navAnnounced) {
      var said = doc.createElement('span');
      said.className = 'try-edit-said';
      said.setAttribute('role', 'status');
      said.textContent = editSaid;
      barHost.appendChild(said);
    }
    if (navAnnounced && shown) {
      var navStatus = doc.createElement('span');
      navStatus.className = 'sr-only';
      navStatus.setAttribute('data-preview-nav-status', '');
      navStatus.setAttribute('role', 'status');
      navStatus.textContent = String(shown);
      barHost.appendChild(navStatus);
    }
    barHost.hidden = false;
    if (!busyBar && (pendingFocus || activeAct)) {
      var wantAct = pendingFocus || activeAct;
      var target = null;
      var actBtns = barHost.querySelectorAll('[data-preview-act]');
      for (var ai = 0; ai < actBtns.length; ai++) {
        if (actBtns[ai].getAttribute('data-preview-act') === wantAct) { target = actBtns[ai]; break; }
      }
      pendingFocus = '';
      pendingNavFocus = '';
      if (target && !target.disabled) target.focus();
      else if (wantAct) {
        var first = barHost.querySelector('button:not(:disabled)');
        if (first) first.focus();
      }
    } else if (!busyBar && (pendingNavFocus || activeNav)) {
      var wantNav = pendingNavFocus || activeNav;
      pendingNavFocus = '';
      if (wantNav === 'prev' || wantNav === 'next' || wantNav === 'goto') {
        var navTarget = barHost.querySelector('[data-preview-nav="' + wantNav + '"]');
        if (navTarget && !navTarget.disabled) {
          navTarget.focus();
        } else if (wantNav === 'next' || wantNav === 'prev') {
          var fallbackNav = barHost.querySelector('[data-preview-nav="' + (wantNav === 'next' ? 'prev' : 'next') + '"]');
          if (fallbackNav && !fallbackNav.disabled) fallbackNav.focus();
        }
      }
    } else if (!busyBar && activeControl) {
      var ctrlTarget = barHost.querySelector(activeControl === 'more' ? '[data-preview-more]' : '[data-preview-hide]');
      if (ctrlTarget && !ctrlTarget.disabled) ctrlTarget.focus();
    }
  }

  // 2026-11-18: Present, for a teacher showing the file to a group. The top of this page (the word Preview and the
  // teacher tools) slides away and the file fills the screen, in full screen where the browser allows it. The top
  // comes back while the pointer is at the top edge, while a control in it has keyboard focus, or from the tab under
  // it. Present turns Hide answers on, and off again after unless the teacher changed it. Esc, or Present again, ends it.
  var presentBtn = doc.getElementById('try-present');
  var tab = doc.getElementById('try-tab');
  if (tab && !tab.querySelector('.try-tab-label')) {
    var tabLabel = doc.createElement('span');
    tabLabel.className = 'try-tab-label';
    tabLabel.setAttribute('aria-hidden', 'true');
    tabLabel.textContent = 'Menu';
    tab.insertBefore(tabLabel, tab.firstChild);
  }
  var menuProgress = null;
  if (tab) {
    menuProgress = doc.createElement('progress');
    menuProgress.className = 'try-menu-progress';
    menuProgress.hidden = true;
    menuProgress.setAttribute('aria-hidden', 'true');
    tab.appendChild(menuProgress);
  }
  var presenting = false;
  var wentFull = false;
  var answersByPresent = false;
  function fullNow() { return doc.fullscreenElement || doc.webkitFullscreenElement || null; }
  function setOpen(open) {
    doc.body.classList.toggle('try-open', !!open);
    tab.setAttribute('aria-expanded', String(!!open));
  }
  function setPresent(on, startInTab) {
    if (!!on === presenting) return;
    presenting = !!on;
    doc.body.classList.toggle('try-present', presenting);
    doc.body.classList.remove('try-no-full');
    presentBtn.setAttribute('aria-pressed', String(presenting));
    presentBtn.textContent = presenting ? 'Exit present' : 'Present';
    tab.hidden = !presenting;
    setOpen(false);
    if (presenting && !hideAnswers) { hideAnswers = true; answersByPresent = true; if (lastBar) renderBar(lastBar); }
    if (!presenting && answersByPresent) { hideAnswers = false; answersByPresent = false; if (lastBar) renderBar(lastBar); }
    var root = doc.documentElement;
    if (presenting) {
      var ask = root.requestFullscreen || root.webkitRequestFullscreen;
      var onDeclined = function () {
        wentFull = false;
        if (!presenting) return;
        doc.body.classList.add('try-no-full');
        tab.hidden = false;
        tab.setAttribute('aria-label', 'Top bar (press Escape to exit)');
        try { tab.focus(); } catch (_) {}
      };
      if (!startInTab && ask && !fullNow()) {
        wentFull = true;
        try {
          var asked = ask.call(root);
          if (asked && typeof asked.catch === 'function') asked.catch(onDeclined);
          if (frame) frame.focus();
        } catch (_) { onDeclined(); }
      } else {
        wentFull = false;
        doc.body.classList.add('try-no-full');
        tab.setAttribute('aria-label', 'Top bar (press Escape to exit)');
        if (frame) frame.focus();
      }
    } else {
      tab.setAttribute('aria-label', 'Top bar');
      var leave = doc.exitFullscreen || doc.webkitExitFullscreen;
      if (wentFull && fullNow() && leave) { try { leave.call(doc); } catch (_) {} }
      wentFull = false;
    }
  }
  if (presentBtn && tab) {
    presentBtn.addEventListener('click', function () { setPresent(!presenting); });
    tab.addEventListener('click', function () { setOpen(!doc.body.classList.contains('try-open')); });
    var onEscape = function (event) {
      if (!presenting || !event || event.isComposing || event.keyCode === 229 || event.key !== 'Escape') return;
      setPresent(false);
      presentBtn.focus();
    };
    window.addEventListener('keydown', onEscape);
    var onFull = function () { if (presenting && wentFull && !fullNow()) setPresent(false); };
    doc.addEventListener('fullscreenchange', onFull);
    doc.addEventListener('webkitfullscreenchange', onFull);
  }

  function wireChannel() {
    if (typeof window.BroadcastChannel !== 'function') return;
    try { channel = new window.BroadcastChannel(CHANNEL); } catch (_) { channel = null; }
    if (!channel) return;
    if (typeof channel.unref === 'function') channel.unref();
    channel.onmessage = function (event) {
      var msg = event && event.data;
      if (!msg || typeof msg !== 'object' || msg.id !== address) return;
      if (msg.type === 'preview-bar') { renderBar(msg.bar || msg); return; }
      if (msg.type === 'preview-reload') {
        if (typeof msg.html !== 'string' || msg.html.length > MAX_HTML_CHARS || !/^<!doctype html>/i.test(msg.html) || msg.html.indexOf('id="packet-manifest"') < 0) return;
        if (!canDisplay(msg.html)) return;
        clearBusyTimer();
        navAnnounced = false;
        if (msg.snapshot && typeof msg.snapshot === 'object' && !Array.isArray(msg.snapshot)) {
          var nextSnap = Object.create(null);
          var snapKeys = Object.keys(msg.snapshot);
          var kept = 0;
          for (var si = 0; si < snapKeys.length && kept < MAX_SNAP_KEYS; si++) {
            var sk = snapKeys[si];
            if (!isSafeSnapKey(sk)) continue;
            var sv = msg.snapshot[sk];
            if (typeof sv === 'string' && sv.length <= MAX_SNAP_VALUE) { nextSnap[sk] = sv; kept++; }
          }
          snapItems = nextSnap;
        } else {
          snapItems = Object.create(null);
        }
        showHtml(msg.html);
        if (msg.bar) renderBar(msg.bar);
        return;
      }
      if (msg.type === 'preview-stop') { renderBar({ hidden: true }); }
    };
    postChannel({ type: 'preview-hello', id: address });
  }

  var fetchCtrl = typeof window.AbortController === 'function' ? new window.AbortController() : null;
  var fetchTimer = fetchCtrl ? setTimeout(function () { try { fetchCtrl.abort(); } catch (_) {} }, 15000) : null;
  var clearFetchTimer = function () { if (fetchTimer !== null) { clearTimeout(fetchTimer); fetchTimer = null; } };
  window.fetch(address, fetchCtrl ? { signal: fetchCtrl.signal } : undefined).then(function (reply) {
    if (closed) throw new Error('closed');
    if (!reply || !reply.ok) throw new Error('gone');
    var cl = Number(reply.headers && typeof reply.headers.get === 'function' ? reply.headers.get('content-length') : NaN);
    if (isFinite(cl) && cl > MAX_HTML_CHARS) throw new Error('too big');
    return reply.text();
  }).then(function (html) {
    clearFetchTimer();
    if (closed) return;
    if (typeof html !== 'string' || html.length > MAX_HTML_CHARS || !/^<!doctype html>/i.test(html) || html.indexOf('id="packet-manifest"') < 0) throw new Error('not a file from a maker');
    if (!canDisplay(html)) return;
    var mainEl = doc.getElementById('try-main');
    if (!mainEl) throw new Error('missing host');
    frame = doc.createElement('iframe');
    frame.className = 'try-frame';
    frame.title = 'The file a student gets';
    frame.setAttribute('sandbox', 'allow-scripts allow-downloads');
    showHtml(html);
    var waitEl = doc.getElementById('try-wait');
    if (waitEl) waitEl.hidden = true;
    mainEl.appendChild(frame);
    if (presentBtn) presentBtn.hidden = false;
    // A new tab has no fullscreen gesture. The teacher can opt in from its menu.
    if (classView && presentBtn && tab) setPresent(true, true);
    wireChannel();
  }).catch(function () {
    clearFetchTimer();
    if (!closed) fail();
  });
})();
