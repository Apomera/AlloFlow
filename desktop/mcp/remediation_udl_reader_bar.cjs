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

// Canonical CSS selector for non-prose chrome, framing banners, QA callouts, and UDL widgets
// excluded from both server-side and client-side karaoke prose hashes so post-build framing
// updates never trip false "Audio may be stale" warnings.
const readerRuntime = require('./remediation_seek.cjs');
const seekStyles = require('node:fs').readFileSync(require('node:path').join(__dirname,'remediation_seek.css'),'utf8');
const PROSE_HASH_EXCLUDE_SELECTOR = [
  '[data-allo-audio-bar]',
  '[data-allo-voice-choice]',
  '[data-allo-recorded-audio="1"]',
  '[data-allo-v10-speech="1"]',
  '[data-allo-webform-link]',
  '[data-allo-sbs-jump]',
  'script',
  'style',
  'nav',
  '[data-allo-karaoke="1"]',
  '[data-allo-udl-bar="1"]',
  '[data-allo-nocost-qa="1"]',
  '[data-allo-advisory-banner="1"]',
  '[data-allo-review-chrome]',
  '[data-allo-review-banner="1"]',
  '[data-allo-translation-note="true"]',
  '[data-allo-framing-banner="1"]',
  '[data-allo-low-vision-bar="1"]',
  '#allo-lv-bar',
  '.allo-translation-draft-banner',
  '.allo-advisory-banner',
  '.allo-qa-banner',
  '.allo-review-banner',
  '.allo-draft-banner',
].join(',');

function computeProseFingerprint(text) {
  const norm = String(text || '').replace(/\s+/g, ' ').trim();
  let h = 0x811c9dc5;
  for (let i = 0; i < norm.length; i += 1) {
    h ^= norm.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}

function stripExcludedTagBlocks(html) {
  let out = String(html || '');
  out = out.replace(/<(script|style|nav)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, ' ');
  const attrOrClassRe = /<(div|section|aside|header|footer|p|details)\b([^>]*)>/gi;
  const isExcludedAttrs = (attrs) => (
    /\bdata-allo-(?:audio-bar\b|voice-choice\b|recorded-audio="1"|v10-speech="1"|webform-link\b|sbs-jump\b|karaoke="1"|udl-bar="1"|nocost-qa="1"|advisory-banner="1"|review-chrome\b|review-banner="1"|translation-note="true"|framing-banner="1"|low-vision-bar="1")/i.test(attrs)
    || /\bid\s*=\s*(?:"allo-lv-bar"|'allo-lv-bar')/i.test(attrs)
    || /\bclass\s*=\s*(?:"[^"]*\b(?:allo-translation-draft-banner|allo-advisory-banner|allo-qa-banner|allo-review-banner|allo-draft-banner)\b[^"]*"|'[^']*\b(?:allo-translation-draft-banner|allo-advisory-banner|allo-qa-banner|allo-review-banner|allo-draft-banner)\b[^']*')/i.test(attrs)
  );
  let res = '';
  let pos = 0;
  let m;
  while ((m = attrOrClassRe.exec(out)) !== null) {
    if (m.index < pos) continue;
    if (!isExcludedAttrs(m[2] || '')) continue;
    const tag = m[1].toLowerCase();
    res += out.slice(pos, m.index) + ' ';
    const nestedRe = new RegExp('<(/?)' + tag + '\\b[^>]*>', 'gi');
    nestedRe.lastIndex = attrOrClassRe.lastIndex;
    let depth = 1;
    let t;
    while ((t = nestedRe.exec(out)) !== null) {
      if (t[1] === '/') {
        depth -= 1;
        if (depth === 0) { pos = nestedRe.lastIndex; break; }
      } else if (!/\/\s*>$/.test(t[0])) {
        depth += 1;
      }
    }
    if (depth > 0) { pos = out.length; break; }
    attrOrClassRe.lastIndex = pos;
  }
  return res + out.slice(pos);
}

const NAMED_HTML_ENTITIES = Object.freeze({
  nbsp: ' ',
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  mdash: '\u2014',
  ndash: '\u2013',
  rsquo: '\u2019',
  lsquo: '\u2018',
  rdquo: '\u201D',
  ldquo: '\u201C',
  hellip: '\u2026',
  bull: '\u2022',
  middot: '\u00B7',
  times: '\u00D7',
  divide: '\u00F7',
  minus: '\u2212',
  plusmn: '\u00B1',
  deg: '\u00B0',
  copy: '\u00A9',
  reg: '\u00AE',
  trade: '\u2122',
  sect: '\u00A7',
  para: '\u00B6',
  laquo: '\u00AB',
  raquo: '\u00BB',
  frac12: '\u00BD',
  frac14: '\u00BC',
  frac34: '\u00BE',
  le: '\u2264',
  ge: '\u2265',
  ne: '\u2260',
  asymp: '\u2248',
  rarr: '\u2192',
  larr: '\u2190',
  uarr: '\u2191',
  darr: '\u2193',
  thinsp: ' ',
  ensp: ' ',
  emsp: ' ',
  shy: '\u00AD',
});

function decodeHtmlEntitiesForProse(text) {
  return String(text || '').replace(/&(?:#x([0-9a-f]+)|#(\d+)|([a-z][a-z0-9]{1,12}));/gi, (m, hex, dec, name) => {
    if (hex !== undefined) {
      const cp = parseInt(hex, 16);
      if (cp === 0xA0) return ' ';
      return (cp > 0 && cp <= 0x10FFFF) ? String.fromCodePoint(cp) : m;
    }
    if (dec !== undefined) {
      const cp = parseInt(dec, 10);
      if (cp === 160) return ' ';
      return (cp > 0 && cp <= 0x10FFFF) ? String.fromCodePoint(cp) : m;
    }
    const key = String(name || '').toLowerCase();
    return Object.prototype.hasOwnProperty.call(NAMED_HTML_ENTITIES, key) ? NAMED_HTML_ENTITIES[key] : m;
  });
}

function relaxMetaCsp(html, opts = {}) {
  const allowMedia = Boolean(opts && opts.allowMedia);
  return String(html || '').replace(/<meta\b[^>]*>/gi, (tag) => {
    if (!/\bhttp-equiv\s*=\s*(?:"Content-Security-Policy"|'Content-Security-Policy')/i.test(tag)) return tag;
    return tag.replace(/\b(content\s*=\s*)(?:"([^"]*)"|'([^']*)')/i, (_m, prefix, dqVal, sqVal) => {
      const q = dqVal !== undefined ? '"' : "'";
      let next = dqVal !== undefined ? dqVal : sqVal;
      if (/\bscript-src\s+'none'/i.test(next)) {
        next = next.replace(/\bscript-src\s+'none'/i, "script-src 'unsafe-inline'");
      } else if (/\bdefault-src\s+'none'/i.test(next) && !/\bscript-src\b/i.test(next)) {
        next = next.trim().replace(/;?\s*$/, "; script-src 'unsafe-inline';");
      }
      if (allowMedia) {
        if (/\bmedia-src\s+'none'/i.test(next)) {
          next = next.replace(/\bmedia-src\s+'none'/i, "media-src 'self' file: data: blob:");
        } else if (/\bmedia-src\s+([^;]+)/i.test(next)) {
          next = next.replace(/\bmedia-src\s+([^;]+)/i, (_mm, val) => {
            let v = val.trim();
            if (!/'self'/i.test(v)) v += " 'self'";
            if (!/\bfile:/i.test(v)) v += ' file:';
            if (!/\bdata:/i.test(v)) v += ' data:';
            if (!/\bblob:/i.test(v)) v += ' blob:';
            return `media-src ${v}`;
          });
        } else if (/\bdefault-src\s+'none'/i.test(next)) {
          next = next.trim().replace(/;?\s*$/, "; media-src 'self' file: data: blob:;");
        }
      }
      return `${prefix}${q}${next}${q}`;
    });
  });
}

// Server-side counterpart to client currentProseHash(): extracts <main> (or <body>) prose
// excluding PROSE_HASH_EXCLUDE_SELECTOR banners/widgets so build-time hashes match in-browser checks.
function computeHtmlProseFingerprint(html) {
  const src = String(html || '');
  const mainM = /<main\b[^>]*>([\s\S]*?)<\/main\s*>/i.exec(src);
  const bodyM = !mainM ? /<body\b[^>]*>([\s\S]*?)<\/body\s*>/i.exec(src) : null;
  const scope = mainM ? mainM[1] : (bodyM ? bodyM[1] : src);
  const cleaned = decodeHtmlEntitiesForProse(stripExcludedTagBlocks(scope).replace(/<[^>]+>/g, ' '));
  return computeProseFingerprint(cleaned);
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
      return out.replace(re, (_m, g1) => g1 + '\n' + snippet);
    }
  }
  if (/<body\b[^>]*>/i.test(out)) {
    return out.replace(/(<body\b[^>]*>)/i, (_m, g1) => g1 + '\n' + snippet);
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
body.allo-theme-sepia,body.allo-theme-sepia :is(main,article,section,aside,header,footer,nav,.allo-udl-bar,.allo-karaoke,table,thead,tbody,tfoot,tr,th,td,blockquote,pre,code,figure,figcaption,caption,input,select,textarea,.card,.callout,.page-shell,.doc-wrap,.container){background:#fbf0d9!important;background-image:none!important;color:#3b2f1e!important;border-color:#b08968!important}
body.allo-theme-sepia :is(h1,h2,h3,h4,h5,h6,p,li,span,strong,em,label,legend,dt,dd,summary){color:#3b2f1e!important}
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

  let res = relaxMetaCsp(out, { allowMedia: false });
  const styleTag = `<style data-allo-udl-css="1">${UDL_READER_CSS}</style>`;
  if (/<\/head>/i.test(res)) res = res.replace(/<\/head>/i, () => `${styleTag}\n</head>`);
  else res = `${styleTag}\n${res}`;
  res = insertAfterLeadingNavs(res, bar);
  if (/<\/body>/i.test(res)) res = res.replace(/<\/body>/i, () => `${mask}\n${script}\n</body>`);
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
.allo-karaoke-row{flex:0 0 auto;display:flex;gap:0.35rem;align-items:stretch;width:100%}
.allo-karaoke-row>.allo-karaoke-cue{flex:1 1 auto;min-width:0}
.allo-karaoke-flag-btn{display:none;flex:0 0 auto;min-width:38px;min-height:36px;padding:0.25rem 0.5rem;border-radius:6px;border:1px solid #d97706;background:#fffbeb;color:#78350f;font-weight:700;font-size:0.78rem;cursor:pointer}
.allo-karaoke.allo-k-review-on .allo-karaoke-flag-btn{display:inline-flex;align-items:center;justify-content:center}
.allo-karaoke-flag-btn.is-flagged{background:#b45309;color:#fff;border-color:#78350f}
.allo-karaoke-flag-btn:focus-visible,.allo-karaoke-review-btn:focus-visible{outline:3px solid #004488;outline-offset:2px}
.allo-karaoke-review-btn{padding:0.25rem 0.55rem;min-height:36px;border-radius:6px;border:1px solid #b45309;background:#fffbeb;color:#78350f;font-weight:700;font-size:0.78rem;cursor:pointer}
.allo-karaoke-review-btn[aria-pressed="true"]{background:#b45309;color:#fff}
.allo-karaoke-flag-bar{margin-top:0.55rem;padding:0.55rem 0.7rem;border-radius:7px;background:#fffbeb;border:1px solid #f59e0b;display:flex;flex-wrap:wrap;align-items:center;gap:0.45rem;font-size:0.82rem;color:#451a03}
.allo-karaoke-flag-bar[hidden],.allo-karaoke-flag-editor[hidden]{display:none!important}
.allo-karaoke-flag-bar button,.allo-karaoke-flag-editor button{min-height:34px;padding:0.25rem 0.65rem;border-radius:6px;border:1px solid #b45309;background:#fff;color:#451a03;font-weight:700;font-size:0.78rem;cursor:pointer}
.allo-karaoke-flag-bar button.allo-k-exp,.allo-karaoke-flag-editor button.allo-k-save{background:#065f46;border-color:#065f46;color:#fff}
.allo-karaoke-flag-editor{margin-top:0.5rem;padding:0.65rem 0.75rem;border-radius:7px;background:#fff;border:2px solid #d97706;color:#0f172a;font-size:0.84rem;display:grid;gap:0.45rem}
.allo-karaoke-flag-editor select,.allo-karaoke-flag-editor input[type="text"]{min-height:34px;padding:0.3rem 0.5rem;border:1px solid #64748b;border-radius:6px;font:inherit;width:100%;max-width:100%}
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

// Only rearrange the legacy player generated by AlloFlow. Keep unrelated
// downloads available outside the collapsed secondary audio.
function recordingDigests(folder, language, primary) {
  const fs=require('node:fs'),path=require('node:path');
  if(!/^[a-z0-9_-]+$/i.test(language)||!primary||path.basename(primary)!==primary)return {};
  function digest(name) {
    const file=path.join(folder,name);
    if(!fs.existsSync(file))return undefined;
    const stat=fs.lstatSync(file);
    if(!stat.isFile()||!stat.size||stat.size>64*1024*1024)return undefined;
    return require('node:crypto').createHash('sha256').update(fs.readFileSync(file)).digest('hex');
  }
  const alt='audio_'+language+'.mp3';
  return {audioSha256:digest(primary),alternativeSrc:alt,alternativeSha256:digest(alt)};
}

function prepareAlternative(html, primary, options = {}) {
  const old = /<section\b[^>]*\bdata-allo-audio-bar\s*=\s*(?:"1"|'1')[^>]*>[\s\S]*?<\/section\s*>/i.exec(html);
  if (!old) return {html,after:''};
  const bar=old[0];
  const sound=bar.match(/<(?:audio|source)\b[^>]*\bsrc\s*=\s*["']([^"']+)["']/i);
  if(!sound)return {html,after:''};
  const same = decodeHtmlEntitiesForProse(sound[1])===primary ||
    ((!options.alternativeSrc||decodeHtmlEntitiesForProse(sound[1])===options.alternativeSrc) &&
      /^[a-f0-9]{64}$/i.test(options.audioSha256||'') && options.audioSha256===options.alternativeSha256);
  const links=[];
  const content=bar.replace(/<a\s[^>]*\bhref=["']([^"']+)["'][^>]*>[\s\S]*?<\/a\s*>/gi,(tag,src)=>{
    if(/\.(?:mp3|wav|ogg|m4a|aac|flac)(?:[?#]|$)/i.test(src))return tag;
    if(!same||!/^readalong_[a-z]+\.html/i.test(src))links.push(tag);
    return '';
  });
  const isLegacyKokoro = /Local\s+Kokoro\s+TTS|data-allo-legacy-tts="1"/i.test(bar);
  const label=/Piper/i.test(bar)?'Alternative voice · Piper':'Other recording';
  const voice=(same||isLegacyKokoro)?'':'<details class="allo-seek-other" data-allo-voice-choice><summary lang="en">'+label+'</summary>'+
    content.replace(/<audio\b[^>]*>/i,t=>t.replace(/\s+autoplay(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?/ig,'')
      .replace(/\s+preload\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/ig,'').replace(/>$/,' preload="none">'))+'</details>';
  const extras=links.length?'<div data-allo-review-chrome data-allo-voice-links>'+links.join(' ')+'</div>':'';
  return {html:html.slice(0,old.index)+html.slice(old.index+bar.length),after:voice+extras};
}
function removeSyncedReadAlongPlayer(html) {
  return String(html||'')
    .replace(/<section\b[^>]*data-allo-karaoke="1"[^>]*>[\s\S]*?<\/section>\s*/gi,'')
    .replace(/<(script|style)\b[^>]*data-allo-karaoke-(?:js|css)="1"[^>]*>[\s\S]*?<\/\1>\s*/gi,'')
    .replace(/<details\b[^>]*data-allo-voice-choice[^>]*>\s*<summary\b[^>]*>[\s\S]*?<\/summary>([\s\S]*?)<\/details>/gi,(_,bar)=>bar);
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

  // Preserve cue order within each track. Prefer the natural reading and
  // use fingerprints supplied by the local exporter to identify duplicates.
  const primary = tracks.findIndex(t=>t.id==='natural');
  if(primary>0)tracks.unshift(tracks.splice(primary,1)[0]);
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
  const cueButtons = cues.map(c=>{
    const content=`<span class="allo-karaoke-time" dir="ltr">${escapeHtml(formatClock(c.start))}</span><span>${escapeHtml(c.text)}</span>`;
    const attrs=`class="allo-karaoke-cue" data-start="${c.start}" data-end="${c.end}"`;
    return opts.passiveSource
      ? `<a href="${escapeHtml(activeTrack.audioSrc)}#t=${c.start}" ${attrs}>${content}</a>`
      : `<button type="button" ${attrs}>${content}</button>`;
  }).join('');
  const trackDataScript = tracks.length > 1
    ? `<script type="application/json" class="allo-karaoke-data">${JSON.stringify(tracks).replace(/</g, '\\u003c')}</script>`
    : '';

  const partial=opts.coverage?.preview || opts.coverage?.completePlan===false;
  const section = [
    `<section${idAttr} class="allo-karaoke" data-allo-karaoke="1"${fpAttr} role="group" aria-label="${escapeHtml(label)}">`,
    '<div class="allo-karaoke-head">',
    `<span class="allo-karaoke-title">${escapeHtml(label)}</span>`,
    partial?'<p lang="en" data-allo-audio-preview="1">Partial recording. Read the document for the full text.</p>':'',
    trackSwitcher,
    `<span class="allo-karaoke-speeds" role="group" aria-label="Playback speed">${speedButtons}</span>`,
    '</div>',
    `<audio class="allo-karaoke-audio" controls preload="metadata" src="${escapeHtml(activeTrack.audioSrc)}">${trackTag}Audio playback is not supported in this browser.</audio>`,
    (cues.length || tracks.length > 1) ? `<div class="allo-karaoke-cues" lang="${escapeHtml(activeTrack.srclang)}" role="group" aria-label="Clickable transcript cues">${cueButtons}</div>` : '',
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
  clone.querySelectorAll(${JSON.stringify(PROSE_HASH_EXCLUDE_SELECTOR)}).forEach(function(el){el.remove();});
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
  var trackMap=Object.create(null);
  if(dataEl){
    try{
      var parsed=JSON.parse(dataEl.textContent||'[]',function(k,v){return(k==='__proto__'||k==='constructor'||k==='prototype')?undefined:v;});
      parsed.forEach(function(t){if(t&&t.id)trackMap[t.id]=t;});
    }catch(_){}
  }
  var st=box.querySelector('.allo-karaoke-status');
  function say(m){if(st)st.textContent=m;}
  (${readerRuntime.toString()})(box,audio,cueWrap,cues,trackMap,trackBtns,rates,say,function(list){cues=list;},false);
  // Per-sentence TTS Flagging & Reviewer Notes (opt-in "Review Audio" toggle; zero clutter for families by default)
  var head=box.querySelector('.allo-karaoke-head');
  if(head&&cueWrap){
    var storeKey='allo_tts_flags::'+(window.location.pathname||'local')+'::'+(box.id||'karaoke');
    var flagMap={};
    try{var saved=window.localStorage.getItem(storeKey);if(saved){var parsedFlags=JSON.parse(saved,function(k,v){return k==='__proto__'||k==='constructor'||k==='prototype'?undefined:v;});if(parsedFlags&&typeof parsedFlags==='object')flagMap=parsedFlags;}}catch(_){}
    function persistFlags(){try{window.localStorage.setItem(storeKey,JSON.stringify(flagMap));}catch(_){}}
    function activeTrackId(){
      var pr=box.querySelector('[data-k-track][aria-pressed="true"]');
      return pr?(pr.getAttribute('data-k-track')||'natural'):'natural';
    }
    var revBtn=head.querySelector('[data-k-review="1"]');
    if(!revBtn){
      revBtn=document.createElement('button');
      revBtn.type='button';
      revBtn.className='allo-karaoke-review-btn';
      revBtn.setAttribute('data-k-review','1');
      revBtn.setAttribute('aria-pressed','false');
      revBtn.textContent='Review Audio';
      head.appendChild(revBtn);
    }
    var flagBar=document.createElement('div');
    flagBar.className='allo-karaoke-flag-bar';
    flagBar.setAttribute('hidden','');
    var flagCountEl=document.createElement('strong');
    var expJsonBtn=document.createElement('button');expJsonBtn.type='button';expJsonBtn.className='allo-k-exp';expJsonBtn.textContent='Export Audio Flags (.json)';
    var expCsvBtn=document.createElement('button');expCsvBtn.type='button';expCsvBtn.textContent='Export CSV';
    var clrFlagsBtn=document.createElement('button');clrFlagsBtn.type='button';clrFlagsBtn.textContent='Clear Flags';
    flagBar.appendChild(flagCountEl);flagBar.appendChild(expJsonBtn);flagBar.appendChild(expCsvBtn);flagBar.appendChild(clrFlagsBtn);
    var flagEditor=document.createElement('div');
    flagEditor.className='allo-karaoke-flag-editor';
    flagEditor.setAttribute('hidden','');
    var edPrompt=document.createElement('div');
    var edReason=document.createElement('select');edReason.setAttribute('aria-label','Audio issue category');
    [['pronunciation','Pronunciation / Accent'],['intonation','Wrong Intonation / Cadence'],['mismatch','Audio Does Not Match Text'],['translation','Translation Issue'],['glitch','Cut Off / Glitch / Silence']].forEach(function(it){
      var o=document.createElement('option');o.value=it[0];o.textContent=it[1];edReason.appendChild(o);
    });
    var edNote=document.createElement('input');edNote.type='text';edNote.placeholder='Optional reviewer note (e.g. correct pronunciation or wording)...';edNote.setAttribute('aria-label','Reviewer note for flagged sentence');
    var edBtns=document.createElement('div');edBtns.style.cssText='display:flex;gap:6px;flex-wrap:wrap';
    var edSave=document.createElement('button');edSave.type='button';edSave.className='allo-k-save';edSave.textContent='Save Flag';
    var edRemove=document.createElement('button');edRemove.type='button';edRemove.textContent='Remove Flag';
    var edCancel=document.createElement('button');edCancel.type='button';edCancel.textContent='Cancel';
    edBtns.appendChild(edSave);edBtns.appendChild(edRemove);edBtns.appendChild(edCancel);
    flagEditor.appendChild(edPrompt);flagEditor.appendChild(edReason);flagEditor.appendChild(edNote);flagEditor.appendChild(edBtns);
    cueWrap.parentNode.insertBefore(flagBar,cueWrap.nextSibling);
    flagBar.parentNode.insertBefore(flagEditor,flagBar.nextSibling);
    var curEditTarget=null;
    function syncFlagCount(){
      var n=Object.keys(flagMap).length;
      flagCountEl.textContent='Audio QA Review Mode: '+n+' sentence'+(n===1?'':'s')+' flagged';
      revBtn.textContent=box.classList.contains('allo-k-review-on')?('Done Audio QA'+(n?' ('+n+')':'')):('Review Audio'+(n?' ('+n+')':''));
    }
    function decorateCueRows(){
      var trId=activeTrackId();
      cues.forEach(function(btn,idx){
        var row=btn.parentElement&&btn.parentElement.classList.contains('allo-karaoke-row')?btn.parentElement:null;
        if(!row){
          row=document.createElement('div');row.className='allo-karaoke-row';
          btn.parentNode.insertBefore(row,btn);row.appendChild(btn);
        }
        var fb=row.querySelector('.allo-karaoke-flag-btn');
        if(!fb){
          fb=document.createElement('button');fb.type='button';fb.className='allo-karaoke-flag-btn';
          fb.setAttribute('aria-label','Flag sentence '+(idx+1)+' for audio review');
          row.appendChild(fb);
          fb.addEventListener('click',function(){
            var tid=activeTrackId();
            var fkey=tid+'::'+idx;
            var txtEl=btn.querySelector('span:last-child');
            var sText=txtEl?String(txtEl.textContent||'').trim():String(btn.textContent||'').trim();
            curEditTarget={fkey:fkey,trackId:tid,sentenceIndex:idx,startSec:Number(btn.getAttribute('data-start'))||0,endSec:Number(btn.getAttribute('data-end'))||0,text:sText,fb:fb};
            var ex=flagMap[fkey];
            edPrompt.textContent='';
            var stEl=document.createElement('strong');stEl.textContent='Flag sentence #'+(idx+1)+' ('+fmtClock(curEditTarget.startSec)+'): ';
            edPrompt.appendChild(stEl);edPrompt.appendChild(document.createTextNode(sText.slice(0,140)));
            edReason.value=(ex&&ex.reason)||'pronunciation';
            edNote.value=(ex&&ex.note)||'';
            flagEditor.removeAttribute('hidden');
            edReason.focus();
          });
        }
        var isFl=Boolean(flagMap[trId+'::'+idx]);
        fb.classList.toggle('is-flagged',isFl);
        fb.textContent=isFl?'⚑ Flagged':'⚑';
      });
      syncFlagCount();
    }
    edSave.addEventListener('click',function(){
      if(!curEditTarget)return;
      flagMap[curEditTarget.fkey]={trackId:curEditTarget.trackId,sentenceIndex:curEditTarget.sentenceIndex,startSec:curEditTarget.startSec,endSec:curEditTarget.endSec,text:curEditTarget.text,reason:edReason.value,note:String(edNote.value||'').trim(),flaggedAt:new Date().toISOString()};
      persistFlags();flagEditor.setAttribute('hidden','');decorateCueRows();
      say('Flagged sentence #'+(curEditTarget.sentenceIndex+1)+' for audio review.');
    });
    edRemove.addEventListener('click',function(){
      if(!curEditTarget)return;
      delete flagMap[curEditTarget.fkey];
      persistFlags();flagEditor.setAttribute('hidden','');decorateCueRows();
      say('Removed flag on sentence #'+(curEditTarget.sentenceIndex+1)+'.');
    });
    edCancel.addEventListener('click',function(){flagEditor.setAttribute('hidden','');});
    clrFlagsBtn.addEventListener('click',function(){flagMap={};persistFlags();flagEditor.setAttribute('hidden','');decorateCueRows();say('Cleared all audio flags on this page.');});
    function triggerDl(name,mime,text){
      var blob=new Blob([text],{type:mime}),u=URL.createObjectURL(blob),a=document.createElement('a');
      a.href=u;a.download=name;document.body.appendChild(a);a.click();document.body.removeChild(a);
      setTimeout(function(){try{URL.revokeObjectURL(u);}catch(_){}},1500);
    }
    expJsonBtn.addEventListener('click',function(){
      var payload={schema:'alloflow.tts_audio_flags.v1',pagePath:window.location.pathname||'',language:document.documentElement.lang||'en',exportedAt:new Date().toISOString(),flags:Object.keys(flagMap).map(function(k){return flagMap[k];})};
      triggerDl('audio_qa_flags_'+(document.documentElement.lang||'en')+'.json','application/json;charset=utf-8',JSON.stringify(payload,null,2));
      say('Exported '+payload.flags.length+' audio flag(s) as JSON.');
    });
    expCsvBtn.addEventListener('click',function(){
      var rows=[['trackId','sentenceIndex','startSec','endSec','reason','note','text']];
      Object.keys(flagMap).forEach(function(k){var f=flagMap[k];rows.push([f.trackId,f.sentenceIndex,f.startSec,f.endSec,f.reason,f.note,f.text]);});
      var csv=rows.map(function(r){return r.map(function(v){var s=String(v==null?'':v);if(/^[=+\-@]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';}).join(',');}).join('\\n');
      triggerDl('audio_qa_flags_'+(document.documentElement.lang||'en')+'.csv','text/csv;charset=utf-8',csv);
      say('Exported audio flags as CSV.');
    });
    revBtn.addEventListener('click',function(){
      var on=!box.classList.contains('allo-k-review-on');
      box.classList.toggle('allo-k-review-on',on);
      revBtn.setAttribute('aria-pressed',on?'true':'false');
      if(on){flagBar.removeAttribute('hidden');decorateCueRows();}
      else{flagBar.setAttribute('hidden','');flagEditor.setAttribute('hidden','');syncFlagCount();}
    });
    trackBtns.forEach(function(tb){tb.addEventListener('click',function(){if(box.classList.contains('allo-k-review-on'))decorateCueRows();});});
    syncFlagCount();
  }
});
})();</script>`;

  const prepared = prepareAlternative(out, activeTrack.audioSrc, opts);
  let res;
  if(opts.passiveSource){
    // Only the fixed reader script is authorized in the offline edition.
    // The document's policy must still forbid connect, forms, other scripts
    // and inline event handlers. Hash the exact script as parsed by HTML.
    const code=script.slice(script.indexOf('>')+1,script.lastIndexOf('</script>')).replace(/\r\n?/g,'\n');
    const digest=require('node:crypto').createHash('sha256').update(code).digest('base64');
    const policy=/<meta http-equiv="Content-Security-Policy" content="default-src 'none'; base-uri 'none'; form-action 'none'; object-src 'none'; img-src data:; style-src 'unsafe-inline'; media-src 'self'; font-src data:">/i;
    if(!policy.test(prepared.html))throw Error('Expected a sanitized offline reader policy');
    res=prepared.html.replace(policy,tag=>tag.slice(0,-2)+"; script-src 'sha256-"+digest+"'"+'">');
  }else res = relaxMetaCsp(prepared.html, { allowMedia: true });
  const controls = section + prepared.after;
  const styleTag = `<style data-allo-karaoke-css="1">${KARAOKE_CSS}
${seekStyles}</style>`;
  if (/<\/head>/i.test(res)) res = res.replace(/<\/head>/i, () => `${styleTag}\n</head>`);
  else res = `${styleTag}\n${res}`;

  const within = res.match(/<main\b[^>]*>[\s\S]*?(?=<\/main\s*>|$)/i);
  if (within) {
    const heading = within[0].match(/^[\s\S]*?<\/h1\s*>/i);
    const pos = within.index + (heading ? heading[0].length : within[0].indexOf('>')+1);
    res = res.slice(0,pos)+'\n'+controls+res.slice(pos);
  } else res = insertAfterLeadingNavs(res, controls);
  if (/<\/body>/i.test(res)) res = res.replace(/<\/body>/i, () => `${script}\n</body>`);
  else res = `${res}\n${script}`;
  return res;
}

// The node and browser assembly paths first generate the same single-track,
// passive, sanitized edition. Upgrade only that known first audio control.
function timedReadAlong(passive, plan, coverage, mode, labels) {
  const html=String(passive||'');
  const section=/(<body\b[^>]*>)<section\s+aria-label="[^"]*"(?: lang="en")?><p>[^<]*<\/p><audio\b[^>]*\bsrc="([^"]+)"[^>]*><\/audio><\/section>/i;
  const match=section.exec(html);
  if(!match||!/^[-a-zA-Z0-9_.!~*'()%]+\.mp3$/i.test(match[2])||!Array.isArray(coverage)||!coverage.length ||
     plan.segments.length!==coverage.length)throw Error('No complete, local audio timeline for the exported reading');
  let elapsed=0,sourceElapsed=0;
  const cues=coverage.map((row,i)=>{
    const seg=plan.segments[i],start=elapsed,duration=row.mp3DurationSeconds??row.durationSeconds;
    if(!Number.isFinite(row.startSeconds)||!Number.isFinite(row.durationSeconds)||row.durationSeconds<=0||
       !Number.isFinite(duration)||duration<=0||Math.abs(sourceElapsed-row.startSeconds)>.001 ||
       !seg.text?.trim() || row.segmentId!==seg.segmentId || row.targetId!==seg.id)throw Error('Incomplete audio timeline at segment '+(i+1));
    sourceElapsed+=row.durationSeconds;
    elapsed=start+duration;
    return {start:+start.toFixed(4),end:+elapsed.toFixed(4),text:seg.text};
  });
  const label=mode==='accessible'?(labels?.playerAccessible||'Accessible narration'):(labels?.playerNatural||'Natural narration');
  const clean=html.replace(section,(_,body)=>body);
  if(/data-allo-karaoke="1"/.test(clean))throw Error('The exported reading already contains another player');
  return injectSyncedReadAlongPlayer(clean,{id:'allo-document-audio',label,audioSrc:match[2],passiveSource:true,cues,srclang:plan.lang});
}

module.exports = {
  UDL_READER_CSS,
  KARAOKE_CSS,
  PROSE_HASH_EXCLUDE_SELECTOR,
  computeProseFingerprint,
  computeHtmlProseFingerprint,
  sanitizeMediaHref,
  parseWebVttCues,
  injectUdlReaderToolbar,
  injectSyncedReadAlongPlayer,
  removeSyncedReadAlongPlayer,
  recordingDigests,
  timedReadAlong,
};
