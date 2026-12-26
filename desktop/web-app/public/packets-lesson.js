// This page receives data only. The local player builds the sandboxed document.
(function (w, doc) {
  'use strict';
  const $ = id => doc.getElementById(id), loader = w.AlloWordSoundsTakeHome;
  const kind = 'alloflow-packet-store', initialFragment = location.hash;
  let activeFragment = initialFragment;
  const fail = 'This lesson could not open. Ask your teacher to check the link.';
  const loaded = new Map();
  function needScript(src, ready) {
    if (ready()) return Promise.resolve();
    if (loaded.has(src)) return loaded.get(src);
    const p = new Promise((resolve, reject) => {
      const s = doc.createElement('script');
      s.src = src;
      s.async = false;
      s.onerror = () => { loaded.delete(src); s.remove(); reject(Error(fail)); };
      s.onload = () => ready() ? resolve() : s.onerror();
      doc.head.appendChild(s);
    });
    loaded.set(src, p);
    return p;
  }
  async function render(lesson, submit) {
    const kit = w.AlloPacketClass, id = lesson.blocks[0].activity;
    if (!kit.codeValid(lesson.classCode) || lesson.blocks.length !== 1 ||
        !Object.prototype.hasOwnProperty.call(kit.focus, id) || lesson.blocks[0].items.length > 120 ||
        typeof lesson.revision !== 'string' || !/^[a-z0-9._-]{1,120}$/i.test(lesson.revision)) throw Error(fail);
    const code = lesson.classCode;
    delete lesson.classCode;
    delete lesson.goDeeper;
    lesson.submit = submit;
    const opts = { loader, homeLanguages: lesson.homeLanguages, stationBilingual: w.AlloPacketStationBilingual };
    let html;
    if (id === 'math_ccc') {
      await needScript('packet_math_practice_builder.js', () => !!w.AlloPacketMathPractice);
      html = w.AlloPacketMathPractice.buildMathPracticePacket({ ...opts, lesson }).html;
    } else if (id && id.indexOf('manip_') === 0) {
      await needScript('packet_manipulative_builder.js', () => !!w.AlloPacketManipulatives);
      html = w.AlloPacketManipulatives.buildManipulativePacket({ ...opts, lesson }).html;
    } else if (id === 'read_along') {
      await Promise.all([
        needScript('packet_read_along_builder.js', () => !!w.AlloPacketReadAlong),
        needScript('packets_class_recordings.js', () => !!w.AlloPacketClassRecordings),
      ]);
      html = w.AlloPacketReadAlong.buildReadAlongPacket({ ...opts, made: w.AlloPacketClassRecordings.forPlayer(lesson) }).html;
    } else {
      await needScript('word_sounds_core.js', () => typeof w.createWordSoundsCore === 'function');
      opts.core = w.createWordSoundsCore({});
      opts.attributions = Array.isArray(lesson.classCredits) ? lesson.classCredits.filter(t => typeof t === 'string') : [];
      if (id === 'vocab_meaning') opts.labels = { intro: loader.CHECK_ADAPTERS[id].labels.vocab_meaning_intro };
      html = loader.buildHtml(lesson, opts);
    }
    if (submit?.lite && !html.includes('alloflow-packet-lite-submit')) throw Error('Refresh this page to load the encrypted Lite player.');
    return w.AlloPacketBuilder.withCodeName(html, code);
  }
  function warn(message) {
    $('warning').hidden = false;
    $('warning').textContent = message;
  }
  function play(html, lesson, submitLite) {
    const frame = doc.createElement('iframe');
    frame.title = 'My practice';
    frame.setAttribute('sandbox', 'allow-scripts allow-downloads');
    frame.setAttribute('allow', 'autoplay');
    const key = 'alloflow-take-home:' + lesson.lessonId + ':' + lesson.revision + ':' + encodeURIComponent(lesson.classCode.toLowerCase());
    const local = 'packets-private:' + loader.sha256(activeFragment).hex;
    const items = {};
    try {
      const _h = w && w.AlloPacketStudioHelpers;
      const prior = _h && typeof _h.readStorageItem === 'function' ? _h.readStorageItem(w, local, null) : localStorage.getItem(local);
      if (prior) items[key] = prior;
    } catch (_) { warn('Keep this tab open until your teacher receives your work.'); }
    const snap = JSON.stringify({ kind, items, parentOrigin: location.origin }).replace(/</g, '\\u003c');
    const block = '<script type="application/json" id="packet-store-snapshot">' + snap + '</script>';
    frame.srcdoc = html.replace(/<\/head>/i, () => block + '</head>');
    let last = 0;
    w.addEventListener('message', e => {
      if (e.source !== frame.contentWindow || e.origin !== 'null' || !e.data) return;
      const m = e.data;
      if (m.kind === kind && m.key === key) {
        try {
          if (m.value == null) localStorage.removeItem(local);
          else if (typeof m.value === 'string' && m.value.length <= 2000000) localStorage.setItem(local, m.value);
          else throw Error();
        } catch (_) { warn('Keep this tab open until your teacher receives your work.'); }
      }
      if (m.kind === 'alloflow-packet-lite-submit' && typeof submitLite === 'function'
          && typeof m.reqId === 'string' && typeof m.sid === 'string' && typeof m.payload === 'string') {
        submitLite(m.sid, m.payload, () => {
          frame.contentWindow?.postMessage({ kind: 'alloflow-packet-lite-collected', reqId: m.reqId }, '*');
        }).then(
          receipt => frame.contentWindow?.postMessage({ kind: 'alloflow-packet-lite-submit-reply', reqId: m.reqId, ok: receipt?.ok === true, filename: receipt?.filename }, '*'),
          err => frame.contentWindow?.postMessage({ kind: 'alloflow-packet-lite-submit-reply', reqId: m.reqId, ok: false, error: err?.message || 'failed' }, '*')
        );
      }
      if (m.kind === 'alloflow-packet-save' && typeof m.text === 'string' && m.text.length <= 4000000 &&
          /\.(csv|json)$/i.test(m.name) && Date.now() - last > 800) {
        last = Date.now();
        const _hb = w && w.AlloPacketStudioHelpers;
        const outName = 'Practice-results.' + (/\.csv$/i.test(m.name) ? 'csv' : 'json');
        if (_hb && typeof _hb.downloadBlob === 'function') {
          _hb.downloadBlob(doc, w, outName, m.text, 'application/octet-stream', { revokeMs: 30000 });
        } else {
          const a = doc.createElement('a');
          const href = URL.createObjectURL(new Blob([m.text], { type: 'application/octet-stream' }));
          a.href = href;
          a.download = outName;
          let ok = false;
          try {
            a.click();
            ok = true;
          } finally {
            setTimeout(() => { try { URL.revokeObjectURL(href); } catch (_) {} }, ok ? 30000 : 0);
          }
        }
      }
    });
    $('welcome').hidden = true;
    doc.body.appendChild(frame);
  }
  const offlineMeta = doc.querySelector('meta[name="alloflow-offline-only"]');
  const isOfflineOnly = !!(offlineMeta && String(offlineMeta.getAttribute('content') || '').trim() === '1');
  if (isOfflineOnly) {
    Array.prototype.forEach.call(doc.querySelectorAll('a[href*="packets-feedback.html"]'), function (a) { a.hidden = true; });
    const foot = doc.querySelector('footer');
    if (foot && !foot.querySelector('a:not([hidden])')) foot.hidden = true;
  }
  function showRosterPicker(roster) {
    const picker = $('roster-picker'), choices = $('roster-choices'), pinWrap = $('roster-pin-wrap'), pinInput = $('roster-pin'), filter = $('roster-filter'), errEl = $('roster-error');
    if (!picker || !choices) throw Error(fail);
    $('status').textContent = 'Pick your code name to open your lesson.';
    picker.hidden = false;
    if (pinWrap) pinWrap.hidden = !roster.pin;
    if (errEl) { errEl.hidden = true; errEl.textContent = ''; }
    const sorted = roster.entries.slice().sort((a, b) => a.code.localeCompare(b.code, undefined, { numeric: true, sensitivity: 'base' }));
    if (filter) filter.hidden = sorted.length <= 8;
    const renderChoices = (query) => {
      const q = String(query || '').trim().toLowerCase();
      choices.replaceChildren();
      for (const entry of sorted) {
        if (q && !entry.code.toLowerCase().includes(q)) continue;
        const btn = doc.createElement('button');
        btn.type = 'button';
        btn.className = 'btn';
        btn.style.minHeight = '44px';
        btn.style.margin = '4px';
        btn.textContent = entry.code;
        btn.onclick = async () => {
          if (roster.pin && String(pinInput?.value || '').trim() !== roster.pin) {
            if (errEl) { errEl.hidden = false; errEl.textContent = 'Check the class PIN on the board and try again.'; }
            pinInput?.focus();
            return;
          }
          if (errEl) { errEl.hidden = true; errEl.textContent = ''; }
          picker.hidden = true;
          $('status').textContent = 'Opening ' + entry.code + '’s lesson…';
          try {
            activeFragment = entry.fragment;
            const opened = await w.AlloPacketClassMailbox.open(entry.fragment);
            const html = await render({ ...opened.lesson }, opened.submit);
            play(html, opened.lesson, opened.submitLite);
          } catch (err) {
            picker.hidden = false;
            $('status').textContent = 'Pick your code name to open your lesson.';
            if (errEl) { errEl.hidden = false; errEl.textContent = err?.message || fail; }
          }
        };
        choices.appendChild(btn);
      }
    };
    if (filter) filter.oninput = () => renderChoices(filter.value);
    renderChoices('');
  }
  async function start() {
    if (isOfflineOnly) {
      $('again').hidden = true;
      $('status').textContent = 'This school site is set up for offline files only. Ask your teacher for your offline practice file.';
      return;
    }
    $('again').hidden = true;
    if ($('roster-picker')) $('roster-picker').hidden = true;
    $('status').textContent = 'Opening your lesson…';
    let ready;
    try {
      activeFragment = initialFragment;
      ready = await w.AlloPacketClassMailbox.open(initialFragment);
      if (ready && ready.kind === 'class-roster') {
        showRosterPicker(ready);
        return;
      }
      const html = await render({ ...ready.lesson }, ready.submit);
      play(html, ready.lesson, ready.submitLite);
    } catch (e) {
      $('status').textContent = ready ? fail : e.message || fail;
      $('again').hidden = false;
    }
  }
  $('again').onclick = start;
  start();
})(window, document);
