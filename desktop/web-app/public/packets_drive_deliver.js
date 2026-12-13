// Opt-in Packets teacher helper for sending saved files to a teacher's own Google Drive,
// Docs, Slides, Sheets, or Forms via their private Apps Script Class Mailbox (v24+ deliver/deliverform).
(function (root) {
  'use strict';

  var ENDPOINT_RE = /^https:\/\/script\.google\.com\/(?:a\/macros\/([A-Za-z0-9.-]+)\/|macros\/)s\/[A-Za-z0-9_-]+\/exec$/;
  var TOKEN_RE = /^[A-Za-z0-9_-]{24,96}$/;
  var MAX_BYTES = 20 * 1024 * 1024;
  var MAX_BATCH_FILES = 50;
  var MIME_BY_EXT = {
    docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    csv: 'text/csv',
    html: 'text/html',
    htm: 'text/html',
    pdf: 'application/pdf',
    txt: 'text/plain',
    md: 'text/markdown',
    json: 'application/json'
  };
  var EXT_RE = /\.(?:docx|pptx|xlsx|csv|html|htm|pdf|txt|md|json)$/i;

  function allowedMailboxDomain(doc) {
    if (!doc || typeof doc.querySelector !== 'function') return '';
    var meta = doc.querySelector('meta[name="alloflow-mailbox-domain"]');
    var val = meta ? String(meta.getAttribute('content') || '').trim().toLowerCase() : '';
    return /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/.test(val) ? val : '';
  }

  function validateEndpoint(url, domainLock) {
    if (typeof url !== 'string' || url.length > 1024) return { ok: false, error: 'Enter a valid Google Apps Script /exec web app URL.' };
    var clean = url.trim();
    var m = ENDPOINT_RE.exec(clean);
    if (!m) return { ok: false, error: 'Use a https://script.google.com/macros/s/.../exec or /a/macros/<domain>/s/.../exec address.' };
    try { if (new URL(clean).href !== clean) return { ok: false, error: 'Check the Class Mailbox web app URL.' }; }
    catch (_) { return { ok: false, error: 'Check the Class Mailbox web app URL.' }; }
    var hostDomain = String(m[1] || '').toLowerCase();
    if (domainLock && hostDomain !== domainLock) {
      return { ok: false, error: 'This site only connects to Class Mailboxes under the school domain ' + domainLock + '.' };
    }
    return { ok: true, url: clean, workspaceDomain: hostDomain };
  }

  function parseConnectionFile(raw) {
    var parsed = null;
    try {
      parsed = JSON.parse(String(raw || ''), function (k, v) {
        return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v;
      });
    } catch (_) { parsed = null; }
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed) ||
        parsed.kind !== 'alloflow-mailbox-connection/1' || parsed.version !== 1 ||
        typeof parsed.url !== 'string' || typeof parsed.adminToken !== 'string') {
      return null;
    }
    return { url: parsed.url.trim(), adminToken: parsed.adminToken.trim() };
  }

  function parseFormLines(text) {
    var lines = String(text || '').split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
    var items = [];
    for (var i = 0; i < lines.length && items.length < 60; i++) {
      var parts = lines[i].split('|').map(function (s) { return s.trim(); }).filter(Boolean);
      if (!parts.length) continue;
      var prompt = parts[0].slice(0, 500);
      if (parts.length === 1) {
        items.push({ type: 'short', prompt: prompt, points: 1 });
        continue;
      }
      var options = [], correct = '';
      for (var j = 1; j < parts.length && options.length < 12; j++) {
        var opt = parts[j];
        if (opt.charAt(0) === '*') {
          opt = opt.slice(1).trim();
          if (opt) correct = opt;
        }
        if (opt) options.push(opt.slice(0, 200));
      }
      if (options.length >= 2) {
        var entry = { type: 'mc', prompt: prompt, options: options, points: 1 };
        if (correct) entry.correct = correct;
        items.push(entry);
      } else {
        items.push({ type: 'short', prompt: prompt, points: 1 });
      }
    }
    return items;
  }

  function cleanPipeText(str, maxLen) {
    return String(str == null ? '' : str)
      .replace(/\|/g, ' - ')
      .replace(/[\r\n\t]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, maxLen || 300);
  }

  function choiceLabelOf(ch) {
    if (typeof ch === 'string' || typeof ch === 'number') return cleanPipeText(ch, 180);
    if (ch && typeof ch === 'object') {
      return cleanPipeText(ch.label || ch.text || ch.word || ch.value || ch.meaning || '', 180);
    }
    return '';
  }

  function choiceValueOf(ch) {
    if (typeof ch === 'string' || typeof ch === 'number') return cleanPipeText(ch, 180);
    if (ch && typeof ch === 'object') {
      return cleanPipeText(ch.value != null ? ch.value : (ch.id != null ? ch.id : (ch.label || ch.text || ch.word || '')), 180);
    }
    return '';
  }

  function extractFormFromPacket(htmlText, verifyCore) {
    var core = verifyCore || (root && root.AlloPacketVerify);
    if (!core || typeof core.readParts !== 'function') {
      return { ok: false, error: 'Packet reader helper is unavailable on this page.' };
    }
    var parsed = core.readParts(String(htmlText || ''));
    if (!parsed || !parsed.ok || !parsed.lesson || !Array.isArray(parsed.lesson.blocks)) {
      return { ok: false, error: 'That file does not look like a saved offline Packets HTML file.' };
    }
    var lesson = parsed.lesson;
    var title = cleanPipeText(lesson.title || lesson.lessonTitle || 'Packets Quick Check', 120) || 'Packets Quick Check';
    var lines = [];
    var seen = Object.create(null);
    var skipped = 0;

    function pushLine(line) {
      if (!line || lines.length >= 60) return;
      var k = line.toLowerCase();
      if (seen[k]) return;
      seen[k] = true;
      lines.push(line);
    }

    function formatMcLine(prompt, rawChoices, answer) {
      var p = cleanPipeText(prompt, 400);
      if (!p) return '';
      var opts = [];
      var ansClean = cleanPipeText(answer, 180).toLowerCase();
      var matched = false;
      for (var i = 0; i < rawChoices.length && opts.length < 10; i++) {
        var c = rawChoices[i];
        var lbl = choiceLabelOf(c);
        var val = choiceValueOf(c);
        if (!lbl) continue;
        var isRight = (c && typeof c === 'object' && (c.correct === true || c.isCorrect === true)) ||
          (ansClean && (lbl.toLowerCase() === ansClean || val.toLowerCase() === ansClean));
        if (isRight && !matched) {
          matched = true;
          opts.push('*' + lbl);
        } else {
          opts.push(lbl);
        }
      }
      if (opts.length >= 2) return p + ' | ' + opts.join(' | ');
      return p;
    }

    for (var b = 0; b < lesson.blocks.length && lines.length < 60; b++) {
      var block = lesson.blocks[b];
      if (!block || !Array.isArray(block.items)) continue;
      var act = String(block.activity || '');
      for (var i = 0; i < block.items.length && lines.length < 60; i++) {
        var it = block.items[i];
        if (!it || typeof it !== 'object') { skipped++; continue; }
        // Maze reading blanks
        if (Array.isArray(it.blanks) && it.blanks.length) {
          for (var j = 0; j < it.blanks.length && lines.length < 60; j++) {
            var bl = it.blanks[j];
            if (!bl || !Array.isArray(bl.choices) || bl.choices.length < 2) { skipped++; continue; }
            var ctx = cleanPipeText(bl.sentence || bl.context || ('Blank ' + (j + 1) + ' in ' + title), 360);
            var ans = bl.correct != null ? bl.correct : (bl.answer != null ? bl.answer : bl.target);
            pushLine(formatMcLine(ctx, bl.choices, ans));
          }
          continue;
        }
        var rawChoices = Array.isArray(it.choices) ? it.choices
          : (Array.isArray(it.options) ? it.options : null);
        var ansVal = it.answer != null ? it.answer
          : (it.correct != null ? it.correct : (it.target != null ? it.target : ''));
        if (rawChoices && rawChoices.length >= 2) {
          var q = it.prompt || it.question || it.sentence || it.clue || it.stem || '';
          if (!q && act === 'vocab_meaning' && it.word) q = 'What does "' + it.word + '" mean?';
          else if (!q && act === 'vocab_word' && it.meaning) q = 'Which word matches: ' + it.meaning;
          else if (!q && act === 'vocab_blank' && it.sentence) q = it.sentence;
          else if (!q && it.word) q = 'Choose the match for "' + it.word + '"';
          var line = formatMcLine(q, rawChoices, ansVal);
          if (line) pushLine(line);
          else skipped++;
          continue;
        }
        if (/^math_/.test(act) && (it.word || it.prompt || it.problem)) {
          var expr = cleanPipeText(it.word || it.prompt || it.problem, 200);
          if (expr) pushLine('Solve: ' + expr);
          else skipped++;
          continue;
        }
        if (it.prompt || it.question) {
          pushLine(cleanPipeText(it.prompt || it.question, 400));
          continue;
        }
        skipped++;
      }
    }
    if (!lines.length) {
      return { ok: false, error: 'No quiz questions or math items were found inside that packet.' };
    }
    return { ok: true, title: title, lines: lines, skipped: skipped, text: lines.join('\n') };
  }

  function mimeForFile(file) {
    var name = String((file && file.name) || '');
    var ext = name.indexOf('.') >= 0 ? name.split('.').pop().toLowerCase() : '';
    if (ext && Object.prototype.hasOwnProperty.call(MIME_BY_EXT, ext)) return MIME_BY_EXT[ext];
    var raw = String((file && file.type) || '').toLowerCase().split(';')[0].trim();
    return raw || 'application/octet-stream';
  }

  function bytesToBase64(bytes) {
    var bin = '';
    var chunk = 0x8000;
    for (var i = 0; i < bytes.length; i += chunk) {
      bin += String.fromCharCode.apply(null, bytes.subarray(i, Math.min(bytes.length, i + chunk)));
    }
    return btoa(bin);
  }

  async function postJson(fetchImpl, url, body) {
    var res = await fetchImpl(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      redirect: 'follow',
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      body: JSON.stringify(body)
    });
    if (!res.ok) throw new Error('Could not reach the Class Mailbox (HTTP ' + res.status + ').');
    var data = await res.json();
    if (!data || typeof data !== 'object') throw new Error('Unexpected response from Class Mailbox.');
    return data;
  }

  async function collectReadinessReport(doc, win, sessionInfo) {
    var d = doc || (typeof document !== 'undefined' ? document : null);
    var w = win || (typeof window !== 'undefined' ? window : {});
    var loc = (w && w.location) || {};
    var protocol = String(loc.protocol || '');
    var origin = String(loc.origin || '');
    var host = String(loc.hostname || '').toLowerCase();
    var isSecureOrigin = protocol === 'https:' ||
      (protocol === 'http:' && (host === 'localhost' || host === '127.0.0.1' || host === '[::1]'));
    var domainLock = allowedMailboxDomain(d);
    var cspMeta = d && typeof d.querySelector === 'function'
      ? d.querySelector('meta[http-equiv="Content-Security-Policy"]') : null;
    var csp = cspMeta ? String(cspMeta.getAttribute('content') || '') : '';
    var connectMatch = /connect-src\s+([^;]+)/i.exec(csp);
    var connectSrc = connectMatch ? connectMatch[1].trim() : '(not declared)';

    var hasFolderPicker = !!(w && typeof w.showDirectoryPicker === 'function');
    var hasWebCrypto = !!(w && w.crypto && w.crypto.subtle && typeof w.crypto.subtle.digest === 'function');
    var hasServiceWorker = !!(w && w.navigator && 'serviceWorker' in w.navigator);
    var swControlled = !!(hasServiceWorker && w.navigator.serviceWorker && w.navigator.serviceWorker.controller);

    var storageText = 'Not reported by this browser';
    var storageStatus = 'info';
    try {
      if (w && w.navigator && w.navigator.storage && typeof w.navigator.storage.estimate === 'function') {
        var est = await w.navigator.storage.estimate();
        if (est && typeof est.quota === 'number' && est.quota > 0) {
          var quotaMb = Math.round(est.quota / (1024 * 1024));
          var usedMb = Math.round((Number(est.usage) || 0) / (1024 * 1024));
          storageText = usedMb + ' MB used of ~' + (quotaMb >= 1024 ? ((quotaMb / 1024).toFixed(1) + ' GB') : (quotaMb + ' MB')) + ' available';
          storageStatus = quotaMb >= 50 ? 'ready' : 'warn';
        }
      }
    } catch (_) {
      storageText = 'Unavailable in this browser context';
      storageStatus = 'info';
    }

    var classroomCfg = w && w.ALLOFLOW_CLASSROOM_IMPORT_CONFIG;
    var classroomStatus = 'info';
    var classroomDetail = 'Not baked into this page (teachers can still load a local district JSON in Classroom Import)';
    if (classroomCfg && typeof classroomCfg === 'object' && classroomCfg.enabled === true && classroomCfg.clientId) {
      var origins = Array.isArray(classroomCfg.allowedOrigins) ? classroomCfg.allowedOrigins : [];
      var originOk = !!(origin && origins.indexOf(origin) >= 0);
      classroomStatus = originOk ? 'ready' : 'warn';
      classroomDetail = originOk
        ? 'Configured for this origin (Google Classroom OAuth ready)'
        : 'Configured, but current origin is not in allowedOrigins';
    }

    var mbStatus = 'info';
    var mbDetail = 'Not connected in this tab yet';
    if (sessionInfo && sessionInfo.connected) {
      var caps = sessionInfo.caps || {};
      var wsDom = sessionInfo.workspaceDomain ? ('Workspace domain: ' + sessionInfo.workspaceDomain) : 'Personal Google account deployment';
      mbStatus = 'ready';
      mbDetail = 'Connected (' + wsDom + (caps.version ? (', v' + caps.version) : '') +
        (caps.deliver ? ', Drive/Docs/Sheets' : '') + (caps.forms ? ', Forms' : '') + ')';
    }

    var checks = [
      {
        id: 'origin',
        label: 'Hosting transport',
        status: isSecureOrigin ? 'ready' : 'warn',
        detail: isSecureOrigin
          ? ('Secure origin (' + (origin || protocol) + ') — OAuth popups, WebCrypto, and offline cache supported')
          : ('Opened from ' + (protocol || 'unknown') + ' — offline HTML files work, but Google Classroom OAuth and Service Workers require HTTPS or localhost')
      },
      {
        id: 'domain_lock',
        label: 'District mailbox domain lock',
        status: domainLock ? 'ready' : 'info',
        detail: domainLock
          ? ('Locked to Workspace domain ' + domainLock + ' (other domains and personal /macros/s/ URLs blocked)')
          : 'Open (accepts both personal /macros/s/ and Workspace /a/macros/<domain>/s/ Class Mailboxes)'
      },
      {
        id: 'mailbox',
        label: 'Class Mailbox connection',
        status: mbStatus,
        detail: mbDetail
      },
      {
        id: 'classroom_oauth',
        label: 'Google Classroom OAuth',
        status: classroomStatus,
        detail: classroomDetail
      },
      {
        id: 'folder_picker',
        label: 'Folder picker API (showDirectoryPicker)',
        status: hasFolderPicker ? 'ready' : 'info',
        detail: hasFolderPicker
          ? 'Supported — 1-click folder open, batch Drive upload, Results folder, and IT batch audit active'
          : 'Not available in this browser — standard multi-file selection fallback active'
      },
      {
        id: 'webcrypto',
        label: 'WebCrypto (Sealed QR & passphrase locks)',
        status: hasWebCrypto ? 'ready' : 'warn',
        detail: hasWebCrypto
          ? 'Available (subtle crypto ready for Sealed QR and locked class files)'
          : 'Unavailable on this context — use HTTPS or localhost for Sealed QR and locked class files'
      },
      {
        id: 'storage',
        label: 'Offline browser storage',
        status: storageStatus,
        detail: storageText
      },
      {
        id: 'service_worker',
        label: 'Offline cache (Service Worker)',
        status: hasServiceWorker ? (swControlled ? 'ready' : 'info') : 'info',
        detail: hasServiceWorker
          ? (swControlled ? 'Supported and controlling this page' : 'Supported by browser (not currently controlling this page)')
          : 'Unavailable in this browser or origin'
      },
      {
        id: 'csp',
        label: 'Active Content-Security-Policy (connect-src)',
        status: connectSrc !== '(not declared)' ? 'ready' : 'warn',
        detail: connectSrc
      }
    ];

    return {
      generatedAt: new Date().toISOString(),
      origin: origin || protocol || 'unknown',
      domainLock: domainLock || '',
      checks: checks
    };
  }

  function formatReadinessText(report) {
    if (!report || !Array.isArray(report.checks)) return '';
    var badge = { ready: '[OK]', warn: '[CHECK]', info: '[INFO]' };
    var lines = [
      'AlloFlow Packets — District & Device Readiness Report',
      'Generated: ' + String(report.generatedAt || ''),
      'Origin: ' + String(report.origin || 'unknown'),
      'Privacy note: Local diagnostic only. Contains zero student data, zero admin tokens, and zero secrets.',
      ''
    ];
    for (var i = 0; i < report.checks.length; i++) {
      var c = report.checks[i];
      lines.push((badge[c.status] || '[INFO]') + ' ' + c.label + ': ' + c.detail);
    }
    return lines.join('\n') + '\n';
  }

  function mount(doc, win) {
    if (!doc || !doc.getElementById('drive-connect')) return;
    var $ = function (id) { return doc.getElementById(id); };
    var domainLock = allowedMailboxDomain(doc);
    var session = null;
    var queuedFiles = [];
    var cancelRequested = false;
    var sendingBatch = false;

    function showLink(el, url, label) {
      if (!el) return;
      el.replaceChildren();
      if (!url || !/^https:\/\/(?:docs|drive)\.google\.com\//i.test(url)) { el.hidden = true; return; }
      var a = doc.createElement('a');
      a.href = url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.className = 'btn';
      a.textContent = label || 'Open in Google Drive';
      el.appendChild(a);
      el.hidden = false;
    }

    function renderCapabilities(conn) {
      var card = $('drive-cap-card');
      if (!card) return;
      card.replaceChildren();
      if (!conn) { card.hidden = true; return; }
      var caps = Array.isArray(conn.delivery) ? conn.delivery : [];
      var hasForms = caps.indexOf('form') >= 0 || caps.indexOf('forms') >= 0;
      var lines = [
        'Mailbox version: v' + conn.version + ' · Deployment: ' + (conn.workspaceDomain ? 'Google Workspace (' + conn.workspaceDomain + ')' : 'Standard Apps Script (/macros/s/...)'),
        'School domain lock: ' + (domainLock ? 'Locked to ' + domainLock : 'Not locked (any verified script.google.com mailbox)'),
        'Supported targets: ' + (caps.length ? caps.join(', ') : 'drive, doc, slides, sheet') + (hasForms ? '' : ' (add Forms scope in appsscript.json if needed)')
      ];
      lines.forEach(function (txt) {
        var p = doc.createElement('p');
        p.textContent = txt;
        card.appendChild(p);
      });
      card.hidden = false;
    }

    function firstQueuedHtmlFile() {
      for (var i = 0; i < queuedFiles.length; i++) {
        if (queuedFiles[i] && /\.html?$/i.test(String(queuedFiles[i].name || ''))) return queuedFiles[i];
      }
      return null;
    }

    function readFileAsUtf8(file) {
      if (!file) return Promise.resolve('');
      if (typeof file.text === 'function') return file.text();
      if (typeof file.arrayBuffer === 'function') {
        return file.arrayBuffer().then(function (buf) {
          var Dec = win.TextDecoder || (typeof TextDecoder === 'function' ? TextDecoder : null);
          return Dec ? new Dec('utf-8').decode(buf) : '';
        });
      }
      return Promise.resolve('');
    }

    function extractQueuedHtmlToForm(file, silentIfUnsupported) {
      if (!file) return Promise.resolve(false);
      if (Number(file.size) > MAX_BYTES) {
        if (!silentIfUnsupported) $('drive-form-status').textContent = 'That HTML file is over 20 MB.';
        return Promise.resolve(false);
      }
      return readFileAsUtf8(file).then(function (html) {
        var extracted = extractFormFromPacket(html, win.AlloPacketVerify);
        if (!extracted.ok) {
          if (!silentIfUnsupported) $('drive-form-status').textContent = extracted.error || 'Could not read questions from that packet.';
          return false;
        }
        $('form-title').value = extracted.title;
        $('form-items').value = extracted.text;
        $('drive-form-status').textContent = 'Imported ' + extracted.lines.length + ' question(s) from ' + file.name + '. Review or edit below, then press Create Google Form.';
        return true;
      }, function () {
        if (!silentIfUnsupported) $('drive-form-status').textContent = 'Could not read that HTML file.';
        return false;
      });
    }

    function updateQueueUi() {
      var summary = $('drive-queue-summary');
      var clearBtn = $('drive-clear-queue');
      var sendBtn = $('drive-send-file');
      var extractBtn = $('drive-extract-to-form');
      if (!summary) return;
      if (!queuedFiles.length) {
        summary.textContent = '';
        summary.hidden = true;
        if (clearBtn) clearBtn.hidden = true;
        if (extractBtn) extractBtn.hidden = true;
        if (sendBtn) sendBtn.textContent = 'Send to my Google Drive';
        return;
      }
      var previewNames = queuedFiles.slice(0, 4).map(function (f) { return f.name; }).join(', ');
      var more = queuedFiles.length > 4 ? ' +' + (queuedFiles.length - 4) + ' more' : '';
      summary.textContent = queuedFiles.length === 1
        ? ('Selected: ' + queuedFiles[0].name)
        : (queuedFiles.length + ' files queued: ' + previewNames + more);
      summary.hidden = false;
      if (clearBtn) clearBtn.hidden = false;
      if (extractBtn) extractBtn.hidden = !firstQueuedHtmlFile();
      if (sendBtn) sendBtn.textContent = queuedFiles.length === 1 ? 'Send to my Google Drive' : ('Send ' + queuedFiles.length + ' files to my Google Drive');
    }

    function appendResultRow(name, url, detailText, isError) {
      var list = $('drive-results-list');
      if (!list) return;
      var li = doc.createElement('li');
      var strong = doc.createElement('strong');
      strong.textContent = name;
      li.appendChild(strong);
      li.appendChild(doc.createTextNode(' — ' + detailText + ' '));
      if (!isError && url && /^https:\/\/(?:docs|drive)\.google\.com\//i.test(url)) {
        var a = doc.createElement('a');
        a.href = url;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.textContent = 'Open in Google Drive';
        li.appendChild(a);
      }
      list.appendChild(li);
      list.hidden = false;
    }

    function setConnected(conn) {
      session = conn;
      $('drive-send-section').hidden = !conn;
      $('drive-form-section').hidden = !conn;
      $('drive-disconnect').hidden = !conn;
      renderCapabilities(conn);
      if (!conn) {
        $('drive-token').value = '';
        showLink($('drive-file-link'), '');
        showLink($('drive-form-link'), '');
        if ($('drive-results-list')) { $('drive-results-list').replaceChildren(); $('drive-results-list').hidden = true; }
      }
      if (typeof refreshReadiness === 'function' && $('readiness-panel') && $('readiness-panel').open) {
        refreshReadiness();
      }
    }

    if ($('drive-pick-folder') && typeof win.showDirectoryPicker === 'function') {
      $('drive-pick-folder').hidden = false;
      $('drive-pick-folder').addEventListener('click', async function () {
        var dir;
        try {
          dir = await win.showDirectoryPicker({ mode: 'read' });
        } catch (err) {
          if (err && err.name === 'AbortError') return;
          $('drive-file-status').textContent = 'Could not open that folder. Use the file picker instead.';
          return;
        }
        var found = [];
        async function walk(handle, depth) {
          if (!handle || depth > 3 || found.length >= MAX_BATCH_FILES) return;
          var iter = typeof handle.values === 'function' ? handle.values() : (typeof handle.entries === 'function' ? handle.entries() : null);
          if (!iter) return;
          for await (var entry of iter) {
            if (found.length >= MAX_BATCH_FILES) break;
            var item = Array.isArray(entry) ? entry[1] : entry;
            if (!item || !item.name || item.name.charAt(0) === '.') continue;
            if (item.kind === 'file' && EXT_RE.test(item.name)) {
              try { found.push(await item.getFile()); } catch (_) {}
            } else if (item.kind === 'directory' && depth < 3) {
              try { await walk(item, depth + 1); } catch (_) {}
            }
          }
        }
        await walk(dir, 0);
        if (!found.length) {
          $('drive-file-status').textContent = 'No supported Packets files (.docx, .pptx, .csv, .xlsx, .html, .pdf, .json) were found in that folder.';
          return;
        }
        queuedFiles = found;
        $('drive-file').value = '';
        if (found.length === 1) $('drive-name').value = found[0].name;
        else $('drive-name').value = '';
        updateQueueUi();
        $('drive-file-status').textContent = 'Ready to send ' + found.length + ' file(s) from folder.';
      });
    }

    $('drive-file').addEventListener('change', function () {
      var list = Array.prototype.slice.call($('drive-file').files || []).slice(0, MAX_BATCH_FILES);
      queuedFiles = list;
      if (list.length === 1) $('drive-name').value = list[0].name;
      else if (list.length > 1) $('drive-name').value = '';
      updateQueueUi();
    });

    if ($('drive-clear-queue')) {
      $('drive-clear-queue').addEventListener('click', function () {
        queuedFiles = [];
        $('drive-file').value = '';
        $('drive-name').value = '';
        updateQueueUi();
        $('drive-file-status').textContent = 'Cleared selected files.';
      });
    }

    if ($('drive-cancel-batch')) {
      $('drive-cancel-batch').addEventListener('click', function () {
        if (sendingBatch) {
          cancelRequested = true;
          $('drive-file-status').textContent = 'Stopping after the current file finishes…';
        }
      });
    }

    $('drive-load-conn').addEventListener('click', function () { $('drive-conn-file').click(); });
    $('drive-conn-file').addEventListener('change', function () {
      var f = $('drive-conn-file').files && $('drive-conn-file').files[0];
      $('drive-conn-file').value = '';
      if (!f) return;
      if (f.size > 32768) { $('drive-connect-status').textContent = 'Choose a small Class Mailbox connection file (.json).'; return; }
      f.text().then(function (txt) {
        var parsed = parseConnectionFile(txt);
        if (!parsed) { $('drive-connect-status').textContent = 'That file is not a valid Class Mailbox connection file.'; return; }
        $('drive-endpoint').value = parsed.url;
        $('drive-token').value = parsed.adminToken;
        $('drive-connect-status').textContent = 'Connection details loaded into this tab. Press Connect mailbox to verify.';
      }, function () {
        $('drive-connect-status').textContent = 'Could not read that file.';
      });
    });

    $('drive-disconnect').addEventListener('click', function () {
      setConnected(null);
      $('drive-connect-status').textContent = 'Disconnected. Token cleared from memory.';
    });

    $('drive-connect').addEventListener('click', async function () {
      var v = validateEndpoint($('drive-endpoint').value, domainLock);
      if (!v.ok) { $('drive-connect-status').textContent = v.error; return; }
      var token = String($('drive-token').value || '').trim();
      if (!TOKEN_RE.test(token) || token.indexOf('lite1_') === 0) {
        $('drive-connect-status').textContent = 'Enter the private admin token from your full Class Mailbox.';
        return;
      }
      $('drive-connect-status').textContent = 'Checking Class Mailbox connection…';
      try {
        var hello = await postJson(win.fetch.bind(win), v.url, { a: 'hello' });
        if (!hello.ok || Number(hello.v) < 24 || !Array.isArray(hello.delivery)) {
          $('drive-connect-status').textContent = 'This Class Mailbox needs version 24 or newer to deliver to Google Drive.';
          return;
        }
        var auth = await postJson(win.fetch.bind(win), v.url, { a: 'auth', admin: token });
        if (!auth.ok || auth.admin !== true) {
          $('drive-connect-status').textContent = 'Check your Class Mailbox address and private admin token.';
          return;
        }
        $('drive-token').value = '';
        setConnected({ url: v.url, admin: token, version: hello.v, workspaceDomain: v.workspaceDomain, delivery: hello.delivery });
        $('drive-connect-status').textContent = 'Connected to your Class Mailbox (v' + hello.v + '). Ready to send files privately to your Google Drive.';
      } catch (err) {
        $('drive-connect-status').textContent = (err && err.message) || 'Could not reach the Class Mailbox.';
      }
    });

    $('drive-send-file').addEventListener('click', async function () {
      if (!session || sendingBatch) return;
      var input = $('drive-file');
      var files = queuedFiles.length ? queuedFiles.slice() : Array.prototype.slice.call((input && input.files) || []);
      if (!files.length) { $('drive-file-status').textContent = 'Choose a file to send first.'; return; }

      var convert = $('drive-convert').value || 'auto';
      var listEl = $('drive-results-list');
      if (listEl) { listEl.replaceChildren(); listEl.hidden = true; }
      showLink($('drive-file-link'), '');

      if (files.length === 1) {
        var file = files[0];
        if (file.size > MAX_BYTES) { $('drive-file-status').textContent = 'This file is over 20 MB. Choose a smaller file.'; return; }
        $('drive-file-status').textContent = 'Sending privately to your Google Drive…';
        try {
          var buf = await file.arrayBuffer();
          var mime = mimeForFile(file);
          var name = String($('drive-name').value || file.name || 'Packets document').trim().slice(0, 120);
          var reply = await postJson(win.fetch.bind(win), session.url, {
            a: 'deliver',
            admin: session.admin,
            name: name,
            mime: mime,
            convert: convert,
            dataB64: bytesToBase64(new Uint8Array(buf))
          });
          if (!reply.ok) {
            $('drive-file-status').textContent = reply.e === 'bad-mime'
              ? 'That file type is not accepted for Google Drive delivery.'
              : (reply.d || 'Could not deliver the file (' + (reply.e || 'error') + ').');
            return;
          }
          $('drive-file-status').textContent = 'Saved "' + (reply.name || name) + '" privately in your Google Drive.' + (reply.converted ? ' Converted to Google format.' : '');
          showLink($('drive-file-link'), reply.url, 'Open in Google Drive');
        } catch (err) {
          $('drive-file-status').textContent = (err && err.message) || 'Could not deliver the file.';
        }
        return;
      }

      // Multi-file sequential batch delivery
      sendingBatch = true;
      cancelRequested = false;
      $('drive-send-file').disabled = true;
      if ($('drive-cancel-batch')) $('drive-cancel-batch').hidden = false;
      var sent = 0, failed = 0;
      for (var i = 0; i < files.length; i++) {
        if (cancelRequested) break;
        var f = files[i];
        var fname = String(f.name || ('Packets-file-' + (i + 1))).trim().slice(0, 120);
        $('drive-file-status').textContent = 'Sending ' + (i + 1) + ' of ' + files.length + ': ' + fname + '…';
        if (f.size > MAX_BYTES) {
          failed++;
          appendResultRow(fname, '', 'Skipped (over 20 MB limit)', true);
          continue;
        }
        try {
          var fbuf = await f.arrayBuffer();
          var freply = await postJson(win.fetch.bind(win), session.url, {
            a: 'deliver',
            admin: session.admin,
            name: fname,
            mime: mimeForFile(f),
            convert: convert,
            dataB64: bytesToBase64(new Uint8Array(fbuf))
          });
          if (!freply.ok) {
            failed++;
            appendResultRow(fname, '', freply.e === 'bad-mime' ? 'File type not supported' : (freply.d || freply.e || 'Delivery error'), true);
          } else {
            sent++;
            appendResultRow(freply.name || fname, freply.url, freply.converted ? 'Converted in Google Drive' : 'Saved in Google Drive', false);
          }
        } catch (err) {
          failed++;
          appendResultRow(fname, '', (err && err.message) || 'Network error', true);
        }
      }
      sendingBatch = false;
      $('drive-send-file').disabled = false;
      if ($('drive-cancel-batch')) $('drive-cancel-batch').hidden = true;
      $('drive-file-status').textContent = (cancelRequested ? 'Stopped early. ' : 'Batch complete. ') +
        'Sent ' + sent + ' of ' + files.length + ' file(s)' + (failed ? ' (' + failed + ' skipped or failed).' : '.');
    });

    if ($('drive-extract-to-form')) {
      $('drive-extract-to-form').addEventListener('click', function () {
        var htmlFile = firstQueuedHtmlFile();
        if (!htmlFile) return;
        extractQueuedHtmlToForm(htmlFile, false).then(function (ok) {
          if (ok && $('drive-form-section') && typeof $('drive-form-section').scrollIntoView === 'function') {
            $('drive-form-section').scrollIntoView({ block: 'nearest' });
          }
        });
      });
    }

    if ($('form-import-packet') && $('form-packet-file')) {
      $('form-import-packet').addEventListener('click', function () { $('form-packet-file').click(); });
      $('form-packet-file').addEventListener('change', function () {
        var f = $('form-packet-file').files && $('form-packet-file').files[0];
        $('form-packet-file').value = '';
        if (!f) return;
        if (f.size > MAX_BYTES) { $('drive-form-status').textContent = 'That HTML file is over 20 MB.'; return; }
        f.text().then(function (html) {
          var extracted = extractFormFromPacket(html, win.AlloPacketVerify);
          if (!extracted.ok) {
            $('drive-form-status').textContent = extracted.error || 'Could not read questions from that packet.';
            return;
          }
          $('form-title').value = extracted.title;
          $('form-items').value = extracted.text;
          $('drive-form-status').textContent = 'Imported ' + extracted.lines.length + ' question(s) from ' + f.name + '. Review or edit below, then press Create Google Form.';
        }, function () {
          $('drive-form-status').textContent = 'Could not read that HTML file.';
        });
      });
    }

    $('drive-send-form').addEventListener('click', async function () {
      if (!session) return;
      var title = String($('form-title').value || '').trim().slice(0, 120) || 'Packets Quick Check';
      var items = parseFormLines($('form-items').value);
      if (!items.length) { $('drive-form-status').textContent = 'Enter at least one question line first.'; return; }
      $('drive-form-status').textContent = 'Creating Google Form in your Drive…';
      showLink($('drive-form-link'), '');
      try {
        var reply = await postJson(win.fetch.bind(win), session.url, {
          a: 'deliverform',
          admin: session.admin,
          title: title,
          quiz: !!$('form-is-quiz').checked,
          items: items
        });
        if (!reply.ok) {
          $('drive-form-status').textContent = reply.e === 'forms-scope'
            ? 'Your Class Mailbox does not have the optional Forms scope enabled yet. Add https://www.googleapis.com/auth/forms to appsscript.json and redeploy.'
            : (reply.d || 'Could not create the Google Form (' + (reply.e || 'error') + ').');
          return;
        }
        $('drive-form-status').textContent = 'Created Google Form with ' + (reply.items || items.length) + ' item(s) in your Drive.';
        showLink($('drive-form-link'), reply.editUrl || reply.url, 'Open Form editor');
      } catch (err) {
        $('drive-form-status').textContent = (err && err.message) || 'Could not create the Google Form.';
      }
    });

    if (win.location && win.location.hash === '#deliver-file' && win.AlloPacketHandoff && typeof win.AlloPacketHandoff.take === 'function') {
      try { win.history.replaceState(null, '', win.location.pathname); } catch (_) {}
      win.AlloPacketHandoff.take().then(function (got) {
        if (!got || !got.bytes) return;
        var handed = {
          name: got.name || 'Packets-export.docx',
          size: got.bytes.byteLength,
          type: '',
          arrayBuffer: function () { return Promise.resolve(got.bytes); }
        };
        queuedFiles = [handed];
        $('drive-name').value = handed.name;
        updateQueueUi();
        $('drive-file-status').textContent = 'Ready to send handed-off file: ' + handed.name + '. Connect your mailbox above first.';
        if (/\.html?$/i.test(handed.name)) {
          extractQueuedHtmlToForm(handed, true);
        }
      }, function () {});
    }

    // Lazy-load DOMAIN-locked Workspace School Portal copy helper on demand (zero network outside self)
    var dpPromise = null;
    function ensureDomainPortalSource() {
      if (win.AlloDomainPortalSource && typeof win.AlloDomainPortalSource.codeGs === 'string') {
        return Promise.resolve(win.AlloDomainPortalSource);
      }
      if (dpPromise) return dpPromise;
      dpPromise = new Promise(function (resolve) {
        try {
          var sc = doc.createElement('script');
          sc.src = 'packets_domain_portal_source.js';
          sc.async = true;
          sc.onload = function () { resolve(win.AlloDomainPortalSource || null); };
          sc.onerror = function () { dpPromise = null; resolve(null); };
          (doc.head || doc.body || doc.documentElement).appendChild(sc);
        } catch (_) {
          dpPromise = null;
          resolve(null);
        }
      });
      return dpPromise;
    }
    function copyPortalField(fieldKey, label) {
      var st = $('dp-status');
      if (st) st.textContent = 'Loading ' + label + '…';
      ensureDomainPortalSource().then(function (src) {
        if (!src || typeof src[fieldKey] !== 'string') {
          if (st) st.textContent = 'Could not load the School Portal template on this page.';
          return;
        }
        var text = src[fieldKey];
        if (win.navigator && win.navigator.clipboard && typeof win.navigator.clipboard.writeText === 'function') {
          win.navigator.clipboard.writeText(text).then(function () {
            if (st) st.textContent = 'Copied ' + label + ' (Portal v' + (src.version || 2) + '). Paste it into script.google.com.';
          }, function () {
            if (st) st.textContent = 'Clipboard unavailable here; use Download setup bundle (.txt) instead.';
          });
        } else if (st) {
          st.textContent = 'Clipboard unavailable here; use Download setup bundle (.txt) instead.';
        }
      });
    }
    if ($('dp-copy-code')) $('dp-copy-code').addEventListener('click', function () { copyPortalField('codeGs', 'Code.gs'); });
    if ($('dp-copy-index')) $('dp-copy-index').addEventListener('click', function () { copyPortalField('indexHtml', 'Index.html'); });
    if ($('dp-copy-manifest')) $('dp-copy-manifest').addEventListener('click', function () { copyPortalField('manifestJson', 'appsscript.json'); });
    if ($('dp-download-bundle')) {
      $('dp-download-bundle').addEventListener('click', function () {
        var st = $('dp-status');
        ensureDomainPortalSource().then(function (src) {
          if (!src || typeof src.codeGs !== 'string') {
            if (st) st.textContent = 'Could not load the School Portal template on this page.';
            return;
          }
          var bundle = [
            '=== AlloFlow Packets: Domain-Locked Workspace School Portal (v' + (src.version || 2) + ') ===',
            '',
            '--- FILE 1: appsscript.json ---',
            src.manifestJson,
            '',
            '--- FILE 2: Code.gs ---',
            src.codeGs,
            '',
            '--- FILE 3: Index.html ---',
            src.indexHtml,
            '',
            '--- GUIDE: README.md ---',
            src.readmeMd || ''
          ].join('\n');
          var url = win.URL && typeof win.URL.createObjectURL === 'function'
            ? win.URL.createObjectURL(new win.Blob([bundle], { type: 'text/plain;charset=utf-8' })) : '';
          if (!url) { if (st) st.textContent = 'Could not start download in this browser.'; return; }
          var a = doc.createElement('a');
          a.href = url;
          a.download = 'AlloFlow-Domain-Portal-Setup.txt';
          a.hidden = true;
          doc.body.appendChild(a);
          a.click();
          a.remove();
          setTimeout(function () { try { win.URL.revokeObjectURL(url); } catch (_) {} }, 15000);
          if (st) st.textContent = 'Downloaded AlloFlow-Domain-Portal-Setup.txt (contains appsscript.json, Code.gs, Index.html, and README).';
        });
      });
    }

    var latestReadinessReport = null;
    function currentReadinessSession() {
      if (!session) return { connected: false };
      var del = Array.isArray(session.delivery) ? session.delivery : [];
      return {
        connected: true,
        workspaceDomain: session.workspaceDomain || '',
        caps: {
          version: session.version,
          deliver: del.indexOf('file') >= 0 || del.indexOf('drive') >= 0 || del.indexOf('doc') >= 0,
          forms: del.indexOf('form') >= 0 || del.indexOf('forms') >= 0
        }
      };
    }
    async function refreshReadiness() {
      var listEl = $('readiness-list');
      var stEl = $('readiness-status');
      if (!listEl) return null;
      var report = await collectReadinessReport(doc, win, currentReadinessSession());
      latestReadinessReport = report;
      listEl.replaceChildren();
      var tagMap = { ready: 'OK', warn: 'Check', info: 'Info' };
      report.checks.forEach(function (c) {
        var li = doc.createElement('li');
        li.setAttribute('data-readiness-id', c.id);
        li.setAttribute('data-readiness-status', c.status);
        var strong = doc.createElement('strong');
        strong.textContent = '[' + (tagMap[c.status] || 'Info') + '] ' + c.label + ': ';
        li.appendChild(strong);
        li.appendChild(doc.createTextNode(c.detail));
        listEl.appendChild(li);
      });
      if (stEl) stEl.textContent = 'Checked ' + report.checks.length + ' local readiness items (zero network requests).';
      return report;
    }
    if ($('readiness-panel')) {
      $('readiness-panel').addEventListener('toggle', function () {
        if ($('readiness-panel').open) refreshReadiness();
      });
    }
    if ($('readiness-refresh')) {
      $('readiness-refresh').addEventListener('click', function () { refreshReadiness(); });
    }
    if ($('readiness-copy')) {
      $('readiness-copy').addEventListener('click', async function () {
        var st = $('readiness-status');
        var rep = latestReadinessReport || (await refreshReadiness());
        var text = formatReadinessText(rep);
        if (win.navigator && win.navigator.clipboard && typeof win.navigator.clipboard.writeText === 'function') {
          win.navigator.clipboard.writeText(text).then(function () {
            if (st) st.textContent = 'Copied IT Readiness Report (.txt). Safe to paste into a school IT ticket.';
          }, function () {
            if (st) st.textContent = 'Clipboard unavailable here; use Download IT Readiness Report (.txt).';
          });
        } else if (st) {
          st.textContent = 'Clipboard unavailable here; use Download IT Readiness Report (.txt).';
        }
      });
    }
    if ($('readiness-download')) {
      $('readiness-download').addEventListener('click', async function () {
        var st = $('readiness-status');
        var rep = latestReadinessReport || (await refreshReadiness());
        var text = formatReadinessText(rep);
        var url = win.URL && typeof win.URL.createObjectURL === 'function'
          ? win.URL.createObjectURL(new win.Blob([text], { type: 'text/plain;charset=utf-8' })) : '';
        if (!url) { if (st) st.textContent = 'Could not start download in this browser.'; return; }
        var a = doc.createElement('a');
        a.href = url;
        a.download = 'AlloFlow-Packets-IT-Readiness.txt';
        a.hidden = true;
        doc.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(function () { try { win.URL.revokeObjectURL(url); } catch (_) {} }, 15000);
        if (st) st.textContent = 'Downloaded AlloFlow-Packets-IT-Readiness.txt.';
      });
    }
  }

  var api = {
    validateEndpoint: validateEndpoint,
    parseConnectionFile: parseConnectionFile,
    parseFormLines: parseFormLines,
    extractFormFromPacket: extractFormFromPacket,
    collectReadinessReport: collectReadinessReport,
    formatReadinessText: formatReadinessText,
    mimeForFile: mimeForFile,
    allowedMailboxDomain: allowedMailboxDomain,
    mount: mount
  };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else {
    root.AlloPacketDriveDeliver = api;
    if (typeof document !== 'undefined') mount(document, root);
  }
})(typeof window !== 'undefined' ? window : globalThis);
