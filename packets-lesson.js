// This page receives data only. The local player builds the sandboxed document.
(function (w, doc) {
  'use strict';
  const $ = id => doc.getElementById(id), loader = w.AlloWordSoundsTakeHome;
  const kind = 'alloflow-packet-store', fragment = location.hash;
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
    return w.AlloPacketBuilder.withCodeName(html, code);
  }
  function warn(message) {
    $('warning').hidden = false;
    $('warning').textContent = message;
  }
  function play(html, lesson) {
    const frame = doc.createElement('iframe');
    frame.title = 'My practice';
    frame.setAttribute('sandbox', 'allow-scripts allow-downloads');
    frame.setAttribute('allow', 'autoplay');
    const key = 'alloflow-take-home:' + lesson.lessonId + ':' + lesson.revision + ':' + encodeURIComponent(lesson.classCode.toLowerCase());
    const local = 'packets-private:' + loader.sha256(fragment).hex;
    const items = {};
    try {
      const prior = localStorage.getItem(local);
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
      if (m.kind === 'alloflow-packet-save' && typeof m.text === 'string' && m.text.length <= 4000000 &&
          /\.(csv|json)$/i.test(m.name) && Date.now() - last > 800) {
        last = Date.now();
        const a = doc.createElement('a');
        const href = URL.createObjectURL(new Blob([m.text], { type: 'application/octet-stream' }));
        a.href = href;
        a.download = 'Practice-results.' + (/\.csv$/i.test(m.name) ? 'csv' : 'json');
        a.click();
        setTimeout(() => URL.revokeObjectURL(href), 30000);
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
  async function start() {
    if (isOfflineOnly) {
      $('again').hidden = true;
      $('status').textContent = 'This school site is set up for offline files only. Ask your teacher for your offline practice file.';
      return;
    }
    $('again').hidden = true;
    $('status').textContent = 'Opening your lesson…';
    let ready;
    try {
      ready = await w.AlloPacketClassMailbox.open(fragment);
      const html = await render({ ...ready.lesson }, ready.submit);
      play(html, ready.lesson);
    } catch (e) {
      $('status').textContent = ready ? fail : e.message || fail;
      $('again').hidden = false;
    }
  }
  $('again').onclick = start;
  start();
})(window, document);
