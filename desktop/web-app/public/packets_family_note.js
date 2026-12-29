// AlloFlow Packets: Printable Multilingual "What We Practiced Today" Family Practice Note (2026-12-13).
// Zero AI, zero accounts, zero network, strict XSS escaping, 2-up cut-apart print layout (script-src 'none').
(function (root) {
  'use strict';

  function escHtml(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function cleanStr(v, max) {
    return String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max || 240);
  }

  function isSingleKeyOff(doc) {
    if (!doc || typeof doc.querySelector !== 'function') return false;
    var el = doc.querySelector('[data-studio-disable-shortcuts="1"]');
    return !!(el && el.checked);
  }

  function todayIso(now) {
    var d = now instanceof Date ? now : new Date(now || Date.now());
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function copyTextViaTextarea(doc, text) {
    if (!doc || !doc.body || typeof doc.execCommand !== 'function') return false;
    var ta = doc.createElement('textarea');
    ta.value = String(text == null ? '' : text);
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    ta.style.top = '0';
    ta.style.opacity = '0';
    var prev = doc.activeElement;
    doc.body.appendChild(ta);
    var ok = false;
    try {
      ta.focus();
      ta.select();
      if (typeof ta.setSelectionRange === 'function') ta.setSelectionRange(0, ta.value.length);
      ok = !!doc.execCommand('copy');
    } catch (_) {
      ok = false;
    } finally {
      if (ta.parentNode) ta.parentNode.removeChild(ta);
      if (prev && typeof prev.focus === 'function') {
        try { prev.focus(); } catch (_) {}
      }
    }
    return ok;
  }

  function copyTextOffline(doc, win, text, onOk, onFail) {
    var payload = String(text == null ? '' : text);
    var fallback = function () {
      if (copyTextViaTextarea(doc, payload)) {
        if (typeof onOk === 'function') onOk();
      } else if (typeof onFail === 'function') {
        onFail();
      }
    };
    if (win && win.navigator && win.navigator.clipboard && typeof win.navigator.clipboard.writeText === 'function') {
      try {
        var p = win.navigator.clipboard.writeText(payload);
        if (p && typeof p.then === 'function') {
          p.then(function () { if (typeof onOk === 'function') onOk(); }, fallback);
          return;
        }
      } catch (_) {}
    }
    fallback();
  }

  function resolveHomeBanner(homeLang, stationBilingual) {
    var code = cleanStr(homeLang, 16).toLowerCase();
    if (!code || code === 'en' || !stationBilingual) return null;
    var pack = null;
    if (typeof stationBilingual.getLanguagePack === 'function') {
      pack = stationBilingual.getLanguagePack(code);
    } else if (stationBilingual.LANGUAGES && stationBilingual.LANGUAGES[code]) {
      pack = stationBilingual.LANGUAGES[code];
    }
    if (!pack) return null;
    var s = pack.strings || {};
    var heading = s.family_note_heading || s.directions_heading || pack.nativeName || pack.name || code;
    var line = s.family_note || s.intro || s.directions_heading || pack.startLine || pack.sayTogether || pack.tryAgain || '';
    var badge = s.offline_badge || '';
    var rtl = pack.dir === 'rtl' || !!pack.rtl;
    return {
      code: pack.code || code,
      name: pack.nativeName || pack.name || code,
      heading: cleanStr(heading, 120),
      badge: cleanStr(badge, 120),
      rtl: rtl,
      line: cleanStr(line, 360)
    };
  }

  function isCvdPaletteActive(doc) {
    var d = doc || (typeof document === 'object' ? document : null);
    return !!(d && d.documentElement && d.documentElement.getAttribute('data-cvd-palette') === 'okabe-ito');
  }

  function ensureNoteSrStatus(doc) {
    if (!doc || !doc.body || typeof doc.getElementById !== 'function') return null;
    var node = doc.getElementById('packets-sr-status') || doc.getElementById('allo-family-note-sr-status');
    if (!node) {
      node = doc.createElement('div');
      node.id = 'allo-family-note-sr-status';
      node.className = 'sr-only';
      node.setAttribute('role', 'status');
      node.setAttribute('aria-live', 'polite');
      node.setAttribute('aria-atomic', 'true');
      doc.body.appendChild(node);
    } else {
      if (!node.getAttribute('role')) node.setAttribute('role', 'status');
      if (!node.getAttribute('aria-live')) node.setAttribute('aria-live', 'polite');
      if (!node.getAttribute('aria-atomic')) node.setAttribute('aria-atomic', 'true');
    }
    return node;
  }

  function announceFamilyNote(doc, message) {
    var node = ensureNoteSrStatus(doc);
    if (node) node.textContent = String(message == null ? '' : message);
  }

  function buildFamilyPracticeNoteHtml(opts) {
    var o = opts || {};
    var cvdOn = !!o.cvdPalette;
    var title = cleanStr(o.title || 'Classroom Practice', 110);
    var studio = cleanStr(o.studioLabel || 'AlloFlow Packets', 80);
    var date = cleanStr(o.date || todayIso(o.now), 24);
    var tip = cleanStr(o.homeTip || 'Ask your child to teach you one item above in their own words — explaining a strategy out loud builds lasting memory!', 280);
    var rawItems = Array.isArray(o.items) ? o.items : [];
    var items = rawItems.slice(0, 10).map(function (it) {
      if (typeof it === 'string') return { primary: cleanStr(it, 140), secondary: '' };
      return {
        primary: cleanStr(it && it.primary, 140),
        secondary: cleanStr(it && it.secondary, 180)
      };
    }).filter(function (it) { return !!it.primary; });

    var banner = resolveHomeBanner(o.homeLang, o.stationBilingual);
    var bannerHtml = banner
      ? ('<div class="lang-box"' + (banner.rtl ? ' dir="rtl"' : '') + ' lang="' + escHtml(banner.code) + '">' +
        '<strong>' + escHtml(banner.heading || banner.name) + ' (' + escHtml(banner.name) + '):</strong> ' + escHtml(banner.line || title) +
        (banner.badge ? ('<br><span class="sec">' + escHtml(banner.badge) + '</span>') : '') + '</div>')
      : '';

    var listHtml = items.length
      ? ('<ul>' + items.map(function (it) {
          return '<li><strong>' + escHtml(it.primary) + '</strong>' +
            (it.secondary ? (' — <span class="sec">' + escHtml(it.secondary) + '</span>') : '') + '</li>';
        }).join('') + '</ul>')
      : '<p class="sec">Ask your child to share what they practiced today!</p>';

    function slipHtml() {
      return '<article class="slip">' +
        '<div class="slip-head">' +
          '<div><h1>What We Practiced Today: ' + escHtml(title) + '</h1>' +
          '<p class="meta">' + escHtml(studio) + ' &nbsp;|&nbsp; Date: ' + escHtml(date) + '</p></div>' +
          '<div class="who">Name / Code: ___________________</div>' +
        '</div>' +
        bannerHtml +
        listHtml +
        '<div class="tip"><strong>2-Minute Home Activity:</strong> ' + escHtml(tip) + '</div>' +
        '<p class="foot">AlloFlow Packets · Printable Family Practice Slip · Zero scripts · Zero accounts · Zero AI.</p>' +
      '</article>';
    }

    var cvdCss = cvdOn
      ? ':root{--cvd-blue:#0072B2;--cvd-orange:#E69F00;--cvd-green:#009E73;--cvd-vermillion:#D55E00}' +
        '.slip{border-color:var(--cvd-blue)}h1{color:var(--cvd-blue)}' +
        '.lang-box{border-color:var(--cvd-green);border-inline-start:4px solid var(--cvd-green);background:#ebf7f2}' +
        '.tip{border-inline-start:4px dashed var(--cvd-vermillion);background:#fff5eb}'
      : '';

    return '<!doctype html>\n<html lang="en"' + (cvdOn ? ' data-cvd-palette="okabe-ito"' : '') + '>\n<head>\n<meta charset="utf-8">\n' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\'; img-src \'none\'; connect-src \'none\'; form-action \'none\'; base-uri \'none\'; object-src \'none\'">\n' +
      '<meta name="referrer" content="no-referrer">\n' +
      '<title>Family Practice Note — ' + escHtml(title) + '</title>\n' +
      '<style>:root{color-scheme:light}body{font-family:system-ui,-apple-system,Segoe UI,sans-serif;color:#111;background:#fff;margin:16px auto;max-width:760px;line-height:1.4}' +
      '.slip{border:2px solid #124e45;border-radius:12px;padding:14px 16px;page-break-inside:avoid}' +
      '.cut{border:0;border-top:2px dashed #666;margin:18px 0;text-align:center}.cut-lbl{font-size:.78rem;color:#444;margin:-10px 0 8px;text-align:center}' +
      '.slip-head{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;margin-bottom:8px}' +
      'h1{font-size:1.1rem;margin:0 0 2px;color:#124e45}.meta{font-size:.84rem;color:#333;margin:0}.who{font-size:.88rem;font-weight:700;white-space:nowrap}' +
      '.lang-box{border:1px solid #124e45;border-radius:8px;padding:7px 10px;background:#eef6f3;margin:6px 0 8px;font-size:.92rem}.lang-box[dir=rtl]{text-align:right}' +
      'ul{margin:6px 0 10px;padding-left:1.25rem}li{margin:3px 0;font-size:.94rem}.sec{color:#333}' +
      '.tip{border-inline-start:4px solid #124e45;background:#f8fafc;padding:7px 10px;border-radius:6px;font-size:.9rem;margin-bottom:6px}' +
      '.foot{font-size:.76rem;color:#444;margin:4px 0 0}' +
      cvdCss +
      ':focus-visible{outline:3px solid ' + (cvdOn ? '#0072B2' : '#124e45') + ';outline-offset:2px}' +
      '@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:0.001ms!important;transition-duration:0.001ms!important;scroll-behavior:auto!important}}' +
      '@media (forced-colors:active){body,.slip,.lang-box,.tip{background:Canvas;color:CanvasText;border-color:CanvasText}h1,.meta,.sec,.foot,.cut-lbl{color:CanvasText}.cut{border-top-color:CanvasText}}' +
      '@media print{body{margin:8px;color:#000;background:#fff}h1,.meta,.sec,.foot,.cut-lbl{color:#000}.slip,.lang-box,.tip{background:#fff;border-color:#000}}</style>\n' +
      '</head>\n<body>\n' +
      slipHtml() + '\n' +
      '<hr class="cut"><p class="cut-lbl">&#9986; Cut along dashed line (2 slips per page)</p>\n' +
      slipHtml() + '\n' +
      '</body>\n</html>\n';
  }

  function buildBatchFamilyNotesHtml(slips, opts) {
    var o = opts || {};
    var cvdOn = !!o.cvdPalette;
    var list = (Array.isArray(slips) ? slips : []).slice(0, 12);
    var docTitle = cleanStr(o.documentTitle || 'Weekly Family Practice Notes', 120);
    var sharedLang = o.homeLang || '';
    var sharedBilingual = o.stationBilingual || null;
    var sharedDate = cleanStr(o.date || todayIso(o.now), 24);

    function renderOneSlip(spec) {
      var s = spec || {};
      var title = cleanStr(s.title || 'Classroom Practice', 110);
      var studio = cleanStr(s.studioLabel || 'AlloFlow Packets', 80);
      var date = cleanStr(s.date || sharedDate, 24);
      var tip = cleanStr(s.homeTip || 'Ask your child to teach you one idea or word above in their own words — explaining out loud builds lasting memory!', 280);
      var rawItems = Array.isArray(s.items) ? s.items : [];
      var items = rawItems.slice(0, 10).map(function (it) {
        if (typeof it === 'string') return { primary: cleanStr(it, 140), secondary: '' };
        return {
          primary: cleanStr(it && it.primary, 140),
          secondary: cleanStr(it && it.secondary, 180)
        };
      }).filter(function (it) { return !!it.primary; });

      var banner = resolveHomeBanner(s.homeLang || sharedLang, s.stationBilingual || sharedBilingual);
      var bannerHtml = banner
        ? ('<div class="lang-box"' + (banner.rtl ? ' dir="rtl"' : '') + ' lang="' + escHtml(banner.code) + '">' +
          '<strong>' + escHtml(banner.heading || banner.name) + ' (' + escHtml(banner.name) + '):</strong> ' + escHtml(banner.line || title) +
          (banner.badge ? ('<br><span class="sec">' + escHtml(banner.badge) + '</span>') : '') + '</div>')
        : '';

      var listHtml = items.length
        ? ('<ul>' + items.map(function (it) {
            return '<li><strong>' + escHtml(it.primary) + '</strong>' +
              (it.secondary ? (' — <span class="sec">' + escHtml(it.secondary) + '</span>') : '') + '</li>';
          }).join('') + '</ul>')
        : '<p class="sec">Ask your child to share what they practiced this week!</p>';

      return '<article class="slip">' +
        '<div class="slip-head">' +
          '<div><h1>What We Practiced: ' + escHtml(title) + '</h1>' +
          '<p class="meta">' + escHtml(studio) + ' &nbsp;|&nbsp; Date: ' + escHtml(date) + '</p></div>' +
          '<div class="who">Name / Code: ___________________</div>' +
        '</div>' +
        bannerHtml +
        listHtml +
        '<div class="tip"><strong>2-Minute Home Activity:</strong> ' + escHtml(tip) + '</div>' +
        '<p class="foot">AlloFlow Packets · Printable Family Practice Slip · Zero scripts · Zero accounts · Zero AI.</p>' +
      '</article>';
    }

    var pagesHtml = [];
    for (var i = 0; i < list.length; i += 2) {
      var first = renderOneSlip(list[i]);
      var second = list[i + 1] ? renderOneSlip(list[i + 1]) : '';
      var block = '<section class="sheet">' + first +
        (second ? ('\n<hr class="cut"><p class="cut-lbl">&#9986; Cut along dashed line (2 slips per page)</p>\n' + second) : '') +
        '</section>';
      pagesHtml.push(block);
    }

    var cvdCss = cvdOn
      ? ':root{--cvd-blue:#0072B2;--cvd-orange:#E69F00;--cvd-green:#009E73;--cvd-vermillion:#D55E00}' +
        '.slip{border-color:var(--cvd-blue)}h1{color:var(--cvd-blue)}' +
        '.lang-box{border-color:var(--cvd-green);border-inline-start:4px solid var(--cvd-green);background:#ebf7f2}' +
        '.tip{border-inline-start:4px dashed var(--cvd-vermillion);background:#fff5eb}'
      : '';

    return '<!doctype html>\n<html lang="en"' + (cvdOn ? ' data-cvd-palette="okabe-ito"' : '') + '>\n<head>\n<meta charset="utf-8">\n' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\'; img-src \'none\'; connect-src \'none\'; form-action \'none\'; base-uri \'none\'; object-src \'none\'">\n' +
      '<meta name="referrer" content="no-referrer">\n' +
      '<title>' + escHtml(docTitle) + '</title>\n' +
      '<style>:root{color-scheme:light}@page{size:letter;margin:10mm}body{font-family:system-ui,-apple-system,Segoe UI,sans-serif;color:#111;background:#fff;margin:14px auto;max-width:760px;line-height:1.4}' +
      '.sheet{page-break-after:always}.sheet:last-child{page-break-after:auto}' +
      '.slip{border:2px solid #124e45;border-radius:12px;padding:14px 16px;page-break-inside:avoid}' +
      '.cut{border:0;border-top:2px dashed #666;margin:16px 0;text-align:center}.cut-lbl{font-size:.78rem;color:#444;margin:-10px 0 8px;text-align:center}' +
      '.slip-head{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;margin-bottom:8px}' +
      'h1{font-size:1.08rem;margin:0 0 2px;color:#124e45}.meta{font-size:.84rem;color:#333;margin:0}.who{font-size:.88rem;font-weight:700;white-space:nowrap}' +
      '.lang-box{border:1px solid #124e45;border-radius:8px;padding:7px 10px;background:#eef6f3;margin:6px 0 8px;font-size:.92rem}.lang-box[dir=rtl]{text-align:right}' +
      'ul{margin:6px 0 10px;padding-left:1.25rem}li{margin:3px 0;font-size:.92rem}.sec{color:#333}' +
      '.tip{border-inline-start:4px solid #124e45;background:#f8fafc;padding:7px 10px;border-radius:6px;font-size:.88rem;margin-bottom:6px}' +
      '.foot{font-size:.75rem;color:#444;margin:4px 0 0}' +
      cvdCss +
      ':focus-visible{outline:3px solid ' + (cvdOn ? '#0072B2' : '#124e45') + ';outline-offset:2px}' +
      '@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:0.001ms!important;transition-duration:0.001ms!important;scroll-behavior:auto!important}}' +
      '@media (forced-colors:active){body,.slip,.lang-box,.tip{background:Canvas;color:CanvasText;border-color:CanvasText}h1,.meta,.sec,.foot,.cut-lbl{color:CanvasText}.cut{border-top-color:CanvasText}}' +
      '@media print{body{margin:0;color:#000;background:#fff}h1,.meta,.sec,.foot,.cut-lbl{color:#000}.slip,.lang-box,.tip{background:#fff;border-color:#000}}</style>\n' +
      '</head>\n<body>\n' +
      (pagesHtml.length ? pagesHtml.join('\n') : '<p>No groups scheduled.</p>') + '\n' +
      '</body>\n</html>\n';
  }

  function downloadFamilyNote(doc, win, fileName, opts) {
    var effectiveOpts = opts && typeof opts === 'object' ? Object.assign({}, opts) : {};
    if (typeof effectiveOpts.cvdPalette !== 'boolean') {
      effectiveOpts.cvdPalette = isCvdPaletteActive(doc);
    }
    var html = buildFamilyPracticeNoteHtml(effectiveOpts);
    var url = win && win.URL && typeof win.URL.createObjectURL === 'function'
      ? win.URL.createObjectURL(new win.Blob([html], { type: 'text/html;charset=utf-8' })) : '';
    if (!url || !doc || !doc.body) {
      announceFamilyNote(doc, 'Could not export printable family practice note in this browser.');
      return { ok: false, html: html };
    }
    var dlName = fileName || ('Packets-family-note-' + todayIso() + '.html');
    var a = doc.createElement('a');
    a.href = url;
    a.download = dlName;
    a.hidden = true;
    doc.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { try { win.URL.revokeObjectURL(url); } catch (_) {} }, 15000);
    announceFamilyNote(doc, 'Downloaded printable family practice note (' + dlName + ').');
    return { ok: true, html: html };
  }

  function extractCodeNamesFromRosterText(rawText) {
    var src = String(rawText == null ? '' : rawText).trim();
    if (!src) return { ok: false, error: 'That roster file is empty.' };
    var out = [];
    var cleanRosterCode = function (v) {
      var t = String(v == null ? '' : v);
      try { t = (t.normalize ? t.normalize('NFC') : t).replace(new RegExp('[^\\p{L}\\p{M}\\p{N} ._-]+', 'gu'), ''); } catch (_) { t = t.replace(/[^\w .-]+/g, ''); }
      return t.replace(/\s+/g, ' ').trim().slice(0, 40).trim();
    };
    var seen = Object.create(null);
    var pushCode = function (v) {
      var c = cleanRosterCode(v);
      if (!c || /^smallgroup$/i.test(c)) return;
      var k = c.toLowerCase();
      if (!seen[k] && out.length < 60) {
        seen[k] = true;
        out.push(c);
      }
    };
    if (src.charAt(0) === '{' || src.charAt(0) === '[') {
      var parsed = null;
      try {
        parsed = JSON.parse(src, function (k, v) {
          return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v;
        });
      } catch (_) {
        parsed = null;
      }
      if (parsed && typeof parsed === 'object') {
        if ((parsed.kind && /vault|locked/i.test(String(parsed.kind))) || (parsed.ct && parsed.salt)) {
          return { ok: false, error: 'That class file is passphrase-locked. Unlock it in Make for my class first or pick a plain .txt / unlocked .json roster.' };
        }
        var harvest = function (arr) {
          (Array.isArray(arr) ? arr : []).forEach(function (item) {
            if (typeof item === 'string') pushCode(item);
            else if (item && typeof item === 'object') {
              pushCode(item.codeName || item.codename || item.code || item.label || item.name);
            }
          });
        };
        if (Array.isArray(parsed)) harvest(parsed);
        else {
          harvest(parsed.learners);
          harvest(parsed.students);
          harvest(parsed.codes);
          harvest(parsed.roster);
          if (Array.isArray(parsed.groups)) {
            parsed.groups.forEach(function (g) { if (g && g.learners) harvest(g.learners); });
          }
          if (parsed.codenames && typeof parsed.codenames === 'object' && !Array.isArray(parsed.codenames)) {
            Object.keys(parsed.codenames).forEach(function (k) { pushCode(parsed.codenames[k]); });
          }
        }
        return out.length
          ? { ok: true, codes: out }
          : { ok: false, error: 'No student code names were found in that JSON file.' };
      }
    }
    src.split(/[\r\n,;]+/).forEach(pushCode);
    return out.length
      ? { ok: true, codes: out }
      : { ok: false, error: 'No student code names were found in that file.' };
  }

  function mountRosterPickers(doc) {
    if (!doc || typeof doc.querySelectorAll !== 'function') return 0;
    var nodes = doc.querySelectorAll('[data-roster-picker="1"]');
    var mounted = 0;
    for (var i = 0; i < nodes.length; i++) {
      (function (wrap) {
        if (wrap.getAttribute('data-roster-mounted') === '1') return;
        var targetId = wrap.getAttribute('data-roster-target') || '';
        var statusId = wrap.getAttribute('data-roster-status') || '';
        var inputEl = targetId ? doc.getElementById(targetId) : null;
        var loadBtn = wrap.querySelector('[data-roster-load]');
        var fileEl = wrap.querySelector('[data-roster-file]');
        var chipsEl = wrap.querySelector('[data-roster-chips]');
        if (!inputEl || !loadBtn || !fileEl || !chipsEl) return;
        wrap.setAttribute('data-roster-mounted', '1');
        mounted += 1;
        var rosterCodes = [];
        var currentSelected = function () {
          return String(inputEl.value || '').split(/[\r\n,;]+/).map(function (s) {
            var t = String(s == null ? '' : s);
            try { t = (t.normalize ? t.normalize('NFC') : t).replace(new RegExp('[^\\p{L}\\p{M}\\p{N} ._-]+', 'gu'), ''); } catch (_) { t = t.replace(/[^\w .-]+/g, ''); }
            return t.replace(/\s+/g, ' ').trim().slice(0, 40).trim();
          }).filter(function (c) { return c && !/^smallgroup$/i.test(c); }).slice(0, 6);
        };
        var renderChips = function () {
          chipsEl.replaceChildren();
          if (!rosterCodes.length) { chipsEl.hidden = true; return; }
          var sel = currentSelected();
          var selLow = sel.map(function (c) { return c.toLowerCase(); });
          rosterCodes.forEach(function (code) {
            var active = selLow.indexOf(code.toLowerCase()) >= 0;
            var btn = doc.createElement('button');
            btn.type = 'button';
            btn.className = 'btn btn-small';
            btn.setAttribute('data-roster-chip', code);
            btn.setAttribute('aria-pressed', String(active));
            btn.textContent = (active ? '\u2713 ' : '+ ') + code;
            btn.addEventListener('click', function () {
              var cur = currentSelected();
              var idx = -1;
              for (var k = 0; k < cur.length; k++) {
                if (cur[k].toLowerCase() === code.toLowerCase()) { idx = k; break; }
              }
              var hitCap = false;
              if (idx >= 0) cur.splice(idx, 1);
              else if (cur.length < 6) cur.push(code);
              else hitCap = true;
              inputEl.value = cur.join(', ');
              renderChips();
              var st = statusId ? doc.getElementById(statusId) : null;
              if (st) {
                if (hitCap) st.textContent = 'Small groups hold up to 6 code names. Deselect one to add ' + code + '.';
                else st.textContent = cur.length ? ('Selected small group (' + cur.length + '/6): ' + cur.join(', ')) : 'Cleared small-group selection.';
              }
            });
            chipsEl.appendChild(btn);
          });
          chipsEl.hidden = false;
        };
        inputEl.addEventListener('input', function () {
          if (rosterCodes.length) renderChips();
        });
        loadBtn.addEventListener('click', function () { fileEl.click(); });
        fileEl.addEventListener('change', function () {
          var f = fileEl.files && fileEl.files[0];
          fileEl.value = '';
          if (!f) return;
          if (typeof f.size === 'number' && f.size > 2 * 1024 * 1024) {
            var bigSt = statusId ? doc.getElementById(statusId) : null;
            if (bigSt) bigSt.textContent = 'That roster file is over 2 MB. Export a smaller roster list.';
            return;
          }
          var reader = new (doc.defaultView && doc.defaultView.FileReader ? doc.defaultView.FileReader : FileReader)();
          reader.onload = function () {
            var res = extractCodeNamesFromRosterText(String(reader.result || ''));
            var st = statusId ? doc.getElementById(statusId) : null;
            if (!res.ok) {
              if (st) st.textContent = res.error;
              return;
            }
            rosterCodes = res.codes;
            renderChips();
            if (st) st.textContent = 'Loaded ' + rosterCodes.length + ' code names (zero storage). Tap up to 6 chips to build today’s group.';
          };
          reader.onerror = function () {
            var st = statusId ? doc.getElementById(statusId) : null;
            if (st) st.textContent = 'Could not read that roster file. Try saving it as UTF-8 CSV or TXT.';
          };
          reader.readAsText(f);
        });
      })(nodes[i]);
    }
    return mounted;
  }

  function formatPaceClock(totalSeconds) {
    var sec = Math.max(0, Math.floor(Number(totalSeconds) || 0));
    var m = Math.floor(sec / 60);
    var s = sec % 60;
    return m + ':' + (s < 10 ? ('0' + s) : String(s));
  }

  function mountPaceTimers(doc, win) {
    if (!doc || typeof doc.querySelectorAll !== 'function') return 0;
    var w = win || doc.defaultView || (typeof window !== 'undefined' ? window : null);
    var nodes = doc.querySelectorAll('[data-pace-timer="1"]');
    var mounted = 0;
    for (var i = 0; i < nodes.length; i++) {
      (function (host) {
        if (host.getAttribute('data-pace-mounted') === '1') return;
        host.setAttribute('data-pace-mounted', '1');
        mounted += 1;
        var liveId = host.getAttribute('data-pace-live') || '';
        var keyCode = String(host.getAttribute('data-pace-key') || 'p').toLowerCase().slice(0, 1) || 'p';
        var keyUpper = keyCode.toUpperCase();
        var defMin = Math.max(1, Math.min(30, Math.round(Number(host.getAttribute('data-pace-default')) || 5)));
        var presetMins = [3, 5, 10];
        if (presetMins.indexOf(defMin) < 0) presetMins.push(defMin);
        presetMins.sort(function (a, b) { return a - b; });

        var sel = doc.createElement('select');
        sel.className = 'btn btn-small';
        sel.setAttribute('data-pace-minutes', '1');
        sel.setAttribute('aria-label', 'Small-group pacing timer length');
        presetMins.forEach(function (m) {
          var opt = doc.createElement('option');
          opt.value = String(m);
          opt.textContent = m + 'm';
          if (m === defMin) opt.selected = true;
          sel.appendChild(opt);
        });

        var toggleBtn = doc.createElement('button');
        toggleBtn.type = 'button';
        toggleBtn.className = 'btn btn-small';
        toggleBtn.setAttribute('data-pace-toggle', '1');
        toggleBtn.setAttribute('aria-pressed', 'false');

        var resetBtn = doc.createElement('button');
        resetBtn.type = 'button';
        resetBtn.className = 'btn btn-small';
        resetBtn.setAttribute('data-pace-reset', '1');
        resetBtn.setAttribute('aria-label', 'Reset pacing timer');
        resetBtn.textContent = 'Reset';

        var liveStatus = doc.createElement('span');
        liveStatus.className = 'sr-only';
        liveStatus.setAttribute('data-pace-announce', '1');
        liveStatus.setAttribute('role', 'status');
        liveStatus.setAttribute('aria-live', 'polite');

        host.replaceChildren(sel, toggleBtn, resetBtn, liveStatus);

        var remaining = defMin * 60;
        var running = false;
        var timerId = null;

        function clearTick() {
          if (timerId !== null && w && typeof w.clearInterval === 'function') {
            w.clearInterval(timerId);
          }
          timerId = null;
          running = false;
        }

        function renderClock() {
          var clk = formatPaceClock(remaining);
          toggleBtn.setAttribute('aria-pressed', String(running));
          if (remaining <= 0) {
            toggleBtn.setAttribute('data-pace-done', '1');
            toggleBtn.textContent = 'Wrap up 0:00 (' + keyUpper + ')';
          } else {
            toggleBtn.removeAttribute('data-pace-done');
            toggleBtn.textContent = (running ? 'Pause ' : 'Pace ') + clk + ' (' + keyUpper + ')';
          }
        }

        function resetClock(announce) {
          clearTick();
          var mins = Math.max(1, Math.min(30, Math.round(Number(sel.value) || defMin)));
          remaining = mins * 60;
          renderClock();
          if (announce) liveStatus.textContent = 'Pacing timer reset to ' + formatPaceClock(remaining) + '.';
        }

        function toggleClock() {
          if (running) {
            clearTick();
            renderClock();
            liveStatus.textContent = 'Pacing timer paused at ' + formatPaceClock(remaining) + '.';
            return;
          }
          if (remaining <= 0) {
            var mins = Math.max(1, Math.min(30, Math.round(Number(sel.value) || defMin)));
            remaining = mins * 60;
          }
          running = true;
          renderClock();
          liveStatus.textContent = 'Pacing timer started (' + formatPaceClock(remaining) + ').';
          if (w && typeof w.setInterval === 'function') {
            timerId = w.setInterval(function () {
              remaining = Math.max(0, remaining - 1);
              if (remaining <= 0) {
                clearTick();
                renderClock();
                liveStatus.textContent = 'Small-group pacing timer finished. Wrap up on a confident finish.';
              } else {
                renderClock();
              }
            }, 1000);
          }
        }

        sel.addEventListener('change', function () { resetClock(true); });
        toggleBtn.addEventListener('click', toggleClock);
        resetBtn.addEventListener('click', function () { resetClock(true); });

        doc.addEventListener('keydown', function (ev) {
          if (!ev || ev.repeat || ev.isComposing || ev.keyCode === 229 || ev.ctrlKey || ev.metaKey || ev.altKey) return;
          if (isSingleKeyOff(doc)) return;
          if (String(ev.key || '').toLowerCase() !== keyCode) return;
          var t = ev.target;
          var tag = t && t.tagName ? String(t.tagName).toUpperCase() : '';
          if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (t && t.isContentEditable)) return;
          if (liveId) {
            var liveSec = doc.getElementById(liveId);
            if (!liveSec || liveSec.hidden) return;
          }
          ev.preventDefault();
          toggleClock();
        });

        if (w && typeof w.addEventListener === 'function') {
          w.addEventListener('pagehide', clearTick);
          w.addEventListener('beforeunload', clearTick);
        }

        renderClock();
      })(nodes[i]);
    }
    return mounted;
  }

  function buildStudioSessionSummaryText(opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var studio = cleanStr(o.studioTitle || 'AlloFlow Live Teach Studio', 100);
    var date = cleanStr(o.date || todayIso(o.now), 24);
    var rawLearners = Array.isArray(o.learners) ? o.learners.join(', ') : String(o.learners || '');
    var learners = cleanStr(rawLearners, 160) || 'SmallGroup';
    var lead = cleanStr(o.leadText || '', 320);
    var statsArr = Array.isArray(o.statsLines)
      ? o.statsLines.map(function (s) { return cleanStr(s, 80); }).filter(Boolean)
      : [];
    var missed = cleanStr(o.missedText || '', 260);
    var lines = [
      'AlloFlow Packets — Live Teach Session Note (code names only)',
      'Studio: ' + studio + ' | Date: ' + date,
      'Students (code names): ' + learners,
    ];
    if (lead) lines.push('Summary: ' + lead);
    if (statsArr.length) lines.push('Metrics: ' + statsArr.join(' · '));
    if (missed) lines.push('Firm up next: ' + missed);
    lines.push('Note: Classroom practice record only; no real student names or test grades.');
    return lines.join('\n');
  }

  function buildStudioSessionSummaryHtml(opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var cvdOn = !!o.cvdPalette;
    var studio = cleanStr(o.studioTitle || 'AlloFlow Live Teach Studio', 100);
    var date = cleanStr(o.date || todayIso(o.now), 24);
    var rawLearners = Array.isArray(o.learners) ? o.learners.join(', ') : String(o.learners || '');
    var learners = cleanStr(rawLearners, 160) || 'SmallGroup';
    var lead = cleanStr(o.leadText || '', 320);
    var statsArr = Array.isArray(o.statsLines)
      ? o.statsLines.map(function (s) { return cleanStr(s, 80); }).filter(Boolean)
      : [];
    var missed = cleanStr(o.missedText || '', 320);
    var bRows = Array.isArray(o.breakdownRows) ? o.breakdownRows : [];

    var statsHtml = statsArr.length
      ? ('<div class="pills">' + statsArr.map(function (s) {
          return '<span class="pill">' + escHtml(s) + '</span>';
        }).join('') + '</div>')
      : '';
    var missedHtml = missed
      ? ('<section class="box warn" data-summary-missed-box="1"><h2>Items to Firm Up Next</h2><p>' + escHtml(missed) + '</p></section>')
      : '<section class="box solid"><h2>Mastery Snapshot</h2><p>All practiced items were answered cleanly on the first try — ready for spaced review or the next skill set.</p></section>';
    var breakdownHtml = bRows.length
      ? ('<section class="sec"><h2>Per-Student Small-Group Breakdown (Code Names Only)</h2>'
        + '<table data-summary-breakdown-table="1"><thead><tr><th scope="col">Student (code)</th><th scope="col">First-try</th><th scope="col">Items to firm up</th></tr></thead><tbody>'
        + bRows.map(function (r) {
            return '<tr><td><strong>' + escHtml(cleanStr(r.codeName, 60)) + '</strong></td>'
              + '<td>' + escHtml(cleanStr(r.scoreText, 80)) + '</td>'
              + '<td>' + escHtml(cleanStr(r.missedText, 180)) + '</td></tr>';
          }).join('')
        + '</tbody></table></section>')
      : '';

    var cvdCss = cvdOn
      ? ':root{--cvd-blue:#0072B2;--cvd-orange:#E69F00;--cvd-green:#009E73;--cvd-vermillion:#D55E00}'
        + 'h1{color:var(--cvd-blue)}.pill{border-color:var(--cvd-blue);background:#e6f2fa}'
        + '.warn{background:#fff5eb;border-color:var(--cvd-vermillion);border-style:dashed}'
        + '.solid{background:#ebf7f2;border-color:var(--cvd-green)}'
      : '';

    return '<!doctype html>\n<html lang="en"' + (cvdOn ? ' data-cvd-palette="okabe-ito"' : '') + '>\n<head>\n<meta charset="utf-8">\n'
      + '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\'; img-src \'none\'; connect-src \'none\'; form-action \'none\'; base-uri \'none\'; object-src \'none\'">\n'
      + '<meta name="referrer" content="no-referrer">\n'
      + '<title>Session Summary — ' + escHtml(studio) + '</title>\n'
      + '<style>:root{color-scheme:light}@page{size:letter;margin:12mm}*{box-sizing:border-box}body{font-family:system-ui,-apple-system,Segoe UI,sans-serif;color:#111;margin:0;padding:12mm;line-height:1.45;background:#fff}'
      + 'h1{font-size:1.3rem;margin:0 0 4px;color:#124e45}h2{font-size:1.02rem;margin:0 0 6px}.meta{font-size:.9rem;color:#333;margin:0 0 10px}'
      + '.lead{font-size:1rem;margin:0 0 10px}.pills{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 12px}'
      + '.pill{border:1.5px solid #124e45;border-radius:8px;padding:5px 10px;background:#eef6f3;font-weight:700;font-size:.9rem}'
      + '.box{border:1.5px solid #222;border-radius:8px;padding:10px 12px;margin:10px 0;break-inside:avoid}'
      + '.warn{background:#fff8eb;border-color:#9a3412}.solid{background:#f3f9f6}.signoff{background:#f8fafc}'
      + 'table{width:100%;border-collapse:collapse;margin:6px 0 10px}th,td{border:1px solid #333;padding:6px 8px;text-align:left}th{background:#f1f5f9}'
      + '.sq{font-weight:700;margin-right:4px}.foot{font-size:.8rem;color:#444;margin-top:10px}'
      + cvdCss
      + ':focus-visible{outline:3px solid ' + (cvdOn ? '#0072B2' : '#124e45') + ';outline-offset:2px}'
      + '@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:0.001ms!important;transition-duration:0.001ms!important;scroll-behavior:auto!important}}'
      + '@media (forced-colors:active){body,.pill,.box,th,td{background:Canvas;color:CanvasText;border-color:CanvasText}h1,.meta,.foot{color:CanvasText}}'
      + '@media print{body{padding:0;color:#000;background:#fff}h1,.meta,.foot{color:#000}.pill,.box,th{background:#fff;border-color:#000}th,td{border-color:#000}}</style>\n'
      + '</head>\n<body>\n<main data-studio-session-summary="1">\n'
      + '<h1>Live Direct Instruction Session Summary</h1>\n'
      + '<p class="meta"><strong>Studio:</strong> ' + escHtml(studio) + ' &nbsp;|&nbsp; <strong>Date:</strong> ' + escHtml(date) + ' &nbsp;|&nbsp; <strong>Students (codes):</strong> ' + escHtml(learners) + '</p>\n'
      + (lead ? ('<p class="lead">' + escHtml(lead) + '</p>\n') : '')
      + statsHtml + '\n' + breakdownHtml + '\n' + missedHtml + '\n'
      + '<section class="box signoff"><h2>Next-Step Plan &amp; Interventionist Log</h2>'
      + '<p><span class="sq">&#9744;</span> 1-min firm-up tomorrow &nbsp; <span class="sq">&#9744;</span> Offline exit ticket &nbsp; <span class="sq">&#9744;</span> Family practice note sent &nbsp; <span class="sq">&#9744;</span> Ready for next set</p>'
      + '<p><strong>Adult initials:</strong> __________ &nbsp;&nbsp; <strong>Notes:</strong> ____________________________________________________</p></section>\n'
      + '<p class="foot">AlloFlow Packets · Printable Intervention Session Summary · Zero scripts · Zero accounts · Code names only.</p>\n'
      + '</main>\n</body>\n</html>\n';
  }

  function mountSessionSummaryButtons(doc, win) {
    if (!doc || typeof doc.querySelectorAll !== 'function') return 0;
    var w = win || doc.defaultView || (typeof window !== 'undefined' ? window : null);
    var btns = doc.querySelectorAll('[data-copy-summary="1"]');
    var mounted = 0;
    for (var i = 0; i < btns.length; i++) {
      (function (btn) {
        if (btn.getAttribute('data-copy-summary-mounted') === '1') return;
        btn.setAttribute('data-copy-summary-mounted', '1');
        mounted += 1;

        function collectSummaryPayload() {
          var studio = btn.getAttribute('data-summary-studio') || 'Live Teach Studio';
          var learnersId = btn.getAttribute('data-summary-learners') || '';
          var leadId = btn.getAttribute('data-summary-lead') || '';
          var statsId = btn.getAttribute('data-summary-stats') || '';
          var missedId = btn.getAttribute('data-summary-missed') || '';
          var statusId = btn.getAttribute('data-summary-status') || '';

          var learnersEl = learnersId ? doc.getElementById(learnersId) : null;
          var learnersVal = learnersEl ? (learnersEl.value || learnersEl.textContent || '') : '';
          var leadEl = leadId ? doc.getElementById(leadId) : null;
          var leadText = leadEl ? (leadEl.textContent || '') : '';

          var statsLines = [];
          var statsEl = statsId ? doc.getElementById(statsId) : null;
          if (statsEl && statsEl.children) {
            for (var k = 0; k < statsEl.children.length; k++) {
              var ch = statsEl.children[k];
              var txt = cleanStr(ch && ch.textContent, 80);
              if (txt) statsLines.push(txt);
            }
          }

          var missedText = '';
          var missedEl = missedId ? doc.getElementById(missedId) : null;
          if (missedEl) {
            var hiddenParent = missedEl.hidden || (missedEl.closest && missedEl.closest('[hidden]'));
            if (!hiddenParent) missedText = cleanStr(missedEl.textContent, 260);
          }

          var breakdownRows = [];
          var doneSec = btn.closest ? btn.closest('section') : null;
          var bdHost = doneSec ? doneSec.querySelector('[data-small-group-breakdown="1"]') : null;
          if (bdHost && !bdHost.hidden) {
            var trs = bdHost.querySelectorAll('tbody tr');
            for (var r = 0; r < trs.length; r++) {
              var tds = trs[r].querySelectorAll('td');
              if (tds.length >= 3) {
                breakdownRows.push({
                  codeName: cleanStr(tds[0].textContent, 60),
                  scoreText: cleanStr(tds[1].textContent, 80),
                  missedText: cleanStr(tds[2].textContent, 180)
                });
              }
            }
          }

          return {
            studioTitle: studio,
            learners: learnersVal,
            leadText: leadText,
            statsLines: statsLines,
            missedText: missedText,
            breakdownRows: breakdownRows,
            statusEl: statusId ? doc.getElementById(statusId) : null
          };
        }

        btn.addEventListener('click', function () {
          var payload = collectSummaryPayload();
          var summaryText = buildStudioSessionSummaryText(payload);
          var statusEl = payload.statusEl;
          var fallbackDownload = function () {
            if (w && w.URL && typeof w.URL.createObjectURL === 'function' && doc.body) {
              var url = w.URL.createObjectURL(new w.Blob([summaryText + '\n'], { type: 'text/plain;charset=utf-8' }));
              var a = doc.createElement('a');
              a.href = url;
              a.download = 'Packets-session-note-' + todayIso() + '.txt';
              a.hidden = true;
              doc.body.appendChild(a);
              a.click();
              a.remove();
              setTimeout(function () { try { w.URL.revokeObjectURL(url); } catch (_) {} }, 15000);
              if (statusEl) statusEl.textContent = 'Downloaded session summary (.txt, code names only).';
              return;
            }
            if (statusEl) statusEl.textContent = 'Session summary ready (code names only).';
          };

          copyTextOffline(doc, w, summaryText, function () {
            if (statusEl) statusEl.textContent = 'Copied session summary (code names only).';
          }, fallbackDownload);
        });

        // Auto-inject sibling 1-page printable summary (.html) button (14/14 parity across all studios!)
        if (btn.parentNode && !btn.parentNode.querySelector('[data-print-summary="1"]')) {
          var printBtn = doc.createElement('button');
          printBtn.type = 'button';
          printBtn.className = 'btn';
          printBtn.setAttribute('data-print-summary', '1');
          printBtn.textContent = 'Print 1-page summary (.html)';
          printBtn.addEventListener('click', function () {
            var payload = collectSummaryPayload();
            payload.cvdPalette = isCvdPaletteActive(doc);
            var html = buildStudioSessionSummaryHtml(payload);
            var statusEl = payload.statusEl;
            if (w && w.URL && typeof w.URL.createObjectURL === 'function' && doc.body) {
              var url = w.URL.createObjectURL(new w.Blob([html], { type: 'text/html;charset=utf-8' }));
              var a = doc.createElement('a');
              a.href = url;
              a.download = 'Packets-session-summary-' + todayIso() + '.html';
              a.hidden = true;
              doc.body.appendChild(a);
              a.click();
              a.remove();
              setTimeout(function () { try { w.URL.revokeObjectURL(url); } catch (_) {} }, 15000);
              var msg = 'Downloaded 1-page printable session summary (.html, code names only).';
              if (statusEl) statusEl.textContent = msg;
              announceFamilyNote(doc, msg);
            }
          });
          if (btn.nextSibling) btn.parentNode.insertBefore(printBtn, btn.nextSibling);
          else btn.parentNode.appendChild(printBtn);
        }
      })(btns[i]);
    }
    return mounted;
  }

  function summarizeSmallGroupOutcomes(summary, opts) {
    if (!summary || !Array.isArray(summary.learners) || summary.learners.length < 2) return [];
    var o = opts && typeof opts === 'object' ? opts : {};
    var labelOf = typeof o.labelOf === 'function' ? o.labelOf : function (entry) {
      if (!entry) return '';
      return cleanStr(entry.label || entry.expr || entry.equation || entry.word || entry.stem || entry.prompt || entry.raw || '', 80);
    };
    var studioPage = cleanStr(o.studioPage || '', 60);
    var rows = [];

    summary.learners.forEach(function (code) {
      var total = 0;
      var firstTry = 0;
      var missed = [];
      var missedEntries = [];
      var seenMiss = Object.create(null);
      var addMiss = function (lbl, rawEntry) {
        var c = cleanStr(lbl, 80);
        var k = c.toLowerCase();
        if (c && !seenMiss[k] && missed.length < 6) {
          seenMiss[k] = true;
          missed.push(c);
          if (rawEntry) missedEntries.push(rawEntry);
        }
      };

      if (summary.outcomesByLearner && Array.isArray(summary.outcomesByLearner[code])) {
        summary.outcomesByLearner[code].forEach(function (item) {
          if (!item) return;
          total += 1;
          var ok = item.firstTryGotIt === true || item.firstTryCorrect === true;
          if (ok) firstTry += 1;
          else addMiss(labelOf(item.entry || item), item.entry || item);
        });
      } else if (Array.isArray(summary.outcomes)) {
        summary.outcomes.forEach(function (item) {
          if (!item) return;
          total += 1;
          var ok = (item.studentMarks && Object.prototype.hasOwnProperty.call(item.studentMarks, code))
            ? (item.studentMarks[code] !== false)
            : (item.firstTryCorrect === true || item.firstTryGotIt === true);
          if (ok) firstTry += 1;
          else addMiss(labelOf(item.entry || item), item.entry || item);
        });
      } else if (Array.isArray(summary.steps)) {
        summary.steps.forEach(function (st) {
          if (!st) return;
          total += 1;
          var ok = !st.marksByLearner || st.marksByLearner[code] !== false;
          if (ok) firstTry += 1;
          else addMiss(st.diff ? (st.diff.prevWord ? (st.diff.prevWord + ' \u2192 ' + st.diff.nextWord) : st.diff.nextWord) : '', st.diff || st);
        });
      } else if (Array.isArray(summary.marks)) {
        summary.marks.forEach(function (m) {
          if (!m) return;
          total += 1;
          var ok = (m.perLearner && Object.prototype.hasOwnProperty.call(m.perLearner, code))
            ? (m.perLearner[code] !== false)
            : (m.gotIt !== false);
          if (ok) firstTry += 1;
          else addMiss(labelOf(m.entry || m), m.entry || m);
        });
      } else if (summary.gistByLearner && typeof summary.gistByLearner === 'object') {
        total = 1;
        var gistOk = summary.gistByLearner[code] !== false;
        if (gistOk) firstTry = 1;
        else {
          addMiss('10-word gist & look-back', { kind: 'gist', label: '10-word gist & look-back' });
          if (Array.isArray(summary.flaggedWords)) {
            summary.flaggedWords.slice(0, 4).forEach(function (w) { addMiss(w, w); });
          }
        }
      }

      var pct = total ? Math.round((firstTry / total) * 100) : 0;
      var soloHref = '';
      if (studioPage && missed.length) {
        soloHref = studioPage + '#learners=' + encodeURIComponent(code);
        if (o.forwardWords) {
          var fwdWords = missed.map(function (m) {
            return String(m || '').replace(/\s*\([^)]*\)\s*/g, '').trim();
          }).filter(function (w) { return /^[A-Za-z][A-Za-z' -]{0,36}$/.test(w); }).slice(0, 8);
          if (fwdWords.length) soloHref += '&words=' + encodeURIComponent(fwdWords.join(','));
        }
      }
      var quizHref = (typeof o.offlineQuizHrefOf === 'function' && missedEntries.length)
        ? String(o.offlineQuizHrefOf(missedEntries, code) || '')
        : '';
      rows.push({
        codeName: code,
        total: total,
        firstTry: firstTry,
        pct: pct,
        status: (total > 0 && missed.length === 0) ? 'Solid' : (pct >= 75 ? 'Building' : 'Focus'),
        missed: missed,
        missedEntries: missedEntries,
        soloHref: soloHref,
        quizHref: quizHref
      });
    });

    rows.sort(function (a, b) {
      return (a.pct - b.pct) || (b.missed.length - a.missed.length) || (a.codeName < b.codeName ? -1 : a.codeName > b.codeName ? 1 : 0);
    });
    return rows;
  }

  function renderSmallGroupBreakdownTable(doc, hostEl, summary, opts) {
    if (!doc || !hostEl) return 0;
    var rows = summarizeSmallGroupOutcomes(summary, opts);
    hostEl.replaceChildren();
    if (!rows.length) {
      hostEl.hidden = true;
      hostEl.removeAttribute('data-group-breakdown-rendered');
      return 0;
    }
    hostEl.hidden = false;
    hostEl.setAttribute('data-group-breakdown-rendered', '1');

    var heading = doc.createElement('h3');
    heading.textContent = 'Per-student small-group breakdown (code names only)';
    hostEl.appendChild(heading);

    var table = doc.createElement('table');
    table.className = 'sg-breakdown-table';
    var thead = doc.createElement('thead');
    var htr = doc.createElement('tr');
    ['Student (code)', 'First-try', 'Items to firm up', 'Follow-up'].forEach(function (col) {
      var th = doc.createElement('th');
      th.scope = 'col';
      th.textContent = col;
      htr.appendChild(th);
    });
    thead.appendChild(htr);
    table.appendChild(thead);

    var tbody = doc.createElement('tbody');
    rows.forEach(function (r) {
      var tr = doc.createElement('tr');
      tr.setAttribute('data-breakdown-learner', r.codeName);

      var tdName = doc.createElement('td');
      var st = doc.createElement('strong');
      st.textContent = r.codeName;
      tdName.appendChild(st);
      tr.appendChild(tdName);

      var tdScore = doc.createElement('td');
      tdScore.textContent = r.firstTry + ' / ' + r.total + ' (' + r.pct + '%) · ' + r.status;
      tr.appendChild(tdScore);

      var tdMiss = doc.createElement('td');
      tdMiss.textContent = r.missed.length ? r.missed.join(', ') : 'None — Solid';
      tr.appendChild(tdMiss);

      var tdAct = doc.createElement('td');
      if (r.soloHref || r.quizHref || r.missed.length) {
        if (r.soloHref) {
          var a = doc.createElement('a');
          a.className = 'btn btn-small';
          a.href = r.soloHref;
          a.target = '_blank';
          a.rel = 'noopener';
          a.setAttribute('data-breakdown-solo', r.codeName);
          a.setAttribute('aria-label', 'Teach solo for ' + r.codeName);
          a.textContent = 'Teach solo';
          tdAct.appendChild(a);
        }
        if (r.quizHref) {
          if (tdAct.childNodes.length) tdAct.appendChild(doc.createTextNode(' '));
          var qa = doc.createElement('a');
          qa.className = 'btn btn-small';
          qa.href = r.quizHref;
          qa.target = '_blank';
          qa.rel = 'noopener';
          qa.setAttribute('data-breakdown-quiz', r.codeName);
          qa.setAttribute('aria-label', 'Open exit ticket for ' + r.codeName);
          qa.textContent = 'Exit ticket';
          tdAct.appendChild(qa);
        }
        if (r.missed.length) {
          if (tdAct.childNodes.length) tdAct.appendChild(doc.createTextNode(' '));
          var famBtn = doc.createElement('button');
          famBtn.type = 'button';
          famBtn.className = 'btn btn-small';
          famBtn.setAttribute('data-breakdown-family', r.codeName);
          famBtn.setAttribute('aria-label', 'Print family slip for ' + r.codeName);
          famBtn.textContent = 'Family slip';
          famBtn.addEventListener('click', function () {
            var w = (opts && opts.win) || doc.defaultView || (typeof window !== 'undefined' ? window : null);
            var langSel = doc.querySelector('select[id$="-home-lang"]');
            var langVal = langSel ? String(langSel.value || '') : '';
            var copyBtn = doc.querySelector('[data-copy-summary="1"]');
            var studioTitle = (opts && opts.studioLabel) || (copyBtn && copyBtn.getAttribute('data-summary-studio')) || 'AlloFlow Packets';
            var safeCode = cleanStr(r.codeName, 32).replace(/[^A-Za-z0-9_-]+/g, '-').replace(/^-|-$/g, '') || 'student';
            downloadFamilyNote(doc, w, 'Packets-family-slip-' + safeCode + '-' + todayIso() + '.html', {
              title: r.codeName + ' — 2-Minute Home Practice',
              studioLabel: studioTitle,
              items: r.missed.map(function (m) { return { primary: m, secondary: '' }; }),
              homeLang: langVal,
              stationBilingual: (w && w.AlloPacketStationBilingual) || null
            });
          });
          tdAct.appendChild(famBtn);
        }
      } else {
        tdAct.textContent = 'Ready';
      }
      tr.appendChild(tdAct);

      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    hostEl.appendChild(table);

    var missedRows = rows.filter(function (r) { return r.missed && r.missed.length > 0; });
    if (missedRows.length >= 2) {
      var batchWrap = doc.createElement('div');
      batchWrap.className = 'actions';
      var batchBtn = doc.createElement('button');
      batchBtn.type = 'button';
      batchBtn.className = 'btn btn-small';
      batchBtn.setAttribute('data-breakdown-batch-family', '1');
      batchBtn.textContent = 'Print all group Family Slips (' + missedRows.length + ' students, .html)';
      batchBtn.addEventListener('click', function () {
        var w = (opts && opts.win) || doc.defaultView || (typeof window !== 'undefined' ? window : null);
        var langSel = doc.querySelector('select[id$="-home-lang"]');
        var langVal = langSel ? String(langSel.value || '') : '';
        var copyBtn = doc.querySelector('[data-copy-summary="1"]');
        var studioTitle = (opts && opts.studioLabel) || (copyBtn && copyBtn.getAttribute('data-summary-studio')) || 'AlloFlow Packets';
        var slips = missedRows.map(function (r) {
          return {
            title: r.codeName + ' — 2-Minute Home Practice',
            studioLabel: studioTitle,
            items: r.missed.map(function (m) { return { primary: m, secondary: '' }; })
          };
        });
        var html = buildBatchFamilyNotesHtml(slips, {
          documentTitle: studioTitle + ' — Personalized Small-Group Family Slips',
          homeLang: langVal,
          stationBilingual: (w && w.AlloPacketStationBilingual) || null,
          cvdPalette: isCvdPaletteActive(doc)
        });
        if (w && w.URL && typeof w.URL.createObjectURL === 'function' && doc.body) {
          var url = w.URL.createObjectURL(new w.Blob([html], { type: 'text/html;charset=utf-8' }));
          var a = doc.createElement('a');
          a.href = url;
          a.download = 'Packets-group-family-slips-' + todayIso() + '.html';
          a.hidden = true;
          doc.body.appendChild(a);
          a.click();
          a.remove();
          setTimeout(function () { try { w.URL.revokeObjectURL(url); } catch (_) {} }, 15000);
          announceFamilyNote(doc, 'Downloaded personalized family practice slips for ' + missedRows.length + ' students.');
        }
      });
      batchWrap.appendChild(batchBtn);
      hostEl.appendChild(batchWrap);
    }
    return rows.length;
  }

  function normalizeSpeechPromptText(rawText) {
    return cleanStr(
      String(rawText == null ? '' : rawText)
        .replace(/_{2,}/g, ' blank ')
        .replace(/\u2192|->/g, ' to ')
        .replace(/\u00d7/g, ' times ')
        .replace(/\u00f7/g, ' divided by ')
        .replace(/\u2212/g, ' minus ')
        .replace(/=\s*\?/g, ' equals what ')
        .replace(/=/g, ' equals '),
      500
    );
  }

  function mountPromptReadAloud(doc, win) {
    if (!doc || typeof doc.querySelectorAll !== 'function') return 0;
    var w = win || doc.defaultView || (typeof window !== 'undefined' ? window : null);
    var btns = doc.querySelectorAll('[data-speak-prompt="1"]');
    var synth = w && w.speechSynthesis && typeof w.speechSynthesis.speak === 'function' ? w.speechSynthesis : null;
    var Utter = (w && typeof w.SpeechSynthesisUtterance === 'function')
      ? w.SpeechSynthesisUtterance
      : (typeof SpeechSynthesisUtterance === 'function' ? SpeechSynthesisUtterance : null);
    var mounted = 0;

    for (var i = 0; i < btns.length; i++) {
      (function (btn) {
        if (btn.getAttribute('data-speak-mounted') === '1') return;
        btn.setAttribute('data-speak-mounted', '1');
        if (!synth || !Utter) {
          btn.hidden = true;
          return;
        }
        mounted += 1;
        var liveId = btn.getAttribute('data-speak-live') || '';
        var targets = String(btn.getAttribute('data-speak-targets') || '')
          .split(',')
          .map(function (s) { return s.trim(); })
          .filter(Boolean);
        var speaking = false;
        var speechSeq = 0;

        function setSpeaking(on) {
          speaking = !!on;
          btn.setAttribute('aria-pressed', String(speaking));
          btn.textContent = speaking ? 'Stop audio (S)' : 'Read aloud (S)';
        }

        function pickLocalEnglishVoice() {
          if (!synth || typeof synth.getVoices !== 'function') return null;
          var voices = null;
          try { voices = synth.getVoices(); } catch (_) { voices = null; }
          if (!Array.isArray(voices) || !voices.length) return null;
          var localUs = null;
          var localEn = null;
          for (var vi = 0; vi < voices.length; vi++) {
            var v = voices[vi];
            if (!v || v.localService !== true) continue;
            var lang = String(v.lang || '').toLowerCase();
            if (lang === 'en-us' || lang.indexOf('en-us') === 0) { localUs = v; break; }
            if (!localEn && (lang === 'en' || lang.indexOf('en-') === 0 || lang.indexOf('en_') === 0)) localEn = v;
          }
          return localUs || localEn || null;
        }

        function stopSpeech() {
          speechSeq += 1;
          if (synth && typeof synth.cancel === 'function') {
            try { synth.cancel(); } catch (_) {}
          }
          setSpeaking(false);
        }

        function collectPromptText() {
          var parts = [];
          targets.forEach(function (id) {
            var node = doc.getElementById(id);
            if (!node) return;
            var isHidden = node.hidden || (node.closest && node.closest('[hidden]'));
            if (isHidden) return;
            var txt = normalizeSpeechPromptText(node.textContent || '');
            if (txt) parts.push(txt);
          });
          return parts.join('. ');
        }

        function toggleSpeech() {
          if (speaking) { stopSpeech(); return; }
          var txt = collectPromptText();
          if (!txt) return;
          speechSeq += 1;
          var mySeq = speechSeq;
          if (typeof synth.cancel === 'function') {
            try { synth.cancel(); } catch (_) {}
          }
          var u = new Utter(txt);
          u.lang = 'en-US';
          u.rate = 0.96;
          var localVoice = pickLocalEnglishVoice();
          if (localVoice) {
            try { u.voice = localVoice; } catch (_) {}
          }
          u.onend = function () { if (mySeq === speechSeq) setSpeaking(false); };
          u.onerror = function () { if (mySeq === speechSeq) setSpeaking(false); };
          setSpeaking(true);
          try { synth.speak(u); } catch (_) { if (mySeq === speechSeq) setSpeaking(false); }
        }

        btn.addEventListener('click', toggleSpeech);

        doc.addEventListener('keydown', function (ev) {
          if (!ev || ev.repeat || ev.isComposing || ev.keyCode === 229 || ev.ctrlKey || ev.metaKey || ev.altKey) return;
          if (speaking && ev.key === 'Escape') {
            ev.preventDefault();
            stopSpeech();
            return;
          }
          if (isSingleKeyOff(doc)) return;
          if (String(ev.key || '').toLowerCase() !== 's') return;
          var t = ev.target;
          var tag = t && t.tagName ? String(t.tagName).toUpperCase() : '';
          if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (t && t.isContentEditable)) return;
          if (liveId) {
            var liveSec = doc.getElementById(liveId);
            if (!liveSec || liveSec.hidden) return;
          }
          ev.preventDefault();
          toggleSpeech();
        });

        if (w && typeof w.addEventListener === 'function') {
          w.addEventListener('pagehide', stopSpeech);
          w.addEventListener('beforeunload', stopSpeech);
        }
      })(btns[i]);
    }
    return mounted;
  }

  function getStudioWaitMs(doc, defaultMs) {
    var base = Math.max(1000, Number(defaultMs) || 5000);
    if (!doc || typeof doc.querySelector !== 'function') return base;
    var sel = doc.querySelector('[data-wait-pace-select="1"]');
    if (!sel) return base;
    var v = String(sel.value || 'default').trim().toLowerCase();
    if (v === '0' || v === 'untimed') return 0;
    if (v === 'extended') return base >= 5000 ? 10000 : 8000;
    return base;
  }

  function mountWaitPaceControls(doc) {
    if (!doc || typeof doc.querySelector !== 'function') return 0;
    var bar = doc.querySelector('progress[id$="-wait-bar"]');
    if (!bar) return 0;
    if (doc.querySelector('[data-wait-pace-field="1"]')) return 0;
    var langSel = doc.querySelector('select[id$="-home-lang"]');
    var anchorField = langSel && langSel.closest ? langSel.closest('.field') : null;
    if (!anchorField || !anchorField.parentNode) return 0;

    var baseMs = Number(bar.getAttribute('max') || bar.max) || 5000;
    var baseSec = Math.max(1, Math.round(baseMs / 1000));
    var extSec = baseMs >= 5000 ? 10 : 8;

    var field = doc.createElement('div');
    field.className = 'field';
    field.setAttribute('data-wait-pace-field', '1');
    var lbl = doc.createElement('label');
    lbl.setAttribute('for', 'allo-wait-pace');
    lbl.textContent = 'Student wait / processing time (UDL & AAC accommodation)';
    var sel = doc.createElement('select');
    sel.id = 'allo-wait-pace';
    sel.setAttribute('data-wait-pace-select', '1');
    [
      ['default', 'Standard (' + baseSec + ' seconds)'],
      ['extended', 'Extended processing time (' + extSec + ' seconds)'],
      ['0', 'Untimed (AAC / switch / calm pace — hide countdown bar)']
    ].forEach(function (pair) {
      var opt = doc.createElement('option');
      opt.value = pair[0];
      opt.textContent = pair[1];
      sel.appendChild(opt);
    });
    field.appendChild(lbl);
    field.appendChild(sel);
    if (anchorField.nextSibling) anchorField.parentNode.insertBefore(field, anchorField.nextSibling);
    else anchorField.parentNode.appendChild(field);
    return 1;
  }

  function mountStudioShortcutsHint(doc) {
    if (!doc || typeof doc.querySelector !== 'function') return 0;
    var hint = doc.querySelector('p[class$="-kbd-hint"]');
    if (!hint || hint.getAttribute('data-kbd-synced') === '1') return 0;
    hint.setAttribute('data-kbd-synced', '1');

    var hasSpeak = !!doc.querySelector('[data-speak-prompt="1"]');
    var hasPace = !!doc.querySelector('[data-pace-timer="1"]');
    var existing = String(hint.textContent || '');

    var appendKey = function (keyTxt, labelTxt) {
      hint.appendChild(doc.createTextNode(' \u00b7 '));
      var c = doc.createElement('code');
      c.textContent = keyTxt;
      hint.appendChild(c);
      hint.appendChild(doc.createTextNode(' ' + labelTxt));
    };
    var hasCodeA = Array.prototype.some.call(hint.querySelectorAll('code'), function (c) {
      return String(c.textContent || '').trim().toUpperCase() === 'A';
    });
    if (doc.querySelector('[id$="-text-size"]') && !hasCodeA && !/\bA\s+(?:text|larger)/i.test(existing)) appendKey('A', 'Text size');
    if (hasSpeak && !/\bS\b/.test(existing)) appendKey('S', 'Read aloud');
    if (hasPace && !/\bP\b/.test(existing)) appendKey('P', 'Pace timer');
    appendKey('?', 'All keys');

    if (hint.parentNode && !hint.parentNode.querySelector('[data-studio-kbd-ref="1"]')) {
      var det = doc.createElement('details');
      det.className = 'small';
      det.setAttribute('data-studio-kbd-ref', '1');
      var sum = doc.createElement('summary');
      sum.textContent = 'Keyboard shortcuts quick reference (?)';
      var p = doc.createElement('p');
      p.className = 'small';
      p.textContent = hint.textContent;
      det.appendChild(sum);
      det.appendChild(p);
      if (hint.nextSibling) hint.parentNode.insertBefore(det, hint.nextSibling);
      else hint.parentNode.appendChild(det);

      doc.addEventListener('keydown', function (ev) {
        if (!ev || ev.repeat || ev.isComposing || ev.keyCode === 229 || ev.ctrlKey || ev.metaKey || ev.altKey) return;
        if (isSingleKeyOff(doc)) return;
        if (ev.key !== '?') return;
        var t = ev.target;
        var tag = t && t.tagName ? String(t.tagName).toUpperCase() : '';
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (t && t.isContentEditable)) return;
        var liveSec = hint.closest ? hint.closest('section') : null;
        if (liveSec && liveSec.hidden) return;
        ev.preventDefault();
        det.open = !det.open;
      });
    }
    return 1;
  }

  function buildShareableStudioLink(doc, win) {
    if (!doc || typeof doc.querySelector !== 'function') return '';
    var w = win || doc.defaultView || (typeof window !== 'undefined' ? window : null);
    var baseHref = (w && w.location && w.location.href) ? String(w.location.href).split('#')[0] : '';
    if (!baseHref) return '';
    var parts = [];
    var presetSel = doc.querySelector('select[id$="-preset"]');
    if (presetSel && presetSel.value && presetSel.value !== '__custom__') {
      parts.push('preset=' + encodeURIComponent(cleanStr(presetSel.value, 64)));
    }
    var langSel = doc.querySelector('select[id$="-home-lang"]');
    if (langSel && langSel.value) {
      parts.push('lang=' + encodeURIComponent(cleanStr(langSel.value, 16)));
    }
    var waitSel = doc.querySelector('[data-wait-pace-select="1"]');
    if (waitSel && waitSel.value && waitSel.value !== 'default') {
      parts.push('wait=' + encodeURIComponent(cleanStr(waitSel.value, 16)));
    }
    return parts.length ? (baseHref + '#' + parts.join('&')) : baseHref;
  }

  function applySharedStudioParams(doc, win, rawHash) {
    if (!doc || typeof doc.querySelector !== 'function') return false;
    var w = win || doc.defaultView || (typeof window !== 'undefined' ? window : null);
    var h = String(rawHash != null ? rawHash : (w && w.location ? w.location.hash : '')).replace(/^#/, '');
    if (!h) return false;
    var params = Object.create(null);
    h.split('&').forEach(function (seg) {
      var eq = seg.indexOf('=');
      if (eq <= 0) return;
      var k = seg.slice(0, eq).trim().toLowerCase();
      var v = seg.slice(eq + 1).trim();
      try { v = decodeURIComponent(v.replace(/\+/g, ' ')); } catch (_) {}
      if (k === 'preset' || k === 'lang' || k === 'wait') params[k] = cleanStr(v, 64);
    });
    if (!params.preset && !params.lang && !params.wait) return false;

    var applied = false;
    var ChangeEvt = (w && typeof w.Event === 'function') ? w.Event : (typeof Event === 'function' ? Event : null);
    if (params.preset) {
      var presetSel = doc.querySelector('select[id$="-preset"]');
      if (presetSel && Array.prototype.some.call(presetSel.options || [], function (o) { return o.value === params.preset; })) {
        presetSel.value = params.preset;
        if (ChangeEvt) presetSel.dispatchEvent(new ChangeEvt('change', { bubbles: true }));
        applied = true;
      }
    }
    if (params.lang) {
      var langSel = doc.querySelector('select[id$="-home-lang"]');
      if (langSel && Array.prototype.some.call(langSel.options || [], function (o) { return o.value === params.lang; })) {
        langSel.value = params.lang;
        if (ChangeEvt) langSel.dispatchEvent(new ChangeEvt('change', { bubbles: true }));
        applied = true;
      }
    }
    if (params.wait) {
      var waitSel = doc.querySelector('[data-wait-pace-select="1"]');
      if (waitSel && (params.wait === '0' || params.wait === 'extended' || params.wait === 'default')) {
        waitSel.value = params.wait;
        if (ChangeEvt) waitSel.dispatchEvent(new ChangeEvt('change', { bubbles: true }));
        applied = true;
      }
    }
    if (applied) {
      var statusEl = doc.querySelector('[id$="-setup-status"]');
      if (statusEl) statusEl.textContent = 'Loaded shared co-teacher lesson preset (no student names).';
      var hasLearnerOrWords = /(?:^|&)(?:learners?|words|rehearse)=/i.test(h);
      if (!hasLearnerOrWords && w && w.history && typeof w.history.replaceState === 'function' && w.location && w.location.href) {
        try { w.history.replaceState(null, '', String(w.location.href).split('#')[0]); } catch (_) {}
      }
    }
    return applied;
  }

  function mountShareableLessonLinks(doc, win) {
    if (!doc || typeof doc.querySelector !== 'function') return 0;
    if (!doc.querySelector('[data-speak-prompt="1"]')) return 0;
    if (doc.querySelector('[data-copy-share-link="1"]')) return 0;
    var presetSel = doc.querySelector('select[id$="-preset"]');
    var startBtn = doc.querySelector('button[id$="-start"]');
    if (!presetSel || !startBtn || !startBtn.parentNode) return 0;

    var w = win || doc.defaultView || (typeof window !== 'undefined' ? window : null);
    var btn = doc.createElement('button');
    btn.type = 'button';
    btn.className = 'btn';
    btn.setAttribute('data-copy-share-link', '1');
    btn.textContent = 'Copy co-teacher link (no student names)';
    btn.addEventListener('click', function () {
      var url = buildShareableStudioLink(doc, w);
      var statusEl = doc.querySelector('[id$="-setup-status"]');
      if (!url) return;
      copyTextOffline(doc, w, url, function () {
        if (statusEl) statusEl.textContent = 'Copied co-teacher lesson link (preset & pace only — zero student names).';
      }, function () {
        if (statusEl) statusEl.textContent = 'Co-teacher link ready (zero student names): ' + url;
      });
    });
    startBtn.parentNode.appendChild(btn);

    var capturedHash = (w && w.location && w.location.hash) ? String(w.location.hash) : '';
    if (capturedHash && /(?:^|#)(?:[^#]*&)?(?:preset|lang|wait)=/i.test(capturedHash)) {
      if (!applySharedStudioParams(doc, w, capturedHash) && w && typeof w.setTimeout === 'function') {
        w.setTimeout(function () { applySharedStudioParams(doc, w, capturedHash); }, 0);
      }
    }
    return 1;
  }

  var api = {
    buildFamilyPracticeNoteHtml: buildFamilyPracticeNoteHtml,
    buildBatchFamilyNotesHtml: buildBatchFamilyNotesHtml,
    downloadFamilyNote: downloadFamilyNote,
    isCvdPaletteActive: isCvdPaletteActive,
    announceFamilyNote: announceFamilyNote,
    extractCodeNamesFromRosterText: extractCodeNamesFromRosterText,
    mountRosterPickers: mountRosterPickers,
    formatPaceClock: formatPaceClock,
    mountPaceTimers: mountPaceTimers,
    buildStudioSessionSummaryText: buildStudioSessionSummaryText,
    buildStudioSessionSummaryHtml: buildStudioSessionSummaryHtml,
    mountSessionSummaryButtons: mountSessionSummaryButtons,
    summarizeSmallGroupOutcomes: summarizeSmallGroupOutcomes,
    renderSmallGroupBreakdownTable: renderSmallGroupBreakdownTable,
    normalizeSpeechPromptText: normalizeSpeechPromptText,
    mountPromptReadAloud: mountPromptReadAloud,
    getStudioWaitMs: getStudioWaitMs,
    mountWaitPaceControls: mountWaitPaceControls,
    mountStudioShortcutsHint: mountStudioShortcutsHint,
    buildShareableStudioLink: buildShareableStudioLink,
    applySharedStudioParams: applySharedStudioParams,
    mountShareableLessonLinks: mountShareableLessonLinks
  };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else {
    root.AlloPacketFamilyNote = api;
    if (typeof document !== 'undefined') {
      var autoMount = function () {
        mountRosterPickers(document);
        mountPaceTimers(document, root);
        mountSessionSummaryButtons(document, root);
        mountPromptReadAloud(document, root);
        mountWaitPaceControls(document);
        mountStudioShortcutsHint(document);
        mountShareableLessonLinks(document, root);
      };
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', autoMount);
      } else {
        autoMount();
      }
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);
