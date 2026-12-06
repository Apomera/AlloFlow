(function () {
  'use strict';

  var MAX_RESULTS = 25;

  function normalize(value) {
    return String(value || '')
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/\s+/g, ' ')
      .trim();
  }

  function tokenize(query) {
    return normalize(query)
      .split(/[^a-z0-9]+/)
      .filter(function (token, index, tokens) {
        return token && tokens.indexOf(token) === index;
      });
  }

  function clearNode(node) {
    while (node.firstChild) node.removeChild(node.firstChild);
  }

  function safeResultUrl(value) {
    var url = String(value || '').trim();
    if (!url || url.indexOf('\\') >= 0 || url.indexOf('//') === 0) return '';
    if (/^[a-z][a-z0-9+.-]*:/i.test(url)) return '';
    if (/[\u0000-\u001f\u007f]/.test(url)) return '';
    return url;
  }

  function validRecord(record) {
    return record
      && typeof record.title === 'string'
      && typeof record.chapter === 'string'
      && typeof record.text === 'string'
      && Boolean(safeResultUrl(record.url));
  }

  function recordHaystack(record) {
    return normalize(record.title + ' ' + record.chapter + ' ' + record.text);
  }

  function tokenIndex(haystack, token) {
    if (!token) return -1;
    var idx = haystack.indexOf(token);
    if (idx >= 0) return idx;
    if (token.length >= 5 && token.slice(-2) === 'es') {
      idx = haystack.indexOf(token.slice(0, -2));
      if (idx >= 0) return idx;
    }
    if (token.length >= 4 && token.slice(-1) === 's' && token.slice(-2) !== 'ss') {
      idx = haystack.indexOf(token.slice(0, -1));
      if (idx >= 0) return idx;
    }
    return -1;
  }

  function scoreRecord(record, tokens) {
    var title = normalize(record.title);
    var chapter = normalize(record.chapter);
    var body = normalize(record.text);
    var haystack = title + ' ' + chapter + ' ' + body;
    if (!tokens.every(function (token) { return tokenIndex(haystack, token) >= 0; })) return -1;

    return tokens.reduce(function (score, token) {
      if (title === token) return score + 18;
      if (title.indexOf(token) === 0) return score + 12;
      if (tokenIndex(title, token) >= 0) return score + 8;
      if (tokenIndex(chapter, token) >= 0) return score + 4;
      if (tokenIndex(body, token) >= 0) return score + 1;
      return score;
    }, 0);
  }

  function findResults(records, query) {
    var tokens = tokenize(query);
    if (!tokens.length) return [];
    return records
      .map(function (record) {
        return { record: record, score: scoreRecord(record, tokens) };
      })
      .filter(function (item) { return item.score >= 0; })
      .sort(function (first, second) {
        if (first.score !== second.score) return second.score - first.score;
        var chapterOrder = first.record.chapter.localeCompare(second.record.chapter);
        if (chapterOrder !== 0) return chapterOrder;
        return first.record.title.localeCompare(second.record.title);
      });
  }

  function excerpt(record, query) {
    var text = String(record.text || '').replace(/\s+/g, ' ').trim();
    if (!text) return 'Open this section for guidance.';
    var normalizedText = normalize(text);
    var tokens = tokenize(query);
    var firstIndex = tokens.reduce(function (best, token) {
      var index = tokenIndex(normalizedText, token);
      if (index < 0) return best;
      return best < 0 || index < best ? index : best;
    }, -1);
    var start = Math.max(0, (firstIndex < 0 ? 0 : firstIndex) - 55);
    var end = Math.min(text.length, start + 190);
    var value = text.slice(start, end).trim();
    if (start > 0) value = '...' + value;
    if (end < text.length) value += '...';
    return value;
  }

  function resultItem(item, query) {
    var record = item.record;
    var listItem = document.createElement('li');
    listItem.className = 'guide-search__result';

    var link = document.createElement('a');
    link.href = safeResultUrl(record.url);
    link.textContent = record.title;
    listItem.appendChild(link);

    var chapter = document.createElement('small');
    chapter.textContent = record.chapter;
    listItem.appendChild(chapter);

    var summary = document.createElement('p');
    summary.textContent = excerpt(record, query);
    listItem.appendChild(summary);
    return listItem;
  }

  function render(panel, records, query) {
    var status = panel.querySelector('[data-guide-search-status]');
    var output = panel.querySelector('[data-guide-search-results]');
    clearNode(output);

    var tokens = tokenize(query);
    if (!tokens.length) {
      status.textContent = 'Type one or more words to search every chapter.';
      return;
    }

    var matches = findResults(records, query);
    if (!matches.length) {
      status.textContent = 'No guide sections matched "' + query.trim() + '". Try fewer or different words.';
      return;
    }

    var shown = matches.slice(0, MAX_RESULTS);
    status.textContent = matches.length > MAX_RESULTS
      ? 'Showing the first ' + MAX_RESULTS + ' of ' + matches.length + ' matching sections.'
      : matches.length + (matches.length === 1 ? ' matching section.' : ' matching sections.');

    var list = document.createElement('ol');
    shown.forEach(function (item) {
      list.appendChild(resultItem(item, query));
    });
    output.appendChild(list);
  }

  function embeddedRecords() {
    var data = document.getElementById('guide-search-data');
    if (!data) return null;
    try {
      var parsed = JSON.parse(data.textContent || '[]', function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
      return Array.isArray(parsed) ? parsed.filter(validRecord) : [];
    } catch (_error) {
      return [];
    }
  }

  function loadRecords(panel) {
    var embedded = embeddedRecords();
    if (embedded) return Promise.resolve(embedded);
    var source = panel.getAttribute('data-search-index') || 'search-index.json';
    var ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 10000) : null;
    var clearTimer = function () { if (timer !== null) { clearTimeout(timer); timer = null; } };
    return window.fetch(source, ctrl ? { credentials: 'same-origin', signal: ctrl.signal } : { credentials: 'same-origin' })
      .then(function (response) {
        if (!response.ok) throw new Error('Search index request failed.');
        return response.json();
      })
      .then(function (records) {
        clearTimer();
        if (!Array.isArray(records)) throw new Error('Search index is not an array.');
        return records.filter(validRecord);
      }, function (err) {
        clearTimer();
        throw err;
      });
  }

  function queryFromLocation() {
    try {
      return new URL(window.location.href).searchParams.get('q') || '';
    } catch (_error) {
      return '';
    }
  }

  function syncLocation(query) {
    try {
      var url = new URL(window.location.href);
      if (query.trim()) url.searchParams.set('q', query.trim());
      else url.searchParams.delete('q');
      window.history.replaceState(null, '', url.href);
    } catch (_error) {
      return;
    }
  }

  function setupPanel(panel) {
    var form = panel.querySelector('[data-guide-search-form]');
    var input = panel.querySelector('[data-guide-search-input]');
    var status = panel.querySelector('[data-guide-search-status]');
    var output = panel.querySelector('[data-guide-search-results]');
    if (!form || !input || !status || !output) return;

    loadRecords(panel).then(function (records) {
      var initialQuery = queryFromLocation();
      input.value = initialQuery;
      render(panel, records, initialQuery);

      form.addEventListener('submit', function (event) {
        event.preventDefault();
        render(panel, records, input.value);
        syncLocation(input.value);
      });

      input.addEventListener('input', function () {
        render(panel, records, input.value);
        syncLocation(input.value);
      });

      input.addEventListener('keydown', function (event) {
        if (event.isComposing || event.keyCode === 229) return;
        if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
        if (event.key === 'Escape' && input.value) {
          event.preventDefault();
          input.value = '';
          render(panel, records, '');
          syncLocation('');
        }
      });

      window.addEventListener('popstate', function () {
        input.value = queryFromLocation();
        render(panel, records, input.value);
      });
    }).catch(function () {
      status.textContent = 'Search is unavailable in this copy. Use the chapter navigation to browse the guide.';
    });
  }

  function appendRuns(parent, runs) {
    if (!Array.isArray(runs)) return;
    for (var i = 0; i < runs.length; i += 1) {
      var run = runs[i];
      if (!run || typeof run !== 'object') continue;
      if (typeof run.link === 'string' && /^[a-z0-9-]+\.html(?:#[a-z0-9-]+)?$/i.test(run.link)) {
        var a = document.createElement('a');
        a.setAttribute('href', run.link);
        a.textContent = String(run.text || run.link);
        parent.appendChild(a);
      } else if (typeof run.strong === 'string') {
        var strong = document.createElement('strong');
        strong.textContent = run.strong;
        parent.appendChild(strong);
      } else if (typeof run.text === 'string') {
        parent.appendChild(document.createTextNode(run.text));
      }
    }
  }

  function setupChapterTranslations() {
    var switcher = document.querySelector('[data-chapter-lang-switcher]');
    var dataEl = document.getElementById('guide-chapter-translations');
    var host = document.querySelector('[data-chapter-translated-body]');
    if (!switcher || !dataEl || !host) return;
    var parsed;
    try {
      parsed = JSON.parse(dataEl.textContent || '{}', function (k, v) {
        return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v;
      });
    } catch (_err) {
      return;
    }
    var list = Array.isArray(parsed && parsed.languages) ? parsed.languages : [];
    var byCode = Object.create(null);
    for (var i = 0; i < list.length; i += 1) {
      if (list[i] && typeof list[i].code === 'string') byCode[list[i].code.toLowerCase()] = list[i];
    }
    var article = switcher.closest('.guide-article');
    if (!article) return;
    var h1 = article.querySelector('h1');
    var summary = article.querySelector('.chapter-summary');
    var statusEl = switcher.querySelector('[data-chapter-lang-status]');
    var enTitle = h1 ? h1.textContent : '';
    var enSummary = summary ? summary.textContent : '';
    var searchEl = article.querySelector('[data-guide-search]');
    var enBodyNodes = [];
    var collecting = false;
    for (var c = 0; c < article.children.length; c += 1) {
      var child = article.children[c];
      if (child === searchEl) { collecting = true; continue; }
      if (collecting && child !== host && child !== dataEl) enBodyNodes.push(child);
    }
    var sectionNav = article.querySelector('nav.section-nav');
    var buttons = Array.prototype.slice.call(switcher.querySelectorAll('[data-guide-lang]'));

    function applyLang(rawCode, syncUrl) {
      var key = String(rawCode || 'en').trim().toLowerCase();
      var entry = byCode[key] || byCode[key.split('-')[0]] || null;
      var activeCode = entry ? entry.code : 'en';
      var dir = entry && entry.dir === 'rtl' ? 'rtl' : 'ltr';
      document.documentElement.lang = activeCode;
      article.setAttribute('lang', activeCode);
      article.setAttribute('dir', dir);
      for (var b = 0; b < buttons.length; b += 1) {
        buttons[b].setAttribute('aria-pressed', buttons[b].getAttribute('data-guide-lang') === activeCode ? 'true' : 'false');
      }
      if (!entry) {
        if (h1) h1.textContent = enTitle;
        if (summary) summary.textContent = enSummary;
        if (sectionNav) sectionNav.removeAttribute('hidden');
        for (var n = 0; n < enBodyNodes.length; n += 1) enBodyNodes[n].removeAttribute('hidden');
        host.setAttribute('hidden', '');
        while (host.firstChild) host.removeChild(host.firstChild);
        if (statusEl) statusEl.textContent = 'Showing guide in English.';
      } else {
        if (h1) h1.textContent = String(entry.title || enTitle);
        if (summary) summary.textContent = String(entry.summary || enSummary);
        if (sectionNav) sectionNav.setAttribute('hidden', '');
        for (var m = 0; m < enBodyNodes.length; m += 1) enBodyNodes[m].setAttribute('hidden', '');
        while (host.firstChild) host.removeChild(host.firstChild);
        var blocks = Array.isArray(entry.blocks) ? entry.blocks : [];
        for (var k = 0; k < blocks.length; k += 1) {
          var blk = blocks[k];
          if (!blk || typeof blk !== 'object') continue;
          if (blk.type === 'h2') {
            var h2 = document.createElement('h2');
            h2.textContent = String(blk.text || '');
            host.appendChild(h2);
          } else if (blk.type === 'p') {
            var p = document.createElement('p');
            appendRuns(p, blk.runs);
            host.appendChild(p);
          } else if (blk.type === 'ul' && Array.isArray(blk.items)) {
            var ul = document.createElement('ul');
            for (var it = 0; it < blk.items.length; it += 1) {
              var li = document.createElement('li');
              appendRuns(li, blk.items[it]);
              ul.appendChild(li);
            }
            host.appendChild(ul);
          }
        }
        host.removeAttribute('hidden');
        if (statusEl) statusEl.textContent = 'Showing guide in ' + String(entry.endonym || activeCode) + '.';
      }
      if (syncUrl) {
        try {
          var url = new URL(window.location.href);
          if (activeCode === 'en') url.searchParams.delete('lang');
          else url.searchParams.set('lang', activeCode);
          window.history.replaceState(null, '', url.href);
        } catch (_err) {}
      }
    }

    for (var j = 0; j < buttons.length; j += 1) {
      buttons[j].addEventListener('click', function () {
        applyLang(this.getAttribute('data-guide-lang') || 'en', true);
      });
    }
    try {
      var initial = new URL(window.location.href).searchParams.get('lang');
      if (initial) applyLang(initial, false);
    } catch (_err) {}
  }

  function start() {
    document.querySelectorAll('[data-guide-search]').forEach(setupPanel);
    setupChapterTranslations();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
}());

/* Read aloud, per section (2026-08-17).
 *
 * Why the device voice and not Kokoro: AlloFlow ships Kokoro for high-quality
 * on-device speech INSIDE the app, but it is an ~88MB ONNX model plus a
 * transformers runtime cached in OPFS and driven by a worker. A guide page
 * whose job is to be readable instantly cannot justify that download, and it
 * would inherit the truncated-model failure mode. The shipped HTML handouts
 * already read with window.speechSynthesis for the same reason; this matches.
 *
 * Progressive enhancement: no speech API, no buttons, unchanged page.
 */
(function () {
  'use strict';
  if (!window.speechSynthesis || typeof window.SpeechSynthesisUtterance !== 'function') return;
  var article = document.querySelector('article.guide-article');
  if (!article) return;
  var synth = window.speechSynthesis;
  var current = null;

  function blocksFor(h2) {
    var out = [];
    var n = h2.nextElementSibling;
    while (n && n.tagName !== 'H2') {
      if (/^(P|LI|DT|DD|H3|H4|TD|TH|BLOCKQUOTE|FIGCAPTION)$/.test(n.tagName)) out.push(n);
      else Array.prototype.push.apply(out, n.querySelectorAll('p, li, dt, dd, h3, h4'));
      n = n.nextElementSibling;
    }
    return out.filter(function (el) { return (el.textContent || '').trim().length > 1; });
  }

  function stop() {
    if (!current) return;
    try { synth.cancel(); } catch (e) {}
    current.blocks.forEach(function (b) { b.classList.remove('is-reading'); });
    current.btn.textContent = '🔊';
    current.btn.setAttribute('aria-pressed', 'false');
    current.btn.setAttribute('aria-label', 'Read this section aloud');
    current.btn.title = 'Read this section aloud';
    current = null;
  }

  function speakFrom(state) {
    if (!current || current !== state) return;
    if (state.idx >= state.blocks.length) { stop(); return; }
    var el = state.blocks[state.idx];
    state.blocks.forEach(function (b) { b.classList.remove('is-reading'); });
    el.classList.add('is-reading');
    var utter = new window.SpeechSynthesisUtterance((el.textContent || '').trim());
    utter.onend = function () { state.idx += 1; speakFrom(state); };
    utter.onerror = function () { stop(); };
    try { synth.speak(utter); } catch (e) { stop(); }
  }

  Array.prototype.forEach.call(article.querySelectorAll('h2'), function (h2) {
    // Prose sections only. The in-page search panel is an h2 inside the same
    // article, and a "Listen" button on a search box reads the form labels
    // aloud — caught by listing which headings got buttons, 2026-08-17.
    if (h2.closest('.guide-search, nav, form, [data-guide-search]')) return;
    var blocks = blocksFor(h2);
    if (!blocks.length) return;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'listen-btn no-print';
    btn.textContent = '🔊';
    btn.title = 'Read this section aloud';
    btn.setAttribute('aria-pressed', 'false');
    btn.setAttribute('aria-label', 'Read this section aloud');
    btn.addEventListener('click', function () {
      var wasThis = current && current.btn === btn;
      stop();
      if (wasThis) return;
      current = { btn: btn, blocks: blocks, idx: 0 };
      btn.textContent = '⏹';
      btn.setAttribute('aria-pressed', 'true');
      btn.title = 'Stop reading';
      btn.setAttribute('aria-label', 'Stop reading this section');
      speakFrom(current);
    });
    h2.appendChild(btn);
  });

  window.addEventListener('beforeunload', function () { try { synth.cancel(); } catch (e) {} });
  document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); });
}());

/* ── Reading tools ────────────────────────────────────────────────────────
   Font, text size, line and letter spacing, reading theme, and a reading
   ruler — the same controls AlloFlow injects into its HTML exports
   (view_pdf_audit_source.jsx :: _wrapAsReaderApp), sharing its localStorage
   key so preferences set on an exported handout are already applied here.

   Two deliberate differences from the export bar. It is built in script, so
   the controls can never render as dead UI when scripting is off. And its
   read-aloud group is not ported: the guide already reads section by section
   with highlight-follow, and a second engine calling synth.cancel() would
   strand a section button showing Stop.

   Text size sets the root font-size rather than body{font-size}: guide.css is
   entirely rem-based (27 rem sizes, 0 px), so the root is the one lever that
   scales headings, prose, and sidebar together. */
(function () {
  var d = document, root = d.documentElement, LS = 'allo-reader-prefs';
  var header = d.querySelector('.site-header');
  var headerInner = d.querySelector('.site-header__inner');
  var prefs = {};
  try {
    var parsedPrefs = JSON.parse(localStorage.getItem(LS) || '{}', function (k, v) {
      return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v;
    });
    if (parsedPrefs && typeof parsedPrefs === 'object' && !Array.isArray(parsedPrefs)) prefs = parsedPrefs;
  } catch (e) { prefs = {}; }
  function save() { try { localStorage.setItem(LS, JSON.stringify(prefs)); } catch (e) {} }

  var FONTS = [
    ['', 'Original'],
    ['Inter, ui-sans-serif, system-ui, sans-serif', 'Sans-serif'],
    ["Georgia, 'Times New Roman', serif", 'Serif'],
    ["'OpenDyslexic','Comic Sans MS','Trebuchet MS',sans-serif", 'Dyslexia-friendly'],
    ['ui-monospace, Menlo, Consolas, monospace', 'Monospace']
  ];
  // 'easyread' rather than the export's 'dyslexia': here it names a calm
  // palette, while the dyslexia-friendly FACE is a separate choice under Font.
  var THEMES = [
    ['default', 'Default'], ['warm', 'Warm'], ['sepia', 'Sepia'], ['dark', 'Dark'],
    ['highContrast', 'High contrast'], ['blue', 'Blue'], ['green', 'Green'],
    ['rose', 'Rose'], ['easyread', 'Easy read']
  ];

  function make(tag, attrs, kids) {
    var n = d.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === 'text') n.textContent = attrs[k]; else n.setAttribute(k, attrs[k]);
    });
    (kids || []).forEach(function (c) { n.appendChild(c); });
    return n;
  }
  function $(id) { return d.getElementById(id); }
  function selectField(id, label, pairs) {
    var s = make('select', { id: id, 'aria-label': label });
    pairs.forEach(function (p) { s.appendChild(make('option', { value: p[0], text: p[1] })); });
    return make('label', {}, [d.createTextNode(label + ' '), s]);
  }
  function rangeField(id, label, min, max, step) {
    var r = make('input', { type: 'range', id: id, min: min, max: max, step: step, 'aria-label': label });
    return make('label', {}, [d.createTextNode(label + ' '), r]);
  }

  var statusNode = make('span', {
    id: 'rt-status',
    role: 'status',
    'aria-live': 'polite',
    style: 'position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0'
  });

  var panel = make('div', { class: 'rtools-panel', id: 'rtools-panel', role: 'region', 'aria-label': 'Reading tools', hidden: '' }, [
    selectField('rt-font', 'Font', FONTS),
    rangeField('rt-size', 'Size', '0.85', '1.6', '0.05'),
    rangeField('rt-line', 'Line', '1.2', '2.4', '0.1'),
    rangeField('rt-letter', 'Letter', '0', '0.14', '0.01'),
    selectField('rt-theme', 'Theme', THEMES),
    make('button', { type: 'button', id: 'rt-ruler', 'aria-pressed': 'false', 'aria-keyshortcuts': 'ArrowUp ArrowDown', text: 'Reading ruler' }),
    make('button', { type: 'button', id: 'rt-reset', text: 'Reset' }),
    statusNode
  ]);
  var toggle = make('button', {
    type: 'button', id: 'rt-toggle', class: 'rtools-toggle',
    'aria-expanded': 'false', 'aria-controls': 'rtools-panel', text: '⚙️ Reading tools'
  });

  // The toggle joins the existing sticky header instead of adding a second
  // sticky bar, and the panel is a header row that exists only while open —
  // so a collapsed bar costs no vertical space on a laptop.
  if (headerInner && header) {
    headerInner.appendChild(toggle);
    header.appendChild(panel);
  } else {
    d.body.insertBefore(make('div', { class: 'rtools-fallback' }, [toggle, panel]), d.body.firstChild);
  }
  d.body.appendChild(make('div', { id: 'rtools-ruler', 'aria-hidden': 'true' }));

  function announceReader(msg) {
    if (!statusNode) return;
    statusNode.textContent = '';
    setTimeout(function () { statusNode.textContent = msg; }, 20);
  }

  function apply() {
    var b = d.body;
    var sizeNum = Number(prefs.size);
    var validSize = Number.isFinite(sizeNum) && sizeNum >= 0.5 && sizeNum <= 3;
    var lineNum = Number(prefs.line);
    var validLine = Number.isFinite(lineNum) && lineNum >= 1 && lineNum <= 4;
    var letterNum = Number(prefs.letter);
    var validLetter = Number.isFinite(letterNum) && letterNum >= 0 && letterNum <= 0.5;
    b.style.fontFamily = typeof prefs.font === 'string' ? prefs.font : '';
    b.style.lineHeight = validLine ? String(lineNum) : '';
    b.style.letterSpacing = validLetter && letterNum > 0 ? letterNum + 'em' : '';
    root.style.fontSize = validSize ? (sizeNum * 100) + '%' : '';
    if (typeof prefs.theme === 'string' && prefs.theme && prefs.theme !== 'default') root.setAttribute('data-allo-theme', prefs.theme);
    else root.removeAttribute('data-allo-theme');
    if (prefs.ruler) root.setAttribute('data-allo-ruler', '1');
    else root.removeAttribute('data-allo-ruler');
    var appliedSize = validSize ? sizeNum : 1;
    var appliedLine = validLine ? lineNum : 1.6;
    var appliedLetter = validLetter ? letterNum : 0;
    $('rt-font').value = typeof prefs.font === 'string' ? prefs.font : '';
    $('rt-size').value = appliedSize;
    $('rt-size').setAttribute('aria-valuetext', Math.round(appliedSize * 100) + '% text size');
    $('rt-line').value = appliedLine;
    $('rt-line').setAttribute('aria-valuetext', appliedLine.toFixed(1) + ' line spacing');
    $('rt-letter').value = appliedLetter;
    $('rt-letter').setAttribute('aria-valuetext', appliedLetter > 0 ? ('+' + appliedLetter.toFixed(2) + ' em letter spacing') : 'Default letter spacing');
    $('rt-theme').value = typeof prefs.theme === 'string' && prefs.theme ? prefs.theme : 'default';
    $('rt-ruler').setAttribute('aria-pressed', prefs.ruler ? 'true' : 'false');
  }
  function on(id, ev, fn) { var n = $(id); if (n) n.addEventListener(ev, fn); }
  on('rt-font', 'change', function (e) { prefs.font = e.target.value; save(); apply(); });
  on('rt-size', 'input', function (e) { prefs.size = parseFloat(e.target.value); save(); apply(); });
  on('rt-line', 'input', function (e) { prefs.line = parseFloat(e.target.value); save(); apply(); });
  on('rt-letter', 'input', function (e) { prefs.letter = parseFloat(e.target.value); save(); apply(); });
  on('rt-theme', 'change', function (e) { prefs.theme = e.target.value; save(); apply(); });
  on('rt-ruler', 'click', function () {
    prefs.ruler = !prefs.ruler;
    save();
    apply();
    if (prefs.ruler) moveRuler(rulerTop);
    announceReader(prefs.ruler ? 'Reading ruler on. Use Arrow Up and Arrow Down on this button to move it.' : 'Reading ruler off.');
  });
  on('rt-reset', 'click', function () {
    prefs = {};
    save();
    apply();
    announceReader('Reading tools reset to defaults.');
  });
  on('rt-toggle', 'click', function () {
    var opening = panel.hasAttribute('hidden');
    if (opening) panel.removeAttribute('hidden'); else panel.setAttribute('hidden', '');
    toggle.setAttribute('aria-expanded', opening ? 'true' : 'false');
  });
  panel.addEventListener('keydown', function (e) {
    if (e.isComposing || e.keyCode === 229) return;
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'Escape' && !panel.hasAttribute('hidden')) {
      e.preventDefault();
      panel.setAttribute('hidden', '');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.focus();
    }
  });

  var ruler = $('rtools-ruler');
  var rulerTop = Math.max(0, Math.round(window.innerHeight / 2));
  function moveRuler(top) {
    if (!ruler) return;
    rulerTop = Math.max(0, Math.min(window.innerHeight - ruler.offsetHeight, top));
    ruler.style.top = rulerTop + 'px';
  }
  d.addEventListener('mousemove', function (e) {
    if (ruler && root.getAttribute('data-allo-ruler') === '1') {
      moveRuler(e.clientY - ruler.offsetHeight / 2);
    }
  });
  d.addEventListener('focusin', function (e) {
    if (!ruler || root.getAttribute('data-allo-ruler') !== '1' || !e.target || !e.target.getBoundingClientRect) return;
    var rect = e.target.getBoundingClientRect();
    moveRuler(rect.top + rect.height / 2 - ruler.offsetHeight / 2);
  });
  on('rt-ruler', 'keydown', function (e) {
    if (e.defaultPrevented || e.isComposing || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
    e.preventDefault();
    if (!prefs.ruler) { prefs.ruler = true; save(); apply(); }
    moveRuler(rulerTop + (e.key === 'ArrowDown' ? 20 : -20));
  });
  apply();
}());
