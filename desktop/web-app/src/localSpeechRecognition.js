// Electron has no built-in speech service. Use the managed Whisper proxy
// only on the desktop app, without prompting for a mic until start().
export function installDesktopSpeechRecognition(win) {
  if (!win || win._isDesktopBundledApp !== true || win.SpeechRecognition || win.webkitSpeechRecognition) return;
  win.SpeechRecognition = AlloLocalSpeechRecognition;
  win.__alloLocalSRShim = true;
}

class AlloLocalSpeechRecognition {
  constructor() {
    this.continuous = false; this.interimResults = false; this.lang = 'en-US';
    this.onresult = null; this.onerror = null; this.onend = null; this.onstart = null;
    this.onspeechstart = null; this.onspeechend = null;
    this._rec = null; this._stream = null; this._chunks = null; this._maxTimer = null;
    this._audioCtx = null; this._analyser = null; this._vadTimer = null;
    this._starting = false; this._ending = false; this._discard = false;
    this._speechSeen = false; this._speechMs = 0; this._speechStartedAt = 0; this._lastVoiceAt = 0;
  }
  _fireError(code) { try { if (this.onerror) this.onerror({ error: code }); } catch (_) {} this._teardown(); }
  _teardown() {
    try { if (this._maxTimer) clearTimeout(this._maxTimer); } catch (_) {}
    try { if (this._vadTimer) clearTimeout(this._vadTimer); } catch (_) {}
    this._maxTimer = null;
    this._vadTimer = null;
    try { if (this._analyser) this._analyser.disconnect(); } catch (_) {}
    try { if (this._audioCtx) this._audioCtx.close(); } catch (_) {}
    this._analyser = null; this._audioCtx = null;
    try { if (this._stream) this._stream.getTracks().forEach((tr) => tr.stop()); } catch (_) {}
    this._rec = null; this._stream = null;
    this._starting = false; this._ending = false; this._discard = false;
    this._speechSeen = false; this._speechMs = 0; this._speechStartedAt = 0; this._lastVoiceAt = 0;
    try { if (this.onend) this.onend(); } catch (_) {}
  }
  _startTurnDetection() {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx || !this._stream) return;
    try {
      this._audioCtx = new Ctx();
      this._analyser = this._audioCtx.createAnalyser();
      this._analyser.fftSize = 1024;
      this._audioCtx.createMediaStreamSource(this._stream).connect(this._analyser);
      const samples = new Float32Array(this._analyser.fftSize);
      let lastTick = Date.now();
      const tick = () => {
        if (!this._rec || this._rec.state === 'inactive' || this._ending) return;
        this._analyser.getFloatTimeDomainData(samples);
        let sum = 0;
        for (let i = 0; i < samples.length; i++) sum += samples[i] * samples[i];
        const now = Date.now();
        const elapsed = Math.max(20, Math.min(100, now - lastTick));
        lastTick = now;
        if (Math.sqrt(sum / samples.length) >= 0.01) {
          this._speechMs += elapsed;
          this._lastVoiceAt = now;
          if (!this._speechSeen && this._speechMs >= 180) {
            this._speechSeen = true;
            this._speechStartedAt = now;
            try { if (this.onspeechstart) this.onspeechstart(); } catch (_) {}
          }
        } else if (!this._speechSeen) {
          this._speechMs = 0;
        }
        const naturalPause = this._speechSeen && this._speechMs >= 250 && now - this._lastVoiceAt >= 750;
        const turnLimit = this._speechSeen && now - this._speechStartedAt >= 12000;
        if (naturalPause || turnLimit) {
          try { if (this.onspeechend) this.onspeechend(); } catch (_) {}
          this.stop();
          return;
        }
        this._vadTimer = setTimeout(tick, 50);
      };
      this._vadTimer = setTimeout(tick, 50);
    } catch (_) {
      try { if (this._audioCtx) this._audioCtx.close(); } catch (__) {}
      this._audioCtx = null; this._analyser = null;
    }
  }
  start() {
    if (this._starting || this._ending || (this._rec && this._rec.state !== 'inactive')) return;
    this._starting = true; this._discard = false;
    const self = this;
    (async () => {
      let st = null;
      try { const r = await fetch('/api/asr/status'); if (r.ok) st = await r.json(); } catch (_) {}
      if (!(st && st.running)) { self._fireError('service-not-allowed'); return; }
      try {
        self._stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      } catch (_) { self._fireError('not-allowed'); return; }
      try {
        self._starting = false;
        self._chunks = [];
        self._rec = new MediaRecorder(self._stream);
        self._rec.ondataavailable = (e) => { if (e.data && e.data.size) self._chunks.push(e.data); };
        self._rec.onstop = async () => {
          const chunks = self._chunks || [];
          const mime = (self._rec && self._rec.mimeType) || 'audio/webm';
          try {
            if (!self._discard && chunks.length) {
              const form = new FormData();
              form.append('file', new Blob(chunks, { type: mime }), 'speech.webm');
              form.append('response_format', 'json');
              form.append('temperature', '0');
              const lang2 = String(self.lang || '').slice(0, 2).toLowerCase();
              if (lang2 && lang2 !== 'au') form.append('language', lang2);
              const res = await fetch((st && st.proxyUrl) || '/api/asr/transcribe', { method: 'POST', body: form });
              if (res.ok) {
                const data = await res.json();
                const text = String((data && (data.text || data.transcription)) || '').replace(/\[[^\]]*\]/g, '').replace(/\s+/g, ' ').trim();
                if (text && self.onresult) {
                  // Whisper does not return a calibrated recognition
                  // confidence. Omitting it preserves the command
                  // router's low-confidence confirmation safeguard.
                  const alt = { transcript: text };
                  const result = [alt]; result.isFinal = true;
                  try { self.onresult({ results: [result], resultIndex: 0 }); } catch (_) {}
                } else if (!text) {
                  try { if (self.onerror) self.onerror({ error: 'no-speech' }); } catch (_) {}
                }
              }
            }
          } catch (_) {}
          self._teardown();
        };
        self._rec.start();
        try { if (self.onstart) self.onstart(); } catch (_) {}
        // Match browser SpeechRecognition: close and transcribe a turn
        // after a natural pause, then the continuous command loop's
        // onend handler starts the next turn. No second mic is opened.
        self._startTurnDetection();
        // Bound idle buffering without sending a minute of silence to
        // Whisper; onend restarts a fresh listening window.
        self._maxTimer = setTimeout(() => { self._discard = true; try { self.stop(); } catch (_) {} }, 60000);
      } catch (_) { self._fireError('audio-capture'); }
    })();
  }
  stop() {
    if (this._ending) return;
    this._ending = true;
    try { if (this._vadTimer) clearTimeout(this._vadTimer); } catch (_) {}
    this._vadTimer = null;
    try { if (this._rec && this._rec.state !== 'inactive') { this._rec.stop(); return; } } catch (_) {}
    this._teardown();
  }
  abort() { this._discard = true; try { if (this._rec) this._rec.ondataavailable = null; } catch (_) {} this.stop(); }
}
