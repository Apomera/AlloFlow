function createPageReader() {
  // The short course has its own voice queue and translations. Use the
  // shared Page Reader's visibility, language and text extraction rules.
  function readerAllowed() {
    return ['language', 'goal', 'home', 'learn', 'result'].includes(screen) && !p.quiet &&
      document.documentElement.dataset.udlSrQuiet !== '1' && document.documentElement.dataset.alloSrQuiet !== '1' &&
      !window.AlloPacketUdl?.isScreenReaderQuiet?.() && !window.AlloPathwaySpeech?.isScreenReaderQuiet?.();
  }
  const reader = $('gr-reader-dock');
  let parts = [], partIndex = 0;
  function readingParts() {
    // No editable fields, profile screens, hidden dictation text or answer key.
    const heading = $('stage').querySelector('h1');
    const selected = [
      'h2', 'h3', 'p', '.select-language', '.goal-card', '.english-line > bdi', '.gloss > span',
      '#caption > bdi', '.question > .gloss', '.tip-body strong', '.tip-body bdi', '.unit-line strong', 'button.answer',
      '.step-buttons button', '[data-do="try-english"]', '[data-do="continue"]', '[data-do="today"]'
    ];
    const rows = [];
    for (const el of [heading, ...$('stage').querySelectorAll(selected.join(','))]) {
      if (!el || !stepText.visible(el) || el.closest('.sr-only, [data-save-note], #message')) continue;
      // A language change inside one phrase keeps its own voice.
      const targets = el.querySelectorAll('bdi[lang], span[lang]');
      const units = targets.length ? targets : [el];
      for (const unit of units) {
        if (!stepText.visible(unit)) continue;
        const image = unit.querySelector('svg[aria-label]');
        const line = stepText.text(unit) || image?.getAttribute('aria-label');
        if (!line || rows.some(r => r.node === unit)) continue;
        rows.push({ node: unit, target: el.closest('button') || unit, line,
          code: image && !unit.textContent.trim() ? 'en' : stepText.lang(unit) });
      }
    }
    return rows;
  }
  function readerRecording(line, code) {
    // Play a recording only when it says the words shown in this step.
    const key = course.spoken.find(id => course.ui[code]?.[id] === line);
    if (key && (code === 'en' || key === 'intro' || course.spokenLocal.includes(key))) return spokenAudio(key, code);
    if (code === 'en' && course.answerClips[line]) return 'pae_bridge_audio/' + course.answerClips[line] + '.mp3';
    if (screen !== 'learn') return '';
    const { q } = active();
    if (code === 'en') {
      if (line === q.question) return q.questionAudio;
      if (line === (q.passage || q.text) && q.audio) return q.audio;
      for (const option of q.choices || []) {
        const choice = option[0] === '@' && cards[option.slice(1)];
        if (choice && (choice.example || choice.en) === line) return choice.audio;
      }
    }
    const item = cards[q.card || q.listen];
    if (code === 'en' && item && line === (item.example || item.en)) return item.audio;
    if (item && item.meaning?.[code] === line) return nativeAudio(item, code);
    return '';
  }
  function stopReading() {
    if (!reader.open) return;
    audio.stop();
    parts = [];
    reader.close();
    $('step-line').textContent = '';
  }
  function readStep() {
    if (!readerAllowed() || !reader.open) return stopReading();
    const { line, code } = parts[partIndex];
    $('step-missing').hidden = true;
    audio.speak($('step-say'), line, code, readerRecording(line, code));
  }
  function readerPosition(index) {
    audio.stop();
    partIndex = index;
    const { line, code } = parts[index];
    $('step-line').lang = code;
    $('step-line').textContent = line;
    $('step-missing').hidden = true;
    $('step-position').textContent = fmt(index + 1) + ' / ' + fmt(parts.length);
    $('step-prev').setAttribute('aria-disabled', String(!index));
    $('step-next').setAttribute('aria-disabled', String(index + 1 === parts.length));
  }
  function offerReader() {
    stopReading();
    $('gr-launch-btn')?.remove();
    if (!readerAllowed() || typeof reader.showModal !== 'function') return;
    const launch = document.createElement('button');
    launch.type = 'button';
    launch.id = 'gr-launch-btn';
    launch.className = 'subtle gr-launch-btn';
    launch.setAttribute('aria-haspopup', 'dialog');
    launch.setAttribute('aria-controls', reader.id);
    launch.textContent = t('stepReader');
    launch.addEventListener('click', () => {
      if (!readerAllowed() || busy) return;
      parts = readingParts();
      if (!parts.length) return;
      for (const [id, key] of Object.entries({
        title: 'stepReader', close: 'cancel', say: 'listen', stop: 'stop',
        prev: 'back', next: 'next', find: 'stepFind', missing: 'soundHelp'
      })) $('step-' + id).textContent = t(key);
      readerPosition(0);
      reader.showModal();
      $('step-say').focus();
    });
    $('foot').prepend(launch);
  }
  function syncReader() {
    if (readerAllowed() === !!$('gr-launch-btn')) return;
    const restore = reader.open || document.activeElement?.id === 'gr-launch-btn';
    offerReader();
    if (restore) ($('stage').querySelector('[data-do="quiet"]') || $('stage')).focus();
  }
  window.addEventListener('alloflow:udl-change', syncReader);
  window.addEventListener('alloflow-udl-change', syncReader);
  $('step-close').addEventListener('click', stopReading);
  reader.addEventListener('cancel', event => { event.preventDefault(); stopReading(); });
  $('step-stop').addEventListener('click', () => audio.stop());
  $('step-say').addEventListener('click', readStep);
  function moveStep(delta) {
    const index = partIndex + delta;
    if (index < 0 || index >= parts.length) return;
    readerPosition(index);
    readStep();
  }
  $('step-prev').addEventListener('click', () => moveStep(-1));
  $('step-next').addEventListener('click', () => moveStep(1));
  $('step-find').addEventListener('click', () => {
    const target = parts[partIndex]?.target;
    stopReading();
    if (!target?.isConnected) return;
    if (target.tabIndex < 0 && !target.hasAttribute('tabindex')) {
      target.tabIndex = -1;
      target.addEventListener('blur', () => target.removeAttribute('tabindex'), { once: true });
    }
    target.focus();
    target.scrollIntoView?.({ block: 'center' });
  });
  return { offer: offerReader, close: stopReading, open: () => reader.open };
}
