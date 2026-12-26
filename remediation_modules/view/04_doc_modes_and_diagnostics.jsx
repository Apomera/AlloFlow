// ── Document modes (2026-06-13) ── a GENERIC registry: each mode is just
// data — its formatting CSS, whether it surfaces the academic blocks, and its
// citation/reference conventions. APA is mode #1; MLA, Chicago, and Standard
// are the same shape. Adding a new mode (e.g. a K-2 'Simple' mode) = one entry.
// The CSS rides accessibleHtml, so every export (HTML/print/tagged-PDF) inherits
// it. The mode NEVER fabricates citation content — it reconfigures which blocks
// appear and how the document is formatted; the academic blocks are empty
// teacher-filled templates.
const _DOC_MODE_CSS_BASE = '.prose,main{font-family:"Times New Roman",Times,Georgia,serif;font-size:12pt;line-height:2}.allo-references>.allo-ref-entry,.allo-references li,.allo-footnotes li{padding-left:2.5em;text-indent:-2.5em}.allo-references{margin-top:2em}.allo-footnotes{margin-top:2em}.allo-footnotes hr{border:none;border-top:1px solid #000;width:30%;margin:1em 0}.allo-fn-ref{font-size:0.7em;vertical-align:super;line-height:0}';
/* ──────────────────────────────────────────────────────────────────────
 * Self-contained accessible HTML reader (Document Builder export — Seam B).
 * _wrapAsReaderApp() PREPENDS an accessible reading-control bar and APPENDS a
 * self-contained <style>/<script> to the exported document HTML. Tier 0 only:
 * fully offline, zero-network, device-voice read-aloud. Higher tiers (baked
 * neural audio, Kokoro, AIProvider translate/explain) are deferred — see
 * C:/tmp/accessible_html_reader_export_guide.md.
 *
 * ADDITIVE CONTRACT: the document's own markup is never altered — we only
 * inject before </head>, immediately after <body>, and before </body>. Strip
 * the injected <style>/<script> and it is a valid accessible document again.
 * On ANY failure, or if already wrapped, the input is returned untouched, so
 * deleting the _wrapAsReaderApp() call at the export seam yields a byte-
 * identical export. Theme values mirror the in-app reader (view_header). The
 * control UI is lang="en" (device-local); the document keeps its own lang.
 * ────────────────────────────────────────────────────────────────────── */
const _READER_APP_CSS = `
#allo-reader-bar{position:sticky;top:0;z-index:2147483646;background:#0f172a;color:#fff;font:14px/1.4 system-ui,-apple-system,sans-serif;padding:8px 12px;display:flex;flex-wrap:wrap;gap:10px 14px;align-items:center;box-shadow:0 2px 8px rgba(0,0,0,.25)}
#allo-reader-bar label{display:inline-flex;align-items:center;gap:5px;font-weight:600;white-space:nowrap}
#allo-reader-bar select,#allo-reader-bar input[type=range]{font:inherit;color:#0f172a;background:#fff;border-radius:6px;padding:2px 4px}
#allo-reader-bar input[type=range]{accent-color:#2563eb;padding:0}
#allo-reader-bar button{background:#1e293b;color:#fff;border:1px solid #475569;border-radius:8px;padding:6px 10px;font-weight:700;cursor:pointer}
#allo-reader-bar button:hover{background:#334155}
#allo-reader-bar button:focus-visible,#allo-reader-bar select:focus-visible,#allo-reader-bar input:focus-visible{outline:3px solid #fde047;outline-offset:2px}
#allo-reader-bar button[aria-pressed=true]{background:#2563eb;border-color:#60a5fa}
#allo-reader-panel{display:flex;flex-wrap:wrap;gap:10px 14px;align-items:center}
#allo-reader-panel[hidden]{display:none}
#allo-reader-ruler{position:fixed;left:0;width:100%;height:2.4em;background:rgba(250,204,21,.16);border-top:2px solid rgba(250,204,21,.65);border-bottom:2px solid rgba(250,204,21,.65);pointer-events:none;z-index:2147483645;display:none}
html[data-allo-ruler="1"] #allo-reader-ruler{display:block}
@media screen{
html[data-allo-theme="warm"] body{background:#fef3c7!important;color:#5c4033!important}
html[data-allo-theme="sepia"] body{background:#f4ecd8!important;color:#5c4033!important}
html[data-allo-theme="dark"] body{background:#1a1a2e!important;color:#e2e8f0!important}
html[data-allo-theme="highContrast"] body{background:#000!important;color:#ff0!important}
html[data-allo-theme="blue"] body{background:#d6eaf8!important;color:#1b2631!important}
html[data-allo-theme="green"] body{background:#e8f5e9!important;color:#1b5e20!important}
html[data-allo-theme="rose"] body{background:#fce4ec!important;color:#880e4f!important}
html[data-allo-theme="dyslexia"] body{background:#faf8ef!important;color:#1e293b!important}
}
@media print{#allo-reader-bar,#allo-reader-ruler{display:none!important}html[data-allo-theme] body{background:#fff!important;color:#111827!important;color-scheme:light!important}}
`;
function _rdEsc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
function _rdT(key, fallback) {
  try {
    if (typeof window !== 'undefined' && window.AlloI18n && typeof window.AlloI18n.t === 'function') {
      const v = window.AlloI18n.t(key);
      if (v && v !== key) return v;
    }
  } catch (_) {}
  return fallback;
}
function _buildReaderAppBar() {
  let barLang = 'en';
  try {
    if (typeof window !== 'undefined' && window.AlloI18n) {
      const candidate = window.AlloI18n.lang || window.AlloI18n.currentLang || '';
      if (typeof candidate === 'string' && /^[a-z]{2,3}(?:-[A-Za-z0-9]{2,8})*$/.test(candidate.trim())) {
        barLang = candidate.trim();
      }
    }
  } catch (_) {}
  const tr = (k, fb) => _rdEsc(_rdT(k, fb));
  return `\n<div id="allo-reader-bar" lang="${_rdEsc(barLang)}" role="region" aria-label="${tr('pdf_audit.reader_bar.controls_aria', 'Reading controls')}">\n` +
    `<button type="button" id="allo-reader-toggle" aria-expanded="true" aria-controls="allo-reader-panel">&#9881;&#65039; ${tr('pdf_audit.reader_bar.tools_toggle', 'Reading tools')}</button>\n` +
    `<div id="allo-reader-panel">\n` +
    `<label>${tr('pdf_audit.reader_bar.font', 'Font')} <select id="allo-rd-font" aria-label="${tr('pdf_audit.reader_bar.font_family_aria', 'Font family')}"><option value="">${tr('pdf_audit.reader_bar.font_original', 'Original')}</option><option value="system-ui, sans-serif">${tr('pdf_audit.reader_bar.font_sans', 'Sans-serif')}</option><option value="Georgia, 'Times New Roman', serif">${tr('pdf_audit.reader_bar.font_serif', 'Serif')}</option><option value="'OpenDyslexic','Comic Sans MS','Trebuchet MS',sans-serif">${tr('pdf_audit.reader_bar.font_dyslexia', 'Dyslexia-friendly')}</option><option value="ui-monospace,'Courier New',monospace">${tr('pdf_audit.reader_bar.font_mono', 'Monospace')}</option></select></label>\n` +
    `<label>${tr('pdf_audit.reader_bar.size', 'Size')} <input type="range" id="allo-rd-size" min="12" max="28" step="1" aria-label="${tr('pdf_audit.reader_bar.size_aria', 'Text size')}"></label>\n` +
    `<label>${tr('pdf_audit.reader_bar.line', 'Line')} <input type="range" id="allo-rd-line" min="1" max="2.5" step="0.1" aria-label="${tr('pdf_audit.reader_bar.line_aria', 'Line spacing')}"></label>\n` +
    `<label>${tr('pdf_audit.reader_bar.letter', 'Letter')} <input type="range" id="allo-rd-letter" min="0" max="0.2" step="0.01" aria-label="${tr('pdf_audit.reader_bar.letter_aria', 'Letter spacing')}"></label>\n` +
    `<label>${tr('pdf_audit.reader_bar.theme', 'Theme')} <select id="allo-rd-theme" aria-label="${tr('pdf_audit.reader_bar.theme_aria', 'Reading theme')}"><option value="default">${tr('pdf_audit.reader_bar.theme_default', 'Default')}</option><option value="warm">${tr('pdf_audit.reader_bar.theme_warm', 'Warm')}</option><option value="sepia">${tr('pdf_audit.reader_bar.theme_sepia', 'Sepia')}</option><option value="dark">${tr('pdf_audit.reader_bar.theme_dark', 'Dark')}</option><option value="highContrast">${tr('pdf_audit.reader_bar.theme_high_contrast', 'High contrast')}</option><option value="blue">${tr('pdf_audit.reader_bar.theme_blue', 'Blue')}</option><option value="green">${tr('pdf_audit.reader_bar.theme_green', 'Green')}</option><option value="rose">${tr('pdf_audit.reader_bar.theme_rose', 'Rose')}</option><option value="dyslexia">${tr('pdf_audit.reader_bar.theme_easy_read', 'Easy read')}</option></select></label>\n` +
    `<button type="button" id="allo-rd-ruler" aria-pressed="false">${tr('pdf_audit.reader_bar.reading_ruler', 'Reading ruler')}</button>\n` +
    `<span role="group" aria-label="${tr('pdf_audit.reader_bar.read_aloud', 'Read aloud')}"><button type="button" id="allo-rd-play">&#9654; ${tr('pdf_audit.reader_bar.read_aloud', 'Read aloud')}</button><button type="button" id="allo-rd-stop">&#9209; ${tr('pdf_audit.reader_bar.stop', 'Stop')}</button><label>${tr('pdf_audit.reader_bar.speed', 'Speed')} <input type="range" id="allo-rd-rate" min="0.5" max="1.5" step="0.1" value="1" aria-label="${tr('pdf_audit.reader_bar.speed_aria', 'Reading speed')}"></label></span>\n` +
    `<button type="button" id="allo-rd-reset">${tr('pdf_audit.reader_bar.reset', 'Reset')}</button>\n` +
    `</div>\n</div>\n<div id="allo-reader-ruler" aria-hidden="true"></div>\n`;
}
const _READER_APP_JS = `
(function(){
var d=document, root=d.documentElement, LS='allo-reader-prefs';
function $(id){return d.getElementById(id);}
var prefs={};
try{prefs=JSON.parse(localStorage.getItem(LS)||'{}',function(k,v){return(k==='__proto__'||k==='constructor'||k==='prototype')?undefined:v;})||{};}catch(e){prefs={};}
function save(){try{localStorage.setItem(LS,JSON.stringify(prefs));}catch(e){}}
function apply(){
var b=d.body;
if(b){
b.style.fontFamily=prefs.font||'';
b.style.fontSize=prefs.size?prefs.size+'px':'';
b.style.lineHeight=prefs.line?String(prefs.line):'';
b.style.letterSpacing=prefs.letter?prefs.letter+'em':'';
}
if(prefs.theme&&prefs.theme!=='default')root.setAttribute('data-allo-theme',prefs.theme);else root.removeAttribute('data-allo-theme');
if(prefs.ruler)root.setAttribute('data-allo-ruler','1');else root.removeAttribute('data-allo-ruler');
if($('allo-rd-font'))$('allo-rd-font').value=prefs.font||'';
if($('allo-rd-size'))$('allo-rd-size').value=prefs.size||16;
if($('allo-rd-line'))$('allo-rd-line').value=prefs.line||1.5;
if($('allo-rd-letter'))$('allo-rd-letter').value=prefs.letter||0;
if($('allo-rd-theme'))$('allo-rd-theme').value=prefs.theme||'default';
var rb=$('allo-rd-ruler');if(rb)rb.setAttribute('aria-pressed',prefs.ruler?'true':'false');
}
function on(id,ev,fn){var el=$(id);if(el)el.addEventListener(ev,fn);}
on('allo-rd-font','change',function(e){prefs.font=e.target.value;save();apply();});
on('allo-rd-size','input',function(e){prefs.size=parseInt(e.target.value,10);save();apply();});
on('allo-rd-line','input',function(e){prefs.line=parseFloat(e.target.value);save();apply();});
on('allo-rd-letter','input',function(e){prefs.letter=parseFloat(e.target.value);save();apply();});
on('allo-rd-theme','change',function(e){prefs.theme=e.target.value;save();apply();});
on('allo-rd-ruler','click',function(){prefs.ruler=!prefs.ruler;save();apply();});
on('allo-rd-reset','click',function(){prefs={};save();apply();});
on('allo-reader-toggle','click',function(){var p=$('allo-reader-panel'),t=$('allo-reader-toggle');if(!p||!t)return;if(p.hasAttribute('hidden')){p.removeAttribute('hidden');t.setAttribute('aria-expanded','true');}else{p.setAttribute('hidden','');t.setAttribute('aria-expanded','false');}});
var ruler=$('allo-reader-ruler');
d.addEventListener('mousemove',function(e){if(ruler&&root.getAttribute('data-allo-ruler')==='1')ruler.style.top=(e.clientY-ruler.offsetHeight/2)+'px';});
var synth=window.speechSynthesis;
function bodyText(){var b=d.body?d.body.cloneNode(true):null;if(!b)return '';var x=b.querySelector('#allo-reader-bar');if(x&&x.parentNode)x.parentNode.removeChild(x);var y=b.querySelector('#allo-reader-ruler');if(y&&y.parentNode)y.parentNode.removeChild(y);var hid=b.querySelectorAll('[hidden],[aria-hidden="true"],script,style');for(var h=0;h<hid.length;h++){if(hid[h]&&hid[h].parentNode)hid[h].parentNode.removeChild(hid[h]);}return (b.innerText||b.textContent||'').replace(/_{3,}/g,' blank ').replace(/[\u2702\u2610\u2611\u2713]/g,' ').replace(/\\s+/g,' ').trim();}
function speak(){if(!synth)return;synth.cancel();var txt=bodyText();if(!txt)return;var rate=$('allo-rd-rate');var r=rate?parseFloat(rate.value)||1:1;var lang=(root.getAttribute('lang')||(d.body&&d.body.getAttribute('lang'))||'').trim();var parts=txt.match(/[^.!?\\u3002\\uFF01\\uFF1F\\u061F]+[.!?\\u3002\\uFF01\\uFF1F\\u061F]*\\s*/g)||[txt];var buf='',q=[];for(var i=0;i<parts.length;i++){buf+=parts[i];if(buf.length>180){q.push(buf);buf='';}}if(buf)q.push(buf);for(var j=0;j<q.length;j++){var u=new SpeechSynthesisUtterance(q[j]);u.rate=r;if(lang)u.lang=lang;synth.speak(u);}}
on('allo-rd-play','click',speak);
on('allo-rd-stop','click',function(){if(synth)synth.cancel();});
apply();
})();
`;
function _readerSha256Base64(str) {
  const bytes = [];
  for (let i = 0; i < str.length; i++) {
    let c = str.charCodeAt(i);
    if (c >= 0xD800 && c <= 0xDBFF && i + 1 < str.length) {
      const c2 = str.charCodeAt(i + 1);
      if (c2 >= 0xDC00 && c2 <= 0xDFFF) { c = 0x10000 + ((c - 0xD800) << 10) + (c2 - 0xDC00); i++; }
    }
    if (c < 0x80) bytes.push(c);
    else if (c < 0x800) bytes.push(0xC0 | (c >> 6), 0x80 | (c & 0x3F));
    else if (c < 0x10000) bytes.push(0xE0 | (c >> 12), 0x80 | ((c >> 6) & 0x3F), 0x80 | (c & 0x3F));
    else bytes.push(0xF0 | (c >> 18), 0x80 | ((c >> 12) & 0x3F), 0x80 | ((c >> 6) & 0x3F), 0x80 | (c & 0x3F));
  }
  const bitLen = bytes.length * 8;
  bytes.push(0x80);
  while ((bytes.length % 64) !== 56) bytes.push(0);
  const hi = Math.floor(bitLen / 0x100000000), lo = bitLen >>> 0;
  bytes.push((hi >>> 24) & 255, (hi >>> 16) & 255, (hi >>> 8) & 255, hi & 255, (lo >>> 24) & 255, (lo >>> 16) & 255, (lo >>> 8) & 255, lo & 255);
  const K = [
    0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,
    0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
    0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,
    0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
    0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,
    0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
    0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,
    0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2,
  ];
  let h0=0x6a09e667,h1=0xbb67ae85,h2=0x3c6ef372,h3=0xa54ff53a,h4=0x510e527f,h5=0x9b05688c,h6=0x1f83d9ab,h7=0x5be0cd19;
  const W = new Array(64);
  for (let o = 0; o < bytes.length; o += 64) {
    for (let i = 0; i < 16; i++) W[i] = ((bytes[o+i*4]<<24)|(bytes[o+i*4+1]<<16)|(bytes[o+i*4+2]<<8)|bytes[o+i*4+3]) >>> 0;
    for (let i = 16; i < 64; i++) {
      const s0 = ((W[i-15]>>>7)|(W[i-15]<<25))^((W[i-15]>>>18)|(W[i-15]<<14))^(W[i-15]>>>3);
      const s1 = ((W[i-2]>>>17)|(W[i-2]<<15))^((W[i-2]>>>19)|(W[i-2]<<13))^(W[i-2]>>>10);
      W[i] = (W[i-16] + s0 + W[i-7] + s1) >>> 0;
    }
    let a=h0,b=h1,c=h2,d=h3,e=h4,f=h5,g=h6,h=h7;
    for (let i = 0; i < 64; i++) {
      const S1 = ((e>>>6)|(e<<26))^((e>>>11)|(e<<21))^((e>>>25)|(e<<7));
      const ch = (e&f)^((~e)&g);
      const t1 = (h + S1 + ch + K[i] + W[i]) >>> 0;
      const S0 = ((a>>>2)|(a<<30))^((a>>>13)|(a<<19))^((a>>>22)|(a<<10));
      const maj = (a&b)^(a&c)^(b&c);
      const t2 = (S0 + maj) >>> 0;
      h=g;g=f;f=e;e=(d+t1)>>>0;d=c;c=b;b=a;a=(t1+t2)>>>0;
    }
    h0=(h0+a)>>>0;h1=(h1+b)>>>0;h2=(h2+c)>>>0;h3=(h3+d)>>>0;h4=(h4+e)>>>0;h5=(h5+f)>>>0;h6=(h6+g)>>>0;h7=(h7+h)>>>0;
  }
  const digest = [];
  for (const v of [h0,h1,h2,h3,h4,h5,h6,h7]) digest.push((v>>>24)&255,(v>>>16)&255,(v>>>8)&255,v&255);
  const alpha = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  let b64 = '';
  for (let i = 0; i < digest.length; i += 3) {
    const x0 = digest[i], x1 = i + 1 < digest.length ? digest[i + 1] : 0, x2 = i + 2 < digest.length ? digest[i + 2] : 0;
    b64 += alpha[x0 >> 2] + alpha[((x0 & 3) << 4) | (x1 >> 4)] + (i + 1 < digest.length ? alpha[((x1 & 15) << 2) | (x2 >> 6)] : '=') + (i + 2 < digest.length ? alpha[x2 & 63] : '=');
  }
  return b64;
}
function _authorizeReaderScriptInCsp(html, scriptSource) {
  const hashToken = "'sha256-" + _readerSha256Base64(scriptSource) + "'";
  return html.replace(/<meta\b[^>]*http-equiv\s*=\s*(?:"Content-Security-Policy"|'Content-Security-Policy')[^>]*>/gi, function (metaTag) {
    return metaTag.replace(/\bcontent\s*=\s*(?:"([^"]*)"|'([^']*)')/i, function (_m, dq, sq) {
      const quote = dq !== undefined ? '"' : "'";
      const raw = (dq !== undefined ? dq : sq) || '';
      if (raw.indexOf(hashToken) !== -1) return 'content=' + quote + raw + quote;
      let next;
      if (/(?:^|;)\s*script-src\b/i.test(raw)) {
        next = raw.replace(/((?:^|;)\s*script-src\b)([^;]*)/i, function (_sm, prefix, val) {
          const cleaned = String(val || '').replace(/\s*'none'\s*/gi, ' ').trim();
          return prefix + ' ' + (cleaned ? cleaned + ' ' : '') + hashToken;
        });
      } else {
        const trimmed = raw.trim();
        next = trimmed ? (trimmed.replace(/;?\s*$/, '; ') + 'script-src ' + hashToken + ';') : ('script-src ' + hashToken + ';');
      }
      return 'content=' + quote + next + quote;
    });
  });
}
function _wrapAsReaderApp(html, opts) {
  try {
    if (!html || typeof html !== 'string') return html;
    if (html.indexOf('allo-reader-bar') !== -1) return html; // idempotent — never double-wrap
    const styleTag = '<style id="allo-reader-style">' + _READER_APP_CSS + '</style>';
    const barHtml = _buildReaderAppBar();
    const scriptTag = '<script id="allo-reader-script">' + _READER_APP_JS + '<' + '/script>';
    let out = _authorizeReaderScriptInCsp(html, _READER_APP_JS);
    if (/<\/head>/i.test(out)) out = out.replace(/<\/head>/i, function () { return styleTag + '</head>'; });
    else out = styleTag + out;
    if (/<body[^>]*>/i.test(out)) out = out.replace(/<body[^>]*>/i, function (m) { return m + barHtml; });
    else out = barHtml + out;
    if (/<\/body>/i.test(out)) out = out.replace(/<\/body>/i, function () { return scriptTag + '</body>'; });
    else out = out + scriptTag;
    return out;
  } catch (e) { return html; }
}

const DOC_MODES = {
  standard: { id: 'standard', label: 'Standard', icon: '📄', blurb: 'Default document formatting — all blocks, no citation style applied.', academic: false, css: '' },
  apa: { id: 'apa', label: 'APA 7', icon: '🎓', blurb: 'APA 7th edition: Times New Roman 12pt, double-spaced, centered bold title, hanging-indent References.', academic: true, refHeading: 'References', citation: '(Author, Year)', css: _DOC_MODE_CSS_BASE + 'main h1{text-align:center;font-weight:bold}main h2{font-weight:bold}' },
  mla: { id: 'mla', label: 'MLA 9', icon: '📝', blurb: 'MLA 9th edition: Times New Roman 12pt, double-spaced, centered Works Cited heading, hanging indent.', academic: true, refHeading: 'Works Cited', citation: '(Author 12)', css: _DOC_MODE_CSS_BASE + 'main h1{text-align:center;font-weight:normal}.allo-references h2{text-align:center;font-weight:normal}' },
  chicago: { id: 'chicago', label: 'Chicago', icon: '📚', blurb: 'Chicago (notes–bibliography): Times New Roman 12pt, double-spaced, footnotes, hanging-indent Bibliography.', academic: true, refHeading: 'Bibliography', citation: '¹', css: _DOC_MODE_CSS_BASE + 'main h1{text-align:center}.allo-references h2{text-align:center}' },
};

async function _buildAccessibleOfficeExport({ html, title, format, includeTeacherOnly, brand }) {
  if (!html || typeof html !== 'string') throw new Error('No document content is available.');
  const specOpts = includeTeacherOnly === false ? { includeTeacherOnly: false } : undefined;
  const safeTitle = String(title || 'AlloFlow Document').replace(/[\\/:*?"<>|]+/g, '-').trim().substring(0, 100) || 'AlloFlow Document';
  if (format === 'pptx') {
    const P = await _ensurePptxLib();
    if (!P) throw new Error('The PowerPoint library could not load. Check the connection and try again.');
    const preparedHtml = typeof _rasterizeInlineSvgsInHtmlForOffice === 'function' ? await _rasterizeInlineSvgsInHtmlForOffice(html) : html;
    const spec = _htmlToDocxSpec(preparedHtml, specOpts);
    if (title) spec.title = String(title);
    const deck = _docxSpecToSlides(spec);
    if (brand) deck.brand = brand;
    if (!deck.slides.length) throw new Error('The document has no content that can be exported to slides.');
    const blob = await _buildPptxBlobFromSlides(deck, P);
    return { blob, fileName: safeTitle + '.pptx', counts: deck.counts,
      message: 'PowerPoint prepared from the current document. Review slide layout and image descriptions before sharing.' };
  }
  if (format === 'docx') {
    const d = await _ensureDocxLib();
    if (!d) throw new Error('The Word export library could not load. Check the connection and try again.');
    const preparedHtml = typeof _rasterizeInlineSvgsInHtmlForOffice === 'function' ? await _rasterizeInlineSvgsInHtmlForOffice(html) : html;
    const spec = _htmlToDocxSpec(preparedHtml, specOpts);
    if (brand) spec.brand = brand;
    const blob = await _buildDocxBlobFromSpec(spec, d, DOC_MODES.standard);
    return {
      blob,
      fileName: safeTitle + '-accessible.docx',
      message: 'Word file prepared. In Word, choose Review > Check Accessibility before sharing.',
      counts: spec.counts,
    };
  }
  if (format !== 'odt') throw new Error('Unsupported Office export format.');
  if (!window.JSZip) throw new Error('The compression library is still loading.');
  const zip = new window.JSZip();
  const preparedOdtHtml = typeof _rasterizeInlineSvgsInHtmlForOffice === 'function' ? await _rasterizeInlineSvgsInHtmlForOffice(html) : html;
  const resolvedOdtBrand = typeof _resolveActiveBrandForOffice === 'function' ? _resolveActiveBrandForOffice(brand) : (brand || null);
  const odtOpts = Object.assign({}, specOpts || {}, resolvedOdtBrand ? { brand: resolvedOdtBrand } : {});
  const odtParts = _htmlToOdtPackageParts(preparedOdtHtml, Object.keys(odtOpts).length ? odtOpts : undefined);
  zip.file('mimetype', 'application/vnd.oasis.opendocument.text', { compression: 'STORE' });
  zip.file('META-INF/manifest.xml', _buildOdtManifestXml(odtParts.images));
  zip.file('content.xml', odtParts.contentXml);
  odtParts.images.forEach((image) => zip.file(image.path, image.base64, { base64: true }));
  const lang = ((html.match(/<html[^>]*lang=["']([^"']+)["']/i) || [])[1] || 'en').trim();
  const parsedOdtLang = _parseOdtBcp47(lang);
  const rtl = /<(?:html|body)[^>]*\bdir=["']rtl/i.test(html) || (!/<(?:html|body)[^>]*\bdir=["']ltr/i.test(html) && /^(?:ar|he|iw|fa|prs|ur|ps|sd|ug|yi|dv|ckb|ku)(?:[-_]|$)/i.test(lang));
  let styles = _ODT_STYLES_XML.replace('<style:text-properties style:font-name="Liberation Serif" fo:font-size="12pt"/>', '<style:text-properties style:font-name="Liberation Serif" fo:font-size="12pt" ' + parsedOdtLang.allAttrs + '/>');
  if (rtl) styles = styles.replace('<style:default-style style:family="paragraph">', '<style:default-style style:family="paragraph"><style:paragraph-properties style:writing-mode="rl-tb"/>');
  zip.file('styles.xml', styles);
  const odtCreator = (resolvedOdtBrand && resolvedOdtBrand.name) ? resolvedOdtBrand.name : 'AlloFlow';
  zip.file('meta.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<office:document-meta xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0" xmlns:meta="urn:oasis:names:tc:opendocument:xmlns:meta:1.0" xmlns:dc="http://purl.org/dc/elements/1.1/" office:version="1.2"><office:meta><meta:generator>AlloFlow</meta:generator><dc:creator>' + _expXmlEsc(odtCreator) + '</dc:creator><dc:title>' + _expXmlEsc(safeTitle) + '</dc:title><dc:language>' + _expXmlEsc(lang) + '</dc:language></office:meta></office:document-meta>');
  const blob = await zip.generateAsync({ type: 'blob', mimeType: 'application/vnd.oasis.opendocument.text' });
  return {
    blob,
    fileName: safeTitle + '-accessible.odt',
    message: 'OpenDocument file prepared. Check it in LibreOffice or Word before sharing.',
  };
}

// Safe DOM Bionic Reading (Wave 71C): parses HTML with DOMParser + TreeWalker,
// skipping STYLE/SCRIPT/CODE/PRE/SVG/MATH/TEXTAREA/TITLE/NOSCRIPT/KBD/SAMP and
// complex-shaping scripts (Arabic, Indic, Thai/Lao/Khmer/Myanmar/Tibetan, CJK/Hangul)
// where mid-word <b> tags break cursive joining or conjunct shaping. Never mutates
// CSS rules or HTML character entities.
const _BIONIC_SKIP_TAGS = new Set(['STYLE', 'SCRIPT', 'CODE', 'PRE', 'SVG', 'MATH', 'TEXTAREA', 'TITLE', 'NOSCRIPT', 'KBD', 'SAMP', 'B', 'STRONG']);
const _BIONIC_COMPLEX_SCRIPT_RE = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\u0900-\u0DFF\u0E00-\u0EFF\u1000-\u109F\u1780-\u17FF\u3040-\u30FF\u4E00-\u9FFF\uAC00-\uD7AF]/;
function _applySafeBionicReadingHtml(rawHtml) {
  const input = String(rawHtml == null ? '' : rawHtml);
  if (!input.trim() || typeof DOMParser === 'undefined') return input;
  try {
    const hasDoctype = /^\s*<!DOCTYPE\b/i.test(input);
    const hasHtmlRoot = /<html[\s>]/i.test(input);
    const doc = new DOMParser().parseFromString(input, 'text/html');
    if (!doc || !doc.body || typeof doc.createTreeWalker !== 'function') return input;
    const textNodes = [];
    const walker = doc.createTreeWalker(doc.body, typeof NodeFilter !== 'undefined' ? NodeFilter.SHOW_TEXT : 4);
    let node;
    while ((node = walker.nextNode())) {
      if (!node.nodeValue || !node.nodeValue.trim()) continue;
      let skip = false;
      let cur = node.parentNode;
      while (cur && cur !== doc.body) {
        if (cur.nodeType === 1 && _BIONIC_SKIP_TAGS.has(String(cur.tagName || '').toUpperCase())) {
          skip = true;
          break;
        }
        cur = cur.parentNode;
      }
      if (!skip) textNodes.push(node);
    }
    const wordRe = /\p{L}+/gu;
    for (let i = 0; i < textNodes.length; i += 1) {
      const tn = textNodes[i];
      const text = tn.nodeValue || '';
      wordRe.lastIndex = 0;
      let match;
      let lastIdx = 0;
      let changed = false;
      const frag = doc.createDocumentFragment();
      while ((match = wordRe.exec(text)) !== null) {
        const word = match[0];
        const start = match.index;
        if (start > lastIdx) frag.appendChild(doc.createTextNode(text.slice(lastIdx, start)));
        const chars = Array.from(word);
        if (chars.length <= 1 || _BIONIC_COMPLEX_SCRIPT_RE.test(word)) {
          frag.appendChild(doc.createTextNode(word));
        } else {
          const boldLen = Math.ceil(chars.length / 2);
          const b = doc.createElement('b');
          b.setAttribute('data-allo-bionic', '1');
          b.textContent = chars.slice(0, boldLen).join('');
          frag.appendChild(b);
          const rest = chars.slice(boldLen).join('');
          if (rest) frag.appendChild(doc.createTextNode(rest));
          changed = true;
        }
        lastIdx = start + word.length;
      }
      if (!changed) continue;
      if (lastIdx < text.length) frag.appendChild(doc.createTextNode(text.slice(lastIdx)));
      if (tn.parentNode) tn.parentNode.replaceChild(frag, tn);
    }
    if (hasHtmlRoot && doc.documentElement) {
      return (hasDoctype ? '<!DOCTYPE html>\n' : '') + doc.documentElement.outerHTML;
    }
    return doc.body.innerHTML;
  } catch (_) {
    return input;
  }
}

// Multilingual sentence-boundary audio segmentation (~600 chars/segment): supports
// Latin (. ! ?) as well as CJK (。 ！ ？) and Arabic (؟) terminators.
function _splitMultilingualAudioSegments(fullText, maxLen = 600) {
  const segments = [];
  let remaining = String(fullText || '').trim();
  const limit = Math.max(250, Number(maxLen) || 600);
  const boundaryRe = /(?:[.!?](?=\s|$)|[\u3002\uFF01\uFF1F\u061F])\s*/g;
  while (remaining.length > 0) {
    if (remaining.length <= limit) {
      segments.push(remaining);
      break;
    }
    const windowStr = remaining.slice(0, limit + 200);
    let splitAt = -1;
    let fallbackAfter = -1;
    boundaryRe.lastIndex = 0;
    let m;
    while ((m = boundaryRe.exec(windowStr)) !== null) {
      const endPos = m.index + m[0].length;
      if (endPos >= 200 && endPos <= limit) splitAt = endPos;
      else if (endPos > limit && endPos <= limit + 200 && fallbackAfter < 0) fallbackAfter = endPos;
    }
    if (splitAt < 0) splitAt = fallbackAfter;
    if (splitAt < 0) {
      const ws = remaining.lastIndexOf(' ', limit);
      splitAt = ws >= 200 ? ws + 1 : Math.min(remaining.length, 500);
    }
    const chunk = remaining.slice(0, splitAt).trim();
    if (chunk) segments.push(chunk);
    remaining = remaining.slice(splitAt).trim();
  }
  return segments;
}

// Multilingual document stats & guarded English-only Flesch-Kincaid readability.
function _computePdfDocumentReadability(rawText, docLang) {
  const text = String(rawText || '');
  const words = text.split(/\s+/).filter((w) => w.length > 0);
  const sentences = text.split(/[.!?\u3002\uFF01\uFF1F\u061F]+/).filter((s) => s.trim().length > 0);
  const chars = text.replace(/\s/g, '').length;
  const pages = Math.max(1, Math.ceil(words.length / 250));
  const langNorm = String(docLang || '').trim().toLowerCase();
  const explicitNonEnglish = !!langNorm && !/^en(?:[-_]|$)/.test(langNorm);
  const allLetters = (text.match(/\p{L}/gu) || []).length;
  const latinLetters = (text.match(/[A-Za-z\u00C0-\u024F]/g) || []).length;
  const latinRatio = allLetters > 0 ? latinLetters / allLetters : 1;
  const englishApplicable = !explicitNonEnglish && latinRatio >= 0.5 && words.length > 0;
  if (!englishApplicable) {
    return {
      words, sentences, chars, pages,
      englishApplicable: false,
      fkGrade: null,
      fkEase: null,
      easeLabel: 'N/A (English-only metric)',
    };
  }
  const syllables = words.reduce((sum, w) => {
    const s = w.toLowerCase().replace(/[^a-z]/g, '');
    if (s.length <= 3) return sum + 1;
    const c = s.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '').match(/[aeiouy]{1,2}/g);
    return sum + (c ? c.length : 1);
  }, 0);
  const avgWords = sentences.length > 0 ? words.length / sentences.length : 0;
  const avgSyllables = words.length > 0 ? syllables / words.length : 0;
  const fkGrade = Math.max(0, Math.round((0.39 * avgWords + 11.8 * avgSyllables - 15.59) * 10) / 10);
  const fkEase = Math.max(0, Math.round((206.835 - 1.015 * avgWords - 84.6 * avgSyllables) * 10) / 10);
  const easeLabel = fkEase >= 80 ? '🟢 Easy' : fkEase >= 60 ? '🟡 Standard' : fkEase >= 40 ? '🟠 Difficult' : '🔴 Very Difficult';
  return { words, sentences, chars, pages, englishApplicable: true, fkGrade, fkEase, easeLabel };
}
if (typeof window !== 'undefined') {
  window.AlloModules = window.AlloModules || {};
  window.AlloModules.PdfAuditTextHelpers = {
    applySafeBionicReading: _applySafeBionicReadingHtml,
    splitMultilingualAudioSegments: _splitMultilingualAudioSegments,
    computeDocumentReadability: _computePdfDocumentReadability,
  };
}

// Footnote renumber engine (2026-06-13): keeps superscript anchors, the notes
// list, ids, and back-references in sync after any insert/delete/reorder. Each
// ref↔note pair shares a stable data-fn-uid; numbers come from document order
// (the <ol> renders the display number, the <a> shows the inline number).
function _alloRenumberFootnotes(doc) {
  try {
    const refs = Array.from(doc.querySelectorAll('sup.allo-fn-ref'));
    const sec = doc.querySelector('section.allo-footnotes');
    const ol = sec && sec.querySelector('ol');
    if (!ol) return;
    const liByUid = {};
    Array.from(ol.children).forEach((li) => { const u = li.getAttribute('data-fn-uid'); if (u) liByUid[u] = li; });
    const used = {};
    let n = 0;
    refs.forEach((ref, i) => {
      let uid = ref.getAttribute('data-fn-uid');
      if (!uid) { uid = 'fx' + i; ref.setAttribute('data-fn-uid', uid); }
      const li = liByUid[uid];
      if (!li) {
        // Orphan ref (2026-06-14): the note was deleted but the <sup> marker
        // survived in the body text. Numbering + linking it would ship a
        // dangling link to a non-existent #fn-uid in the exported PDF/HTML.
        // Remove the stray marker so refs ↔ notes stay 1:1 (symmetric with the
        // orphan-NOTE prune below). Use a separate counter `n` so removing one
        // doesn't leave a gap in the surviving numbers.
        ref.remove();
        return;
      }
      n++;
      used[uid] = 1;
      const a = ref.querySelector('a') || ref;
      a.textContent = String(n);
      a.setAttribute('href', '#fn-' + uid);
      ref.setAttribute('id', 'fnref-' + uid);
      li.setAttribute('id', 'fn-' + uid);
      ol.appendChild(li);
      const back = li.querySelector('a.allo-fn-back'); if (back) back.setAttribute('href', '#fnref-' + uid);
    });
    // Orphan NOTE (2026-06-15, ed-footnote-delete): the ref/marker was deleted (e.g.
    // backspaced in the body) but the note survives. Do NOT silently drop the
    // user-authored text — move it to a recovery appendix and announce, so it is never
    // lost and we're honest about the change (symmetric with the block-remove announce
    // and the Content Recovery appendix pattern).
    let _recovered = 0;
    Array.from(ol.children).forEach((li) => {
      const u = li.getAttribute('data-fn-uid');
      if (!u || used[u]) return;
      const _txtEl = li.querySelector('.allo-fn-text');
      const _txt = ((_txtEl ? _txtEl.textContent : li.textContent) || '').replace(/↩/g, '').trim();
      if (_txt) {
        let rec = doc.querySelector('section.allo-recovered-footnotes');
        if (!rec) {
          rec = doc.createElement('section');
          rec.className = 'allo-recovered-footnotes';
          rec.setAttribute('aria-label', 'Recovered footnote text');
          const h = doc.createElement('p');
          const b = doc.createElement('strong');
          b.textContent = 'Recovered footnote text (its marker was deleted):';
          h.appendChild(b);
          rec.appendChild(h);
          (doc.querySelector('main') || doc.body).appendChild(rec);
        }
        const p = doc.createElement('p');
        p.className = 'allo-recovered-fn';
        p.textContent = _txt;
        rec.appendChild(p);
        _recovered++;
      }
      li.remove();
    });
    if (!ol.children.length) sec.remove();
    if (_recovered) {
      try {
        const _msg = _recovered + (_recovered === 1 ? ' footnote whose marker was deleted was moved to a Recovered footnote text section.' : ' footnotes whose markers were deleted were moved to a Recovered footnote text section.');
        const _lr = doc.getElementById('allo-blocks-live');
        if (_lr) { _lr.textContent = ''; setTimeout(() => { _lr.textContent = _msg; }, 30); }
        const _w = doc.defaultView;
        if (_w && _w.parent && typeof _w.parent.addToast === 'function') _w.parent.addToast(_msg, 'info');
      } catch (_) {}
    }
  } catch (_) {}
}

// Optional language runs let MCP narration switch voices without changing the
// existing plain-string export used by the app.
function _narrationLanguageOf(node, fallback) {
  if (!node) return fallback || 'en';
  let el=node.nodeType===1?node:node.parentElement;
  while(el){
    const l=(el.lang||(el.getAttribute&&(el.getAttribute('lang')||el.getAttribute('xml:lang')))||'').trim();
    if(l)return l;
    el=el.parentElement;
  }
  return fallback || 'en';
}
// Speech is derived from a detached copy of the document. Read authored
// defaults only. Never consult a live form, password, file or hidden value.
function _alloProjectSpeech(root, fallback) {
  const doc = root.ownerDocument || root;
  const words = {
    en: ['checked', 'not checked', 'blank', 'superscript', 'subscript'],
    es: ['marcado', 'sin marcar', 'en blanco', 'superíndice', 'subíndice'],
    fr: ['coché', 'non coché', 'vide', 'exposant', 'indice'],
    de: ['ausgewählt', 'nicht ausgewählt', 'leer', 'hochgestellt', 'tiefgestellt'],
    it: ['selezionato', 'non selezionato', 'vuoto', 'apice', 'pedice'],
    pt: ['marcado', 'desmarcado', 'em branco', 'sobrescrito', 'subscrito'],
    ar: ['محدد', 'غير محدد', 'فارغ', 'رمز علوي', 'رمز سفلي'],
    ru: ['отмечено', 'не отмечено', 'пусто', 'верхний индекс', 'нижний индекс'],
    uk: ['позначено', 'не позначено', 'порожньо', 'верхній індекс', 'нижній індекс'],
    vi: ['đã chọn', 'chưa chọn', 'trống', 'chỉ số trên', 'chỉ số dưới'],
    zh: ['已选中', '未选中', '空白', '上标', '下标'],
    nl: ['aangevinkt', 'niet aangevinkt', 'leeg', 'superscript', 'subscript'],
    pl: ['zaznaczone', 'niezaznaczone', 'puste', 'indeks górny', 'indeks dolny'],
    tr: ['işaretli', 'işaretli değil', 'boş', 'üst simge', 'alt simge'],
    sv: ['markerad', 'inte markerad', 'tom', 'upphöjd', 'nedsänkt'],
  };
  let unsupported = 0;
  root.querySelectorAll('input,textarea,select,sup,sub').forEach(el => {
    if (el.closest('math,svg,button,script,template,[hidden],[aria-hidden="true"]') || el.style.display === 'none' || el.style.visibility === 'hidden') return;
    const tag = el.tagName.toLowerCase();
    const type = (el.getAttribute('type') || 'text').trim().toLowerCase();
    const lang = _narrationLanguageOf(el, fallback);
    const base = lang.toLowerCase().split('-')[0];
    const local = Object.prototype.hasOwnProperty.call(words, base) ? words[base] : null;
    const cue = (index, alt) => {
      if (local) return local[index];
      unsupported++;
      return alt;
    };
    if (tag === 'sup' || tag === 'sub') {
      const supText = (el.textContent || '').trim();
      if (!supText || el.closest('a[role="doc-noteref"],[data-allo-footnote-ref]')) return;
      // Preserve English ordinal suffixes (1st, 2nd, 3rd, 4th, 21st...) as natural words
      // instead of inserting "superscript" ("4th Grade", not "4 superscript th Grade").
      if (tag === 'sup' && base === 'en' && /^(?:st|nd|rd|th)$/i.test(supText)) {
        const prev = el.previousSibling;
        const prevText = prev && prev.nodeType === 3 ? String(prev.nodeValue || '') : (prev && prev.textContent ? String(prev.textContent) : '');
        if (/\d\s*$/.test(prevText)) {
          _alloStaticContainer(doc, el, 'span');
          return;
        }
      }
      const container = _alloStaticContainer(doc, el, 'span');
      container.prepend(' ' + (tag === 'sup' ? cue(3, '^') : cue(4, '_')) + ' ');
      container.append(' ');
      return;
    }
    if (tag === 'input' && /^(hidden|button|image|submit|reset|password|file)$/.test(type)) { el.remove(); return; }
    if (/(?:^|\s)(?:one-time-code|current-password|new-password|cc-\S+)(?:\s|$)/i.test(el.getAttribute('autocomplete') || '')) { el.remove(); return; }
    let value;
    if (tag === 'input' && /^(checkbox|radio)$/.test(type)) {
      value = el.hasAttribute('checked') ? cue(0, '[x]') : cue(1, '[ ]');
    } else {
      value = (el.getAttribute('aria-valuetext') || (tag === 'textarea' ? el.textContent
        : tag === 'select' ? _alloChosenSelectText(el) : el.getAttribute('value')) || '').trim();
      if (!value) value = cue(2, '___');
    }
    const span = doc.createElement('span');
    if (el.id) span.id = el.id;
    if (el.lang) span.lang = el.lang;
    const label = !el.closest('label') && !(el.labels && el.labels.length) ? (el.getAttribute('aria-label') || '').trim() : '';
    span.textContent = ' ' + (label ? label + ', ' : '') + value + '. ';
    el.replaceWith(span);
  });
  return unsupported;
}
function _narrationPrepareDocument(doc, options) {
  if (typeof _alloPrepareStaticFields === 'function') _alloPrepareStaticFields(doc, false);
  _alloDedupeVennActivityDom(doc);
  _alloProjectSpeech(doc.body || doc, options?.language);
  _alloReplaceFormControlsForText(doc, doc.body || doc, ' blank ', true, !(options && options.languageRuns));
  doc.querySelectorAll('button.alloflow-inline-term').forEach((btn) => {
    const span = doc.createElement('span');
    if (btn.lang) span.lang = btn.lang;
    span.textContent = btn.textContent || '';
    btn.replaceWith(span);
  });
  doc.querySelectorAll('.alloflow-ws-words').forEach((wrap) => {
    Array.from(wrap.querySelectorAll('button.alloflow-ws-word')).forEach((btn, idx) => {
      const span = doc.createElement('span');
      span.className = 'alloflow-ws-word-text';
      span.textContent = (idx > 0 ? ', ' : ' ') + (btn.textContent || '').trim();
      btn.replaceWith(span);
    });
  });
  doc.querySelectorAll('.alloflow-cloze-wordbank, .alloflow-sf-wordbank, .alloflow-cloze-bank, .alloflow-sf-bank').forEach((wrap) => {
    Array.from(wrap.querySelectorAll('button.alloflow-cloze-chip, button.alloflow-sf-chip')).forEach((btn, idx) => {
      const span = doc.createElement('span');
      span.className = 'alloflow-wordbank-chip-text';
      span.textContent = (idx > 0 ? ', ' : '') + (btn.textContent || '').replace(/^\+\s*/, '').trim();
      btn.replaceWith(span);
    });
  });
  doc.querySelectorAll('button.alloflow-cloze-chip, button.alloflow-sf-chip').forEach((btn) => {
    const span = doc.createElement('span');
    span.className = 'alloflow-wordbank-chip-text';
    span.textContent = (btn.textContent || '').replace(/^\+\s*/, '').trim();
    btn.replaceWith(span);
  });
  doc.querySelectorAll('button.alloflow-mindmap-toggle').forEach((btn) => {
    const p = doc.createElement('p');
    p.textContent = (btn.textContent || '').replace(/\s+/g, ' ').trim();
    btn.replaceWith(p);
  });
  doc.querySelectorAll('script,style,button,input,select,textarea,audio,video,template,[hidden],[aria-hidden="true"],.allo-img-controls,[data-alloflow-picker],[data-alloflow-nomsg],[data-allo-footnote-backlink],details.allo-math-source,.allo-skip-link,a.skip-link,#allo-reader-bar,#allo-reader-ruler,.alloflow-reading-tools-shell,.alloflow-hud-bar,#alloflow-term-popover,.alloflow-term-popover,.alloflow-export-prompt-overlay,.alloflow-save-bar,.alloflow-turnin-bar,.alloflow-keycap,.alloflow-inline-chart svg,annotation,annotation-xml,[data-allo-latex-src],del[data-allo-change-id],[data-allo-change-kind="structure-delete"],' + _ALLO_INTERACTIVE_CHROME_SEL).forEach(node=>node.remove());
  doc.querySelectorAll('[style]').forEach(node=>{if(node.style.display==='none'||node.style.visibility==='hidden')node.remove();});
  _replaceAccessibleMathAndSvgForSpeech(doc.body || doc, { doc, includeTeacherOnly: !!(options && options.includeTeacherOnly), preserveLanguageNodes: !!(options && options.languageRuns) });
}
function _narrationTextRuns(node, fallback) {
  const runs=[];
  const visit=(n,depth=0)=>{
    if(!n||depth>64)return;
    const language=_narrationLanguageOf(n,fallback);
    if(n.nodeType===3){runs.push({text:n.textContent,language});return;}
    if(n.nodeType!==1)return;
    if(n.tagName.toLowerCase()==='img'){
      const alt=(n.getAttribute('alt')||'').trim();
      if(alt&&n.getAttribute('role')!=='presentation'&&n.getAttribute('role')!=='none'&&n.getAttribute('aria-hidden')!=='true')runs.push({text:alt+'. ',language});
      return;
    }
    if(/^(math|svg)$/i.test(n.tagName)){
      const tag=n.tagName.toLowerCase();
      if(tag==='svg'&&(n.getAttribute('aria-hidden')==='true'||n.getAttribute('role')==='presentation'||n.getAttribute('role')==='none'||(n.closest&&n.closest('.alloflow-inline-chart'))))return;
      const description=tag==='math'
        ?_alloLinearizeSpeechMath(n)
        :(n.getAttribute('aria-label')||n.getAttribute('alttext')||Array.from(n.querySelectorAll('title,desc')).map(el=>el.textContent.trim()).filter(Boolean).join('. '));
      if(description)runs.push({text:description+'. ',language});
      return;
    }
    Array.from(n.childNodes).forEach(child=>visit(child,depth+1));
  };
  visit(node,0);
  if(runs.length){runs[0].text=runs[0].text.trimStart();runs[runs.length-1].text=runs[runs.length-1].text.trimEnd();}
  return runs;
}
function _narrationMergeRuns(input, natural) {
  if(!Array.isArray(input))return [];
  const runs=[];
  for(const item of input){if(!item||!item.text)continue;const previous=runs[runs.length-1];
    // Punctuation belongs with the preceding phrase, never a separate TTS call.
    if(previous&&(previous.language===item.language||!/[\p{L}\p{N}\p{S}]/u.test(item.text)))previous.text+=item.text;
    else runs.push({...item});
  }
  if(runs.length>1&&!/[\p{L}\p{N}\p{S}]/u.test(runs[0].text)){runs[1].text=runs[0].text+runs[1].text;runs.shift();}
  return runs.map(run=>({...run,text:(natural?run.text.replace(/\s+/g,' ').replace(/\s+([.,;:!?])/g,'$1').replace(/([.!?])\s*\.+/g,'$1').replace(/\.{2,}/g,'.'):run.text).trim()})).filter(run=>run.text);
}
function _srStyleTextFromHtml(html, spokenLabels, narrationOptions) {
  const options=narrationOptions||{};
  const hasOwn=Object.prototype.hasOwnProperty;
  const isSafeKey=k=>typeof k==='string'&&k!=='__proto__'&&k!=='constructor'&&k!=='prototype';
  const say = (node,key,fallback,n) => {
    const primary=_narrationLanguageOf(node,options.language).split('-')[0].toLowerCase();
    const byLang=options.languageRuns&&options.labelsByLanguage&&typeof options.labelsByLanguage==='object'?options.labelsByLanguage:null;
    const local=options.languageRuns
      ?(byLang&&isSafeKey(primary)&&hasOwn.call(byLang,primary)?byLang[primary]:null)
      :(spokenLabels&&typeof spokenLabels==='object'?spokenLabels:null);
    const oneKey=key+'One';
    let phrase=null;
    if(local&&typeof local==='object'){
      if(Number(n)===1&&isSafeKey(oneKey)&&hasOwn.call(local,oneKey)&&typeof local[oneKey]==='string')phrase=local[oneKey];
      else if(isSafeKey(key)&&hasOwn.call(local,key)&&typeof local[key]==='string')phrase=local[key];
    }
    return phrase?(n!==undefined?phrase.replace(/\{n\}/g,String(n)):phrase):fallback;
  };
  const Parser=typeof DOMParser==='function'?DOMParser:(typeof window!=='undefined'&&typeof window.DOMParser==='function'?window.DOMParser:null);
  if(!Parser)return options.languageRuns?[]:'';
  const doc=new Parser().parseFromString(html||'','text/html');
  _narrationPrepareDocument(doc, options);
  const inlineText=(node,depth=0)=>{
    if(!node||depth>64)return '';
    if(node.nodeType===3)return node.textContent||'';
    if(node.nodeType!==1)return '';
    if(node.tagName.toLowerCase()==='img'){
      const role=node.getAttribute('role');
      if(role==='presentation'||role==='none'||node.getAttribute('aria-hidden')==='true')return '';
      const alt=(node.getAttribute('alt')||'').trim();
      return alt?(' '+alt+' '):'';
    }
    return Array.from(node.childNodes).map(child=>inlineText(child,depth+1)).join('');
  };
  const readable=node=>options.languageRuns?_narrationTextRuns(node,options.language).some(run=>run.text.trim()):!!inlineText(node,0).trim();
  const out=[],runs=[];
  const add=(node,...parts)=>{
    out.push(parts.map(part=>typeof part==='string'?part:inlineText(part,0).replace(/\s+/g,' ').trim()).join(''));
    if(options.languageRuns){if(runs.length)runs.push({text:'\n\n',language:_narrationLanguageOf(node,options.language)});
      for(const part of parts)runs.push(...(typeof part==='string'?[{text:part,language:_narrationLanguageOf(node,options.language)}]:_narrationTextRuns(part,options.language)));
    }
  };
  const walk=(el,depth=0)=>{
    if(!el||!el.childNodes||depth>64)return;
    for(const node of Array.from(el.childNodes)){
      if(node.nodeType!==1){if(node.nodeType===3&&node.textContent.trim())add(el,node);continue;}
      const tag=node.tagName.toLowerCase(),txt=readable(node);
      if(/^h[1-6]$/.test(tag)){if(txt)add(node,say(node,'heading','Heading level '+tag[1],tag[1])+'. ',node,'.');continue;}
      if(tag==='pre'){if(txt&&!node.closest('table'))add(node,say(node,'codeBlock','Code block')+'. ',node,'.');continue;}
      if(tag==='p'||tag==='blockquote'||tag==='figcaption'){if(txt&&!node.closest('table'))add(node,node);continue;}
      if(tag==='dt'||tag==='dd'||node.classList?.contains('alloflow-cs-strip')||node.classList?.contains('alloflow-tl-strip')){if(txt)add(node,node,'.');continue;}
      if(tag==='ul'||tag==='ol'){
        const emitList=(listEl,listDepth=0)=>{
          if(!listEl||listDepth>64)return;
          const lTag=listEl.tagName.toLowerCase();
          const items=Array.from(listEl.children).filter(c=>c.tagName&&c.tagName.toLowerCase()==='li');
          const ordinals=lTag==='ol'?_alloListOrdinals(listEl,items):[];
          add(listEl,say(listEl,lTag==='ul'?'list':'numbered',(lTag==='ul'?'List, ':'Numbered list, ')+items.length+' item'+(items.length===1?'':'s'),items.length)+'.');
          items.forEach((li,i)=>{
            const prefix=(lTag==='ul'?say(li,'bullet','Bullet'):say(li,'item','Item '+ordinals[i],ordinals[i]))+'. ';
            const nestedLists=Array.from(li.querySelectorAll('ul,ol')).filter(sub=>sub.parentElement&&sub.parentElement.closest('li')===li);
            if(!nestedLists.length){
              if(readable(li))add(li,prefix,li,'.');
              return;
            }
            const ownClone=li.cloneNode(true);
            ownClone.querySelectorAll('ul,ol').forEach(sub=>sub.remove());
            if(readable(ownClone))add(li,prefix,ownClone,'.');
            nestedLists.forEach(sub=>emitList(sub,listDepth+1));
          });
          add(listEl,say(listEl,'listEnd','List end')+'.');
        };
        emitList(node,0);continue;
      }
      if(tag==='table'){
        const repeatHeaders=!!(options.repeatTableHeaders||options.announceTableHeaders);
        const tableCtx=repeatHeaders&&typeof _alloCollectTableHeaderContext==='function'?_alloCollectTableHeaderContext(node):null;
        const rows=tableCtx?tableCtx.rows:Array.from(node.querySelectorAll('tr')).filter(tr=>!tr.closest||tr.closest('table')===node);
        let cols=tableCtx?tableCtx.cols:0;
        if(!tableCtx){
          for(let ri=0;ri<rows.length;ri++){
            const rowCols=Array.from(rows[ri].children).reduce((sum,c)=>sum+Math.min(100,Math.max(1,parseInt(c.getAttribute&&c.getAttribute('colspan'),10)||1)),0);
            if(rowCols>cols)cols=rowCols;
          }
        }
        const cap=Array.from(node.children||[]).find(c=>c.tagName&&c.tagName.toLowerCase()==='caption')||null;
        add(node,say(node,'table','Table'),...(cap&&cap.textContent.trim()?[', ',cap]:[]),', '+say(node,'rows',rows.length+' row'+(rows.length===1?'':'s'),rows.length)+', '+say(node,'columns',cols+' column'+(cols===1?'':'s'),cols)+'.');
        rows.forEach((row,i)=>{
          const cells=Array.from(row.children).filter(c=>readable(c));
          if(!cells.length)return;
          const rInfo=tableCtx&&tableCtx.rowInfo?tableCtx.rowInfo.get(row):null;
          const cellParts=cells.flatMap((cell,index)=>{
            const hdrs=(rInfo&&!rInfo.isHeaderOnlyRow&&rInfo.cellHeaders&&rInfo.cellHeaders.get(cell))||[];
            const parts=[];
            if(index)parts.push('. ');
            if(hdrs.length){
              hdrs.forEach((h,hIdx)=>{if(hIdx)parts.push(', ');parts.push(h);});
              parts.push(': ');
            }
            parts.push(cell);
            return parts;
          });
          add(row,say(row,'row','Row '+(i+1),i+1)+'. ',...cellParts,'.');
        });
        add(node,say(node,'tableEnd','Table end')+'.');continue;
      }
      if(tag==='img'){const alt=(node.getAttribute('alt')||'').trim();if(node.getAttribute('role')!=='presentation'&&node.getAttribute('role')!=='none'&&alt)add(node,say(node,'image','Image')+'. '+alt+'.');continue;}
      if(options.languageRuns&&(tag==='math'||tag==='svg'||node.getAttribute('data-allo-spoken-media')==='1')){add(node,node);continue;}
      if(tag==='details'){const sum=Array.from(node.children||[]).find(c=>c.tagName&&c.tagName.toLowerCase()==='summary')||null;if(sum&&sum.textContent.trim())add(node,say(node,'disclosure','Disclosure section')+', ',sum,'.');walk(node,depth+1);continue;}
      if(tag==='summary'&&(node.parentElement?.tagName||'').toLowerCase()==='details')continue;
      walk(node,depth+1);
    }
  };
  walk(doc.body||doc.documentElement,0);
  return options.languageRuns?_narrationMergeRuns(runs,false):out.join('\n\n');
}

async function _epubCoreAudioBlob(blob) {
  if (!blob || !blob.size) return null;
  const bytes = new Uint8Array(await blob.arrayBuffer());
  const isWav = bytes.length > 44 && bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 &&
    bytes[8] === 0x57 && bytes[9] === 0x41 && bytes[10] === 0x56 && bytes[11] === 0x45;
  if (!isWav) {
    const isMp3 = /mpeg|mp3/i.test(blob.type || '') || (bytes[0] === 0x49 && bytes[1] === 0x44 && bytes[2] === 0x33) || (bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0);
    return isMp3 ? new Blob([bytes], { type: 'audio/mpeg' }) : null;
  }
  let fmt = null, dataStart = 0, dataLen = 0;
  for (let pos = 12; pos + 8 <= bytes.length;) {
    const size = (bytes[pos + 4] | (bytes[pos + 5] << 8) | (bytes[pos + 6] << 16) | (bytes[pos + 7] << 24)) >>> 0;
    if (pos + 8 + size > bytes.length) break;
    if (bytes[pos] === 0x66 && bytes[pos + 1] === 0x6d && bytes[pos + 2] === 0x74 && bytes[pos + 3] === 0x20 && size >= 16) {
      fmt = { format: bytes[pos + 8] | (bytes[pos + 9] << 8), channels: bytes[pos + 10] | (bytes[pos + 11] << 8),
        sampleRate: (bytes[pos + 12] | (bytes[pos + 13] << 8) | (bytes[pos + 14] << 16) | (bytes[pos + 15] << 24)) >>> 0,
        bits: bytes[pos + 22] | (bytes[pos + 23] << 8) };
    }
    if (bytes[pos] === 0x64 && bytes[pos + 1] === 0x61 && bytes[pos + 2] === 0x74 && bytes[pos + 3] === 0x61) { dataStart = pos + 8; dataLen = Math.min(size, bytes.length - dataStart); break; }
    pos += 8 + size + (size % 2);
  }
  const encoder = typeof window !== 'undefined' && window.AlloModules && window.AlloModules.AudioHelpers && window.AlloModules.AudioHelpers.pcmToMp3;
  if (!fmt || fmt.format !== 1 || fmt.channels !== 1 || fmt.bits !== 16 || !dataStart || !dataLen || typeof encoder !== 'function') return null;
  const pcmBytes = bytes.slice(dataStart, dataStart + dataLen);
  const pcm = new Int16Array(pcmBytes.buffer, pcmBytes.byteOffset, Math.floor(pcmBytes.byteLength / 2));
  const mp3 = await encoder(pcm, fmt.sampleRate, 64);
  return mp3 && mp3.size ? new Blob([mp3], { type: 'audio/mpeg' }) : null;
}

async function _concatAudioBlobs(blobs) {
  if (!blobs || blobs.length === 0) return null;
  if (blobs.length === 1) return blobs[0];
  const first = new Uint8Array(await blobs[0].arrayBuffer());
  const isWav = first.length > 12 &&
    first[0] === 0x52 && first[1] === 0x49 && first[2] === 0x46 && first[3] === 0x46 &&   // 'RIFF'
    first[8] === 0x57 && first[9] === 0x41 && first[10] === 0x56 && first[11] === 0x45;   // 'WAVE'
  // Never concatenate different containers: a RIFF payload inside an MP3 (or vice versa)
  // produces a download that decoders truncate or reject.
  const formatFlags = [isWav];
  for (let i = 1; i < blobs.length; i++) {
    const head = new Uint8Array(await blobs[i].slice(0, 12).arrayBuffer());
    formatFlags.push(head.length > 11 && head[0] === 0x52 && head[1] === 0x49 && head[2] === 0x46 && head[3] === 0x46 && head[8] === 0x57 && head[9] === 0x41 && head[10] === 0x56 && head[11] === 0x45);
  }
  if (formatFlags.some((flag) => flag !== isWav)) return null;
  if (!isWav) {
    const family = (blob) => /mpeg|mp3/i.test(blob.type || '') ? 'mpeg' : ((blob.type || '').toLowerCase() || 'unknown');
    const firstFamily = family(blobs[0]);
    if (blobs.some((blob) => family(blob) !== firstFamily)) return null;
    return new Blob(blobs, { type: blobs[0].type || 'audio/mpeg' });
  }
  // WAV: two-pass single-allocation stitch (perf-audio-concat) — parse each segment's PCM
  // extent WITHOUT retaining whole buffers (pass 1 sizes + collects rates; pass 2 re-reads
  // and copies, releasing each buffer as it goes), collapsing the old ~3x peak (pcms[] +
  // joined pcm + outBuf) to ~1x outBuf + one transient segment. Byte-identical output.
  const _parsePcm = function (buf) {
    if (buf.length <= 44 || buf[0] !== 0x52 || buf[1] !== 0x49 || buf[2] !== 0x46 || buf[3] !== 0x46 || buf[8] !== 0x57 || buf[9] !== 0x41 || buf[10] !== 0x56 || buf[11] !== 0x45) return null;
    let format = 0, channels = 0, rate = 0, bits = 0, dataStart = 0, dataLen = 0;
    for (let pos = 12; pos + 8 <= buf.length;) {
      const size = (buf[pos + 4] | (buf[pos + 5] << 8) | (buf[pos + 6] << 16) | (buf[pos + 7] << 24)) >>> 0;
      if (pos + 8 + size > buf.length) return null;
      if (buf[pos] === 0x66 && buf[pos + 1] === 0x6d && buf[pos + 2] === 0x74 && buf[pos + 3] === 0x20 && size >= 16) {
        format = buf[pos + 8] | (buf[pos + 9] << 8); channels = buf[pos + 10] | (buf[pos + 11] << 8);
        rate = (buf[pos + 12] | (buf[pos + 13] << 8) | (buf[pos + 14] << 16) | (buf[pos + 15] << 24)) >>> 0;
        bits = buf[pos + 22] | (buf[pos + 23] << 8);
      } else if (buf[pos] === 0x64 && buf[pos + 1] === 0x61 && buf[pos + 2] === 0x74 && buf[pos + 3] === 0x61) {
        dataStart = pos + 8; dataLen = size;
      }
      pos += 8 + size + (size % 2);
    }
    return format && channels && rate && bits && dataStart ? { dataStart, len: dataLen, format, channels, rate, bits } : null;
  };
  // Pass 1: validate every segment and size the output. A single WAV header cannot
  // represent mixed rates/channel layouts, so reject instead of pitch-shifting later parts.
  let total = 0, signature = null;
  for (let i = 0; i < blobs.length; i++) {
    const buf = i === 0 ? first : new Uint8Array(await blobs[i].arrayBuffer());
    const m = _parsePcm(buf);
    if (!m || m.format !== 1 || m.channels !== 1 || m.bits !== 16) return null;
    if (!signature) signature = { rate: m.rate, format: m.format, channels: m.channels, bits: m.bits };
    else if (m.rate !== signature.rate || m.format !== signature.format || m.channels !== signature.channels || m.bits !== signature.bits) return null;
    total += m.len;
  }
  if (!signature || total === 0) return null;
  const sampleRate = signature.rate, numCh = signature.channels, bps = signature.bits;
  const blockAlign = numCh * bps / 8, byteRate = sampleRate * blockAlign;
  const outBuf = new ArrayBuffer(44 + total);
  const dv = new DataView(outBuf);
  const ws = function (o, s) { for (let k = 0; k < s.length; k++) dv.setUint8(o + k, s.charCodeAt(k)); };
  ws(0, 'RIFF'); dv.setUint32(4, 36 + total, true); ws(8, 'WAVE');
  ws(12, 'fmt '); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, numCh, true);
  dv.setUint32(24, sampleRate, true); dv.setUint32(28, byteRate, true);
  dv.setUint16(32, blockAlign, true); dv.setUint16(34, bps, true);
  ws(36, 'data'); dv.setUint32(40, total, true);
  // Pass 2 — re-read each blob (immutable in-memory), copy its PCM into outBuf, release it.
  const outPcm = new Uint8Array(outBuf, 44);
  let poff = 0;
  for (let i = 0; i < blobs.length; i++) {
    const buf = new Uint8Array(await blobs[i].arrayBuffer());
    const m = _parsePcm(buf);
    if (!m) return null;
    outPcm.set(buf.subarray(m.dataStart, m.dataStart + m.len), poff); poff += m.len;
  }
  return new Blob([outBuf], { type: 'audio/wav' });
}

// Derive the DEFAULT tagged-PDF metadata (title, language) the way createTaggedPdf's callers do:
// title from the remediated HTML <title>/<h1> (else the source filename), language from <html lang>
// (else ''). Pure + shared by the editable Document-metadata panel (prefill) and the tagged-PDF
// export call sites (default) — so what the user sees prefilled is exactly what ships if they don't
// edit it. Lets the user FIX the #1 PDF/UA checker failure (filename leaking through as the Title)
// and confirm/correct the auto-detected language before export.
function _deriveDocMeta(accessibleHtml, fileName) {
  let title = '', lang = '';
  try {
    const tmp = new DOMParser().parseFromString(accessibleHtml || '', 'text/html');
    const _headTitle = (tmp.querySelector('head > title')?.textContent || '').trim();
    const _h1Title = (tmp.querySelector('h1')?.textContent || '').trim();
    title = (_headTitle || _h1Title).substring(0, 200);
    const htmlLang = tmp.documentElement?.getAttribute('lang');
    if (htmlLang) lang = htmlLang.substring(0, 10);
  } catch (_) {}
  if (!title) title = (fileName || 'document').replace(/\.pdf$/i, '');
  return { title, lang };
}

// EXACT copy of doc_pipeline_source.jsx TAG_TO_PDF_ROLE (the HTML-tag -> PDF structure-type map
// createTaggedPdf uses). A drift-sentinel test (tests/view_pdf_audit_tagtree.test.js) asserts this
// equals the source map, so the inspector below shows the REAL roles the tagged PDF will carry —
// not a parallel heuristic that could quietly lie.
const _TAG_TO_PDF_ROLE = {
  h1: 'H1', h2: 'H2', h3: 'H3', h4: 'H4', h5: 'H5', h6: 'H6',
  p: 'P', ul: 'L', ol: 'L', li: 'LI', img: 'Figure', figure: 'Figure',
  table: 'Table', tr: 'TR', th: 'TH', td: 'TD', caption: 'Caption',
  thead: 'THead', tbody: 'TBody', tfoot: 'TFoot',
  blockquote: 'BlockQuote', a: 'Link',
  header: 'NonStruct', footer: 'NonStruct',
  section: 'Sect', nav: 'Sect', aside: 'Sect', main: 'Sect',
};

// Read-only "tag tree" inspector: walks the remediated HTML the way createTaggedPdf does and
// returns the block-level outline (role + indent + short text) the tagged PDF will carry, plus
// per-node accessibility WARNINGS (skipped heading level, empty heading, image/figure missing alt,
// table missing header cells / scope). Pure + DOM-based (jsdom-testable). domIndex = position in
// this same walk so the UI can scroll the live preview to a clicked node. Containers (table /
// figure / list) are shown as single summarized nodes; their internals are not surfaced separately.
function _buildTagOutline(html) {
  const out = [];
  let doc;
  try { doc = new DOMParser().parseFromString(html || '', 'text/html'); } catch (_) { return out; }
  const body = doc && doc.body;
  if (!body) return out;
  const SURFACE = 'h1,h2,h3,h4,h5,h6,p,ul,ol,table,figure,img,blockquote,header,footer';
  const els = body.querySelectorAll(SURFACE);
  let prevHeading = 0, curHeading = 0, domIndex = 0;
  const MAX = 1000; // guard against pathologically large docs hanging the render
  for (let i = 0; i < els.length && out.length < MAX; i++) {
    const el = els[i];
    // Skip elements nested inside a container we summarize as ONE node (img-in-figure, p-in-cell,
    // li, nested lists) — keeps the outline a clean block structure.
    if (el.parentElement && el.parentElement.closest('table,figure,ul,ol')) { domIndex++; continue; }
    const tag = el.tagName.toLowerCase();
    const role = _TAG_TO_PDF_ROLE[tag] || 'P';
    const warnings = [];
    let indent = curHeading;
    const hm = /^h([1-6])$/.exec(tag);
    if (hm) {
      const lvl = parseInt(hm[1], 10);
      indent = lvl - 1;
      if (prevHeading > 0 && lvl - prevHeading > 1) warnings.push('Skipped heading level (h' + prevHeading + ' → h' + lvl + ')');
      if (!(el.textContent || '').trim()) warnings.push('Empty heading');
      prevHeading = lvl; curHeading = lvl;
    }
    if (tag === 'img' || tag === 'figure') {
      const img = tag === 'img' ? el : el.querySelector('img');
      const alt = img ? (img.getAttribute('alt') || '') : '';
      const cap = tag === 'figure' && el.querySelector('figcaption');
      if (!alt.trim() && !(cap && cap.textContent.trim())) warnings.push('Missing alt text / caption');
    }
    if (tag === 'table') {
      const ths = el.querySelectorAll('th');
      if (ths.length === 0) warnings.push('No header cells (<th>) — screen readers can\'t associate columns');
      else { let noScope = 0; ths.forEach(th => { if (!th.getAttribute('scope')) noScope++; }); if (noScope) warnings.push(noScope + ' header cell(s) missing scope'); }
    }
    let text;
    if (tag === 'img') text = (el.getAttribute('alt') || '(no alt)');
    else if (tag === 'table') text = el.querySelectorAll('tr').length + ' row(s)';
    else if (tag === 'ul' || tag === 'ol') text = el.querySelectorAll(':scope > li').length + ' item(s)';
    else text = (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 80);
    out.push({ role, tag, text, indent: Math.max(0, indent), warnings, domIndex });
    domIndex++;
  }
  return out;
}

// Lists AI-reconstructed-from-image tables (data-allo-reconstructed) in the remediated HTML, for the
// human accept/reject gate. Pure + jsdom-testable. The reconstruction (doc_pipeline) is additive —
// the original image is kept beside each table — so rejecting one just removes the table.
function _listReconstructedTables(html, pipeline) {
  const out = [];
  try {
    const doc = new DOMParser().parseFromString(html || '', 'text/html');
    doc.querySelectorAll('table[data-allo-reconstructed]').forEach((t) => {
      const cap = t.querySelector('caption');
      let previewHtml = '';
      try {
        // A project import or model response can forge the reconstruction marker.
        // Sanitize at the live-DOM boundary; leave the source document untouched.
        const clean = _viewSanitizeMarkupForExport(t.outerHTML, pipeline);
        const preview = new DOMParser().parseFromString(clean, 'text/html');
        const table = preview.querySelector('table[data-allo-reconstructed]');
        if (table) {
          // Document CSS must not restyle the surrounding application.
          table.querySelectorAll('style').forEach((node) => node.remove());
          previewHtml = table.outerHTML;
        }
      } catch (_) { /* Keep review/reject controls available without unsafe markup. */ }
      out.push({
        caption: cap ? cap.textContent.replace(/\s+/g, ' ').trim().slice(0, 100) : '',
        rows: t.querySelectorAll('tbody tr').length,
        html: previewHtml,
      });
    });
  } catch (_) {}
  return out;
}

// ── In-app pipeline diagnostics panel (2026-06-18) ──────────────────────────
// Mirrors window.__alloDiagLog (the warnLog/debugLog ring buffer wired in
// AlloFlowANTI.txt ~L494) into a floating, copyable panel. Inside Gemini Canvas
// the app runs in a sandboxed iframe whose browser console the teacher can't
// open, so this panel is the only way to SEE + COPY the pipeline's diagnostics
// from a remediation run without switching to the billed Firebase deploy.
// Self-contained (its own React hooks via window.React, its own t/addToast
// props) so it adds nothing to PdfAuditView's host-supplied prop contract.
function PdfDiagnosticsLog(props) {
  const R = (typeof window !== 'undefined' && window.React) ? window.React : null;
  if (!R) return null; // invariant across renders (window.React never toggles) → hook order stays stable
  const t = (props && props.t) || ((k) => k);
  const __t = (key, english, params) => _pdfSafeT(t, key, english, params);
  const addToast = (props && props.addToast) || function () {};
  const docPipeline = (props && props.docPipeline) || null;
  const [open, setOpen] = R.useState(false);
  const [warnOnly, setWarnOnly] = R.useState(true);
  const [bundleBusy, setBundleBusy] = R.useState(false);
  // Inline outcomes (2026-09-13, Aaron: "make it clearer when copy log works"). A toast can sit
  // behind the modal or vanish before it is read; the button itself now says what happened for a
  // few seconds and a status line under the buttons repeats it for screen readers.
  const [copyState, setCopyState] = R.useState('');
  const [cachesState, setCachesState] = R.useState('');
  const [bundleState, setBundleState] = R.useState('');
  const [panelNote, setPanelNote] = R.useState('');
  const [bundleFallback, setBundleFallback] = R.useState('');
  const _flash = (setter, text, ms) => { setter(text); setTimeout(() => { try { setter(''); } catch (_) {} }, ms || 3500); };
  const [, setTick] = R.useState(0);
  const scrollRef = R.useRef(null);
  const stickRef = R.useRef(true); // true = follow the live tail; flips false when the user scrolls up so new lines don't yank them back to the end
  // While open, repaint ~1/s so new log lines from an in-flight run appear live.
  R.useEffect(() => {
    if (!open) return undefined;
    const id = setInterval(() => { if (typeof document !== 'undefined' && document.hidden) return; setTick((n) => n + 1); }, 1000);
    return () => clearInterval(id);
  }, [open]);
  const all = (typeof window !== 'undefined' && Array.isArray(window.__alloDiagLog)) ? window.__alloDiagLog : [];
  const rows = warnOnly ? all.filter((e) => e && e.level === 'warn') : all;
  // Auto-scroll to the newest line ONLY when the user is already at the bottom (following the live
  // tail). If they've scrolled up to read earlier entries, leave their position alone — otherwise
  // the ~1/s repaint above yanks them back to the end every second (the reported "can't scroll
  // back" bug). Gated on rows.length/open (new content or open) so a tick-only repaint never re-pins.
  R.useEffect(() => {
    if (open && stickRef.current && scrollRef.current) { try { scrollRef.current.scrollTop = scrollRef.current.scrollHeight; } catch (_) {} }
  }, [rows.length, open]);
  const _time = (e) => { try { return new Date(e.t).toLocaleTimeString(); } catch (_) { return ''; } };
  const _formatRows = (items) => (items || []).map((e) => '[' + _time(e) + '] ' + (e.level === 'warn' ? 'WARN ' : 'debug ') + String(e.msg || '')).join('\n');
  const _copyText = async (text) => {
    let ok = false;
    try {
      if (typeof window !== 'undefined' && typeof window.alloCopyText === 'function') {
        ok = !!(await window.alloCopyText(text));
      }
      if (!ok && typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        ok = true;
      }
    } catch (_) { ok = false; }
    if (!ok) {
      try {
        if (typeof document !== 'undefined' && document.execCommand) {
          const ta = document.createElement('textarea');
          ta.setAttribute('aria-label', 'Temporary field for copying PDF diagnostics');
          ta.value = text;
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.focus();
          ta.select();
          ok = document.execCommand('copy');
          document.body.removeChild(ta);
        }
      } catch (_) { ok = false; }
    }
    return ok;
  };
  const _digest8 = (value) => {
    let hash = 2166136261;
    const text = String(value || '');
    for (let i = 0; i < text.length; i++) hash = Math.imul(hash ^ text.charCodeAt(i), 16777619);
    return ('00000000' + (hash >>> 0).toString(16)).slice(-8);
  };
  const _diagnosticBundle = async () => {
    if (bundleBusy) return;
    if (!docPipeline || typeof docPipeline.getDiagnosticSnapshot !== 'function') {
      addToast(__t("pdf_audit.ui.diagnostic_bundle_is_unavailable_until_the", "Diagnostic bundle is unavailable until the pipeline is ready."), 'error');
      return;
    }
    if (typeof window === 'undefined' || !window.JSZip) {
      addToast(t('toasts.zip_library_loading') || 'Compression library loading - try again in a moment.', 'info');
      return;
    }
    setBundleBusy(true);
    try {
      const snapshot = docPipeline.getDiagnosticSnapshot();
      const bundleJson = JSON.stringify(snapshot, null, 2);
      const logText = _formatRows(all);
      const summary = snapshot && snapshot.throttle && snapshot.throttle.summary;
      const readme = [
        '# AlloFlow diagnostic bundle',
        '',
        'Start here: open bundle.json for the structured run, throttle, call-ledger, warning, and heartbeat evidence.',
        'log.txt is the copyable in-app diagnostic tail. README.md explains the bundle layout.',
        '',
        'This bundle contains counts, timings, classifications, statuses, model identifiers, and environment metadata.',
        'It does not contain prompts, responses, or document text.',
        'Throttle rollup captured on demand: ' + (summary ? 'yes' : 'no') + '.',
      ].join('\n');
      const zip = new window.JSZip();
      zip.file('bundle.json', bundleJson);
      zip.file('log.txt', logText);
      zip.file('README.md', readme);
      const blob = await zip.generateAsync({ type: 'blob' });
      const stamp = new Date().toISOString().slice(0, 16).replace(/[-:]/g, '').replace('T', '-');
      const fileName = 'alloflow-diag-' + _digest8(bundleJson) + '-' + stamp + '.zip';
      // Inside Gemini Canvas a programmatic download is silently dropped by the sandbox, so the
      // anchor click used to report "downloaded" while nothing was saved. There the clipboard is
      // the only channel; elsewhere the download is tried first.
      const inCanvas = typeof window !== 'undefined' && !!window._isCanvasEnv;
      let downloaded = false;
      if (!inCanvas) try {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => { try { URL.revokeObjectURL(url); } catch (_) {} }, 1500);
        downloaded = true;
      } catch (_) { downloaded = false; }
      const copied = await _copyText(bundleJson);
      if (!downloaded && !copied) {
        // Last resort: show the JSON in the panel so it can be selected and copied by hand.
        setBundleFallback(bundleJson);
        throw new Error(inCanvas
          ? 'Canvas cannot save files and the clipboard refused. The bundle is shown below: select all, copy, and paste it into a file named bundle.json.'
          : 'The bundle could not be downloaded or copied. It is shown below: select all, copy, and paste it into a file named bundle.json.');
      }
      setBundleFallback('');
      _flash(setBundleState, downloaded ? '✓ Downloaded' : '✓ Copied');
      _flash(setPanelNote, downloaded
        ? ('Diagnostic bundle downloaded as ' + fileName + (copied ? '; bundle.json is also on the clipboard.' : '.'))
        : ('Diagnostic bundle copied to the clipboard' + (inCanvas ? ' (Canvas cannot save files): paste it into a file named bundle.json and attach that.' : ' (the download was blocked): paste it into a file named bundle.json.')), 12000);
      addToast((__t("pdf_audit.ui.diagnostic_bundle", "Diagnostic bundle") + " ") + (downloaded ? __t("pdf_audit.ui.downloaded", "downloaded") : __t("pdf_audit.ui.ready_in_clipboard", "ready in clipboard")) + (copied ? __t("pdf_audit.ui.bundle_json_copied", "; bundle.json copied.") : '.'), downloaded ? 'success' : 'info');
    } catch (e) {
      _flash(setBundleState, '✗ Failed');
      _flash(setPanelNote, 'Diagnostic bundle failed: ' + (e && e.message ? e.message : 'unknown error'), 12000);
      addToast((__t("pdf_audit.ui.diagnostic_bundle_failed", "Diagnostic bundle failed:") + " ") + (e && e.message ? e.message : __t("pdf_audit.ui.unknown_error", "unknown error")), 'error');
    } finally {
      setBundleBusy(false);
    }
  };
  const _copy = async () => {
    const text = rows.map((e) => '[' + _time(e) + '] ' + (e.level === 'warn' ? 'WARN ' : 'debug ') + e.msg).join('\n');
    // Try the async Clipboard API, but FALL BACK to textarea+execCommand on REJECTION too — not
    // only when the API is absent. In Gemini's sandboxed Canvas iframe clipboard.writeText can
    // reject (NotAllowedError); the old `else`-gated fallback never ran in that case, so copy
    // "failed" with no fallback. Now ANY clipboard failure drops to the execCommand path.
    let ok = false;
    try { if (typeof window !== 'undefined' && typeof window.alloCopyText === 'function') ok = !!(await window.alloCopyText(text)); if (!ok && navigator.clipboard && navigator.clipboard.writeText) { await navigator.clipboard.writeText(text); ok = true; } } catch (_) { ok = false; }
    if (!ok) {
      try { const ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('aria-label', 'Temporary field for copying PDF diagnostics'); ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.focus(); ta.select(); ok = document.execCommand('copy'); document.body.removeChild(ta); } catch (_) { ok = false; }
    }
    _flash(setCopyState, ok ? ('✓ Copied ' + rows.length) : '✗ Not copied');
    _flash(setPanelNote, ok ? ((t('pdf_audit.diag.copied') || 'Diagnostics log copied') + ' (' + rows.length + ' ' + (t('pdf_audit.diag.lines') || 'lines') + ')') : (t('pdf_audit.diag.copy_failed') || 'Could not copy — select the text manually.'), ok ? 6000 : 12000);
    addToast(ok ? ((t('pdf_audit.diag.copied') || 'Diagnostics log copied') + ' (' + rows.length + ')') : (t('pdf_audit.diag.copy_failed') || 'Could not copy — select the text manually.'), ok ? 'success' : 'error');
  };
  const _clear = () => { try { if (Array.isArray(window.__alloDiagLog)) window.__alloDiagLog.length = 0; } catch (_) {} setTick((n) => n + 1); };
  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        /* Bottom-LEFT (2026-06-19): reading-tools FAB stack owns bottom-right; this log + the error
           badge form a bottom-left diagnostics cluster. bottom-20 keeps it clear of the badge (bottom-4). */
        className="pdf-workspace-log-button px-3 py-2 rounded-full border text-xs font-medium flex items-center gap-1.5"
        aria-label={t('pdf_audit.diag.open_aria') || 'Open pipeline diagnostics log'}
        title={t('pdf_audit.diag.open_title') || 'Pipeline diagnostics log — view + copy the remediation log (works inside Canvas, no browser console needed)'}
      >
        <span aria-hidden="true">🔧</span>
        <span>{t('pdf_audit.diag.label') || 'Log'}</span>
        {all.length > 0 ? <span className="ms-1 px-1.5 py-0.5 rounded-full bg-slate-600 text-xs">{all.length}</span> : null}
      </button>
    );
  }
  return (
    <div
      data-pdf-diag-drawer="true"
      className="fixed bottom-20 start-4 z-[210] w-[min(92vw,520px)] max-h-[60vh] flex flex-col rounded-xl shadow-2xl border border-slate-700 bg-slate-900 text-slate-100"
      role="region"
      aria-label={t('pdf_audit.diag.region_aria') || 'Pipeline diagnostics log'}
    >
      <div className="flex items-center gap-2 px-3 py-2 border-b border-slate-700">
        <span className="text-sm font-semibold flex items-center gap-1.5"><span aria-hidden="true">🔧</span>{t('pdf_audit.diag.title') || 'Pipeline diagnostics'}</span>
        <span className="text-xs text-slate-300">{warnOnly ? rows.length + '/' + all.length : String(rows.length)} {t('pdf_audit.diag.lines') || 'lines'}</span>
        <label className="ms-auto flex items-center gap-1 text-xs text-slate-200 cursor-pointer select-none">
          <input type="checkbox" checked={warnOnly} onChange={(e) => setWarnOnly(e.target.checked)} className="accent-amber-500" />
          {t('pdf_audit.diag.warn_only') || 'Warnings only'}
        </label>
      </div>
      <div ref={scrollRef} onScroll={(e) => { const el = e.currentTarget; try { stickRef.current = (el.scrollHeight - el.scrollTop - el.clientHeight) < 48; } catch (_) {} }} className="flex-1 overflow-y-auto px-3 py-2 font-mono text-xs leading-relaxed whitespace-pre-wrap break-words">
        {rows.length === 0
          ? <div className="text-slate-300 italic">{t('pdf_audit.diag.empty') || 'No log entries yet — run a remediation and they will appear here live.'}</div>
          : rows.map((e, i) => (
              <div key={i} className={e.level === 'warn' ? 'text-amber-300' : 'text-slate-200'}>
                <span className="text-slate-400">{_time(e)}</span>{' '}{e.msg}
              </div>
            ))}
      </div>
      <div className="flex items-center gap-2 px-3 py-2 border-t border-slate-700">
        <button type="button" onClick={_copy} className={'px-2.5 py-1 rounded text-xs font-medium ' + (copyState ? (copyState.startsWith('✓') ? 'bg-emerald-600' : 'bg-rose-600') : 'bg-indigo-600 hover:bg-indigo-500')}>{copyState || (t('pdf_audit.diag.copy') || 'Copy')}</button>
        <button type="button" onClick={_clear} className="px-2.5 py-1 rounded bg-slate-700 hover:bg-slate-600 text-xs">{t('pdf_audit.diag.clear') || 'Clear'}</button>
        <button
          type="button"
          /* (2026-08-15, Aaron) Cache escape that does NOT require the audit modal: the existing
             Clear-cache button lives inside the cached-result header, which is unreachable when
             the symptom under diagnosis is "the modal never opened". This panel is always
             reachable. Same pipeline export; prefix-scoped, never touches batch-resume stores. */
          onClick={async () => {
            try {
              const _pipe = docPipeline || (typeof window !== 'undefined' && window.AlloModules && window.AlloModules.DocPipelineModule) || null;
              if (!_pipe || typeof _pipe.clearPdfDocumentCaches !== 'function') { addToast(t('pdf_audit.clear_cache_unavailable') || 'Cache clearing is unavailable on this host version.', 'warning'); return; }
              const _res = await _pipe.clearPdfDocumentCaches();
              _flash(setCachesState, '✓ Cleared' + (_res && Number.isFinite(_res.cleared) ? ' ' + _res.cleared : ''));
              _flash(setPanelNote, (t('pdf_audit.diag.caches_cleared') || 'Document caches cleared') + (_res && Number.isFinite(_res.cleared) ? ' (' + _res.cleared + ')' : '') + '. The next run starts fresh.', 6000);
              addToast('🧹 ' + ((t('pdf_audit.diag.caches_cleared') || 'Document caches cleared') + (_res && Number.isFinite(_res.cleared) ? ' (' + _res.cleared + ')' : '')), 'success');
            } catch (e) { _flash(setCachesState, '✗ Failed'); _flash(setPanelNote, 'Cache clear failed: ' + ((e && e.message) || e), 12000); addToast((__t("pdf_audit.ui.cache_clear_failed", "Cache clear failed:") + " ") + ((e && e.message) || e), 'error'); }
          }}
          className="px-2.5 py-1 rounded bg-slate-700 hover:bg-slate-600 text-xs"
          title={t('pdf_audit.diag.forget_caches_title') || 'Forget cached audit/remediation results so the next run is fully fresh (diagnostics)'}
        >{cachesState || ('🧹 ' + (t('pdf_audit.diag.forget_caches') || 'Forget caches'))}</button>
        <button type="button" onClick={_diagnosticBundle} disabled={bundleBusy} className="px-2.5 py-1 rounded bg-emerald-700 hover:bg-emerald-600 disabled:opacity-60 text-xs" title={__t("pdf_audit.ui.download_a_privacy_safe_developer_diagnostic", "Download a privacy-safe developer diagnostic bundle")}>{bundleBusy ? 'Building...' : (bundleState || __t("pdf_audit.ui.diagnostic_bundle", "Diagnostic bundle"))}</button>
        <button type="button" onClick={() => setOpen(false)} className="ms-auto px-2.5 py-1 rounded bg-slate-700 hover:bg-slate-600 text-xs" aria-label={t('pdf_audit.diag.close_aria') || 'Close diagnostics log'}>{t('pdf_audit.diag.close') || 'Close'}</button>
      </div>
      {(panelNote || bundleFallback) && (
        <div className="px-3 py-2 border-t border-slate-700 text-xs text-slate-200" role="status">
          {panelNote}
          {bundleFallback && <textarea readOnly value={bundleFallback} onFocus={(e) => { try { e.target.select(); } catch (_) {} }} aria-label={__t("pdf_audit.ui.diagnostic_bundle_json_select_all_and", "Diagnostic bundle JSON. Select all and copy.")} className="mt-1 w-full h-24 text-xs font-mono bg-slate-800 text-slate-100 rounded p-1" />}
        </div>
      )}
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────────────────
 * Part 5 (2026-12-13): Hardened Standalone Working Review Copy
 * (_wrapAsReviewCopyHtml).
 * Placed AFTER DOC_MODES so tests/standalone_reader_export.test.js's slice
 * between _READER_APP_CSS and DOC_MODES remains untouched.
 *
 * Security invariants:
 * - Zero untrusted document/model text inside JS code: flags + metadata live
 *   only in <script type="application/json" id="allo-fact-flags"> escaped via
 *   _reviewEscapeJsonForScript (blocks </script> breakout + U+2028/U+2029).
 * - One fixed inline script authorized via SHA-256 hash in CSP (script-src
 *   'sha256-...'), never 'unsafe-inline'.
 * - On "Save reviewed copy", clones documentElement (preserving <html> attrs),
 *   strips all [data-allo-review-chrome], all <script>, all contenteditable,
 *   restores clean <title>, runs synchronous pure-JS SHA-256 markReviewed()
 *   (bound even on file:// without crypto.subtle), and strips script hashes
 *   from CSP back to script-src 'none'.
 * ────────────────────────────────────────────────────────────────────────── */
const _REVIEW_COPY_CSS = `
#allo-review-bar{position:sticky;top:0;z-index:2147483646;background:#78350f;color:#fffbeb;border-bottom:3px solid #f59e0b;font:14px/1.45 system-ui,-apple-system,sans-serif;padding:12px 16px;box-shadow:0 3px 12px rgba(0,0,0,.22)}
#allo-review-bar *{box-sizing:border-box}
#allo-review-bar .allo-rv-top{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px}
#allo-review-bar .allo-rv-title{font-weight:800;font-size:15px;letter-spacing:.01em;margin:0}
#allo-review-bar .allo-rv-sub{font-size:12px;color:#fef3c7;margin:2px 0 0 0}
#allo-review-bar .allo-rv-controls{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-top:10px}
#allo-review-bar button{min-height:44px;padding:8px 14px;border-radius:8px;border:2px solid #fbbf24;background:#fffbeb;color:#451a03;font:inherit;font-weight:700;cursor:pointer}
#allo-review-bar button:hover:not(:disabled){background:#fef3c7}
#allo-review-bar button[aria-pressed="true"]{background:#1d4ed8;border-color:#93c5fd;color:#fff}
#allo-review-bar button.allo-rv-save{background:#065f46;border-color:#6ee7b7;color:#fff}
#allo-review-bar button.allo-rv-save:hover:not(:disabled){background:#047857}
#allo-review-bar button:disabled{opacity:.5;cursor:not-allowed}
#allo-review-bar button:focus-visible,#allo-review-bar input:focus-visible,#allo-review-bar summary:focus-visible,#allo-review-bar a:focus-visible{outline:3px solid #fde047;outline-offset:2px}
#allo-review-bar .allo-rv-check{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:4px 8px;background:rgba(255,255,255,.12);border-radius:8px;cursor:pointer;font-weight:600}
#allo-review-bar input[type="checkbox"]{width:20px;height:20px;accent-color:#10b981}
#allo-review-bar input[type="text"]{min-height:44px;padding:6px 10px;border-radius:8px;border:2px solid #fbbf24;background:#fff;color:#0f172a;font:inherit;width:220px;max-width:100%}
#allo-review-status{margin-top:8px;font-size:13px;font-weight:600;color:#fef3c7;min-height:1.4em}
#allo-review-flags-panel{margin-top:10px;background:#fff;color:#0f172a;border:2px solid #f59e0b;border-radius:10px;padding:12px;max-height:42vh;overflow-y:auto}
#allo-review-flags-panel[hidden]{display:none}
#allo-review-flags-panel ul{list-style:none;margin:8px 0 0 0;padding:0;display:grid;gap:8px}
#allo-review-flags-panel li{border:1px solid #cbd5e1;border-radius:8px;padding:10px;background:#f8fafc}
#allo-review-flags-panel li.allo-rv-flag-done{background:#ecfdf5;border-color:#6ee7b7}
#allo-review-flags-panel .allo-rv-badge{display:inline-block;padding:2px 8px;border-radius:999px;background:#e0f2fe;color:#0c4a6e;font-size:11px;font-weight:700}
#allo-review-flags-panel .allo-rv-factions{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
#allo-review-flags-panel .allo-rv-factions button{min-height:44px;padding:6px 12px;font-size:13px;border-color:#94a3b8;background:#fff;color:#0f172a}
#allo-review-flags-panel .allo-rv-factions button.allo-rv-apply{background:#065f46;border-color:#065f46;color:#fff}
body.allo-editing [contenteditable]{outline:2px dashed #2563eb;outline-offset:3px;border-radius:4px;background:rgba(219,234,254,.25)}
body.allo-editing [contenteditable]:focus{outline:3px solid #1d4ed8;background:rgba(219,234,254,.45)}
@media (forced-colors:active){
#allo-review-bar,#allo-review-bar button,#allo-review-flags-panel{border:2px solid ButtonText;forced-color-adjust:auto}
#allo-review-bar button:focus-visible{outline:3px solid Highlight;outline-offset:2px}
}
@media print{
#allo-review-bar{position:static;background:#fff!important;color:#000!important;border:3px solid #000!important;box-shadow:none!important}
#allo-review-bar .allo-rv-controls,#allo-review-flags-panel,#allo-review-status{display:none!important}
#allo-review-bar .allo-rv-sub{color:#000!important}
}
`;

const _REVIEW_COPY_JS = `
(function(){
var d=document;
function $(id){return d.getElementById(id);}
function escHtml(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
function safeUrl(u){if(typeof u!=='string'||!/^https?:\\/\\//i.test(u)||/[\\s<>"']/.test(u))return '';try{var p=new URL(u);if(p.protocol!=='http:'&&p.protocol!=='https:')return '';return(p.username||p.password)?'':p.href;}catch(_){return '';}}
function sha256Hex(str){
var s=String(str==null?'':str),bytes=[];
for(var i=0;i<s.length;i++){
var c=s.charCodeAt(i);
if(c>=0xD800&&c<=0xDBFF&&i+1<s.length){var c2=s.charCodeAt(i+1);if(c2>=0xDC00&&c2<=0xDFFF){c=0x10000+((c-0xD800)<<10)+(c2-0xDC00);i++;}}
if(c<0x80)bytes.push(c);
else if(c<0x800)bytes.push(0xC0|(c>>6),0x80|(c&0x3F));
else if(c<0x10000)bytes.push(0xE0|(c>>12),0x80|((c>>6)&0x3F),0x80|(c&0x3F));
else bytes.push(0xF0|(c>>18),0x80|((c>>12)&0x3F),0x80|((c>>6)&0x3F),0x80|(c&0x3F));
}
var bitLen=bytes.length*8;bytes.push(0x80);while((bytes.length%64)!==56)bytes.push(0);
var hi=Math.floor(bitLen/0x100000000),lo=bitLen>>>0;
bytes.push((hi>>>24)&255,(hi>>>16)&255,(hi>>>8)&255,hi&255,(lo>>>24)&255,(lo>>>16)&255,(lo>>>8)&255,lo&255);
var K=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
var h0=0x6a09e667,h1=0xbb67ae85,h2=0x3c6ef372,h3=0xa54ff53a,h4=0x510e527f,h5=0x9b05688c,h6=0x1f83d9ab,h7=0x5be0cd19,W=new Array(64);
for(var o=0;o<bytes.length;o+=64){
for(var w=0;w<16;w++)W[w]=((bytes[o+w*4]<<24)|(bytes[o+w*4+1]<<16)|(bytes[o+w*4+2]<<8)|bytes[o+w*4+3])>>>0;
for(var w2=16;w2<64;w2++){var s0=((W[w2-15]>>>7)|(W[w2-15]<<25))^((W[w2-15]>>>18)|(W[w2-15]<<14))^(W[w2-15]>>>3);var s1=((W[w2-2]>>>17)|(W[w2-2]<<15))^((W[w2-2]>>>19)|(W[w2-2]<<13))^(W[w2-2]>>>10);W[w2]=(W[w2-16]+s0+W[w2-7]+s1)>>>0;}
var a=h0,b=h1,cc=h2,dd=h3,e=h4,f=h5,g=h6,h=h7;
for(var r=0;r<64;r++){var S1=((e>>>6)|(e<<26))^((e>>>11)|(e<<21))^((e>>>25)|(e<<7));var ch=(e&f)^((~e)&g);var t1=(h+S1+ch+K[r]+W[r])>>>0;var S0=((a>>>2)|(a<<30))^((a>>>13)|(a<<19))^((a>>>22)|(a<<10));var maj=(a&b)^(a&cc)^(b&cc);var t2=(S0+maj)>>>0;h=g;g=f;f=e;e=(dd+t1)>>>0;dd=cc;cc=b;b=a;a=(t1+t2)>>>0;}
h0=(h0+a)>>>0;h1=(h1+b)>>>0;h2=(h2+cc)>>>0;h3=(h3+dd)>>>0;h4=(h4+e)>>>0;h5=(h5+f)>>>0;h6=(h6+g)>>>0;h7=(h7+h)>>>0;
}
var words=[h0,h1,h2,h3,h4,h5,h6,h7],hex='';
for(var k=0;k<words.length;k++){for(var sh=24;sh>=0;sh-=8){var bv=(words[k]>>>sh)&255;hex+=(bv<16?'0':'')+bv.toString(16);}}
return hex;
}
var SKIP={SCRIPT:1,STYLE:1,TEMPLATE:1,NOSCRIPT:1,ANNOTATION:1,'ANNOTATION-XML':1,MATH:1,SVG:1,TITLE:1};
var BLOCK={P:1,DIV:1,LI:1,TD:1,TH:1,CAPTION:1,FIGCAPTION:1,BLOCKQUOTE:1,DD:1,DT:1,H1:1,H2:1,H3:1,H4:1,H5:1,H6:1,TR:1,SECTION:1,ARTICLE:1,HEADER:1,FOOTER:1,ASIDE:1,MAIN:1,NAV:1,PRE:1,HR:1,BR:1};
function isExcl(el,exclFooter){
if(!el||el.nodeType!==1)return false;
var tag=String(el.tagName||'').toUpperCase();
if(SKIP[tag])return true;
if(el.hasAttribute&&(el.hasAttribute('hidden')||el.getAttribute('aria-hidden')==='true'||el.hasAttribute('data-allo-review-chrome')||el.hasAttribute('data-allo-latex-src')))return true;
if(el.id==='allo-reader-bar'||el.id==='allo-reader-ruler')return true;
if(exclFooter&&tag==='FOOTER'&&String(el.getAttribute('role')||'').toLowerCase()==='contentinfo')return true;
if(el.style&&(el.style.display==='none'||el.style.visibility==='hidden'))return true;
return false;
}
function hasExclAnc(node,stop,exclFooter){var c=node&&node.parentNode;while(c&&c!==stop&&c.nodeType===1){if(isExcl(c,exclFooter))return true;c=c.parentNode;}return false;}
function contentRoot(doc){return doc.querySelector('main')||doc.body||doc.querySelector('body')||doc.documentElement||doc;}
function extractProse(doc){
var root=contentRoot(doc);if(!root)return '';
var exclF=String(root.tagName||'').toUpperCase()!=='MAIN',parts=[];
function walk(n){
if(!n)return;
if(n.nodeType===3){if(n.nodeValue)parts.push(n.nodeValue);return;}
if(n.nodeType!==1)return;
if(n!==root&&isExcl(n,exclF))return;
var t=String(n.tagName||'').toUpperCase();
var isBlk=!!BLOCK[t]&&n!==root;
if(isBlk)parts.push('\\n');
if(t==='BR'){parts.push('\\n');return;}
for(var i=0;i<n.childNodes.length;i++)walk(n.childNodes[i]);
if(isBlk)parts.push('\\n');
}
walk(root);
return parts.join('').replace(/[ \\t\\r\\u00A0]+/g,' ').replace(/(?: *\\n+ *)+/g,'\\n').trim();
}
function extractDigestInput(doc){
var prose=extractProse(doc),root=contentRoot(doc),extras=[];
if(root&&root.querySelectorAll){
var exclF=String(root.tagName||'').toUpperCase()!=='MAIN';
var imgs=root.querySelectorAll('img');
for(var i=0;i<imgs.length;i++){if(isExcl(imgs[i],exclF)||hasExclAnc(imgs[i],root,exclF))continue;var alt=String(imgs[i].getAttribute('alt')||'').replace(/[\\u00a0\\s]+/g,' ').trim();if(alt)extras.push('img-alt:'+alt);}
var tbls=root.querySelectorAll('table');
for(var j=0;j<tbls.length;j++){if(isExcl(tbls[j],exclF)||hasExclAnc(tbls[j],root,exclF))continue;var aria=String(tbls[j].getAttribute('aria-label')||'').replace(/[\\u00a0\\s]+/g,' ').trim();if(aria)extras.push('table-label:'+aria);}
var svgs=root.querySelectorAll('svg');
for(var si=0;si<svgs.length;si++){var sv=svgs[si];if(sv.parentNode&&sv.parentNode.closest&&sv.parentNode.closest('svg'))continue;if(hasExclAnc(sv,root,exclF)||sv.hasAttribute('hidden')||sv.getAttribute('aria-hidden')==='true')continue;var st=sv.querySelector('title');var sa=String(sv.getAttribute('aria-label')||(st?st.textContent:'')||'').replace(/[\\u00a0\\s]+/g,' ').trim();if(sa)extras.push('svg-alt:'+sa);}
var maths=root.querySelectorAll('math');
for(var mi=0;mi<maths.length;mi++){var me=maths[mi];if(me.parentNode&&me.parentNode.closest&&me.parentNode.closest('math'))continue;if(hasExclAnc(me,root,exclF)||me.hasAttribute('hidden')||me.getAttribute('aria-hidden')==='true')continue;var ma=String(me.getAttribute('aria-label')||me.getAttribute('alttext')||'').replace(/[\\u00a0\\s]+/g,' ').trim();if(ma)extras.push('math-alt:'+ma);}
}
return extras.length?(prose+'\\n---MEDIA---\\n'+extras.join('\\n')):prose;
}
function localIso(dt){var m=dt.getMonth()+1,dy=dt.getDate();return dt.getFullYear()+'-'+(m<10?'0'+m:''+m)+'-'+(dy<10?'0'+dy:''+dy);}
function longDt(dt){return dt.toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric'});}
function applySuggestionDom(rootDoc,flag){
var root=contentRoot(rootDoc);if(!root||!flag||!flag.quote||!flag.suggestion||flag.basis==='ai-recall')return{ok:false,reason:'invalid'};
var needle=String(flag.quote).replace(/\\s+/g,' ').trim(),repl=String(flag.suggestion);
if(!needle||/[<>]/.test(repl))return{ok:false,reason:'invalid'};
var exclF=String(root.tagName||'').toUpperCase()!=='MAIN',matches=[],w=rootDoc.createTreeWalker(root,4);
var n;
while((n=w.nextNode())){
if(hasExclAnc(n,root,exclF))continue;
var raw=String(n.nodeValue||'');if(!raw)continue;
var norm='',map=[];
var prevWs=false;
for(var i=0;i<raw.length;i++){
var ch=raw.charAt(i),isWs=/\\s/.test(ch);
if(isWs){if(!prevWs){norm+=' ';map.push(i);prevWs=true;}}
else{norm+=ch;map.push(i);prevWs=false;}
}
var pos=0;
while((pos=norm.indexOf(needle,pos))!==-1){
var rawStart=map[pos],endNorm=pos+needle.length-1;
var rawEnd=(endNorm+1<map.length)?map[endNorm+1]:raw.length;
while(rawEnd>rawStart&&/\\s/.test(raw.charAt(rawEnd-1))&&!/\\s/.test(needle.charAt(needle.length-1)))rawEnd--;
matches.push({node:n,rawStart:rawStart,rawEnd:rawEnd,before:raw.slice(rawStart,rawEnd)});
pos+=needle.length;
}
}
if(matches.length===0)return{ok:false,reason:'not-found'};
if(matches.length>1)return{ok:false,reason:'multiple-matches'};
var hit=matches[0],cur=String(hit.node.nodeValue||'');
hit.node.nodeValue=cur.slice(0,hit.rawStart)+repl+cur.slice(hit.rawEnd);
return{ok:true,before:hit.before,after:repl};
}
function announce(msg){var s=$('allo-review-status');if(s)s.textContent=String(msg||'');}
var payload={baseName:'document',origTitle:d.title,openItems:0,reviewerName:'',flags:[]};
try{var jel=$('allo-fact-flags');if(jel&&jel.textContent)payload=JSON.parse(jel.textContent,function(k,v){return(k==='__proto__'||k==='constructor'||k==='prototype')?undefined:v;})||payload;}catch(_){}
var flags=Array.isArray(payload.flags)?payload.flags:[];
var primaryFlags=flags.filter(function(f){return f&&f.basis!=='ai-recall';});
var recallFlags=flags.filter(function(f){return f&&f.basis==='ai-recall';});
var flagStates={},flagChanges=0,editing=false,baselineTexts=new Map();
var EDIT_SEL='p,li,td,th,caption,figcaption,blockquote,dd,dt,h1,h2,h3,h4,h5,h6';
var UNSAFE_CHILD='math,svg,input,select,textarea,button,img,iframe,details,table,ul,ol,figure,p,div,h1,h2,h3,h4,h5,h6';
function editableBlocks(){
var root=contentRoot(d);if(!root)return[];
var out=[],els=root.querySelectorAll(EDIT_SEL);
for(var i=0;i<els.length;i++){
var el=els[i];
if(el.closest('[data-allo-review-chrome],footer[role="contentinfo"],#allo-reader-bar,#allo-reader-ruler,[aria-hidden="true"],[hidden]'))continue;
if(el.querySelector(UNSAFE_CHILD))continue;
out.push(el);
}
return out;
}
function setEditMode(on){
editing=!!on;
var btn=$('allo-rv-edit-btn');
if(btn)btn.setAttribute('aria-pressed',editing?'true':'false');
if(d.body)d.body.classList.toggle('allo-editing',editing);
var blocks=editableBlocks();
for(var i=0;i<blocks.length;i++){
var el=blocks[i];
if(editing){
if(!baselineTexts.has(el))baselineTexts.set(el,String(el.textContent||''));
el.setAttribute('contenteditable','plaintext-only');
if(el.contentEditable!=='plaintext-only')el.setAttribute('contenteditable','true');
}else{
el.removeAttribute('contenteditable');
}
}
announce(editing?'Words-only edit mode is on. Click any text block to edit wording. Press Ctrl+Z to undo.':'Edit mode is off.');
}
d.addEventListener('beforeinput',function(e){
if(!editing)return;
var t=e.target&&e.target.nodeType===1?e.target:(e.target&&e.target.parentElement);
if(!t||!t.closest||!t.closest('[contenteditable]'))return;
if(e.inputType==='insertParagraph'||e.inputType==='insertLineBreak'){
e.preventDefault();
announce('Line breaks are disabled in words-only edit mode.');
return;
}
if(e.inputType==='insertFromPaste'&&e.dataTransfer){
var raw=e.dataTransfer.getData('text/plain');
if(typeof raw==='string'){
var flat=raw.replace(/\\r?\\n+/g,' ');
if(flat!==raw||t.contentEditable!=='plaintext-only'){
e.preventDefault();
try{d.execCommand('insertText',false,flat);}catch(_){}
}
}
}
});
function highlightQuote(q){
var needle=String(q||'').replace(/\\s+/g,' ').trim();if(!needle)return false;
var root=contentRoot(d);if(!root)return false;
var exclF=String(root.tagName||'').toUpperCase()!=='MAIN',w=d.createTreeWalker(root,4),n,hit=null;
while((n=w.nextNode())){
if(hasExclAnc(n,root,exclF))continue;
if(String(n.nodeValue||'').replace(/\\s+/g,' ').indexOf(needle)!==-1){hit=n.parentElement;break;}
}
if(!hit){
var bs=root.querySelectorAll(EDIT_SEL);
for(var i=0;i<bs.length;i++){if(bs[i].closest('[data-allo-review-chrome]'))continue;if(String(bs[i].textContent||'').replace(/\\s+/g,' ').indexOf(needle)!==-1){hit=bs[i];break;}}
}
if(hit){
hit.scrollIntoView({block:'center'});
var po=hit.style.outline,pb=hit.style.backgroundColor;
hit.style.outline='3px solid #d97706';hit.style.backgroundColor='#fef3c7';
setTimeout(function(){try{hit.style.outline=po;hit.style.backgroundColor=pb;}catch(_){}},2600);
return true;
}
return false;
}
function renderFlags(){
var panel=$('allo-review-flags-panel');if(!panel)return;
if(!primaryFlags.length&&!recallFlags.length){panel.innerHTML='<p style="margin:0">Nothing was flagged. This is not a check that everything is correct.</p>';return;}
var labels={'arithmetic-check':'Arithmetic / date check','cited-source':'Cited web source','your-reference':'Matches your reference text','inside-document':'Contradicts another part of this document','agent-source':'External source (open and check)','ai-recall':'Unverified AI hunch'};
var html='<p style="margin:0;font-size:12px;color:#475569">Looks for claims that may be wrong. It can miss errors and it can be wrong. Nothing changes unless you choose.</p>';
if(primaryFlags.length){
html+='<ul>';
for(var i=0;i<primaryFlags.length;i++){
var fl=primaryFlags[i],k=fl.fingerprint||fl.id||('f'+i),st=flagStates[k]||'',ev=(fl.evidence&&typeof fl.evidence==='object')?fl.evidence:{};
html+='<li class="'+(st==='applied'?'allo-rv-flag-done':'')+'" data-flag-key="'+escHtml(k)+'">';
html+='<span class="allo-rv-badge">'+escHtml(fl.label||labels[fl.basis]||fl.basis||'Check')+'</span>'+(st==='applied'?' <strong>✓ Replaced</strong>':st==='kept'?' <strong>Kept as written</strong>':'');
html+='<p style="margin:6px 0 4px 0;font-weight:700">“'+escHtml(fl.quote)+'”</p>';
html+='<p style="margin:0 0 4px 0">'+escHtml(fl.reason)+'</p>';
if(ev.formula)html+='<p style="margin:0 0 4px 0;font-family:monospace;font-size:12px">'+escHtml(ev.formula)+'</p>';
if(ev.otherQuote)html+='<p style="margin:0 0 4px 0;font-size:12px"><strong>Elsewhere:</strong> “'+escHtml(ev.otherQuote)+'”</p>';
if(ev.referenceQuote)html+='<p style="margin:0 0 4px 0;font-size:12px"><strong>Reference:</strong> “'+escHtml(ev.referenceQuote)+'”</p>';
if(Array.isArray(ev.sources)&&ev.sources.length){
var lnks=[];
for(var si=0;si<ev.sources.length;si++){var su=safeUrl(ev.sources[si]&&ev.sources[si].url);if(su)lnks.push('<a href="'+escHtml(su)+'" target="_blank" rel="noopener noreferrer">'+escHtml(ev.sources[si].title||su)+'</a>');}
if(lnks.length)html+='<p style="margin:0 0 4px 0;font-size:12px"><strong>'+escHtml(ev.openNotice||'Open the source and read it.')+'</strong> '+lnks.join(' · ')+'</p>';
}
if(fl.suggestion)html+='<p style="margin:4px 0;padding:4px 8px;background:#ecfdf5;border:1px solid #a7f3d0;border-radius:6px;font-size:12px"><strong>Suggested wording:</strong> '+escHtml(fl.suggestion)+'</p>';
html+='<div class="allo-rv-factions"><button type="button" data-act="show" data-key="'+escHtml(k)+'">Show in document</button>';
if(!st){
if(fl.canApply&&fl.suggestion)html+='<button type="button" class="allo-rv-apply" data-act="apply" data-key="'+escHtml(k)+'">Replace in document</button>';
html+='<button type="button" data-act="keep" data-key="'+escHtml(k)+'">Keep as written</button>';
}
html+='</div></li>';
}
html+='</ul>';
}
if(recallFlags.length){
html+='<details style="margin-top:10px"><summary style="cursor:pointer;font-weight:700">Show unverified AI hunches ('+recallFlags.length+')</summary><p style="font-size:12px;color:#475569;margin:4px 0">Not checked against a source. Read and check yourself before changing anything.</p><ul>';
for(var ri=0;ri<recallFlags.length;ri++){
var rf=recallFlags[ri],rk=rf.fingerprint||rf.id||('r'+ri);
html+='<li><p style="margin:0 0 4px 0;font-weight:700">“'+escHtml(rf.quote)+'”</p><p style="margin:0">'+escHtml(rf.reason)+'</p><div class="allo-rv-factions"><button type="button" data-act="show" data-key="'+escHtml(rk)+'">Show in document</button></div></li>';
}
html+='</ul></details>';
}
panel.innerHTML=html;
}
function findFlag(k){for(var i=0;i<flags.length;i++){if((flags[i].fingerprint||flags[i].id||('f'+i))===k)return flags[i];}return null;}
var fpanel=$('allo-review-flags-panel');
if(fpanel){
fpanel.addEventListener('click',function(e){
var btn=e.target&&e.target.closest?e.target.closest('button[data-act]'):null;if(!btn)return;
var act=btn.getAttribute('data-act'),k=btn.getAttribute('data-key'),fl=findFlag(k);if(!fl)return;
if(act==='show'){if(!highlightQuote(fl.quote))announce('That passage was not found unchanged in the document.');else announce('Scrolled to flagged passage.');}
else if(act==='keep'){flagStates[k]='kept';renderFlags();announce('Flag marked kept as written.');}
else if(act==='apply'){
var res=applySuggestionDom(d,fl);
if(!res.ok){announce('Could not replace automatically ('+res.reason+'). Turn on Edit text to change it directly.');return;}
flagStates[k]='applied';flagChanges+=1;renderFlags();announce('Wording replaced in document.');
}
});
}
function countHandEdits(){
var n=0;
baselineTexts.forEach(function(orig,el){if(el&&el.isConnected&&String(el.textContent||'')!==orig)n+=1;});
return n;
}
function findEmptyCritical(){
var root=contentRoot(d);if(!root)return null;
var els=root.querySelectorAll('h1,h2,h3,h4,h5,h6,th,caption,figcaption');
for(var i=0;i<els.length;i++){
var el=els[i];
if(el.closest('[data-allo-review-chrome],footer[role="contentinfo"],#allo-reader-bar,#allo-reader-ruler'))continue;
if(!String(el.textContent||'').trim())return el;
}
return null;
}
function buildCleanStudentHtml(){
var empty=findEmptyCritical();
if(empty){
if(!empty.hasAttribute('tabindex')){empty.setAttribute('tabindex','-1');empty.setAttribute('data-allo-temp-tabindex','1');}
try{empty.focus();}catch(_){}
try{empty.scrollIntoView({block:'center'});}catch(_){}
empty.style.outline='3px solid #dc2626';
announce('Cannot save: a heading or table header is empty. Restore its text before saving.');
return null;
}
var clone=d.documentElement.cloneNode(true);
var cBody=clone.querySelector('body');
if(cBody)cBody.classList.remove('allo-editing');
var rm=clone.querySelectorAll('[data-allo-review-chrome],script');
for(var i=0;i<rm.length;i++){if(rm[i].parentNode)rm[i].parentNode.removeChild(rm[i]);}
var ce=clone.querySelectorAll('[contenteditable]');
for(var j=0;j<ce.length;j++)ce[j].removeAttribute('contenteditable');
var ti=clone.querySelectorAll('[data-allo-temp-tabindex]');
for(var k=0;k<ti.length;k++){ti[k].removeAttribute('tabindex');ti[k].removeAttribute('data-allo-temp-tabindex');}
var titleEl=clone.querySelector('head > title');
if(titleEl){
var cleanTitle=String(payload.origTitle||titleEl.textContent||'').replace(/^\\[REVIEW COPY[^\\]]*\\]\\s*/i,'').trim();
titleEl.textContent=cleanTitle||'Accessible document';
}
var metas=clone.querySelectorAll('meta[http-equiv]');
for(var mi=0;mi<metas.length;mi++){
if(/^content-security-policy$/i.test(metas[mi].getAttribute('http-equiv')||'')){
var csp=String(metas[mi].getAttribute('content')||'');
csp=csp.replace(/((?:^|;)\\s*script-src\\b)([^;]*)/i,function(_m,pref,val){
var rest=String(val||'').replace(/'sha(?:256|384|512)-[A-Za-z0-9+\\/=]+'/g,'').replace(/\\s+/g,' ').trim();
return pref+' '+(rest||"'none'");
});
metas[mi].setAttribute('content',csp);
}
}
var now=new Date(),iso=localIso(now),longD=longDt(now);
var nameInput=$('allo-rv-name'),who=nameInput?String(nameInput.value||'').trim().slice(0,80):'';
var totalFixes=flagChanges+countHandEdits();
var openNow=Number(payload.openItems)||0;
for(var fi=0;fi<primaryFlags.length;fi++){var fk=primaryFlags[fi].fingerprint||primaryFlags[fi].id||('f'+fi);if(flagStates[fk]==='applied'||flagStates[fk]==='kept')openNow=Math.max(0,openNow-1);}
var digest=sha256Hex(extractDigestInput(clone));
var footer=clone.querySelector('footer[role="contentinfo"]');
if(!footer&&cBody){
footer=d.createElement('footer');
footer.setAttribute('role','contentinfo');
footer.setAttribute('style','margin-top:2rem;padding-top:0.75rem;border-top:1px solid #cbd5e1;font-size:0.875rem;color:#475569;');
cBody.appendChild(footer);
}
if(footer){
var oldP=footer.querySelector('p');
var oldTxt=String(oldP?oldP.textContent:'').replace(/\\s+/g,' ').trim();
var prepared=footer.getAttribute('data-allo-prepared-text')||((oldTxt.match(/tools on ([A-Z][a-z]+ \\d{1,2}, \\d{4})/)||[])[1]||'');
var original=(oldTxt.match(/Original file: (.+?)\\.?$/)||[])[1]||'';
var lineText='Prepared with AlloFlow accessibility tools'+(prepared?' on '+prepared:'')+'. Reviewed by a person'+(who?' ('+who+')':'')+' on '+longD+'.'+(totalFixes?' '+totalFixes+(totalFixes===1?' wording correction was':' wording corrections were')+' made during review.':'')+(openNow?' '+openNow+(openNow===1?' item was':' items were')+' left open.':'')+' This is not a certification of WCAG conformance.'+(original?' Original file: '+original+'.':'');
if(prepared)footer.setAttribute('data-allo-prepared-text',prepared);
footer.setAttribute('data-allo-reviewed',iso);
footer.setAttribute('data-allo-reviewed-digest',digest);
if(who)footer.setAttribute('data-allo-reviewer',who);else footer.removeAttribute('data-allo-reviewer');
var targetP=footer.querySelector('[data-allo-review-line]')||oldP;
if(!targetP||!( /^Prepared with AlloFlow accessibility tools\\b/.test(oldTxt)||targetP.hasAttribute('data-allo-review-line'))){
targetP=d.createElement('p');targetP.setAttribute('data-allo-review-line','1');targetP.setAttribute('style','margin:6px 0 0 0;');footer.insertBefore(targetP,footer.firstChild);
}else{targetP.setAttribute('data-allo-review-line','1');}
targetP.textContent=lineText;
}
return '<!DOCTYPE html>\\n'+clone.outerHTML;
}
window.__alloReviewCopyBuildStudentHtml=buildCleanStudentHtml;
var editBtn=$('allo-rv-edit-btn');if(editBtn)editBtn.addEventListener('click',function(){setEditMode(!editing);});
var flagsBtn=$('allo-rv-flags-btn');if(flagsBtn)flagsBtn.addEventListener('click',function(){var p=$('allo-review-flags-panel');if(!p)return;var open=p.hasAttribute('hidden');if(open){p.removeAttribute('hidden');flagsBtn.setAttribute('aria-expanded','true');renderFlags();}else{p.setAttribute('hidden','');flagsBtn.setAttribute('aria-expanded','false');}});
var chk=$('allo-rv-confirm'),saveBtn=$('allo-rv-save-btn');
if(chk&&saveBtn){chk.addEventListener('change',function(){saveBtn.disabled=!chk.checked;});}
if(saveBtn){
saveBtn.addEventListener('click',async function(){
if(chk&&!chk.checked)return;
var out=buildCleanStudentHtml();if(!out)return;
var fname=(String(payload.baseName||'document').replace(/[\\\\\\/:*?"<>|]+/g,'-').trim()||'document')+'-accessible-reviewed.html';
try{
if(typeof window.showSaveFilePicker==='function'){
var h=await window.showSaveFilePicker({suggestedName:fname,types:[{description:'Accessible HTML',accept:{'text/html':['.html']}}]});
var wr=await h.createWritable();await wr.write(out);await wr.close();
announce('Saved clean reviewed student copy: '+fname);
return;
}
}catch(err){if(err&&err.name==='AbortError'){announce('Save canceled.');return;}}
var blob=new Blob([out],{type:'text/html;charset=utf-8'}),url=URL.createObjectURL(blob),a=d.createElement('a');
a.href=url;a.download=fname;d.body.appendChild(a);a.click();d.body.removeChild(a);
setTimeout(function(){try{URL.revokeObjectURL(url);}catch(_){}},1500);
announce('Downloaded clean reviewed student copy: '+fname);
});
}
if(primaryFlags.length>0)renderFlags();
})();
`;

function _reviewEscapeJsonForScript(jsonStr) {
  return String(jsonStr == null ? '' : jsonStr)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

function _wrapAsReviewCopyHtml(sanitizedHtml, opts) {
  const input = String(sanitizedHtml == null ? '' : sanitizedHtml);
  if (!input.trim()) return input;
  if (input.indexOf('id="allo-review-bar"') !== -1) return input;
  const o = (opts && typeof opts === 'object') ? opts : {};
  const titleMatch = input.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
  const origTitle = titleMatch ? titleMatch[1].replace(/<[^>]*>/g, '').trim() : String(o.title || o.baseName || 'Document');
  const rawFlags = Array.isArray(o.flags) ? o.flags : [];
  const safeFlags = rawFlags.filter((f) => f && typeof f === 'object' && typeof f.quote === 'string' && f.quote.trim()).slice(0, 80).map((f, idx) => {
    const basis = String(f.basis || (typeof f.evidence === 'string' ? f.evidence : 'ai-recall')).slice(0, 32);
    const evIn = (f.evidence && typeof f.evidence === 'object') ? f.evidence : {};
    const rawSources = Array.isArray(evIn.sources) ? evIn.sources : (Array.isArray(f.sources) ? f.sources : []);
    const cleanSources = rawSources.slice(0, 5).map((s) => {
      const u = typeof (s && s.url) === 'string' && /^https?:\/\//i.test(s.url) && !/[\s<>"']/.test(s.url) ? s.url : '';
      return u ? { title: String(s.title || u).slice(0, 160), url: u.slice(0, 512), ...(s.fetchedQuote ? { fetchedQuote: String(s.fetchedQuote).slice(0, 300) } : {}) } : null;
    }).filter(Boolean);
    const evidence = basis === 'ai-recall' ? null : {
      ...(typeof (evIn.formula || f.formula) === 'string' && (evIn.formula || f.formula) ? { formula: String(evIn.formula || f.formula).slice(0, 240) } : {}),
      ...(typeof (evIn.otherQuote || f.otherQuote) === 'string' && (evIn.otherQuote || f.otherQuote) ? { otherQuote: String(evIn.otherQuote || f.otherQuote).slice(0, 400) } : {}),
      ...(typeof (evIn.referenceQuote || f.referenceQuote) === 'string' && (evIn.referenceQuote || f.referenceQuote) ? { referenceQuote: String(evIn.referenceQuote || f.referenceQuote).slice(0, 400) } : {}),
      ...(cleanSources.length ? { sources: cleanSources, openNotice: String(evIn.openNotice || 'Open the source and read it.').slice(0, 140) } : {}),
    };
    return {
      id: String(f.id || ('flag-' + (idx + 1))).slice(0, 64),
      fingerprint: String(f.fingerprint || '').slice(0, 32),
      basis,
      label: typeof f.label === 'string' ? f.label.slice(0, 80) : '',
      quote: String(f.quote || '').slice(0, 500),
      reason: String(f.reason || '').slice(0, 800),
      suggestion: (basis !== 'ai-recall' && typeof f.suggestion === 'string') ? f.suggestion.slice(0, 500) : '',
      canApply: !!(basis !== 'ai-recall' && f.canApply && typeof f.suggestion === 'string' && f.suggestion.trim()),
      evidence,
    };
  });
  const primaryCount = safeFlags.filter((f) => f.basis !== 'ai-recall').length;
  const payload = {
    baseName: String(o.baseName || o.title || 'document').replace(/[\\/:*?"<>|]+/g, '-').trim().slice(0, 120) || 'document',
    origTitle: origTitle.slice(0, 200),
    openItems: Math.max(0, Number(o.openItems) || 0),
    reviewerName: String(o.reviewerName || '').trim().slice(0, 80),
    flags: safeFlags,
  };
  const jsonTag = '<script type="application/json" id="allo-fact-flags" data-allo-review-chrome="1">' + _reviewEscapeJsonForScript(JSON.stringify(payload)) + '<' + '/script>';
  const styleTag = '<style id="allo-review-style" data-allo-review-chrome="1">' + _REVIEW_COPY_CSS + '</style>';
  const scriptTag = '<script id="allo-review-script" data-allo-review-chrome="1">' + _REVIEW_COPY_JS + '<' + '/script>';
  const barHtml = '\n<div id="allo-review-bar" data-allo-review-chrome="1" role="region" aria-label="Document review tools" lang="en">'
    + '<div class="allo-rv-top">'
    + '<div><p class="allo-rv-title">REVIEW COPY — DO NOT SHARE WITH STUDENTS</p>'
    + '<p class="allo-rv-sub">Read the document, fix any wording if needed, confirm below, and click Save reviewed copy to export a clean student copy without this bar.</p></div>'
    + '</div>'
    + '<div class="allo-rv-controls">'
    + '<button type="button" id="allo-rv-edit-btn" aria-pressed="false">Edit text</button>'
    + (safeFlags.length > 0 ? '<button type="button" id="allo-rv-flags-btn" aria-expanded="false" aria-controls="allo-review-flags-panel">Facts to check (' + primaryCount + ')</button>' : '')
    + '<label class="allo-rv-check"><input type="checkbox" id="allo-rv-confirm"> I have read this document and checked it against the original.</label>'
    + '<label for="allo-rv-name" class="sr-only" style="position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);clip-path:inset(50%);white-space:nowrap;border:0">Your name (optional)</label>'
    + '<input type="text" id="allo-rv-name" maxlength="80" value="' + _rdEsc(payload.reviewerName) + '" placeholder="Your name (optional)" aria-label="Your name (optional, shown in reviewed footer)">'
    + '<button type="button" id="allo-rv-save-btn" class="allo-rv-save" disabled>Save reviewed copy</button>'
    + '</div>'
    + '<div id="allo-review-status" role="status" aria-live="polite"></div>'
    + '<div id="allo-review-flags-panel" hidden></div>'
    + '</div>\n';

  let out = input;
  if (!/<meta\b[^>]*http-equiv\s*=\s*(?:"Content-Security-Policy"|'Content-Security-Policy')[^>]*>/i.test(out)) {
    const defaultCsp = '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; img-src data:; font-src data:; base-uri \'none\'; form-action \'none\'; object-src \'none\'; script-src \'none\';">';
    if (/<head[^>]*>/i.test(out)) out = out.replace(/<head[^>]*>/i, (m) => m + defaultCsp);
    else out = defaultCsp + out;
  }
  out = _authorizeReaderScriptInCsp(out, _REVIEW_COPY_JS);
  if (/<title\b[^>]*>[\s\S]*?<\/title>/i.test(out)) {
    out = out.replace(/<title\b[^>]*>([\s\S]*?)<\/title>/i, () => '<title>[REVIEW COPY — DO NOT SHARE WITH STUDENTS] ' + _rdEsc(origTitle) + '</title>');
  } else if (/<\/head>/i.test(out)) {
    out = out.replace(/<\/head>/i, () => '<title>[REVIEW COPY — DO NOT SHARE WITH STUDENTS] ' + _rdEsc(origTitle) + '</title></head>');
  }
  if (/<\/head>/i.test(out)) out = out.replace(/<\/head>/i, () => styleTag + '</head>');
  else out = styleTag + out;
  if (/<body[^>]*>/i.test(out)) {
    // Keep any leading skip-link as the first focusable element before the review bar.
    const skipMatch = out.match(/(<body[^>]*>\s*<a\b[^>]*href\s*=\s*["']#[^"']+["'][^>]*>[\s\S]*?<\/a>)/i);
    if (skipMatch) {
      out = out.replace(skipMatch[0], () => skipMatch[0] + barHtml);
    } else {
      out = out.replace(/<body[^>]*>/i, (m) => m + barHtml);
    }
  } else {
    out = barHtml + out;
  }
  if (/<\/body>/i.test(out)) out = out.replace(/<\/body>/i, () => jsonTag + scriptTag + '</body>');
  else out = out + jsonTag + scriptTag;
  return out;
}
if (typeof window !== 'undefined') {
  window.AlloModules = window.AlloModules || {};
  window.AlloModules.wrapAsReviewCopyHtml = _wrapAsReviewCopyHtml;
}


