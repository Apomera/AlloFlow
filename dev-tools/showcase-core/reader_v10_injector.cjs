'use strict';

/**
 * AlloFlow Showcase v10 — Unified Reading Tools & Sentence Karaoke TTS Injector.
 *
 * Wraps desktop/mcp/remediation_udl_reader_bar.cjs (Bucket-5 UDL Reading Tools Bar +
 * Synced WebVTT Karaoke Read-Along Player) AND adds a zero-cost, zero-egress Browser
 * Read-Aloud Sentence Karaoke Fallback for accessible HTML pages that do not yet have
 * a pre-recorded MP3 track.
 *
 * Security & Accessibility Invariants:
 * - Zero raw innerHTML sinks; zero inline on*= event handlers.
 * - Strict zero-network CSP (connect-src 'none'; base-uri 'none'; form-action 'none').
 * - Idempotent markers (data-allo-udl-bar="1", data-allo-karaoke="1", data-allo-v10-speech="1").
 * - Honors prefers-reduced-motion, forced-colors, and hides in @media print.
 */

const fs = require('node:fs');
const path = require('node:path');

const REPO_ROOT = path.resolve(__dirname, '..', '..');
const UdlBar = require(path.join(REPO_ROOT, 'desktop', 'mcp', 'remediation_udl_reader_bar.cjs'));

const SPEECH_FALLBACK_CSS = `
[data-allo-v10-speech="1"]{margin:12px 0 18px;padding:10px 14px;border:1px solid #cbd5e1;border-inline-start:4px solid #0d6e6e;border-radius:8px;background:#f0fdfa;display:flex;flex-wrap:wrap;align-items:center;gap:8px;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;font-size:.9rem;color:#0f172a}
[data-allo-v10-speech="1"] .allo-sp-title{font-weight:700;color:#0b2545;margin-inline-end:4px}
[data-allo-v10-speech="1"] button{appearance:none;border:1px solid #0b2545;background:#fff;color:#0b2545;border-radius:6px;padding:5px 11px;font-size:.84rem;font-weight:600;cursor:pointer}
[data-allo-v10-speech="1"] button[aria-pressed="true"],[data-allo-v10-speech="1"] button.primary{background:#0b2545;color:#fff}
[data-allo-v10-speech="1"] button:focus-visible{outline:3px solid #f59e0b;outline-offset:2px}
[data-allo-v10-speech="1"] .allo-sp-status{font-size:.8rem;color:#334155;margin-inline-start:auto}
.allo-sp-sent{border-radius:3px;transition:background-color .15s ease;cursor:pointer}
.allo-sp-sent:hover{background:rgba(13,110,110,.1)}
.allo-sp-sent.allo-sp-active{background:#fef08a;color:#0f172a;box-shadow:0 0 0 2px #f59e0b}
@media(prefers-reduced-motion:reduce){.allo-sp-sent{transition:none}}
@media(forced-colors:active){.allo-sp-sent.allo-sp-active{outline:2px solid Highlight}[data-allo-v10-speech="1"]{border:1px solid CanvasText}}
@media print{[data-allo-v10-speech="1"]{display:none!important}}
`;

const SPEECH_FALLBACK_HTML = `<section data-allo-v10-speech="1" role="region" aria-label="Device read aloud with browser voice">
  <span class="allo-sp-title">Device Read-Aloud (Browser Voice — Studio Audio Not Yet Generated)</span>
  <button type="button" class="primary" data-sp-action="toggle" aria-pressed="false">Play</button>
  <button type="button" data-sp-action="prev">Prev</button>
  <button type="button" data-sp-action="next">Next</button>
  <button type="button" data-sp-action="stop">Stop</button>
  <span role="group" aria-label="Reading speed">
    <button type="button" data-sp-rate="0.85" aria-pressed="false">0.85×</button>
    <button type="button" data-sp-rate="1" aria-pressed="true">1×</button>
    <button type="button" data-sp-rate="1.25" aria-pressed="false">1.25×</button>
    <button type="button" data-sp-rate="1.5" aria-pressed="false">1.5×</button>
  </span>
  <span class="allo-sp-status" role="status" aria-live="polite">Click Play or click any sentence to listen with your device browser voice (local, zero data sent).</span>
</section>`;

const RECORDED_AUDIO_CSS = `
[data-allo-recorded-audio="1"]{margin:12px 0 18px;padding:12px 14px;border:1px solid #cbd5e1;border-inline-start:4px solid #0b2545;border-radius:8px;background:#f8fafc;display:flex;flex-direction:column;gap:8px;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;font-size:.9rem;color:#0f172a}
[data-allo-recorded-audio="1"] .allo-ra-head{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px}
[data-allo-recorded-audio="1"] .allo-ra-title{font-weight:700;color:#0b2545}
[data-allo-recorded-audio="1"] .allo-ra-controls{display:flex;flex-wrap:wrap;align-items:center;gap:8px}
[data-allo-recorded-audio="1"] audio{flex:1 1 260px;min-width:220px;max-width:100%;height:38px}
[data-allo-recorded-audio="1"] .allo-ra-rates{display:inline-flex;flex-wrap:wrap;gap:4px;align-items:center}
[data-allo-recorded-audio="1"] button{appearance:none;border:1px solid #0b2545;background:#fff;color:#0b2545;border-radius:6px;padding:5px 10px;font-size:.82rem;font-weight:600;cursor:pointer}
[data-allo-recorded-audio="1"] button[aria-pressed="true"]{background:#0b2545;color:#fff}
[data-allo-recorded-audio="1"] button:focus-visible,[data-allo-recorded-audio="1"] a:focus-visible{outline:3px solid #f59e0b;outline-offset:2px}
[data-allo-recorded-audio="1"] .allo-ra-dl{font-size:.82rem;font-weight:600;color:#004b7c;text-decoration:underline}
[data-allo-recorded-audio="1"] .allo-ra-status{font-size:.78rem;color:#334155}
@media(forced-colors:active){[data-allo-recorded-audio="1"]{border:1px solid CanvasText}}
@media print{[data-allo-recorded-audio="1"]{display:none!important}}
`;

const RECORDED_AUDIO_JS = `<script data-allo-recorded-audio-js="1">(function(){
try{
  var bar=document.querySelector('[data-allo-recorded-audio="1"]');
  if(!bar)return;
  var audio=bar.querySelector('audio');
  var statusEl=bar.querySelector('.allo-ra-status');
  if(!audio)return;
  bar.querySelectorAll('[data-ra-rate]').forEach(function(btn){
    btn.addEventListener('click',function(){
      var rate=Number(btn.getAttribute('data-ra-rate'))||1;
      audio.playbackRate=rate;
      bar.querySelectorAll('[data-ra-rate]').forEach(function(b){b.setAttribute('aria-pressed',b===btn?'true':'false');});
      if(statusEl)statusEl.textContent='Playback speed set to '+rate+'× (local recorded audio, zero data sent).';
    });
  });
}catch(_){}
})();</script>`;

function escAttr(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function pickPreferredMp3(files) {
  const mp3s = (files || []).filter((f) => /\.mp3$/i.test(f));
  if (!mp3s.length) return null;
  return mp3s.find((f) => /gemini38/i.test(f))
    || mp3s.find((f) => /(?:phonon|hadley|heart_fast|everly|wren|trevor|miles|bryony|maeve|hugh|edwin)/i.test(f))
    || mp3s.find((f) => /kokoro/i.test(f))
    || mp3s.find((f) => /full_audio.*(?:piper|local)|(?:piper|local).*full_audio/i.test(f))
    || mp3s.find((f) => /(?:piper|local)/i.test(f))
    || mp3s[0];
}

function inferAudioEngineLabel(mp3File) {
  const f = String(mp3File || '');
  if (/gemini38/i.test(f)) return 'Gemini 3.8 Flash TTS';
  const namedFast = f.match(/(?:^|[_\-.])(wren|hadley|heart|everly|trevor|miles|bryony|maeve|hugh|edwin)(?:[_\-.]|$)/i);
  if (namedFast) {
    const cap = namedFast[1][0].toUpperCase() + namedFast[1].slice(1).toLowerCase();
    return `${cap} Fast Neural TTS`;
  }
  if (/phonon/i.test(f)) return 'Wren Fast Neural TTS';
  if (/kokoro/i.test(f)) return 'Kokoro Neural TTS';
  if (/piper/i.test(f)) return 'Piper Neural TTS';
  if (/local/i.test(f)) return 'Local Neural TTS';
  return 'Recorded Audio';
}

function stripSpeechFallback(html) {
  return String(html || '')
    .replace(/<style\b[^>]*data-allo-v10-speech-css="1"[^>]*>[\s\S]*?<\/style>\s*/gi, '')
    .replace(/<section\b[^>]*data-allo-v10-speech="1"[^>]*>[\s\S]*?<\/section>\s*/gi, '')
    .replace(/<script\b[^>]*data-allo-v10-speech-js="1"[^>]*>[\s\S]*?<\/script>\s*/gi, '');
}

function stripRecordedAudioPlayer(html) {
  return String(html || '')
    .replace(/<style\b[^>]*data-allo-recorded-audio-css="1"[^>]*>[\s\S]*?<\/style>\s*/gi, '')
    .replace(/<section\b[^>]*data-allo-recorded-audio="1"[^>]*>[\s\S]*?<\/section>\s*/gi, '')
    .replace(/<script\b[^>]*data-allo-recorded-audio-js="1"[^>]*>[\s\S]*?<\/script>\s*/gi, '');
}

function injectRecordedAudioPlayer(html, { audioSrc, label, engineLabel }) {
  let out = stripSpeechFallback(html);
  out = stripRecordedAudioPlayer(out);
  out = ensureInteractiveCsp(out, true);
  const styleTag = `<style data-allo-recorded-audio-css="1">${RECORDED_AUDIO_CSS}</style>`;
  if (/<\/head>/i.test(out)) out = out.replace(/<\/head>/i, () => `${styleTag}\n</head>`);
  else out = `${styleTag}\n${out}`;

  const safeSrc = escAttr(audioSrc);
  const safeLabel = escAttr(label || `Listen to Recorded Audio (${engineLabel || 'Recorded Audio'})`);
  const safeEngine = escAttr(engineLabel || 'Recorded Audio');
  const sectionHtml = `<section data-allo-recorded-audio="1" data-allo-audio-engine="${safeEngine}" role="region" aria-label="${safeLabel}">
  <div class="allo-ra-head">
    <span class="allo-ra-title">${safeLabel}</span>
    <a class="allo-ra-dl" href="${safeSrc}" download>Download MP3</a>
  </div>
  <div class="allo-ra-controls">
    <audio controls preload="metadata" src="${safeSrc}">Your browser does not support embedded audio playback.</audio>
    <span class="allo-ra-rates" role="group" aria-label="Playback speed">
      <button type="button" data-ra-rate="0.85" aria-pressed="false">0.85×</button>
      <button type="button" data-ra-rate="1" aria-pressed="true">1×</button>
      <button type="button" data-ra-rate="1.25" aria-pressed="false">1.25×</button>
      <button type="button" data-ra-rate="1.5" aria-pressed="false">1.5×</button>
    </span>
  </div>
  <span class="allo-ra-status" role="status" aria-live="polite">Recorded ${safeEngine} audio — plays locally with zero network egress.</span>
</section>`;

  const mainMatch = out.match(/<main\b[^>]*>[\s\S]*?(?=<\/main\s*>|$)/i);
  if (mainMatch) {
    const h1 = mainMatch[0].match(/^[\s\S]*?<\/h1\s*>/i);
    const pos = mainMatch.index + (h1 ? h1[0].length : mainMatch[0].indexOf('>') + 1);
    out = out.slice(0, pos) + '\n' + sectionHtml + out.slice(pos);
  } else if (/<body\b[^>]*>/i.test(out)) {
    out = out.replace(/<body\b[^>]*>/i, (m) => `${m}\n${sectionHtml}`);
  } else {
    out = `${sectionHtml}\n${out}`;
  }

  if (/<\/body>/i.test(out)) out = out.replace(/<\/body>/i, () => `${RECORDED_AUDIO_JS}\n</body>`);
  else out = `${out}\n${RECORDED_AUDIO_JS}`;
  return out;
}

const SPEECH_FALLBACK_JS = `<script data-allo-v10-speech-js="1">(function(){
try{
  var bar=document.querySelector('[data-allo-v10-speech="1"]');
  if(!bar)return;
  var statusEl=bar.querySelector('.allo-sp-status');
  var synth=window.speechSynthesis;
  if(!synth||typeof SpeechSynthesisUtterance==='undefined'){
    if(statusEl)statusEl.textContent='Local browser Read-Aloud is unavailable in this browser; use screen reader or downloadable formats.';
    return;
  }
  var root=document.querySelector('main')||document.body;
  var blocks=[].slice.call(root.querySelectorAll('p,li,h1,h2,h3,h4,blockquote,figcaption,td,th')).filter(function(el){
    if(el.closest('[data-allo-v10-speech],[data-allo-udl-bar],[data-allo-karaoke],nav,script,style,table thead'))return false;
    if(el.querySelector('p,li,table,div,section'))return false;
    return (el.textContent||'').replace(/\\s+/g,' ').trim().length>=4;
  });
  var cues=[];
  blocks.forEach(function(el){
    var text=(el.textContent||'').replace(/\\s+/g,' ').trim();
    if(!text)return;
    el.classList.add('allo-sp-sent');
    var idx=cues.length;
    el.setAttribute('data-sp-idx',String(idx));
    cues.push({el:el,text:text});
  });
  if(!cues.length)return;
  var cur=0,playing=false,rate=1,gen=0;
  var toggleBtn=bar.querySelector('[data-sp-action="toggle"]');
  function setActive(i){
    cues.forEach(function(c,k){c.el.classList.toggle('allo-sp-active',k===i);});
    if(cues[i]){
      var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      try{cues[i].el.scrollIntoView({block:'center',behavior:reduce?'auto':'smooth'});}catch(_){}
    }
  }
  function stopAll(){
    gen++;playing=false;
    try{synth.cancel();}catch(_){}
    cues.forEach(function(c){c.el.classList.remove('allo-sp-active');});
    if(toggleBtn){toggleBtn.textContent='Play';toggleBtn.setAttribute('aria-pressed','false');}
    if(statusEl)statusEl.textContent='Stopped ('+cues.length+' readable blocks).';
  }
  function speakAt(i){
    if(i<0||i>=cues.length){stopAll();return;}
    cur=i;playing=true;var myGen=++gen;
    try{synth.cancel();}catch(_){}
    setActive(cur);
    if(toggleBtn){toggleBtn.textContent='Pause';toggleBtn.setAttribute('aria-pressed','true');}
    if(statusEl)statusEl.textContent='Reading '+(cur+1)+' of '+cues.length+' ('+rate+'×)';
    var u=new SpeechSynthesisUtterance(cues[cur].text);
    u.lang=document.documentElement.lang||'en-US';
    u.rate=rate;
    u.onend=function(){if(myGen!==gen||!playing)return;if(cur+1<cues.length)speakAt(cur+1);else stopAll();};
    u.onerror=function(){if(myGen!==gen)return;stopAll();};
    synth.speak(u);
  }
  if(toggleBtn)toggleBtn.addEventListener('click',function(){
    if(playing){stopAll();}else{speakAt(cur);}
  });
  var prevBtn=bar.querySelector('[data-sp-action="prev"]');
  var nextBtn=bar.querySelector('[data-sp-action="next"]');
  var stopBtn=bar.querySelector('[data-sp-action="stop"]');
  if(prevBtn)prevBtn.addEventListener('click',function(){speakAt(Math.max(0,cur-1));});
  if(nextBtn)nextBtn.addEventListener('click',function(){speakAt(Math.min(cues.length-1,cur+1));});
  if(stopBtn)stopBtn.addEventListener('click',stopAll);
  bar.querySelectorAll('[data-sp-rate]').forEach(function(btn){
    btn.addEventListener('click',function(){
      rate=Number(btn.getAttribute('data-sp-rate'))||1;
      bar.querySelectorAll('[data-sp-rate]').forEach(function(b){b.setAttribute('aria-pressed',b===btn?'true':'false');});
      if(playing)speakAt(cur);
    });
  });
  cues.forEach(function(c,idx){
    c.el.addEventListener('click',function(ev){
      if(ev.target&&ev.target.closest&&ev.target.closest('a,button,input,select,textarea,label'))return;
      speakAt(idx);
    });
  });
  window.addEventListener('beforeunload',function(){try{synth.cancel();}catch(_){}});
}catch(_){}
})();</script>`;

function ensureInteractiveCsp(html, allowMedia) {
  const s = String(html || '');
  const metaRe = /<meta\b[^>]*http-equiv\s*=\s*(?:"Content-Security-Policy"|'Content-Security-Policy')[^>]*>/i;
  const m = s.match(metaRe);
  if (!m) return s;
  const tag = m[0];
  const cm = tag.match(/\bcontent\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
  if (!cm) return s;
  let csp = cm[1] ?? cm[2] ?? '';
  const parts = csp.split(';').map((p) => p.trim()).filter(Boolean);
  let hasScript = false;
  let hasMedia = false;
  let hasConnect = false;
  const updated = parts.map((p) => {
    if (/^script-src\b/i.test(p)) {
      hasScript = true;
      return "script-src 'unsafe-inline'";
    }
    if (/^media-src\b/i.test(p)) {
      hasMedia = true;
      return allowMedia ? "media-src 'self' file: data: blob:" : p;
    }
    if (/^connect-src\b/i.test(p)) {
      hasConnect = true;
      return "connect-src 'none'";
    }
    return p;
  });
  if (!hasScript) updated.push("script-src 'unsafe-inline'");
  if (allowMedia && !hasMedia) updated.push("media-src 'self' file: data: blob:");
  if (!hasConnect) updated.push("connect-src 'none'");
  const newTag = tag.replace(/\bcontent\s*=\s*(?:"[^"]*"|'[^']*')/i, `content="${updated.join('; ')}"`);
  return s.replace(tag, newTag);
}

function injectSpeechFallback(html) {
  let out = String(html || '');
  if (out.includes('data-allo-karaoke="1"') || out.includes('data-allo-recorded-audio="1"') || out.includes('data-allo-v10-speech="1"')) return out;
  out = ensureInteractiveCsp(out, false);
  const styleTag = `<style data-allo-v10-speech-css="1">${SPEECH_FALLBACK_CSS}</style>`;
  if (/<\/head>/i.test(out)) out = out.replace(/<\/head>/i, () => `${styleTag}\n</head>`);
  else out = `${styleTag}\n${out}`;

  const mainMatch = out.match(/<main\b[^>]*>[\s\S]*?(?=<\/main\s*>|$)/i);
  if (mainMatch) {
    const h1 = mainMatch[0].match(/^[\s\S]*?<\/h1\s*>/i);
    const pos = mainMatch.index + (h1 ? h1[0].length : mainMatch[0].indexOf('>') + 1);
    out = out.slice(0, pos) + '\n' + SPEECH_FALLBACK_HTML + out.slice(pos);
  } else if (/<body\b[^>]*>/i.test(out)) {
    out = out.replace(/<body\b[^>]*>/i, (m) => `${m}\n${SPEECH_FALLBACK_HTML}`);
  }

  if (/<\/body>/i.test(out)) out = out.replace(/<\/body>/i, () => `${SPEECH_FALLBACK_JS}\n</body>`);
  else out = `${out}\n${SPEECH_FALLBACK_JS}`;
  return out;
}

function upgradeDocReaderExperience(docDir, opts = {}) {
  const files = fs.readdirSync(docDir);
  const slugHtml = `${path.basename(docDir).toLowerCase()}.html`;
  const webFile = files.find((f) => /^03_ACCESSIBLE_WEB_VERSION\.html$/i.test(f))
    || files.find((f) => /^0[13]_.*(?:ACCESSIBLE|REMEDIATED).*\.html$/i.test(f))
    || files.find((f) => f.toLowerCase() === slugHtml)
    || files.find((f) => /\.html$/i.test(f) && !/^(?:04_|05_|08_SPEECH_WALKTHROUGH|03_VALIDATION)|before_after|audit|review/i.test(f));
  if (!webFile) return { skipped: true };

  const webPath = path.join(docDir, webFile);
  const orig = fs.readFileSync(webPath, 'utf8');
  let html = orig;

  // 1. Inject UDL Reading Tools Bar (if not already present)
  if (!html.includes('data-allo-udl-bar="1"') && !html.includes('id="allo-lv-bar"')) {
    html = ensureInteractiveCsp(html, false);
    html = UdlBar.injectUdlReaderToolbar(html, { includeReadingRuler: true });
  }

  // 2. Audio priority:
  //    Priority 1: MP3 + WebVTT (with cues) -> synced WebVTT karaoke player (GEMINI38 > kokoro > piper/LOCAL > any .mp3)
  //    Priority 2: MP3 without VTT (or empty VTT) -> zero-egress recorded <audio controls> player (removes browser SpeechSynthesis)
  //    Priority 3: No MP3 -> clearly labeled browser SpeechSynthesis fallback
  const mp3File = pickPreferredMp3(files);
  const vttFile = mp3File
    ? (files.find((f) => f.toLowerCase() === mp3File.replace(/\.mp3$/i, '.vtt').toLowerCase()) || files.find((f) => /\.vtt$/i.test(f)))
    : null;
  const langMatch = html.match(/<html\b[^>]*\blang\s*=\s*["']([^"']+)["']/i);
  const lang = (langMatch ? langMatch[1] : 'en').toLowerCase();
  const engineLabel = mp3File ? inferAudioEngineLabel(mp3File) : null;
  let audioMode = 'speech-fallback';

  if (mp3File) {
    // Always remove browser SpeechSynthesis fallback whenever real recorded MP3 audio exists
    html = stripSpeechFallback(html);
    let injectedSynced = false;

    if (vttFile) {
      const vttText = fs.readFileSync(path.join(docDir, vttFile), 'utf8');
      const cues = UdlBar.parseWebVttCues(vttText);
      if (cues.length > 0) {
        injectedSynced = true;
        audioMode = 'synced-mp3-karaoke';
        html = stripRecordedAudioPlayer(html);
        if (!html.includes('data-allo-karaoke="1"') || !html.includes(mp3File) || opts.refreshKaraoke) {
          if (html.includes('data-allo-karaoke="1"')) {
            html = UdlBar.removeSyncedReadAlongPlayer(html);
          }
          html = ensureInteractiveCsp(html, true);
          html = UdlBar.injectSyncedReadAlongPlayer(html, {
            id: 'allo-v10-karaoke',
            label: `Listen & Read Along (${lang.toUpperCase()} · ${engineLabel})`,
            audioSrc: mp3File,
            cues,
            srclang: lang,
          });
        }
      }
    }

    if (!injectedSynced) {
      if (html.includes('data-allo-karaoke="1"') && !opts.refreshAudio) {
        audioMode = 'existing-karaoke';
      } else {
        audioMode = 'recorded-mp3-player';
        if (!html.includes('data-allo-recorded-audio="1"') || !html.includes(`src="${escAttr(mp3File)}"`) || opts.refreshAudio) {
          html = injectRecordedAudioPlayer(html, {
            audioSrc: mp3File,
            label: `Listen to Recorded Audio (${lang.toUpperCase()} · ${engineLabel})`,
            engineLabel,
          });
        }
      }
    }
  } else if (html.includes('data-allo-karaoke="1"')) {
    audioMode = 'existing-karaoke';
  } else if (html.includes('data-allo-recorded-audio="1"')) {
    audioMode = 'recorded-mp3-player';
  } else {
    html = injectSpeechFallback(html);
    audioMode = 'speech-fallback';
  }

  const changed = html !== orig;
  if (changed && !opts.dryRun) {
    fs.writeFileSync(webPath, html, 'utf8');
  }
  return { webFile, changed, audioMode, mp3File: mp3File || null, engineLabel };
}

module.exports = {
  upgradeDocReaderExperience,
  injectSpeechFallback,
  injectRecordedAudioPlayer,
  pickPreferredMp3,
  inferAudioEngineLabel,
  stripSpeechFallback,
  stripRecordedAudioPlayer,
  ensureInteractiveCsp,
  SPEECH_FALLBACK_CSS,
  SPEECH_FALLBACK_HTML,
  SPEECH_FALLBACK_JS,
  RECORDED_AUDIO_CSS,
  RECORDED_AUDIO_JS,
};
