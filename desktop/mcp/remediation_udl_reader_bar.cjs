'use strict';

/**
 * AlloFlow UDL Reading Tools Bar & Synced WebVTT Karaoke Read-Along Injector.
 *
 * Extends AlloFlow's proven `#allo-lv-bar` pattern (`remediation_bundle_export.cjs`)
 * with Warm Sepia contrast, 125% step, a pointer/focus Reading Ruler / Focus Mask
 * (Esc-dismissible, prefers-reduced-motion safe), and a zero-innerHTML synced WebVTT
 * karaoke read-along player (clickable cue-to-seek, aria-current="true", speed buttons).
 *
 * Security & Accessibility Invariants:
 * - Zero raw HTML DOM sink assignments or inline event-handler attributes.
 * - Non-nested `<nav>` insertion (places toolbar after skip-nav / lang switcher).
 * - Strict URL sanitization for `audioSrc` (rejects javascript:, vbscript:, data:text/html, ..).
 * - Hidden in `@media print`; honors `prefers-reduced-motion: reduce` & `forced-colors: active`.
 * - Advisory UX helper only (`complianceClaim: false`).
 */

function computeProseFingerprint(text) {
  const norm = String(text || '').replace(/\s+/g, ' ').trim();
  let h = 0x811c9dc5;
  for (let i = 0; i < norm.length; i += 1) {
    h ^= norm.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}

function escapeHtml(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeMediaHref(raw) {
  const s = String(raw || '').trim();
  if (!s) return '';
  if (/[\u0000-\u001f\u007f]/.test(s)) return '';
  if (/^(?:javascript|vbscript|data\s*:\s*text\/html):/i.test(s)) return '';
  if (/^data\s*:\s*audio\/(?:mpeg|mp3|wav|ogg|webm|mp4|aac|flac)(?:;[a-z0-9=+-]+)*;base64,[a-z0-9+/=\s]+$/i.test(s)) {
    return s;
  }
  if (/^https?:\/\//i.test(s)) return s;
  // Relative local media path: forbid parent traversal and scheme injection
  if (/^[a-z][a-z0-9+.-]*:/i.test(s)) return '';
  if (s.includes('\\') || /(?:^|\/)\.\.(?:\/|$)/.test(s)) return '';
  if (!/^[A-Za-z0-9._~:/?#[\]@!$&'()*+,;=%-]+$/.test(s)) return '';
  return s;
}

function insertAfterLeadingNavs(html, snippet) {
  const out = String(html || '');
  // Place after any leading skip-nav, lang switcher, or translation note without nesting <nav>
  const anchors = [
    /(<div\b[^>]*data-allo-translation-note="true"[^>]*>[\s\S]*?<\/div>)/i,
    /(<nav\b[^>]*data-allo-lang-switcher="1"[^>]*>[\s\S]*?<\/nav>)/i,
    /(<nav\b[^>]*class="[^"]*\bskip-nav\b[^"]*"[^>]*>[\s\S]*?<\/nav>)/i,
    /(<a\b[^>]*class="[^"]*\bskip-link\b[^"]*"[^>]*>[\s\S]*?<\/a>)/i,
  ];
  for (const re of anchors) {
    if (re.test(out)) {
      return out.replace(re, `$1\n${snippet}`);
    }
  }
  if (/<body\b[^>]*>/i.test(out)) {
    return out.replace(/(<body\b[^>]*>)/i, `$1\n${snippet}`);
  }
  return `${snippet}\n${out}`;
}

const UDL_READER_CSS = `
.allo-udl-bar{background:#f1f5f9;border-bottom:2px solid #cbd5e1;padding:0.55rem 1rem;display:flex;flex-wrap:wrap;gap:0.45rem 0.65rem;align-items:center;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;font-size:0.84rem;color:#0f172a;line-height:1.35}
.allo-udl-bar-group{display:inline-flex;flex-wrap:wrap;gap:0.3rem;align-items:center}
.allo-udl-bar-label{font-weight:700;font-size:0.8rem;color:#1e293b;margin-inline-end:0.15rem}
.allo-udl-btn{padding:0.32rem 0.62rem;min-height:36px;border-radius:6px;border:1px solid #475569;background:#fff;color:#0f172a;font-weight:700;font-size:0.8rem;cursor:pointer;line-height:1.2}
.allo-udl-btn:hover{background:#e2e8f0}
.allo-udl-btn:focus-visible{outline:3px solid #004488;outline-offset:2px}
.allo-udl-btn[aria-pressed="true"]{background:#0f2942;color:#fff;border-color:#0f2942}
.allo-udl-status{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);clip:rect(0,0,0,0);white-space:nowrap}
.allo-udl-mask{position:fixed;inset:0;pointer-events:none;z-index:9990}
.allo-udl-mask[hidden]{display:none!important}
.allo-udl-mask-top,.allo-udl-mask-bottom{position:fixed;inset-inline:0;background:rgba(15,23,42,0.58);pointer-events:none}
.allo-udl-mask-top{top:0;height:var(--allo-ruler-top,220px)}
.allo-udl-mask-bottom{top:calc(var(--allo-ruler-top,220px) + var(--allo-ruler-h,92px));bottom:0}
.allo-udl-mask-band{position:fixed;inset-inline:0;top:var(--allo-ruler-top,220px);height:var(--allo-ruler-h,92px);border-block:2px solid #0284c7;box-shadow:0 0 0 1px rgba(255,255,255,0.65) inset;pointer-events:none}
body.allo-theme-sepia,body.allo-theme-sepia :is(main,article,section,aside,header,footer,nav,.allo-udl-bar,.allo-karaoke,table,thead,tbody,tfoot,tr,th,td,blockquote,pre,code,figure,figcaption,caption,.card,.callout,.page-shell,.doc-wrap,.container){background:#fbf0d9!important;background-image:none!important;color:#3b2f1e!important;border-color:#b08968!important}
body.allo-theme-sepia a{color:#1d4ed8!important;text-decoration:underline!important}
body.allo-theme-sepia .allo-udl-btn{background:#fff8eb!important;color:#3b2f1e!important;border-color:#7f5539!important}
body.allo-theme-sepia .allo-udl-btn[aria-pressed="true"]{background:#3b2f1e!important;color:#fbf0d9!important;border-color:#3b2f1e!important}
body.allo-theme-yob,body.allo-theme-yob :is(main,article,section,aside,header,footer,nav,.allo-udl-bar,.allo-karaoke,table,thead,tbody,tfoot,tr,th,td,blockquote,pre,code,figure,figcaption,caption,input,select,textarea,button,.allo-udl-btn,.allo-karaoke-cue,.card,.callout,.page-shell,.doc-wrap,.container){background:#000!important;background-image:none!important;color:#ffea00!important;border-color:#ffea00!important}
body.allo-theme-yob :is(a,h1,h2,h3,h4,h5,h6,p,li,span,strong,em,label,dt,dd,summary){color:#ffea00!important}
body.allo-theme-yob .allo-udl-btn[aria-pressed="true"],body.allo-theme-yob .allo-karaoke-cue[aria-current="true"]{background:#ffea00!important;color:#000!important;border-color:#ffea00!important}
body.allo-theme-yob .allo-udl-btn:focus-visible,body.allo-theme-yob :is(a,button,input,select,textarea):focus-visible{outline:3px solid #ffea00!important;outline-offset:2px!important}
body.allo-theme-wob,body.allo-theme-wob :is(main,article,section,aside,header,footer,nav,.allo-udl-bar,.allo-karaoke,table,thead,tbody,tfoot,tr,th,td,blockquote,pre,code,figure,figcaption,caption,input,select,textarea,button,.allo-udl-btn,.allo-karaoke-cue,.card,.callout,.page-shell,.doc-wrap,.container){background:#0b0f19!important;background-image:none!important;color:#fff!important;border-color:#94a3b8!important}
body.allo-theme-wob :is(a,h1,h2,h3,h4,h5,h6,p,li,span,strong,em,label,dt,dd,summary){color:#fff!important}
body.allo-theme-wob a{color:#93c5fd!important;text-decoration:underline!important}
body.allo-theme-wob .allo-udl-btn[aria-pressed="true"],body.allo-theme-wob .allo-karaoke-cue[aria-current="true"]{background:#fff!important;color:#0b0f19!important;border-color:#fff!important}
body.allo-theme-wob .allo-udl-btn:focus-visible,body.allo-theme-wob :is(a,button,input,select,textarea):focus-visible{outline:3px solid #93c5fd!important;outline-offset:2px!important}
body.allo-udl-wide{letter-spacing:0.06em!important;word-spacing:0.14em!important;line-height:1.95!important}
body.allo-udl-wide :is(p,li,td,th,dd,dt,blockquote){letter-spacing:0.06em!important;word-spacing:0.14em!important;line-height:1.95!important}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{transition:none!important;animation:none!important;scroll-behavior:auto!important}}
@media (forced-colors:active){.allo-udl-btn[aria-pressed="true"]{border:2px solid Highlight}.allo-udl-btn:focus-visible{outline:3px solid Highlight}.allo-udl-mask-band{border-color:Highlight}}
@media print{.allo-udl-bar,.allo-udl-mask{display:none!important}}
`;

function injectUdlReaderToolbar(html, opts = {}) {
  const out = String(html || '');
  if (!out || out.includes('data-allo-udl-bar="1"')) return out;
  const label = String(opts.label || 'UDL reading tools').trim() || 'UDL reading tools';
  const bar = [
    `<nav class="allo-udl-bar" data-allo-udl-bar="1" aria-label="${escapeHtml(label)}">`,
    '<span class="allo-udl-bar-label">Reading Tools:</span>',
    '<span class="allo-udl-bar-group" role="group" aria-label="Text size">',
    '<button type="button" class="allo-udl-btn" data-udl-size="100%" data-udl-scale="1" aria-pressed="true">100%</button>',
    '<button type="button" class="allo-udl-btn" data-udl-size="125%" data-udl-scale="1.25" aria-pressed="false">125%</button>',
    '<button type="button" class="allo-udl-btn" data-udl-size="150%" data-udl-scale="1.5" aria-pressed="false">150%</button>',
    '<button type="button" class="allo-udl-btn" data-udl-size="200%" data-udl-scale="2" aria-pressed="false">200% XL</button>',
    '</span>',
    '<span class="allo-udl-bar-group" role="group" aria-label="Contrast theme">',
    '<button type="button" class="allo-udl-btn" data-udl-theme="std" aria-pressed="true">Standard</button>',
    '<button type="button" class="allo-udl-btn" data-udl-theme="sepia" aria-pressed="false">Warm Sepia</button>',
    '<button type="button" class="allo-udl-btn" data-udl-theme="yob" aria-pressed="false">Yellow on Black</button>',
    '<button type="button" class="allo-udl-btn" data-udl-theme="wob" aria-pressed="false">White on Black</button>',
    '</span>',
    '<span class="allo-udl-bar-group" role="group" aria-label="Reading focus">',
    '<button type="button" class="allo-udl-btn" data-udl-wide="1" aria-pressed="false">Wide Spacing</button>',
    '<button type="button" class="allo-udl-btn" data-udl-ruler="1" aria-pressed="false">Reading Ruler</button>',
    '</span>',
    '<span id="allo-udl-status" class="allo-udl-status" role="status" aria-live="polite"></span>',
    '</nav>',
  ].join('');
  const mask = '<div id="allo-udl-mask" class="allo-udl-mask" data-allo-udl-mask="1" aria-hidden="true" hidden><div class="allo-udl-mask-top"></div><div class="allo-udl-mask-band"></div><div class="allo-udl-mask-bottom"></div></div>';
  const script = `<script data-allo-udl-js="1">(function(){
var st=document.getElementById('allo-udl-status');
var mask=document.getElementById('allo-udl-mask');
var rulerBtn=document.querySelector('[data-udl-ruler]');
var rulerOn=false;
var BAND_H=92;
function say(m){if(st)st.textContent=m;}
function moveRuler(clientY){
  if(!rulerOn||!mask)return;
  var vh=window.innerHeight||800;
  var top=Math.max(0,Math.min(vh-BAND_H,Math.round(clientY-BAND_H/2)));
  mask.style.setProperty('--allo-ruler-top',top+'px');
  mask.style.setProperty('--allo-ruler-h',BAND_H+'px');
}
function setRuler(on){
  rulerOn=!!on;
  if(mask){if(rulerOn)mask.removeAttribute('hidden');else mask.setAttribute('hidden','');}
  if(rulerBtn)rulerBtn.setAttribute('aria-pressed',rulerOn?'true':'false');
  if(rulerOn){moveRuler((window.innerHeight||800)*0.36);say('Reading ruler enabled. Press Escape to dismiss.');}
  else{say('Reading ruler disabled.');}
}
document.querySelectorAll('[data-udl-size]').forEach(function(b){
  b.addEventListener('click',function(){
    document.documentElement.style.fontSize=b.getAttribute('data-udl-size')||'100%';
    document.documentElement.style.setProperty('--allo-udl-scale',b.getAttribute('data-udl-scale')||'1');
    document.querySelectorAll('[data-udl-size]').forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false');});
    say('Text size set to '+b.textContent);
  });
});
document.querySelectorAll('[data-udl-theme]').forEach(function(b){
  b.addEventListener('click',function(){
    var t=b.getAttribute('data-udl-theme')||'std';
    document.body.classList.remove('allo-theme-sepia','allo-theme-yob','allo-theme-wob');
    if(t!=='std')document.body.classList.add('allo-theme-'+t);
    document.querySelectorAll('[data-udl-theme]').forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false');});
    say('Contrast theme set to '+b.textContent);
  });
});
document.querySelectorAll('[data-udl-wide]').forEach(function(b){
  b.addEventListener('click',function(){
    var on=document.body.classList.toggle('allo-udl-wide');
    b.setAttribute('aria-pressed',on?'true':'false');
    say('Wide dyslexia-friendly spacing '+(on?'enabled':'disabled'));
  });
});
if(rulerBtn){rulerBtn.addEventListener('click',function(){setRuler(!rulerOn);});}
document.addEventListener('pointermove',function(e){if(rulerOn&&typeof e.clientY==='number')moveRuler(e.clientY);},{passive:true});
document.addEventListener('focusin',function(e){
  if(!rulerOn||!e.target||typeof e.target.getBoundingClientRect!=='function')return;
  var r=e.target.getBoundingClientRect();
  if(r.height>0)moveRuler(r.top+r.height/2);
});
document.addEventListener('keydown',function(e){if(rulerOn&&e.key==='Escape'){setRuler(false);if(rulerBtn)rulerBtn.focus();}});
})();</script>`;

  let res = out;
  const styleTag = `<style data-allo-udl-css="1">${UDL_READER_CSS}</style>`;
  if (/<\/head>/i.test(res)) res = res.replace(/<\/head>/i, `${styleTag}\n</head>`);
  else res = `${styleTag}\n${res}`;
  res = insertAfterLeadingNavs(res, bar);
  if (/<\/body>/i.test(res)) res = res.replace(/<\/body>/i, `${mask}\n${script}\n</body>`);
  else res = `${res}\n${mask}\n${script}`;
  return res;
}

function parseVttTimestamp(raw) {
  const m = /^(?:(\d{1,3}):)?(\d{2}):(\d{2})[.,](\d{3})$/.exec(String(raw || '').trim());
  if (!m) return NaN;
  const h = m[1] ? Number(m[1]) : 0;
  const min = Number(m[2]);
  const sec = Number(m[3]);
  const ms = Number(m[4]);
  if (min >= 60 || sec >= 60) return NaN;
  return +(h * 3600 + min * 60 + sec + ms / 1000).toFixed(3);
}

function formatClock(sec) {
  const s = Math.max(0, Math.floor(Number(sec) || 0));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${String(r).padStart(2, '0')}`;
}

function parseWebVttCues(vttText) {
  const clean = String(vttText || '').replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  if (!clean.trim()) return [];
  const blocks = clean.split(/\n{2,}/);
  const cues = [];
  for (const block of blocks) {
    const lines = block.split('\n').map((l) => l.trimEnd());
    if (!lines.length) continue;
    if (/^WEBVTT\b/i.test(lines[0]) || /^NOTE(?:\s|$)/i.test(lines[0]) || /^STYLE(?:\s|$)/i.test(lines[0]) || /^REGION(?:\s|$)/i.test(lines[0])) {
      continue;
    }
    let timeIdx = -1;
    for (let i = 0; i < Math.min(2, lines.length); i++) {
      if (lines[i].includes('-->')) { timeIdx = i; break; }
    }
    if (timeIdx === -1) continue;
    const arrowParts = lines[timeIdx].split('-->');
    if (arrowParts.length < 2) continue;
    const start = parseVttTimestamp(arrowParts[0].trim());
    const endToken = arrowParts[1].trim().split(/\s+/)[0];
    const end = parseVttTimestamp(endToken);
    if (!Number.isFinite(start) || !Number.isFinite(end) || end < start) continue;
    const textRaw = lines.slice(timeIdx + 1).join(' ');
    // Strip WebVTT voice/formatting tags cleanly to plain text (no HTML injection)
    const text = textRaw
      .replace(/<[^>]+>/g, '')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&nbsp;/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (!text) continue;
    cues.push({
      id: cues.length + 1,
      start,
      end,
      text,
    });
  }
  return cues;
}

const KARAOKE_CSS = `
.allo-karaoke{margin:1rem 0;padding:0.9rem 1.05rem;background:#f0f9ff;border:1px solid #bae6fd;border-inline-start:5px solid #0369a1;border-radius:8px;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#0f172a}
.allo-karaoke-head{display:flex;flex-wrap:wrap;gap:0.5rem 0.75rem;align-items:center;justify-content:space-between;margin-bottom:0.55rem}
.allo-karaoke-title{font-weight:700;font-size:0.95rem;color:#0c4a6e}
.allo-karaoke-speeds,.allo-karaoke-tracks{display:inline-flex;flex-wrap:wrap;gap:0.25rem;align-items:center}
.allo-karaoke-speed,.allo-karaoke-track{padding:0.25rem 0.55rem;min-height:36px;border-radius:6px;border:1px solid #0369a1;background:#fff;color:#0c4a6e;font-weight:700;font-size:0.78rem;cursor:pointer}
.allo-karaoke-speed[aria-pressed="true"],.allo-karaoke-track[aria-pressed="true"]{background:#0c4a6e;color:#fff}
.allo-karaoke-speed:focus-visible,.allo-karaoke-track:focus-visible,.allo-karaoke-cue:focus-visible{outline:3px solid #004488;outline-offset:2px}
.allo-karaoke-audio{width:100%;max-width:100%;margin:0.25rem 0 0.65rem}
.allo-karaoke-cues{display:flex;flex-direction:column;gap:0.35rem;max-height:15rem;overflow-y:auto;padding-inline-end:0.25rem}
.allo-karaoke-cue{flex:0 0 auto;display:flex;gap:0.55rem;align-items:flex-start;text-align:start;width:100%;height:auto;box-sizing:border-box;padding:0.46rem 0.62rem;min-height:36px;border:1px solid #cbd5e1;border-radius:6px;background:#fff;color:#0f172a;font-size:0.86rem;line-height:1.45;white-space:normal;overflow:visible;cursor:pointer}
.allo-karaoke-cue>span:last-child{flex:1 1 auto;min-width:0;white-space:normal;overflow-wrap:anywhere}
.allo-karaoke-cue:hover{background:#e0f2fe}
.allo-karaoke-cue[aria-current="true"]{background:#0c4a6e;color:#fff;border-color:#0c4a6e;font-weight:600}
.allo-karaoke-time{font-variant-numeric:tabular-nums;font-size:0.76rem;opacity:0.88;min-width:2.8rem;flex-shrink:0}
.allo-karaoke-stale{margin-top:0.55rem;padding:0.5rem 0.75rem;border-radius:7px;border:1px solid #d97706;border-inline-start:5px solid #b45309;background:#fffbeb;color:#451a03;font-size:0.84rem;font-weight:700}
.allo-karaoke-stale[hidden]{display:none!important}
.allo-karaoke-status{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);clip:rect(0,0,0,0);white-space:nowrap}
@media (prefers-reduced-motion:reduce){.allo-karaoke-cues{scroll-behavior:auto!important}}
@media print{.allo-karaoke{display:none!important}}
`;

function normalizeTrackCues(item) {
  if (Array.isArray(item && item.cues)) {
    return item.cues
      .map((c, idx) => ({
        id: idx + 1,
        start: Number(c && c.start),
        end: Number(c && c.end),
        text: String((c && c.text) || '').trim(),
      }))
      .filter((c) => Number.isFinite(c.start) && Number.isFinite(c.end) && c.end >= c.start && c.text);
  }
  return parseWebVttCues(item && item.vttText);
}

function injectSyncedReadAlongPlayer(html, opts = {}) {
  const out = String(html || '');
  if (!out || out.includes('data-allo-karaoke="1"')) return out;

  const rawTracks = Array.isArray(opts.tracks) && opts.tracks.length
    ? opts.tracks
    : [{
      id: 'default',
      label: opts.trackButtonLabel || 'Read-Along',
      audioSrc: opts.audioSrc,
      vttSrc: opts.vttSrc,
      vttText: opts.vttText,
      cues: opts.cues,
      srclang: opts.srclang,
      trackLabel: opts.trackLabel,
    }];

  const tracks = rawTracks.map((t, idx) => {
    const src = sanitizeMediaHref(t && t.audioSrc);
    if (!src) {
      throw new Error(`injectSyncedReadAlongPlayer requires a valid safe audioSrc (track ${idx + 1}).`);
    }
    return {
      id: String((t && t.id) || `track-${idx + 1}`).trim(),
      label: String((t && t.label) || `Track ${idx + 1}`).trim(),
      audioSrc: src,
      vttSrc: t && t.vttSrc ? sanitizeMediaHref(t.vttSrc) : '',
      srclang: String((t && t.srclang) || opts.srclang || 'en').trim(),
      trackLabel: String((t && t.trackLabel) || opts.trackLabel || 'English captions').trim(),
      cues: normalizeTrackCues(t),
    };
  });

  const activeTrack = tracks[0];
  const cues = activeTrack.cues;
  const label = String(opts.label || 'Synced read-along audio').trim() || 'Synced read-along audio';
  const idAttr = opts.id ? ` id="${escapeHtml(String(opts.id).replace(/[^A-Za-z0-9_-]/g, ''))}"` : '';
  const fpAttr = opts.sourceTextFingerprint
    ? ` data-tts-text-hash="${escapeHtml(String(opts.sourceTextFingerprint).replace(/[^a-fA-F0-9]/g, '').slice(0, 16))}"`
    : '';
  const trackTag = activeTrack.vttSrc
    ? `<track kind="captions" src="${escapeHtml(activeTrack.vttSrc)}" srclang="${escapeHtml(activeTrack.srclang)}" label="${escapeHtml(activeTrack.trackLabel)}" default>`
    : '';
  const trackSwitcher = tracks.length > 1
    ? `<span class="allo-karaoke-tracks" role="group" aria-label="Narration mode">${tracks.map((t, idx) => (
      `<button type="button" class="allo-karaoke-track" data-k-track="${escapeHtml(t.id)}" aria-pressed="${idx === 0 ? 'true' : 'false'}">${escapeHtml(t.label)}</button>`
    )).join('')}</span>`
    : '';
  const speedButtons = [0.85, 1, 1.25, 1.5].map((r) => (
    `<button type="button" class="allo-karaoke-speed" data-k-rate="${r}" aria-pressed="${r === 1 ? 'true' : 'false'}">${r}×</button>`
  )).join('');
  const cueButtons = cues.map((c) => (
    `<button type="button" class="allo-karaoke-cue" data-start="${c.start}" data-end="${c.end}"><span class="allo-karaoke-time">${escapeHtml(formatClock(c.start))}</span><span>${escapeHtml(c.text)}</span></button>`
  )).join('');
  const trackDataScript = tracks.length > 1
    ? `<script type="application/json" class="allo-karaoke-data">${JSON.stringify(tracks).replace(/</g, '\\u003c')}</script>`
    : '';

  const section = [
    `<section${idAttr} class="allo-karaoke" data-allo-karaoke="1"${fpAttr} role="group" aria-label="${escapeHtml(label)}">`,
    '<div class="allo-karaoke-head">',
    `<span class="allo-karaoke-title">${escapeHtml(label)}</span>`,
    trackSwitcher,
    `<span class="allo-karaoke-speeds" role="group" aria-label="Playback speed">${speedButtons}</span>`,
    '</div>',
    `<audio class="allo-karaoke-audio" controls preload="metadata" src="${escapeHtml(activeTrack.audioSrc)}">${trackTag}Audio playback is not supported in this browser.</audio>`,
    (cues.length || tracks.length > 1) ? `<div class="allo-karaoke-cues" role="group" aria-label="Clickable transcript cues">${cueButtons}</div>` : '',
    '<div class="allo-karaoke-stale" role="alert" hidden>Audio may be stale: page text was edited after audio generation. Regenerate changed sentences before publishing.</div>',
    trackDataScript,
    '<span class="allo-karaoke-status" role="status" aria-live="polite"></span>',
    '</section>',
  ].join('');

  const script = `<script data-allo-karaoke-js="1">(function(){
function fmtClock(sec){var s=Math.max(0,Math.floor(Number(sec)||0)),m=Math.floor(s/60),r=s%60;return m+':'+(r<10?'0':'')+r;}
function fnv1aHex(str){var h=0x811c9dc5;for(var i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,0x01000193);}return (h>>>0).toString(16).padStart(8,'0');}
function currentProseHash(){
  var root=document.querySelector('main')||document.body;
  if(!root)return '';
  var clone=root.cloneNode(true);
  clone.querySelectorAll('script,style,nav,[data-allo-karaoke="1"],[data-allo-udl-bar="1"],.allo-translation-draft-banner').forEach(function(el){el.remove();});
  var w=document.createTreeWalker(clone,4,null);var parts=[],n;
  while((n=w.nextNode())){var t=(n.nodeValue||'').replace(/\\s+/g,' ').trim();if(t)parts.push(t);}
  return fnv1aHex(parts.join(' '));
}
document.querySelectorAll('[data-allo-karaoke="1"]').forEach(function(box){
  var expectedHash=box.getAttribute('data-tts-text-hash');
  var staleBanner=box.querySelector('.allo-karaoke-stale');
  if(expectedHash&&staleBanner){
    var liveHash=currentProseHash();
    if(liveHash&&liveHash!==expectedHash){staleBanner.removeAttribute('hidden');}
  }
  var audio=box.querySelector('audio');
  if(!audio)return;
  var cueWrap=box.querySelector('.allo-karaoke-cues');
  var cues=[].slice.call(box.querySelectorAll('.allo-karaoke-cue'));
  var rates=[].slice.call(box.querySelectorAll('[data-k-rate]'));
  var trackBtns=[].slice.call(box.querySelectorAll('[data-k-track]'));
  var dataEl=box.querySelector('.allo-karaoke-data');
  var trackMap={};
  if(dataEl){
    try{
      var parsed=JSON.parse(dataEl.textContent||'[]',function(k,v){return(k==='__proto__'||k==='constructor'||k==='prototype')?undefined:v;});
      parsed.forEach(function(t){if(t&&t.id)trackMap[t.id]=t;});
    }catch(_){}
  }
  var st=box.querySelector('.allo-karaoke-status');
  var activeIdx=-1;
  var currentRate=1;
  function say(m){if(st)st.textContent=m;}
  function setActive(idx){
    if(idx===activeIdx)return;
    activeIdx=idx;
    for(var i=0;i<cues.length;i++){
      if(i===idx){
        cues[i].setAttribute('aria-current','true');
        if(typeof cues[i].scrollIntoView==='function'){cues[i].scrollIntoView({block:'nearest'});}
      }else{
        cues[i].removeAttribute('aria-current');
      }
    }
  }
  function bindCue(btn,idx){
    btn.addEventListener('click',function(){
      var t=Number(btn.getAttribute('data-start'));
      if(!Number.isFinite(t))return;
      try{audio.currentTime=t;}catch(_){}
      setActive(idx);
      if(audio.paused&&typeof audio.play==='function'){var p=audio.play();if(p&&typeof p.catch==='function')p.catch(function(){});}
      say('Jumped to '+btn.textContent);
    });
  }
  cues.forEach(bindCue);
  function renderCues(list){
    if(!cueWrap)return;
    var frag=document.createDocumentFragment();
    var nextCues=[];
    (list||[]).forEach(function(c,idx){
      var b=document.createElement('button');
      b.type='button';
      b.className='allo-karaoke-cue';
      b.setAttribute('data-start',String(c.start));
      b.setAttribute('data-end',String(c.end));
      var ts=document.createElement('span');
      ts.className='allo-karaoke-time';
      ts.textContent=fmtClock(c.start);
      var tx=document.createElement('span');
      tx.textContent=String(c.text||'');
      b.appendChild(ts);b.appendChild(tx);
      bindCue(b,idx);
      frag.appendChild(b);
      nextCues.push(b);
    });
    cueWrap.replaceChildren(frag);
    cues=nextCues;
    activeIdx=-1;
  }
  trackBtns.forEach(function(tb){
    tb.addEventListener('click',function(){
      var id=tb.getAttribute('data-k-track');
      var info=id&&trackMap[id];
      if(!info)return;
      var rateKeep=currentRate;
      try{if(typeof audio.pause==='function')audio.pause();}catch(_){}
      audio.setAttribute('src',info.audioSrc);
      var tr=audio.querySelector('track');
      if(info.vttSrc){
        if(!tr){tr=document.createElement('track');tr.setAttribute('kind','captions');tr.setAttribute('default','');audio.appendChild(tr);}
        tr.setAttribute('src',info.vttSrc);
        tr.setAttribute('srclang',info.srclang||'en');
        tr.setAttribute('label',info.trackLabel||'English captions');
      }else if(tr){
        tr.remove();
      }
      try{audio.currentTime=0;}catch(_){}
      try{if(typeof audio.load==='function')audio.load();}catch(_){}
      try{audio.playbackRate=rateKeep;}catch(_){}
      renderCues(info.cues||[]);
      trackBtns.forEach(function(x){x.setAttribute('aria-pressed',x===tb?'true':'false');});
      say('Switched audio track to '+info.label);
    });
  });
  audio.addEventListener('timeupdate',function(){
    var t=Number(audio.currentTime)||0,hit=-1;
    for(var i=0;i<cues.length;i++){
      var s=Number(cues[i].getAttribute('data-start'));
      var e=Number(cues[i].getAttribute('data-end'));
      if(t>=s&&(i===cues.length-1?t<=e:t<e)){hit=i;break;}
    }
    setActive(hit);
  });
  rates.forEach(function(rb){
    rb.addEventListener('click',function(){
      var r=Number(rb.getAttribute('data-k-rate'))||1;
      currentRate=r;
      try{audio.playbackRate=r;}catch(_){}
      rates.forEach(function(x){x.setAttribute('aria-pressed',x===rb?'true':'false');});
      say('Playback speed set to '+rb.textContent);
    });
  });
});
})();</script>`;

  let res = out;
  // Ensure strict meta CSP permits our inline karaoke script & local audio playback
  res = res.replace(
    /(<meta\b[^>]*http-equiv="Content-Security-Policy"[^>]*content=")([^"]+)("[^>]*>)/i,
    (_m, pre, csp, post) => {
      let next = csp;
      if (/\bscript-src\s+'none'/i.test(next)) {
        next = next.replace(/\bscript-src\s+'none'/i, "script-src 'unsafe-inline'");
      } else if (/\bdefault-src\s+'none'/i.test(next) && !/\bscript-src\b/i.test(next)) {
        next = next.trim().replace(/;?\s*$/, "; script-src 'unsafe-inline';");
      }
      if (/\bdefault-src\s+'none'/i.test(next) && !/\bmedia-src\b/i.test(next)) {
        next = next.trim().replace(/;?\s*$/, "; media-src 'self';");
      }
      return `${pre}${next}${post}`;
    }
  );
  const styleTag = `<style data-allo-karaoke-css="1">${KARAOKE_CSS}</style>`;
  if (/<\/head>/i.test(res)) res = res.replace(/<\/head>/i, `${styleTag}\n</head>`);
  else res = `${styleTag}\n${res}`;

  // Place inside <main> right after <h1> if present, else right after leading navs
  if (/(<main\b[^>]*>[\s\S]*?<\/h1>)/i.test(res)) {
    res = res.replace(/(<main\b[^>]*>[\s\S]*?<\/h1>)/i, `$1\n${section}`);
  } else {
    res = insertAfterLeadingNavs(res, section);
  }
  if (/<\/body>/i.test(res)) res = res.replace(/<\/body>/i, `${script}\n</body>`);
  else res = `${res}\n${script}`;
  return res;
}

module.exports = {
  UDL_READER_CSS,
  KARAOKE_CSS,
  computeProseFingerprint,
  sanitizeMediaHref,
  parseWebVttCues,
  injectUdlReaderToolbar,
  injectSyncedReadAlongPlayer,
};
