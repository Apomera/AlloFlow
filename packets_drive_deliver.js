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

  function classifyMailboxHello(hello) {
    if (!hello || typeof hello !== 'object' || hello.ok !== true) {
      return { ok: false, kind: 'invalid', error: 'Unexpected response from Class Mailbox.' };
    }
    if (hello.lite === true) {
      return {
        ok: false,
        kind: 'lite',
        error: 'That address is a Mailbox Lite deployment (encrypted live sessions only, zero Google Drive access). Send to Google Drive / Forms requires a full Class Mailbox.'
      };
    }
    if (!(Number(hello.v) >= 24) || !Array.isArray(hello.delivery) || hello.delivery.indexOf('drive') < 0) {
      return {
        ok: false,
        kind: 'outdated',
        error: 'This Class Mailbox needs version 24 or newer (full Class Mailbox) to deliver to Google Drive.'
      };
    }
    return { ok: true, kind: 'full', version: Number(hello.v), delivery: hello.delivery };
  }

  function parseConnectionFile(raw) {
    var _h = typeof window !== 'undefined' && window.AlloPacketStudioHelpers;
    var parsed = null;
    if (_h && typeof _h.safeJsonParse === 'function') {
      parsed = _h.safeJsonParse(String(raw || ''), { fallback: null });
    } else {
      try {
        parsed = JSON.parse(String(raw || ''), function (k, v) {
          return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v;
        });
      } catch (_) { parsed = null; }
    }
    var token = parsed && parsed.kind === 'alloflow-session-mailbox' && parsed.v === 1 ? parsed.admin :
      parsed && parsed.kind === 'alloflow-mailbox-connection/1' && parsed.version === 1 ? parsed.adminToken : null;
    if (typeof token !== 'string' || typeof parsed.url !== 'string' || !validateEndpoint(parsed.url.trim()).ok ||
        !TOKEN_RE.test(token.trim()) || (parsed.admin != null && parsed.adminToken != null && parsed.admin !== parsed.adminToken)) {
      return null;
    }
    return { url: parsed.url.trim(), adminToken: token.trim() };
  }

  // This is the same module the standalone quiz page uses. Never substitute
  // an older parser, answer convention or grading mode when it is missing.
  var quiz = root && root.AlloPacketQuizExport;
  if (!quiz && typeof module === 'object' && module.exports && typeof require === 'function') {
    quiz = require('./packets_quiz_export.js');
  }
  var quizMissing = 'The quiz exporter is unavailable. Reload the page before creating a quiz.';

  function googleFormIssue(text) {
    return quiz && quiz.readFormLines ? quiz.readFormLines(text).error : quizMissing;
  }

  function prepareGoogleForm(text, title, formB, graded) {
    if (!quiz || !quiz.readFormLines) return { issue: quizMissing };
    var result = quiz.readFormLines(text);
    if (result.error || !result.items.length) return { issue: result.error || 'Enter at least one question line first.' };
    var list = formB ? quiz.shuffleQuizChoices(result.items, title + '|form-b') : result.items;
    var keyed = 0, ungraded = 0;
    var rows = list.map(function (item) {
      var row = { type: item.type, prompt: item.prompt, points: graded ? 1 : 0 };
      if (item.type === 'mc') {
        row.options = item.options;
        // A positional key travels with this exact displayed order. Unmarked
        // preferences and surveys must never acquire a correct answer.
        if (graded && item.correct) {
          row.answer = [item.options.indexOf(item.correct)];
          keyed++;
        } else {
          row.points = 0;
          ungraded++;
        }
      }
      return row;
    });
    return { issue: '', items: rows, keyed: keyed, ungraded: ungraded };
  }

  function formReceipt(reply, count) {
    if (reply.items !== count || reply.dropped !== 0) {
      var built = Number.isInteger(reply.items) ? reply.items : 'unknown';
      var skipped = Number.isInteger(reply.dropped) ? reply.dropped : 'unknown';
      return 'Check the Form before sharing. Requested ' + count + ', created ' + built + ', dropped ' + skipped + '.';
    }
    if (reply.filed === false) return 'Created all ' + count + ' items. The Form could not be moved to Delivered documents. Check the editor link.';
    return 'Created a Google Form with all ' + count + ' items in your Drive.';
  }

  function extractFormFromPacket(html, verifyCore) {
    return quiz ? quiz.extractFormFromPacket(html, verifyCore) : { ok: false, error: quizMissing };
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
    var checking = body.a === 'hello' || body.a === 'auth' || body.a === 'checkdrive';
    var controller = typeof AbortController === 'function' ? new AbortController() : null;
    var timeout = controller && setTimeout(function () { controller.abort(); }, checking ? 30000 : 120000);
    try {
      var res = await fetchImpl(url, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        redirect: 'follow',
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
        signal: controller ? controller.signal : undefined,
        body: JSON.stringify(body)
      });
      if (!res.ok) throw new Error('Could not reach the Class Mailbox (HTTP ' + res.status + ').');
      var data = await res.json();
      if (!data || typeof data !== 'object') throw new Error('Unexpected response from Class Mailbox.');
      return data;
    } catch (err) {
      if (controller && controller.signal.aborted) throw new Error(checking
        ? 'Mailbox check timed out. Check the connection and try again.'
        : 'Delivery could not be confirmed. Check your Google Drive before retrying to avoid duplicates.');
      throw err;
    } finally {
      if (timeout) clearTimeout(timeout);
    }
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
      mbStatus = caps.driveVerified === false ? 'warn' : 'ready';
      mbDetail = 'Connected (' + wsDom + (caps.version ? (', v' + caps.version) : '') +
        (caps.deliver ? ', Drive/Docs/Sheets' : '') + (caps.forms ? ', Forms' : '') + ')';
      if (caps.driveVerified === false) mbDetail += '. Update the script to test storage before relying on this mailbox.';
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
    var _h = win && win.AlloPacketStudioHelpers;
    if (_h && typeof _h.copyTextSafe === 'function') {
      _h.copyTextSafe(payload, doc, win, { onOk: onOk, onFail: onFail });
      return;
    }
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
        'Address filter · ' + (domainLock ? domainLock : 'Any supported Apps Script address') + '. This does not check student sign-in.',
        'File types · ' + caps.filter(function (cap) { return cap !== 'form' && cap !== 'forms'; }).join(', '),
        'Google Forms · ' + (conn.driveVerified ? (hasForms && conn.forms ? 'Authorized' : 'Optional permission is off') : 'Update the script to check permission')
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
        warnIfUnkeyedPacket(extracted);
        updateFormPreview();
        $('drive-form-status').textContent = 'Imported ' + extracted.lines.length + ' question(s) from ' + file.name + '.' + packetImportNote(extracted) + (extracted.skipped ? ' Skipped ' + extracted.skipped + ' unsupported items.' : '') + ' Review before sending.';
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

    // Keep files bound to the deployment the teacher actually tested. A
    // second login or delayed connection file must not retarget a batch.
    var checkingConnection = false;
    function lockConnectionFields(locked) {
      ['drive-endpoint', 'drive-token', 'drive-load-conn', 'drive-conn-file', 'drive-connect'].forEach(function (id) {
        if ($(id)) $(id).disabled = locked;
      });
    }
    function setConnected(conn) {
      session = conn;
      lockConnectionFields(!!conn);
      $('drive-send-section').hidden = !conn;
      if ($('drive-form-section')) $('drive-form-section').hidden = false;
      $('drive-disconnect').hidden = !conn;
      renderCapabilities(conn);
      if (!conn) {
        $('drive-token').value = '';
        queuedFiles = [];
        $('drive-file').value = '';
        $('drive-name').value = '';
        updateQueueUi();
        $('drive-file-status').textContent = '';
        $('drive-form-status').textContent = '';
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
      var rawFiles = Array.prototype.slice.call($('drive-file').files || []);
      var list = rawFiles.slice(0, MAX_BATCH_FILES);
      queuedFiles = list;
      if (list.length === 1) $('drive-name').value = list[0].name;
      else if (list.length > 1) $('drive-name').value = '';
      updateQueueUi();
      if (rawFiles.length > MAX_BATCH_FILES && $('drive-file-status')) {
        $('drive-file-status').textContent = 'Selected the first ' + MAX_BATCH_FILES + ' of ' + rawFiles.length + ' files (50-file batch limit). Send the remaining files in a second batch.';
      }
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
      var _h = win && win.AlloPacketStudioHelpers;
      if (_h && typeof _h.isFileWithinLimit === 'function' ? !_h.isFileWithinLimit(f, 32768) : f.size > 32768) { $('drive-connect-status').textContent = 'Choose a small Class Mailbox connection file (.json).'; return; }
      f.text().then(function (txt) {
        if (checkingConnection || session) return;
        var parsed = parseConnectionFile(txt);
        if (!parsed) { $('drive-connect-status').textContent = 'That file is not a valid Class Mailbox connection file.'; return; }
        if (parsed.adminToken.indexOf('lite1_') === 0) {
          $('drive-connect-status').textContent = 'That connection file is for Mailbox Lite (encrypted live sessions only, zero Google Drive access). Choose a full Class Mailbox connection file for Drive or Forms.';
          return;
        }
        $('drive-endpoint').value = parsed.url;
        $('drive-token').value = parsed.adminToken;
        $('drive-connect-status').textContent = 'Connection details loaded into this tab. Press Connect mailbox to verify.';
      }, function () {
        if (!checkingConnection && !session) $('drive-connect-status').textContent = 'Could not read that file.';
      });
    });

    $('drive-disconnect').addEventListener('click', function () {
      if (sendingBatch) cancelRequested = true;
      setConnected(null);
      $('drive-connect-status').textContent = 'Disconnected. Token cleared from memory.';
    });

    $('drive-connect').addEventListener('click', async function () {
      if (session || checkingConnection) return;
      var v = validateEndpoint($('drive-endpoint').value, domainLock);
      if (!v.ok) { $('drive-connect-status').textContent = v.error; return; }
      var token = String($('drive-token').value || '').trim();
      if (token.indexOf('lite1_') === 0) {
        $('drive-connect-status').textContent = 'That admin token belongs to Mailbox Lite (encrypted live sessions only, zero Google Drive access). Send to Google Drive / Forms requires a full Class Mailbox.';
        return;
      }
      if (!TOKEN_RE.test(token)) {
        $('drive-connect-status').textContent = 'Enter the private admin token from your full Class Mailbox.';
        return;
      }
      $('drive-connect-status').textContent = 'Checking Class Mailbox connection…';
      checkingConnection = true;
      lockConnectionFields(true);
      try {
        var hello = await postJson(win.fetch.bind(win), v.url, { a: 'hello' });
        var helloCheck = classifyMailboxHello(hello);
        if (!helloCheck.ok) {
          $('drive-connect-status').textContent = helloCheck.error;
          return;
        }
        var auth = await postJson(win.fetch.bind(win), v.url, { a: 'auth', admin: token });
        if (!auth.ok || auth.admin !== true) {
          $('drive-connect-status').textContent = 'Check your Class Mailbox address and private admin token.';
          return;
        }
        var verified = hello.driveCheck === 1;
        if (verified) {
          $('drive-connect-status').textContent = 'Teacher token accepted. Checking a temporary file in your private Drive folder…';
          var probe = await postJson(win.fetch.bind(win), v.url, { a: 'checkdrive', admin: token });
          if (!probe.ok || probe.drive !== true) {
            $('drive-connect-status').textContent = probe.e === 'drive-migration'
              ? 'Set mailbox_folder_id to your existing private folder ID in Script properties. For an empty mailbox, run startNewMailboxFolder.'
              : 'Drive test failed (' + String(probe.e || 'unverified') + '). Check the Full manifest and run testMailboxDrive as the deploying teacher.';
            return;
          }
        } else if (Number(hello.v) >= 36) throw new Error('Update the Full script to verify Drive access before sending.');
        $('drive-token').value = '';
        setConnected({ url: v.url, admin: token, version: hello.v, workspaceDomain: v.workspaceDomain,
          driveVerified: verified, forms: verified ? probe.forms === true : null, delivery: hello.delivery });
        $('drive-connect-status').textContent = 'Connected to your Class Mailbox (v' + hello.v + '). ' +
          (verified ? 'Drive storage verified.' : 'Teacher token accepted. Update the script to test Drive and optional Forms access.') +
          ' Disconnect to switch mailboxes.';
      } catch (err) {
        $('drive-connect-status').textContent = (err && err.message) || 'Could not reach the Class Mailbox.';
      } finally {
        checkingConnection = false;
        lockConnectionFields(!!session);
      }
    });

    $('drive-send-file').addEventListener('click', async function () {
      if (!session || sendingBatch) return;
      var destination = session;
      var input = $('drive-file');
      var files = queuedFiles.length ? queuedFiles.slice() : Array.prototype.slice.call((input && input.files) || []);
      if (!files.length) { $('drive-file-status').textContent = 'Choose a file to send first.'; return; }

      var convert = $('drive-convert').value || 'auto';
      var listEl = $('drive-results-list');
      if (listEl) { listEl.replaceChildren(); listEl.hidden = true; }
      showLink($('drive-file-link'), '');

      if (files.length === 1) {
        var file = files[0];
        var _h = win && win.AlloPacketStudioHelpers;
        if (_h && typeof _h.isFileWithinLimit === 'function' ? !_h.isFileWithinLimit(file, MAX_BYTES) : file.size > MAX_BYTES) { $('drive-file-status').textContent = 'This file is over 20 MB. Choose a smaller file.'; return; }
        $('drive-send-file').disabled = true;
        $('drive-file-status').textContent = 'Sending privately to your Google Drive…';
        try {
          var buf = await file.arrayBuffer();
          if (session !== destination) return;
          var mime = mimeForFile(file);
          var name = String($('drive-name').value || file.name || 'Packets document').trim().slice(0, 120);
          var reply = await postJson(win.fetch.bind(win), destination.url, {
            a: 'deliver',
            admin: destination.admin,
            name: name,
            mime: mime,
            convert: convert,
            dataB64: bytesToBase64(new Uint8Array(buf))
          });
          if (session !== destination) return;
          if (!reply.ok) {
            $('drive-file-status').textContent = reply.e === 'bad-mime'
              ? 'That file type is not accepted for Google Drive delivery.'
              : (reply.d || 'Could not deliver the file (' + (reply.e || 'error') + ').');
            return;
          }
          $('drive-file-status').textContent = 'Saved "' + (reply.name || name) + '" privately in your Google Drive.' + (reply.converted ? ' Converted to Google format.' : '');
          showLink($('drive-file-link'), reply.url, 'Open in Google Drive');
        } catch (err) {
          if (session === destination) $('drive-file-status').textContent = (err && err.message) || 'Could not deliver the file.';
        } finally {
          $('drive-send-file').disabled = false;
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
        var _hb = win && win.AlloPacketStudioHelpers;
        if (_hb && typeof _hb.isFileWithinLimit === 'function' ? !_hb.isFileWithinLimit(f, MAX_BYTES) : f.size > MAX_BYTES) {
          failed++;
          appendResultRow(fname, '', 'Skipped (over 20 MB limit)', true);
          continue;
        }
        try {
          var fbuf = await f.arrayBuffer();
          if (cancelRequested || session !== destination) break;
          var freply = await postJson(win.fetch.bind(win), destination.url, {
            a: 'deliver',
            admin: destination.admin,
            name: fname,
            mime: mimeForFile(f),
            convert: convert,
            dataB64: bytesToBase64(new Uint8Array(fbuf))
          });
          if (session !== destination) break;
          if (!freply.ok) {
            failed++;
            appendResultRow(fname, '', freply.e === 'bad-mime' ? 'File type not supported' : (freply.d || freply.e || 'Delivery error'), true);
          } else {
            sent++;
            appendResultRow(freply.name || fname, freply.url, freply.converted ? 'Converted in Google Drive' : 'Saved in Google Drive', false);
          }
        } catch (err) {
          if (session !== destination) break;
          failed++;
          appendResultRow(fname, '', (err && err.message) || 'Network error', true);
        }
      }
      sendingBatch = false;
      $('drive-send-file').disabled = false;
      if ($('drive-cancel-batch')) $('drive-cancel-batch').hidden = true;
      if (session !== destination) return;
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
        var _hf = win && win.AlloPacketStudioHelpers;
        if (_hf && typeof _hf.isFileWithinLimit === 'function' ? !_hf.isFileWithinLimit(f, MAX_BYTES) : f.size > MAX_BYTES) { $('drive-form-status').textContent = 'That HTML file is over 20 MB.'; return; }
        f.text().then(function (html) {
          var extracted = extractFormFromPacket(html, win.AlloPacketVerify);
          if (!extracted.ok) {
            $('drive-form-status').textContent = extracted.error || 'Could not read questions from that packet.';
            return;
          }
          $('form-title').value = extracted.title;
          $('form-items').value = extracted.text;
          warnIfUnkeyedPacket(extracted);
          updateFormPreview();
          $('drive-form-status').textContent = 'Imported ' + extracted.lines.length + ' question(s) from ' + f.name + '.' + packetImportNote(extracted) + (extracted.skipped ? ' Skipped ' + extracted.skipped + ' unsupported items.' : '') + ' Review before sending.';
        }, function () {
          $('drive-form-status').textContent = 'Could not read that HTML file.';
        });
      });
    }

    $('drive-send-form').addEventListener('click', async function () {
      if (!session) {
        $('drive-form-status').textContent = 'Connect your Class Mailbox in Step 1 above first, then press Create Google Form.';
        return;
      }
      var title = String($('form-title').value || '').trim().slice(0, 120) || 'Packets Quick Check';
      if (session.forms === false) {
        $('drive-form-status').textContent = 'Optional Forms access is off. Ask school IT before adding the Forms permission and redeploying.';
        return;
      }
      var formB = !!($('form-shuffle') && $('form-shuffle').checked);
      var graded = !!$('form-is-quiz').checked;
      var plan = prepareGoogleForm($('form-items').value, title, formB, graded);
      if (plan.issue) {
        showLink($('drive-form-link'), '');
        $('drive-form-status').textContent = plan.issue;
        return;
      }
      var items = plan.items;
      var formTitle = (formB && !/\(form\s*b\)/i.test(title)) ? (title + ' (Form B)') : title;
      var destination = session;
      $('drive-send-form').disabled = true;
      $('drive-form-status').textContent = 'Creating Google Form in your Drive…';
      showLink($('drive-form-link'), '');
      try {
        var reply = await postJson(win.fetch.bind(win), destination.url, {
          a: 'deliverform',
          admin: destination.admin,
          title: formTitle,
          quiz: graded,
          items: items
        });
        if (destination !== session) return;
        if (!reply.ok) {
          $('drive-form-status').textContent = reply.e === 'forms-scope'
            ? 'Your Class Mailbox does not have the optional Forms scope enabled yet. Add https://www.googleapis.com/auth/forms to appsscript.json and redeploy.'
            : (reply.d || 'Could not create the Google Form (' + (reply.e || 'error') + ').');
          return;
        }
        showLink($('drive-form-link'), reply.editUrl || reply.url, 'Open Form editor');
        $('drive-form-status').textContent = $('drive-form-link').hidden
          ? 'Delivery could not be verified. Check the Form in Drive before retrying.'
          : formReceipt(reply, items.length);
      } catch (err) {
        if (destination === session) $('drive-form-status').textContent = (err && err.message) || 'Could not create the Google Form.';
      } finally {
        $('drive-send-form').disabled = false;
      }
    });

    function updateFormPreview() {
      var hint = $('form-parse-hint');
      var box = $('form-items');
      if (!hint || !box) return;
      hint.textContent = quiz ? quiz.summarizeFormDraft(box.value).message : quizMissing;
    }
    if ($('form-items')) {
      $('form-items').addEventListener('input', updateFormPreview);
      updateFormPreview();
    }
    var formTplSel = $('form-template');
    if (formTplSel && win.AlloPacketQuizExport && Array.isArray(win.AlloPacketQuizExport.STARTER_TEMPLATES)) {
      win.AlloPacketQuizExport.STARTER_TEMPLATES.forEach(function (tpl) {
        var opt = doc.createElement('option');
        opt.value = tpl.id;
        opt.textContent = tpl.label;
        formTplSel.appendChild(opt);
      });
      formTplSel.addEventListener('change', function () {
        var found = win.AlloPacketQuizExport.STARTER_TEMPLATES.find(function (t) { return t.id === formTplSel.value; });
        if (!found) return;
        $('form-title').value = found.title;
        $('form-items').value = found.text;
        updateFormPreview();
        $('drive-form-status').textContent = 'Loaded starter template "' + found.title + '". Edit any question, create a Google Form, or download offline now.';
      });
    }
    if ($('form-import-bank') && $('form-bank-file')) {
      $('form-import-bank').addEventListener('click', function () { $('form-bank-file').click(); });
      $('form-bank-file').addEventListener('change', function () {
        var f = $('form-bank-file').files && $('form-bank-file').files[0];
        $('form-bank-file').value = '';
        if (!f) return;
        if (f.size > 2 * 1024 * 1024) { $('drive-form-status').textContent = 'Choose a quiz bank up to 2 MB.'; return; }
        readFileAsUtf8(f).then(function (txt) {
          var qe = quiz;
          if (!qe || typeof qe.parseImportedQuizText !== 'function') {
            $('drive-form-status').textContent = 'CSV / Aiken quiz importer is unavailable on this page.';
            return;
          }
          var got = qe.parseImportedQuizText(txt);
          if (!got.ok) { $('drive-form-status').textContent = got.error; return; }
          if ($('form-title') && !$('form-title').value.trim()) {
            $('form-title').value = String(f.name || 'Imported Quiz').replace(/\.(?:csv|tsv|txt)$/i, '').replace(/[_-]+/g, ' ').trim().slice(0, 120) || 'Imported Quiz';
          }
          $('form-items').value = got.text;
          updateFormPreview();
          $('drive-form-status').textContent = 'Imported ' + got.count + ' question(s) (' + got.format.toUpperCase() + ' format) from ' + f.name + '. Create a Google Form or download offline below.';
        }, function () {
          $('drive-form-status').textContent = 'Could not read that quiz bank file.';
        });
      });
    }
    function checkedQuiz() {
      if (!quiz || !quiz.readFormLines) { $('drive-form-status').textContent = quizMissing; return null; }
      var result = quiz.readFormLines($('form-items').value);
      if (!result.items.length) {
        $('drive-form-status').textContent = result.error || 'Enter at least one question above first.';
        return null;
      }
      return result.items;
    }
    function quizOptions() {
      function checked(id) { return !!($(id) && $(id).checked); }
      var title = ($('form-title') && $('form-title').value.trim()) || 'Packets Quick Check';
      return {
        title: title,
        slug: title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 44) || 'packets-quiz',
        homeLang: formLangSel ? formLangSel.value : '',
        stationBilingual: win.AlloPacketStationBilingual,
        verifyCore: win.AlloPacketVerify,
        docxLib: win.AlloPacketDocx,
        zipLib: win.AlloPacketZip,
        shuffleChoices: checked('form-shuffle'), checkMode: checked('form-check-mode'),
        teacherReview: checked('form-teacher-review'), readAloud: checked('form-read-aloud'),
        alternateForms: !$('form-alternate-forms') || checked('form-alternate-forms')
      };
    }
    function saveQuizFile(name, data, type, detail) {
      try {
        if (quiz.downloadQuizFile(doc, win, name, data, type)) {
          $('drive-form-status').textContent = 'Download requested for ' + name + '. ' + detail + ' Works offline with zero mailbox needed.';
          return;
        }
      } catch (_) {}
      $('drive-form-status').textContent = 'Could not start the download. Your questions are still here.';
    }
    function warnIfUnkeyedPacket(extracted) {
      if (extracted.teacherReview && $('form-teacher-review')) {
        $('form-teacher-review').checked = true;
        setGradingChoice();
      }
    }
    function packetImportNote(extracted) {
      return extracted.teacherReview ? ' This student copy contains no key. Use the teacher draft to restore answers.' : '';
    }
    function setGradingChoice() {
      if ($('form-check-mode') && $('form-teacher-review')) $('form-check-mode').disabled = $('form-teacher-review').checked;
    }
    if ($('form-teacher-review')) $('form-teacher-review').addEventListener('change', setGradingChoice);
    setGradingChoice();

    if ($('form-save-json')) {
      $('form-save-json').addEventListener('click', function () {
        if (!quiz || !quiz.buildQuizDraftObject) { $('drive-form-status').textContent = quizMissing; return; }
        var options = quizOptions();
        options.text = $('form-items').value;
        if (!options.text.trim()) { $('drive-form-status').textContent = 'Enter a question before saving a draft.'; return; }
        try {
          var draft = quiz.buildQuizDraftObject(options);
          var parsed = quiz.readFormLines(options.text);
          saveQuizFile(options.slug + '-quiz-draft.json', JSON.stringify(draft, null, 2) + '\n', 'application/json;charset=utf-8',
            (parsed.error || parsed.items.length + ' questions.') + (draft.version === 2 ? ' Open in an updated version of AlloFlow.' : ''));
        } catch (err) {
          $('drive-form-status').textContent = err.message || 'Could not save the draft. Your questions are still here.';
        }
      });
    }
    if ($('form-load-json') && $('form-json-file')) {
      $('form-load-json').addEventListener('click', function () { $('form-json-file').click(); });
      $('form-json-file').addEventListener('change', function () {
        var f = $('form-json-file').files && $('form-json-file').files[0];
        $('form-json-file').value = '';
        if (!f) return;
        if (f.size > 2 * 1024 * 1024) { $('drive-form-status').textContent = 'Choose a quiz draft up to 2 MB.'; return; }
        readFileAsUtf8(f).then(function (txt) {
          var qe = quiz;
          if (!qe || typeof qe.parseQuizDraftFile !== 'function') {
            $('drive-form-status').textContent = 'Quiz draft loader is unavailable on this page.';
            return;
          }
          var got = qe.parseQuizDraftFile(txt);
          if (!got.ok) { $('drive-form-status').textContent = got.error; return; }
          $('form-title').value = got.draft.title;
          $('form-items').value = got.draft.text;
          if (formLangSel) formLangSel.value = got.draft.homeLang || '';
          if ($('form-shuffle')) $('form-shuffle').checked = !!got.draft.shuffleChoices;
          if ($('form-check-mode')) $('form-check-mode').checked = !!got.draft.checkMode;
          if ($('form-read-aloud')) $('form-read-aloud').checked = !!got.draft.readAloud;
          if ($('form-teacher-review')) $('form-teacher-review').checked = !!got.draft.teacherReview;
          setGradingChoice();
          updateFormPreview();
          $('drive-form-status').textContent = got.warning || 'Loaded draft "' + got.draft.title + '" (' + got.draft.itemsCount + ' question(s)).';
        }, function () {
          $('drive-form-status').textContent = 'Could not read that JSON file.';
        });
      });
    }
    var formLangSel = $('form-home-lang');
    if (formLangSel && win.AlloPacketStationBilingual && Array.isArray(win.AlloPacketStationBilingual.ALL_LANGUAGES)) {
      win.AlloPacketStationBilingual.ALL_LANGUAGES.forEach(function (code) {
        if (code === 'en') return;
        var pack = typeof win.AlloPacketStationBilingual.getLanguagePack === 'function'
          ? win.AlloPacketStationBilingual.getLanguagePack(code) : null;
        var opt = doc.createElement('option');
        opt.value = code;
        opt.textContent = pack && pack.nativeName ? (pack.nativeName + ' (' + (pack.name || code) + ')') : code;
        formLangSel.appendChild(opt);
      });
    }
    var derivingQr = false;
    function withFormQr(triggerBtn, cb) {
      var pass = $('form-qr-pass') ? String($('form-qr-pass').value || '') : '';
      var pub = $('form-qr-pub') ? String($('form-qr-pub').value || '').trim() : '';
      if (!pub && !pass) {
        cb({ qrPublicKey: '', qrCrypto: win.AlloPacketQrCrypto });
        return;
      }
      if (pub) {
        if (/^AFSK1\./i.test(pub)) {
          $('drive-form-status').textContent = 'Paste a public key (AFPK1/AFPK2), never a private AFSK1 key.';
          return;
        }
        var qc = win.AlloPacketQrCrypto;
        if (!qc || typeof qc.parsePublicKey !== 'function' || !qc.parsePublicKey(pub)) {
          $('drive-form-status').textContent = 'That QR public key is not a valid AFPK1 or AFPK2 key.';
          return;
        }
        cb({ qrPublicKey: pub, qrCrypto: qc });
        return;
      }
      var qe = win.AlloPacketQuizExport;
      if (!qe || typeof qe.resolveQrPublicKeyAsync !== 'function') {
        $('drive-form-status').textContent = 'Sealed QR key derivation is unavailable in this browser.';
        return;
      }
      if (derivingQr) return;
      derivingQr = true;
      if (triggerBtn) triggerBtn.disabled = true;
      $('drive-form-status').textContent = 'Deriving Sealed QR public key from password…';
      qe.resolveQrPublicKeyAsync({ qrPassword: pass, qrPublicKey: '', qrCrypto: win.AlloPacketQrCrypto }).then(function (qrRes) {
        derivingQr = false;
        if (triggerBtn) triggerBtn.disabled = false;
        if (!qrRes || !qrRes.ok) {
          $('drive-form-status').textContent = (qrRes && qrRes.error) || 'Could not enable Sealed QR.';
          return;
        }
        cb({ qrPublicKey: qrRes.qrPublicKey || qrRes.publicKey || '', qrCrypto: win.AlloPacketQrCrypto });
      }, function () {
        derivingQr = false;
        if (triggerBtn) triggerBtn.disabled = false;
        $('drive-form-status').textContent = 'Could not derive Sealed QR key in this browser.';
      });
    }

    function quizDownload(id, kind) {
      if (!$(id)) return;
      $(id).addEventListener('click', function () {
        var btn = $(id);
        if (btn && btn.disabled) return;
        var items = checkedQuiz();
        if (!items) return;
        // Freeze the form, options and assignment list before awaiting a helper.
        var o = quizOptions();
        var stem = o.slug + (o.shuffleChoices ? '-form-b' : '');
        if (kind === 'paper' || kind === 'student') {
          o.studentOnly = kind === 'student';
          saveQuizFile(stem + (o.studentOnly ? '-student-print.html' : '-paper-quiz-and-key.html'),
            quiz.buildPrintableFormQuizHtml(o.title, items, o), 'text/html;charset=utf-8',
            items.length + ' questions. ' + (o.studentOnly ? 'Student pages only.' : 'Give students every question page before the teacher key.'));
          return;
        }
        if (kind === 'word') {
          var word = quiz.buildQuizDocx(o.title, items, o);
          $('drive-form-status').textContent = word && o.docxLib && o.docxLib.downloadDocx(word, win, doc)
            ? 'Download requested for ' + word.filename + '. Includes a separate teacher key. Works offline with zero mailbox needed.'
            : 'Word (.docx) export is unavailable in this browser.';
          return;
        }
        var roster;
        if (kind === 'class') {
          roster = quiz.checkRosterCodes($('form-roster-codes') ? $('form-roster-codes').value : '');
          if (!roster.ok) { $('drive-form-status').textContent = roster.error; return; }
        }
        if (!o.verifyCore || typeof o.verifyCore.sha256 !== 'function') {
          $('drive-form-status').textContent = 'Offline quiz verification is unavailable. Reload the page before exporting a student file.';
          return;
        }
        withFormQr(btn, function (qrOpts) {
          Object.assign(o, qrOpts);
          if (kind === 'offline') {
            saveQuizFile(stem + '-offline-student-quiz.html', quiz.buildOfflineStudentQuizHtml(o.title, items, o),
              'text/html;charset=utf-8', items.length + ' questions. SHA-256 CSP. ' + (o.teacherReview
                ? 'Teacher scoring. No key in the student file.' : 'Offline scoring. The file contains answers.'));
            return;
          }
          var kit = roster ? quiz.buildPersonalizedQuizClassZip(o.title, items, roster.codes, o)
            : quiz.buildQuizClassroomZip(o.title, items, o);
          if (!kit || kit.assignmentWarning) {
            $('drive-form-status').textContent = (kit && kit.assignmentWarning) || 'Could not prepare the quiz ZIP.';
            return;
          }
          saveQuizFile(kit.filename, kit.parts, 'application/zip', roster
            ? kit.studentCount + ' personalized quizzes. Follow the assignment map and keep the key pages private.'
            : 'Teacher kit with ' + kit.count + ' files. Share only the student HTML files.');
        });
      });
    }
    quizDownload('form-download-offline-quiz', 'offline');
    quizDownload('form-download-paper', 'paper');
    quizDownload('form-student-print', 'student');
    quizDownload('form-download-docx', 'word');
    quizDownload('form-download-zip', 'kit');
    quizDownload('form-download-class-zip', 'class');
    if ($('form-import-roster') && $('form-roster-file')) {
      $('form-import-roster').addEventListener('click', function () { $('form-roster-file').click(); });
      $('form-roster-file').addEventListener('change', function () {
        var f = $('form-roster-file').files && $('form-roster-file').files[0];
        $('form-roster-file').value = '';
        if (!f) return;
        var _hr = win && win.AlloPacketStudioHelpers;
        if (_hr && typeof _hr.isFileWithinLimit === 'function' ? !_hr.isFileWithinLimit(f, 2 * 1024 * 1024) : f.size > 2 * 1024 * 1024) {
          $('drive-form-status').textContent = 'Choose a roster file up to 2 MB.';
          return;
        }
        readFileAsUtf8(f).then(function (txt) {
          var qe = quiz;
          if (!qe || typeof qe.extractCodeNamesFromRoster !== 'function') {
            $('drive-form-status').textContent = 'Roster importer is unavailable on this page.';
            return;
          }
          var got = qe.extractCodeNamesFromRoster(txt);
          if (!got.ok) { $('drive-form-status').textContent = got.error; return; }
          if ($('form-roster-codes')) $('form-roster-codes').value = got.codes.join(', ');
          $('drive-form-status').textContent = 'Loaded ' + got.codes.length + ' student code name(s) from ' + f.name + '. Ready to build a Personalized Class Quiz Pack (.zip).';
        }, function () {
          $('drive-form-status').textContent = 'Could not read that roster JSON file.';
        });
      });
    }

    if (win.location && win.location.hash && win.location.hash.indexOf('form-lines=') >= 0) {
      var formDraft = quiz ? quiz.parseFormDraftHash(win.location.hash) : { error: quizMissing };
      try { win.history.replaceState(null, '', win.location.pathname + (win.location.search || '')); } catch (_) {}
      if (formDraft && !formDraft.text) {
        $('drive-form-status').textContent = formDraft.error;
      } else if (formDraft) {
        if ($('drive-form-section')) $('drive-form-section').hidden = false;
        if ($('form-title')) $('form-title').value = formDraft.title;
        if ($('form-items')) $('form-items').value = formDraft.text;
        updateFormPreview();
        if ($('drive-form-status')) {
          var allKeyed = formDraft.items.every(function (q) { return q.type === 'mc' && !!q.correct; });
          $('drive-form-status').textContent = formDraft.error || 'Loaded ' + formDraft.items.length + (allKeyed ? ' auto-graded' : '') + ' quiz question(s) ("' + formDraft.title + '"). Connect your Class Mailbox above to create a Google Form, or download the offline paper quiz & key now.';
        }
      }
    }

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
        var settled = false, timer = 0, sc = null;
        var finish = function (mod) {
          if (settled) return;
          settled = true;
          if (timer) { try { clearTimeout(timer); } catch (_) {} timer = 0; }
          if (!mod) {
            dpPromise = null;
            try { if (sc && sc.parentNode) sc.parentNode.removeChild(sc); } catch (_) {}
          }
          resolve(mod || null);
        };
        try {
          sc = doc.createElement('script');
          sc.src = 'packets_domain_portal_source.js';
          sc.async = true;
          sc.onload = function () { finish(win.AlloDomainPortalSource || null); };
          sc.onerror = function () { finish(null); };
          timer = setTimeout(function () { finish(null); }, 12000);
          (doc.head || doc.body || doc.documentElement).appendChild(sc);
        } catch (_) {
          finish(null);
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
        copyTextOffline(doc, win, text, function () {
          if (st) st.textContent = 'Copied ' + label + ' (Portal v' + (src.version || 2) + '). Paste it into script.google.com.';
        }, function () {
          if (st) st.textContent = 'Clipboard unavailable here; use Download setup bundle (.txt) instead.';
        });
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
          var okD = false;
          try {
            doc.body.appendChild(a);
            a.click();
            okD = true;
          } finally {
            if (a.parentNode) a.parentNode.removeChild(a);
            setTimeout(function () { try { win.URL.revokeObjectURL(url); } catch (_) {} }, okD ? 15000 : 0);
          }
          if (okD && st) st.textContent = 'Downloaded AlloFlow-Domain-Portal-Setup.txt (contains appsscript.json, Code.gs, Index.html, and README).';
        });
      });
    }

    // Lazy-load zero-scope Mailbox Lite (Mode B0) copy helper on demand
    var mlPromise = null;
    function ensureMailboxLiteSource() {
      if (win.AlloMailboxLiteSource && typeof win.AlloMailboxLiteSource.codeGs === 'string') {
        return Promise.resolve(win.AlloMailboxLiteSource);
      }
      if (mlPromise) return mlPromise;
      mlPromise = new Promise(function (resolve) {
        var settled = false, timer = 0, sc = null;
        var finish = function (mod) {
          if (settled) return;
          settled = true;
          if (timer) { try { clearTimeout(timer); } catch (_) {} timer = 0; }
          if (!mod) {
            mlPromise = null;
            try { if (sc && sc.parentNode) sc.parentNode.removeChild(sc); } catch (_) {}
          }
          resolve(mod || null);
        };
        try {
          sc = doc.createElement('script');
          sc.src = 'packets_mailbox_lite_source.js';
          sc.async = true;
          sc.onload = function () { finish(win.AlloMailboxLiteSource || null); };
          sc.onerror = function () { finish(null); };
          timer = setTimeout(function () { finish(null); }, 12000);
          (doc.head || doc.body || doc.documentElement).appendChild(sc);
        } catch (_) {
          finish(null);
        }
      });
      return mlPromise;
    }
    function copyLiteField(fieldKey, label) {
      var st = $('ml-status');
      if (st) st.textContent = 'Loading ' + label + '…';
      ensureMailboxLiteSource().then(function (src) {
        if (!src || typeof src[fieldKey] !== 'string') {
          if (st) st.textContent = 'Could not load the Mailbox Lite template on this page.';
          return;
        }
        var text = src[fieldKey];
        copyTextOffline(doc, win, text, function () {
          if (st) st.textContent = 'Copied ' + label + ' (Mailbox Lite · 0 OAuth scopes). Paste it into script.google.com.';
        }, function () {
          if (st) st.textContent = 'Clipboard unavailable here; use Download Mailbox Lite bundle (.txt) instead.';
        });
      });
    }
    if ($('ml-copy-code')) $('ml-copy-code').addEventListener('click', function () { copyLiteField('codeGs', 'Code.gs'); });
    if ($('ml-copy-manifest')) $('ml-copy-manifest').addEventListener('click', function () { copyLiteField('manifestJson', 'zero-scope appsscript.json'); });
    if ($('ml-copy-domain-manifest')) $('ml-copy-domain-manifest').addEventListener('click', function () { copyLiteField('domainManifestJson', 'DOMAIN zero-scope appsscript.json'); });
    if ($('ml-download-bundle')) {
      $('ml-download-bundle').addEventListener('click', function () {
        var st = $('ml-status');
        ensureMailboxLiteSource().then(function (src) {
          if (!src || typeof src.codeGs !== 'string') {
            if (st) st.textContent = 'Could not load the Mailbox Lite template on this page.';
            return;
          }
          var bundle = [
            '=== AlloFlow Mailbox Lite — Zero-Scope E2EE Live Relay ("oauthScopes": []) ===',
            '',
            '--- FILE 1: appsscript.json (ANYONE_ANONYMOUS, zero OAuth scopes) ---',
            src.manifestJson,
            '',
            '--- FILE 1B for IT testing only. DOMAIN access needs a separate signed-in integration. Standard Packets requests omit credentials. ---',
            src.domainManifestJson || '',
            '',
            '--- FILE 2: Code.gs ---',
            src.codeGs,
            '',
            '--- GUIDE: README.md ---',
            src.readmeMd || ''
          ].join('\n');
          var url = win.URL && typeof win.URL.createObjectURL === 'function'
            ? win.URL.createObjectURL(new win.Blob([bundle], { type: 'text/plain;charset=utf-8' })) : '';
          if (!url) { if (st) st.textContent = 'Could not start download in this browser.'; return; }
          var a = doc.createElement('a');
          a.href = url;
          a.download = 'AlloFlow-Mailbox-Lite-Setup.txt';
          a.hidden = true;
          var okD = false;
          try {
            doc.body.appendChild(a);
            a.click();
            okD = true;
          } finally {
            if (a.parentNode) a.parentNode.removeChild(a);
            setTimeout(function () { try { win.URL.revokeObjectURL(url); } catch (_) {} }, okD ? 15000 : 0);
          }
          if (okD && st) st.textContent = 'Downloaded AlloFlow-Mailbox-Lite-Setup.txt (contains zero-scope appsscript.json, DOMAIN manifest, Code.gs, and README).';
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
          driveVerified: session.driveVerified,
          deliver: session.driveVerified === true && (del.indexOf('file') >= 0 || del.indexOf('drive') >= 0 || del.indexOf('doc') >= 0),
          forms: session.forms === true && (del.indexOf('form') >= 0 || del.indexOf('forms') >= 0)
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
        copyTextOffline(doc, win, text, function () {
          if (st) st.textContent = 'Copied IT Readiness Report (.txt). Safe to paste into a school IT ticket.';
        }, function () {
          if (st) st.textContent = 'Clipboard unavailable here; use Download IT Readiness Report (.txt).';
        });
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
        var okD = false;
        try {
          doc.body.appendChild(a);
          a.click();
          okD = true;
        } finally {
          if (a.parentNode) a.parentNode.removeChild(a);
          setTimeout(function () { try { win.URL.revokeObjectURL(url); } catch (_) {} }, okD ? 15000 : 0);
        }
        if (okD && st) st.textContent = 'Downloaded AlloFlow-Packets-IT-Readiness.txt.';
      });
    }
  }

  var api = {
    validateEndpoint: validateEndpoint,
    classifyMailboxHello: classifyMailboxHello,
    parseConnectionFile: parseConnectionFile,
    googleFormIssue: googleFormIssue,
    prepareGoogleForm: prepareGoogleForm,
    formReceipt: formReceipt,
    parseFormLines: quiz && quiz.parseFormLines,
    parseFormDraftHash: quiz && quiz.parseFormDraftHash,
    summarizeFormDraft: quiz && quiz.summarizeFormDraft,
    buildPrintableFormQuizHtml: quiz && quiz.buildPrintableFormQuizHtml,
    buildOfflineStudentQuizHtml: quiz && quiz.buildOfflineStudentQuizHtml,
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
