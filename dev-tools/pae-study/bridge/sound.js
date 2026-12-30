// Prefer the recorded lesson. A browser voice is used only when it is local
// and matches the language. The text and pictures always remain available.
function createSound(unavailable, slow = () => false) {
  let playing, clip, utterance, highlighted, sequence = 0, timer;
  let decoded, context;
  const synth = window.speechSynthesis;
  // Give delayed on-device voice lists time to populate before a language tap.
  try { synth?.getVoices(); } catch (_) {}
  function localVoice(lang) {
    try { return synth?.getVoices().find(v => v.localService && v.lang.toLowerCase().split(/[-_]/)[0] === lang); }
    catch (_) { return null; }
  }
  function releaseBuffer() {
    if (decoded) {
      decoded.onended = null;
      try { decoded.stop(); decoded.disconnect(); } catch (_) {}
      decoded = null;
    }
    if (context) {
      try { context.close().catch(() => {}); } catch (_) {}
      context = null;
    }
  }
  function stop() {
    ++sequence;
    clearTimeout(timer);
    releaseBuffer();
    try { if (clip) clip.pause(); } catch (_) {}
    try { if (utterance && synth) synth.cancel(); } catch (_) {}
    utterance = null;
    clip = null;
    highlighted?.classList.remove('playing');
    highlighted = null;
    if (playing) {
      playing.classList.remove('playing');
      playing.removeAttribute('aria-pressed');
    }
    playing = null;
  }
  function speak(button, text, lang, url, preferVoice = false, onDone, highlight, options = {}) {
    const toggle = button && playing === button;
    stop();
    if (toggle) return;
    highlighted = highlight;
    highlighted?.classList.add('playing');
    playing = button;
    if (button) {
      button.classList.add('playing');
      button.setAttribute('aria-pressed', 'true');
    }
    const run = sequence;
    let voiceTried = false, recordingTried = false;
    function done() {
      if (run !== sequence) return;
      stop();
      onDone?.();
    }
    function fallback() {
      if (run !== sequence) return;
      if (options.savedOnly) {
        stop();
        options.failed?.();
        return;
      }
      if (!voiceTried && text) return voice();
      if (!recordingTried && url) return recording();
      stop();
      unavailable(button, text, lang);
      options.failed?.();
    }
    function voice() {
      voiceTried = true;
      try {
        const installed = localVoice(lang);
        if (!installed || !window.SpeechSynthesisUtterance) return fallback();
        const line = utterance = new SpeechSynthesisUtterance(text);
        line.voice = installed;
        line.lang = installed.lang;
        line.rate = slow() ? 0.68 : 0.88;
        line.onend = done;
        line.onerror = fallback;
        synth.speak(line);
      } catch (_) { fallback(); }
    }
    function recording() {
      recordingTried = true;
      if (!/^pae_(?:bridge_audio|audio|multilingual_audio|prelit_audio)\/(?:[a-z]{2}\/)?[a-z0-9_-]+\.mp3$/.test(url)) return fallback();
      let handedOff = false;
      try {
        const item = clip = practiceRecordings.create('./' + url, options.savedOnly);
        const rate = slow() ? 0.75 : 1;
        item.defaultPlaybackRate = item.playbackRate = rate;
        item.preservesPitch = true;
        const active = () => run === sequence && !handedOff;
        const buffered = async blob => {
          const AudioEngine = window.AudioContext || window.webkitAudioContext;
          if (!AudioEngine || !active()) throw Error('Decoder unavailable');
          const engine = context = new AudioEngine();
          try {
            if (engine.state === 'suspended') await engine.resume();
            const data = await engine.decodeAudioData(await blob.arrayBuffer());
            if (!active()) return;
            if (!(data.duration > 0) || engine.state !== 'running') throw Error('Decoder unavailable');
            const source = decoded = engine.createBufferSource();
            source.buffer = data;
            source.playbackRate.value = rate;
            source.connect(engine.destination);
            source.onended = done;
            source.start();
            clearTimeout(timer);
          } catch (error) {
            if (engine === context) releaseBuffer();
            throw error;
          }
        };
        const tryVoice = () => {
          if (handedOff || run !== sequence) return;
          handedOff = true;
          clearTimeout(timer);
          releaseBuffer();
          item.pause();
          fallback();
        };
        timer = setTimeout(tryVoice, 5500);
        item.onplaying = () => { if (run === sequence) clearTimeout(timer); };
        item.onended = done;
        item.onerror = tryVoice;
        practiceRecordings.play(item, active, { savedOnly: options.savedOnly, buffered })?.catch(tryVoice);
      } catch (_) { fallback(); }
    }
    if (options.savedOnly || (url && !preferVoice)) recording(); else voice();
  }
  return { stop, speak, hasVoice: lang => !!window.SpeechSynthesisUtterance && !!localVoice(lang) };
}
