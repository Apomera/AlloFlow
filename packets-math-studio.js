// The main AlloFlow sites do not host the generated math-studio/ folder (only a packaged Packets site does),
// so there the "Open" buttons would 404: hide them and make the download the main way in.
(function () {
  'use strict';

  function ensureSrStatus() {
    var node = document.getElementById('packets-sr-status') || document.getElementById('ms-sr-status');
    if (!node && document.body) {
      node = document.createElement('div');
      node.id = 'packets-sr-status';
      node.className = 'sr-only';
      node.setAttribute('role', 'status');
      node.setAttribute('aria-live', 'polite');
      node.setAttribute('aria-atomic', 'true');
      document.body.appendChild(node);
    } else if (node) {
      if (!node.getAttribute('role')) node.setAttribute('role', 'status');
      if (!node.getAttribute('aria-live')) node.setAttribute('aria-live', 'polite');
      if (!node.getAttribute('aria-atomic')) node.setAttribute('aria-atomic', 'true');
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
    var tag = target.tagName ? String(target.tagName).toUpperCase() : '';
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || !!target.isContentEditable;
  }

  function wireRovingNav(container, selector) {
    if (!container || container.getAttribute('data-roving-wired') === '1') return;
    container.setAttribute('data-roving-wired', '1');
    container.addEventListener('keydown', function (ev) {
      if (!ev || ev.ctrlKey || ev.metaKey || ev.altKey || ev.isComposing || ev.keyCode === 229) return;
      var k = ev.key;
      if (k !== 'ArrowRight' && k !== 'ArrowLeft' && k !== 'Home' && k !== 'End') return;
      var items = Array.prototype.slice.call(container.querySelectorAll(selector)).filter(function (n) {
        return !n.hidden && !n.disabled && !(n.closest && n.closest('[hidden]'));
      });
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
    var existing = document.getElementById('ms-cvd-toggle') || document.querySelector('[data-cvd-toggle="1"]');
    if (existing) {
      applyCvdPalette(isCvdActive());
      return existing;
    }
    var active = isCvdActive();
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'ms-cvd-toggle';
    btn.className = 'btn btn-text btn-small';
    btn.setAttribute('data-cvd-toggle', '1');
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    btn.textContent = active ? 'Colorblind palette: On' : 'Colorblind palette';
    btn.addEventListener('click', toggleCvdPalette);
    var host = document.querySelector('[data-math-studio-download] .actions')
      || document.querySelector('main .actions')
      || document.querySelector('main .wrap')
      || document.body;
    if (host) host.appendChild(btn);
    return btn;
  }

  function applyStudioCues() {
    Array.prototype.forEach.call(document.querySelectorAll('main .strand'), function (sec, idx) {
      var cue = sec.classList.contains('research-limits') ? 'studio-limits' : (idx === 0 ? 'studio-launch' : 'studio-inside');
      sec.setAttribute('data-cvd-cue', cue);
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-math-studio-hosted] a.btn'), function (a) {
      a.setAttribute('data-cvd-cue', a.classList.contains('btn-primary') ? 'workspace-primary' : 'workspace-link');
    });
    var dlLink = document.querySelector('[data-math-studio-download-link]');
    if (dlLink) dlLink.setAttribute('data-cvd-cue', 'offline-download');
    Array.prototype.forEach.call(document.querySelectorAll('main .wrap > p.actions a.btn'), function (a) {
      a.setAttribute('data-cvd-cue', 'studio-tool');
    });
  }

  function tagRibbonCues(ribbon) {
    if (!ribbon) return;
    ribbon.setAttribute('data-cvd-cue', 'learners-ribbon');
    Array.prototype.forEach.call(ribbon.querySelectorAll('[data-learner-chip]'), function (chip) {
      chip.setAttribute('data-cvd-cue', 'learner-chip');
    });
  }

  function mountMathStudioLearners() {
    var h = window.AlloStudioHelpers || window.AlloPacketStudioHelpers;
    if (h && typeof h.mountLearnersRibbon === 'function') {
      h.mountLearnersRibbon(document, { id: 'math-studio-learners-ribbon', label: 'Small-group learners' });
      var helperRibbon = document.getElementById('math-studio-learners-ribbon');
      if (helperRibbon) {
        tagRibbonCues(helperRibbon);
        announce('Loaded small-group learners ribbon.');
      }
      return;
    }
    var rawHash = String((window.location && window.location.hash) || '').replace(/^#/, '');
    var m = /(?:^|&)learners=([^&]+)/i.exec(rawHash);
    var existing = document.getElementById('math-studio-learners-ribbon');
    if (!m) { if (existing && existing.parentNode) existing.parentNode.removeChild(existing); return; }
    var decoded = m[1];
    try { decoded = decodeURIComponent(m[1].replace(/\+/g, ' ')); } catch (_) {}
    var seen = Object.create(null);
    var codes = decoded.split(/[\n,;|]+/).map(function (s) { return String(s || '').replace(/\s+/g, ' ').trim().slice(0, 40); }).filter(function (c) {
      if (!c) return false;
      var k = c.toLowerCase();
      if (seen[k]) return false;
      seen[k] = true;
      return true;
    }).slice(0, 40);
    if (!codes.length) { if (existing && existing.parentNode) existing.parentNode.removeChild(existing); return; }
    if (!existing) {
      existing = document.createElement('section');
      existing.id = 'math-studio-learners-ribbon';
      existing.className = 'note learners-ribbon no-print';
      existing.setAttribute('data-learners-ribbon', '1');
      existing.setAttribute('aria-label', 'Small-group learners');
      var anchor = document.querySelector('main h1, #main h1');
      if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(existing, anchor.nextSibling);
    }
    existing.textContent = '';
    var lbl = document.createElement('strong');
    lbl.textContent = 'Small-group learners (' + codes.length + '): ';
    existing.appendChild(lbl);
    codes.forEach(function (c, i) {
      if (i > 0) existing.appendChild(document.createTextNode(' '));
      var chip = document.createElement('span');
      chip.className = 'pill';
      chip.setAttribute('data-learner-chip', c);
      chip.textContent = c;
      existing.appendChild(chip);
    });
    var clearBtn = document.createElement('button');
    clearBtn.type = 'button';
    clearBtn.className = 'btn btn-text btn-small';
    clearBtn.setAttribute('data-learners-dismiss', '1');
    clearBtn.textContent = 'Clear group';
    clearBtn.addEventListener('click', function () {
      if (existing.parentNode) existing.parentNode.removeChild(existing);
      announce('Cleared small-group learners ribbon.');
    });
    existing.appendChild(document.createTextNode(' '));
    existing.appendChild(clearBtn);
    tagRibbonCues(existing);
    announce('Showing ' + codes.length + ' small-group ' + (codes.length === 1 ? 'learner' : 'learners') + '.');
  }

  function scrollHashTarget() {
    var raw = String((window.location && window.location.hash) || '').replace(/^#/, '');
    if (!raw || raw.indexOf('=') >= 0) return;
    var target = null;
    try { target = document.getElementById(decodeURIComponent(raw)); } catch (_) {}
    if (target) scrollIntoViewRespectingMotion(target, { block: 'start' });
  }

  ensureSrStatus();
  mountCvdToggle();
  applyStudioCues();
  mountMathStudioLearners();
  scrollHashTarget();
  window.addEventListener('hashchange', function () {
    mountMathStudioLearners();
    scrollHashTarget();
  });

  Array.prototype.forEach.call(document.querySelectorAll('[data-math-studio-hosted] .actions, [data-math-studio-download] .actions, main .wrap > p.actions'), function (bar) {
    wireRovingNav(bar, 'a, button');
  });

  if (document.documentElement && document.documentElement.getAttribute('data-math-studio-keys-wired') !== '1') {
    document.documentElement.setAttribute('data-math-studio-keys-wired', '1');
    document.addEventListener('keydown', function (ev) {
      if (!ev || ev.defaultPrevented || ev.repeat || ev.isComposing || ev.keyCode === 229 || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      if (ev.key === 'Escape') {
        var ribbon = document.getElementById('math-studio-learners-ribbon');
        if (ribbon && ribbon.parentNode) {
          ev.preventDefault();
          var dismiss = ribbon.querySelector('[data-learners-dismiss="1"]');
          if (dismiss) dismiss.click();
          else {
            ribbon.parentNode.removeChild(ribbon);
            announce('Cleared small-group learners ribbon.');
          }
          return;
        }
        var openDetails = document.querySelectorAll('details[open]');
        if (openDetails && openDetails.length) {
          var lastDet = openDetails[openDetails.length - 1];
          ev.preventDefault();
          lastDet.open = false;
          var sum = lastDet.querySelector('summary');
          if (sum) {
            scrollIntoViewRespectingMotion(sum, { block: 'nearest' });
            try { sum.focus(); } catch (_) {}
          }
          announce('Closed details panel.');
        }
        return;
      }
      if (!isEditableTarget(ev.target) && String(ev.key || '').toLowerCase() === 'c') {
        ev.preventDefault();
        toggleCvdPalette();
      }
    });
  }

  var MAIN_SITES = /^(?:apomera\.github\.io|(?:www\.)?alloflow\.dev|alloflow-cdn\.pages\.dev)$/;
  if (!MAIN_SITES.test(location.hostname)) return;
  var hosted = document.querySelector('[data-math-studio-hosted]');
  var link = document.querySelector('[data-math-studio-download-link]');
  if (!hosted || !link) return;
  var lead = document.querySelector('[data-math-studio-offline-lead]');
  hosted.hidden = true;
  if (lead) lead.hidden = true;
  link.classList.add('btn-primary');
  link.setAttribute('data-cvd-cue', 'offline-download-primary');
})();
