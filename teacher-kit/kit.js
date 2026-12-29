// Controller for the Teaching Kit start page (teacher-kit/index.html).
// Works both in an extracted computer folder (file:) and on a prepared tablet (HTTPS).
// Never reads or caches private teacher files, drafts, or student returns.
(function (root, doc) {
  'use strict';

  const FORMAT = 'alloflow-teaching-kit/1';
  const store = root.AlloTeachingKitStore;
  const inventory = root.AlloTeachingKitInventory;
  const dataLoader = root.AlloTeachingKitData;
  const $ = id => doc.getElementById(id);
  const boot = (root.crypto && typeof root.crypto.randomUUID === 'function')
    ? root.crypto.randomUUID()
    : (Date.now().toString(36) + '-' + Math.random().toString(36).slice(2));

  function formatSize(bytes) {
    const n = Number(bytes) || 0;
    if (n >= 1024 * 1024) return (n / (1024 * 1024)).toFixed(1) + ' MiB';
    if (n >= 1024) return Math.max(1, Math.round(n / 1024)) + ' KiB';
    return n + ' B';
  }

  function show(id, visible) {
    const el = $(id);
    if (el) el.hidden = !visible;
  }

  function setText(id, text) {
    const el = $(id);
    if (el) el.textContent = text == null ? '' : String(text);
  }

  function showProblem(text) {
    const el = $('problem');
    if (!el) return;
    el.textContent = text || '';
    el.hidden = !text;
  }

  function showProgress(done, total, label) {
    const meter = $('meter'), bar = $('progress');
    if (!meter || !bar) return;
    if (!total) {
      meter.hidden = true;
      return;
    }
    meter.hidden = false;
    bar.max = total;
    bar.value = Math.min(done, total);
    setText('progress-text', (label || 'Checking files') + ' (' + done + ' of ' + total + ')');
  }

  function showMissing(missing, changed) {
    const list = $('missing'), details = $('details');
    if (!list || !details) return;
    list.textContent = '';
    const items = [];
    (missing || []).forEach(p => items.push('Missing: ' + p));
    (changed || []).forEach(p => items.push('Changed: ' + p));
    if (!items.length) {
      details.hidden = true;
      return;
    }
    setText('missing-count', 'Missing or changed materials (' + items.length + ')');
    items.slice(0, 200).forEach(text => {
      const li = doc.createElement('li');
      li.textContent = text;
      list.appendChild(li);
    });
    if (items.length > 200) {
      const li = doc.createElement('li');
      li.textContent = '… and ' + (items.length - 200) + ' more.';
      list.appendChild(li);
    }
    details.hidden = false;
  }

  function populateMoreTools() {
    const nav = $('more');
    if (!nav || !inventory || !Array.isArray(inventory.files)) return;
    const featured = new Set(Array.from(doc.querySelectorAll('.tiles a[href]'), a => a.getAttribute('href')));
    nav.textContent = '';
    inventory.files.forEach(file => {
      if (!/^program\/packets-[a-z0-9-]+\.html$/.test(file.path)) return;
      if (featured.has(file.path)) return;
      const a = doc.createElement('a');
      a.href = file.path;
      const name = file.path.replace(/^program\/packets-|\.html$/g, '').replace(/-/g, ' ');
      a.textContent = name.charAt(0).toUpperCase() + name.slice(1);
      nav.appendChild(a);
    });
  }

  function wireAudioChecks() {
    const sampleBtn = $('sample');
    const voiceBtn = $('voice');
    const clip = $('clip');
    const compact = !!(inventory && inventory.audioMode === 'compact');

    if (compact) {
      setText('sound', 'This compact kit leaves out bulk recordings to save space. Use a device voice, your own recording, or print the text and read it together.');
    }

    if (sampleBtn) {
      sampleBtn.addEventListener('click', () => {
        if (compact) {
          setText('sound', 'Bulk recordings are not included in the compact kit. Use Try a device voice, record your own audio, or install the full kit when space allows.');
          return;
        }
        if (!dataLoader || typeof dataLoader.read !== 'function') {
          setText('sound', 'Could not load a sample recording in this browser. Try a device voice or print the text.');
          return;
        }
        setText('sound', 'Loading a recorded reading sample…');
        dataLoader.read('program/packets_comp_audio_shards/index.json').then(raw => {
          const idx = JSON.parse(raw);
          const first = idx && idx.passages && Object.values(idx.passages)[0];
          if (!first || !first.file) throw Error('No passage audio index found.');
          return dataLoader.read('program/packets_comp_audio_shards/' + first.file);
        }).then(raw => {
          const shard = JSON.parse(raw);
          const uri = shard && shard.clips && Object.values(shard.clips).find(v => typeof v === 'string' && v.startsWith('data:audio/'));
          if (!uri) throw Error('No playable clip found.');
          if (clip) {
            clip.onerror = () => setText('sound', 'This recording could not play on this device. Use Try a device voice, or print the text and read it together.');
            clip.src = uri;
            clip.hidden = false;
          }
          setText('sound', 'Sample recording loaded. Press Play above to check the sound on this device.');
        }).catch(() => {
          setText('sound', 'The sample recording is missing from this copy. Check the kit files, use a device voice, or print the text and read it together.');
        });
      });
    }

    if (voiceBtn) {
      voiceBtn.addEventListener('click', () => {
        const synth = root.speechSynthesis;
        if (!synth || typeof root.SpeechSynthesisUtterance !== 'function') {
          setText('sound', 'This browser does not provide a built-in device voice. Use included recordings or read the text aloud together.');
          return;
        }
        try {
          synth.cancel();
          const utter = new root.SpeechSynthesisUtterance('AlloFlow teaching kit voice check.');
          utter.onend = () => setText('sound', 'Device voice finished. Check the student copy on the learner’s device too.');
          utter.onerror = () => setText('sound', 'The device voice could not play. Check device sound settings or use an included recording.');
          synth.speak(utter);
          setText('sound', 'Playing a short device voice check…');
        } catch (_) {
          setText('sound', 'The device voice is unavailable right now. Use an included recording or read together.');
        }
      });
    }
  }

  function initFolderMode() {
    show('folder', true);
    show('tablet', false);
    if (!inventory) {
      setText('status', 'This folder is missing its file list (kit-inventory.js).');
      showProblem('Extract the complete teaching kit ZIP and open Start here.html from the extracted folder.');
      return;
    }
    const audioNote = inventory.audioMode === 'compact' ? ' · Compact edition (without bulk audio)' : ' · Full edition';
    setText('status', 'Extracted computer kit ' + inventory.version + ' ready to check.');
    setText('size', inventory.files.length + ' kit files · ' + formatSize(inventory.bytes) + audioNote + '.');

    const input = $('folder-input');
    if (!input || !store) return;
    input.addEventListener('change', async () => {
      const files = Array.from(input.files || []);
      if (!files.length) return;
      showProblem('');
      showMissing([], []);
      if ($('status')) $('status').removeAttribute('data-ok');
      const rawPaths = files.map(f => ({
        file: f,
        rel: String(f.webkitRelativePath || f.name || '').replace(/\\/g, '/'),
      }));
      // Detect if the teacher accidentally picked the inner program/ subfolder (paths look like "program/packets-results.html" with no outer kit folder)
      const hasOuterProgramPath = rawPaths.some(p => /^.+\/program\/packets-results\.html$/i.test(p.rel));
      const looksLikeProgramSubfolder = !hasOuterProgramPath
        && rawPaths.some(p => /^[^/]+\/packets-results\.html$/i.test(p.rel));
      if (looksLikeProgramSubfolder) {
        setText('status', 'Selected the inner program subfolder instead of the outer kit folder.');
        showProblem('Choose the outer teaching kit folder that contains Start here.html and the program/ folder.');
        return;
      }
      // Support both normal extraction (kit/program/...) and Windows double-nested extraction (kit/kit/program/...)
      let basePrefix = '';
      const marker = rawPaths.find(p => /^.+\/program\/packets-results\.html$/i.test(p.rel));
      if (marker) {
        const at = marker.rel.toLowerCase().lastIndexOf('program/packets-results.html');
        basePrefix = marker.rel.slice(0, at);
      }
      const byPath = new Map();
      for (const item of rawPaths) {
        let stripped;
        if (basePrefix && item.rel.startsWith(basePrefix)) {
          stripped = item.rel.slice(basePrefix.length);
        } else {
          const idx = item.rel.indexOf('/');
          stripped = idx >= 0 ? item.rel.slice(idx + 1) : item.rel;
        }
        byPath.set(stripped, item.file);
      }
      try {
        setText('status', 'Checking extracted kit files…');
        const audit = await store.checkFiles(inventory, async relPath => {
          const f = byPath.get(relPath);
          return f ? f.arrayBuffer() : null;
        }, root.crypto, (done, total) => showProgress(done, total, 'Checking extracted files'));
        showProgress(0, 0);
        if (audit.ok) {
          setText('status', 'All ' + inventory.files.length + ' kit files verified for version ' + inventory.version + '.');
          if ($('status')) $('status').setAttribute('data-ok', 'true');
        } else {
          setText('status', 'Some kit files are missing or changed.');
          showProblem('Extract the full teaching kit again before going offline.');
          showMissing(audit.missing, audit.changed);
        }
      } catch (err) {
        showProgress(0, 0);
        showProblem((err && err.message) || 'Could not check the selected folder.');
      }
    });
  }

  function initTabletMode() {
    show('folder', false);
    show('tablet', true);
    if (!store) {
      setText('status', 'The offline setup helper is missing.');
      showProblem('Reload this page while connected to your school.');
      return;
    }
    if (inventory) {
      const audioNote = inventory.audioMode === 'compact' ? ' · Compact edition (without bulk audio)' : ' · Full edition';
      setText('size', 'Current kit ' + inventory.version + ' · ' + inventory.files.length + ' files · ' + formatSize(inventory.bytes) + audioNote + '.');
    }

    let availableBytes = NaN;
    let latestInfo = null;
    let activeWorker = null;

    async function updateCapacity() {
      if (!navigator.storage || typeof navigator.storage.estimate !== 'function') return;
      try {
        const est = await navigator.storage.estimate();
        let persistNote = '';
        if (typeof navigator.storage.persisted === 'function') {
          try {
            const kept = await navigator.storage.persisted();
            persistNote = kept
              ? ' (persistent storage granted)'
              : ' (best-effort storage — keep private teacher files saved separately)';
          } catch (_) {}
        }
        if (Number.isFinite(est.quota) && Number.isFinite(est.usage)) {
          availableBytes = Math.max(0, est.quota - est.usage);
          setText('capacity', 'Estimated browser storage available: ' + formatSize(availableBytes) + persistNote + '.');
        }
      } catch (_) {}
    }

    function send(payload, onProgress) {
      return new Promise((resolve, reject) => {
        const worker = activeWorker || (navigator.serviceWorker && navigator.serviceWorker.controller);
        if (!worker) { reject(Error('Offline setup worker is not ready. Reload this page while connected.')); return; }
        const channel = new MessageChannel();
        channel.port1.onmessage = event => {
          const msg = event.data || {};
          if (typeof msg.done === 'number' && typeof msg.total === 'number') {
            if (onProgress) onProgress(msg.done, msg.total);
            return;
          }
          channel.port1.close();
          if (msg.error) reject(Error(msg.error));
          else resolve(msg.result);
        };
        worker.postMessage(Object.assign({ kind: FORMAT }, payload), [channel.port2]);
      });
    }

    function applyState(state) {
      showProblem('');
      const hasCurrent = !!(state && state.version);
      const pending = state && state.pending;
      if (pending) {
        show('pending', true);
        setText('pending', 'Incomplete download for version ' + pending.version + ' (' + pending.remaining + ' of ' + pending.count + ' files remaining).');
        show('cancel', true);
      } else {
        show('pending', false);
        show('cancel', false);
      }
      show('verify', hasCurrent);
      show('rollback', !!(state && state.previous));
      showMissing(state && state.missing, []);

      if (hasCurrent) {
        const checks = state.checked || {};
        const subjectLabels = { reading: 'Reading (Comprehension)', math: 'Math (Math practice)', review: 'Review (Add up results)' };
        const doneList = ['reading', 'math', 'review'].filter(k => checks[k]).map(k => subjectLabels[k]);
        const todoList = ['reading', 'math', 'review'].filter(k => !checks[k]).map(k => subjectLabels[k]);
        if (state.ready) {
          setText('status', 'Offline kit ' + state.version + ' is verified and ready (' + formatSize(state.bytes) + ').');
          if ($('status')) $('status').setAttribute('data-ok', 'true');
        } else if (state.missing && state.missing.length) {
          if ($('status')) $('status').removeAttribute('data-ok');
          setText('status', 'Saved kit ' + state.version + ' is missing ' + state.missing.length + ' file(s).');
          showProblem('Your browser removed some saved tools to free space. Reconnect to your school, select Check available version and Prepare offline, then reopen your separately saved private teacher file.');
        } else {
          if ($('status')) $('status').removeAttribute('data-ok');
          setText('status', 'Saved kit ' + state.version + ' (' + formatSize(state.bytes) + '). Disconnect, restart, then select Check saved files.');
        }
        setText('checked',
          'Offline subject checks — Done: ' + (doneList.length ? doneList.join(', ') : 'none yet') +
          (todoList.length ? ' · Still needed: ' + todoList.join(', ') : '') +
          (state.audited ? ' · Files verified offline.' : ' · Offline file check still needed.'));
      } else {
        setText('status', 'Not prepared for offline use on this device yet. Select Check available version while connected.');
        setText('checked', '');
      }
    }

    async function refreshStatus() {
      try {
        const state = await send({ action: 'status' });
        applyState(state);
        if (!state.version || state.pending) show('install', !!latestInfo);
      } catch (err) {
        showProblem((err && err.message) || 'Could not read offline kit status.');
      }
    }

    async function checkUpdate() {
      showProblem('');
      await updateCapacity();
      try {
        setText('status', 'Checking available kit version…');
        latestInfo = await send({ action: 'check-update' });
        setText('size', 'Available version ' + latestInfo.version + ' · ' + latestInfo.count + ' files · ' + formatSize(latestInfo.bytes) + '.');
        show('install', true);
        if (Number.isFinite(availableBytes) && availableBytes < latestInfo.bytes) {
          showProblem('Not enough free browser storage for this kit (' + formatSize(latestInfo.bytes) + ' needed, ' + formatSize(availableBytes) + ' available). Free space before installing.');
        } else {
          setText('status', 'Version ' + latestInfo.version + ' is ready to prepare offline.');
        }
      } catch (err) {
        showProblem((err && err.message) || 'Could not check for an update. Confirm you are connected to your school.');
      }
    }

    async function installKit() {
      showProblem('');
      if (!latestInfo) await checkUpdate();
      if (!latestInfo) return;
      try {
        setText('status', 'Downloading and verifying version ' + latestInfo.version + '…');
        const res = await send(
          { action: 'install', version: latestInfo.version, available: availableBytes, boot },
          (done, total) => showProgress(done, total, 'Preparing offline files')
        );
        showProgress(0, 0);
        show('install', false);
        if (navigator.storage && typeof navigator.storage.persist === 'function') {
          try { await navigator.storage.persist(); } catch (_) {}
        }
        await updateCapacity();
        applyState(res);
      } catch (err) {
        showProgress(0, 0);
        showProblem((err && err.message) || 'Setup stopped before finishing. Your previous working copy was kept.');
        refreshStatus();
      }
    }

    async function verifyKit() {
      showProblem('');
      try {
        setText('status', 'Verifying saved offline files…');
        const res = await send(
          { action: 'verify', offline: navigator.onLine === false, boot },
          (done, total) => showProgress(done, total, 'Verifying saved files')
        );
        showProgress(0, 0);
        applyState(res);
        if (res && res.audit && !res.audit.ok) {
          showProblem('Some saved files are missing or damaged. Reconnect and prepare offline again.');
          showMissing(res.audit.missing, res.audit.changed);
        } else if (res && res.audit && res.audit.ok && !res.audited) {
          setText('status', 'All saved files matched! To finish offline readiness, disconnect from all networks, close and reopen this kit, then select Check saved files again.');
        }
      } catch (err) {
        showProgress(0, 0);
        showProblem((err && err.message) || 'Could not verify saved files.');
      }
    }

    async function rollbackKit() {
      showProblem('');
      try {
        const res = await send({ action: 'rollback' });
        applyState(res);
      } catch (err) {
        showProblem((err && err.message) || 'Could not switch to the previous version.');
      }
    }

    async function cancelPending() {
      showProblem('');
      try {
        const res = await send({ action: 'cancel' });
        applyState(res);
      } catch (err) {
        showProblem((err && err.message) || 'Could not discard the incomplete download.');
      }
    }

    if ($('check')) $('check').addEventListener('click', checkUpdate);
    if ($('install')) $('install').addEventListener('click', installKit);
    if ($('verify')) $('verify').addEventListener('click', verifyKit);
    if ($('rollback')) $('rollback').addEventListener('click', rollbackKit);
    if ($('cancel')) $('cancel').addEventListener('click', cancelPending);

    if (!navigator.serviceWorker) {
      setText('status', 'Offline tablet setup is not supported in this browser.');
      showProblem('Use Safari on iPad, Chrome on Android/Chromebook, or the extracted computer folder.');
      return;
    }

    updateCapacity();
    navigator.serviceWorker.register('./teacher-kit-sw.js', { scope: './' }).then(reg => {
      activeWorker = reg.active || reg.waiting || reg.installing || navigator.serviceWorker.controller;
      return navigator.serviceWorker.ready;
    }).then(reg => {
      activeWorker = reg.active || navigator.serviceWorker.controller;
      return refreshStatus();
    }).catch(() => {
      showProblem('Could not register offline support for teacher-kit/. Open this page over HTTPS from your school.');
    });
  }

  function buildReadinessReport() {
    const lines = [
      'AlloFlow Offline Teaching Kit — Readiness Report',
      'Date: ' + new Date().toISOString().slice(0, 10),
      'Mode: ' + (root.location && root.location.protocol === 'file:' ? 'Extracted folder (file:)' : 'Prepared tablet/browser (' + ((root.location && root.location.protocol) || 'unknown') + ')'),
      'Online now: ' + (navigator.onLine ? 'yes' : 'no'),
      'Kit version: ' + ((inventory && inventory.version) || 'unloaded'),
      'Audio mode: ' + ((inventory && inventory.audioMode) || 'full'),
      'Listed files: ' + (inventory && Array.isArray(inventory.files) ? inventory.files.length : 0),
      'Total size: ' + (inventory && inventory.bytes ? formatSize(inventory.bytes) : 'unknown'),
      'Status: ' + (($('status') && $('status').textContent) || '').trim(),
    ];
    if ($('problem') && !$('problem').hidden && $('problem').textContent.trim()) {
      lines.push('Problem: ' + $('problem').textContent.trim());
    }
    if ($('capacity') && $('capacity').textContent.trim()) {
      lines.push('Storage: ' + $('capacity').textContent.trim());
    }
    if ($('checked') && $('checked').textContent.trim()) {
      lines.push('Subjects: ' + $('checked').textContent.trim());
    }
    const missingItems = $('missing') ? $('missing').querySelectorAll('li').length : 0;
    lines.push('Missing or changed items: ' + missingItems);
    lines.push('Privacy: Contains kit diagnostics only. No student, class, or private teacher data.');
    return lines.join('\n');
  }

  function wireReadinessReport() {
    const btn = $('copy-report');
    const fallback = $('report-fallback');
    if (!btn) return;
    btn.addEventListener('click', () => {
      const report = buildReadinessReport();
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard.writeText(report).then(() => {
          if (fallback) fallback.hidden = true;
          setText('report-status', 'Copied privacy-safe readiness report (no student or class data).');
        }).catch(() => {
          if (fallback) {
            fallback.value = report;
            fallback.hidden = false;
            fallback.focus();
            fallback.select();
          }
          setText('report-status', 'Clipboard is unavailable here. Copy the readiness report text below.');
        });
      } else {
        if (fallback) {
          fallback.value = report;
          fallback.hidden = false;
          fallback.focus();
          fallback.select();
        }
        setText('report-status', 'Readiness report ready below (select and copy; contains no student or class data).');
      }
    });
  }

  function start() {
    populateMoreTools();
    wireAudioChecks();
    wireReadinessReport();
    if (root.location && root.location.protocol === 'file:') initFolderMode();
    else initTabletMode();
  }

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', start);
  else start();
})(window, document);
