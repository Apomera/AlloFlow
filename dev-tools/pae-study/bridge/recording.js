// Some mobile media players make range requests outside the page's service
// worker. Play a verified local Blob when the learner has saved this clip.
// The catalog contains public paths and digests only. Never create a cache
// on a first visit or read downloads from an unrelated registration.
const practiceRecordings = (() => {
  const pending = new WeakMap();
  function create(path, savedOnly = false) {
    let controlled = false;
    try {
      controlled = /^https?:$/.test(location.protocol) &&
        navigator.serviceWorker?.controller?.scriptURL === new URL('./pae-offline-sw.js', location.href).href;
    } catch (_) { /* Restricted browsers can still play the recording directly. */ }
    if (!controlled || typeof URL.createObjectURL !== 'function') {
      if (savedOnly) throw Error('No verified download');
      return new Audio(path);
    }
    const audio = new Audio();
    pending.set(audio, path);
    return audio;
  }
  async function cached(path) {
    const file = path.replace(/^\.\//, '');
    if (!/^pae_(?:(?:bridge|multilingual|prelit)_)?audio\/(?:[a-z]{2}\/)?[a-z0-9_-]+\.mp3$/.test(file)) return null;
    const base = new URL('./', location.href);
    const directory = await caches.match(new URL('pae-offline-sw.js', base).href, { cacheName: 'alloflow-pae-v2-catalog' });
    if (!directory) return null;
    const index = await directory.json();
    if (!/^[0-9a-f]{20}$/.test(index.version) || !index.files?.[file]) return null;
    const response = await caches.match(new URL(file, base).href, { cacheName: 'alloflow-pae-v2-' + index.version });
    if (!response) return null;
    const bytes = await response.arrayBuffer();
    const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
    if (btoa(String.fromCharCode(...hash)) !== index.files[file]) throw Error('Download incomplete');
    return new Blob([bytes], { type: 'audio/mpeg' });
  }
  async function playLocal(audio, path, active, options) {
    const blob = await cached(path);
    if (!active()) return;
    if (blob) {
      const src = URL.createObjectURL(blob);
      const release = () => URL.revokeObjectURL(src);
      const failure = audio.onerror;
      // A browser may be able to decode the original URL but lack support
      // for MP3 blobs. Let the ordinary media path have a chance as well.
      audio.onerror = null;
      audio.src = src;
      try {
        await audio.play();
      } catch (err) {
        release();
        if (!active()) return;
        audio.onerror = failure;
        if (err.name !== 'NotSupportedError') throw err;
        // Some phones support Web Audio but cannot play an MP3 Blob in an
        // audio element. Decode the same checked bytes before trying a URL.
        if (options.buffered) {
          try { await options.buffered(blob); return; }
          catch (_) { if (!active()) return; }
        }
        if (options.savedOnly) throw err;
        audio.src = path;
        return audio.play();
      }
      audio.onerror = failure;
      if (!active()) { release(); audio.pause(); return; }
      // Media already loaded can resume after a pause, including slow replay.
      for (const name of ['ended', 'error', 'pause', 'emptied']) audio.addEventListener(name, release, { once: true });
      return;
    }
    if (options.savedOnly) throw Error('Missing saved recording');
    audio.src = path;
    return audio.play();
  }
  function play(audio, active, options = {}) {
    const path = pending.get(audio);
    pending.delete(audio);
    if (!path && options.savedOnly) throw Error('No verified recording');
    return path ? playLocal(audio, path, active, options) : audio.play();
  }
  async function checkAudio() {
    const blob = await cached('pae_bridge_audio/intro.mp3');
    if (!blob) return false;
    const item = new Audio();
    const url = URL.createObjectURL(blob);
    let loaded = false;
    try {
      loaded = await new Promise(resolve => {
        const timer = setTimeout(() => resolve(false), 4500);
        item.onloadedmetadata = () => { clearTimeout(timer); resolve(item.duration > 0); };
        item.onerror = () => { clearTimeout(timer); resolve(false); };
        item.preload = 'metadata';
        item.src = url;
        item.load();
      });
    } finally { URL.revokeObjectURL(url); }
    if (loaded) return true;
    const AudioEngine = window.AudioContext || window.webkitAudioContext;
    if (!AudioEngine) return false;
    const engine = new AudioEngine();
    try {
      const decoded = await engine.decodeAudioData(await blob.arrayBuffer());
      return decoded.duration > 0;
    } catch (_) { return false; }
    finally { try { await engine.close(); } catch (_) {} }
  }
  return { create, play, checkAudio };
})();
