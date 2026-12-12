// Optional, local-only audio compaction. No resource, sentence or storage access.
(function () {
  'use strict';
  window.AlloModules = window.AlloModules || {};
  if (window.AlloModules.KaraokeEncoder) return;

  // Serialize karaoke MP3 work and prefer the cooperative encoder. Generating
  // or warming several clips can otherwise run multiple synchronous LAME loops
  // during playback, delaying sentence transitions and edit-mode updates.
  const _encodeKaraokeMp3 = async (pcmBytes, sampleRate, kbps) => {
    const _ah = window.AlloModules && window.AlloModules.AudioHelpers;
    if (!_ah) return Promise.reject(new Error('Audio helpers unavailable'));
    const encode = () => {
      if (typeof _ah.pcmToMp3Async === 'function') return _ah.pcmToMp3Async(pcmBytes, sampleRate || 24000, kbps || 64);
      if (typeof _ah.pcmToMp3 === 'function') return _ah.pcmToMp3(pcmBytes, sampleRate || 24000, kbps || 64);
      throw new Error('MP3 encoder unavailable');
    };
    const previous = window.__alloKaraokeMp3Queue || Promise.resolve();
    const next = Promise.resolve(previous).catch(() => {}).then(encode);
    window.__alloKaraokeMp3Queue = next.catch(() => {});
    return next;
  };

  // Use native PCM directly when the audio service verified the WAV layout.
  // Otherwise decode the recording, mix to mono and resample at 24 kHz.
  async function compact(blob, container) {
    if (!window.lamejs && typeof window.__alloEnsureLameJs === 'function') {
      await window.__alloEnsureLameJs();
    }
    const _ah = window.AlloModules && window.AlloModules.AudioHelpers;
    if (!window.lamejs || !_ah || (typeof _ah.pcmToMp3Async !== 'function' && typeof _ah.pcmToMp3 !== 'function')) return null;
    if (container && container.pcm) {
      try { return await _encodeKaraokeMp3(container.pcm, container.sampleRate, 64); }
      catch (error) { if (container.mime !== 'audio/wav') throw error; }
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    let ctx = null;
    try {
      ctx = new AudioCtx();
      const sourceBuffer = await blob.arrayBuffer();
      const decoded = await ctx.decodeAudioData(sourceBuffer.slice(0));
      const targetRate = 24000;
      const sourceRate = decoded.sampleRate || targetRate;
      const channelCount = Math.max(1, decoded.numberOfChannels || 1);
      const channels = [];
      for (let c = 0; c < channelCount; c++) channels.push(decoded.getChannelData(c));
      const frameCount = Math.max(1, Math.round((decoded.duration || (decoded.length / sourceRate)) * targetRate));
      const pcm16 = new Int16Array(frameCount);
      const ratio = sourceRate / targetRate;
      for (let i = 0; i < frameCount; i++) {
        const sourcePos = i * ratio;
        const i0 = Math.min(decoded.length - 1, Math.floor(sourcePos));
        const i1 = Math.min(decoded.length - 1, i0 + 1);
        const frac = sourcePos - i0;
        let sample = 0;
        for (let c = 0; c < channelCount; c++) {
          const data = channels[c];
          sample += ((data[i0] || 0) * (1 - frac)) + ((data[i1] || 0) * frac);
        }
        sample = Math.max(-1, Math.min(1, sample / channelCount));
        pcm16[i] = sample < 0 ? Math.round(sample * 32768) : Math.round(sample * 32767);
      }
      await new Promise(resolve => {
        try {
          if (typeof window.requestIdleCallback === 'function') window.requestIdleCallback(resolve, { timeout: 750 });
          else setTimeout(resolve, 0);
        } catch (_) { setTimeout(resolve, 0); }
      });
      return await _encodeKaraokeMp3(new Uint8Array(pcm16.buffer), targetRate, 64);
    } finally {
      try { if (ctx && typeof ctx.close === 'function') await ctx.close(); } catch (_) {}
    }
  }
  window.AlloModules.KaraokeEncoder = { compact };
})();
