// Client-side Goal x Grade Band x Keyword filter for packets-literacy.html (Literacy Hub & Tool Chooser).
// Runs locally with zero network requests, zero storage writes, and pure DOM updates.
(function () {
  'use strict';

  var searchInput = document.getElementById('lh-search');
  var copyLinkBtn = document.getElementById('lh-copy-link');
  var clearBtn = document.getElementById('lh-clear');
  var emptyClearBtn = document.getElementById('lh-empty-clear');
  var statusEl = document.getElementById('lh-status');
  var emptyEl = document.getElementById('lh-empty');
  var roleBtns = Array.prototype.slice.call(document.querySelectorAll('[data-lh-role]'));
  var gradeBtns = Array.prototype.slice.call(document.querySelectorAll('[data-lh-grade]'));
  var cards = Array.prototype.slice.call(document.querySelectorAll('[data-lh-card]'));
  var sections = Array.prototype.slice.call(document.querySelectorAll('[data-lh-section]'));
  var studiosBlock = document.getElementById('sec-studios');

  if (!cards.length) return;

  var state = { role: 'all', grade: 'all', q: '' };

  var entries = cards.map(function (card) {
    var roles = String(card.getAttribute('data-role') || '').trim().toLowerCase().split(/\s+/).filter(Boolean);
    var grades = String(card.getAttribute('data-grades') || '').trim().toLowerCase().split(/\s+/).filter(Boolean);
    var keywords = String(card.getAttribute('data-keywords') || '').toLowerCase();
    var text = String(card.textContent || '').toLowerCase();
    return {
      el: card,
      roles: roles,
      grades: grades,
      haystack: (text + ' ' + keywords).replace(/\s+/g, ' ').trim()
    };
  });

  var matchSkill = window.AlloPacketHubSearch && searchInput && window.AlloPacketHubSearch(searchInput, entries);

  function setPressed(buttons, attr, activeVal) {
    buttons.forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(btn.getAttribute(attr) || '') === activeVal ? 'true' : 'false');
    });
  }

  function applyFilters() {
    var q = String(state.q || '').trim().toLowerCase();
    var tokens = q ? q.split(/\s+/).filter(Boolean) : [];
    var isFiltering = state.role !== 'all' || state.grade !== 'all' || tokens.length > 0;
    var shown = 0;
    var syncJumps = matchSkill && matchSkill(state, tokens);

    entries.forEach(function (entry) {
      var roleOk = state.role === 'all' || entry.roles.indexOf(state.role) >= 0;
      var gradeOk = state.grade === 'all' || entry.grades.indexOf(state.grade) >= 0;
      var queryOk = matchSkill ? entry.found : tokens.every(function (tk) { return entry.haystack.indexOf(tk) >= 0; });
      var visible = roleOk && gradeOk && queryOk;
      entry.el.hidden = !visible;
      if (visible) shown += 1;
    });

    if (studiosBlock) {
      var studioCards = Array.prototype.slice.call(studiosBlock.querySelectorAll('[data-lh-card]'));
      var anyStudio = studioCards.some(function (c) { return !c.hidden; });
      studiosBlock.hidden = !anyStudio;
      Array.prototype.forEach.call(studiosBlock.querySelectorAll('.lh-studio-grid'), function (grid) {
        var anyInGrid = Array.prototype.some.call(grid.querySelectorAll('[data-lh-card]'), function (c) { return !c.hidden; });
        grid.hidden = !anyInGrid;
        var prev = grid.previousElementSibling;
        if (prev && prev.classList.contains('lh-subhead')) prev.hidden = !anyInGrid;
      });
    }

    sections.forEach(function (sec) {
      var secCards = Array.prototype.slice.call(sec.querySelectorAll('[data-lh-card]'));
      var anyVisible = secCards.some(function (c) { return !c.hidden; });
      sec.hidden = !anyVisible;
    });

    if (syncJumps) syncJumps();
    if (copyLinkBtn) copyLinkBtn.hidden = !isFiltering;
    if (clearBtn) clearBtn.hidden = !isFiltering;
    if (emptyEl) emptyEl.hidden = shown > 0;
    if (statusEl) {
      if (!isFiltering) {
        statusEl.textContent = 'Showing all ' + entries.length + ' literacy tools across 4 goals.';
      } else if (shown > 0) {
        statusEl.textContent = 'Showing ' + shown + ' of ' + entries.length + ' matching literacy tool' + (shown === 1 ? '' : 's') + '.';
      } else {
        statusEl.textContent = 'No matching literacy tools found.';
      }
    }
  }

  function syncHash() {
    if (!window.history || typeof window.history.replaceState !== 'function' || !window.location) return;
    var parts = [];
    if (state.role && state.role !== 'all') parts.push('role=' + encodeURIComponent(state.role));
    if (state.grade && state.grade !== 'all') parts.push('grade=' + encodeURIComponent(state.grade));
    var q = String(state.q || '').trim();
    if (q) parts.push('q=' + encodeURIComponent(q));
    var base = (window.location.pathname || '') + (window.location.search || '');
    var nextUrl = base + (parts.length ? '#' + parts.join('&') : '');
    try {
      window.history.replaceState(null, '', nextUrl);
    } catch (_) {}
  }

  function resetAll() {
    state.role = 'all';
    state.grade = 'all';
    state.q = '';
    if (searchInput) searchInput.value = '';
    setPressed(roleBtns, 'data-lh-role', 'all');
    setPressed(gradeBtns, 'data-lh-grade', 'all');
    applyFilters();
    syncHash();
  }

  function parseHash() {
    var raw = String((window.location && window.location.hash) || '').replace(/^#/, '');
    if (!raw || raw === 'compare' || raw === 'main' || raw.indexOf('=') < 0) return;
    raw.split('&').forEach(function (part) {
      var eq = part.indexOf('=');
      if (eq < 0) return;
      var k = '';
      var v = '';
      try {
        k = decodeURIComponent(part.slice(0, eq)).trim().toLowerCase();
        v = decodeURIComponent(part.slice(eq + 1)).trim().toLowerCase();
      } catch (_) {
        return;
      }
      if (k === 'role') {
        if (v === '612' || v === 'ela') v = 'secondary';
        if (['all', 'student', 'teach', 'maker', 'secondary'].indexOf(v) >= 0) {
          state.role = v;
          setPressed(roleBtns, 'data-lh-role', v);
        }
      } else if (k === 'grade') {
        if (v === 'adult') v = '912';
        if (['all', 'k2', '35', '68', '912'].indexOf(v) >= 0) {
          state.grade = v;
          setPressed(gradeBtns, 'data-lh-grade', v);
        }
      } else if (k === 'q' && searchInput) {
        state.q = v;
        searchInput.value = v;
      }
    });
  }

  roleBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      state.role = String(btn.getAttribute('data-lh-role') || 'all');
      setPressed(roleBtns, 'data-lh-role', state.role);
      applyFilters();
      syncHash();
    });
  });

  gradeBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      state.grade = String(btn.getAttribute('data-lh-grade') || 'all');
      setPressed(gradeBtns, 'data-lh-grade', state.grade);
      applyFilters();
      syncHash();
    });
  });

  if (searchInput) {
    searchInput.addEventListener('input', function () {
      state.q = searchInput.value;
      applyFilters();
      syncHash();
    });
    searchInput.addEventListener('keydown', function (ev) {
      if ((ev.key === 'Escape' || ev.key === 'Esc') && searchInput.value) {
        ev.preventDefault();
        searchInput.value = '';
        state.q = '';
        applyFilters();
        syncHash();
      }
    });
  }

  if (copyLinkBtn) {
    copyLinkBtn.addEventListener('click', function () {
      syncHash();
      var url = String((window.location && window.location.href) || '');
      var announce = function (ok) {
        if (statusEl) {
          statusEl.textContent = ok
            ? 'Filtered Literacy Hub link copied to clipboard.'
            : 'Copy the filtered URL from your browser address bar.';
        }
      };
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function' && url) {
        navigator.clipboard.writeText(url).then(function () { announce(true); }, function () { announce(false); });
      } else {
        announce(false);
      }
    });
  }

  if (clearBtn) {
    clearBtn.addEventListener('click', function () {
      resetAll();
      if (searchInput) searchInput.focus();
    });
  }

  if (emptyClearBtn) {
    emptyClearBtn.addEventListener('click', function () {
      resetAll();
      if (searchInput) searchInput.focus();
    });
  }

  document.addEventListener('keydown', function (ev) {
    if (ev.key !== '/' || ev.ctrlKey || ev.metaKey || ev.altKey || ev.isComposing) return;
    var tgt = ev.target;
    var tag = tgt && tgt.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (tgt && tgt.isContentEditable)) return;
    if (!searchInput) return;
    ev.preventDefault();
    searchInput.focus();
    if (typeof searchInput.select === 'function') searchInput.select();
  });

  window.addEventListener('hashchange', function () {
    parseHash();
    applyFilters();
  });

  parseHash();
  applyFilters();
})();
