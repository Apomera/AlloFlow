// Shared by the Packets pages. Five small jobs, no network, nothing stored:
// 1. The product name is written once on each page (in #product-name); it is put in front of the page title.
// 2. The page's own Content-Security-Policy is shown, word for word, wherever [data-show-rule] asks for it.
// 3. The Open page's address is filled in where a page names it (below).
// 4. A closed fold that asks for it ([data-open-by-address]) is opened when the address names it, as packets.html#check does.
(function () {
  'use strict';
  var name = document.getElementById('product-name');
  var text = name ? String(name.textContent || '').trim() : '';
  if (text && document.title.indexOf(text) !== 0) document.title = text + ': ' + document.title;
  var meta = document.querySelector('meta[http-equiv="Content-Security-Policy"]');
  var rule = meta ? meta.getAttribute('content') : '';
  if (rule) Array.prototype.forEach.call(document.querySelectorAll('[data-show-rule]'), function (node) { node.textContent = rule; });
  // 3. The Open page's address, where a page names it ([data-open-address]): this site's own, when the page is served from a real
  //    site (not a test or local address). The same rule as the files the makers make (word_sounds_take_home_loader.js, openAddress).
  var at = window.location, host = String(at && at.hostname || '');
  if (at && /^https?:$/.test(at.protocol) && !/(?:^|\.)(?:test|localhost)$|^127\.|^\[?::1\]?$/.test(host)) {
    var open = at.host + at.pathname.replace(/[^/]*$/, '') + 'packets-open.html';
    Array.prototype.forEach.call(document.querySelectorAll('[data-open-address]'), function (node) { node.textContent = open; });
  }
  // 4. On arrival and when a link on the page goes to the fold. Without this script the link still lands on the fold's summary.
  var openNamed = function () {
    var named = at && at.hash && at.hash.length > 1 ? document.getElementById(at.hash.slice(1)) : null;
    if (!named || named.tagName !== 'DETAILS' || !named.hasAttribute('data-open-by-address')) return;
    named.open = true;
    if (named.scrollIntoView) named.scrollIntoView();
  };
  openNamed();
  if (window.addEventListener) window.addEventListener('hashchange', openNamed);
  // 5. Canonical "Switch maker" menu hydration + keyboard/outside-click/clamp behavior (2026-12-01).
  //    Keeps every maker page's navigation in sync (including Literacy CBM and Collect by sealed QR)
  //    while leaving the static HTML <nav> intact as a <noscript> fallback.
  var TOP_MENU_GROUPS = [
    {
      label: 'Core Practice & Checks',
      links: [
        ['packets-make.html', 'Word Sounds'],
        ['packets-sound-check.html', 'Sound Skills Check'],
        ['packets-cat.html', 'Word Reading CAT'],
        ['packets-literacy-cbm.html', 'Literacy CBM Checks'],
        ['packets-vocab.html', 'Vocabulary'],
        ['packets-math-practice.html', 'Math Fact Practice'],
        ['packets-check.html', 'Math Check'],
        ['packets-read-along.html', 'Read-Along'],
        ['packets-symbol-runner.html', 'Symbol Runner'],
      ],
    },
    {
      label: 'Choice, Reading & STEM',
      links: [
        ['packets-choice.html', 'Choice, Sort & Write'],
        ['packets-maze.html', 'Maze Reading'],
        ['packets-manipulatives.html', 'Visual Math Manipulatives'],
        ['packets-stem-lab.html', 'STEM Quick Checks'],
      ],
    },
    {
      label: 'Access, Life Skills & SEL',
      links: [
        ['packets-life-skills.html', 'Life Skills & Transition'],
        ['packets-aac.html', 'AAC Boards'],
        ['packets-sel.html', 'Focus & UDL Toolkits'],
      ],
    },
    {
      label: 'Playlists, Library & Results',
      links: [
        ['packets-playlist.html', 'Unit Playlists'],
        ['packets-packs.html', 'Starter Pack Library'],
        ['packets-compile.html', 'Compile Activity'],
        ['packets-present-export.html', 'Present & print'],
        ['packets-results.html', 'Add up results'],
        ['packets-qr.html', 'Collect by sealed QR'],
      ],
    },
  ];
  var currentFile = String((at && at.pathname) || '').split('/').pop().toLowerCase();
  Array.prototype.forEach.call(document.querySelectorAll('details.top-menu > nav'), function (nav) {
    if (!nav || nav.hasAttribute('data-static-menu')) return;
    var existingCurrent = nav.querySelector('a[aria-current="page"]');
    var activeHref = (existingCurrent && existingCurrent.getAttribute('href')) || currentFile;
    if (activeHref) activeHref = String(activeHref).split('#')[0].split('?')[0].split('/').pop().toLowerCase();
    var frag = document.createDocumentFragment();
    TOP_MENU_GROUPS.forEach(function (grp) {
      var lbl = document.createElement('span');
      lbl.className = 'top-menu-label';
      lbl.setAttribute('aria-hidden', 'true');
      lbl.textContent = grp.label;
      frag.appendChild(lbl);
      grp.links.forEach(function (pair) {
        var a = document.createElement('a');
        a.href = pair[0];
        a.textContent = pair[1];
        if (activeHref && pair[0].toLowerCase() === activeHref) a.setAttribute('aria-current', 'page');
        frag.appendChild(a);
      });
    });
    nav.textContent = '';
    nav.appendChild(frag);
  });
  if (document.addEventListener) {
    var openMenus = function () { return Array.prototype.slice.call(document.querySelectorAll('details.top-menu[open]')); };
    document.addEventListener('keydown', function (event) {
      if (event.isComposing || event.keyCode === 229) return;
      if (event.key !== 'Escape' && event.key !== 'Esc') return;
      var menus = openMenus();
      if (!menus.length) return;
      menus.forEach(function (menu) {
        var button = menu.querySelector('summary');
        var inside = menu.contains(document.activeElement);
        menu.open = false;
        if (inside && button && button.focus) button.focus();
      });
      if (typeof event.preventDefault === 'function') event.preventDefault();
      if (typeof event.stopImmediatePropagation === 'function') event.stopImmediatePropagation();
    });
    document.addEventListener('click', function (event) {
      openMenus().forEach(function (menu) { if (!menu.contains(event.target)) menu.open = false; });
    });
    document.addEventListener('focusin', function (event) {
      openMenus().forEach(function (menu) { if (!menu.contains(event.target)) menu.open = false; });
    });
    var clampMenu = function (menu) {
      if (!menu || !menu.open) return;
      var nav = menu.querySelector('nav');
      if (!nav || !nav.getBoundingClientRect) return;
      nav.style.marginLeft = '';
      nav.style.marginRight = '';
      var rect = nav.getBoundingClientRect();
      var vw = window.innerWidth || (document.documentElement && document.documentElement.clientWidth) || 0;
      if (!vw) return;
      var margin = 12;
      var rightAnchored = false;
      try {
        var cs = window.getComputedStyle && window.getComputedStyle(nav);
        rightAnchored = !!(cs && cs.left === 'auto' && cs.right !== 'auto');
      } catch (_) {}
      if (rect.left < margin) {
        if (rightAnchored) nav.style.marginRight = Math.round(rect.left - margin) + 'px';
        else nav.style.marginLeft = Math.round(margin - rect.left) + 'px';
      } else if (rect.right > vw - margin) {
        if (rightAnchored) nav.style.marginRight = Math.round(rect.right - (vw - margin)) + 'px';
        else nav.style.marginLeft = Math.round((vw - margin) - rect.right) + 'px';
      }
    };
    Array.prototype.forEach.call(document.querySelectorAll('details.top-menu'), function (menu) {
      menu.addEventListener('toggle', function () { clampMenu(menu); });
    });
    if (window.addEventListener) {
      window.addEventListener('resize', function () { openMenus().forEach(clampMenu); });
    }
  }
})();
