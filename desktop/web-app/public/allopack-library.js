(function () {
  'use strict';
  if (typeof window !== 'object' || !window || typeof document !== 'object' || !document) return;
  var form = document.getElementById('pack-filters');
  if (!form) return;
  var topics = Array.from(document.querySelectorAll('.pack-topic'));
  var search = document.getElementById('pack-search');
  var subject = document.getElementById('pack-subject');
  var grade = document.getElementById('pack-grade');
  function normalize(text) { return String(text == null ? '' : text).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[-_]/g, ' '); }
  function matchesGrade(value, wanted) {
    if (!wanted) return true;
    var raw = String(value == null ? '' : value).trim().toLowerCase();
    var target = String(wanted).trim().toLowerCase();
    if (!raw) return false;
    if (target === 'k' || target === 'pre-k' || target === 'prek') {
      return /\b(?:pre-?k|kindergarten|k)\b/.test(raw);
    }
    var targetNum = Number(target);
    if (!Number.isFinite(targetNum)) return raw.indexOf(target) !== -1;
    var rangeMatch = raw.match(/(pre-?k|kindergarten|\bk|\d+)\s*(?:-|–|—|to)\s*(\d+)/);
    if (rangeMatch) {
      var loToken = rangeMatch[1];
      var lo = (loToken === 'k' || loToken === 'kindergarten') ? 0 : /^pre-?k$/.test(loToken) ? -1 : Number(loToken);
      var hi = Number(rangeMatch[2]);
      if (Number.isFinite(lo) && Number.isFinite(hi) && targetNum >= Math.min(lo, hi) && targetNum <= Math.max(lo, hi)) return true;
    }
    var numbers = raw.match(/\d+/g) || [];
    for (var i = 0; i < numbers.length; i++) {
      if (Number(numbers[i]) === targetNum) return true;
    }
    return false;
  }
  function ensureSrStatus() {
    var node = document.getElementById('pack-sr-status');
    if (!node && document.body) {
      node = document.createElement('div');
      node.id = 'pack-sr-status';
      node.className = 'sr-only';
      node.setAttribute('role', 'status');
      node.setAttribute('aria-live', 'polite');
      node.setAttribute('aria-atomic', 'true');
      document.body.appendChild(node);
    }
    return node;
  }
  function announce(msg) {
    var node = ensureSrStatus();
    if (node) node.textContent = String(msg == null ? '' : msg);
  }
  function prefersReducedMotion() {
    try {
      return !!(window && typeof window.matchMedia === 'function'
        && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (_) {
      return false;
    }
  }
  function scrollIntoViewRespectingMotion(node, opts) {
    if (!node || typeof node.scrollIntoView !== 'function') return;
    var behavior = prefersReducedMotion() ? 'auto' : ((opts && opts.behavior) || 'smooth');
    var block = (opts && opts.block) || 'nearest';
    try { node.scrollIntoView({ behavior: behavior, block: block }); }
    catch (_) { try { node.scrollIntoView(); } catch (__) {} }
  }
  function isEditableTarget(target) {
    if (!target) return false;
    var tag = target.tagName;
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || !!target.isContentEditable;
  }
  function wireRovingButtons(container, selector) {
    if (!container || container.getAttribute('data-roving-wired') === '1') return;
    container.setAttribute('data-roving-wired', '1');
    container.addEventListener('keydown', function (ev) {
      if (!ev || ev.ctrlKey || ev.metaKey || ev.altKey || ev.isComposing || ev.keyCode === 229) return;
      var k = ev.key;
      if (k !== 'ArrowRight' && k !== 'ArrowLeft' && k !== 'Home' && k !== 'End') return;
      var items = Array.prototype.slice.call(container.querySelectorAll(selector)).filter(function (n) { return !n.hidden && !n.disabled; });
      if (items.length < 2) return;
      var idx = items.indexOf(document.activeElement);
      if (idx < 0) return;
      ev.preventDefault();
      var next = idx;
      if (k === 'ArrowRight') next = (idx + 1) % items.length;
      else if (k === 'ArrowLeft') next = (idx - 1 + items.length) % items.length;
      else if (k === 'Home') next = 0;
      else if (k === 'End') next = items.length - 1;
      if (items[next] && typeof items[next].focus === 'function') items[next].focus();
    });
  }
  function isCvdActive() {
    return !!(document.documentElement && document.documentElement.getAttribute('data-cvd-palette') === 'okabe-ito');
  }
  function applyCvdPalette(on) {
    var active = !!on;
    if (document.documentElement) {
      if (active) document.documentElement.setAttribute('data-cvd-palette', 'okabe-ito');
      else document.documentElement.removeAttribute('data-cvd-palette');
    }
    Array.prototype.forEach.call(document.querySelectorAll('[data-cvd-toggle="1"]'), function (btn) {
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      btn.textContent = active ? 'Colorblind palette: On' : 'Colorblind palette';
    });
  }
  function toggleCvdPalette() {
    var next = !isCvdActive();
    applyCvdPalette(next);
    announce(next ? 'Okabe-Ito colorblind palette turned on.' : 'Okabe-Ito colorblind palette turned off.');
  }
  function mountCvdToggle() {
    var existing = document.getElementById('pack-cvd-toggle');
    if (existing) {
      applyCvdPalette(isCvdActive());
      return existing;
    }
    var active = isCvdActive();
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'pack-cvd-toggle';
    btn.className = 'pack-cvd-toggle';
    btn.setAttribute('data-cvd-toggle', '1');
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    btn.textContent = active ? 'Colorblind palette: On' : 'Colorblind palette';
    btn.addEventListener('click', toggleCvdPalette);
    form.appendChild(btn);
    return btn;
  }
  function subjectCue(raw) {
    var s = normalize(raw).trim();
    if (!s) return 'general';
    if (s.indexOf('math') !== -1) return 'math';
    if (s.indexOf('science') !== -1) return 'science';
    if (s.indexOf('english') !== -1 || s.indexOf('ela') !== -1) return 'ela';
    if (s.indexOf('social') !== -1) return 'social-studies';
    if (s.indexOf('sel') !== -1 || s.indexOf('character') !== -1) return 'sel';
    return s.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'general';
  }
  function applyCardCues() {
    topics.forEach(function (topic) {
      var cue = subjectCue(topic.dataset.packSubject);
      topic.setAttribute('data-cvd-cue', cue);
      var meta = topic.querySelector('.pack-topic-meta');
      if (meta) meta.setAttribute('data-cvd-cue', cue);
      topic.querySelectorAll('.pack-version').forEach(function (ver) {
        ver.setAttribute('data-cvd-cue', cue);
      });
      topic.querySelectorAll('.pack-actions').forEach(function (act) {
        wireRovingButtons(act, 'a, button');
      });
    });
  }
  function setStatus(text) {
    var el = document.getElementById('pack-copy-status');
    if (el) el.textContent = text;
    announce(text);
  }
  function isSafeCopyUrl(raw) {
    var s = String(raw || '').trim();
    if (!s || /[\u0000-\u001f\u007f]/.test(s)) return false;
    if (/^\/p\/[A-Za-z0-9_-]+$/.test(s)) return true;
    try {
      var parsed = new URL(s);
      if (parsed.username || parsed.password) return false;
      if (parsed.protocol === 'https:') return true;
      if (parsed.protocol === 'http:') {
        var host = (parsed.hostname || '').toLowerCase();
        return host === 'localhost' || host === '127.0.0.1' || host === '[::1]';
      }
      return false;
    } catch (_) { return false; }
  }
  function isSameOriginHttpUrl(raw) {
    try {
      var parsed = new URL(String(raw || ''), window.location.href);
      if (parsed.username || parsed.password) return false;
      return (parsed.protocol === 'https:' || parsed.protocol === 'http:') && parsed.origin === window.location.origin;
    } catch (_) { return false; }
  }
  function syncQueryParams(searchVal, subjectVal, gradeVal) {
    if (!window.history || typeof window.history.replaceState !== 'function' || typeof URLSearchParams !== 'function') return;
    try {
      var params = new URLSearchParams(window.location.search || '');
      if (searchVal) params.set('q', searchVal); else params.delete('q');
      if (subjectVal) params.set('subject', subjectVal); else params.delete('subject');
      if (gradeVal) params.set('grade', gradeVal); else params.delete('grade');
      var qs = params.toString();
      var nextUrl = window.location.pathname + (qs ? '?' + qs : '') + (window.location.hash || '');
      window.history.replaceState(null, '', nextUrl);
    } catch (_) { /* Ignore history restrictions in opaque origins or test harnesses. */ }
  }
  function applyInitialQueryParams() {
    if (typeof URLSearchParams !== 'function') return false;
    try {
      var params = new URLSearchParams(window.location.search || '');
      var applied = false;
      var q = params.get('q');
      if (search && q) { search.value = String(q).slice(0, 200); applied = true; }
      var subj = params.get('subject');
      if (subject && subj) {
        var validSubj = Array.from(subject.options || []).some(function (opt) { return opt.value === subj; });
        if (validSubj) { subject.value = subj; applied = true; }
      }
      var gr = params.get('grade');
      if (grade && gr) {
        var validGr = Array.from(grade.options || []).some(function (opt) { return opt.value === gr; });
        if (validGr) { grade.value = gr; applied = true; }
      }
      return applied;
    } catch (_) { return false; }
  }
  function filter(skipUrlSync) {
    var searchVal = search ? String(search.value || '').slice(0, 200) : '';
    var subjectVal = subject ? String(subject.value || '') : '';
    var gradeVal = grade ? String(grade.value || '') : '';
    var terms = normalize(searchVal).trim().split(/\s+/).filter(Boolean).slice(0, 12), count = 0, versions = 0;
    topics.forEach(function (topic) {
      var hay = normalize(topic.dataset.packSearch);
      topic.hidden = !terms.every(function (term) { return hay.indexOf(term) !== -1; }) || (subjectVal && topic.dataset.packSubject !== subjectVal) || !matchesGrade(topic.dataset.packGrade, gradeVal);
      if (!topic.hidden) { count++; versions += topic.querySelectorAll('[data-pack-id]').length; }
    });
    var results = document.getElementById('pack-results');
    if (results) {
      var countLabel = results.dataset.packCountLabel || 'pack versions';
      if (versions === 1) countLabel = countLabel === 'packs' ? 'pack' : 'pack version';
      var anyFilter = terms.length || subjectVal || gradeVal;
      results.textContent = (anyFilter ? count + ' of ' : '') + topics.length + ' topics · ' + versions + ' ' + countLabel;
      if (!skipUrlSync) announce(results.textContent);
    }
    var emptyEl = document.getElementById('pack-empty');
    if (emptyEl) emptyEl.hidden = count !== 0;
    // Unfiltered, show the first packs and the rest on request; any filter shows every match.
    // data-pack-more (not hidden) so filtering keeps its own meaning.
    var unfiltered = !terms.length && !subjectVal && !gradeVal;
    if (!unfiltered) moreLimit = MORE_STEP;
    topics.forEach(function (topic, i) {
      if (unfiltered && i >= moreLimit) topic.setAttribute('data-pack-more', '');
      else topic.removeAttribute('data-pack-more');
    });
    if (moreButton) {
      var left = unfiltered ? Math.max(0, topics.length - moreLimit) : 0;
      moreButton.hidden = left === 0;
      moreButton.textContent = 'Show ' + Math.min(MORE_STEP, left) + ' more (' + left + ' not shown yet)';
    }
    if (!skipUrlSync) syncQueryParams(searchVal.trim(), subjectVal, gradeVal);
  }
  var MORE_STEP = 12, moreLimit = MORE_STEP, moreButton = null;
  var grid = document.getElementById('pack-grid');
  if (grid && topics.length > MORE_STEP) {
    moreButton = document.createElement('button');
    moreButton.type = 'button';
    moreButton.className = 'pack-show-more';
    grid.insertAdjacentElement('afterend', moreButton);
    moreButton.addEventListener('click', function () {
      var first = moreLimit;
      moreLimit += MORE_STEP;
      filter(true);
      // Continue from the first newly shown pack.
      var heading = topics[first] && topics[first].querySelector('h3');
      if (heading) {
        heading.setAttribute('tabindex', '-1');
        heading.focus();
        scrollIntoViewRespectingMotion(heading, { block: 'nearest' });
      }
      announce('Showing ' + Math.min(moreLimit, topics.length) + ' of ' + topics.length + ' topics.');
    });
  }
  form.hidden = false;
  ensureSrStatus();
  mountCvdToggle();
  applyCardCues();
  wireRovingButtons(form, 'button');
  if (document.documentElement && document.documentElement.getAttribute('data-pack-keys-wired') !== '1') {
    document.documentElement.setAttribute('data-pack-keys-wired', '1');
    document.addEventListener('keydown', function (event) {
      if (!event || event.defaultPrevented || event.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
      if (!event.shiftKey && !event.repeat && (event.key === 'c' || event.key === 'C') && !isEditableTarget(event.target)) {
        event.preventDefault();
        toggleCvdPalette();
        return;
      }
      if (event.key === 'Escape') {
        var openFallback = document.querySelector('.pack-copy-fallback:not([hidden])');
        if (openFallback) {
          event.preventDefault();
          openFallback.hidden = true;
          var ver = openFallback.closest('.pack-version');
          var copyBtn = ver ? ver.querySelector('[data-copy-pack]') : null;
          if (copyBtn && typeof copyBtn.focus === 'function') copyBtn.focus();
          announce('Closed copy link field.');
          return;
        }
        var openDetails = document.querySelector('.pack-details[open], .pack-gemini-help[open]');
        if (openDetails) {
          event.preventDefault();
          openDetails.open = false;
          announce('Closed details panel.');
          var sum = openDetails.querySelector('summary');
          if (sum && typeof sum.focus === 'function') sum.focus();
          return;
        }
        if (!isEditableTarget(event.target) && ((search && search.value) || (subject && subject.value) || (grade && grade.value))) {
          event.preventDefault();
          if (search) search.value = '';
          if (subject) subject.value = '';
          if (grade) grade.value = '';
          filter(false);
          setStatus('Filters cleared.');
        }
      }
    });
  }
  filter(true);
  if (applyInitialQueryParams()) filter(true);
  form.addEventListener('input', function () { filter(false); });
  form.addEventListener('change', function () { filter(false); });
  form.addEventListener('submit', function (event) { event.preventDefault(); filter(false); });
  form.addEventListener('reset', function () {
    if (search) search.value = '';
    if (subject) subject.value = '';
    if (grade) grade.value = '';
    filter(false);
    setStatus('Filters cleared.');
  });
  if (search) {
    search.addEventListener('keydown', function (event) {
      if (event.defaultPrevented || event.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.key === 'Escape' && search.value) {
        event.preventDefault();
        search.value = '';
        filter(false);
        setStatus('Search cleared.');
      }
    }, true);
  }
  // Retain the visitor's existing browser-app storage origin on either supported host.
  if (['https://alloflow.dev', 'https://alloflow-cdn.pages.dev'].includes(window.location.origin)) {
    document.querySelectorAll('[data-pack-alias]').forEach(function (link) {
      var alias = String(link.dataset.packAlias || '');
      if (/^[A-Za-z0-9_-]+$/.test(alias)) link.href = '/p/' + alias;
    });
  }
  document.querySelectorAll('[data-copy-pack]').forEach(function (button) {
    button.hidden = false;
    button.addEventListener('click', async function () {
      var container = button.closest('.pack-version');
      var fallback = container ? container.querySelector('.pack-copy-fallback') : null;
      var copyValue = String(button.dataset.copyPack || '').trim();
      if (!isSafeCopyUrl(copyValue)) {
        if (fallback) fallback.hidden = true;
        setStatus('This pack link is unavailable.');
        return;
      }
      try {
        if (!navigator.clipboard || !navigator.clipboard.writeText) throw new Error('Clipboard unavailable');
        await navigator.clipboard.writeText(copyValue);
        if (fallback) fallback.hidden = true;
        setStatus('Pack link copied.');
      } catch (_) {
        var copiedFallback = false;
        var prevFocus = document.activeElement;
        var ta = null;
        try {
          ta = document.createElement('textarea');
          ta.value = copyValue;
          ta.readOnly = true;
          ta.setAttribute('aria-hidden', 'true');
          ta.style.cssText = 'position:fixed;top:-9999px;left:-9999px;opacity:0;';
          document.body.appendChild(ta);
          ta.focus();
          ta.select();
          copiedFallback = !!(document.execCommand && document.execCommand('copy'));
        } catch (_e2) {
          copiedFallback = false;
        } finally {
          if (ta && ta.parentNode) ta.parentNode.removeChild(ta);
          try {
            if (prevFocus && prevFocus !== document.body && typeof prevFocus.focus === 'function') {
              prevFocus.focus({ preventScroll: true });
            }
          } catch (_f) {
            try { prevFocus.focus(); } catch (_f2) {}
          }
        }
        if (copiedFallback) {
          if (fallback) fallback.hidden = true;
          setStatus('Pack link copied.');
          return;
        }
        if (fallback) {
          fallback.hidden = false;
          var input = fallback.querySelector('input');
          if (input) {
            input.value = copyValue;
            if (!input.dataset.escBound) {
              input.dataset.escBound = '1';
              input.addEventListener('keydown', function (ev) {
                if (ev.defaultPrevented || ev.isComposing || ev.keyCode === 229 || ev.ctrlKey || ev.metaKey || ev.altKey) return;
                if (ev.key === 'Escape') {
                  ev.preventDefault();
                  fallback.hidden = true;
                  button.focus();
                }
              });
            }
            input.focus();
            input.select();
          }
        }
        setStatus('Select and copy the link below the pack.');
      }
    });
  });
  var lessonEnvelope = (typeof window !== 'undefined' && window.AlloModules && window.AlloModules.LessonFileEnvelope && typeof window.AlloModules.LessonFileEnvelope.build === 'function')
    ? window.AlloModules.LessonFileEnvelope
    : null;
  document.querySelectorAll('[data-pack-download]').forEach(function (link) {
    if (lessonEnvelope) {
      link.textContent = 'Download HTML';
      if (link.getAttribute('aria-label')) {
        link.setAttribute('aria-label', link.getAttribute('aria-label').replace(/^Download JSON:/i, 'Download HTML:'));
      }
    }
    link.addEventListener('click', async function (event) {
      event.preventDefault();
      if (link.getAttribute('aria-busy') === 'true') return;
      link.setAttribute('aria-busy', 'true');
      var envNow = (typeof window !== 'undefined' && window.AlloModules && window.AlloModules.LessonFileEnvelope && typeof window.AlloModules.LessonFileEnvelope.build === 'function')
        ? window.AlloModules.LessonFileEnvelope
        : null;
      setStatus(envNow ? 'Preparing the HTML lesson file…' : 'Preparing the JSON download…');
      async function readPack(url) {
        var ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
        var timer = ctrl ? setTimeout(function () { try { ctrl.abort(); } catch (_) {} }, 20000) : null;
        try {
          var MAX_PACK_BYTES = 25 * 1024 * 1024;
          var init = { credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store', redirect: 'error' };
          if (ctrl) init.signal = ctrl.signal;
          var response = await fetch(url, init);
          if (!response.ok) throw new Error('Download unavailable');
          var lenHdr = Number(response.headers && response.headers.get && response.headers.get('content-length'));
          if (Number.isFinite(lenHdr) && lenHdr > MAX_PACK_BYTES) throw new Error('Pack exceeds maximum size');
          var bytes;
          if (response.body && typeof response.body.getReader === 'function') {
            var reader = response.body.getReader();
            var chunks = [], total = 0, completed = false;
            try {
              while (true) {
                var step = await reader.read();
                if (step.done) { completed = true; break; }
                var val = ArrayBuffer.isView(step.value)
                  ? new Uint8Array(step.value.buffer, step.value.byteOffset, step.value.byteLength)
                  : new Uint8Array(step.value);
                total += val.byteLength;
                if (total > MAX_PACK_BYTES) {
                  try { await reader.cancel(); } catch (_) {}
                  throw new Error('Pack exceeds maximum size');
                }
                chunks.push(val);
              }
            } finally {
              if (!completed) { try { Promise.resolve(reader.cancel()).catch(function () {}); } catch (_) {} }
              try { reader.releaseLock(); } catch (_) {}
            }
            var combined = new Uint8Array(total);
            var offset = 0;
            for (var ci = 0; ci < chunks.length; ci++) {
              combined.set(chunks[ci], offset);
              offset += chunks[ci].byteLength;
            }
            bytes = combined.buffer;
          } else {
            bytes = await response.arrayBuffer();
            if (bytes.byteLength > MAX_PACK_BYTES) throw new Error('Pack exceeds maximum size');
          }
          var pack = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes).replace(/^\uFEFF/, ''), function (k, v) {
            return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v;
          });
          if (!pack || typeof pack !== 'object' || Array.isArray(pack) || !pack.allopack || typeof pack.allopack !== 'object' || Array.isArray(pack.allopack) || !Array.isArray(pack.history)) throw new Error('The response is not an AlloPack');
          return bytes;
        } finally {
          if (timer !== null) clearTimeout(timer);
        }
      }
      try {
        var bytes;
        try {
          if (!isSameOriginHttpUrl(link.href)) throw new Error('Untrusted download origin');
          bytes = await readPack(link.href);
        } catch (primaryErr) {
          if (primaryErr && primaryErr.message === 'Pack exceeds maximum size') throw primaryErr;
          var relPath = String(link.dataset.packDownload || '').replace(/^\/+/, '');
          if (!/^allopacks\/[A-Za-z0-9_./-]+\.json$/.test(relPath) || relPath.indexOf('..') !== -1 || relPath.indexOf('//') !== -1) throw new Error('Invalid pack path');
          bytes = await readPack('https://raw.githubusercontent.com/Apomera/AlloFlow/main/' + relPath);
        }
        var safeDownload = String(link.download || 'allopack.json').replace(/[^A-Za-z0-9._-]/g, '_').replace(/^\.+/, '').slice(0, 120) || 'allopack.json';
        var blob, finalName, doneMsg;
        if (envNow) {
          var jsonText = new TextDecoder('utf-8', { fatal: true }).decode(bytes).replace(/^\uFEFF/, '');
          var parsedPack = null;
          try {
            parsedPack = JSON.parse(jsonText, function (k, v) {
              return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v;
            });
          } catch (_) { parsedPack = null; }
          var packTitle = (parsedPack && parsedPack.allopack && parsedPack.allopack.title) || safeDownload.replace(/(?:\.allopack)?\.json$/i, '') || 'AlloFlow Lesson';
          var appUrl = typeof envNow.resolveCurrentAppUrl === 'function' ? envNow.resolveCurrentAppUrl() : 'https://alloflow.dev/app/';
          var htmlPayload = envNow.build(jsonText, { title: packTitle, kind: 'lesson', app: appUrl });
          blob = new Blob([htmlPayload], { type: 'text/html;charset=utf-8' });
          finalName = safeDownload.replace(/(?:\.allopack)?\.json$/i, '') + '.html';
          doneMsg = 'HTML lesson file download started. Double-click it anytime to open in AlloFlow.';
        } else {
          blob = new Blob([bytes], { type: 'application/json;charset=utf-8' });
          finalName = safeDownload;
          doneMsg = 'JSON download started. Use Load Project in AlloFlow to open it.';
        }
        var blobUrl = URL.createObjectURL(blob);
        var anchor = document.createElement('a');
        try {
          anchor.href = blobUrl; anchor.download = finalName;
          document.body.appendChild(anchor); anchor.click();
        } finally {
          if (anchor.parentNode) anchor.remove();
          setTimeout(function () { try { URL.revokeObjectURL(blobUrl); } catch (_) {} }, 1000);
        }
        setStatus(doneMsg);
      } catch (_) { setStatus('The download could not be prepared. Please try again.'); }
      finally { link.removeAttribute('aria-busy'); }
    });
  });
}());
