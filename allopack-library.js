(function () {
  'use strict';
  if (typeof window !== 'object' || !window || typeof document !== 'object' || !document) return;
  var form = document.getElementById('pack-filters');
  if (!form) return;
  var topics = Array.from(document.querySelectorAll('.pack-topic'));
  var search = document.getElementById('pack-search');
  var subject = document.getElementById('pack-subject');
  var grade = document.getElementById('pack-grade');
  // BEGIN LESSON SEARCH · shared with the Library by dev-tools/build_allopack_links.cjs
  function normalizeCatalogSearch(value) {
    return String(value == null ? '' : value).normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  }
  function shortStandardCode(code) {
    return String(code).trim().replace(/^CCSS\.(?:ELA-LITERACY|MATH\.CONTENT)\./i, '').replace(/^(?:(?:NCSS )?C3(?: Framework)?|NGSS)\s+/i, '').trim();
  }
  // [pack type, singular display label, alternative search phrases].
  var catalogActivities = [
    ['quiz', 'Quiz', 'quizzes|check for understanding|checks for understanding|assessment'],
    ['glossary', 'Glossary', 'glossaries|vocabulary|word bank'],
    ['concept-sort', 'Concept sort', 'concept sorts|sorting'],
    ['sentence-frames', 'Sentence frames', 'sentence frame|sentence starters|writing supports'],
    ['anchor-chart', 'Anchor chart', 'anchor charts'],
    ['memory-aid', 'Memory aid', 'memory aids|mnemonic'],
    ['applied-challenge', 'Applied challenge', 'applied challenges'],
    ['timeline', 'Timeline', 'timelines'],
    ['lesson-plan', 'Lesson plan', 'lesson plans|teacher plans|teacher guide'],
    ['simplified', 'Reading companion', 'reading companions'],
    ['image', 'Picture', 'pictures|diagrams|visual activities|illustrations'],
    ['note-taking', 'Note-taking', 'notebooks'],
    ['faq', 'FAQ', 'questions and answers'],
    ['outline', 'Outline', 'outlines'],
    ['math', 'Math activity', 'math activities'],
    ['directions', 'Directions', 'instructions'],
    ['brainstorm', 'Brainstorm', 'brainstorming'],
    ['dbq', 'DBQ', 'document based question']
  ];
  function catalogHasShortLesson(entry) {
    return Number.isSafeInteger(entry.core_resource_count) && entry.core_resource_count > 0 &&
      Number.isSafeInteger(entry.resource_count) && entry.core_resource_count < entry.resource_count;
  }
  function catalogSearchQuery(value) {
    var grade = '', codes = [], shortLesson = false;
    var text = String(value || '').slice(0, 200)
      .replace(/\b(?:short|mini)[\s-]+lessons?\b/ig, function () { shortLesson = true; return ' '; })
      .replace(/\b(\d{1,2})(?:st|nd|rd|th)\s+grade\b/ig, 'grade $1')
      .replace(/\bkindergarten\b/ig, 'grade K')
      .replace(/\bgrades?\s+(k|[0-9]{1,2})\b(\s*(?:[-–—]|to)\s*\d{1,2}\b)?/ig, function (_, token, range) {
        if (range) token += range;
        grade = token; return ' ';
      });
    // Resolve a whole standard before splitting on punctuation. Topic and activity
    // words can accompany it, but can never satisfy the code itself.
    var words = text.toLowerCase().split(/\s+/).filter(function (term) {
      var code = shortStandardCode(term.replace(/^[([]|[,;:)\]]$/g, ''));
      if (/^[a-z0-9]+(?:[.-][a-z0-9]+)+$/.test(code) && /\d/.test(code) && /[a-z]/.test(code) &&
          (code.indexOf('.') >= 0 || /-\w+\d+-\d+$/.test(code))) {
        codes.push(code); return false;
      }
      return true;
    });
    var phrase = normalizeCatalogSearch(words.join(' '));
    var activities = catalogActivities.filter(function (row) {
      return [row[1]].concat(row[2].split('|')).some(function (alias) {
        return (' ' + phrase + ' ').indexOf(' ' + normalizeCatalogSearch(alias) + ' ') >= 0;
      });
    });
    // Keep the full query for matching. A title need not repeat the activity
    // name for a lesson about water to rank well for “water memory aid”.
    var topic = ' ' + phrase + ' ';
    activities.forEach(function (row) {
      [row[1]].concat(row[2].split('|')).forEach(function (alias) {
        topic = topic.split(' ' + normalizeCatalogSearch(alias) + ' ').join(' ');
      });
    });
    topic = topic.trim() || phrase;
    return { grade: grade, codes: codes, terms: phrase.split(' ').filter(Boolean), topic: topic, activities: activities, shortLesson: shortLesson };
  }
  function catalogTextMatches(query, text, standards, types) {
    if (!query.codes.every(function (q) {
      return standards.some(function (standard) {
        var code = shortStandardCode(standard).toLowerCase();
        return code === q || code.indexOf(q + '.') === 0;
      });
    })) return false;
    if (!query.terms.length) return true;
    // Older submissions may only have tags. When inventory is available, a
    // request for an activity should always lead to a usable instance of it.
    if (types.length && !query.activities.every(function (row) { return types.indexOf(row[0]) >= 0; })) return false;
    var activities = catalogActivities.filter(function (row) { return types.indexOf(row[0]) >= 0; });
    var hay = normalizeCatalogSearch(text + ' ' + activities.map(function (row) { return row.join(' '); }).join(' '));
    return query.terms.every(function (word) { return hay.indexOf(word) !== -1; });
  }
  // Preserve editorial order within each group. Whole titles should appear
  // before mentions elsewhere, including glossary words and source credits.
  function catalogRankResults(rows, query, titleFor) {
    if (!query.terms.length || rows.length < 2) return rows;
    var exact = [], phrase = [], words = [], other = [], parts = query.topic.split(' ');
    rows.forEach(function (row) {
      var title = normalizeCatalogSearch(titleFor(row)).replace(/ illustrated edition$/, '');
      if (title === query.topic) exact.push(row);
      else if ((' ' + title + ' ').indexOf(' ' + query.topic + ' ') !== -1) phrase.push(row);
      else if (parts.every(function (term) { return title.indexOf(term) !== -1; })) words.push(row);
      else other.push(row);
    });
    return exact.concat(phrase, words, other);
  }
  function catalogGradeSet(value) {
    var raw = String(value == null ? '' : value).toLowerCase().trim()
      .replace(/[–—]/g, '-').replace(/\bgrades?\b/g, '').replace(/\bkindergarten\b/g, 'k')
      .replace(/\b(?:pre[ -]?k|preschool)\b/g, 'p').replace(/(\d+)(?:st|nd|rd|th)\b/g, '$1').trim();
    if (!raw) return null;
    var parts = raw.split(/\s*(?:,|\/|&|\band\b)\s*/), values = [];
    for (var i = 0; i < parts.length; i++) {
      var match = parts[i].trim().match(/^(p|k|\d{1,2})(?:\s*(?:-|to)\s*(p|k|\d{1,2}))?$/);
      if (!match) return null;
      var toGrade = function (token) { return token === 'p' ? -1 : token === 'k' ? 0 : Number(token); };
      var first = toGrade(match[1]), last = match[2] ? toGrade(match[2]) : first;
      if (first > 12 || last > 12 || first > last) return null;
      for (var grade = first; grade <= last; grade++) if (values.indexOf(grade) === -1) values.push(grade);
    }
    return values;
  }

  function catalogGradeMatches(value, grade) {
    var input = String(grade == null ? '' : grade).trim();
    if (!input) return true;
    var wanted = catalogGradeSet(input), offered = catalogGradeSet(value);
    if (wanted && offered) return wanted.some(function (n) { return offered.indexOf(n) >= 0; });
    if (wanted) return /^all (?:grades|ages)$/i.test(String(value || '').trim());
    return normalizeCatalogSearch(value).includes(normalizeCatalogSearch(input));
  }
  // END LESSON SEARCH
  function normalize(text) { return String(text == null ? '' : text).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[-_]/g, ' '); }
  // Grade filtering is shared with the in-app catalog above.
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
    updateOptions();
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
  var shortButton = document.getElementById('pack-short');
  var jumpButton = document.getElementById('pack-jump');
  var optionsButton = document.getElementById('pack-options');
  var applied = document.getElementById('pack-applied');
  var compact = optionsButton && typeof window.matchMedia === 'function' && window.matchMedia('(max-width: 600px)');
  var optionFields = [], expanded = false;
  function updateOptions() {
    if (!compact || !optionFields.length) return;
    var collapsed = compact.matches && !expanded;
    optionsButton.hidden = !compact.matches;
    optionsButton.setAttribute('aria-expanded', String(!collapsed));
    optionFields.forEach(function (field) { field.hidden = collapsed; });
    var choices = [subject.value, grade.value && 'Grade ' + grade.value, isCvdActive() && 'Colorblind palette on'].filter(Boolean);
    applied.hidden = !collapsed || !choices.length;
    applied.textContent = applied.hidden ? '' : choices.join(' · ');
    if (applied.hidden) optionsButton.removeAttribute('aria-describedby');
    else optionsButton.setAttribute('aria-describedby', applied.id);
  }
  function resizeOptions() {
    // Rotating a phone or zooming must not strand focus inside a hidden field.
    var toggleFocused = document.activeElement === optionsButton;
    expanded = optionFields.some(function (field) { return field.contains(document.activeElement); });
    updateOptions();
    if (toggleFocused && optionsButton.hidden) subject.focus();
  }
  function focusFirstResult() {
    var heading = grid && grid.querySelector('.pack-topic:not([hidden]):not([data-pack-more]) h3');
    if (!heading) {
      if (search) search.focus();
      return;
    }
    heading.setAttribute('tabindex', '-1');
    heading.focus({ preventScroll: true });
    scrollIntoViewRespectingMotion(heading, { block: 'start' });
  }
  if (jumpButton) jumpButton.addEventListener('click', focusFirstResult);
  var shortTopics = new Set(topics.filter(function (topic) {
    return catalogHasShortLesson({
      core_resource_count: Number(topic.dataset.packCore),
      resource_count: Number(topic.dataset.packTotal)
    });
  }));
  if (shortButton && search) shortButton.addEventListener('click', function () {
    search.value = 'short lessons';
    filter(false);
    search.focus();
  });
  function filter(skipUrlSync) {
    var searchVal = search ? String(search.value || '').slice(0, 200) : '';
    var subjectVal = subject ? String(subject.value || '') : '';
    var gradeVal = grade ? String(grade.value || '') : '';
    var query = catalogSearchQuery(searchVal), count = 0, versions = 0;
    topics.forEach(function (topic) {
      var data = topic.dataset;
      var codes = (data.packCodes || '').split('|'), types = (data.packTypes || '').split(' ').filter(Boolean);
      topic.hidden = (query.shortLesson && !shortTopics.has(topic)) || !catalogTextMatches(query, data.packSearch || '', codes, types) ||
        (subjectVal && data.packSubject !== subjectVal) || !catalogGradeMatches(data.packGrade, gradeVal) || !catalogGradeMatches(data.packGrade, query.grade);
      if (!topic.hidden) { count++; versions += topic.querySelectorAll('[data-pack-id]').length; }
    });
    // Reorder the actual cards so keyboard navigation follows the result order.
    // Reuse existing nodes, preserving their links, disclosure and copy state.
    if (grid) {
      var ranked = catalogRankResults(topics.filter(function (row) { return !row.hidden; }), query, function (row) {
        var title = row.querySelector('h3');
        return title ? title.textContent : '';
      });
      var next = 0;
      topics.forEach(function (topic, index) {
        var desired = topic.hidden ? topic : ranked[next++];
        if (grid.children[index] !== desired) grid.insertBefore(desired, grid.children[index] || null);
      });
    }
    var results = document.getElementById('pack-results');
    if (results) {
      var countLabel = results.dataset.packCountLabel || 'pack versions';
      if (versions === 1) countLabel = countLabel === 'packs' ? 'pack' : 'pack version';
      var anyFilter = searchVal.trim() || subjectVal || gradeVal;
      results.textContent = (anyFilter ? count + ' of ' : '') + topics.length + ' topics · ' + versions + ' ' + countLabel;
      if (!skipUrlSync) announce(results.textContent);
    }
    var emptyEl = document.getElementById('pack-empty');
    if (emptyEl) emptyEl.hidden = count !== 0;
    // Unfiltered, show the first packs and the rest on request; any filter shows every match.
    // data-pack-more (not hidden) so filtering keeps its own meaning.
    var unfiltered = !searchVal.trim() && !subjectVal && !gradeVal;
    if (shortButton) shortButton.hidden = !unfiltered || !shortTopics.size || !search;
    if (jumpButton) jumpButton.hidden = unfiltered || count === 0;
    updateOptions();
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
  var palette = mountCvdToggle();
  var subjectField = document.getElementById('pack-subject-field');
  var gradeField = document.getElementById('pack-grade-field');
  if (compact && applied && subject && grade && subjectField && gradeField) {
    optionFields = [subjectField, gradeField, palette];
    resizeOptions();
    if (compact.addEventListener) compact.addEventListener('change', resizeOptions);
    else if (compact.addListener) compact.addListener(resizeOptions);
    optionsButton.addEventListener('click', function () {
      expanded = !expanded;
      updateOptions();
    });
  }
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
        if (optionsButton && !optionsButton.hidden && expanded && form.contains(event.target) && event.target !== search) {
          event.preventDefault();
          expanded = false;
          updateOptions();
          optionsButton.focus();
          return;
        }
        if (search && grid && grid.contains(event.target) && event.target.matches('.pack-topic h3[tabindex="-1"]')) {
          event.preventDefault();
          search.focus();
          return;
        }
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
  form.addEventListener('submit', function (event) {
    event.preventDefault();
    filter(false);
    focusFirstResult();
  });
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
