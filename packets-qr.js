// Teacher page logic for packets-qr.html (Collect by sealed QR).
// Zero network, zero HTML string injection, zero browser storage, zero AI.
(function (root) {
  'use strict';

  var doc = root.document;
  if (!doc) return;

  var booted = false;
  function boot() {
    if (booted) return;
    booted = true;
    var Q = root.AlloPacketQrCrypto;
    var TH = root.AlloWordSoundsTakeHome;
    var ZIP = root.AlloPacketZip;
    var HANDOFF = root.AlloPacketHandoff;
    if (!Q || !TH || !ZIP) return;

    var $ = function (id) { return doc.getElementById(id); };
    var said = $('said');
    var demoStartBtn = $('demo-start');
    var demoPanel = $('demo-panel');
    var demoCloseBtn = $('demo-close');
    var demoQrSlot = $('demo-qr-slot');
    var demoQrCaption = $('demo-qr-caption');
    var demoUnlockBtn = $('demo-unlock');
    var demoDownloadPngBtn = $('demo-download-png');
    var demoWrongBtn = $('demo-wrong-key');
    var demoTamperBtn = $('demo-tamper');

    var keySetup = $('key-setup');
    var keyActive = $('key-active');
    var keyLabelInput = $('key-label');
    var keyFpEl = $('key-fp');
    var keyLabelShow = $('key-label-show');
    var keyUnsavedTag = $('key-unsaved-tag');
    var keyPubOnlyTag = $('key-pubonly-tag');
    var keyPubInput = $('key-pub');
    var keySaveHint = $('key-save-hint');
    var keyStatus = $('key-status');
    var makeKeyBtn = $('make-key');
    var loadKeyBtn = $('load-key-btn');
    var loadKeyAgainBtn = $('load-key-again');
    var loadKeyFile = $('load-key-file');
    var pubOnlyFold = $('pub-only-fold');
    var pubOnlyInput = $('pub-only-input');
    var usePubOnlyBtn = $('use-pub-only');
    var copyPubBtn = $('copy-pub');
    var saveKeyBtn = $('save-key');
    var clearKeyBtn = $('clear-key');
    var forgetBrowserKeyBtn = $('forget-browser-key');

    var sealDrop = $('seal-drop');
    var sealStationChk = $('seal-station-mode');
    var sealChooseBtn = $('seal-choose');
    var sealFilesInput = $('seal-files');
    var sealStatus = $('seal-status');
    var sealSaveNudge = $('seal-save-nudge');
    var sealResults = $('seal-results');
    var sealList = $('seal-list');
    var sealDownloadBtn = $('seal-download');
    var sealClearBtn = $('seal-clear');

    var camHint = $('cam-hint');
    var camToggleBtn = $('cam-toggle');
    var camFlipBtn = $('cam-flip-btn');
    var camSoundChk = $('cam-sound');
    var camBox = $('cam-box');
    var camVideo = $('cam-video');
    var camToast = $('cam-toast');
    var camFacing = 'environment';
    var qrImgBtn = $('qr-img-btn');
    var qrImgFile = $('qr-img-file');
    var codeInput = $('code-input');
    var unlockBox = $('unlock-box');
    var unlockPwInput = $('unlock-password');
    var unlockShowBtn = $('unlock-show');
    var codeAddBtn = $('code-add');
    var codeClearBtn = $('code-clear');
    var collectStatus = $('collect-status');
    var rosterDrawer = $('qr-roster-drawer');
    var rosterInput = $('qr-roster-input');
    var rosterImportBtn = $('qr-roster-import-btn');
    var rosterFileInput = $('qr-roster-file');
    var rosterCopyMissingBtn = $('qr-roster-copy-missing');
    var rosterClearBtn = $('qr-roster-clear');
    var rosterSummary = $('qr-roster-summary');
    var rosterMissing = $('qr-roster-missing');
    var rosterScanned = $('qr-roster-scanned');
    var lastMissingRosterCodes = [];
    var collectedWrap = $('collected-wrap');
    var collectedCount = $('collected-count');
    var collectedBody = $('collected-body');
    var openResultsBtn = $('open-results');
    var openClassBtn = $('open-class');
    var downloadZipBtn = $('download-zip');
    var clearCollectedBtn = $('clear-collected');

    var activeKey = null; // { kind, version, label, createdAt, fingerprint, publicKey, secretKey, readOnly }
    var keySaved = false;
    var keyInBrowser = false;
    var sealedWithUnsavedKey = false;
    // 2026-11-23: the public key was copied out of this tab (a colleague may seal files with it), so the private key
    // is the only way to read those results, saved or not.
    var publicKeyCopied = false;
    // The button that must be pressed a second time before an unsaved private key is dropped ('clear', 'load', '').
    var dropArmed = '';
    var dropTimer = 0;
    var resultsExported = false;
    var demoCodes = [];
    var sealedBatch = []; // [{ name, html, title, fingerprint }]
    var pendingSealHandoff = null; // { name, bytes } kept in tab memory only from #seal-batch
    var collected = [];   // [{ id, result, truncated, csvName, csvText }]
    var lastClearedCollected = null;
    var lastClearedExported = false;
    var COLLECTED_SESSION_KEY = 'alloflow-packets-qr-collected/1';
    function localTodayIso() {
      var d = new Date();
      var pad = function (n) { return (n < 10 ? '0' : '') + n; };
      return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
    }
    var isScanMoreMode = !!(root.location && /^#scan-more(?:=|$)/i.test(root.location.hash));
    var camStream = null;

    function tabSessionStorage() {
      try { return root.sessionStorage || null; } catch (_) { return null; }
    }
    function saveCollectedSession() {
      var st = tabSessionStorage();
      if (!st) return;
      try {
        if (!collected.length) st.removeItem(COLLECTED_SESSION_KEY);
        else st.setItem(COLLECTED_SESSION_KEY, JSON.stringify(collected));
      } catch (_) { /* tab storage full or disabled; in-memory list still works */ }
    }
    function loadCollectedSession() {
      var st = tabSessionStorage();
      if (!st) return false;
      try {
        var raw = st.getItem(COLLECTED_SESSION_KEY);
        if (!raw) return false;
        var _h = root && root.AlloPacketStudioHelpers;
        var parsed = _h && typeof _h.safeJsonParse === 'function'
          ? _h.safeJsonParse(raw, { fallback: null })
          : JSON.parse(raw, function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
        if (!Array.isArray(parsed) || !parsed.length) return false;
        var restored = parsed.filter(function (row) {
          return row && typeof row === 'object' && typeof row.id === 'string' && row.result && typeof row.result === 'object' && typeof row.csvName === 'string' && typeof row.csvText === 'string';
        });
        if (!restored.length) return false;
        collected = restored;
        return true;
      } catch (_) {
        return false;
      }
    }
    var camTimer = null;
    var camDetector = null;
    var camToastTimer = null;
    var camGen = 0;
    var camStarting = false;
    var lastCamCode = '';
    var lastCamAt = 0;
    // Keys made from the QR password, one per file, kept in this tab's memory only (never in browser storage).
    var pwKeyCache = Object.create(null);
    function clearPwKeyCache() {
      pwKeyCache = Object.create(null);
    }

    function ensureSrStatus() {
      var node = said || $('said');
      if (!node && doc && doc.body) {
        node = doc.createElement('p');
        node.id = 'said';
        node.className = 'sr-only';
        doc.body.appendChild(node);
      }
      if (node) {
        said = node;
        if (!node.getAttribute('role')) node.setAttribute('role', 'status');
        if (!node.getAttribute('aria-live')) node.setAttribute('aria-live', 'polite');
        node.setAttribute('aria-atomic', 'true');
      }
      return node;
    }
    function announce(text) {
      var node = ensureSrStatus();
      if (node) node.textContent = String(text || '');
    }
    function prefersReducedMotion() {
      try {
        return !!(root && typeof root.matchMedia === 'function'
          && root.matchMedia('(prefers-reduced-motion: reduce)').matches);
      } catch (_) {
        return false;
      }
    }
    function scrollIntoViewRespectingMotion(node, opts) {
      if (!node || typeof node.scrollIntoView !== 'function') return;
      var behavior = prefersReducedMotion() ? 'auto' : ((opts && opts.behavior) || 'smooth');
      var block = (opts && opts.block) || 'center';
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
        var idx = items.indexOf(doc.activeElement);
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
    var cvdOn = false;
    function applyCvdPalette(on) {
      cvdOn = !!on;
      if (doc && doc.documentElement) {
        if (cvdOn) doc.documentElement.setAttribute('data-cvd-palette', 'okabe-ito');
        else doc.documentElement.removeAttribute('data-cvd-palette');
      }
      var btn = $('qr-cvd-toggle');
      if (btn) {
        btn.setAttribute('aria-pressed', cvdOn ? 'true' : 'false');
        btn.textContent = cvdOn ? 'Colorblind palette: On' : 'Colorblind palette';
      }
    }
    function toggleCvdPalette() {
      applyCvdPalette(!cvdOn);
      announce(cvdOn ? 'Okabe-Ito colorblind palette turned on.' : 'Okabe-Ito colorblind palette turned off.');
    }
    function mountCvdPaletteToggle() {
      if ($('qr-cvd-toggle')) return $('qr-cvd-toggle');
      var host = doc.querySelector('.qr-demo-bar') || $('step-collect') || $('main');
      if (!host) return null;
      var btn = makeEl('button', {
        type: 'button',
        id: 'qr-cvd-toggle',
        class: 'btn btn-small',
        'data-cvd-toggle': '1',
        'aria-pressed': 'false',
        on: { click: toggleCvdPalette },
        text: 'Colorblind palette',
      });
      host.appendChild(btn);
      applyCvdPalette(cvdOn);
      return btn;
    }
    function setInlineActionStatus(btnOrId, msg) {
      var btn = typeof btnOrId === 'string' ? $(btnOrId) : btnOrId;
      var id = typeof btnOrId === 'string' ? btnOrId : (btn && btn.id ? btn.id : '');
      var slot = id ? doc.querySelector('[data-inline-status-for="' + id + '"]') : null;
      if (!slot && btn && btn.nextElementSibling && btn.nextElementSibling.classList && btn.nextElementSibling.classList.contains('inline-action-status')) {
        slot = btn.nextElementSibling;
      }
      if (!slot && btn && btn.parentNode) {
        slot = makeEl('span', { class: 'inline-action-status', role: 'status', 'aria-live': 'polite' });
        if (id) slot.setAttribute('data-inline-status-for', id);
        btn.parentNode.insertBefore(slot, btn.nextSibling);
      }
      if (slot) slot.textContent = String(msg || '');
      return slot;
    }

    function setStatus(el, msg, kind) {
      if (!el) return;
      if (!msg) {
        el.hidden = true;
        el.textContent = '';
        el.className = 'qr-status';
        el.removeAttribute('data-cvd-cue');
        return;
      }
      el.hidden = false;
      el.textContent = msg;
      el.className = 'qr-status' + (kind === 'ok' ? ' qr-status-ok' : kind === 'warn' ? ' qr-status-warn' : '');
      el.setAttribute('data-cvd-cue', kind === 'ok' ? 'ok' : kind === 'warn' ? 'warn' : 'info');
      announce(msg);
    }
    function clearNode(node) {
      while (node && node.firstChild) node.removeChild(node.firstChild);
    }
    function makeEl(tag, attrs, children) {
      var node = doc.createElement(tag);
      var a = attrs || {};
      Object.keys(a).forEach(function (k) {
        var v = a[k];
        if (v === false || v == null) return;
        if (k === 'text') node.textContent = String(v);
        else if (k === 'class') node.className = String(v);
        else if (k === 'on') Object.keys(v).forEach(function (ev) { node.addEventListener(ev, v[ev]); });
        else node.setAttribute(k, v === true ? '' : String(v));
      });
      (children || []).forEach(function (ch) {
        if (ch == null || ch === false) return;
        node.appendChild(typeof ch === 'string' ? doc.createTextNode(ch) : ch);
      });
      return node;
    }
    function downloadBlob(name, parts, mime) {
      var blob = new root.Blob(Array.isArray(parts) ? parts : [parts], { type: mime || 'application/octet-stream' });
      var _h = root && root.AlloPacketStudioHelpers;
      if (_h && typeof _h.downloadBlob === 'function') {
        _h.downloadBlob(doc, root, name, blob, mime || 'application/octet-stream', { revokeMs: 60000 });
        return;
      }
      var url = root.URL.createObjectURL(blob);
      var a = doc.createElement('a');
      a.download = name;
      a.href = url;
      a.hidden = true;
      doc.body.appendChild(a);
      try { a.click(); } finally {
        if (a.parentNode) a.parentNode.removeChild(a);
        root.setTimeout(function () { try { root.URL.revokeObjectURL(url); } catch (_) {} }, 60000);
      }
    }
    function concatUint8(parts) {
      var total = 0, i;
      for (i = 0; i < parts.length; i++) total += parts[i].byteLength;
      var out = new Uint8Array(total), pos = 0;
      for (i = 0; i < parts.length; i++) {
        var p = parts[i] instanceof Uint8Array ? parts[i] : new Uint8Array(parts[i]);
        out.set(p, pos);
        pos += p.byteLength;
      }
      return out;
    }
    function readAsText(file) {
      if (file && typeof file.text === 'function') return file.text();
      return new Promise(function (resolve, reject) {
        var fr = new root.FileReader();
        fr.onload = function () { resolve(String(fr.result || '')); };
        fr.onerror = function () { reject(new Error('Could not read file.')); };
        fr.readAsText(file);
      });
    }
    function readAsBuffer(file) {
      if (file && typeof file.arrayBuffer === 'function') return file.arrayBuffer();
      return new Promise(function (resolve, reject) {
        var fr = new root.FileReader();
        fr.onload = function () { resolve(fr.result); };
        fr.onerror = function () { reject(new Error('Could not read file.')); };
        fr.readAsArrayBuffer(file);
      });
    }
    function decodeUtf8(bytes) {
      if (typeof root.TextDecoder === 'function') return new root.TextDecoder('utf-8').decode(bytes);
      var s = '';
      for (var i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
      try { return decodeURIComponent(escape(s)); } catch (_) { return s; }
    }

    // Universal ZIP reader supporting BOTH STORE (method 0) and DEFLATE (method 8 via DecompressionStream).
    var MAX_ZIP_ENTRY_DEFLATED_BYTES = 32 * 1024 * 1024;
    function inflateRaw(compBytes, maxBytes) {
      if (typeof root.DecompressionStream !== 'function') {
        return Promise.reject(new Error('no_deflate'));
      }
      var limit = (typeof maxBytes === 'number' && maxBytes > 0) ? maxBytes : MAX_ZIP_ENTRY_DEFLATED_BYTES;
      try {
        var ds = new root.DecompressionStream('deflate-raw');
        var writer = ds.writable.getWriter();
        var writeDone = writer.write(compBytes).then(function () { return writer.close(); }).catch(function () {});
        var reader = ds.readable.getReader();
        var chunks = [];
        var totalBytes = 0;
        var pump = function () {
          return reader.read().then(function (step) {
            if (step.done) return concatUint8(chunks);
            if (step.value) {
              totalBytes += step.value.byteLength;
              if (totalBytes > limit) {
                try { reader.cancel('ZIP entry exceeds maximum decoded size').catch(function () {}); } catch (_) {}
                return Promise.reject(new Error('ZIP entry exceeds maximum decoded size'));
              }
              chunks.push(step.value);
            }
            return pump();
          });
        };
        return pump().then(function (out) {
          return writeDone.then(function () { return out; });
        });
      } catch (err) {
        return Promise.reject(err);
      }
    }
    function unpackZipUniversal(bytes) {
      var b = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes || 0);
      if (b.length < 22) return Promise.resolve({ ok: false, error: 'invalid', entries: [] });
      var r16 = function (p) { return b[p] | (b[p + 1] << 8); };
      var r32 = function (p) { return (b[p] | (b[p + 1] << 8) | (b[p + 2] << 16) | (b[p + 3] << 24)) >>> 0; };
      var eocd = -1, minOff = Math.max(0, b.length - 65557);
      for (var p = b.length - 22; p >= minOff; p--) {
        if (r32(p) === 0x06054b50 && p + 22 + r16(p + 20) === b.length) { eocd = p; break; }
      }
      if (eocd < 0) return Promise.resolve({ ok: false, error: 'invalid', entries: [] });
      var total = r16(eocd + 10), cdSize = r32(eocd + 12), cdOff = r32(eocd + 16);
      if (total === 0xffff || cdOff + cdSize > b.length) return Promise.resolve({ ok: false, error: 'invalid', entries: [] });
      var tasks = [], cur = cdOff, end = cdOff + cdSize, limit = Math.min(total, 500);
      for (var i = 0; i < limit && cur + 46 <= end; i++) {
        if (r32(cur) !== 0x02014b50) break;
        var cdFlags = r16(cur + 8);
        var method = r16(cur + 10);
        var expectedCrc = r32(cur + 16);
        var compSize = r32(cur + 20);
        var uncompSize = r32(cur + 24);
        var nameLen = r16(cur + 28), extraLen = r16(cur + 30), commentLen = r16(cur + 32);
        var localOff = r32(cur + 42);
        var rawName = decodeUtf8(b.subarray(cur + 46, cur + 46 + nameLen));
        cur += 46 + nameLen + extraLen + commentLen;
        if (/[\/\\]$/.test(rawName) || /^__MACOSX\//i.test(rawName) || /(^|[\/\\])\./.test(rawName)) continue;
        if (!/\.html?$/i.test(rawName)) continue;
        if (uncompSize > 25 * 1024 * 1024 || localOff + 30 > b.length || r32(localOff) !== 0x04034b50) continue;
        var localFlags = r16(localOff + 6);
        if ((cdFlags & 1) || (localFlags & 1)) {
          tasks.push(Promise.resolve({ ok: false, name: rawName, error: 'encrypted' }));
          continue;
        }
        var lName = r16(localOff + 26), lExtra = r16(localOff + 28);
        var dataOff = localOff + 30 + lName + lExtra;
        if (dataOff + compSize > b.length) continue;
        var slice = b.subarray(dataOff, dataOff + compSize);
        (function (entryName, entryMethod, entrySlice, entryCrc, entryUncompSize) {
          var verifyBytes = function (out) {
            if (out.byteLength !== entryUncompSize) return { ok: false, name: entryName, error: 'crc_mismatch' };
            if (typeof ZIP.crc32 === 'function' && ZIP.crc32(out) !== entryCrc) {
              return { ok: false, name: entryName, error: 'crc_mismatch' };
            }
            return { ok: true, name: entryName, bytes: out };
          };
          if (entryMethod === 0) {
            tasks.push(Promise.resolve(verifyBytes(entrySlice)));
          } else if (entryMethod === 8) {
            tasks.push(inflateRaw(entrySlice).then(
              verifyBytes,
              function () { return { ok: false, name: entryName, error: 'no_deflate' }; }
            ));
          } else {
            tasks.push(Promise.resolve({ ok: false, name: entryName, error: 'unsupported_method' }));
          }
        })(rawName, method, slice, expectedCrc, uncompSize);
      }
      return Promise.all(tasks).then(function (list) { return { ok: true, entries: list }; });
    }

    // Gentle optional pure Web Audio scan chime (zero audio files, zero network).
    // 2026-11-29: tablets and phones that can vibrate also buzz on a scan (iPad Safari has no vibration).
    function buzz(pattern) {
      try {
        if (root.navigator && typeof root.navigator.vibrate === 'function') root.navigator.vibrate(pattern);
      } catch (_) {}
    }
    function isSrQuiet() {
      try {
        if (root.AlloPacketUdl && typeof root.AlloPacketUdl.isScreenReaderQuiet === 'function' && root.AlloPacketUdl.isScreenReaderQuiet()) return true;
        var de = root.document && root.document.documentElement;
        if (de && de.dataset && (de.dataset.udlSrQuiet === '1' || de.dataset.alloSrQuiet === '1')) return true;
      } catch (_) {}
      return false;
    }
    function playScanChime(kind) {
      buzz(kind === 'dup' ? [40, 60, 40] : 60);
      if (isSrQuiet()) return;
      if (!camSoundChk || !camSoundChk.checked) return;
      var Ctx = root.AudioContext || root.webkitAudioContext;
      if (typeof Ctx !== 'function') return;
      try {
        var ctx = new Ctx();
        var now = ctx.currentTime;
        var osc = ctx.createOscillator();
        var gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(kind === 'dup' ? 440 : 880, now);
        osc.frequency.setValueAtTime(kind === 'dup' ? 440 : 1320, now + 0.065);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.17);
        root.setTimeout(function () { try { ctx.close(); } catch (_) {} }, 250);
      } catch (_) {}
    }

    function showCamToast(msg) {
      if (!camToast || !camBox || camBox.hidden) return;
      camToast.hidden = false;
      camToast.textContent = msg;
      if (camToastTimer) root.clearTimeout(camToastTimer);
      camToastTimer = root.setTimeout(function () { camToast.hidden = true; }, 3500);
    }

    function updateSaveNudge() {
      if (!sealSaveNudge) return;
      sealSaveNudge.hidden = !(sealedWithUnsavedKey && activeKey && !activeKey.readOnly && !keySaved);
    }

    // --- Step 1: Keypair management ---
    function renderKey() {
      if (!activeKey) {
        keySetup.hidden = false;
        keyActive.hidden = true;
        keyFpEl.textContent = '';
        keyLabelShow.textContent = '';
        keyPubInput.value = '';
        if (keyUnsavedTag) keyUnsavedTag.hidden = true;
        if (keyPubOnlyTag) keyPubOnlyTag.hidden = true;
        updateSaveNudge();
        return;
      }
      keySetup.hidden = true;
      keyActive.hidden = false;
      keyFpEl.textContent = activeKey.fingerprint;
      keyLabelShow.textContent = activeKey.label ? '— ' + activeKey.label : '';
      keyPubInput.value = activeKey.publicKey;
      var readOnly = !!activeKey.readOnly;
      if (saveKeyBtn) saveKeyBtn.hidden = readOnly;
      if (keyPubOnlyTag) keyPubOnlyTag.hidden = !readOnly;
      if (keyUnsavedTag) {
        keyUnsavedTag.hidden = readOnly || keySaved;
        keyUnsavedTag.textContent = activeKey.sample ? 'Sample key, for trying this page' : 'Private key not saved yet';
      }
      if (saveKeyBtn && activeKey.sample) saveKeyBtn.hidden = true;
      if (forgetBrowserKeyBtn) forgetBrowserKeyBtn.hidden = !keyInBrowser || !!activeKey.sample || readOnly;
      if (keySaveHint) {
        keySaveHint.textContent = activeKey.sample
          ? 'This is a sample key, for trying this page with made-up students. It cannot be saved and cannot be used for files you give to students. Press Clear key from tab, then make your own key.'
          : readOnly
          ? 'Public key only: you can attach this key to student files in section B below. Unlocking student QR codes in step 1 above needs the lead teacher\'s private key file (.json).'
          : keyInBrowser
          ? 'This browser keeps this key, both the public part and the private part, until you press Forget key in this browser or clear this site\'s data. This page can open codes from files made with it right away. Press Save private key (.json) for a backup, or to scan on another computer. (Files made with a QR password do not use this key: type the password in step 1 above.)'
          : keySaved
          ? 'This browser could not keep this key, so it is only in this tab. Keep your private key file. You will need to load it again to scan in a new tab.'
          : 'This browser could not keep this key, so it is only in this tab. Press Save private key (.json) and put the file in your private teacher folder before you close the tab. Without the private key, nobody can read the results.';
      }
      updateSaveNudge();
      flushPendingSealHandoff();
    }

    function flushPendingSealHandoff() {
      if (!pendingSealHandoff || !activeKey || activeKey.sample) return;
      var held = pendingSealHandoff;
      pendingSealHandoff = null;
      var bytes = held.bytes instanceof Uint8Array ? held.bytes : new Uint8Array(held.bytes || 0);
      var fakeFile = {
        name: held.name || 'starter-packs.zip',
        size: bytes.byteLength,
        arrayBuffer: function () { return Promise.resolve(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength)); },
        text: function () { return Promise.resolve(decodeUtf8(bytes)); },
      };
      processPacketFiles([fakeFile]);
    }

    makeKeyBtn.addEventListener('click', function () {
      try {
        activeKey = Q.generateKeyPair(keyLabelInput ? keyLabelInput.value : '');
        activeKey.readOnly = false;
        keySaved = false;
        keyInBrowser = false;
        sealedWithUnsavedKey = false;
        publicKeyCopied = false;
        var createdKey = activeKey;
        renderKey();
        if (HANDOFF && typeof HANDOFF.saveAutoQrKey === 'function') {
          HANDOFF.saveAutoQrKey(createdKey, Q).then(function () {
            if (activeKey === createdKey && !activeKey.sample && !activeKey.readOnly) {
              keyInBrowser = true;
              renderKey();
            }
          }, function () {});
        }
        setStatus(keyStatus, 'Created a new teacher key (Key ID ' + activeKey.fingerprint + '). Save the private key file if you will collect results later.', 'ok');
      } catch (err) {
        setStatus(keyStatus, (err && err.message) || 'Could not generate a teacher key in this browser.', 'warn');
      }
    });

    if (usePubOnlyBtn) {
      if (pubOnlyInput) {
        pubOnlyInput.addEventListener('keydown', function (ev) {
          if (!ev || ev.key !== 'Enter' || ev.repeat || ev.isComposing || ev.keyCode === 229 || ev.ctrlKey || ev.metaKey || ev.altKey) return;
          if (!usePubOnlyBtn.disabled) { ev.preventDefault(); usePubOnlyBtn.click(); }
        });
      }
      usePubOnlyBtn.addEventListener('click', function () {
        var parsed = Q.parsePublicKey(pubOnlyInput ? pubOnlyInput.value : '');
        if (!parsed) {
          setStatus(keyStatus, 'Enter a valid teacher public key starting with AFPK1.', 'warn');
          return;
        }
        stopCamera();
        activeKey = {
          kind: 'alloflow-packet-qr-public-key',
          version: 1,
          label: 'Public key only',
          createdAt: new Date().toISOString(),
          fingerprint: parsed.fingerprint,
          publicKey: parsed.publicKey,
          secretKey: '',
          readOnly: true,
        };
        keySaved = true;
        sealedWithUnsavedKey = false;
        if (pubOnlyFold) pubOnlyFold.open = false;
        renderKey();
        setStatus(keyStatus, 'Loaded public key only (Key ID ' + activeKey.fingerprint + '). You can now attach it to files in section B below.', 'ok');
      });
    }

    function triggerLoadKey() {
      loadKeyFile.value = '';
      loadKeyFile.click();
    }
    // True when dropping the key in this tab would leave results nobody can read: a private key that was never saved.
    function unsavedPrivateKey() {
      return !!(activeKey && !activeKey.readOnly && !activeKey.sample && !keySaved);
    }
    // The first press on "which" only warns; a second press within 20 seconds goes ahead.
    function confirmDrop(which, verb) {
      if (!unsavedPrivateKey() || dropArmed === which) {
        dropArmed = '';
        if (dropTimer) { root.clearTimeout(dropTimer); dropTimer = 0; }
        return true;
      }
      dropArmed = which;
      if (dropTimer) root.clearTimeout(dropTimer);
      dropTimer = root.setTimeout(function () { dropArmed = ''; dropTimer = 0; }, 20000);
      setStatus(keyStatus, 'This private key (Key ID ' + activeKey.fingerprint + ') has not been saved. Without it, nobody can read results from files made with it'
        + (publicKeyCopied ? ', including files a colleague makes with the public key you copied' : '') + '. Press Save private key (.json) first, or press ' + verb + ' again to go on without saving.', 'warn');
      return false;
    }
    loadKeyBtn.addEventListener('click', triggerLoadKey);
    loadKeyAgainBtn.addEventListener('click', function () { if (confirmDrop('load', 'Load another key')) triggerLoadKey(); });

    var MAX_KEY_FILE_BYTES = 1024 * 1024;
    loadKeyFile.addEventListener('change', function () {
      var file = loadKeyFile.files && loadKeyFile.files[0];
      if (!file) return;
      var _h = root && root.AlloPacketStudioHelpers;
      if (_h && typeof _h.isFileWithinLimit === 'function' ? !_h.isFileWithinLimit(file, MAX_KEY_FILE_BYTES) : (typeof file.size === 'number' && file.size > MAX_KEY_FILE_BYTES)) {
        setStatus(keyStatus, 'That file is too large to be an AlloFlow teacher key (.json). Choose the small key file you saved earlier.', 'warn');
        return;
      }
      readAsText(file).then(function (text) {
        var raw = text.trim();
        var parsedObj = null;
        if (raw.charAt(0) === '{') {
          var _h = root && root.AlloPacketStudioHelpers;
          if (_h && typeof _h.safeJsonParse === 'function') {
            parsedObj = _h.safeJsonParse(raw, { fallback: null });
          } else {
            try {
              parsedObj = JSON.parse(raw, function (k, v) {
                return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v;
              });
            } catch (_) { parsedObj = null; }
          }
        }
        var sk = Q.parseSecretKey(parsedObj || raw);
        if (!sk) {
          setStatus(keyStatus, 'Could not read a valid AlloFlow teacher private key from ' + file.name + '.', 'warn');
          return;
        }
        activeKey = {
          kind: 'alloflow-packet-qr-key',
          version: 1,
          label: parsedObj && typeof parsedObj.label === 'string' ? parsedObj.label.slice(0, 80) : '',
          createdAt: parsedObj && typeof parsedObj.createdAt === 'string' ? parsedObj.createdAt : new Date().toISOString(),
          fingerprint: sk.fingerprint,
          publicKey: sk.publicKey,
          secretKey: sk.secretKey,
          readOnly: false,
        };
        keySaved = true;
        keyInBrowser = false;
        sealedWithUnsavedKey = false;
        publicKeyCopied = false;
        dropArmed = '';
        var fold = $('qr-keyfile-fold');
        if (fold) fold.open = true;
        var loadedKey = activeKey;
        renderKey();
        if (HANDOFF && typeof HANDOFF.saveAutoQrKey === 'function') {
          HANDOFF.saveAutoQrKey(loadedKey, Q).then(function () {
            if (activeKey === loadedKey && !activeKey.sample && !activeKey.readOnly) {
              keyInBrowser = true;
              renderKey();
            }
          }, function () {});
        }
        setStatus(keyStatus, 'Loaded teacher key (Key ID ' + activeKey.fingerprint + ').', 'ok');
      }, function () {
        setStatus(keyStatus, 'Could not read the selected key file.', 'warn');
      });
    });

    copyPubBtn.addEventListener('click', function () {
      if (!activeKey) return;
      var fallback = function () {
        if (!activeKey.sample) publicKeyCopied = true;
        keyPubInput.focus();
        keyPubInput.select();
        setStatus(keyStatus, 'Public key selected. Press Ctrl+C (or Cmd+C) to copy.', '');
      };
      var onKeyCopied = function () {
        if (!activeKey.sample) publicKeyCopied = true;
        var msg = 'Public key copied (Key ID ' + activeKey.fingerprint + ').' + (unsavedPrivateKey() ? ' Save the private key file too: it is the only way to read the results.' : '');
        setStatus(keyStatus, msg, unsavedPrivateKey() ? 'warn' : 'ok');
        setInlineActionStatus('copy-pub', 'Copied public key.');
      };
      var execFallback = function () {
        var d = root.document;
        var prevFocus = d && d.activeElement;
        var ta = null;
        var ok = false;
        try {
          if (d && d.body && typeof d.execCommand === 'function') {
            ta = d.createElement('textarea');
            ta.value = activeKey.publicKey; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.top = '0'; ta.style.left = '-9999px'; ta.style.opacity = '0';
            d.body.appendChild(ta); ta.focus(); ta.select();
            ok = d.execCommand('copy');
          }
        } catch (_) {
        } finally {
          if (ta && ta.parentNode) ta.parentNode.removeChild(ta);
          try { if (prevFocus && prevFocus !== d.body && typeof prevFocus.focus === 'function') prevFocus.focus(); } catch (_) {}
        }
        if (ok) { onKeyCopied(); return; }
        fallback();
      };
      var _h = root && root.AlloPacketStudioHelpers;
      if (_h && typeof _h.copyTextSafe === 'function') {
        _h.copyTextSafe(activeKey.publicKey, root.document, root, { onOk: onKeyCopied, onFail: fallback });
        return;
      }
      try {
        root.navigator.clipboard.writeText(activeKey.publicKey).then(onKeyCopied, execFallback);
      } catch (_) { execFallback(); }
    });

    saveKeyBtn.addEventListener('click', function () {
      if (!activeKey || activeKey.readOnly) return;
      var slug = activeKey.label ? activeKey.label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 32) : '';
      var filename = 'alloflow-qr-key__' + (slug ? slug + '__' : '') + activeKey.fingerprint + '.json';
      var payload = {
        kind: activeKey.kind,
        version: activeKey.version,
        label: activeKey.label,
        createdAt: activeKey.createdAt,
        fingerprint: activeKey.fingerprint,
        publicKey: activeKey.publicKey,
        secretKey: activeKey.secretKey,
      };
      downloadBlob(filename, JSON.stringify(payload, null, 2), 'application/json;charset=utf-8');
      keySaved = true;
      sealedWithUnsavedKey = false;
      publicKeyCopied = false;
      dropArmed = '';
      renderKey();
      setStatus(keyStatus, 'Saved private key file ' + filename + '. Keep it in your private teacher folder.', 'ok');
      setInlineActionStatus('save-key', 'Saved ' + filename + '.');
    });

    clearKeyBtn.addEventListener('click', function () {
      if (!confirmDrop('clear', 'Clear key from tab')) return;
      stopCamera();
      activeKey = null;
      keySaved = false;
      keyInBrowser = false;
      sealedWithUnsavedKey = false;
      publicKeyCopied = false;
      if (demoPanel) demoPanel.hidden = true;
      renderKey();
      setStatus(keyStatus, 'Cleared the teacher key from this tab.', '');
    });
    if (forgetBrowserKeyBtn) {
      forgetBrowserKeyBtn.addEventListener('click', function () {
        if (!confirmDrop('forget', 'Forget key in this browser')) return;
        stopCamera();
        var done = function () {
          activeKey = null;
          keySaved = false;
          keyInBrowser = false;
          sealedWithUnsavedKey = false;
          publicKeyCopied = false;
          renderKey();
          setStatus(keyStatus, 'Removed the saved class key from this browser.', '');
        };
        if (HANDOFF && typeof HANDOFF.clearAutoQrKey === 'function') {
          HANDOFF.clearAutoQrKey().then(done, done);
        } else {
          done();
        }
      });
    }

    // --- Live Sample Demo (Dr. Katie Novak / IT reviewer 1-click walkthrough) ---
    function makeSampleResults() {
      var day = localTodayIso();
      return [
        {
          kind: 'alloflow-take-home-result', schemaVersion: 3, player: 'alloflow-word-sounds-take-home/2',
          sessionId: 'sample-qr-blueheron7',
          packet: { id: 'sample-math-doubles', version: day, engine: 'alloflow-packet/1', form: '', mode: 'practice' },
          lessonId: 'sample-math-doubles', revision: day, lessonTitle: 'Sample — Doubles Practice',
          activityTitles: { math_ccc: 'Math facts' },
          learner: 'BlueHeron7', learnerName: 'BlueHeron7',
          startedAt: day + 'T14:00:00Z', finishedAt: day + 'T14:01:45Z',
          startedLocal: day + 'T09:00:00-05:00', finishedLocal: day + 'T09:01:45-05:00',
          durationMs: 105000, activeMs: 92000,
          summary: { items: 4, done: 4, firstTry: 3, afterRetry: 1, missed: 0, practised: 0 },
          items: [
            { n: 1, itemId: 'd1', activity: 'math_ccc', word: '6 + 6', target: '12', responses: ['12'], attempts: 1, firstTry: true, correct: true, done: true, ms: 4200, supports: { textLarger: 1 } },
            { n: 2, itemId: 'd2', activity: 'math_ccc', word: '7 + 7', target: '14', responses: ['13', '14'], attempts: 2, firstTry: false, correct: true, done: true, ms: 9400, supports: {} },
            { n: 3, itemId: 'd3', activity: 'math_ccc', word: '8 + 8', target: '16', responses: ['16'], attempts: 1, firstTry: true, correct: true, done: true, ms: 4800, supports: {} },
            { n: 4, itemId: 'd4', activity: 'math_ccc', word: '9 + 9', target: '18', responses: ['18'], attempts: 1, firstTry: true, correct: true, done: true, ms: 5100, supports: {} },
          ],
        },
        {
          kind: 'alloflow-take-home-result', schemaVersion: 3, player: 'alloflow-word-sounds-take-home/2',
          sessionId: 'sample-qr-oakleaf4',
          packet: { id: 'sample-math-doubles', version: day, engine: 'alloflow-packet/1', form: '', mode: 'practice' },
          lessonId: 'sample-math-doubles', revision: day, lessonTitle: 'Sample — Doubles Practice',
          activityTitles: { math_ccc: 'Math facts' },
          learner: 'OakLeaf4', learnerName: 'OakLeaf4',
          startedAt: day + 'T14:02:00Z', finishedAt: day + 'T14:04:10Z',
          startedLocal: day + 'T09:02:00-05:00', finishedLocal: day + 'T09:04:10-05:00',
          durationMs: 130000, activeMs: 115000,
          summary: { items: 4, done: 4, firstTry: 2, afterRetry: 1, missed: 1, practised: 0 },
          items: [
            { n: 1, itemId: 'd1', activity: 'math_ccc', word: '6 + 6', target: '12', responses: ['12'], attempts: 1, firstTry: true, correct: true, done: true, ms: 5000, supports: {} },
            { n: 2, itemId: 'd2', activity: 'math_ccc', word: '7 + 7', target: '14', responses: ['15', '14'], attempts: 2, firstTry: false, correct: true, done: true, ms: 11200, supports: {} },
            { n: 3, itemId: 'd3', activity: 'math_ccc', word: '8 + 8', target: '16', responses: ['14', '15', '17'], attempts: 3, firstTry: false, correct: false, done: true, ms: 15400, supports: {} },
            { n: 4, itemId: 'd4', activity: 'math_ccc', word: '9 + 9', target: '18', responses: ['18'], attempts: 1, firstTry: true, correct: true, done: true, ms: 5600, supports: {} },
          ],
        },
        {
          kind: 'alloflow-take-home-result', schemaVersion: 3, player: 'alloflow-word-sounds-take-home/2',
          sessionId: 'sample-qr-riverstone2',
          packet: { id: 'sample-chk-add', version: day, engine: 'alloflow-packet/1', form: 'A', mode: 'check' },
          lessonId: 'sample-chk-add', revision: day, lessonTitle: 'Sample — Addition Check',
          activityTitles: { math_computation: 'Math computation' },
          learner: 'RiverStone2', learnerName: 'RiverStone2',
          startedAt: day + 'T14:05:00Z', finishedAt: day + 'T14:07:00Z',
          startedLocal: day + 'T09:05:00-05:00', finishedLocal: day + 'T09:07:00-05:00',
          durationMs: 120000, activeMs: 120000,
          summary: { items: 3, done: 3, firstTry: 2, afterRetry: 0, missed: 1, practised: 0 },
          items: [
            { n: 1, itemId: 'c1', activity: 'math_computation', word: '14 + 5', target: '19', responses: ['19'], attempts: 1, firstTry: true, correct: true, done: true, ms: 4200, digitsCorrect: 2, digitsPossible: 2, supports: {} },
            { n: 2, itemId: 'c2', activity: 'math_computation', word: '27 + 8', target: '35', responses: ['34'], attempts: 1, firstTry: false, correct: false, done: true, ms: 6900, digitsCorrect: 1, digitsPossible: 2, supports: {} },
            { n: 3, itemId: 'c3', activity: 'math_computation', word: '16 + 7', target: '23', responses: ['23'], attempts: 1, firstTry: true, correct: true, done: true, ms: 5500, digitsCorrect: 2, digitsPossible: 2, supports: {} },
          ],
          score: { measure: 'math_computation', score: 15, scoreUnit: 'digits_correct_per_minute', digitsCorrect: 5, digitsPossible: 6, itemsCorrect: 2, itemsAttempted: 3, timeLimitS: 120, elapsedS: 120, hiddenS: 0, pausedS: 0, pauses: 0, directionsHeard: 0, completion: 'time', prorated: false, noScoreReason: '', scoringVersion: 3, formVersion: 2, attempt: 1, flags: [], tools: [] },
        },
      ];
    }

    if (demoStartBtn) {
      demoStartBtn.addEventListener('click', function () {
        if (!activeKey || activeKey.readOnly) {
          activeKey = Q.generateKeyPair('Sample (made-up students)');
          activeKey.readOnly = false;
          // 2026-11-23: a sample key is never saved, so it must never seal a file for a student (step 2 refuses it).
          activeKey.sample = true;
          keySaved = false;
          sealedWithUnsavedKey = false;
          renderKey();
          setStatus(keyStatus, 'Made a sample key for trying this page (Key ID ' + activeKey.fingerprint + '). It cannot be used for files you give to students.', 'ok');
        }
        var samples = makeSampleResults();
        demoCodes = samples.map(function (r) { return Q.sealResult(r, activeKey.publicKey).code; });
        clearNode(demoQrSlot);
        demoQrSlot.appendChild(Q.qrImgEl(doc, demoCodes[0], 'Sample sealed QR code for BlueHeron7 (Key ID ' + activeKey.fingerprint + ')', 5));
        if (demoQrCaption) demoQrCaption.textContent = 'BlueHeron7 — Key ID ' + activeKey.fingerprint + ' (' + demoCodes[0].length + ' chars)';
        demoPanel.hidden = false;
        announce('Sample sealed QR ready for Key ID ' + activeKey.fingerprint + '.');
      });
    }
    if (demoCloseBtn) {
      demoCloseBtn.addEventListener('click', function () { demoPanel.hidden = true; });
    }
    if (demoUnlockBtn) {
      demoUnlockBtn.addEventListener('click', function () {
        if (!demoCodes.length) return;
        ingestText(demoCodes.join('\n'), false);
      });
    }
    if (demoDownloadPngBtn) {
      demoDownloadPngBtn.addEventListener('click', function () {
        if (!demoCodes.length) return;
        var png = Q.qrPngDataUrl(demoCodes[0], 5);
        downloadBlob('sample-sealed-qr__BlueHeron7.png', png.bytes, 'image/png');
        setStatus(collectStatus, 'Saved sample-sealed-qr__BlueHeron7.png. Try opening it with Scan QR photo below.', 'ok');
      });
    }
    if (demoWrongBtn) {
      demoWrongBtn.addEventListener('click', function () {
        var other = Q.generateKeyPair('Another Teacher');
        var wrongSealed = Q.sealResult(makeSampleResults()[0], other.publicKey).code;
        ingestText(wrongSealed, false);
      });
    }
    if (demoTamperBtn) {
      demoTamperBtn.addEventListener('click', function () {
        if (!demoCodes.length) return;
        var orig = demoCodes[0];
        var at = Math.max(stPrefixLen(orig), orig.length - 5);
        var ch = orig.charAt(at);
        var flipped = orig.slice(0, at) + (ch === 'A' ? 'B' : 'A') + orig.slice(at + 1);
        ingestText(flipped, false);
      });
    }
    function stPrefixLen(code) { return code.indexOf(':') + 1; }

    // --- Step 2: Seal packets with active public key ---
    function sealedNameFor(origName) {
      var clean = String(origName || 'packet.html').split(/[\\/]/).pop() || 'packet.html';
      if (/\.html?$/i.test(clean)) return clean.replace(/(__qr)?\.html?$/i, '__qr.html');
      return clean + '__qr.html';
    }

    function dedupeSealedEntries(list) {
      var usedSealNames = Object.create(null);
      return list.map(function (entry) {
        if (!entry || !entry.ok || !entry.name) return entry;
        var outName = entry.name;
        var low = outName.toLowerCase();
        if (usedSealNames[low]) {
          var dupN = usedSealNames[low] + 1;
          var suff = /__qr\.html$/i.test(outName) ? '__qr.html' : (/\.html?$/i.test(outName) ? outName.slice(outName.lastIndexOf('.')) : '');
          var stem = suff ? outName.slice(0, outName.length - suff.length) : outName;
          while (usedSealNames[(stem + '-' + dupN + suff).toLowerCase()]) dupN += 1;
          usedSealNames[low] = dupN;
          outName = stem + '-' + dupN + suff;
        }
        usedSealNames[outName.toLowerCase()] = 1;
        entry.name = outName;
        return entry;
      });
    }

    function renderSealedList(entries) {
      clearNode(sealList);
      sealedBatch = entries.filter(function (e) { return e.ok; });
      if (!entries.length) {
        sealResults.hidden = true;
        return;
      }
      entries.forEach(function (entry) {
        var cue = entry.ok ? 'sealed' : 'error';
        var right = entry.ok
          ? makeEl('span', { 'data-cvd-cue': cue, 'data-qr-batch-cue': cue, text: 'Sealed for Key ID ' + entry.fingerprint + (entry.stationMode ? ' \u00b7 Station mode' : '') })
          : makeEl('span', { class: 'qr-seal-err', 'data-cvd-cue': cue, 'data-qr-batch-cue': cue, text: entry.message || 'Could not seal file.' });
        sealList.appendChild(makeEl('li', { 'data-cvd-cue': cue, 'data-qr-batch-cue': cue }, [
          makeEl('span', { class: 'qr-cue', 'aria-hidden': 'true', text: entry.ok ? '\u2713 ' : '\u26A0 ' }),
          makeEl('strong', { text: entry.name }),
          right,
        ]));
      });
      sealResults.hidden = false;
      sealDownloadBtn.hidden = sealedBatch.length === 0;
      sealDownloadBtn.textContent = sealedBatch.length === 1
        ? 'Download sealed file (.html)'
        : 'Download ' + sealedBatch.length + ' sealed files (.zip)';
    }

    function processPacketFiles(fileList) {
      var files = Array.prototype.slice.call(fileList || []);
      if (!files.length) return;
      if (!activeKey) {
        setStatus(sealStatus, 'Make or load a teacher key in section A above first.', 'warn');
        if (makeKeyBtn) makeKeyBtn.focus();
        return;
      }
      if (activeKey.sample) {
        setStatus(sealStatus, 'The sample key is only for trying this page: it is never saved, so results from files made with it could not be read later. In section A above press Clear key from tab, then make your own key.', 'warn');
        if (clearKeyBtn) clearKeyBtn.focus();
        return;
      }
      var keySnap = {
        publicKey: activeKey.publicKey,
        fingerprint: activeKey.fingerprint,
        readOnly: !!activeKey.readOnly,
      };
      var attachOpts = sealStationChk && sealStationChk.checked ? { stationMode: true } : undefined;
      var MAX_SEAL_FILE_BYTES = 60 * 1024 * 1024;
      var tasks = files.map(function (file) {
        var name = String(file.name || 'packet.html');
        if (typeof file.size === 'number' && file.size > MAX_SEAL_FILE_BYTES) {
          return Promise.resolve([{ ok: false, name: name, message: 'This file is over 60 MB and cannot be sealed here.' }]);
        }
        if (/\.zip$/i.test(name)) {
          return readAsBuffer(file).then(function (buf) {
            return unpackZipUniversal(new Uint8Array(buf)).then(function (unpacked) {
              if (!unpacked.ok || !unpacked.entries.length) {
                return [{ ok: false, name: name, message: 'No practice file or check (.html) was found inside this .zip.' }];
              }
              return unpacked.entries.map(function (u) {
                if (!u.ok) {
                  var zipErr = u.error === 'no_deflate'
                    ? 'This browser cannot unpack compressed .zip files. Unzip the folder and drop the .html files directly.'
                    : u.error === 'encrypted'
                      ? 'This .zip entry is password-protected. Unzip it first and drop the .html files directly.'
                      : u.error === 'crc_mismatch'
                        ? 'This .zip entry is damaged (CRC check failed). Re-download the .zip and try again.'
                        : 'Could not unpack this entry from the .zip.';
                  return { ok: false, name: u.name, message: zipErr };
                }
                var res = TH.attachQrKey(decodeUtf8(u.bytes), keySnap.publicKey, attachOpts);
                return res.ok
                  ? { ok: true, name: sealedNameFor(u.name), html: res.html, title: res.title, fingerprint: res.fingerprint, stationMode: !!res.stationMode }
                  : { ok: false, name: u.name, message: res.message || 'Not an AlloFlow practice file or check.' };
              });
            });
          }).catch(function () {
            return [{ ok: false, name: name, message: 'Could not read this .zip file.' }];
          });
        }
        return readAsText(file).then(function (text) {
          var res = TH.attachQrKey(text, keySnap.publicKey, attachOpts);
          return [res.ok
            ? { ok: true, name: sealedNameFor(name), html: res.html, title: res.title, fingerprint: res.fingerprint, stationMode: !!res.stationMode }
            : { ok: false, name: name, message: res.message || 'Not an AlloFlow practice file or check.' }];
        }).catch(function () {
          return [{ ok: false, name: name, message: 'Could not read this file.' }];
        });
      });

      Promise.all(tasks).then(function (groups) {
        var all = [];
        groups.forEach(function (g) { all = all.concat(g); });
        dedupeSealedEntries(all);
        renderSealedList(all);
        var okCount = all.filter(function (e) { return e.ok; }).length;
        var errCount = all.length - okCount;
        if (okCount && !keySnap.readOnly && activeKey && activeKey.fingerprint === keySnap.fingerprint && !keySaved) {
          sealedWithUnsavedKey = true;
          updateSaveNudge();
        }
        var fpLabel = activeKey && activeKey.fingerprint ? (' (Key ID ' + activeKey.fingerprint + ')') : '';
        if (okCount && !errCount) {
          setStatus(sealStatus, 'Attached your key to ' + okCount + (okCount === 1 ? ' file' : ' files') + fpLabel + '. Ready to download.', 'ok');
        } else if (okCount && errCount) {
          setStatus(sealStatus, 'Attached your key to ' + okCount + ' file' + (okCount === 1 ? '' : 's') + '; ' + errCount + ' could not be used. See the list below.', 'warn');
        } else {
          setStatus(sealStatus, 'None of these files could be used. See the list below.', 'warn');
        }
      }).catch(function () {
        setStatus(sealStatus, 'Could not process one or more files. Please try again.', 'warn');
      });
    }

    sealChooseBtn.addEventListener('click', function () {
      sealFilesInput.value = '';
      sealFilesInput.click();
    });
    sealFilesInput.addEventListener('change', function () {
      processPacketFiles(sealFilesInput.files);
    });
    ['dragenter', 'dragover'].forEach(function (ev) {
      sealDrop.addEventListener(ev, function (e) { e.preventDefault(); sealDrop.classList.add('is-over'); });
    });
    ['dragleave', 'drop'].forEach(function (ev) {
      sealDrop.addEventListener(ev, function (e) {
        e.preventDefault();
        sealDrop.classList.remove('is-over');
        if (ev === 'drop' && e.dataTransfer && e.dataTransfer.files) processPacketFiles(e.dataTransfer.files);
      });
    });

    sealDownloadBtn.addEventListener('click', function () {
      if (!sealedBatch.length) return;
      if (sealedBatch.length === 1) {
        downloadBlob(sealedBatch[0].name, sealedBatch[0].html, 'text/html;charset=utf-8');
        setStatus(sealStatus, 'Downloaded ' + sealedBatch[0].name + '.', 'ok');
        return;
      }
      var zip = ZIP.create();
      dedupeSealedEntries(sealedBatch).forEach(function (entry) { zip.add(entry.name, entry.html); });
      var fp = activeKey ? activeKey.fingerprint : sealedBatch[0].fingerprint;
      var zipName = 'sealed-packets__' + fp + '.zip';
      downloadBlob(zipName, zip.finish(), 'application/zip');
      setStatus(sealStatus, 'Downloaded ' + zipName + ' (' + sealedBatch.length + ' files).', 'ok');
    });

    sealClearBtn.addEventListener('click', function () {
      pendingSealHandoff = null;
      sealedBatch = [];
      clearNode(sealList);
      sealResults.hidden = true;
      setStatus(sealStatus, '', '');
    });

    // --- Step 3: Collect, unlock and export student results ---
    function formatDuration(ms) {
      var secs = Math.max(0, Math.round((Number(ms) || 0) / 1000));
      if (secs < 60) return secs + ' s';
      var m = Math.floor(secs / 60), s = secs % 60;
      return m + 'm ' + (s < 10 ? '0' : '') + s + 's';
    }

    function readAlongStatsOf(res) {
      var items = Array.isArray(res && res.items) ? res.items : [];
      if (!items.length || !items.every(function (it) { return it && it.activity === 'read_along'; })) return null;
      var read = 0, played = 0, answers = [];
      items.forEach(function (it, idx) {
        var pageNo = Number(it.n) > 0 ? Number(it.n) : (idx + 1);
        var resp = Array.isArray(it.responses) ? it.responses : [];
        var how = it.practice === 'played' || resp[0] === 'played' ? 'played' : 'read';
        if (how === 'played') played++;
        else read++;
        resp.forEach(function (entry) {
          var s = String(entry || '').trim();
          if (!s || s === 'read' || s === 'played') return;
          answers.push({ page: pageNo, text: s });
        });
      });
      return { pages: items.length, read: read, played: played, answers: answers };
    }

    function isQrCheckResult(res) {
      if (!res || typeof res !== 'object') return false;
      var pm = res.packet && res.packet.mode;
      return pm === 'check' || pm === 'probe' || res.mode === 'check' || res.mode === 'probe';
    }

    function summarizeResult(res) {
      if (res && typeof res.qrSummaryText === 'string' && res.qrSummaryText) {
        return res.qrSummaryText;
      }
      var isCheck = isQrCheckResult(res);
      if (isCheck && res.score) {
        var sc = res.score;
        if (sc.score != null) {
          var unit = sc.scoreUnit === 'digits_correct_per_minute' ? 'digits/min' : sc.scoreUnit === 'items_correct' ? 'items correct' : (sc.scoreUnit || '');
          return sc.score + (unit ? ' ' + unit : '') + ' (' + sc.itemsCorrect + '/' + sc.itemsAttempted + ')';
        }
        return sc.itemsCorrect + '/' + sc.itemsAttempted + ' attempted (no score)';
      }
      var ra = readAlongStatsOf(res);
      if (ra) {
        var raParts = [];
        if (ra.read) raParts.push(ra.read + ' read');
        if (ra.played) raParts.push(ra.played + ' played');
        var raLine = ra.pages + (ra.pages === 1 ? ' page' : ' pages') + (raParts.length ? ' (' + raParts.join(', ') + ')' : '');
        if (ra.answers.length) raLine += ' · ' + ra.answers.length + (ra.answers.length === 1 ? ' answer' : ' answers');
        return raLine;
      }
      var sum = res.summary || {};
      if (sum.items > 0) {
        var line = sum.firstTry + ' of ' + sum.items + ' first try';
        if (sum.afterRetry > 0) line += ', ' + sum.afterRetry + ' retried';
        if (sum.missed > 0) line += ', ' + sum.missed + ' missed';
        return line;
      }
      if (sum.practised > 0) return sum.practised + ' practiced';
      return 'Done';
    }

    function focusItemsOf(res) {
      var items = Array.isArray(res.items) ? res.items : [];
      return items.filter(function (it) {
        if (!it || it.practice) return false;
        if (isQrCheckResult(res)) return it.attempts > 0 && (!it.correct || it.flag === 'skipped');
        return it.done && (!it.correct || !it.firstTry);
      });
    }

    var QR_PHONICS_ACTS = {
      isolation: 1, blending: 1, segmentation: 1, rhyming: 1, syllable_counting: 1,
      syllable_blending: 1, word_families: 1, sound_sort: 1, counting: 1, manipulation: 1,
      mapping: 1, letter_tracing: 1, missing_letter: 1, orthography: 1, word_scramble: 1,
      spelling_bee: 1, decoding: 1, word_reading_cat: 1, sound_skills_check: 1,
      sound_check: 1, cbm_nwf: 1,
    };
    var QR_VOCAB_ACTS = {
      vocab_meaning: 1, vocab_cloze: 1, vocab_context: 1, vocab_example: 1,
      vocab_match: 1, vocab_definition: 1, vocab_teach: 1, vocab: 1,
    };
    var QR_QN_ACTS = { symbol_runner: 1, quick_naming: 1, letter_naming: 1, cbm_lnf: 1 };
    var QR_MAZE_ACTS = { maze: 1, maze_reading: 1, cbm_maze: 1 };

    function qrLiteracyDiLinks(res) {
      if (!res || typeof res !== 'object') return [];
      if (readAlongStatsOf(res)) {
        return [{
          kind: 'script',
          attr: 'data-qr-di-script',
          label: 'Read-Along DI script',
          href: 'packets-read-along.html#practice-mode&script=1',
        }];
      }
      var items = Array.isArray(res.items) ? res.items : [];
      var measure = String((res.score && res.score.measure) || '').trim().toLowerCase();
      var hasPhonics = /word_reading|sound_skills|cbm_nwf/.test(measure);
      var hasVocab = false;
      var hasQn = /cbm_lnf|quick_naming|symbol_runner/.test(measure);
      var hasMaze = /cbm_maze|maze/.test(measure);
      items.forEach(function (it) {
        var act = String((it && it.activity) || '').trim().toLowerCase();
        if (!act) return;
        if (QR_VOCAB_ACTS[act]) hasVocab = true;
        else if (QR_QN_ACTS[act]) hasQn = true;
        else if (QR_MAZE_ACTS[act]) hasMaze = true;
        else if (QR_PHONICS_ACTS[act]) hasPhonics = true;
      });
      if (!hasPhonics && !hasVocab && !hasQn && !hasMaze) return [];

      var focus = focusItemsOf(res);
      var words = [];
      var seenW = Object.create(null);
      var symbols = [];
      var seenS = Object.create(null);
      focus.forEach(function (it) {
        var raw = String((it && it.word) || '').trim().replace(/^Blank\s*#\d+\s*:\s*/i, '').replace(/\s+/g, ' ').trim();
        if (!raw) return;
        var low = raw.toLowerCase();
        if (/^[A-Za-z][A-Za-z' -]{0,30}$/.test(raw) && !seenW[low] && words.length < 16) {
          seenW[low] = true;
          words.push(raw);
        }
        if (/^[A-Za-z0-9][A-Za-z0-9' -]{0,11}$/.test(raw) && !seenS[low] && symbols.length < 16) {
          seenS[low] = true;
          symbols.push(raw);
        }
      });
      var singleWords = words.filter(function (wTxt) { return /^[A-Za-z][A-Za-z'-]{0,23}$/.test(wTxt); }).slice(0, 12);
      var links = [];
      if (hasVocab && words.length) {
        links.push({ kind: 'script', attr: 'data-qr-di-script', label: 'Vocab DI script', href: 'packets-vocab.html#rehearse=' + encodeURIComponent(words.join(',')) + '&script=1' });
        links.push({ kind: 'cards', attr: 'data-qr-di-cards', label: 'Word-Card DI drill', href: 'packets-present-export.html#words=' + encodeURIComponent(words.join(',')) + '&script=1' });
        if (singleWords.length) {
          links.push({ kind: 'blend', attr: 'data-qr-di-blend', label: 'Teach & blend', href: 'packets-make.html#rehearse=' + encodeURIComponent(singleWords.join(',')) + '&teach=words' });
        }
        return links;
      }
      if (hasQn && symbols.length) {
        return [{ kind: 'script', attr: 'data-qr-di-script', label: 'Quick Naming DI script', href: 'packets-symbol-runner.html#rehearse=' + encodeURIComponent(symbols.join(',')) + '&script=1' }];
      }
      if (hasMaze) {
        links.push({ kind: 'script', attr: 'data-qr-di-script', label: 'Maze DI script', href: 'packets-maze.html#practice-mode&script=1' });
        if (words.length) {
          links.push({ kind: 'cards', attr: 'data-qr-di-cards', label: 'Word-Card DI drill', href: 'packets-present-export.html#words=' + encodeURIComponent(words.join(',')) + '&script=1' });
        }
        return links;
      }
      if (hasPhonics && words.length) {
        links.push({ kind: 'script', attr: 'data-qr-di-script', label: 'Phonics DI script', href: 'packets-make.html#rehearse=' + encodeURIComponent(words.join(',')) + '&script=1' });
        links.push({ kind: 'cards', attr: 'data-qr-di-cards', label: 'Word-Card DI drill', href: 'packets-present-export.html#words=' + encodeURIComponent(words.join(',')) + '&script=1' });
        if (singleWords.length) {
          links.push({ kind: 'blend', attr: 'data-qr-di-blend', label: 'Teach & blend', href: 'packets-make.html#rehearse=' + encodeURIComponent(singleWords.join(',')) + '&teach=words' });
        }
      }
      return links;
    }

    function focusSummary(res) {
      if (res && typeof res.qrFocusText === 'string' && res.qrFocusText) {
        return res.qrFocusText;
      }
      var ra = readAlongStatsOf(res);
      if (ra) {
        return ra.answers.length
          ? ra.answers.length + (ra.answers.length === 1 ? ' reading answer' : ' reading answers')
          : 'None';
      }
      var focus = focusItemsOf(res);
      if (!focus.length) return 'None';
      var shown = focus.slice(0, 6).map(function (it) {
        var label = it.word || ('#' + it.n);
        return (!it.correct ? label + ' (missed)' : label + ' (retry)');
      });
      if (focus.length > 6) shown.push('+' + (focus.length - 6) + ' more');
      return shown.join(', ');
    }

    var QR_SUPPORT_LABELS = {
      workedexample: 'Worked example',
      worked_example: 'Worked example',
      planningtip: 'Planning tip',
      plantip: 'Planning tip',
      choiceplan: 'Planning tip',
      bilingualbridge: 'Bilingual bridge',
      bilingual: 'Bilingual bridge',
      hints: 'Worked hint',
      hint: 'Worked hint',
      hint_shown: 'Worked hint',
      slowaudio: 'Slower audio (0.75x)',
      slow_audio: 'Slower audio (0.75x)',
      replay: 'Heard again',
      hear_again: 'Heard again',
      readaloud: 'Read aloud',
      read_aloud: 'Read aloud',
      switchscan: 'Switch auto-scan',
      aac_scan_used: 'Switch auto-scan',
      biggertext: 'Bigger text',
      highcontrast: 'High contrast',
      readingguide: 'Reading guide',
    };
    function formatQrSupportLabel(key) {
      var raw = String(key || '').trim();
      if (!raw) return '';
      var low = raw.toLowerCase();
      if (Object.prototype.hasOwnProperty.call(QR_SUPPORT_LABELS, low)) return QR_SUPPORT_LABELS[low];
      return raw.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/_/g, ' ');
    }
    var QR_NON_SUPPORT_TELEMETRY = {
      source: true, slow: true, repeats: true, attempted: true, errors: true, accuracy_pct: true,
      substitutions: true, omissions: true, insertions: true, self_corrections: true, told_3s: true, wwr: true,
      level: true, tier: true, b: true, automatic: true, correctslot: true, slot: true,
      ms_after_audio: true, choice_listens: true, replays: true, items_attempted: true, items_correct: true,
    };
    function qrSupportSummaryItems(res) {
      if (!res || typeof res !== 'object') return [];
      var counts = Object.create(null);
      var order = [];
      var addKey = function (k, n) {
        var kl = String(k || '').trim().toLowerCase();
        if (!kl || QR_NON_SUPPORT_TELEMETRY[kl]) return;
        var num = Number(n);
        if (!isFinite(num) || num <= 0) return;
        var label = formatQrSupportLabel(k);
        if (!label) return;
        if (!Object.prototype.hasOwnProperty.call(counts, label)) {
          counts[label] = 0;
          order.push(label);
        }
        counts[label] += num;
      };
      if (res.qrSupports && typeof res.qrSupports === 'object') {
        Object.keys(res.qrSupports).forEach(function (k) { addKey(k, res.qrSupports[k]); });
      }
      if (!order.length && Array.isArray(res.items)) {
        res.items.forEach(function (it) {
          if (!it || !it.supports || typeof it.supports !== 'object') return;
          Object.keys(it.supports).forEach(function (k) { addKey(k, it.supports[k]); });
        });
      }
      var out = order.map(function (label) { return label + ' (' + counts[label] + ')'; });
      if (res.score && Array.isArray(res.score.tools)) {
        res.score.tools.forEach(function (t) {
          var label = formatQrSupportLabel(t);
          if (label && !Object.prototype.hasOwnProperty.call(counts, label)) {
            counts[label] = 1;
            out.push(label);
          }
        });
      }
      return out;
    }

    function detailLinesOf(res) {
      var lines = [];
      var ra = readAlongStatsOf(res);
      if (ra && ra.answers.length) {
        ra.answers.forEach(function (a) {
          lines.push('Page ' + a.page + ' — ' + a.text);
        });
      }
      focusItemsOf(res).forEach(function (it) {
        var label = it.word || ('#' + it.n);
        var kind = !it.correct ? 'Missed' : 'Retry';
        var got = (it.responses || []).filter(Boolean).join(', ');
        var detail = kind + ': ' + label;
        if (got) detail += ' — answered ' + got;
        if (it.target != null && String(it.target) !== '') detail += ' (expected ' + it.target + ')';
        lines.push(detail);
      });
      var supList = qrSupportSummaryItems(res);
      if (supList.length) lines.push('Supports used: ' + supList.join(', '));
      if (res.score && Array.isArray(res.score.flags) && res.score.flags.length) {
        lines.push('Check flags: ' + res.score.flags.join(', '));
      }
      return lines;
    }

    function dedupeIdFor(res) {
      if (res.sessionId) return 'sid:' + res.sessionId;
      var s = res.summary || {};
      return [res.lessonId, res.learnerName || res.learner, res.finishedAt, s.items, s.firstTry, s.missed].join('|');
    }

    // What the code left out to fit, as one sentence, or '' when nothing was (packets_qr_crypto.js compactResult).
    function leftOutLine(res) {
      var lo = res && res.qrLeftOut;
      if (lo && lo.writing) return 'QR summary. The writing did not fit. Add the student’s complete results file for this attempt to read the full response.';
      if (!lo || !lo.level) return '';
      var parts = ['the time on each question'];
      if (lo.noWording > 0) {
        parts.push(lo.missedNoWording > 0
          ? 'the words of ' + lo.noWording + ' question' + (lo.noWording === 1 ? '' : 's') + ' (' + lo.missedNoWording + ' of them missed or tried again)'
          : 'the words of ' + lo.noWording + ' question' + (lo.noWording === 1 ? '' : 's') + ' answered right the first time');
      }
      if (lo.helpsAsTotals) parts.push('which question each help was used on');
      return 'Every question is counted. Left out to fit in one code: ' + parts.join('; ') + '. The student\'s saved results file has all of it.';
    }
    // The results file this page writes for one unlocked code: the rows the student's own file would have, rebuilt
    // from the code, with a check value over those rows. The summary row (outside the check value) says where the
    // file came from and how much was left out, so Add up results can say so and prefer the student's own file.
    function buildCsvEntry(res) {
      var tbl = TH.resultsCsv(res);
      var dig = TH.sha256 ? TH.sha256(tbl.basis) : null;
      var integrity = dig ? { method: 'sha256', value: dig.hex } : null;
      res.integrity = integrity;
      var level = res.qrLeftOut && res.qrLeftOut.level ? res.qrLeftOut.level : 0;
      var lines = tbl.text(integrity).split('\r\n');
      var scObj = res && res.score && typeof res.score === 'object' ? res.score : null;
      var appendScoreExtras = function (line) {
        if (!scObj) return line;
        var pairs = [
          ['estimated_tier', scObj.estimatedTier],
          ['tier_low', scObj.tierLow],
          ['tier_high', scObj.tierHigh],
          ['theta', scObj.theta],
          ['se', scObj.se],
          ['teach_next_tier', scObj.teachNextTier],
          ['teach_next_level', scObj.teachNextLevel],
          ['delivery_mode', scObj.deliveryMode],
          ['audio_failures', scObj.audioFailures],
          ['slow_audio_used', scObj.slowAudioUsed != null ? (scObj.slowAudioUsed ? 1 : 0) : null],
          ['stop_reason', scObj.stopReason],
          ['automatic', scObj.automatic],
        ];
        pairs.forEach(function (pair) {
          var k = pair[0], v = pair[1];
          if (v === undefined || v === null || v === '') return;
          if (line.indexOf('"' + k + '=') >= 0) return;
          var cell = k + '=' + String(v);
          if (/^(?:[\t\r\n\v\f\u00A0\uFEFF ]*[=+\-@|]|[\t\r\n])/.test(cell)) cell = "'" + cell;
          line += ',"' + cell.replace(/"/g, '""') + '"';
        });
        return line;
      };
      for (var i = 0; i < lines.length; i++) {
        if (lines[i].indexOf('"#summary",') === 0) {
          lines[i] += ',"source=sealed_qr","qr_left_out=' + level + '"' + (res.qrLeftOut && res.qrLeftOut.writing ? ',"qr_writing_short=1"' : '');
        } else if (lines[i].indexOf('"#score",') === 0) {
          lines[i] = appendScoreExtras(lines[i]);
        }
      }
      return {
        csvName: tbl.stem + '.csv',
        csvText: lines.join('\r\n'),
      };
    }

    function copyQrPlainText(payload, onCopied, onFail) {
      var execFallback = function () {
        var prevFocus = doc && doc.activeElement;
        var ta = null;
        var ok = false;
        try {
          if (doc.body && typeof doc.execCommand === 'function') {
            ta = doc.createElement('textarea');
            ta.value = payload; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.top = '0'; ta.style.left = '-9999px'; ta.style.opacity = '0';
            doc.body.appendChild(ta); ta.focus(); ta.select();
            ok = doc.execCommand('copy');
          }
        } catch (_) {
        } finally {
          if (ta && ta.parentNode) ta.parentNode.removeChild(ta);
          try { if (prevFocus && prevFocus !== doc.body && typeof prevFocus.focus === 'function') prevFocus.focus(); } catch (_) {}
        }
        if (ok) { onCopied(); return; }
        onFail();
      };
      var _h = root && root.AlloPacketStudioHelpers;
      if (_h && typeof _h.copyTextSafe === 'function') {
        _h.copyTextSafe(payload, doc, root, { onOk: onCopied, onFail: onFail });
        return;
      }
      try {
        if (root.navigator && root.navigator.clipboard && typeof root.navigator.clipboard.writeText === 'function') {
          root.navigator.clipboard.writeText(payload).then(onCopied, execFallback);
        } else {
          execFallback();
        }
      } catch (_) { execFallback(); }
    }

    function copyCollectedCodeNames(btn) {
      var names = [];
      var seen = Object.create(null);
      collected.forEach(function (row) {
        var r = row && row.result;
        var nm = String((r && (r.learnerName || r.learner)) || '').replace(/\s+/g, ' ').trim();
        if (!nm) return;
        var low = nm.toLowerCase();
        if (seen[low]) return;
        seen[low] = true;
        names.push(nm);
      });
      if (!names.length) {
        setStatus(collectStatus, 'No student code names were recorded in the collected results yet.', 'warn');
        return;
      }
      copyQrPlainText(names.join('\n'), function () {
        if (btn) {
          btn.textContent = 'Copied';
          root.setTimeout(function () { btn.textContent = 'Copy scanned code names'; }, 2000);
        }
        setStatus(collectStatus, 'Copied ' + names.length + ' scanned ' + (names.length === 1 ? 'code name' : 'code names') + ' to clipboard.', 'ok');
      }, function () {
        setStatus(collectStatus, 'Could not copy scanned code names on this browser.', 'warn');
      });
    }

    function formatCollectedSummary() {
      if (!collected.length) return '';
      var lines = [];
      lines.push('Sealed QR scan summary \u2014 ' + collected.length + (collected.length === 1 ? ' result' : ' results'));
      var allQrSups = [];
      collected.forEach(function (row, idx) {
        var res = row && row.result ? row.result : {};
        var who = String(res.learnerName || res.learner || '(No name)').replace(/\s+/g, ' ').trim();
        var isCheck = isQrCheckResult(res);
        var fileLabel = res.lessonTitle || res.lessonId || 'File';
        var focus = focusSummary(res);
        var supList = qrSupportSummaryItems(res);
        supList.forEach(function (sp) { if (sp && allQrSups.indexOf(sp) < 0) allQrSups.push(sp); });
        var flagList = (res.score && Array.isArray(res.score.flags) && res.score.flags.length) ? res.score.flags : [];
        lines.push((idx + 1) + '. ' + who + ' \u2014 ' + fileLabel + ' (' + (isCheck ? 'Check' : 'Practice') + '): ' + summarizeResult(res)
          + (focus && focus !== 'None' ? (' | Review: ' + focus) : '')
          + (supList.length ? (' | Supports: ' + supList.join(', ')) : '')
          + (flagList.length ? (' | Check flags: ' + flagList.join(', ')) : ''));
      });
      var qrFamLang = activeQrFamilyLang();
      if (qrFamLang && HANDOFF && typeof HANDOFF.formatFamilySummaryLines === 'function') {
        var qrFamLines = HANDOFF.formatFamilySummaryLines(qrFamLang, { supports: allQrSups });
        if (qrFamLines.length) lines = lines.concat([''], qrFamLines);
      }
      lines.push('Code names only. Unlocked locally in this browser tab without AI.');
      return lines.join('\n');
    }

    function copyCollectedSummary(btn) {
      var payload = formatCollectedSummary();
      if (!payload) return;
      copyQrPlainText(payload, function () {
        if (btn) {
          btn.textContent = 'Copied';
          root.setTimeout(function () { btn.textContent = 'Copy scan summary'; }, 2000);
        }
        setStatus(collectStatus, 'Copied scan summary for ' + collected.length + (collected.length === 1 ? ' result' : ' results') + ' to clipboard.', 'ok');
      }, function () {
        setStatus(collectStatus, 'Could not copy scan summary on this browser.', 'warn');
      });
    }

    var qrDocxPromise = null;
    function ensureQrDocxTools() {
      var existing = root.AlloPacketDocx || root.AlloPacketsDocx || null;
      if (existing && typeof existing.buildProgressReportDocx === 'function') return Promise.resolve(existing);
      if (qrDocxPromise) return qrDocxPromise;
      qrDocxPromise = new Promise(function (resolve) {
        var settled = false, timer = 0, sc = null;
        var finish = function (mod) {
          if (settled) return;
          settled = true;
          if (timer) { try { root.clearTimeout(timer); } catch (_) {} timer = 0; }
          if (!mod) {
            qrDocxPromise = null;
            try { if (sc && sc.parentNode) sc.parentNode.removeChild(sc); } catch (_) {}
          }
          resolve(mod || null);
        };
        try {
          sc = doc.createElement('script');
          sc.src = 'packets_docx.js';
          sc.async = true;
          sc.onload = function () { finish(root.AlloPacketDocx || root.AlloPacketsDocx || null); };
          sc.onerror = function () { finish(null); };
          if (typeof root.setTimeout === 'function') timer = root.setTimeout(function () { finish(null); }, 12000);
          (doc.head || doc.body || doc.documentElement).appendChild(sc);
        } catch (_) {
          finish(null);
        }
      });
      return qrDocxPromise;
    }

    var QR_SHARED_UDL_KEY = 'alloflow-packets-packs-udl/1';
    function readQrSharedUdlDefaults() {
      var empty = { fontFamily: '', pageSize: '', bilingualLang: '' };
      try {
        var rawUdl = root.localStorage && root.localStorage.getItem(QR_SHARED_UDL_KEY);
        if (!rawUdl) return empty;
        var _h = root && root.AlloPacketStudioHelpers;
        var parsedUdl = _h && typeof _h.safeJsonParse === 'function'
          ? _h.safeJsonParse(rawUdl, { fallback: null })
          : JSON.parse(rawUdl, function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
        if (!parsedUdl || typeof parsedUdl !== 'object' || Array.isArray(parsedUdl)) return empty;
        var ff = typeof parsedUdl.fontFamily === 'string' ? parsedUdl.fontFamily.trim().toLowerCase() : '';
        var ps = typeof parsedUdl.pageSize === 'string' ? parsedUdl.pageSize.trim().toLowerCase() : '';
        var bi = typeof parsedUdl.bilingualLang === 'string' ? parsedUdl.bilingualLang.trim().toLowerCase() : '';
        return {
          fontFamily: (ff === 'arial' || ff === 'lexend' || ff === 'atkinson' || ff === 'opendyslexic' || ff === 'andika') ? ff : '',
          pageSize: (ps === 'a4' || ps === 'letter') ? ps : '',
          bilingualLang: bi,
        };
      } catch (_) {
        return empty;
      }
    }
    var QR_FAMILY_LANGS = [
      ['', 'Family note: English only'],
      ['es', 'Family note: Spanish / Espa\u00f1ol'],
      ['fr', 'Family note: French / Fran\u00e7ais'],
      ['zh', 'Family note: Chinese / \u4e2d\u6587'],
      ['ar', 'Family note: Arabic / \u0627\u0644\u0639\u0631\u0628\u064a\u0629'],
      ['vi', 'Family note: Vietnamese / Ti\u1ebfng Vi\u1ec7t'],
      ['pt', 'Family note: Portuguese / Portugu\u00eas'],
      ['so', 'Family note: Somali / Soomaali'],
      ['ht', 'Family note: Haitian Creole / Krey\u00f2l Ayisyen'],
      ['sw', 'Family note: Swahili / Kiswahili'],
      ['fa', 'Family note: Farsi / \u0641\u0627\u0631\u0633\u06cc'],
      ['ln', 'Family note: Lingala / Ling\u00e1la'],
      ['rw', 'Family note: Kinyarwanda / Ikinyarwanda'],
      ['rn', 'Family note: Kirundi / Ikirundi'],
      ['ps', 'Family note: Pashto / \u067e\u069a\u062a\u0648'],
      ['uk', 'Family note: Ukrainian / \u0423\u043a\u0440\u0430\u0457\u043d\u0441\u044c\u043a\u0430'],
      ['ru', 'Family note: Russian / \u0420\u0443\u0441\u0441\u043a\u0438\u0439'],
      ['hi', 'Family note: Hindi / \u0939\u093f\u0928\u094d\u0926\u0940'],
      ['bn', 'Family note: Bengali / \u09ac\u09be\u0982\u09b2\u09be'],
      ['ur', 'Family note: Urdu / \u0627\u0631\u062f\u0648'],
      ['ne', 'Family note: Nepali / \u0928\u0947\u092a\u093e\u0932\u0940'],
      ['ko', 'Family note: Korean / \ud55c\uad6d\uc5b4'],
      ['tl', 'Family note: Tagalog / Filipino'],
    ];

    function activeQrFamilyLang() {
      var sel = $('f-qr-family-lang');
      return sel && sel.value ? String(sel.value).trim().toLowerCase() : '';
    }

    function buildQrScanReportDocxModel() {
      if (!collected.length) return null;
      var todayIso = localTodayIso();
      var familyLang = activeQrFamilyLang();
      var checks = 0;
      var rows = [];
      var focusByLearner = Object.create(null);
      var learnerOrder = [];
      var minDate = '';
      var maxDate = '';
      collected.forEach(function (row) {
        var res = row && row.result ? row.result : {};
        var who = String(res.learnerName || res.learner || '(No name)').replace(/\s+/g, ' ').trim();
        var isCheck = isQrCheckResult(res);
        if (isCheck) checks++;
        var fileLabel = res.lessonTitle || res.lessonId || 'File';
        var focus = focusSummary(res);
        var focusItems = focusItemsOf(res);
        var supList = qrSupportSummaryItems(res);
        var flagList = (res.score && Array.isArray(res.score.flags) && res.score.flags.length) ? res.score.flags.slice() : [];
        var dt = String(res.finishedLocal || res.startedLocal || '').slice(0, 10) || todayIso;
        if (/^\d{4}-\d{2}-\d{2}$/.test(dt)) {
          if (!minDate || dt < minDate) minDate = dt;
          if (!maxDate || dt > maxDate) maxDate = dt;
        }
        var rowNotes = [];
        if (focus && focus !== 'None') rowNotes.push('Review: ' + focus);
        if (flagList.length) rowNotes.push('Check flags: ' + flagList.join(', '));
        if (row && row.truncated) rowNotes.push('Compact QR payload (some item details omitted to fit QR)');
        rows.push({
          learner: who,
          title: fileLabel,
          activity: isCheck ? 'Check' : 'Practice',
          date: dt,
          scoreText: summarizeResult(res),
          supports: supList,
          flags: flagList,
          notes: rowNotes,
        });
        var lk = who.toLowerCase();
        if (!focusByLearner[lk]) {
          focusByLearner[lk] = { learner: who, missedItems: [], supports: [], notes: [] };
          learnerOrder.push(lk);
        }
        var bucket = focusByLearner[lk];
        focusItems.forEach(function (fi) {
          var label = (fi && (fi.word || fi.target)) ? String(fi.word || fi.target).trim() : (fi && fi.n ? ('#' + fi.n) : '');
          if (!label) return;
          var entry = !fi.correct ? (label + ' (missed)') : (label + ' (retry)');
          if (bucket.missedItems.indexOf(entry) < 0 && bucket.missedItems.length < 12) bucket.missedItems.push(entry);
        });
        supList.forEach(function (sp) {
          if (sp && bucket.supports.indexOf(sp) < 0) bucket.supports.push(sp);
        });
        if (flagList.length) {
          var flNote = 'Check flags: ' + flagList.join(', ');
          if (bucket.notes.indexOf(flNote) < 0) bucket.notes.push(flNote);
        }
      });
      var practices = collected.length - checks;
      var mix = [];
      if (practices) mix.push(practices + ' Practice');
      if (checks) mix.push(checks + (checks === 1 ? ' Check' : ' Checks'));
      var studentFocus = learnerOrder.map(function (lk) {
        var b = focusByLearner[lk];
        return {
          learner: b.learner,
          missedItems: b.missedItems,
          supports: b.supports,
          notes: b.notes.join(' '),
        };
      }).filter(function (sf) {
        return sf.missedItems.length || sf.supports.length || sf.notes;
      });
      var spanDate = (minDate && maxDate) ? (minDate === maxDate ? minDate : (minDate + ' to ' + maxDate)) : todayIso;
      return {
        title: 'Sealed QR Class Scan Summary',
        subtitle: collected.length + (collected.length === 1 ? ' result' : ' results')
          + (mix.length ? (' (' + mix.join(', ') + ')') : '')
          + '. Code names only; unlocked locally without AI.',
        generatedDate: todayIso,
        dateRange: spanDate,
        familyLang: familyLang,
        rows: rows,
        studentFocus: studentFocus,
        summary: {
          students: learnerOrder.length,
          files: collected.length,
          dateRange: spanDate,
        },
        notesPrompt: true,
        credits: ['Code names only. Unlocked locally in this browser tab without AI.'],
      };
    }

    function downloadCollectedDocx(btn) {
      if (!collected.length) {
        setStatus(collectStatus, 'Scan or unlock at least one sealed QR code first.', 'warn');
        return Promise.resolve(false);
      }
      var model = buildQrScanReportDocxModel();
      if (!model) return Promise.resolve(false);
      if (btn) btn.disabled = true;
      setStatus(collectStatus, 'Preparing Word scan report (.docx)...', '');
      return ensureQrDocxTools().then(function (docxLib) {
        if (!docxLib || typeof docxLib.buildProgressReportDocx !== 'function' || !root.AlloPacketZip) {
          setStatus(collectStatus, 'Could not load the Word report builder. Try Copy scan summary or Download results (.zip) instead.', 'warn');
          return false;
        }
        var fname = 'sealed-qr-scan-report__' + model.generatedDate + '.docx';
        var qrUdl = readQrSharedUdlDefaults();
        var res = docxLib.buildProgressReportDocx(model, {
          zip: root.AlloPacketZip,
          filename: fname,
          familyLang: model.familyLang,
          fontFamily: qrUdl.fontFamily || undefined,
          pageSize: qrUdl.pageSize || undefined,
        });
        if (typeof docxLib.downloadDocx === 'function' && docxLib.downloadDocx(res, root, doc)) {
          setStatus(collectStatus, 'Downloaded ' + res.filename + ' (' + collected.length + (collected.length === 1 ? ' result' : ' results') + ').', 'ok');
          return true;
        }
        setStatus(collectStatus, 'This browser could not save the Word report.', 'warn');
        return false;
      }).catch(function () {
        setStatus(collectStatus, 'Could not create the Word scan report.', 'warn');
        return false;
      }).then(function (ok) {
        if (btn) btn.disabled = false;
        return ok;
      });
    }

    function buildQrStudentConferenceModels() {
      var classModel = buildQrScanReportDocxModel();
      if (!classModel || !Array.isArray(classModel.rows) || !classModel.rows.length) return [];
      var byKey = Object.create(null);
      var order = [];
      classModel.rows.forEach(function (r) {
        var who = String((r && r.learner) || '(No name)').trim();
        var k = who.toLowerCase();
        if (!byKey[k]) {
          byKey[k] = { learner: who, rows: [] };
          order.push(k);
        }
        byKey[k].rows.push(r);
      });
      var focusMap = Object.create(null);
      (classModel.studentFocus || []).forEach(function (sf) {
        if (sf && sf.learner) focusMap[String(sf.learner).trim().toLowerCase()] = sf;
      });
      return order.map(function (k) {
        var bucket = byKey[k];
        var who = bucket.learner;
        var sf = focusMap[k] || null;
        var checks = bucket.rows.filter(function (r) { return r && r.activity === 'Check'; }).length;
        var practices = bucket.rows.length - checks;
        var mix = [];
        if (practices) mix.push(practices + ' Practice');
        if (checks) mix.push(checks + (checks === 1 ? ' Check' : ' Checks'));
        return {
          title: who + ' \u2014 Sealed QR Conference Handout',
          subtitle: bucket.rows.length + (bucket.rows.length === 1 ? ' result' : ' results')
            + (mix.length ? (' (' + mix.join(', ') + ')') : '')
            + '. Code names only; unlocked locally without AI.',
          singleStudent: true,
          studentName: who,
          learner: who,
          generatedDate: classModel.generatedDate,
          conferenceDate: classModel.generatedDate,
          dateRange: classModel.dateRange,
          familyLang: classModel.familyLang,
          rows: bucket.rows,
          studentFocus: sf ? [sf] : [],
          summary: {
            students: 1,
            files: bucket.rows.length,
            dateRange: classModel.dateRange,
          },
          notesPrompt: true,
          credits: classModel.credits,
        };
      });
    }

    function downloadCollectedStudentHandoutsZip(btn) {
      if (!collected.length) {
        setStatus(collectStatus, 'Scan or unlock at least one sealed QR code first.', 'warn');
        return Promise.resolve(false);
      }
      var studentModels = buildQrStudentConferenceModels();
      if (!studentModels.length) return Promise.resolve(false);
      if (btn) btn.disabled = true;
      setStatus(collectStatus, 'Preparing student conference handouts (.zip)...', '');
      return ensureQrDocxTools().then(function (docxLib) {
        if (!docxLib || typeof docxLib.buildProgressReportDocx !== 'function' || !ZIP || typeof ZIP.create !== 'function') {
          setStatus(collectStatus, 'Could not load the Word report builder. Try Download results (.zip) instead.', 'warn');
          return false;
        }
        var zip = ZIP.create();
        var entries = [];
        var todayIso = studentModels[0].generatedDate || localTodayIso();
        var qrUdl = readQrSharedUdlDefaults();
        studentModels.forEach(function (sm, idx) {
          var num = (idx + 1 < 10 ? '0' : '') + String(idx + 1);
          var slugWho = String(sm.studentName || 'student').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || ('student-' + (idx + 1));
          var entryName = num + '-' + slugWho + '-conference.docx';
          var res = docxLib.buildProgressReportDocx(sm, {
            zip: ZIP,
            singleStudent: true,
            filename: entryName,
            familyLang: sm.familyLang,
            fontFamily: qrUdl.fontFamily || undefined,
            pageSize: qrUdl.pageSize || undefined,
          });
          if (res && res.bytes) {
            zip.add(entryName, res.bytes);
            entries.push(entryName);
          }
        });
        if (!entries.length) {
          setStatus(collectStatus, 'Could not create student conference handouts.', 'warn');
          return false;
        }
        var readmeLines = [
          'AlloFlow — Sealed QR Student Conference Handouts',
          'Generated: ' + todayIso,
          'Students included: ' + entries.length,
          studentModels[0].familyLang ? ('Family note language: ' + studentModels[0].familyLang) : 'Family note language: English only',
          '',
          'Included files:',
        ].concat(entries.map(function (name) { return '- ' + name; }), ['', 'Code names only. Unlocked locally in this browser tab without AI.', '']);
        var enc = typeof root.TextEncoder === 'function' ? new root.TextEncoder() : null;
        var readmeText = readmeLines.join('\r\n');
        zip.add('00-README.txt', enc ? enc.encode(readmeText) : readmeText);
        var zname = 'sealed-qr-conference-handouts__' + todayIso + '.zip';
        downloadBlob(zname, zip.finish(), 'application/zip');
        setStatus(collectStatus, 'Downloaded ' + zname + ' (' + entries.length + (entries.length === 1 ? ' student handout' : ' student handouts') + ').', 'ok');
        return true;
      }).catch(function () {
        setStatus(collectStatus, 'Could not create student conference handouts (.zip).', 'warn');
        return false;
      }).then(function (ok) {
        if (btn) btn.disabled = false;
        return ok;
      });
    }

    function mountCopyCollectedNamesButton() {
      if (!collectedWrap) return;
      var actions = collectedWrap.querySelector('.qr-collected-head .qr-actions');
      var clearBtn = $('clear-collected');
      if (!actions) return;
      if (!$('copy-collected-names')) {
        var btn = makeEl('button', {
          type: 'button',
          id: 'copy-collected-names',
          class: 'btn',
          'data-copy-collected-names': '1',
          on: { click: function () { copyCollectedCodeNames(btn); } },
          text: 'Copy scanned code names',
        });
        if (clearBtn && clearBtn.parentNode === actions) actions.insertBefore(btn, clearBtn);
        else actions.appendChild(btn);
      }
      if (!$('copy-collected-summary')) {
        var sumBtn = makeEl('button', {
          type: 'button',
          id: 'copy-collected-summary',
          class: 'btn',
          'data-copy-collected-summary': '1',
          on: { click: function () { copyCollectedSummary(sumBtn); } },
          text: 'Copy scan summary',
        });
        if (clearBtn && clearBtn.parentNode === actions) actions.insertBefore(sumBtn, clearBtn);
        else actions.appendChild(sumBtn);
      }
      if (!$('f-qr-family-lang')) {
        var langSel = makeEl('select', {
          id: 'f-qr-family-lang',
          class: 'btn',
          'aria-label': 'Family note language for Word scan report',
          'data-qr-family-lang': '1',
        });
        langSel.style.maxWidth = '100%';
        langSel.style.minWidth = '0';
        langSel.style.boxSizing = 'border-box';
        QR_FAMILY_LANGS.forEach(function (pair) {
          langSel.appendChild(makeEl('option', { value: pair[0], text: pair[1] }));
        });
        var seedUdl = readQrSharedUdlDefaults();
        if (seedUdl.bilingualLang && QR_FAMILY_LANGS.some(function (p) { return p[0] === seedUdl.bilingualLang; })) {
          langSel.value = seedUdl.bilingualLang;
        }
        if (clearBtn && clearBtn.parentNode === actions) actions.insertBefore(langSel, clearBtn);
        else actions.appendChild(langSel);
      }
      if (!$('download-docx')) {
        var docxBtn = makeEl('button', {
          type: 'button',
          id: 'download-docx',
          class: 'btn',
          'data-download-qr-docx': '1',
          on: { click: function () { downloadCollectedDocx(docxBtn); } },
          text: 'Word scan report (.docx)',
        });
        if (clearBtn && clearBtn.parentNode === actions) actions.insertBefore(docxBtn, clearBtn);
        else actions.appendChild(docxBtn);
      }
      if (!$('download-qr-student-handouts')) {
        var zipBtn = makeEl('button', {
          type: 'button',
          id: 'download-qr-student-handouts',
          class: 'btn',
          'data-download-qr-student-handouts': '1',
          on: { click: function () { downloadCollectedStudentHandoutsZip(zipBtn); } },
          text: 'Conference handouts (.zip)',
        });
        if (clearBtn && clearBtn.parentNode === actions) actions.insertBefore(zipBtn, clearBtn);
        else actions.appendChild(zipBtn);
      }
      if (!$('send-qr-sheets') && HANDOFF && typeof HANDOFF.redirect === 'function') {
        var sheetsBtn = makeEl('button', {
          type: 'button',
          id: 'send-qr-sheets',
          class: 'btn',
          'data-send-qr-sheets': '1',
          on: { click: function () { sendCollectedSummaryToDrive(); } },
          text: 'Send summary to Google Sheets',
        });
        if (clearBtn && clearBtn.parentNode === actions) actions.insertBefore(sheetsBtn, clearBtn);
        else actions.appendChild(sheetsBtn);
      }
    }

    function qrCsvEsc(val) {
      var s = val == null ? '' : String(val);
      if (/^(?:[\t\r\n\v\f\u00A0\uFEFF ]*[=+\-@|]|[\t\r\n])/.test(s)) s = "'" + s;
      return '"' + s.replace(/"/g, '""') + '"';
    }

    function buildCollectedSummaryCsv() {
      var header = ['student', 'packet', 'kind', 'summary', 'finished_at'].map(qrCsvEsc).join(',');
      var lines = [header];
      collected.forEach(function (row) {
        var r = (row && row.result) || {};
        var student = r.learnerName || r.learner || '';
        var packet = r.lessonTitle || r.lessonId || (r.packet && r.packet.id) || '';
        var kind = isQrCheckResult(r) ? 'check' : 'practice';
        var summary = summarizeResult(r);
        var finished = r.finishedLocal || r.finishedAt || '';
        lines.push([student, packet, kind, summary, finished].map(qrCsvEsc).join(','));
      });
      return '\uFEFF' + lines.join('\r\n') + '\r\n';
    }

    function sendCollectedSummaryToDrive() {
      if (!collected.length) return;
      if (!HANDOFF || typeof HANDOFF.redirect !== 'function') {
        setStatus(collectStatus, 'Press Download results (.zip) and upload the CSV files on Send to Google Drive.', 'warn');
        return;
      }
      var csvText = buildCollectedSummaryCsv();
      var enc = typeof root.TextEncoder === 'function' ? new root.TextEncoder() : null;
      if (!enc) {
        setStatus(collectStatus, 'Press Download results (.zip) instead.', 'warn');
        return;
      }
      var today = localTodayIso();
      var bytes = enc.encode(csvText);
      resultsExported = true;
      HANDOFF.redirect(
        { name: 'sealed-qr-summary__' + today + '.csv', bytes: bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) },
        'packets-drive.html',
        '#deliver-file'
      ).catch(function () {
        setStatus(collectStatus, 'Could not hand off to Send to Google Drive. Use Download results (.zip) instead.', 'warn');
      });
    }

    var ROSTER_HEADER_RE = /^(?:student|student_name|student_code|learner|learner_code|code|code_name|codename|anonymous_code|alias|name|real_name|first_name|id|sis_id)$/i;
    var ROSTER_CODENAME_COL_RE = /^(?:codename|anonymous_code|student_code|code_name|code|learner_code|alias)$/i;
    var MAX_ROSTER_CHECKOFF = 150;

    function normalizeRosterName(raw) {
      return String(raw || '').replace(/\s+/g, ' ').trim();
    }

    function splitRosterRow(line, delim) {
      var src = String(line || '');
      if (delim === '\t') {
        return src.split('\t').map(function (c) { return String(c || '').replace(/^"+|"+$/g, '').trim(); });
      }
      var cols = [];
      var cur = '';
      var inQuotes = false;
      for (var i = 0; i < src.length; i++) {
        var ch = src.charAt(i);
        if (inQuotes) {
          if (ch === '"') {
            if (i + 1 < src.length && src.charAt(i + 1) === '"') { cur += '"'; i += 1; }
            else { inQuotes = false; }
          } else {
            cur += ch;
          }
        } else if (ch === '"') {
          inQuotes = true;
        } else if (ch === ',') {
          cols.push(cur.trim());
          cur = '';
        } else {
          cur += ch;
        }
      }
      cols.push(cur.trim());
      return cols;
    }

    function normalizeRosterHeaderKey(raw) {
      return String(raw == null ? '' : raw)
        .replace(/^\uFEFF/, '')
        .replace(/^"+|"+$/g, '')
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_+|_+$/g, '');
    }

    function parseRosterCheckoffList(rawText) {
      var seen = Object.create(null);
      var out = [];
      var codeColIdx = 0;
      var sawFirstLine = false;
      String(rawText || '').replace(/^\uFEFF/, '').split(/\r?\n/).forEach(function (rawLine) {
        var line = String(rawLine || '').trim();
        if (!line) return;
        var delim = line.indexOf('\t') >= 0 ? '\t' : (line.indexOf(',') >= 0 ? ',' : '');
        var cols = delim ? splitRosterRow(line, delim) : [line];
        if (!sawFirstLine) {
          sawFirstLine = true;
          var detectedNamedIdx = -1;
          for (var ci = 0; ci < cols.length; ci++) {
            if (ROSTER_CODENAME_COL_RE.test(normalizeRosterHeaderKey(cols[ci]))) {
              detectedNamedIdx = ci;
              break;
            }
          }
          if (detectedNamedIdx >= 0) {
            codeColIdx = detectedNamedIdx;
            return;
          }
          var firstNorm = normalizeRosterHeaderKey(cols[0]);
          if (ROSTER_HEADER_RE.test(firstNorm)) return;
        }
        var picked = (codeColIdx < cols.length) ? cols[codeColIdx] : cols[0];
        var unquoted = normalizeRosterName(String(picked || '').replace(/^"+|"+$/g, '').replace(/^'(?=[=+\-@|])/, ''));
        if (!unquoted) return;
        var key = unquoted.toLowerCase();
        if (seen[key] || out.length >= MAX_ROSTER_CHECKOFF) return;
        seen[key] = true;
        out.push(unquoted.slice(0, 48));
      });
      return out;
    }

    function updateRosterCheckoff(shouldAnnounce) {
      if (!rosterInput || !rosterSummary || !rosterMissing || !rosterScanned) return;
      var roster = parseRosterCheckoffList(rosterInput.value);
      clearNode(rosterMissing);
      clearNode(rosterScanned);
      if (!roster.length) {
        lastMissingRosterCodes = [];
        if (rosterCopyMissingBtn) rosterCopyMissingBtn.disabled = true;
        rosterSummary.hidden = true;
        rosterSummary.textContent = '';
        rosterSummary.className = 'qr-status';
        rosterMissing.hidden = true;
        rosterScanned.hidden = true;
        return;
      }
      var scannedKeys = Object.create(null);
      collected.forEach(function (row) {
        var r = row && row.result;
        var nm = normalizeRosterName((r && (r.learnerName || r.learner)) || '');
        if (nm) scannedKeys[nm.toLowerCase()] = true;
      });
      var matched = [];
      var missing = [];
      roster.forEach(function (code) {
        if (scannedKeys[code.toLowerCase()]) matched.push(code);
        else missing.push(code);
      });
      lastMissingRosterCodes = missing.slice();
      if (rosterCopyMissingBtn) rosterCopyMissingBtn.disabled = !missing.length;
      var summaryText = matched.length + ' / ' + roster.length + ' scanned \u00b7 '
        + (missing.length === 0 ? 'All students checked off!' : (missing.length + ' missing'));
      rosterSummary.hidden = false;
      rosterSummary.textContent = summaryText;
      rosterSummary.className = 'qr-status' + (missing.length === 0 ? ' qr-status-ok' : '');

      if (missing.length) {
        rosterMissing.hidden = false;
        rosterMissing.appendChild(makeEl('li', {}, [makeEl('strong', { text: 'Missing:' })]));
        missing.forEach(function (code) {
          rosterMissing.appendChild(makeEl('li', {}, [makeEl('span', { class: 'qr-tag qr-tag-warn', 'data-roster-missing': code, text: code })]));
        });
      } else {
        rosterMissing.hidden = true;
      }

      if (matched.length) {
        rosterScanned.hidden = false;
        rosterScanned.appendChild(makeEl('li', {}, [makeEl('strong', { text: 'Scanned:' })]));
        matched.forEach(function (code) {
          rosterScanned.appendChild(makeEl('li', {}, [makeEl('span', { class: 'qr-tag', 'data-roster-scanned': code, text: '\u2713 ' + code })]));
        });
      } else {
        rosterScanned.hidden = true;
      }

      if (shouldAnnounce) {
        announce('Roster check-off: ' + summaryText);
      }
    }

    if (rosterInput) {
      rosterInput.addEventListener('input', function () {
        updateRosterCheckoff(false);
      });
    }
    if (rosterImportBtn && rosterFileInput && rosterInput) {
      rosterImportBtn.addEventListener('click', function () {
        rosterFileInput.value = '';
        rosterFileInput.click();
      });
      rosterFileInput.addEventListener('change', function () {
        var file = rosterFileInput.files && rosterFileInput.files[0];
        if (!file) return;
        readAsText(file).then(function (text) {
          var codes = parseRosterCheckoffList(text);
          rosterInput.value = codes.join('\n');
          updateRosterCheckoff(false);
          if (codes.length) {
            setStatus(collectStatus, 'Loaded ' + codes.length + ' student code name' + (codes.length === 1 ? '' : 's') + ' into roster check-off (tab memory only, never saved).', 'ok');
          } else {
            setStatus(collectStatus, 'No student code names were found in ' + file.name + '.', 'warn');
          }
          rosterFileInput.value = '';
        }, function () {
          setStatus(collectStatus, 'Could not read that roster file.', 'warn');
          rosterFileInput.value = '';
        });
      });
    }
    if (rosterCopyMissingBtn) {
      rosterCopyMissingBtn.addEventListener('click', function () {
        if (!lastMissingRosterCodes.length) {
          setStatus(collectStatus, 'No missing students left to copy.', '');
          return;
        }
        var count = lastMissingRosterCodes.length;
        copyQrPlainText(lastMissingRosterCodes.join('\n'), function () {
          rosterCopyMissingBtn.textContent = 'Copied';
          root.setTimeout(function () { rosterCopyMissingBtn.textContent = 'Copy missing'; }, 2000);
          setStatus(collectStatus, 'Copied ' + count + ' missing student code name' + (count === 1 ? '' : 's') + ' to clipboard.', 'ok');
        }, function () {
          setStatus(collectStatus, 'Could not copy missing code names on this browser.', 'warn');
        });
      });
    }
    if (rosterClearBtn && rosterInput) {
      rosterClearBtn.addEventListener('click', function () {
        rosterInput.value = '';
        updateRosterCheckoff(false);
        announce('Cleared class roster check-off from this tab.');
        try { rosterInput.focus(); } catch (_) {}
      });
    }

    function renderCollected() {
      saveCollectedSession();
      clearNode(collectedBody);
      mountCopyCollectedNamesButton();
      if (!collected.length) {
        collectedWrap.hidden = true;
        collectedCount.textContent = '';
        updateRosterCheckoff(false);
        return;
      }
      collectedWrap.hidden = false;
      var checks = collected.filter(function (c) { return isQrCheckResult(c && c.result); }).length;
      var practices = collected.length - checks;
      var mix = [];
      if (practices) mix.push(practices + ' Practice');
      if (checks) mix.push(checks + (checks === 1 ? ' Check' : ' Checks'));
      var last = collected[collected.length - 1].result;
      collectedCount.textContent = collected.length + ' collected' + (mix.length ? ' · ' + mix.join(', ') : '') + ' · Last added: ' + (last.learnerName || last.learner || '(No name)');

      collected.forEach(function (row, idx) {
        var res = row.result;
        var isCheck = isQrCheckResult(res);
        var packetCell = makeEl('td', {}, [
          makeEl('span', { text: res.lessonTitle || res.lessonId || 'File' }),
          row.truncated ? makeEl('div', {}, [makeEl('span', { class: 'qr-trim-tag', 'data-cvd-cue': 'trimmed', text: 'Some details did not fit' })]) : null,
        ]);
        var detailLines = detailLinesOf(res);
        if (leftOutLine(res)) detailLines.push(leftOutLine(res));
        var rowSupList = qrSupportSummaryItems(res);
        var rowDiLinks = qrLiteracyDiLinks(res);
        var focusCell = makeEl('td', {}, [
          makeEl('span', { text: focusSummary(res) }),
          rowSupList.length ? makeEl('div', { class: 'qr-row-supports hint', 'data-qr-row-supports': '1', text: 'Supports: ' + rowSupList.join(', ') }) : null,
          rowDiLinks.length ? makeEl('div', { class: 'qr-row-di no-print', 'data-qr-di-links': '1' }, rowDiLinks.map(function (dl) {
            var attrs = {
              class: 'btn btn-small',
              href: dl.href,
              target: '_blank',
              rel: 'noopener',
              text: dl.label,
            };
            attrs[dl.attr] = '1';
            return makeEl('a', attrs);
          })) : null,
          detailLines.length ? makeEl('details', { class: 'qr-row-details' }, [
            makeEl('summary', { text: 'Details (' + detailLines.length + ')' }),
            makeEl('ul', { class: 'qr-row-detail-list' }, detailLines.map(function (ln) { return makeEl('li', { text: ln }); })),
          ]) : null,
        ]);
        var isJsonRow = /\.json$/i.test(String(row.csvName || ''));
        var csvBtn = makeEl('button', {
          type: 'button',
          class: 'btn btn-small',
          'data-csv-row': String(idx),
          on: { click: function () {
            downloadBlob(row.csvName, row.csvText, isJsonRow ? 'application/json;charset=utf-8' : 'text/csv;charset=utf-8');
            setStatus(collectStatus, 'Downloaded ' + row.csvName + '.', 'ok');
          } },
          text: isJsonRow ? 'JSON' : 'CSV',
        });
        var removeBtn = makeEl('button', {
          type: 'button',
          class: 'btn btn-small',
          'data-remove-row': String(idx),
          on: { click: function () {
            collected.splice(idx, 1);
            renderCollected();
            setStatus(collectStatus, 'Removed result for ' + (res.learnerName || 'student') + '.', '');
          } },
          text: 'Remove',
        });
        var timeMs = isCheck && res.score ? (Number(res.score.elapsedS) || 0) * 1000 : (Number(res.activeMs) || Number(res.durationMs) || 0);
        var rowCue = isCheck ? 'check' : 'practice';
        collectedBody.appendChild(makeEl('tr', { 'data-collected-row': row.id, 'data-cvd-cue': rowCue, 'data-qr-row-cue': rowCue }, [
          makeEl('th', { scope: 'row' }, [
            makeEl('span', { text: res.learnerName || res.learner || '(No name)' }),
            row.dups ? makeEl('span', { class: 'qr-dup-tag', 'data-dup-tag': '1', 'data-cvd-cue': 'duplicate', text: 'Scanned again' + (row.dups > 1 ? ' (' + (row.dups + 1) + ' times)' : '') + ', counted once' }) : null,
          ]),
          packetCell,
          makeEl('td', { 'data-cvd-cue': rowCue, text: isCheck ? 'Check' : 'Practice' }),
          makeEl('td', { text: summarizeResult(res) }),
          focusCell,
          makeEl('td', { text: formatDuration(timeMs) }),
          makeEl('td', {}, [makeEl('div', { class: 'qr-row-actions' }, [csvBtn, removeBtn])]),
        ]));
      });
      updateRosterCheckoff(false);
    }

    if (unlockShowBtn && unlockPwInput) {
      unlockShowBtn.addEventListener('click', function () {
        var show = unlockPwInput.type === 'password';
        unlockPwInput.type = show ? 'text' : 'password';
        unlockShowBtn.textContent = show ? 'Hide' : 'Show';
        unlockShowBtn.setAttribute('aria-pressed', show ? 'true' : 'false');
      });
    }
    if (unlockPwInput) {
      unlockPwInput.addEventListener('input', function () {
        if (!String(unlockPwInput.value || '').trim()) clearPwKeyCache();
      });
    }
    function typedPassword() {
      return unlockPwInput ? String(unlockPwInput.value || '') : '';
    }
    function hasUsablePassword() {
      return typeof Q.checkPassword === 'function' && Q.checkPassword(typedPassword()).ok;
    }
    function hasUsableKey() {
      return !!(activeKey && !activeKey.readOnly && activeKey.secretKey);
    }
    // True for a code made with a QR password (AFPK2 files); false for an older code opened with a teacher key file.
    function isReadableCode(forms) {
      if (typeof Q.peekSealed !== 'function') return true;
      for (var i = 0; i < forms.length; i++) { var p = Q.peekSealed(forms[i]); if (p && p.ok) return true; }
      return false;
    }
    function isPasswordCode(forms) {
      if (typeof Q.peekSealed !== 'function') return false;
      for (var i = 0; i < forms.length; i++) {
        var p = Q.peekSealed(forms[i]);
        if (p && p.ok) return !!p.password;
      }
      return false;
    }
    function unlockMessage(unlocked) {
      if (unlocked.reason === 'wrong_password') {
        return 'That password doesn\'t open this QR code. Check it is the QR password you picked when you made this file (capital letters do not matter).';
      } else if (unlocked.reason === 'wrong_key') {
        return 'Wrong teacher key: this QR was sealed for Key ID ' + unlocked.expectedFingerprint + ', but your active key is ' + (activeKey ? activeKey.fingerprint : 'none') + '. Load the matching private key file under Advanced key-file unlock.';
      } else if (unlocked.reason === 'tampered') {
        return 'Could not unlock this code: it was changed or cut short. Ask the student to show the QR code again.';
      } else if (unlocked.reason === 'old_condensed') {
        return 'This code comes from a file made before November 23, 2026, and it does not hold every question, so no right score can be counted from it. Ask the student for the saved results file, or attach your key to the file again and give out the new copy.';
      } else if (unlocked.reason === 'damaged') {
        return 'This code could not be read: it may be cut short or damaged. Scan it again, or paste the whole code.';
      } else if (unlocked.reason === 'version') {
        return 'This code was made by a newer version of AlloFlow than this page. Load this page again to get the newest version.';
      } else if (unlocked.reason === 'error') {
        return 'This browser could not open the code just now. Try again, or paste the code.';
      }
      return 'This is not an AlloFlow sealed QR code (expected text starting with AFQR1:).';
    }
    // Tries each form of one code with the QR password, in turn.
    function unlockFormsWithPassword(forms, pw) {
      var i = 0;
      var next = function () {
        return Q.unsealWithPassword(forms[i], pw, pwKeyCache).then(function (unlocked) {
          i++;
          if (unlocked.ok || unlocked.reason === 'wrong_password' || unlocked.reason === 'old_condensed' || i >= forms.length) return unlocked;
          return next();
        });
      };
      return next().then(null, function () { return { ok: false, reason: 'error' }; });
    }

    // Each code found in pasted text, as the forms to try in turn: first with the white space inside it taken out (a
    // code wrapped over several lines), then as far as its first white space (a code followed by other words).
    function extractCodes(rawText) {
      var text = String(rawText || '').trim();
      if (!text) return [];
      var parts = text.split(/(?=AFQR1:)/i).filter(function (part) { return /^AFQR1:/i.test(part); });
      if (!parts.length) return [[text]];
      return parts.map(function (part) {
        var joined = /^AFQR1:[A-Za-z2-7=\-]+/i.exec(part.replace(/\s+/g, ''));
        var first = /^AFQR1:[A-Za-z2-7=\-]+/i.exec(part);
        var forms = [];
        if (joined) forms.push(joined[0]);
        if (first && forms.indexOf(first[0]) < 0) forms.push(first[0]);
        return forms.length ? forms : [part];
      });
    }

    function addUnlocked(unlocked, stats) {
      if (!unlocked.ok) {
        if (!stats.firstError) stats.firstError = unlockMessage(unlocked);
        return;
      }
      var res = unlocked.result;
      var id = dedupeIdFor(res);
      var existing = null;
      collected.forEach(function (c) { if (c.id === id) existing = c; });
      if (existing) {
        // 2026-11-29: a student scanned again is flagged on the list, never counted twice.
        existing.dups = (existing.dups || 0) + 1;
        stats.duplicates++;
        stats.lastDup = res;
        return;
      }
      var csv = buildCsvEntry(res);
      collected.push({ id: id, result: res, truncated: !!unlocked.truncated, csvName: csv.csvName, csvText: csv.csvText, dups: 0 });
      lastClearedCollected = null;
      syncUndoClearButton();
      resultsExported = false;
      stats.added++;
      stats.lastAdded = res;
    }

    function finishIngest(stats, fromCamera) {
      renderCollected();
      var added = stats.added, duplicates = stats.duplicates, lastAdded = stats.lastAdded, firstError = stats.firstError;
      var dupName = stats.lastDup ? (stats.lastDup.learnerName || stats.lastDup.learner || 'this student') : '';
      if (fromCamera) {
        if (added > 0 && lastAdded) {
          playScanChime('ok');
          showCamToast('Scanned: ' + (lastAdded.learnerName || 'student') + ' — ' + summarizeResult(lastAdded) + ' (' + collected.length + ' collected). Ready for the next student.');
        } else if (duplicates > 0) {
          playScanChime('dup');
          showCamToast('Already scanned: ' + dupName + '. Not counted again.');
        } else if (firstError) {
          showCamToast(firstError);
        }
      }
      if (added === 1 && !firstError && !duplicates && lastAdded) {
        setStatus(collectStatus, 'Added ' + (lastAdded.learnerName || 'student') + ' — ' + (lastAdded.lessonTitle || 'File') + ' (' + summarizeResult(lastAdded) + ').', 'ok');
      } else if (added > 0 && !firstError) {
        setStatus(collectStatus, 'Added ' + added + ' student result' + (added === 1 ? '' : 's') + (duplicates ? ' (' + duplicates + ' duplicate skipped).' : '.'), 'ok');
      } else if (firstError) {
        setStatus(collectStatus, (added ? 'Added ' + added + ', but one code failed: ' : '') + firstError, 'warn');
      } else if (duplicates > 0) {
        setStatus(collectStatus, 'Already collected: ' + dupName + ' (' + duplicates + ' duplicate skipped, not counted again).', '');
      }
      stats.errors = firstError ? 1 : 0;
      if (added > 0) updateRosterCheckoff(true);
      return stats;
    }

    // Unlocks every code in rawText and adds each new student. Codes from an older file open at once with the teacher
    // key in step 1; codes made with a QR password open a moment later, so the result's done promise gives the totals.
    function parseTypingTurnInQr(rawText) {
      var trimmed = String(rawText || '').trim();
      if (!trimmed || trimmed.charAt(0) !== '{' || trimmed.indexOf('"tp-qr/1"') < 0) return null;
      try {
        var parsed = JSON.parse(trimmed, function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
        if (!parsed || typeof parsed !== 'object' || parsed.k !== 'tp-qr/1') return null;
        return parsed;
      } catch (_) {
        return null;
      }
    }

    function parseStemTurnInQr(rawText) {
      var trimmed = String(rawText || '').trim();
      if (!trimmed || trimmed.charAt(0) !== '{' || trimmed.indexOf('"st-qr/1"') < 0) return null;
      try {
        var parsed = JSON.parse(trimmed, function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
        if (!parsed || typeof parsed !== 'object' || parsed.k !== 'st-qr/1') return null;
        return parsed;
      } catch (_) {
        return null;
      }
    }

    function ingestStemTurnInQrObj(stQr, stats) {
      var stStu = String(stQr.s || 'Student').replace(/[^A-Za-z0-9 _.-]/g, '').trim().slice(0, 48) || 'Student';
      var stTool = String(stQr.t || 'stem').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 24) || 'stem';
      var stLabel = String(stQr.l || stTool).replace(/[\r\n",]/g, ' ').trim().slice(0, 48) || stTool;
      var stDone = Math.max(0, Math.round(Number(stQr.m) || 0));
      var stTot = Math.max(1, Math.round(Number(stQr.tot) || 4));
      var stSum = String(stQr.sum || '').replace(/[\r\n]/g, ' ').trim().slice(0, 96);
      var stDedupe = 'st-qr|' + stStu.toLowerCase() + '|' + stTool + '|' + stDone + '|' + stTot;
      var existingSt = null;
      collected.forEach(function (c) { if (c.id === stDedupe) existingSt = c; });
      var stSummaryLine = stDone + '/' + stTot + ' milestones' + (stSum ? (' \u00b7 ' + stSum) : '');
      var stRes = {
        learnerName: stStu,
        learner: stStu,
        lessonTitle: stLabel + ' (' + stDone + '/' + stTot + ')',
        packet: { title: stLabel },
        qrKind: 'stem',
        qrSummaryText: stSummaryLine,
        qrFocusText: stDone < stTot ? ((stTot - stDone) + ' milestone' + (stTot - stDone === 1 ? '' : 's') + ' remaining') : 'None',
        items: [],
      };
      if (existingSt) {
        existingSt.dups = (existingSt.dups || 0) + 1;
        stats.duplicates++;
        stats.lastDup = stRes;
      } else {
        var stStamp = new Date().toISOString();
        var safeStStu = stStu.replace(/[^A-Za-z0-9_-]+/g, '_').slice(0, 32) || 'student';
        var jsonPayload = JSON.stringify({
          kind: 'alloflow-packets-stem-session',
          schemaVersion: 1,
          toolId: stTool,
          toolTitle: stLabel,
          learner: stStu,
          exportedAt: stStamp,
          milestonesDone: stDone,
          milestonesTotal: stTot,
          summary: stSum,
          data: {},
        });
        collected.push({
          id: stDedupe,
          result: stRes,
          truncated: false,
          csvName: 'stem_qr_' + stTool + '_' + safeStStu + '_' + stStamp.slice(0, 10) + '.json',
          csvText: jsonPayload,
          dups: 0,
        });
        resultsExported = false;
        stats.added++;
        stats.lastAdded = stRes;
      }
    }

    function ingestTypingTurnInQrObj(tpQr, stats) {
      var stu = String(tpQr.s || 'TypingLearner').replace(/[^A-Za-z0-9 _.-]/g, '').trim().slice(0, 48) || 'TypingLearner';
      var comparable = !/^(?:no|false|0)$/i.test(String(tpQr.mc)) && tpQr.measurementComparable !== false;
      var readCount = function (value, max) {
        var n = Math.round(Number(value));
        return value != null && value !== '' && isFinite(n) && n >= 0 && n <= max ? n : '';
      };
      var wpmVal = comparable ? (readCount(tpQr.w, 10000) || 0) : 0;
      var bestVal = comparable ? Math.max(wpmVal, readCount(tpQr.b, 10000) || 0) : 0;
      var accVal = Math.max(0, Math.min(100, Math.round(Number(tpQr.la != null ? tpQr.la : tpQr.a) || 0)));
      var sessN = Math.max(1, Math.round(Number(tpQr.n) || 1));
      var tierTxt = String(tpQr.t || 'Home Row').replace(/[\r\n",]/g, ' ').trim().slice(0, 40) || 'Home Row';
      var stamp = typeof tpQr.d === 'string' && isFinite(Date.parse(tpQr.d)) ? new Date(tpQr.d).toISOString() : '';
      var legacyAssignment = tierTxt === 'Take-Home Assignment' && tpQr.sec == null;
      var errorPairs = [];
      if (tpQr.err && typeof tpQr.err === 'object' && !Array.isArray(tpQr.err)) {
        Object.keys(tpQr.err).slice(0, 6).forEach(function (key) {
          var count = readCount(tpQr.err[key], 1000000);
          if (count && Array.from(key).length === 1 && !/[|:\r\n]/.test(key)) errorPairs.push(key + ':' + count);
        });
      }
      var slowPairs = (Array.isArray(tpQr.sk) ? tpQr.sk : []).slice(0, 4).map(function (entry) {
        var seg = String(entry || '').split(':');
        if (legacyAssignment) {
          if (seg.length === 2 && Array.from(seg[0]).length === 1 && readCount(seg[1], 1000000)) errorPairs.push(seg[0] + ':' + Math.round(Number(seg[1])));
          return '';
        }
        return (seg.length === 2 && seg[0] && readCount(seg[1], 1000000)) ? (seg[0].slice(0, 4) + ':' + Math.round(Number(seg[1])) + 'ms') : '';
      }).filter(Boolean);
      var slowTxt = slowPairs.join('|');
      var accItems = (Array.isArray(tpQr.ac) ? tpQr.ac : (typeof tpQr.ac === 'string' && tpQr.ac.trim() ? tpQr.ac.split('|') : []))
        .slice(0, 12)
        .map(function (entry) {
          return String(entry || '').replace(/[\r\n",|]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 48);
        })
        .filter(Boolean);
      var accTxt = accItems.join('|');
      var csvSafeCell = function (val) {
        var s = String(val == null ? '' : val).replace(/\r\n?/g, '\n');
        if (/^(?:[\t\r\n\v\f\u00A0\uFEFF ]*[=+\-@|]|[\t\r\n])/.test(s)) s = "'" + s;
        return /[",\n]/.test(s) ? ('"' + s.replace(/"/g, '""') + '"') : s;
      };
      var dedupeId = 'tp-qr|' + stu.toLowerCase() + '|' + sessN + '|' + wpmVal + '|' + bestVal + '|' + accVal + '|' + stamp + '|' + comparable;
      var existingTp = null;
      collected.forEach(function (c) { if (c.id === dedupeId) existingTp = c; });
      var tpSummaryLine = (comparable ? wpmVal + ' WPM' : 'Practice only') + ' \u00b7 ' + accVal + '% acc \u00b7 ' + sessN + (sessN === 1 ? ' session' : ' sessions') + (bestVal > wpmVal ? (' (Best ' + bestVal + ' WPM)') : '');
      var tpRes = {
        learnerName: stu,
        learner: stu,
        lessonTitle: 'Typing Practice (' + tierTxt + ')',
        packet: { title: 'Typing Practice (' + tierTxt + ')' },
        qrKind: 'typing',
        qrSummaryText: tpSummaryLine,
        qrFocusText: slowPairs.length ? ('Slowest keys: ' + slowPairs.join(', ')) : (errorPairs.length ? 'Missed keys: ' + errorPairs.join(', ') : 'None'),
        items: [],
      };
      if (existingTp) {
        existingTp.dups = (existingTp.dups || 0) + 1;
        stats.duplicates++;
        stats.lastDup = tpRes;
      } else {
        var csvText = 'date,drill_id,drill_name,wpm,accuracy_pct,duration_sec,errors,chars_typed,student,slowest_keys,accommodations_used,metric_comparable,error_chars,is_probe\n'
          + [
            stamp,
            'typing-qr',
            csvSafeCell('Typing Practice (' + tierTxt + ')'),
            wpmVal,
            accVal,
            readCount(tpQr.sec, 86400),
            readCount(tpQr.errors, 1000000),
            readCount(tpQr.chars, 1000000),
            csvSafeCell(stu),
            csvSafeCell(slowTxt),
            csvSafeCell(accTxt),
            comparable ? 'yes' : 'no',
            csvSafeCell(errorPairs.join('|')),
            comparable && tpQr.probe === true ? 'yes' : 'no',
          ].join(',') + '\n';
        var safeStu = stu.replace(/[^A-Za-z0-9_-]+/g, '_').slice(0, 32) || 'student';
        collected.push({
          id: dedupeId,
          result: tpRes,
          truncated: false,
          csvName: 'typing_qr_' + safeStu + '_' + (stamp || new Date().toISOString()).slice(0, 10) + '.csv',
          csvText: csvText,
          dups: 0,
        });
        resultsExported = false;
        stats.added++;
        stats.lastAdded = tpRes;
      }
    }

    function ingestText(rawText, fromCamera) {
      var stats = { added: 0, duplicates: 0, errors: 0, firstError: '', lastAdded: null, lastDup: null };
      // Support multi-line / multi-photo batches containing Typing (tp-qr/1), STEM (st-qr/1), and/or sealed AFQR1: codes.
      var rawLines = String(rawText || '').split(/\r?\n/);
      var remainingLines = [];
      var handledJson = false;
      rawLines.forEach(function (ln) {
        var trimmedLn = String(ln || '').trim();
        if (!trimmedLn) return;
        var stObj = parseStemTurnInQr(trimmedLn);
        if (stObj) {
          ingestStemTurnInQrObj(stObj, stats);
          handledJson = true;
          return;
        }
        var tpObj = parseTypingTurnInQr(trimmedLn);
        if (tpObj) {
          ingestTypingTurnInQrObj(tpObj, stats);
          handledJson = true;
          return;
        }
        remainingLines.push(trimmedLn);
      });
      if (!remainingLines.length) {
        if (handledJson) {
          finishIngest(stats, fromCamera);
        } else {
          setStatus(collectStatus, 'Paste a Turn-In QR code or sealed AFQR1: code first.', 'warn');
        }
        stats.done = Promise.resolve(stats);
        return stats;
      }
      var restText = remainingLines.join('\n');
      var stQr = parseStemTurnInQr(restText);
      if (stQr) {
        ingestStemTurnInQrObj(stQr, stats);
        finishIngest(stats, fromCamera);
        stats.done = Promise.resolve(stats);
        return stats;
      }
      var tpQr = parseTypingTurnInQr(restText);
      if (tpQr) {
        ingestTypingTurnInQrObj(tpQr, stats);
        finishIngest(stats, fromCamera);
        stats.done = Promise.resolve(stats);
        return stats;
      }
      var tokens = extractCodes(restText);
      if (!tokens.length) {
        if (handledJson) finishIngest(stats, fromCamera);
        else setStatus(collectStatus, 'Paste a sealed code starting with AFQR1: or a Typing/STEM Turn-In QR code first.', 'warn');
        stats.done = Promise.resolve(stats);
        return stats;
      }
      var keyTokens = [], pwTokens = [];
      tokens.forEach(function (forms) { (isPasswordCode(forms) ? pwTokens : keyTokens).push(forms); });
      keyTokens.forEach(function (forms) {
        if (!activeKey) {
          if (!stats.firstError && !isReadableCode(forms)) { stats.firstError = 'This code could not be read: it may be cut short or damaged. Scan it again, or paste the whole code.'; return; }
          if (!stats.firstError) stats.firstError = 'This code comes from a file made with a teacher key file. Load that private key file (.json) under Advanced key-file unlock.';
          return;
        }
        if (activeKey.readOnly || !activeKey.secretKey) {
          if (!stats.firstError) stats.firstError = 'Public key only is loaded (Key ID ' + activeKey.fingerprint + '). Load the matching private key file (.json) under Advanced key-file unlock to unlock student QR codes.';
          return;
        }
        var unlocked = null;
        for (var f = 0; f < forms.length; f++) {
          unlocked = Q.unsealResult(forms[f], activeKey.secretKey);
          if (unlocked.ok || unlocked.reason === 'wrong_key' || unlocked.reason === 'old_condensed') break;
        }
        addUnlocked(unlocked, stats);
      });
      if (!pwTokens.length) {
        finishIngest(stats, fromCamera);
        stats.done = Promise.resolve(stats);
        return stats;
      }
      var pw = typedPassword();
      if (!hasUsablePassword() || typeof Q.unsealWithPassword !== 'function') {
        if (!stats.firstError) stats.firstError = 'Type your QR password in step 1 first (the one you picked when you made the files), then scan again.';
        finishIngest(stats, fromCamera);
        stats.done = Promise.resolve(stats);
        if (unlockBox && unlockBox.tagName === 'DETAILS') unlockBox.open = true;
        if (unlockPwInput && !fromCamera) { try { unlockPwInput.focus(); } catch (_) {} }
        return stats;
      }
      if (stats.added) renderCollected();
      stats.pending = pwTokens.length;
      if (!fromCamera) setStatus(collectStatus, 'Unlocking ' + pwTokens.length + ' code' + (pwTokens.length === 1 ? '' : 's') + '...', '');
      stats.done = Promise.all(pwTokens.map(function (forms) { return unlockFormsWithPassword(forms, pw); })).then(function (list) {
        list.forEach(function (unlocked) { addUnlocked(unlocked, stats); });
        stats.pending = 0;
        return finishIngest(stats, fromCamera);
      });
      return stats;
    }

    codeAddBtn.addEventListener('click', function () {
      if (codeAddBtn.disabled) return;
      var res = ingestText(codeInput.value, false);
      if (!res || !res.pending) {
        if (res && res.added > 0 && !res.errors) codeInput.value = '';
        setInlineActionStatus('code-add', (collectStatus && collectStatus.textContent) || 'Processed sealed code input.');
        return;
      }
      codeAddBtn.disabled = true;
      Promise.resolve(res.done).then(function (stats) {
        if (stats && stats.added > 0 && !stats.errors) codeInput.value = '';
        setInlineActionStatus('code-add', (collectStatus && collectStatus.textContent) || 'Processed sealed code input.');
      }, function () {}).then(function () {
        codeAddBtn.disabled = false;
      });
    });
    codeClearBtn.addEventListener('click', function () {
      codeInput.value = '';
      codeInput.focus();
    });

    // --- Camera and QR photo scanning (optional, nothing is sent) ---
    // 2026-11-23: the browser's own QR reader (BarcodeDetector) where it has one; otherwise jsQR (vendor/jsqr-1.4.0.js,
    // Apache-2.0, loaded from this site), which reads the picture inside this tab. Chrome and Edge on Windows, Safari on
    // an iPad or iPhone, and Firefox have no reader of their own, so without jsQR they could only paste codes.
    var hasNative = typeof root.BarcodeDetector === 'function';
    var hasJsQr = typeof root.jsQR === 'function';
    var canRead = hasNative || hasJsQr;
    var hasCamera = !!(root.navigator && root.navigator.mediaDevices && typeof root.navigator.mediaDevices.getUserMedia === 'function');
    var scanCanvas = null;

    // The pixels of a video frame, an image or a bitmap, optionally center-cropped and scaled to at most maxSide.
    function pixelsOf(src, w, h, maxSide, cropFrac) {
      if (!(w > 0) || !(h > 0)) return null;
      var sx = 0, sy = 0, sw = w, sh = h;
      if (cropFrac > 0 && cropFrac < 1) {
        var side = Math.max(1, Math.round(Math.min(w, h) * cropFrac));
        sx = Math.max(0, Math.floor((w - side) / 2));
        sy = Math.max(0, Math.floor((h - side) / 2));
        sw = Math.min(w - sx, side);
        sh = Math.min(h - sy, side);
      }
      var k = Math.min(1, maxSide / Math.max(sw, sh));
      var cw = Math.max(1, Math.round(sw * k)), ch = Math.max(1, Math.round(sh * k));
      if (!scanCanvas) scanCanvas = doc.createElement('canvas');
      scanCanvas.width = cw;
      scanCanvas.height = ch;
      var g = scanCanvas.getContext('2d', { willReadFrequently: true });
      if (!g) return null;
      g.imageSmoothingEnabled = k < 1;
      g.drawImage(src, sx, sy, sw, sh, 0, 0, cw, ch);
      return g.getImageData(0, 0, cw, ch);
    }
    function stretchContrast(px) {
      var d = new Uint8ClampedArray(px.data.length);
      var lo = 255, hi = 0, i;
      for (i = 0; i < px.data.length; i += 4) {
        var lum = (px.data[i] * 77 + px.data[i + 1] * 150 + px.data[i + 2] * 29) >> 8;
        if (lum < lo) lo = lum;
        if (lum > hi) hi = lum;
      }
      var span = Math.max(1, hi - lo);
      for (i = 0; i < px.data.length; i += 4) {
        var y = (px.data[i] * 77 + px.data[i + 1] * 150 + px.data[i + 2] * 29) >> 8;
        var v = Math.max(0, Math.min(255, Math.round((y - lo) * 255 / span)));
        d[i] = d[i + 1] = d[i + 2] = v;
        d[i + 3] = 255;
      }
      return d;
    }
    function flipHorizontal(data, w, h) {
      var out = new Uint8ClampedArray(data.length);
      for (var y = 0; y < h; y++) {
        var rowOff = y * w * 4;
        for (var x = 0; x < w; x++) {
          var srcI = rowOff + (w - 1 - x) * 4;
          var dstI = rowOff + x * 4;
          out[dstI] = data[srcI]; out[dstI + 1] = data[srcI + 1]; out[dstI + 2] = data[srcI + 2]; out[dstI + 3] = 255;
        }
      }
      return out;
    }
    function readWithJsQr(src, w, h, fromPhoto) {
      if (!hasJsQr) return [];
      try {
        var px = pixelsOf(src, w, h, fromPhoto ? 2000 : 1280, 1);
        if (!px) return [];
        var got = root.jsQR(px.data, px.width, px.height, { inversionAttempts: 'attemptBoth' });
        if (got && got.data) return [String(got.data)];
        var crop = pixelsOf(src, w, h, 1000, 0.68);
        if (crop) {
          got = root.jsQR(crop.data, crop.width, crop.height, { inversionAttempts: 'attemptBoth' });
          if (got && got.data) return [String(got.data)];
          var cropBoosted = stretchContrast(crop);
          got = root.jsQR(cropBoosted, crop.width, crop.height, { inversionAttempts: 'attemptBoth' });
          if (got && got.data) return [String(got.data)];
          if (!fromPhoto) {
            var flipped = flipHorizontal(cropBoosted, crop.width, crop.height);
            got = root.jsQR(flipped, crop.width, crop.height, { inversionAttempts: 'attemptBoth' });
            if (got && got.data) return [String(got.data)];
          }
        }
        if (fromPhoto) {
          var boosted = stretchContrast(px);
          got = root.jsQR(boosted, px.width, px.height, { inversionAttempts: 'attemptBoth' });
          if (got && got.data) return [String(got.data)];
        }
        return [];
      } catch (_) { return []; }
    }
    // The text of each QR code found in src, as a promise of a list (empty when none is found).
    function readCodes(src, w, h, fromPhoto) {
      if (hasNative) {
        try {
          if (!camDetector) camDetector = new root.BarcodeDetector({ formats: ['qr_code'] });
          return camDetector.detect(src).then(function (codes) {
            var found = (codes || []).map(function (c) { return String(c.rawValue || ''); }).filter(Boolean);
            return found.length || !hasJsQr ? found : readWithJsQr(src, w, h, fromPhoto);
          }, function () { return readWithJsQr(src, w, h, fromPhoto); });
        } catch (_) { /* a reader that will not start: jsQR below */ }
      }
      return Promise.resolve(readWithJsQr(src, w, h, fromPhoto));
    }

    function initScannerUi() {
      if (!canRead) {
        camToggleBtn.disabled = true;
        qrImgBtn.disabled = true;
        camHint.textContent = 'The part of this page that reads QR codes did not load, so the two buttons here are off. Load the page again, or use Paste sealed code.';
        return;
      }
      if (!hasCamera) {
        camToggleBtn.disabled = true;
        camHint.textContent = 'No camera was found on this device. Use Scan QR photo or Paste sealed code.';
      }
    }
    initScannerUi();

    function stopCamera() {
      camGen++;
      camStarting = false;
      if (camTimer) { root.clearInterval(camTimer); camTimer = null; }
      if (camToastTimer) { root.clearTimeout(camToastTimer); camToastTimer = null; }
      if (camStream) {
        try { camStream.getTracks().forEach(function (t) { t.stop(); }); } catch (_) {}
        camStream = null;
      }
      if (camVideo) {
        try { camVideo.pause(); camVideo.srcObject = null; } catch (_) {}
      }
      if (camBox) camBox.hidden = true;
      if (camToast) camToast.hidden = true;
      if (camToggleBtn) camToggleBtn.textContent = 'Start camera';
      if (camFlipBtn) camFlipBtn.hidden = true;
    }

    function updateCamFlipLabel() {
      if (!camFlipBtn) return;
      camFlipBtn.textContent = camFacing === 'environment' ? 'Flip to front camera' : 'Flip to rear camera';
    }

    function startCameraStream() {
      if (!canRead || !hasCamera) return;
      var gen = ++camGen;
      camStarting = true;
      camToggleBtn.textContent = 'Stop camera';
      setStatus(collectStatus, 'Starting camera...', '');
      root.navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: camFacing }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false }).then(function (stream) {
        if (gen !== camGen || doc.hidden) {
          try { stream.getTracks().forEach(function (t) { t.stop(); }); } catch (_) {}
          if (gen === camGen) stopCamera();
          return;
        }
        camStarting = false;
        camStream = stream;
        camVideo.srcObject = stream;
        camBox.hidden = false;
        camToggleBtn.textContent = 'Stop camera';
        if (camFlipBtn) {
          camFlipBtn.hidden = false;
          updateCamFlipLabel();
        }
        var playPromise = camVideo.play();
        if (playPromise && typeof playPromise.catch === 'function') playPromise.catch(function () {});
        var busy = false;
        camTimer = root.setInterval(function () {
          if (busy || !camStream || camVideo.readyState < 2) return;
          busy = true;
          readCodes(camVideo, camVideo.videoWidth, camVideo.videoHeight, false).then(function (codes) {
            busy = false;
            for (var i = 0; i < codes.length; i++) {
              var val = String(codes[i] || '').trim();
              if (!val) continue;
              var now = Date.now();
              if (val === lastCamCode && now - lastCamAt < 3500) { lastCamAt = now; continue; }
              lastCamCode = val;
              lastCamAt = now;
              var isAlloQr = /^AFQR1:/i.test(val) || !!parseTypingTurnInQr(val) || !!parseStemTurnInQr(val);
              if (!isAlloQr) {
                showCamToast('Saw a regular QR code, not an AlloFlow result code (expected AFQR1:, Typing, or STEM Turn-In QR).');
                continue;
              }
              ingestText(val, true).done.then(function (resCam) {
                if (!camBox || !resCam) return;
                var cls = resCam.added > 0 ? 'is-hit' : resCam.duplicates > 0 ? 'is-dup' : '';
                if (!cls) return;
                camBox.classList.add(cls);
                root.setTimeout(function () { if (camBox) camBox.classList.remove(cls); }, 900);
              });
            }
          }, function () { busy = false; });
        }, 250);
        var openModeNote = (!hasUsablePassword() && !hasUsableKey())
          ? 'Camera on (Open Turn-In mode for Typing & STEM QRs; type a QR password above if scanning encrypted AFQR1: packet QRs).'
          : 'Camera on. Hold up each student\'s QR code in turn; the camera stays ready for the next one.';
        showCamToast('Scanning... hold the student\'s QR code steady inside the frame.');
        setStatus(collectStatus, openModeNote, '');
      }, function () {
        if (gen !== camGen) return;
        stopCamera();
        setStatus(collectStatus, 'Could not start the camera. Check browser camera permission, or use Scan QR photo or Paste Turn-In code.', 'warn');
      });
    }

    camToggleBtn.addEventListener('click', function () {
      if (camStream || camStarting) {
        stopCamera();
        setStatus(collectStatus, 'Camera stopped.', '');
        return;
      }
      startCameraStream();
    });

    if (camFlipBtn) {
      camFlipBtn.addEventListener('click', function () {
        camFacing = camFacing === 'environment' ? 'user' : 'environment';
        if (camStream || camStarting) {
          stopCamera();
          startCameraStream();
        }
      });
    }

    qrImgBtn.addEventListener('click', function () {
      if (!hasUsablePassword() && !hasUsableKey()) {
        setStatus(collectStatus, 'Opening QR photo picker in Open Turn-In mode (for Typing & STEM QRs). For encrypted AFQR1: packet QRs, Type your QR password first (at least 8 characters), or load a teacher key file under Advanced key-file unlock.', '');
      }
      qrImgFile.value = '';
      qrImgFile.click();
    });

    var MAX_QR_PHOTO_BYTES = 20 * 1024 * 1024;
    var MAX_QR_PHOTOS = 40;
    qrImgFile.addEventListener('change', function () {
      var allFiles = Array.prototype.slice.call(qrImgFile.files || []);
      if (!allFiles.length || !canRead) return;
      var overflowCount = allFiles.length > MAX_QR_PHOTOS ? (allFiles.length - MAX_QR_PHOTOS) : 0;
      var files = allFiles.slice(0, MAX_QR_PHOTOS);
      var oversizedCount = 0;
      var found = [];
      var scanOne = function (file) {
        if (typeof file.size === 'number' && file.size > MAX_QR_PHOTO_BYTES) {
          oversizedCount++;
          return Promise.resolve();
        }
        var getSource = typeof root.createImageBitmap === 'function'
          ? root.createImageBitmap(file)
          : new Promise(function (resolve, reject) {
              var fr = new root.FileReader();
              fr.onload = function () {
                var img = new root.Image();
                img.onload = function () { resolve(img); };
                img.onerror = reject;
                img.src = fr.result;
              };
              fr.onerror = reject;
              fr.readAsDataURL(file);
            });
        return getSource.then(function (src) {
          var w = src.naturalWidth || src.width, h = src.naturalHeight || src.height;
          var closeSrc = function () { if (src && typeof src.close === 'function') { try { src.close(); } catch (_) {} } };
          return readCodes(src, w, h, true).then(function (codes) {
            closeSrc();
            if (Array.isArray(codes) && codes.length) found = found.concat(codes);
            return codes;
          }, function () {
            closeSrc();
            return [];
          });
        }, function () {});
      };
      // Decode photos sequentially so a batch of high-res phone photos never spikes mobile RAM.
      var chain = Promise.resolve();
      files.forEach(function (file) {
        chain = chain.then(function () { return scanOne(file); });
      });
      chain.then(function () {
        var extraNote = '';
        if (oversizedCount) extraNote += ' Skipped ' + oversizedCount + ' photo' + (oversizedCount === 1 ? '' : 's') + ' over 20 MB.';
        if (overflowCount) extraNote += ' Only the first ' + MAX_QR_PHOTOS + ' photos were scanned (' + overflowCount + ' extra skipped).';
        if (!found.length) {
          setStatus(collectStatus, 'No QR code was found in the chosen picture. Try a clearer photo in which the code fills more of the picture, or paste the code that starts with AFQR1:.' + extraNote, 'warn');
          return;
        }
        var res = ingestText(found.join('\n'), false);
        if (extraNote) {
          Promise.resolve(res && res.done).then(function () {
            if (collectStatus && collectStatus.textContent) collectStatus.textContent += extraNote;
          });
        }
      });
    });

    doc.addEventListener('keydown', function (ev) {
      if (!ev || ev.repeat || ev.isComposing || ev.keyCode === 229 || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      if ((ev.key === 'c' || ev.key === 'C') && !isEditableTarget(ev.target)) {
        ev.preventDefault();
        toggleCvdPalette();
        return;
      }
      if (ev.key !== 'Escape') return;
      if (ev.target && typeof ev.target.closest === 'function' && ev.target.closest('[role="dialog"]')) return;
      if (camStream || camStarting) {
        ev.preventDefault();
        stopCamera();
        setStatus(collectStatus, 'Camera stopped.', '');
        if (camToggleBtn && typeof camToggleBtn.focus === 'function') { try { camToggleBtn.focus(); } catch (_) {} }
        return;
      }
      if (demoPanel && !demoPanel.hidden) {
        ev.preventDefault();
        demoPanel.hidden = true;
        announce('Closed sample sealed QR panel.');
        if (demoStartBtn && typeof demoStartBtn.focus === 'function') { try { demoStartBtn.focus(); } catch (_) {} }
      }
    });
    root.addEventListener('pagehide', function () {
      stopCamera();
      clearPwKeyCache();
      lastClearedCollected = null;
      syncUndoClearButton();
    });
    doc.addEventListener('visibilitychange', function () { if (doc.hidden) stopCamera(); });
    root.addEventListener('beforeunload', function (e) {
      if (sealedWithUnsavedKey || (publicKeyCopied && unsavedPrivateKey()) || (collected.length > 0 && !resultsExported)) {
        e.preventDefault();
        e.returnValue = '';
      }
    });

    // --- Export collected results as .zip or hand off to packets-results.html ---
    function buildResultsZipParts(opts) {
      opts = opts || {};
      var zip = ZIP.create();
      var seenNames = Object.create(null);
      collected.forEach(function (row) {
        var rawName = String((row && row.csvName) || 'result.csv');
        var finalName = rawName;
        var key = finalName.toLowerCase();
        if (seenNames[key]) {
          var n = seenNames[key] + 1;
          var dot = rawName.lastIndexOf('.');
          var base = dot > 0 ? rawName.slice(0, dot) : rawName;
          var ext = dot > 0 ? rawName.slice(dot) : '';
          while (seenNames[(base + '-' + n + ext).toLowerCase()]) n++;
          finalName = base + '-' + n + ext;
          seenNames[key] = n;
          seenNames[finalName.toLowerCase()] = 1;
        } else {
          seenNames[key] = 1;
        }
        zip.add(finalName, row.csvText);
      });
      if (Array.isArray(opts.expectedRoster) && opts.expectedRoster.length && !seenNames['packets-waiting.txt']) {
        zip.add('Packets-waiting.txt', opts.expectedRoster.join('\n') + '\n');
      }
      return zip.finish();
    }

    var qrFileImportBtn = $('qr-file-import-btn');
    var qrFileImportInput = $('qr-file-import');
    if (qrFileImportBtn && qrFileImportInput) {
      qrFileImportBtn.addEventListener('click', function () {
        qrFileImportInput.value = '';
        qrFileImportInput.click();
      });
      qrFileImportInput.addEventListener('change', function () {
        var files = Array.prototype.slice.call(qrFileImportInput.files || []);
        if (!files.length) return;
        var first = files[0];
        var readFileText = function (f) {
          if (typeof f.text === 'function') return f.text();
          return new Promise(function (resolve, reject) {
            var fr = new root.FileReader();
            fr.onload = function () { resolve(String(fr.result || '')); };
            fr.onerror = reject;
            fr.readAsText(f);
          });
        };
        readFileText(first).then(function (txt) {
          var matches = String(txt || '').match(/AFQR1:[A-Za-z0-9_-]+/g);
          if (matches && matches.length) {
            var res = ingestText(matches.join('\n'), false);
            Promise.resolve(res && res.done).then(function () {
              var msg = 'Imported ' + matches.length + ' sealed code' + (matches.length === 1 ? '' : 's') + ' from ' + first.name + '.';
              setInlineActionStatus(qrFileImportBtn, msg);
              announce(msg);
            });
            return;
          }
          var isZip = /\.zip$/i.test(first.name || '');
          var isCsvOrJson = /\.(?:csv|json)$/i.test(first.name || '');
          if ((isCsvOrJson || isZip) && HANDOFF && typeof HANDOFF.redirect === 'function' && typeof first.arrayBuffer === 'function') {
            first.arrayBuffer().then(function (buf) {
              setInlineActionStatus(qrFileImportBtn, 'Opening ' + first.name + ' in Add up results...');
              HANDOFF.redirect({ name: first.name, bytes: buf }, 'packets-results.html', '#import-results').catch(function () {
                setInlineActionStatus(qrFileImportBtn, 'Open Add up results to import ' + first.name + '.');
              });
            });
            return;
          }
          var fallbackMsg = 'No AFQR1 sealed codes found in ' + first.name + '. Use Import CSV / JSON / ZIP files in Add up results for direct student results files.';
          setStatus(collectStatus, fallbackMsg, 'warn');
          setInlineActionStatus(qrFileImportBtn, fallbackMsg);
        }, function () {
          setInlineActionStatus(qrFileImportBtn, 'Could not read the selected file.');
        });
      });
    }

    downloadZipBtn.addEventListener('click', function () {
      if (!collected.length) return;
      var today = localTodayIso();
      var name = 'sealed-qr-results__' + today + '.zip';
      downloadBlob(name, buildResultsZipParts(), 'application/zip');
      resultsExported = true;
      var zipMsg = 'Downloaded ' + name + ' (' + collected.length + ' CSV file' + (collected.length === 1 ? '' : 's') + ').';
      setStatus(collectStatus, zipMsg, 'ok');
      setInlineActionStatus('download-zip', zipMsg);
    });

    function buildResultsHandoffPayload() {
      var rosterCodes = rosterInput ? parseRosterCheckoffList(rosterInput.value) : [];
      var bytes = concatUint8(buildResultsZipParts(rosterCodes.length ? { expectedRoster: rosterCodes } : undefined));
      var payload = { name: 'sealed-qr-results.zip', bytes: bytes.buffer };
      if (rosterCodes.length) payload.expectedRoster = rosterCodes.slice();
      return payload;
    }

    function redirectToResults(payload) {
      if (!HANDOFF || typeof HANDOFF.redirect !== 'function') {
        var noHandoffMsg = 'Direct handoff is unavailable here. Press Download results (.zip) and drop it on Add up results.';
        setStatus(collectStatus, noHandoffMsg, 'warn');
        setInlineActionStatus('open-results', noHandoffMsg);
        return;
      }
      resultsExported = true;
      setInlineActionStatus('open-results', 'Opening ' + collected.length + ' result' + (collected.length === 1 ? '' : 's') + ' in Add up results...');
      HANDOFF.redirect(payload, 'packets-results.html', '#import-results').catch(function () {
        resultsExported = false;
        var blockedMsg = 'This browser blocked temporary tab handoff. Press Download results (.zip) and drop it on Add up results.';
        setStatus(collectStatus, blockedMsg, 'warn');
        setInlineActionStatus('open-results', blockedMsg);
      });
    }

    openResultsBtn.addEventListener('click', function () {
      if (!collected.length) return;
      var payload = buildResultsHandoffPayload();
      if (typeof root.BroadcastChannel === 'function' && HANDOFF && typeof HANDOFF.sendLiveResults === 'function') {
        HANDOFF.sendLiveResults(payload).then(function (sentLive) {
          if (sentLive) {
            resultsExported = true;
            setStatus(collectStatus, 'Sent ' + collected.length + ' student result' + (collected.length === 1 ? '' : 's') + ' straight to your open Add up results tab — switch back to that tab to view them, or keep scanning.', 'ok');
            return;
          }
          redirectToResults(payload);
        }).catch(function () {
          redirectToResults(payload);
        });
        return;
      }
      redirectToResults(payload);
    });

    if (openClassBtn) {
      openClassBtn.addEventListener('click', function () {
        if (!collected.length) return;
        var bytes = concatUint8(buildResultsZipParts());
        if (!HANDOFF || typeof HANDOFF.redirect !== 'function') {
          setStatus(collectStatus, 'Press Download results (.zip) and open it with your class file in Make for my class.', 'warn');
          return;
        }
        resultsExported = true;
        HANDOFF.redirect({ name: 'sealed-qr-results.zip', bytes: bytes.buffer }, 'packets-class.html', '#import-class-results').catch(function () {
          resultsExported = false;
          setStatus(collectStatus, 'This browser blocked temporary tab handoff. Press Download results (.zip) and open it in Make for my class.', 'warn');
        });
      });
    }

    var openConsoleBtn = $('open-console');
    if (!openConsoleBtn && openResultsBtn && openResultsBtn.parentNode) {
      openConsoleBtn = makeEl('button', {
        type: 'button',
        id: 'open-console',
        class: 'btn',
        'data-open-console': '1',
        text: 'Open in Classroom Console',
      });
      var consoleAnchor = (openClassBtn && openClassBtn.parentNode === openResultsBtn.parentNode) ? openClassBtn : openResultsBtn;
      if (consoleAnchor.nextSibling) openResultsBtn.parentNode.insertBefore(openConsoleBtn, consoleAnchor.nextSibling);
      else openResultsBtn.parentNode.appendChild(openConsoleBtn);
    }
    if (openConsoleBtn) {
      openConsoleBtn.addEventListener('click', function () {
        if (!collected.length) return;
        var bytes = concatUint8(buildResultsZipParts());
        if (!HANDOFF || typeof HANDOFF.redirect !== 'function') {
          setStatus(collectStatus, 'Press Download results (.zip) and import it in Classroom Console.', 'warn');
          return;
        }
        resultsExported = true;
        var consoleHash = (HANDOFF && HANDOFF.RESULTS_HASH) ? HANDOFF.RESULTS_HASH : '#import-results';
        HANDOFF.redirect({ name: 'sealed-qr-results.zip', bytes: bytes.buffer }, 'packets-district-console.html', consoleHash).catch(function () {
          resultsExported = false;
          setStatus(collectStatus, 'This browser blocked temporary tab handoff. Press Download results (.zip) and import it in Classroom Console.', 'warn');
        });
      });
    }

    function syncUndoClearButton() {
      var btn = $('undo-clear-collected');
      if (!lastClearedCollected || !lastClearedCollected.length) {
        if (btn) btn.hidden = true;
        return;
      }
      if (!btn && collectStatus && collectStatus.parentNode) {
        btn = makeEl('button', {
          type: 'button',
          id: 'undo-clear-collected',
          class: 'btn btn-small',
          on: { click: function () {
            if (!lastClearedCollected || !lastClearedCollected.length) return;
            var restored = lastClearedCollected.slice();
            var prevExported = lastClearedExported;
            lastClearedCollected = null;
            collected = restored;
            resultsExported = prevExported;
            syncUndoClearButton();
            renderCollected();
            setStatus(collectStatus, 'Restored ' + collected.length + ' cleared student result' + (collected.length === 1 ? '' : 's') + '.', 'ok');
          } }
        });
        if (collectStatus.nextSibling) collectStatus.parentNode.insertBefore(btn, collectStatus.nextSibling);
        else collectStatus.parentNode.appendChild(btn);
      }
      if (btn) {
        btn.textContent = 'Undo clear (' + lastClearedCollected.length + ')';
        btn.hidden = false;
      }
    }

    clearCollectedBtn.addEventListener('click', function () {
      if (collected.length) {
        lastClearedCollected = collected.slice();
        lastClearedExported = resultsExported;
      }
      collected = [];
      resultsExported = false;
      clearPwKeyCache();
      renderCollected();
      syncUndoClearButton();
      var clearMsg = 'Cleared collected results from this tab.' + (lastClearedCollected && lastClearedCollected.length ? ' Press Undo clear if that was a mistake.' : '');
      setStatus(collectStatus, clearMsg, '');
      setInlineActionStatus('clear-collected', clearMsg);
    });

    if (loadCollectedSession()) {
      renderCollected();
      setStatus(collectStatus, 'Restored ' + collected.length + ' scanned student result' + (collected.length === 1 ? '' : 's') + ' from this tab. Scan more students or press Open in Add up results.', 'ok');
    } else if (isScanMoreMode) {
      setStatus(collectStatus, 'Scan the missed student\'s QR code, then press Open in Add up results to send it straight into your open Add up results tab.', '');
    }

    if (HANDOFF && typeof HANDOFF.getAutoQrKey === 'function') {
      HANDOFF.getAutoQrKey(Q).then(function (savedKey) {
        if (!savedKey || activeKey) return;
        activeKey = Object.assign({}, savedKey, { readOnly: false });
        keySaved = false;
        keyInBrowser = true;
        sealedWithUnsavedKey = false;
        publicKeyCopied = false;
        renderKey();
        setStatus(keyStatus, 'Class key ready in this browser (Key ID ' + activeKey.fingerprint + '). You can scan student QR codes right away.', 'ok');
        if (root.location && /^#scan(?:-more)?(?:=|$)/i.test(root.location.hash) && camToggleBtn) {
          scrollIntoViewRespectingMotion(camToggleBtn, { block: 'center' });
          try { camToggleBtn.focus(); } catch (_) {}
        }
      }, function () {});
    }

    if (root.location && /^#scan(?:-more)?(?:=|$)/i.test(root.location.hash)) {
      if (camToggleBtn) {
        try { camToggleBtn.focus(); } catch (_) {}
      } else if (unlockPwInput) {
        if (unlockBox && unlockBox.tagName === 'DETAILS') unlockBox.open = true;
        try { unlockPwInput.focus(); } catch (_) {}
      }
    }

    var keyfileFold = $('qr-keyfile-fold');
    if (keyfileFold && root.location && /^#(?:seal-batch|step-key|step-seal)$/i.test(root.location.hash)) {
      keyfileFold.open = true;
    }

    if (root.location && root.location.hash === '#seal-batch' && HANDOFF && typeof HANDOFF.take === 'function') {
      if (keyfileFold) keyfileFold.open = true;
      try {
        if (root.history && typeof root.history.replaceState === 'function') {
          root.history.replaceState(null, '', root.location.pathname + root.location.search);
        }
      } catch (_) {}
      HANDOFF.take().then(function (item) {
        if (!item || !item.bytes) return;
        pendingSealHandoff = {
          name: String(item.name || 'starter-packs.zip').slice(0, 160),
          bytes: item.bytes,
        };
        if (activeKey && !activeKey.sample) {
          flushPendingSealHandoff();
        } else {
          setStatus(sealStatus, 'Received ' + pendingSealHandoff.name + ' ready for your class key. Make or load a teacher key above to attach your key automatically.', 'ok');
        }
      }).catch(function () {});
    }
    ensureSrStatus();
    mountCvdPaletteToggle();
    wireRovingButtons(doc.querySelector('.qr-demo-controls .qr-actions'), 'button');
    wireRovingButtons(doc.querySelector('#collected-wrap .qr-collected-head .qr-actions'), 'button');
    wireRovingButtons(doc.querySelector('#cam-method .qr-actions'), 'button');
    root.AlloPacketQrTools = {
      qrLiteracyDiLinks: qrLiteracyDiLinks,
      parseRosterCheckoffList: parseRosterCheckoffList,
      updateRosterCheckoff: updateRosterCheckoff,
    };
  }

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', boot);
  else boot();
})(typeof window !== 'undefined' ? window : globalThis);
