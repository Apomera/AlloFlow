// AlloFlow Packets: Shared Offline Interactive SVG Visual Math Practice Builder (2026-12-25).
// Used by all 7 visual Math Teach Studios (pv, am, wp, fr, tm, bs, nl).
// Zero AI, zero accounts, zero network (connect-src 'none'), strict SHA-256 CSP,
// constructed numeric/fraction/symbol input + optional MC, progressive visual hint (math_hint),
// delayed return on miss, 14-language bilingual banner + math glossary, and standard 24-col
// alloflow-packet-result/1 CSV output (activity: 'math_visual_practice', form: '<prefix>-practice').
(function (root) {
  'use strict';

  var ACTIVITY_ID = 'math_visual_practice';
  var VALID_PREFIXES = { pv: 1, am: 1, wp: 1, fr: 1, tm: 1, bs: 1, nl: 1 };

  var SHA_K = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
  ];
  var B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

  function utf8Bytes(str) {
    if (typeof TextEncoder === 'function') return new TextEncoder().encode(String(str || ''));
    var s = unescape(encodeURIComponent(String(str || '')));
    var out = new Uint8Array(s.length);
    for (var i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
    return out;
  }

  function sha256Local(bytes) {
    var H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
    var w = new Int32Array(64);
    var n = bytes.length;
    var i;
    function block(view, at) {
      for (i = 0; i < 16; i++) w[i] = view.getInt32(at + i * 4, false);
      for (i = 16; i < 64; i++) {
        var x = w[i - 15];
        var y = w[i - 2];
        w[i] = (w[i - 16] + ((x >>> 7 | x << 25) ^ (x >>> 18 | x << 14) ^ (x >>> 3)) + w[i - 7] + ((y >>> 17 | y << 15) ^ (y >>> 19 | y << 13) ^ (y >>> 10))) | 0;
      }
      var a = H[0], b = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
      for (i = 0; i < 64; i++) {
        var t1 = (h + ((e >>> 6 | e << 26) ^ (e >>> 11 | e << 21) ^ (e >>> 25 | e << 7)) + ((e & f) ^ (~e & g)) + SHA_K[i] + w[i]) | 0;
        var t2 = (((a >>> 2 | a << 30) ^ (a >>> 13 | a << 19) ^ (a >>> 22 | a << 10)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
      }
      H[0] = (H[0] + a) | 0; H[1] = (H[1] + b) | 0; H[2] = (H[2] + c) | 0; H[3] = (H[3] + d) | 0;
      H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + h) | 0;
    }
    var whole = n - (n % 64);
    var at;
    var view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    for (at = 0; at < whole; at += 64) block(view, at);
    var rest = n - whole;
    var tail = new Uint8Array(rest + 9 > 64 ? 128 : 64);
    tail.set(bytes.subarray(whole));
    tail[rest] = 0x80;
    var tailView = new DataView(tail.buffer);
    tailView.setUint32(tail.length - 8, Math.floor(n / 536870912), false);
    tailView.setUint32(tail.length - 4, (n << 3) >>> 0, false);
    for (at = 0; at < tail.length; at += 64) block(tailView, at);
    var out = new Uint8Array(32);
    var outView = new DataView(out.buffer);
    for (i = 0; i < 8; i++) outView.setInt32(i * 4, H[i], false);
    var hex = '';
    var base64 = '';
    for (i = 0; i < 32; i++) hex += (out[i] < 16 ? '0' : '') + out[i].toString(16);
    for (i = 0; i < 30; i += 3) {
      base64 += B64[out[i] >> 2] + B64[((out[i] & 3) << 4) | (out[i + 1] >> 4)] + B64[((out[i + 1] & 15) << 2) | (out[i + 2] >> 6)] + B64[out[i + 2] & 63];
    }
    base64 += B64[out[30] >> 2] + B64[((out[30] & 3) << 4) | (out[31] >> 4)] + B64[(out[31] & 15) << 2] + '=';
    return { hex: hex, base64: base64 };
  }

  function sha256Text(text, verifyCore) {
    var core = verifyCore || (root && root.AlloPacketVerify);
    if (core && typeof core.sha256 === 'function') {
      var res = core.sha256(utf8Bytes(text));
      if (res && res.base64 && res.hex) return res;
    }
    return sha256Local(utf8Bytes(text));
  }

  function escHtml(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function cleanStr(v, max) {
    return String(v == null ? '' : v)
      .replace(/[\u0000-\u001f\u007f]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, max || 280);
  }

  function cleanCodeName(raw) {
    var s = String(raw == null ? '' : raw).replace(/[\r\n\t]+/g, ' ').trim();
    try {
      s = (s.normalize ? s.normalize('NFC') : s).replace(new RegExp('[^\\p{L}\\p{M}\\p{N} ._-]+', 'gu'), '');
    } catch (_) {
      s = s.replace(/[^\w .-]+/g, '');
    }
    return s.replace(/\s+/g, ' ').trim().slice(0, 40).trim();
  }

  function todayIso(now) {
    var d = now instanceof Date ? now : new Date(now || Date.now());
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function safeJsonForScriptTag(obj) {
    return JSON.stringify(obj)
      .replace(/</g, '\\u003c')
      .replace(/>/g, '\\u003e')
      .replace(/&/g, '\\u0026')
      .replace(/\u2028/g, '\\u2028')
      .replace(/\u2029/g, '\\u2029');
  }

  function sanitizeSvgMarkup(raw) {
    var s = String(raw || '').trim();
    if (!s || s.indexOf('<svg') !== 0) return '';
    // Defensive static-SVG sanitizer: reject scripts, foreignObject, and inline event handlers
    s = s.replace(/<script[\s\S]*?<\/script>/gi, '')
      .replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, '')
      .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
      .replace(/\sxmlns\s*=\s*(?:"[^"]*"|'[^']*')/gi, '')
      .replace(/javascript\s*:/gi, '');
    return s.slice(0, 32000);
  }

  function svgToStaticMarkup(svgEl) {
    if (!svgEl) return '';
    if (typeof svgEl === 'string') return sanitizeSvgMarkup(svgEl);
    var win = (svgEl.ownerDocument && svgEl.ownerDocument.defaultView) || (typeof window !== 'undefined' ? window : null);
    if (win && typeof win.XMLSerializer === 'function') {
      try {
        return sanitizeSvgMarkup(new win.XMLSerializer().serializeToString(svgEl));
      } catch (_) {}
    }
    // Pure DOM attribute/child serializer fallback
    function walk(node) {
      if (!node) return '';
      if (node.nodeType === 3) return escHtml(node.nodeValue || '');
      if (node.nodeType !== 1) return '';
      var tag = String(node.tagName || '').toLowerCase();
      if (tag === 'script' || tag === 'foreignobject') return '';
      var attrs = '';
      if (node.attributes) {
        for (var i = 0; i < node.attributes.length; i++) {
          var a = node.attributes[i];
          var nm = String(a.name || '');
          if (/^on/i.test(nm)) continue;
          attrs += ' ' + nm + '="' + escHtml(a.value) + '"';
        }
      }
      var inner = '';
      if (node.childNodes) {
        for (var j = 0; j < node.childNodes.length; j++) inner += walk(node.childNodes[j]);
      }
      return '<' + tag + attrs + (inner ? ('>' + inner + '</' + tag + '>') : '/>');
    }
    return sanitizeSvgMarkup(walk(svgEl));
  }

  function parseRational(raw) {
    var s = String(raw == null ? '' : raw).trim()
      .replace(/\u2212|\u2013|\u2014/g, '-')
      .replace(/^\$/, '')
      .replace(/\s+/g, ' ');
    if (!s) return null;
    // Strip US thousands commas only (e.g. 1,250 -> 1250), never European decimals
    if (/^-?\d{1,3}(?:,\d{3})+(?:\.\d+)?$/.test(s)) s = s.replace(/,/g, '');
    // Mixed number: e.g. "1 1/2" or "-2 3/4"
    var mm = /^(-?)(\d+)\s+(\d+)\s*\/\s*(\d+)$/.exec(s);
    if (mm) {
      var denM = Number(mm[4]);
      if (!denM) return null;
      var signM = mm[1] === '-' ? -1 : 1;
      return signM * (Number(mm[2]) + Number(mm[3]) / denM);
    }
    // Simple fraction: e.g. "-3/4"
    var fm = /^(-?\d+)\s*\/\s*(\d+)$/.exec(s);
    if (fm) {
      var denF = Number(fm[2]);
      if (!denF) return null;
      return Number(fm[1]) / denF;
    }
    if (/^-?(?:\d+\.?\d*|\.\d+)$/.test(s)) {
      var num = Number(s);
      return Number.isFinite(num) ? num : null;
    }
    return null;
  }

  function normalizeAnswer(raw, kind) {
    var s = String(raw == null ? '' : raw).trim();
    if (!s) return '';
    var k = String(kind || 'number').toLowerCase();
    s = s.replace(/\u2212|\u2013|\u2014/g, '-').replace(/\s+/g, ' ').trim();
    if (k === 'symbol') {
      if (s === '<' || s === '=' || s === '>') return s;
      var lowS = s.toLowerCase();
      if (lowS === 'less' || lowS === 'less than' || lowS === 'lt') return '<';
      if (lowS === 'greater' || lowS === 'greater than' || lowS === 'gt') return '>';
      if (lowS === 'equal' || lowS === 'equals' || lowS === 'eq') return '=';
      return s;
    }
    if (k === 'time') {
      var tm = /^(\d{1,2})\s*:\s*(\d{1,2})\s*(am|pm)?$/i.exec(s);
      if (tm) return Number(tm[1]) + ':' + String(Number(tm[2])).padStart(2, '0') + (tm[3] ? (' ' + tm[3].toLowerCase()) : '');
      return s.toLowerCase().replace(/\s+/g, ' ');
    }
    if (k === 'binomial') {
      return s.toLowerCase()
        .replace(/\u00b2/g, '^2')
        .replace(/\u00b3/g, '^3')
        .replace(/\s+/g, '');
    }
    // Strip leading "x =" or "n =" for equation answers
    var eqStrip = /^[a-z]\s*=\s*(.+)$/i.exec(s);
    if (eqStrip) s = eqStrip[1].trim();
    // Numeric / fraction / word-problem answer with optional trailing unit
    var leadingNum = parseRational(s);
    if (leadingNum !== null) return 'num:' + String(Math.round(leadingNum * 1e6) / 1e6);
    var unitLead = /^(-?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?(?:\s+\d+\/\d+|\/\d+)?)\s+[a-z]/i.exec(s);
    if (unitLead) {
      var nVal = parseRational(unitLead[1]);
      if (nVal !== null) return 'num:' + String(Math.round(nVal * 1e6) / 1e6);
    }
    return s.toLowerCase().replace(/\s+/g, ' ');
  }

  function resolveHomeBanner(homeLang, topicKey, stationBilingual) {
    var code = cleanStr(homeLang, 16).toLowerCase();
    if (!code || code === 'en' || !stationBilingual) return null;
    var pack = typeof stationBilingual.getLanguagePack === 'function'
      ? stationBilingual.getLanguagePack(code)
      : (stationBilingual.LANGUAGES && stationBilingual.LANGUAGES[code]) || null;
    if (!pack) return null;
    var s = pack.strings || {};
    var text = s.intro || s.directions_heading || '';
    var badge = s.offline_badge || '';
    var glossary = [];
    var rawGloss = null;
    if (typeof stationBilingual.getMathGlossary === 'function') {
      rawGloss = stationBilingual.getMathGlossary(topicKey, code);
    } else if (typeof stationBilingual.getMathTerms === 'function') {
      rawGloss = stationBilingual.getMathTerms(topicKey, code);
    }
    var termList = Array.isArray(rawGloss) ? rawGloss : (rawGloss && Array.isArray(rawGloss.terms) ? rawGloss.terms : []);
    termList.slice(0, 8).forEach(function (t) {
      if (!t) return;
      var en = typeof t === 'string' ? t : cleanStr(t.en || t.term || t.word || '', 60);
      var tr = typeof t === 'string' ? '' : cleanStr(t.tr || t.translation || t.text || t.value || '', 80);
      if (en) glossary.push({ en: en, tr: tr });
    });
    if (!text && !badge && !glossary.length) return null;
    return {
      code: pack.code || code,
      name: pack.nativeName || pack.name || code,
      dir: (pack.dir === 'rtl' || !!pack.rtl) ? 'rtl' : 'ltr',
      heading: cleanStr(s.directions_heading || pack.nativeName || pack.name || code, 80),
      text: cleanStr(text, 260),
      badge: cleanStr(badge, 120),
      glossary: glossary
    };
  }

  function normalizeItem(raw, idx, prefix) {
    if (!raw || typeof raw !== 'object') return null;
    var prompt = cleanStr(raw.prompt || raw.word || raw.expr || '', 360);
    var target = cleanStr(raw.target != null ? raw.target : (raw.answer != null ? raw.answer : ''), 160);
    if (!prompt || !target) return null;
    var choices = Array.isArray(raw.choices)
      ? raw.choices.map(function (c) { return cleanStr(c, 120); }).filter(Boolean).slice(0, 8)
      : [];
    var accepted = [target].concat(Array.isArray(raw.acceptedAnswers) ? raw.acceptedAnswers : [])
      .map(function (a) { return cleanStr(a, 160); }).filter(Boolean);
    var diagHints = Array.isArray(raw.diagHints)
      ? raw.diagHints.filter(function (dh) {
          return dh && dh.match != null && typeof dh.code === 'string' && /^diag_[a-z0-9_]+$/.test(dh.code);
        }).slice(0, 6).map(function (dh) {
          return {
            match: cleanStr(dh.match, 80),
            code: dh.code,
            feedback: cleanStr(dh.feedback || '', 220)
          };
        })
      : [];
    var inputMode = raw.inputMode === 'mc' || raw.inputMode === 'constructed' || raw.inputMode === 'both'
      ? raw.inputMode
      : (choices.length >= 2 && raw.answerKind === 'symbol' ? 'mc' : 'constructed');
    return {
      id: cleanStr(raw.id || (prefix + '-vp-' + String(idx + 1).padStart(2, '0')), 64),
      prompt: prompt,
      word: cleanStr(raw.word || prompt, 120),
      target: target,
      accepted: accepted,
      answerKind: cleanStr(raw.answerKind || 'number', 24).toLowerCase(),
      unit: cleanStr(raw.unit || '', 40),
      choices: choices,
      inputMode: inputMode,
      svgPrompt: raw.svgPrompt ? svgToStaticMarkup(raw.svgPrompt) : '',
      svgHint: raw.svgHint ? svgToStaticMarkup(raw.svgHint) : '',
      hintText: cleanStr(raw.hintText || '', 320),
      solutionText: cleanStr(raw.solutionText || (prompt + ' -> ' + target), 320),
      tag: cleanStr(raw.tag || '', 80),
      diagHints: diagHints
    };
  }

  function buildHtml(opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var rawPrefix = cleanStr(o.prefix || 'pv', 12).toLowerCase();
    var prefix = VALID_PREFIXES[rawPrefix] ? rawPrefix : 'pv';
    var studioTitle = cleanStr(o.studioTitle || 'Visual Math Practice', 100) || 'Visual Math Practice';
    var title = cleanStr(o.title || (studioTitle + ' Practice'), 120) || 'Visual Math Practice';
    var rawItems = Array.isArray(o.items) ? o.items : [];
    var items = [];
    for (var i = 0; i < rawItems.length && items.length < 30; i++) {
      var norm = normalizeItem(rawItems[i], items.length, prefix);
      if (norm) items.push(norm);
    }
    if (!items.length) return '';

    var formId = prefix + '-practice';
    var packetId = 'math-visual-practice-' + prefix + '-' + title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 32);
    var defaultLearner = cleanCodeName(Array.isArray(o.learners) ? (o.learners.length === 1 ? o.learners[0] : '') : (o.learner || ''));
    if (/^smallgroup$/i.test(defaultLearner)) defaultLearner = '';
    var banner = resolveHomeBanner(o.homeLang, prefix, o.stationBilingual || (root && root.AlloPacketStationBilingual));

    var lessonPayload = {
      lessonId: packetId,
      revision: '1',
      title: title,
      studioTitle: studioTitle,
      prefix: prefix,
      form: formId,
      mode: 'practice',
      activity: ACTIVITY_ID,
      defaultLearner: defaultLearner,
      homeBanner: banner,
      blocks: [{
        activity: ACTIVITY_ID,
        title: studioTitle,
        items: items
      }]
    };

    var scriptBody = [
      '(function(){',
      '"use strict";',
      'var lesson=' + safeJsonForScriptTag(lessonPayload) + ';',
      'var labels={};',
      'var baseItems=(lesson.blocks&&lesson.blocks[0]&&Array.isArray(lesson.blocks[0].items))?lesson.blocks[0].items:[];',
      'var win=window;',
      'var snapEl=document.getElementById(\'packet-store-snapshot\');',
      'var app=document.getElementById("app");',
      'if(!app)return;',
      'app.replaceChildren();',
      'function cleanCode(t){var s=String(t||"");try{return s.normalize("NFC").replace(new RegExp("[^\\\\p{L}\\\\p{M}\\\\p{N} ._-]+","gu"),"").replace(/\\s+/g," ").trim().slice(0,40).trim();}catch(_){return s.replace(/[^\\w .-]+/g,"").replace(/\\s+/g," ").trim().slice(0,40).trim();}}',
      'function pad2(n){return String(n).padStart(2,"0");}',
      'function isoLocal(ms){var d=new Date(ms);return d.getFullYear()+"-"+pad2(d.getMonth()+1)+"-"+pad2(d.getDate())+"T"+pad2(d.getHours())+":"+pad2(d.getMinutes())+":"+pad2(d.getSeconds());}',
      'function csvCell(v){var s=String(v==null?"":v);if(/^[\\uFEFF\\u00A0 \\t\\r\\n]*[=+\\-@|]|^[\\t\\r\\n]/.test(s))s="\'"+s;if(/[",\\r\\n]/.test(s))return "\\""+s.replace(/"/g,"\\"\\"")+"\\"";return s;}',
      'function parseRat(raw){var s=String(raw==null?"":raw).trim().replace(/\\u2212|\\u2013|\\u2014/g,"-").replace(/^\\$/,"").replace(/\\s+/g," ");if(!s)return null;if(/^-?\\d{1,3}(?:,\\d{3})+(?:\\.\\d+)?$/.test(s))s=s.replace(/,/g,"");var mm=/^(-?)(\\d+)\\s+(\\d+)\\s*\\/\\s*(\\d+)$/.exec(s);if(mm){var dm=Number(mm[4]);if(!dm)return null;return(mm[1]==="-"?-1:1)*(Number(mm[2])+Number(mm[3])/dm);}var fm=/^(-?\\d+)\\s*\\/\\s*(\\d+)$/.exec(s);if(fm){var df=Number(fm[2]);if(!df)return null;return Number(fm[1])/df;}if(/^-?(?:\\d+\\.?\\d*|\\.\\d+)$/.test(s)){var v=Number(s);return Number.isFinite(v)?v:null;}return null;}',
      'function normAns(raw,kind){var s=String(raw==null?"":raw).trim().replace(/\\u2212|\\u2013|\\u2014/g,"-").replace(/\\s+/g," ").trim();if(!s)return "";var k=String(kind||"number").toLowerCase();if(k==="symbol"){if(s==="<"||s==="="||s===">")return s;var ls=s.toLowerCase();if(ls==="less"||ls==="less than"||ls==="lt")return "<";if(ls==="greater"||ls==="greater than"||ls==="gt")return ">";if(ls==="equal"||ls==="equals"||ls==="eq")return "=";return s;}if(k==="time"){var tm=/^(\\d{1,2})\\s*:\\s*(\\d{1,2})\\s*(am|pm)?$/i.exec(s);if(tm)return Number(tm[1])+":"+pad2(Number(tm[2]))+(tm[3]?(" "+tm[3].toLowerCase()):"");return s.toLowerCase();}if(k==="binomial")return s.toLowerCase().replace(/\\u00b2/g,"^2").replace(/\\u00b3/g,"^3").replace(/\\s+/g,"");var eq=/^[a-z]\\s*=\\s*(.+)$/i.exec(s);if(eq)s=eq[1].trim();var r=parseRat(s);if(r!==null)return "num:"+String(Math.round(r*1e6)/1e6);var ul=/^(-?(?:\\d{1,3}(?:,\\d{3})+|\\d+)(?:\\.\\d+)?(?:\\s+\\d+\\/\\d+|\\/\\d+)?)\\s+[a-z]/i.exec(s);if(ul){var ru=parseRat(ul[1]);if(ru!==null)return "num:"+String(Math.round(ru*1e6)/1e6);}return s.toLowerCase();}',
      'function isMatch(val,it){var nv=normAns(val,it.answerKind);if(!nv)return false;var list=Array.isArray(it.accepted)&&it.accepted.length?it.accepted:[it.target];for(var i=0;i<list.length;i++){if(nv===normAns(list[i],it.answerKind))return true;}return false;}',
      'function mountSvg(host,svgStr){host.replaceChildren();if(!svgStr){host.hidden=true;return;}try{var doc=new DOMParser().parseFromString(svgStr,"text/html");var rootEl=doc&&doc.querySelector("svg");if(!rootEl){host.hidden=true;return;}Array.prototype.forEach.call(rootEl.querySelectorAll("script,foreignObject"),function(n){n.remove();});host.appendChild(document.importNode(rootEl,true));host.hidden=false;}catch(_){host.hidden=true;}}',
      'function speakLocal(txt){if(!window.speechSynthesis||typeof SpeechSynthesisUtterance!=="function")return;try{var vs=typeof window.speechSynthesis.getVoices==="function"?(window.speechSynthesis.getVoices()||[]):[];var loc=vs.filter(function(v){return v&&v.localService===true;});if(typeof window.speechSynthesis.getVoices==="function"&&!loc.length)return;window.speechSynthesis.cancel();var clean=String(txt||"").replace(/\\u00d7/g," times ").replace(/\\u00f7/g," divided by ").replace(/\\u2212/g," minus ").replace(/=/g," equals ").replace(/</g," less than ").replace(/>/g," greater than ").slice(0,500);var u=new SpeechSynthesisUtterance(clean);if(loc.length){var en=loc.find(function(v){return /^en\\b/i.test(v.lang||"");});u.voice=en||loc[0];u.lang=u.voice.lang||"en-US";}else{u.lang="en-US";}u.rate=0.95;window.speechSynthesis.speak(u);}catch(_){}}',
      'window.addEventListener("pagehide",function(){try{if(window.speechSynthesis)window.speechSynthesis.cancel();}catch(_){}});',
      'function relaySave(message){if(win.parent&&win.parent!==win){try{win.parent.postMessage(message,\'*\');return true;}catch(_){}}return false;}',
      'var top=document.createElement("div");top.className="vp-top";',
      'var h1=document.createElement("h1");h1.textContent=lesson.title||"Visual Math Practice";top.appendChild(h1);',
      'var tools=document.createElement("div");tools.className="vp-tools";',
      'var szBtn=document.createElement("button");szBtn.type="button";szBtn.className="btn";szBtn.id="vp-text-size";szBtn.setAttribute("aria-pressed","false");szBtn.textContent="Larger text (A+)";',
      'szBtn.addEventListener("click",function(){var on=document.body.classList.toggle("vp-lg");szBtn.setAttribute("aria-pressed",String(on));szBtn.textContent=on?"Normal text (A)":"Larger text (A+)";});',
      'var hcBtn=document.createElement("button");hcBtn.type="button";hcBtn.className="btn";hcBtn.id="vp-contrast";hcBtn.setAttribute("aria-pressed","false");hcBtn.textContent="High contrast";',
      'hcBtn.addEventListener("click",function(){var on=document.body.classList.toggle("vp-hc");hcBtn.setAttribute("aria-pressed",String(on));hcBtn.textContent=on?"Standard contrast":"High contrast";});',
      'tools.appendChild(szBtn);tools.appendChild(hcBtn);top.appendChild(tools);app.appendChild(top);',
      'var meta=document.createElement("p");meta.className="meta";meta.textContent="Offline visual math practice · Zero AI · Zero account · Zero network.";app.appendChild(meta);',
      'if(lesson.homeBanner){var hb=document.createElement("div");hb.className="vp-lang";hb.id="vp-home-banner";hb.setAttribute("dir",lesson.homeBanner.dir==="rtl"?"rtl":"ltr");hb.setAttribute("lang",lesson.homeBanner.code||"");if(lesson.homeBanner.text){var hst=document.createElement("strong");hst.textContent=(lesson.homeBanner.heading||lesson.homeBanner.name)+": ";hb.appendChild(hst);hb.appendChild(document.createTextNode(lesson.homeBanner.text+(lesson.homeBanner.badge?(" ("+lesson.homeBanner.badge+")"):"")));}if(Array.isArray(lesson.homeBanner.glossary)&&lesson.homeBanner.glossary.length){var gl=document.createElement("p");gl.className="vp-gloss";gl.textContent=lesson.homeBanner.glossary.map(function(g){return g.tr?(g.en+" = "+g.tr):g.en;}).join(" · ");hb.appendChild(gl);}app.appendChild(hb);}',
      'var startSec=document.createElement("section");startSec.id="vp-start-sec";startSec.className="vp-card";',
      'var lf=document.createElement("div");lf.className="field";',
      'var ll=document.createElement("label");ll.setAttribute("for","vp-learner");ll.textContent="Your code name (no real name)";',
      'var li=document.createElement("input");li.type="text";li.id="vp-learner";li.maxLength=40;li.autocomplete="off";li.spellcheck=false;li.placeholder="e.g., BlueFox";',
      '(function(){var rawH=String((window.location&&window.location.hash)||"").replace(/^#/,"");var pick="";if(rawH){var m=/(?:^|&)(?:learner|code)=([^&]+)/i.exec(rawH);pick=m?m[1]:(rawH.indexOf("=")<0?rawH:"");if(pick){try{pick=decodeURIComponent(pick.replace(/\\+/g," "));}catch(_){}}}var c=cleanCode(pick||lesson.defaultLearner||"");if(c)li.value=c;})();',
      'lf.appendChild(ll);lf.appendChild(li);startSec.appendChild(lf);',
      'var startBtn=document.createElement("button");startBtn.type="button";startBtn.className="btn btn-primary";startBtn.id="vp-start";startBtn.textContent="Start practice ("+baseItems.length+(baseItems.length===1?" problem)":" problems)");',
      'startSec.appendChild(startBtn);app.appendChild(startSec);',
      'var workSec=document.createElement("section");workSec.id="vp-work";workSec.className="vp-card";workSec.hidden=true;app.appendChild(workSec);',
      'var doneSec=document.createElement("section");doneSec.id="vp-done";doneSec.className="vp-card";doneSec.hidden=true;app.appendChild(doneSec);',
      'var queue=[],qIdx=0,startedAt=Date.now(),turnStart=Date.now(),resultsById={},curTries=0,curHintUsed=false,curAnswered=false;',
      'function initQueue(){queue=baseItems.map(function(it){return {item:it,isRecheck:false,recheckNum:0};});qIdx=0;startedAt=Date.now();resultsById={};}',
      'function ensureRec(it){if(!resultsById[it.id]){resultsById[it.id]={item:it,responses:[],firstTry:null,correct:false,hintUsed:false,lastHinted:false,rechecked:false,tries:0,timeMs:0,diags:[]};}return resultsById[it.id];}',
      'function renderTurn(){',
      '  if(qIdx>=queue.length){renderDone();return;}',
      '  var turn=queue[qIdx],it=turn.item;curTries=0;curHintUsed=false;curAnswered=false;turnStart=Date.now();',
      '  workSec.replaceChildren();',
      '  var head=document.createElement("div");head.className="vp-head";',
      '  var prog=document.createElement("span");prog.className="vp-badge";prog.id="vp-progress";prog.textContent="Problem "+(qIdx+1)+" of "+queue.length;',
      '  head.appendChild(prog);',
      '  if(turn.isRecheck){var rt=document.createElement("span");rt.className="vp-badge vp-ret";rt.textContent="Delayed return — try again without a hint";head.appendChild(rt);}',
      '  if(window.speechSynthesis&&typeof SpeechSynthesisUtterance==="function"){var sp=document.createElement("button");sp.type="button";sp.className="btn";sp.textContent="Read aloud";sp.addEventListener("click",function(){speakLocal(it.prompt);});head.appendChild(sp);}',
      '  workSec.appendChild(head);',
      '  var pr=document.createElement("h2");pr.className="vp-prompt";pr.id="vp-prompt";pr.textContent=it.prompt;workSec.appendChild(pr);',
      '  var visPrompt=document.createElement("div");visPrompt.className="vp-svg-box";visPrompt.id="vp-svg-prompt";mountSvg(visPrompt,it.svgPrompt);workSec.appendChild(visPrompt);',
      '  var visHint=document.createElement("div");visHint.className="vp-svg-box vp-hint-box";visHint.id="vp-svg-hint";visHint.hidden=true;workSec.appendChild(visHint);',
      '  var hintTxt=document.createElement("p");hintTxt.className="vp-hint-txt";hintTxt.id="vp-hint-txt";hintTxt.hidden=true;workSec.appendChild(hintTxt);',
      '  var ansWrap=document.createElement("div");ansWrap.className="vp-ans-wrap";',
      '  var inp=null,selectedChoice="";',
      '  if(it.inputMode==="mc"&&it.choices&&it.choices.length){',
      '    var chBox=document.createElement("div");chBox.className="vp-choices";chBox.setAttribute("role","radiogroup");chBox.setAttribute("aria-label",it.prompt);',
      '    it.choices.forEach(function(ch){',
      '      var cb=document.createElement("button");cb.type="button";cb.className="btn vp-choice";cb.setAttribute("data-vp-choice",ch);cb.setAttribute("aria-pressed","false");cb.textContent=ch;',
      '      cb.addEventListener("click",function(){if(curAnswered)return;selectedChoice=ch;Array.prototype.forEach.call(chBox.children,function(b){b.setAttribute("aria-pressed",String(b===cb));});});',
      '      chBox.appendChild(cb);',
      '    });',
      '    ansWrap.appendChild(chBox);',
      '  }else{',
      '    var inRow=document.createElement("div");inRow.className="vp-in-row";',
      '    inp=document.createElement("input");inp.type="text";inp.id="vp-input";inp.className="vp-input";inp.maxLength=80;inp.autocomplete="off";inp.spellcheck=false;inp.setAttribute("aria-label","Your answer for "+it.prompt);inp.placeholder=it.answerKind==="time"?"e.g., 2:50":(it.answerKind==="fraction"?"e.g., 3/4":(it.answerKind==="binomial"?"e.g., x^2 + 7x + 12":"Type your answer"));',
      '    inRow.appendChild(inp);',
      '    if(it.unit){var un=document.createElement("span");un.className="vp-unit";un.textContent=it.unit;inRow.appendChild(un);}',
      '    ansWrap.appendChild(inRow);',
      '    var pad=document.createElement("div");pad.className="vp-pad";pad.setAttribute("role","group");pad.setAttribute("aria-label","Math keypad");',
      '    var keys=it.answerKind==="binomial"?["x","^","2","+","-","0","1","2","3","4","5","6","7","8","9","\\u232b"]:(it.answerKind==="time"?["0","1","2","3","4","5","6","7","8","9",":","\\u232b"]:["0","1","2","3","4","5","6","7","8","9",".","/","-","\\u232b"]);',
      '    var seenK={};',
      '    keys.forEach(function(k){if(seenK[k])return;seenK[k]=1;var kb=document.createElement("button");kb.type="button";kb.className="btn vp-key";kb.textContent=k;kb.addEventListener("click",function(){if(curAnswered||!inp)return;if(k==="\\u232b")inp.value=inp.value.slice(0,-1);else inp.value+=k;inp.focus();});pad.appendChild(kb);});',
      '    ansWrap.appendChild(pad);',
      '  }',
      '  workSec.appendChild(ansWrap);',
      '  var fb=document.createElement("p");fb.id="vp-fb";fb.className="vp-fb";fb.setAttribute("role","status");fb.setAttribute("aria-live","polite");fb.hidden=true;workSec.appendChild(fb);',
      '  var acts=document.createElement("div");acts.className="actions";',
      '  var checkBtn=document.createElement("button");checkBtn.type="button";checkBtn.className="btn btn-primary";checkBtn.id="vp-check";checkBtn.textContent="Check answer";acts.appendChild(checkBtn);',
      '  var hintBtn=null;',
      '  if(it.svgHint||it.hintText){',
      '    hintBtn=document.createElement("button");hintBtn.type="button";hintBtn.className="btn";hintBtn.id="vp-hint";hintBtn.setAttribute("aria-pressed","false");hintBtn.textContent="Show visual hint";',
      '    hintBtn.addEventListener("click",function(){',
      '      curHintUsed=true;hintBtn.setAttribute("aria-pressed","true");hintBtn.disabled=true;',
      '      if(it.svgHint)mountSvg(visHint,it.svgHint);',
      '      if(it.hintText){hintTxt.textContent="Visual hint: "+it.hintText;hintTxt.hidden=false;}',
      '    });',
      '    acts.appendChild(hintBtn);',
      '  }',
      '  var nextBtn=document.createElement("button");nextBtn.type="button";nextBtn.className="btn btn-primary";nextBtn.id="vp-next";nextBtn.textContent="Next problem";nextBtn.hidden=true;acts.appendChild(nextBtn);',
      '  workSec.appendChild(acts);',
      '  function submit(){',
      '    if(curAnswered)return;',
      '    var val=inp?String(inp.value||"").trim():selectedChoice;',
      '    if(!val){fb.className="vp-fb vp-note";fb.textContent="Enter or choose an answer first.";fb.hidden=false;return;}',
      '    curTries+=1;',
      '    var rec=ensureRec(it);',
      '    rec.tries+=1;rec.responses.push(val);rec.timeMs+=Math.max(0,Date.now()-turnStart);turnStart=Date.now();',
      '    if(turn.isRecheck)rec.rechecked=true;',
      '    if(curHintUsed)rec.hintUsed=true;',
      '    rec.lastHinted=curHintUsed;',
      '    var ok=isMatch(val,it);',
      '    if(ok){',
      '      if(rec.firstTry===null)rec.firstTry=!curHintUsed&&curTries===1;',
      '      rec.correct=true;curAnswered=true;',
      '      if(inp)inp.disabled=true;checkBtn.hidden=true;if(hintBtn)hintBtn.hidden=true;',
      '      fb.className="vp-fb vp-ok";fb.textContent=curHintUsed?"Nice work with the visual hint! "+it.solutionText:"Correct! "+it.solutionText;fb.hidden=false;',
      '      if(curHintUsed&&turn.recheckNum<1){queue.splice(Math.min(queue.length,qIdx+3),0,{item:it,isRecheck:true,recheckNum:turn.recheckNum+1});}',
      '      nextBtn.hidden=false;nextBtn.focus();',
      '      return;',
      '    }',
      '    if(rec.firstTry===null)rec.firstTry=false;',
      '    var diagMsg="";',
      '    var nv=normAns(val,it.answerKind);',
      '    (it.diagHints||[]).forEach(function(dh){if(nv&&nv===normAns(dh.match,it.answerKind)){if(rec.diags.indexOf(dh.code)<0)rec.diags.push(dh.code);if(!diagMsg&&dh.feedback)diagMsg=dh.feedback;}});',
      '    if(curTries<2&&it.inputMode!=="mc"){',
      '      if(it.svgHint&&visHint.hidden){mountSvg(visHint,it.svgHint);}',
      '      if(it.hintText&&hintTxt.hidden){hintTxt.textContent="Hint: "+it.hintText;hintTxt.hidden=false;}',
      '      fb.className="vp-fb vp-miss";fb.textContent=(diagMsg||"Not quite yet — check the visual model and try once more.");fb.hidden=false;',
      '      if(inp){inp.select();inp.focus();}',
      '      return;',
      '    }',
      '    rec.correct=false;curAnswered=true;',
      '    if(inp)inp.disabled=true;checkBtn.hidden=true;if(hintBtn)hintBtn.hidden=true;',
      '    if(it.svgHint)mountSvg(visHint,it.svgHint);',
      '    fb.className="vp-fb vp-miss";fb.textContent=(diagMsg?(diagMsg+" "):"")+"Worked solution: "+it.solutionText+" (This problem will return shortly.)";fb.hidden=false;',
      '    if(turn.recheckNum<1){queue.splice(Math.min(queue.length,qIdx+3),0,{item:it,isRecheck:true,recheckNum:turn.recheckNum+1});}',
      '    nextBtn.hidden=false;nextBtn.focus();',
      '  }',
      '  checkBtn.addEventListener("click",submit);',
      '  if(inp)inp.addEventListener("keydown",function(ev){if(ev.key==="Enter"){ev.preventDefault();submit();}});',
      '  nextBtn.addEventListener("click",function(){qIdx+=1;renderTurn();});',
      '  if(inp)inp.focus();',
      '}',
      'function buildCsv(){',
      '  var now=Date.now(),code=cleanCode(li.value)||"Student",dur=Math.max(1,Math.round((now-startedAt)/1000));',
      '  var sid="vprac-"+lesson.prefix+"-"+String(now).slice(-8);',
      '  var hdr=["format","session_id","packet_id","packet_version","form","mode","learner","started_local","finished_local","duration_s","item_n","item_id","activity","activity_title","scored","word","target","responses","correct","first_try","tries","time_ms","supports","flag"];',
      '  var rows=[hdr.join(",")];',
      '  baseItems.forEach(function(it,idx){',
      '    var rec=resultsById[it.id]||{responses:[],firstTry:false,correct:false,hintUsed:false,lastHinted:false,rechecked:false,tries:0,timeMs:0,diags:[]};',
      '    var ev=!rec.correct?"pending":(rec.lastHinted?"prompted":(!rec.firstTry?"corrected":"independent"));',
      '    var sup=["visual_practice","math_"+ev];',
      '    if(rec.hintUsed)sup.push("math_hint");',
      '    (rec.diags||[]).forEach(function(d){if(sup.indexOf(d)<0)sup.push(d);});',
      '    var resp=rec.responses.length?rec.responses.join(" | "):"not_yet";',
      '    rows.push(["alloflow-packet-result/1",sid,lesson.lessonId,"1",lesson.form,"practice",code,isoLocal(startedAt),isoLocal(now),dur,idx+1,it.id,lesson.activity,lesson.studioTitle,"1",it.word,it.target,resp,rec.correct?"1":"0",rec.firstTry?"1":"0",String(Math.max(1,rec.tries)),String(Math.round(rec.timeMs||0)),sup.join(";"),rec.rechecked?"return":(rec.firstTry?"":"firm_up")].map(csvCell).join(","));',
      '  });',
      '  return {code:code,csv:"\\ufeff"+rows.join("\\r\\n")+"\\r\\n"};',
      '}',
      'function renderDone(){',
      '  workSec.hidden=true;doneSec.hidden=false;doneSec.replaceChildren();',
      '  var h2=document.createElement("h2");h2.textContent="Practice complete!";doneSec.appendChild(h2);',
      '  var ft=0,okN=0;',
      '  baseItems.forEach(function(it){var r=resultsById[it.id];if(r&&r.firstTry)ft+=1;if(r&&r.correct)okN+=1;});',
      '  var sumP=document.createElement("p");sumP.id="vp-summary";sumP.textContent="You solved "+okN+" of "+baseItems.length+" problems ("+ft+" on the first try without a hint).";doneSec.appendChild(sumP);',
      '  var acts=document.createElement("div");acts.className="actions";',
      '  var saveBtn=document.createElement("button");saveBtn.type="button";saveBtn.className="btn btn-primary";saveBtn.id="vp-save-csv";saveBtn.textContent="Save my results (.csv)";',
      '  var againBtn=document.createElement("button");againBtn.type="button";againBtn.className="btn";againBtn.id="vp-again";againBtn.textContent="Practice again";',
      '  acts.appendChild(saveBtn);acts.appendChild(againBtn);doneSec.appendChild(acts);',
      '  var st=document.createElement("p");st.id="vp-done-status";st.className="meta";st.setAttribute("role","status");st.setAttribute("aria-live","polite");doneSec.appendChild(st);',
      '  saveBtn.addEventListener("click",function(){',
      '    var out=buildCsv();',
      '    var safe=out.code.replace(/[^A-Za-z0-9._-]+/g,"-").replace(/^-+|-+$/g,"")||"Student";',
      '    var fname="Packets-"+lesson.form+"-"+safe+"-"+isoLocal(Date.now()).slice(0,10)+".csv";',
      '    if(relaySave({kind:"alloflow-packet-save",name:fname,text:out.csv,type:"text/csv;charset=utf-8"})){st.textContent="Sent CSV results for "+out.code+" to your teacher portal.";return;}',
      '    var blob=new Blob([out.csv],{type:"text/csv;charset=utf-8"});var url=URL.createObjectURL(blob);',
      '    var a=document.createElement("a");a.href=url;a.download=fname;a.hidden=true;var okD=false;',
      '    try{document.body.appendChild(a);a.click();okD=true;}finally{if(a.parentNode)a.parentNode.removeChild(a);setTimeout(function(){try{URL.revokeObjectURL(url);}catch(_){}},okD?10000:0);}',
      '    if(okD)st.textContent="Saved "+fname+". Turn this file in to your teacher.";',
      '  });',
      '  againBtn.addEventListener("click",function(){doneSec.hidden=true;workSec.hidden=false;initQueue();renderTurn();});',
      '}',
      'startBtn.addEventListener("click",function(){startSec.hidden=true;workSec.hidden=false;initQueue();renderTurn();});',
      '})();'
    ].join('\n');

    var digest = sha256Text(scriptBody, o.verifyCore);
    var csp = "default-src 'none'; script-src 'sha256-" + digest.base64 + "'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; form-action 'none'; base-uri 'none'; object-src 'none'";
    var manifest = {
      kind: 'alloflow-packet-manifest',
      version: 1,
      packet: {
        id: packetId,
        version: '1',
        mode: 'practice',
        form: formId,
        title: title
      },
      csp: csp,
      scriptSha256: digest.hex,
      speech: { engine: 'speechSynthesis', localOnly: true }
    };
    if (defaultLearner) manifest.learner = defaultLearner;
    if (banner) manifest.homeLanguages = [banner.code];

    return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n'
      + '<meta name="viewport" content="width=device-width, initial-scale=1">\n'
      + '<meta http-equiv="Content-Security-Policy" content="' + csp + '">\n'
      + '<meta name="referrer" content="no-referrer">\n'
      + '<title>' + escHtml(title) + ' — Offline Visual Math Practice</title>\n'
      + '<style>'
      + 'body{font-family:system-ui,-apple-system,Segoe UI,sans-serif;color:#111;background:#f5f8f7;margin:0;padding:18px;line-height:1.45}'
      + 'main{max-width:760px;margin:0 auto}'
      + '.vp-top{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;margin-bottom:6px}'
      + '.vp-tools,.actions,.vp-choices,.vp-pad,.vp-head{display:flex;flex-wrap:wrap;gap:8px;align-items:center}'
      + '.vp-head{justify-content:space-between;margin-bottom:10px}'
      + 'h1{margin:0;font-size:1.45rem;color:#124e45}h2.vp-prompt{margin:8px 0 12px;font-size:1.35rem;color:#0f172a}'
      + '.meta{margin:0 0 12px;font-size:.9rem;color:#334155}'
      + '.vp-card{background:#fff;border:2px solid #c6d6d0;border-radius:16px;padding:20px;margin-bottom:14px}'
      + '.vp-lang{border-inline-start:4px solid #124e45;background:#eef6f3;border-radius:10px;padding:10px 12px;margin:0 0 12px;font-size:.95rem}'
      + '.vp-gloss{margin:6px 0 0;font-size:.88rem;color:#1e293b}'
      + '.vp-badge{display:inline-block;padding:3px 10px;border-radius:999px;border:1.5px solid #124e45;font-weight:700;font-size:.85rem}'
      + '.vp-ret{background:#fef3c7;border-color:#b45309;color:#78350f}'
      + '.vp-svg-box{margin:10px auto;padding:10px;border:1.5px solid #cbd5e1;border-radius:12px;background:#fff;text-align:center}'
      + '.vp-svg-box svg{max-width:100%;height:auto;display:block;margin:0 auto}'
      + '.vp-hint-box{border-color:#0f766e;background:#f0fdfa}'
      + '.vp-hint-txt{margin:8px 0;padding:8px 12px;border-inline-start:4px solid #0f766e;background:#eef6f3;border-radius:8px;font-size:.96rem}'
      + '.field{margin:0 0 14px}.field label{display:block;font-weight:700;margin-bottom:4px}'
      + '.field input,.vp-input{padding:10px 12px;border:2px solid #64748b;border-radius:10px;font:inherit;font-size:1.15rem;max-width:100%}'
      + '.vp-in-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:10px 0}'
      + '.vp-unit{font-weight:700;font-size:1.05rem;color:#334155}'
      + '.vp-pad{margin:8px 0 12px}.vp-key{min-width:44px;min-height:44px;font-size:1.05rem}'
      + '.vp-choice[aria-pressed="true"]{background:#124e45;color:#fff}'
      + '.vp-fb{margin:10px 0;padding:10px 12px;border-radius:10px;font-weight:700}'
      + '.vp-ok{background:#d1fae5;color:#065f46;border:1.5px solid #047857}'
      + '.vp-miss{background:#fef2f2;color:#991b1b;border:1.5px solid #dc2626}'
      + '.vp-note{background:#eef2ff;color:#1e3a8a;border:1.5px solid #4338ca}'
      + '.btn{min-height:44px;padding:8px 14px;border-radius:10px;border:2px solid #124e45;background:#fff;color:#124e45;font:inherit;font-weight:700;cursor:pointer}'
      + '.btn-primary{background:#124e45;color:#fff}.btn:disabled{opacity:.5;cursor:not-allowed}'
      + '.btn:focus-visible,input:focus-visible{outline:3px solid #124e45;outline-offset:2px}'
      + 'body.vp-lg{font-size:1.24rem}body.vp-lg h2.vp-prompt{font-size:1.65rem}'
      + 'body.vp-hc{background:#000;color:#fff}body.vp-hc .vp-card,body.vp-hc .vp-lang,body.vp-hc .vp-hint-txt,body.vp-hc input{background:#000;color:#fff;border-color:#fbbf24}'
      + 'body.vp-hc h1,body.vp-hc h2.vp-prompt{color:#fde047}body.vp-hc .meta{color:#fff}'
      + 'body.vp-hc .btn{background:#000;color:#fff;border-color:#fbbf24}body.vp-hc .btn-primary,body.vp-hc .vp-choice[aria-pressed="true"]{background:#fbbf24;color:#000;border-color:#fbbf24}'
      + '@media (forced-colors:active){.vp-card,.vp-svg-box,.btn,.vp-lang{border:2px solid CanvasText}}'
      + '</style>\n</head>\n<body>\n<main id="app"><p>Open this file in a web browser to begin offline visual math practice.</p></main>\n'
      + '<script type="application/json" id="packet-manifest">' + safeJsonForScriptTag(manifest) + '</script>\n'
      + '<script>' + scriptBody + '</script>\n'
      + '</body>\n</html>\n';
  }

  function downloadPracticeHtml(doc, win, opts) {
    var html = buildHtml(opts);
    var o = opts || {};
    var prefix = VALID_PREFIXES[String(o.prefix || '').toLowerCase()] ? String(o.prefix).toLowerCase() : 'pv';
    var fileName = cleanStr(o.fileName || ('Packets-' + prefix + '-visual-practice-' + todayIso(o.now) + '.html'), 120);
    if (!html || !doc || !win) return { ok: false, fileName: fileName, html: html };
    var core = (win && win.AlloPacketTeachCore) || (root && root.AlloPacketTeachCore) || null;
    var ok = false;
    if (core && typeof core.downloadBlob === 'function') {
      ok = !!core.downloadBlob(doc, win, fileName, html, 'text/html;charset=utf-8');
    } else if (win.URL && typeof win.URL.createObjectURL === 'function' && doc.body) {
      var url = win.URL.createObjectURL(new win.Blob([html], { type: 'text/html;charset=utf-8' }));
      var a = doc.createElement('a');
      a.href = url;
      a.download = fileName;
      a.hidden = true;
      try {
        doc.body.appendChild(a);
        a.click();
        ok = true;
      } finally {
        if (a.parentNode) a.parentNode.removeChild(a);
        setTimeout(function () { try { win.URL.revokeObjectURL(url); } catch (_) {} }, ok ? 15000 : 0);
      }
    }
    return { ok: ok, fileName: fileName, html: html };
  }

  var api = {
    ACTIVITY_ID: ACTIVITY_ID,
    buildHtml: buildHtml,
    downloadPracticeHtml: downloadPracticeHtml,
    svgToStaticMarkup: svgToStaticMarkup,
    normalizeAnswer: normalizeAnswer,
    sha256Text: sha256Text
  };

  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.AlloPacketMathVisualPractice = api;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : null));
