// Opt-in Packets teacher helper for sending saved files to a teacher's own Google Drive,
// Docs, Slides, Sheets, or Forms via their private Apps Script Class Mailbox (v24+ deliver/deliverform).
(function (root) {
  'use strict';

  var ENDPOINT_RE = /^https:\/\/script\.google\.com\/(?:a\/macros\/([A-Za-z0-9.-]+)\/|macros\/)s\/[A-Za-z0-9_-]+\/exec$/;
  var TOKEN_RE = /^[A-Za-z0-9_-]{24,96}$/;
  var MAX_BYTES = 20 * 1024 * 1024;
  var MAX_BATCH_FILES = 50;
  var MIME_BY_EXT = {
    docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    csv: 'text/csv',
    html: 'text/html',
    htm: 'text/html',
    pdf: 'application/pdf',
    txt: 'text/plain',
    md: 'text/markdown',
    json: 'application/json'
  };
  var EXT_RE = /\.(?:docx|pptx|xlsx|csv|html|htm|pdf|txt|md|json)$/i;

  function allowedMailboxDomain(doc) {
    if (!doc || typeof doc.querySelector !== 'function') return '';
    var meta = doc.querySelector('meta[name="alloflow-mailbox-domain"]');
    var val = meta ? String(meta.getAttribute('content') || '').trim().toLowerCase() : '';
    return /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/.test(val) ? val : '';
  }

  function validateEndpoint(url, domainLock) {
    if (typeof url !== 'string' || url.length > 1024) return { ok: false, error: 'Enter a valid Google Apps Script /exec web app URL.' };
    var clean = url.trim();
    var m = ENDPOINT_RE.exec(clean);
    if (!m) return { ok: false, error: 'Use a https://script.google.com/macros/s/.../exec or /a/macros/<domain>/s/.../exec address.' };
    try { if (new URL(clean).href !== clean) return { ok: false, error: 'Check the Class Mailbox web app URL.' }; }
    catch (_) { return { ok: false, error: 'Check the Class Mailbox web app URL.' }; }
    var hostDomain = String(m[1] || '').toLowerCase();
    if (domainLock && hostDomain !== domainLock) {
      return { ok: false, error: 'This site only connects to Class Mailboxes under the school domain ' + domainLock + '.' };
    }
    return { ok: true, url: clean, workspaceDomain: hostDomain };
  }

  function classifyMailboxHello(hello) {
    if (!hello || typeof hello !== 'object' || hello.ok !== true) {
      return { ok: false, kind: 'invalid', error: 'Unexpected response from Class Mailbox.' };
    }
    if (hello.lite === true) {
      return {
        ok: false,
        kind: 'lite',
        error: 'That address is a Mailbox Lite deployment (encrypted live sessions only, zero Google Drive access). Send to Google Drive / Forms requires a full Class Mailbox.'
      };
    }
    if (Number(hello.v) < 24 || !Array.isArray(hello.delivery) || !hello.delivery.length) {
      return {
        ok: false,
        kind: 'outdated',
        error: 'This Class Mailbox needs version 24 or newer (full Class Mailbox) to deliver to Google Drive.'
      };
    }
    return { ok: true, kind: 'full', version: Number(hello.v), delivery: hello.delivery };
  }

  function parseConnectionFile(raw) {
    var _h = typeof window !== 'undefined' && window.AlloPacketStudioHelpers;
    var parsed = null;
    if (_h && typeof _h.safeJsonParse === 'function') {
      parsed = _h.safeJsonParse(String(raw || ''), { fallback: null });
    } else {
      try {
        parsed = JSON.parse(String(raw || ''), function (k, v) {
          return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v;
        });
      } catch (_) { parsed = null; }
    }
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed) ||
        parsed.kind !== 'alloflow-mailbox-connection/1' || parsed.version !== 1 ||
        typeof parsed.url !== 'string' || typeof parsed.adminToken !== 'string') {
      return null;
    }
    return { url: parsed.url.trim(), adminToken: parsed.adminToken.trim() };
  }

  function parseFormLines(text) {
    var lines = String(text || '').split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
    var items = [];
    for (var i = 0; i < lines.length && items.length < 60; i++) {
      var parts = lines[i].split('|').map(function (s) { return s.trim(); }).filter(Boolean);
      if (!parts.length) continue;
      var prompt = parts[0].slice(0, 500);
      if (parts.length === 1) {
        items.push({ type: 'short', prompt: prompt, points: 1 });
        continue;
      }
      var options = [], correct = '';
      for (var j = 1; j < parts.length && options.length < 12; j++) {
        var opt = parts[j];
        if (opt.charAt(0) === '*') {
          opt = opt.slice(1).trim();
          if (opt) correct = opt;
        }
        if (opt) options.push(opt.slice(0, 200));
      }
      if (options.length >= 2) {
        var entry = { type: 'mc', prompt: prompt, options: options, points: 1 };
        if (correct) entry.correct = correct;
        items.push(entry);
      } else {
        items.push({ type: 'short', prompt: prompt, points: 1 });
      }
    }
    return items;
  }

  function parseFormDraftHash(hashStr) {
    var raw = String(hashStr || '').replace(/^#/, '');
    if (!raw || raw.indexOf('form-lines=') < 0) return null;
    try {
      var params = new URLSearchParams(raw);
      var title = cleanPipeText(params.get('form-title') || 'Packets Quick Check', 120) || 'Packets Quick Check';
      var linesText = String(params.get('form-lines') || '').trim().slice(0, 12000);
      if (!linesText) return null;
      var items = parseFormLines(linesText);
      if (!items.length) return null;
      return { title: title, text: linesText, items: items };
    } catch (_) {
      return null;
    }
  }

  function escHtml(v) {
    var _h = typeof window !== 'undefined' && window.AlloPacketStudioHelpers;
    if (_h && typeof _h.escHtml === 'function') return _h.escHtml(v);
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function summarizeFormDraft(text) {
    var items = parseFormLines(text);
    var mcCount = 0;
    var shortCount = 0;
    var autoGradedCount = 0;
    var missingKeyLines = [];
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      if (it.type === 'mc') {
        mcCount += 1;
        if (it.correct) autoGradedCount += 1;
        else missingKeyLines.push(i + 1);
      } else {
        shortCount += 1;
      }
    }
    var message = '';
    if (!items.length) {
      message = 'Enter one question per line above (or import from a saved Packet .html).';
    } else {
      var parts = [];
      if (mcCount) parts.push(mcCount + ' multiple-choice (' + autoGradedCount + ' auto-graded)');
      if (shortCount) parts.push(shortCount + ' short-answer');
      message = items.length + ' question' + (items.length === 1 ? '' : 's') + ' ready: ' + parts.join(', ') + '.';
      if (missingKeyLines.length) {
        message += ' Tip: mark the right choice with a leading * on question' + (missingKeyLines.length === 1 ? ' #' : 's #') + missingKeyLines.join(', #') + ' for auto-grading.';
      }
    }
    return {
      total: items.length,
      mcCount: mcCount,
      shortCount: shortCount,
      autoGradedCount: autoGradedCount,
      missingKeyLines: missingKeyLines,
      message: message
    };
  }

  function buildPrintableFormQuizHtml(title, items, opts) {
    var list = Array.isArray(items) ? items : parseFormLines(items);
    var safeTitle = cleanPipeText(title || 'Packets Quick Check', 120) || 'Packets Quick Check';
    var d = (opts && opts.now instanceof Date) ? opts.now : new Date();
    var isoDate = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    var letters = 'ABCDEFGHIJKL';

    var studentRows = list.map(function (it, idx) {
      if (it.type === 'mc' && Array.isArray(it.options)) {
        var optsHtml = it.options.map(function (opt, oi) {
          var letter = letters.charAt(oi) || String(oi + 1);
          return '<li class="opt"><span class="chk">&#9744;</span> <strong>' + letter + '.</strong> ' + escHtml(opt) + '</li>';
        }).join('');
        return '<li class="q-item"><p class="q-prompt"><strong>' + (idx + 1) + '.</strong> ' + escHtml(it.prompt) + '</p><ul class="opts">' + optsHtml + '</ul></li>';
      }
      return '<li class="q-item"><p class="q-prompt"><strong>' + (idx + 1) + '.</strong> ' + escHtml(it.prompt) + '</p><div class="line"></div><div class="line"></div></li>';
    }).join('\n');

    var keyRows = list.map(function (it, idx) {
      var ansText = 'Teacher review (short answer)';
      if (it.type === 'mc' && Array.isArray(it.options)) {
        if (it.correct) {
          var ci = it.options.indexOf(it.correct);
          var l = ci >= 0 ? (letters.charAt(ci) + '. ') : '';
          ansText = l + it.correct;
        } else {
          ansText = 'No * answer key marked';
        }
      }
      return '<tr><td class="num">' + (idx + 1) + '</td><td>' + escHtml(it.prompt) + '</td><td><strong>' + escHtml(ansText) + '</strong></td></tr>';
    }).join('\n');

    return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\'; img-src \'none\'; connect-src \'none\'; form-action \'none\'; base-uri \'none\'; object-src \'none\'">\n' +
      '<meta name="referrer" content="no-referrer">\n' +
      '<title>' + escHtml(safeTitle) + ' — Printable Paper Quiz &amp; Key</title>\n' +
      '<style>@page{size:letter;margin:14mm}body{font-family:system-ui,-apple-system,Segoe UI,sans-serif;color:#111;margin:18px auto;max-width:760px;line-height:1.45}' +
      'h1{font-size:1.35rem;margin:0 0 6px}h2{font-size:1.15rem;margin:0 0 8px}.meta{font-size:.92rem;color:#333;margin:0 0 14px}' +
      'ol.q-list{list-style:none;padding:0;margin:0}.q-item{margin:0 0 14px;page-break-inside:avoid}.q-prompt{margin:0 0 6px}' +
      'ul.opts{list-style:none;padding:0 0 0 18px;margin:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(14rem,1fr));gap:4px 12px}' +
      '.opt{margin:2px 0}.chk{font-size:1.05em}.line{border-bottom:1.5px solid #555;height:24px;margin:4px 0 4px 18px}' +
      '.key-page{page-break-before:always;margin-top:24px;padding-top:14px;border-top:2px dashed #666}' +
      'table{width:100%;border-collapse:collapse}th,td{border:1px solid #333;padding:6px 8px;text-align:left;vertical-align:top;font-size:.9rem}' +
      'th{background:#eef3f1}.num{width:2.5rem;text-align:center;font-weight:700}@media print{body{margin:0}.key-page{border-top:none}}</style>\n' +
      '</head>\n<body>\n' +
      '<h1>' + escHtml(safeTitle) + '</h1>\n' +
      '<p class="meta"><strong>Code name:</strong> ________________________ &nbsp;&nbsp; <strong>Date:</strong> ____________ &nbsp;&nbsp; <strong>Items:</strong> ' + list.length + '</p>\n' +
      '<ol class="q-list">\n' + studentRows + '\n</ol>\n' +
      '<p class="meta">AlloFlow Packets · Offline printable paper backup · Zero AI · Zero scripts · Code names only.</p>\n' +
      '<section class="key-page">\n' +
      '<h2>Teacher Answer Key — ' + escHtml(safeTitle) + '</h2>\n' +
      '<p class="meta">Generated ' + escHtml(isoDate) + ' · Tear or print page 1 only for students.</p>\n' +
      '<table><thead><tr><th class="num">#</th><th>Question</th><th>Answer</th></tr></thead><tbody>\n' +
      keyRows + '\n</tbody></table>\n' +
      '</section>\n' +
      '</body>\n</html>\n';
  }

  function utf8Bytes(str) {
    if (typeof TextEncoder === 'function') return new TextEncoder().encode(String(str || ''));
    var s = unescape(encodeURIComponent(String(str || '')));
    var out = new Uint8Array(s.length);
    for (var i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
    return out;
  }

  function safeJsonForScriptTag(obj) {
    return JSON.stringify(obj)
      .replace(/</g, '\\u003c')
      .replace(/>/g, '\\u003e')
      .replace(/&/g, '\\u0026')
      .replace(/\u2028/g, '\\u2028')
      .replace(/\u2029/g, '\\u2029');
  }

  function buildOfflineStudentQuizHtml(title, items, opts) {
    var o = opts || {};
    var list = Array.isArray(items) ? items : parseFormLines(items);
    var safeTitle = cleanPipeText(title || 'Packets Quick Check', 120) || 'Packets Quick Check';
    var packetId = 'exit-ticket-' + (safeTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'quiz');
    var payload = {
      lessonId: packetId,
      revision: '1',
      title: safeTitle,
      mode: 'practice',
      form: 'offline-quiz',
      blocks: [{
        activity: 'exit_ticket',
        items: list.slice(0, 60).map(function (it, idx) {
          var row = {
            n: idx + 1,
            type: it.type === 'mc' ? 'mc' : 'short',
            prompt: cleanPipeText(it.prompt || '', 500)
          };
          if (it.type === 'mc' && Array.isArray(it.options) && it.options.length) {
            row.choices = it.options.slice(0, 12).map(function (opt) { return cleanPipeText(opt, 200); });
          }
          if (it.correct) row.answer = cleanPipeText(it.correct, 200);
          return row;
        })
      }]
    };

    var scriptBody = [
      '(function(){',
      '"use strict";',
      'var lesson=' + safeJsonForScriptTag(payload) + ';',
      'var labels={};',
      'var list=(lesson.blocks&&lesson.blocks[0]&&Array.isArray(lesson.blocks[0].items))?lesson.blocks[0].items:[];',
      'var startedAt=Date.now();',
      'var tries=0;',
      'var firstCorrect={};',
      'var app=document.getElementById("app");',
      'if(!app)return;',
      'app.replaceChildren();',
      'var h1=document.createElement("h1");h1.textContent=lesson.title||"Packets Quick Check";app.appendChild(h1);',
      'var meta=document.createElement("p");meta.className="meta";meta.textContent="Offline self-grading quick check · Zero AI · Zero account · Zero network.";app.appendChild(meta);',
      'var lf=document.createElement("div");lf.className="field";',
      'var ll=document.createElement("label");ll.setAttribute("for","q-learner");ll.textContent="Your code name (do not type your real name)";',
      'var li=document.createElement("input");li.type="text";li.id="q-learner";li.maxLength=40;li.autocomplete="off";li.spellcheck=false;li.placeholder="e.g., BlueFox";',
      'lf.appendChild(ll);lf.appendChild(li);app.appendChild(lf);',
      'var host=document.createElement("div");host.id="q-list";app.appendChild(host);',
      'var act=document.createElement("div");act.className="actions";',
      'var chkBtn=document.createElement("button");chkBtn.type="button";chkBtn.className="btn btn-primary";chkBtn.id="q-check";chkBtn.textContent="Check my answers";',
      'var saveBtn=document.createElement("button");saveBtn.type="button";saveBtn.className="btn";saveBtn.id="q-save";saveBtn.disabled=true;saveBtn.textContent="Save my results (.csv)";',
      'act.appendChild(chkBtn);act.appendChild(saveBtn);app.appendChild(act);',
      'var statusEl=document.createElement("p");statusEl.id="q-status";statusEl.className="meta";statusEl.setAttribute("role","status");statusEl.setAttribute("aria-live","polite");app.appendChild(statusEl);',
      'var letters="ABCDEFGHIJKL";',
      'function pad2(n){return String(n).padStart(2,"0");}',
      'function isoLocal(ms){var d=new Date(ms);return d.getFullYear()+"-"+pad2(d.getMonth()+1)+"-"+pad2(d.getDate())+"T"+pad2(d.getHours())+":"+pad2(d.getMinutes())+":"+pad2(d.getSeconds());}',
      'function csvCell(v){var s=String(v==null?"":v);if(/^[ \\t\\r\\n]*[=+\\-@|]/.test(s))s="\'"+s;if(/[",\\r\\n]/.test(s))return "\\""+s.replace(/"/g,"\\"\\"")+"\\"";return s;}',
      'var controls=[];',
      'list.forEach(function(it,idx){',
      '  var card=document.createElement("article");card.className="q-card";',
      '  var p=document.createElement("p");p.className="q-prompt";',
      '  var num=document.createElement("strong");num.textContent=(idx+1)+". ";p.appendChild(num);',
      '  p.appendChild(document.createTextNode(it.prompt));card.appendChild(p);',
      '  var fb=document.createElement("p");fb.className="q-fb";fb.hidden=true;',
      '  var getter;',
      '  if(it.type==="mc"&&it.choices&&it.choices.length){',
      '    var grp=document.createElement("div");grp.className="q-opts";grp.setAttribute("role","radiogroup");grp.setAttribute("aria-label","Question "+(idx+1)+": "+it.prompt);',
      '    var name="q_"+idx;',
      '    it.choices.forEach(function(opt,oi){',
      '      var lbl=document.createElement("label");lbl.className="q-opt";',
      '      var inp=document.createElement("input");inp.type="radio";inp.name=name;inp.value=opt;',
      '      var sp=document.createElement("span");sp.textContent=(letters.charAt(oi)||String(oi+1))+". "+opt;',
      '      lbl.appendChild(inp);lbl.appendChild(sp);grp.appendChild(lbl);',
      '    });',
      '    card.appendChild(grp);',
      '    getter=function(){var ch=grp.querySelector("input:checked");return ch?ch.value:"";};',
      '  }else{',
      '    var inp=document.createElement("input");inp.type="text";inp.className="q-text";inp.maxLength=240;inp.placeholder="Type your answer";inp.setAttribute("aria-label","Question "+(idx+1)+": "+it.prompt);',
      '    card.appendChild(inp);',
      '    getter=function(){return String(inp.value||"").trim();};',
      '  }',
      '  card.appendChild(fb);host.appendChild(card);',
      '  controls.push({item:it,getValue:getter,fb:fb});',
      '});',
      'function evaluate(){',
      '  tries+=1;',
      '  var scored=0,right=0,answered=0;',
      '  controls.forEach(function(c,idx){',
      '    var val=c.getValue();',
      '    if(val)answered+=1;',
      '    if(c.item.type==="mc"&&c.item.answer){',
      '      scored+=1;',
      '      var ok=val===c.item.answer;',
      '      if(ok)right+=1;',
      '      if(tries===1)firstCorrect[idx]=ok;',
      '      c.fb.hidden=false;',
      '      c.fb.className="q-fb "+(ok?"q-ok":"q-miss");',
      '      c.fb.textContent=ok?"Correct!":(val?"Not quite — try again or review with your teacher.":"Choose an answer above.");',
      '    }else{',
      '      if(tries===1)firstCorrect[idx]=!!val;',
      '      c.fb.hidden=false;',
      '      c.fb.className="q-fb q-note";',
      '      c.fb.textContent=val?"Response recorded for teacher review.":"Type a short response above.";',
      '    }',
      '  });',
      '  statusEl.textContent=scored?("Checked: "+right+" of "+scored+" auto-graded question(s) right ("+answered+" of "+list.length+" answered)."):("Recorded "+answered+" of "+list.length+" response(s).");',
      '  saveBtn.disabled=false;',
      '}',
      'function buildCsv(){',
      '  var now=Date.now();',
      '  var rawCode=String(li.value||"");',
      '  var code=(function(t){try{return t.normalize("NFC").replace(new RegExp("[^\\\\p{L}\\\\p{M}\\\\p{N} ._-]+","gu"),"").replace(/\\s+/g," ").trim().slice(0,40).trim();}catch(_){return t.replace(/[^\\w .-]+/g,"").replace(/\\s+/g," ").trim().slice(0,40).trim();}})(rawCode)||"Student";',
      '  var dur=Math.max(1,Math.round((now-startedAt)/1000));',
      '  var sid="quiz-"+String(now).slice(-8);',
      '  var hdr=["format","session_id","packet_id","packet_version","form","mode","learner","started_local","finished_local","duration_s","item_n","item_id","activity","activity_title","scored","word","target","responses","correct","first_try","tries","time_ms","supports","flag"];',
      '  var rows=[hdr.join(",")];',
      '  controls.forEach(function(c,idx){',
      '    var val=c.getValue();',
      '    var isScored=c.item.type==="mc"&&!!c.item.answer;',
      '    var ok=isScored?(val===c.item.answer):!!val;',
      '    rows.push(["alloflow-packet-result/1",sid,lesson.lessonId||"exit-ticket","1","offline-quiz","practice",code,isoLocal(startedAt),isoLocal(now),dur,idx+1,"exit_ticket-"+pad2(idx+1),"exit_ticket","Quick Check",isScored?"1":"0",c.item.prompt.slice(0,80),c.item.answer||"",val,ok?"1":"0",firstCorrect[idx]?"1":"0",String(Math.max(1,tries)),String(Math.round((dur*1000)/Math.max(1,controls.length))),"offline_quiz",ok?"":"review"].map(csvCell).join(","));',
      '  });',
      '  return {code:code,csv:"\\ufeff"+rows.join("\\r\\n")+"\\r\\n"};',
      '}',
      'chkBtn.addEventListener("click",evaluate);',
      'saveBtn.addEventListener("click",function(){',
      '  if(tries===0)evaluate();',
      '  var out=buildCsv();',
      '  var blob=new Blob([out.csv],{type:"text/csv;charset=utf-8"});',
      '  var url=URL.createObjectURL(blob);',
      '  var safeFile=out.code.replace(/[^A-Za-z0-9._-]+/g,"-").replace(/^-+|-+$/g,"")||"Student";',
      '  var a=document.createElement("a");a.href=url;a.download="Packets-quiz-"+safeFile+"-"+isoLocal(Date.now()).slice(0,10)+".csv";a.hidden=true;',
      '  var okD=false;try{document.body.appendChild(a);a.click();okD=true;}finally{if(a.parentNode)a.parentNode.removeChild(a);setTimeout(function(){try{URL.revokeObjectURL(url);}catch(_){}},okD?10000:0);}',
      '  if(okD)statusEl.textContent="Saved CSV results for "+out.code+". Turn in that file to your teacher.";',
      '});',
      '})();'
    ].join('\n');

    var core = o.verifyCore || (root && root.AlloPacketVerify);
    var hashB64 = '';
    var hashHex = '';
    if (core && typeof core.sha256 === 'function') {
      var digest = core.sha256(utf8Bytes(scriptBody));
      if (digest && digest.base64) hashB64 = digest.base64;
      if (digest && digest.hex) hashHex = digest.hex;
    }
    var scriptSrc = hashB64 ? ("'sha256-" + hashB64 + "'") : "'none'";
    var csp = "default-src 'none'; script-src " + scriptSrc + "; style-src 'unsafe-inline'; img-src 'none'; connect-src 'none'; form-action 'none'; base-uri 'none'";
    var manifest = {
      kind: 'alloflow-packet-manifest',
      version: 1,
      packet: {
        id: packetId,
        version: '1',
        mode: 'practice',
        title: safeTitle
      },
      csp: csp,
      scriptSha256: hashHex
    };

    return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n' +
      '<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
      '<meta http-equiv="Content-Security-Policy" content="' + csp + '">\n' +
      '<meta name="referrer" content="no-referrer">\n' +
      '<title>' + escHtml(safeTitle) + ' — Offline Student Quiz</title>\n' +
      '<style>body{font-family:system-ui,-apple-system,Segoe UI,sans-serif;color:#111;background:#f8faf9;margin:0;padding:18px;line-height:1.45}' +
      'main{max-width:740px;margin:0 auto;background:#fff;border:2px solid #c6d6d0;border-radius:16px;padding:22px}' +
      'h1{margin:0 0 6px;font-size:1.45rem;color:#124e45}.meta{margin:0 0 14px;font-size:.9rem;color:#333}' +
      '.field{margin:0 0 16px}.field label{display:block;font-weight:700;margin-bottom:4px}' +
      '.field input,.q-text{width:100%;max-width:28rem;padding:10px 12px;border:1.5px solid #64748b;border-radius:10px;font:inherit}' +
      '.q-card{border:1.5px solid #c6d6d0;border-radius:12px;padding:14px;margin:0 0 12px;background:#fcfdfd}' +
      '.q-prompt{margin:0 0 8px;font-size:1.05rem}.q-opts{display:grid;gap:6px}' +
      '.q-opt{display:flex;align-items:center;gap:8px;min-height:42px;padding:6px 10px;border:1.5px solid #cbd5e1;border-radius:10px;cursor:pointer;background:#fff}' +
      '.q-fb{margin:8px 0 0;font-weight:700;font-size:.92rem}.q-ok{color:#065f46}.q-miss{color:#991b1b}.q-note{color:#1e3a8a}' +
      '.actions{display:flex;flex-wrap:wrap;gap:10px;margin-top:16px}' +
      '.btn{min-height:44px;padding:10px 16px;border-radius:10px;border:2px solid #124e45;background:#fff;color:#124e45;font:inherit;font-weight:700;cursor:pointer}' +
      '.btn-primary{background:#124e45;color:#fff}.btn:disabled{opacity:.5;cursor:not-allowed}' +
      '.btn:focus-visible,.q-opt:has(input:focus-visible){outline:3px solid #124e45;outline-offset:2px}' +
      '@media (forced-colors:active){main,.q-card,.q-opt,.btn{border:2px solid CanvasText}}</style>\n' +
      '</head>\n<body>\n<main id="app"><p>Open this file in a web browser to take this offline quick check.</p></main>\n' +
      '<script type="application/json" id="packet-manifest">' + safeJsonForScriptTag(manifest) + '</script>\n' +
      '<script>' + scriptBody + '</script>\n' +
      '</body>\n</html>\n';
  }

  function cleanPipeText(str, maxLen) {
    return String(str == null ? '' : str)
      .replace(/\|/g, ' - ')
      .replace(/[\r\n\t]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, maxLen || 300);
  }

  function choiceLabelOf(ch) {
    if (typeof ch === 'string' || typeof ch === 'number') return cleanPipeText(ch, 180);
    if (ch && typeof ch === 'object') {
      return cleanPipeText(ch.label || ch.text || ch.word || ch.value || ch.meaning || '', 180);
    }
    return '';
  }

  function choiceValueOf(ch) {
    if (typeof ch === 'string' || typeof ch === 'number') return cleanPipeText(ch, 180);
    if (ch && typeof ch === 'object') {
      return cleanPipeText(ch.value != null ? ch.value : (ch.id != null ? ch.id : (ch.label || ch.text || ch.word || '')), 180);
    }
    return '';
  }

  function extractFormFromPacket(htmlText, verifyCore) {
    var core = verifyCore || (root && root.AlloPacketVerify);
    if (!core || typeof core.readParts !== 'function') {
      return { ok: false, error: 'Packet reader helper is unavailable on this page.' };
    }
    var parsed = core.readParts(String(htmlText || ''));
    if (!parsed || !parsed.ok || !parsed.lesson || !Array.isArray(parsed.lesson.blocks)) {
      return { ok: false, error: 'That file does not look like a saved offline Packets HTML file.' };
    }
    var lesson = parsed.lesson;
    var title = cleanPipeText(lesson.title || lesson.lessonTitle || 'Packets Quick Check', 120) || 'Packets Quick Check';
    var lines = [];
    var seen = Object.create(null);
    var skipped = 0;

    function pushLine(line) {
      if (!line || lines.length >= 60) return;
      var k = line.toLowerCase();
      if (seen[k]) return;
      seen[k] = true;
      lines.push(line);
    }

    function formatMcLine(prompt, rawChoices, answer) {
      var p = cleanPipeText(prompt, 400);
      if (!p) return '';
      var opts = [];
      var ansClean = cleanPipeText(answer, 180).toLowerCase();
      var matched = false;
      for (var i = 0; i < rawChoices.length && opts.length < 10; i++) {
        var c = rawChoices[i];
        var lbl = choiceLabelOf(c);
        var val = choiceValueOf(c);
        if (!lbl) continue;
        var isRight = (c && typeof c === 'object' && (c.correct === true || c.isCorrect === true)) ||
          (ansClean && (lbl.toLowerCase() === ansClean || val.toLowerCase() === ansClean));
        if (isRight && !matched) {
          matched = true;
          opts.push('*' + lbl);
        } else {
          opts.push(lbl);
        }
      }
      if (opts.length >= 2) return p + ' | ' + opts.join(' | ');
      return p;
    }

    for (var b = 0; b < lesson.blocks.length && lines.length < 60; b++) {
      var block = lesson.blocks[b];
      if (!block || !Array.isArray(block.items)) continue;
      var act = String(block.activity || '');
      for (var i = 0; i < block.items.length && lines.length < 60; i++) {
        var it = block.items[i];
        if (!it || typeof it !== 'object') { skipped++; continue; }
        // Maze reading blanks
        if (Array.isArray(it.blanks) && it.blanks.length) {
          for (var j = 0; j < it.blanks.length && lines.length < 60; j++) {
            var bl = it.blanks[j];
            if (!bl || !Array.isArray(bl.choices) || bl.choices.length < 2) { skipped++; continue; }
            var ctx = cleanPipeText(bl.sentence || bl.context || ('Blank ' + (j + 1) + ' in ' + title), 360);
            var ans = bl.correct != null ? bl.correct : (bl.answer != null ? bl.answer : bl.target);
            pushLine(formatMcLine(ctx, bl.choices, ans));
          }
          continue;
        }
        var rawChoices = Array.isArray(it.choices) ? it.choices
          : (Array.isArray(it.options) ? it.options : null);
        var ansVal = it.answer != null ? it.answer
          : (it.correct != null ? it.correct : (it.target != null ? it.target : ''));
        if (rawChoices && rawChoices.length >= 2) {
          var q = it.prompt || it.question || it.sentence || it.clue || it.stem || '';
          if (!q && act === 'vocab_meaning' && it.word) q = 'What does "' + it.word + '" mean?';
          else if (!q && act === 'vocab_word' && it.meaning) q = 'Which word matches: ' + it.meaning;
          else if (!q && act === 'vocab_blank' && it.sentence) q = it.sentence;
          else if (!q && it.word) q = 'Choose the match for "' + it.word + '"';
          var line = formatMcLine(q, rawChoices, ansVal);
          if (line) pushLine(line);
          else skipped++;
          continue;
        }
        if (/^math_/.test(act) && (it.word || it.prompt || it.problem)) {
          var expr = cleanPipeText(it.word || it.prompt || it.problem, 200);
          if (expr) pushLine('Solve: ' + expr);
          else skipped++;
          continue;
        }
        if (it.prompt || it.question) {
          pushLine(cleanPipeText(it.prompt || it.question, 400));
          continue;
        }
        skipped++;
      }
    }
    if (!lines.length) {
      return { ok: false, error: 'No quiz questions or math items were found inside that packet.' };
    }
    return { ok: true, title: title, lines: lines, skipped: skipped, text: lines.join('\n') };
  }

  function mimeForFile(file) {
    var name = String((file && file.name) || '');
    var ext = name.indexOf('.') >= 0 ? name.split('.').pop().toLowerCase() : '';
    if (ext && Object.prototype.hasOwnProperty.call(MIME_BY_EXT, ext)) return MIME_BY_EXT[ext];
    var raw = String((file && file.type) || '').toLowerCase().split(';')[0].trim();
    return raw || 'application/octet-stream';
  }

  function bytesToBase64(bytes) {
    var bin = '';
    var chunk = 0x8000;
    for (var i = 0; i < bytes.length; i += chunk) {
      bin += String.fromCharCode.apply(null, bytes.subarray(i, Math.min(bytes.length, i + chunk)));
    }
    return btoa(bin);
  }

  async function postJson(fetchImpl, url, body) {
    var res = await fetchImpl(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      redirect: 'follow',
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      body: JSON.stringify(body)
    });
    if (!res.ok) throw new Error('Could not reach the Class Mailbox (HTTP ' + res.status + ').');
    var data = await res.json();
    if (!data || typeof data !== 'object') throw new Error('Unexpected response from Class Mailbox.');
    return data;
  }

  async function collectReadinessReport(doc, win, sessionInfo) {
    var d = doc || (typeof document !== 'undefined' ? document : null);
    var w = win || (typeof window !== 'undefined' ? window : {});
    var loc = (w && w.location) || {};
    var protocol = String(loc.protocol || '');
    var origin = String(loc.origin || '');
    var host = String(loc.hostname || '').toLowerCase();
    var isSecureOrigin = protocol === 'https:' ||
      (protocol === 'http:' && (host === 'localhost' || host === '127.0.0.1' || host === '[::1]'));
    var domainLock = allowedMailboxDomain(d);
    var cspMeta = d && typeof d.querySelector === 'function'
      ? d.querySelector('meta[http-equiv="Content-Security-Policy"]') : null;
    var csp = cspMeta ? String(cspMeta.getAttribute('content') || '') : '';
    var connectMatch = /connect-src\s+([^;]+)/i.exec(csp);
    var connectSrc = connectMatch ? connectMatch[1].trim() : '(not declared)';

    var hasFolderPicker = !!(w && typeof w.showDirectoryPicker === 'function');
    var hasWebCrypto = !!(w && w.crypto && w.crypto.subtle && typeof w.crypto.subtle.digest === 'function');
    var hasServiceWorker = !!(w && w.navigator && 'serviceWorker' in w.navigator);
    var swControlled = !!(hasServiceWorker && w.navigator.serviceWorker && w.navigator.serviceWorker.controller);

    var storageText = 'Not reported by this browser';
    var storageStatus = 'info';
    try {
      if (w && w.navigator && w.navigator.storage && typeof w.navigator.storage.estimate === 'function') {
        var est = await w.navigator.storage.estimate();
        if (est && typeof est.quota === 'number' && est.quota > 0) {
          var quotaMb = Math.round(est.quota / (1024 * 1024));
          var usedMb = Math.round((Number(est.usage) || 0) / (1024 * 1024));
          storageText = usedMb + ' MB used of ~' + (quotaMb >= 1024 ? ((quotaMb / 1024).toFixed(1) + ' GB') : (quotaMb + ' MB')) + ' available';
          storageStatus = quotaMb >= 50 ? 'ready' : 'warn';
        }
      }
    } catch (_) {
      storageText = 'Unavailable in this browser context';
      storageStatus = 'info';
    }

    var classroomCfg = w && w.ALLOFLOW_CLASSROOM_IMPORT_CONFIG;
    var classroomStatus = 'info';
    var classroomDetail = 'Not baked into this page (teachers can still load a local district JSON in Classroom Import)';
    if (classroomCfg && typeof classroomCfg === 'object' && classroomCfg.enabled === true && classroomCfg.clientId) {
      var origins = Array.isArray(classroomCfg.allowedOrigins) ? classroomCfg.allowedOrigins : [];
      var originOk = !!(origin && origins.indexOf(origin) >= 0);
      classroomStatus = originOk ? 'ready' : 'warn';
      classroomDetail = originOk
        ? 'Configured for this origin (Google Classroom OAuth ready)'
        : 'Configured, but current origin is not in allowedOrigins';
    }

    var mbStatus = 'info';
    var mbDetail = 'Not connected in this tab yet';
    if (sessionInfo && sessionInfo.connected) {
      var caps = sessionInfo.caps || {};
      var wsDom = sessionInfo.workspaceDomain ? ('Workspace domain: ' + sessionInfo.workspaceDomain) : 'Personal Google account deployment';
      mbStatus = 'ready';
      mbDetail = 'Connected (' + wsDom + (caps.version ? (', v' + caps.version) : '') +
        (caps.deliver ? ', Drive/Docs/Sheets' : '') + (caps.forms ? ', Forms' : '') + ')';
    }

    var checks = [
      {
        id: 'origin',
        label: 'Hosting transport',
        status: isSecureOrigin ? 'ready' : 'warn',
        detail: isSecureOrigin
          ? ('Secure origin (' + (origin || protocol) + ') — OAuth popups, WebCrypto, and offline cache supported')
          : ('Opened from ' + (protocol || 'unknown') + ' — offline HTML files work, but Google Classroom OAuth and Service Workers require HTTPS or localhost')
      },
      {
        id: 'domain_lock',
        label: 'District mailbox domain lock',
        status: domainLock ? 'ready' : 'info',
        detail: domainLock
          ? ('Locked to Workspace domain ' + domainLock + ' (other domains and personal /macros/s/ URLs blocked)')
          : 'Open (accepts both personal /macros/s/ and Workspace /a/macros/<domain>/s/ Class Mailboxes)'
      },
      {
        id: 'mailbox',
        label: 'Class Mailbox connection',
        status: mbStatus,
        detail: mbDetail
      },
      {
        id: 'classroom_oauth',
        label: 'Google Classroom OAuth',
        status: classroomStatus,
        detail: classroomDetail
      },
      {
        id: 'folder_picker',
        label: 'Folder picker API (showDirectoryPicker)',
        status: hasFolderPicker ? 'ready' : 'info',
        detail: hasFolderPicker
          ? 'Supported — 1-click folder open, batch Drive upload, Results folder, and IT batch audit active'
          : 'Not available in this browser — standard multi-file selection fallback active'
      },
      {
        id: 'webcrypto',
        label: 'WebCrypto (Sealed QR & passphrase locks)',
        status: hasWebCrypto ? 'ready' : 'warn',
        detail: hasWebCrypto
          ? 'Available (subtle crypto ready for Sealed QR and locked class files)'
          : 'Unavailable on this context — use HTTPS or localhost for Sealed QR and locked class files'
      },
      {
        id: 'storage',
        label: 'Offline browser storage',
        status: storageStatus,
        detail: storageText
      },
      {
        id: 'service_worker',
        label: 'Offline cache (Service Worker)',
        status: hasServiceWorker ? (swControlled ? 'ready' : 'info') : 'info',
        detail: hasServiceWorker
          ? (swControlled ? 'Supported and controlling this page' : 'Supported by browser (not currently controlling this page)')
          : 'Unavailable in this browser or origin'
      },
      {
        id: 'csp',
        label: 'Active Content-Security-Policy (connect-src)',
        status: connectSrc !== '(not declared)' ? 'ready' : 'warn',
        detail: connectSrc
      }
    ];

    return {
      generatedAt: new Date().toISOString(),
      origin: origin || protocol || 'unknown',
      domainLock: domainLock || '',
      checks: checks
    };
  }

  function formatReadinessText(report) {
    if (!report || !Array.isArray(report.checks)) return '';
    var badge = { ready: '[OK]', warn: '[CHECK]', info: '[INFO]' };
    var lines = [
      'AlloFlow Packets — District & Device Readiness Report',
      'Generated: ' + String(report.generatedAt || ''),
      'Origin: ' + String(report.origin || 'unknown'),
      'Privacy note: Local diagnostic only. Contains zero student data, zero admin tokens, and zero secrets.',
      ''
    ];
    for (var i = 0; i < report.checks.length; i++) {
      var c = report.checks[i];
      lines.push((badge[c.status] || '[INFO]') + ' ' + c.label + ': ' + c.detail);
    }
    return lines.join('\n') + '\n';
  }

  function copyTextViaTextarea(doc, text) {
    if (!doc || !doc.body || typeof doc.execCommand !== 'function') return false;
    var ta = doc.createElement('textarea');
    ta.value = String(text == null ? '' : text);
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    ta.style.top = '0';
    ta.style.opacity = '0';
    var prev = doc.activeElement;
    doc.body.appendChild(ta);
    var ok = false;
    try {
      ta.focus();
      ta.select();
      if (typeof ta.setSelectionRange === 'function') ta.setSelectionRange(0, ta.value.length);
      ok = !!doc.execCommand('copy');
    } catch (_) {
      ok = false;
    } finally {
      if (ta.parentNode) ta.parentNode.removeChild(ta);
      if (prev && typeof prev.focus === 'function') {
        try { prev.focus(); } catch (_) {}
      }
    }
    return ok;
  }

  function copyTextOffline(doc, win, text, onOk, onFail) {
    var payload = String(text == null ? '' : text);
    var fallback = function () {
      if (copyTextViaTextarea(doc, payload)) {
        if (typeof onOk === 'function') onOk();
      } else if (typeof onFail === 'function') {
        onFail();
      }
    };
    var _h = win && win.AlloPacketStudioHelpers;
    if (_h && typeof _h.copyTextSafe === 'function') {
      _h.copyTextSafe(payload, doc, win, { onOk: onOk, onFail: onFail });
      return;
    }
    if (win && win.navigator && win.navigator.clipboard && typeof win.navigator.clipboard.writeText === 'function') {
      try {
        var p = win.navigator.clipboard.writeText(payload);
        if (p && typeof p.then === 'function') {
          p.then(function () { if (typeof onOk === 'function') onOk(); }, fallback);
          return;
        }
      } catch (_) {}
    }
    fallback();
  }

  function mount(doc, win) {
    if (!doc || !doc.getElementById('drive-connect')) return;
    var $ = function (id) { return doc.getElementById(id); };
    var domainLock = allowedMailboxDomain(doc);
    var session = null;
    var queuedFiles = [];
    var cancelRequested = false;
    var sendingBatch = false;

    function showLink(el, url, label) {
      if (!el) return;
      el.replaceChildren();
      if (!url || !/^https:\/\/(?:docs|drive)\.google\.com\//i.test(url)) { el.hidden = true; return; }
      var a = doc.createElement('a');
      a.href = url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.className = 'btn';
      a.textContent = label || 'Open in Google Drive';
      el.appendChild(a);
      el.hidden = false;
    }

    function renderCapabilities(conn) {
      var card = $('drive-cap-card');
      if (!card) return;
      card.replaceChildren();
      if (!conn) { card.hidden = true; return; }
      var caps = Array.isArray(conn.delivery) ? conn.delivery : [];
      var hasForms = caps.indexOf('form') >= 0 || caps.indexOf('forms') >= 0;
      var lines = [
        'Mailbox version: v' + conn.version + ' · Deployment: ' + (conn.workspaceDomain ? 'Google Workspace (' + conn.workspaceDomain + ')' : 'Standard Apps Script (/macros/s/...)'),
        'School domain lock: ' + (domainLock ? 'Locked to ' + domainLock : 'Not locked (any verified script.google.com mailbox)'),
        'Supported targets: ' + (caps.length ? caps.join(', ') : 'drive, doc, slides, sheet') + (hasForms ? '' : ' (add Forms scope in appsscript.json if needed)')
      ];
      lines.forEach(function (txt) {
        var p = doc.createElement('p');
        p.textContent = txt;
        card.appendChild(p);
      });
      card.hidden = false;
    }

    function firstQueuedHtmlFile() {
      for (var i = 0; i < queuedFiles.length; i++) {
        if (queuedFiles[i] && /\.html?$/i.test(String(queuedFiles[i].name || ''))) return queuedFiles[i];
      }
      return null;
    }

    function readFileAsUtf8(file) {
      if (!file) return Promise.resolve('');
      if (typeof file.text === 'function') return file.text();
      if (typeof file.arrayBuffer === 'function') {
        return file.arrayBuffer().then(function (buf) {
          var Dec = win.TextDecoder || (typeof TextDecoder === 'function' ? TextDecoder : null);
          return Dec ? new Dec('utf-8').decode(buf) : '';
        });
      }
      return Promise.resolve('');
    }

    function extractQueuedHtmlToForm(file, silentIfUnsupported) {
      if (!file) return Promise.resolve(false);
      if (Number(file.size) > MAX_BYTES) {
        if (!silentIfUnsupported) $('drive-form-status').textContent = 'That HTML file is over 20 MB.';
        return Promise.resolve(false);
      }
      return readFileAsUtf8(file).then(function (html) {
        var extracted = extractFormFromPacket(html, win.AlloPacketVerify);
        if (!extracted.ok) {
          if (!silentIfUnsupported) $('drive-form-status').textContent = extracted.error || 'Could not read questions from that packet.';
          return false;
        }
        $('form-title').value = extracted.title;
        $('form-items').value = extracted.text;
        updateFormPreview();
        $('drive-form-status').textContent = 'Imported ' + extracted.lines.length + ' question(s) from ' + file.name + '. Review or edit below, then press Create Google Form.';
        return true;
      }, function () {
        if (!silentIfUnsupported) $('drive-form-status').textContent = 'Could not read that HTML file.';
        return false;
      });
    }

    function updateQueueUi() {
      var summary = $('drive-queue-summary');
      var clearBtn = $('drive-clear-queue');
      var sendBtn = $('drive-send-file');
      var extractBtn = $('drive-extract-to-form');
      if (!summary) return;
      if (!queuedFiles.length) {
        summary.textContent = '';
        summary.hidden = true;
        if (clearBtn) clearBtn.hidden = true;
        if (extractBtn) extractBtn.hidden = true;
        if (sendBtn) sendBtn.textContent = 'Send to my Google Drive';
        return;
      }
      var previewNames = queuedFiles.slice(0, 4).map(function (f) { return f.name; }).join(', ');
      var more = queuedFiles.length > 4 ? ' +' + (queuedFiles.length - 4) + ' more' : '';
      summary.textContent = queuedFiles.length === 1
        ? ('Selected: ' + queuedFiles[0].name)
        : (queuedFiles.length + ' files queued: ' + previewNames + more);
      summary.hidden = false;
      if (clearBtn) clearBtn.hidden = false;
      if (extractBtn) extractBtn.hidden = !firstQueuedHtmlFile();
      if (sendBtn) sendBtn.textContent = queuedFiles.length === 1 ? 'Send to my Google Drive' : ('Send ' + queuedFiles.length + ' files to my Google Drive');
    }

    function appendResultRow(name, url, detailText, isError) {
      var list = $('drive-results-list');
      if (!list) return;
      var li = doc.createElement('li');
      var strong = doc.createElement('strong');
      strong.textContent = name;
      li.appendChild(strong);
      li.appendChild(doc.createTextNode(' — ' + detailText + ' '));
      if (!isError && url && /^https:\/\/(?:docs|drive)\.google\.com\//i.test(url)) {
        var a = doc.createElement('a');
        a.href = url;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.textContent = 'Open in Google Drive';
        li.appendChild(a);
      }
      list.appendChild(li);
      list.hidden = false;
    }

    function setConnected(conn) {
      session = conn;
      $('drive-send-section').hidden = !conn;
      if ($('drive-form-section')) $('drive-form-section').hidden = false;
      $('drive-disconnect').hidden = !conn;
      renderCapabilities(conn);
      if (!conn) {
        $('drive-token').value = '';
        showLink($('drive-file-link'), '');
        showLink($('drive-form-link'), '');
        if ($('drive-results-list')) { $('drive-results-list').replaceChildren(); $('drive-results-list').hidden = true; }
      }
      if (typeof refreshReadiness === 'function' && $('readiness-panel') && $('readiness-panel').open) {
        refreshReadiness();
      }
    }

    if ($('drive-pick-folder') && typeof win.showDirectoryPicker === 'function') {
      $('drive-pick-folder').hidden = false;
      $('drive-pick-folder').addEventListener('click', async function () {
        var dir;
        try {
          dir = await win.showDirectoryPicker({ mode: 'read' });
        } catch (err) {
          if (err && err.name === 'AbortError') return;
          $('drive-file-status').textContent = 'Could not open that folder. Use the file picker instead.';
          return;
        }
        var found = [];
        async function walk(handle, depth) {
          if (!handle || depth > 3 || found.length >= MAX_BATCH_FILES) return;
          var iter = typeof handle.values === 'function' ? handle.values() : (typeof handle.entries === 'function' ? handle.entries() : null);
          if (!iter) return;
          for await (var entry of iter) {
            if (found.length >= MAX_BATCH_FILES) break;
            var item = Array.isArray(entry) ? entry[1] : entry;
            if (!item || !item.name || item.name.charAt(0) === '.') continue;
            if (item.kind === 'file' && EXT_RE.test(item.name)) {
              try { found.push(await item.getFile()); } catch (_) {}
            } else if (item.kind === 'directory' && depth < 3) {
              try { await walk(item, depth + 1); } catch (_) {}
            }
          }
        }
        await walk(dir, 0);
        if (!found.length) {
          $('drive-file-status').textContent = 'No supported Packets files (.docx, .pptx, .csv, .xlsx, .html, .pdf, .json) were found in that folder.';
          return;
        }
        queuedFiles = found;
        $('drive-file').value = '';
        if (found.length === 1) $('drive-name').value = found[0].name;
        else $('drive-name').value = '';
        updateQueueUi();
        $('drive-file-status').textContent = 'Ready to send ' + found.length + ' file(s) from folder.';
      });
    }

    $('drive-file').addEventListener('change', function () {
      var list = Array.prototype.slice.call($('drive-file').files || []).slice(0, MAX_BATCH_FILES);
      queuedFiles = list;
      if (list.length === 1) $('drive-name').value = list[0].name;
      else if (list.length > 1) $('drive-name').value = '';
      updateQueueUi();
    });

    if ($('drive-clear-queue')) {
      $('drive-clear-queue').addEventListener('click', function () {
        queuedFiles = [];
        $('drive-file').value = '';
        $('drive-name').value = '';
        updateQueueUi();
        $('drive-file-status').textContent = 'Cleared selected files.';
      });
    }

    if ($('drive-cancel-batch')) {
      $('drive-cancel-batch').addEventListener('click', function () {
        if (sendingBatch) {
          cancelRequested = true;
          $('drive-file-status').textContent = 'Stopping after the current file finishes…';
        }
      });
    }

    $('drive-load-conn').addEventListener('click', function () { $('drive-conn-file').click(); });
    $('drive-conn-file').addEventListener('change', function () {
      var f = $('drive-conn-file').files && $('drive-conn-file').files[0];
      $('drive-conn-file').value = '';
      if (!f) return;
      var _h = win && win.AlloPacketStudioHelpers;
      if (_h && typeof _h.isFileWithinLimit === 'function' ? !_h.isFileWithinLimit(f, 32768) : f.size > 32768) { $('drive-connect-status').textContent = 'Choose a small Class Mailbox connection file (.json).'; return; }
      f.text().then(function (txt) {
        var parsed = parseConnectionFile(txt);
        if (!parsed) { $('drive-connect-status').textContent = 'That file is not a valid Class Mailbox connection file.'; return; }
        if (parsed.adminToken.indexOf('lite1_') === 0) {
          $('drive-connect-status').textContent = 'That connection file is for Mailbox Lite (encrypted live sessions only, zero Google Drive access). Choose a full Class Mailbox connection file for Drive or Forms.';
          return;
        }
        $('drive-endpoint').value = parsed.url;
        $('drive-token').value = parsed.adminToken;
        $('drive-connect-status').textContent = 'Connection details loaded into this tab. Press Connect mailbox to verify.';
      }, function () {
        $('drive-connect-status').textContent = 'Could not read that file.';
      });
    });

    $('drive-disconnect').addEventListener('click', function () {
      setConnected(null);
      $('drive-connect-status').textContent = 'Disconnected. Token cleared from memory.';
    });

    $('drive-connect').addEventListener('click', async function () {
      var v = validateEndpoint($('drive-endpoint').value, domainLock);
      if (!v.ok) { $('drive-connect-status').textContent = v.error; return; }
      var token = String($('drive-token').value || '').trim();
      if (token.indexOf('lite1_') === 0) {
        $('drive-connect-status').textContent = 'That admin token belongs to Mailbox Lite (encrypted live sessions only, zero Google Drive access). Send to Google Drive / Forms requires a full Class Mailbox.';
        return;
      }
      if (!TOKEN_RE.test(token)) {
        $('drive-connect-status').textContent = 'Enter the private admin token from your full Class Mailbox.';
        return;
      }
      $('drive-connect-status').textContent = 'Checking Class Mailbox connection…';
      try {
        var hello = await postJson(win.fetch.bind(win), v.url, { a: 'hello' });
        var helloCheck = classifyMailboxHello(hello);
        if (!helloCheck.ok) {
          $('drive-connect-status').textContent = helloCheck.error;
          return;
        }
        var auth = await postJson(win.fetch.bind(win), v.url, { a: 'auth', admin: token });
        if (!auth.ok || auth.admin !== true) {
          $('drive-connect-status').textContent = 'Check your Class Mailbox address and private admin token.';
          return;
        }
        $('drive-token').value = '';
        setConnected({ url: v.url, admin: token, version: hello.v, workspaceDomain: v.workspaceDomain, delivery: hello.delivery });
        $('drive-connect-status').textContent = 'Connected to your Class Mailbox (v' + hello.v + '). Ready to send files privately to your Google Drive.';
      } catch (err) {
        $('drive-connect-status').textContent = (err && err.message) || 'Could not reach the Class Mailbox.';
      }
    });

    $('drive-send-file').addEventListener('click', async function () {
      if (!session || sendingBatch) return;
      var input = $('drive-file');
      var files = queuedFiles.length ? queuedFiles.slice() : Array.prototype.slice.call((input && input.files) || []);
      if (!files.length) { $('drive-file-status').textContent = 'Choose a file to send first.'; return; }

      var convert = $('drive-convert').value || 'auto';
      var listEl = $('drive-results-list');
      if (listEl) { listEl.replaceChildren(); listEl.hidden = true; }
      showLink($('drive-file-link'), '');

      if (files.length === 1) {
        var file = files[0];
        var _h = win && win.AlloPacketStudioHelpers;
        if (_h && typeof _h.isFileWithinLimit === 'function' ? !_h.isFileWithinLimit(file, MAX_BYTES) : file.size > MAX_BYTES) { $('drive-file-status').textContent = 'This file is over 20 MB. Choose a smaller file.'; return; }
        $('drive-file-status').textContent = 'Sending privately to your Google Drive…';
        try {
          var buf = await file.arrayBuffer();
          var mime = mimeForFile(file);
          var name = String($('drive-name').value || file.name || 'Packets document').trim().slice(0, 120);
          var reply = await postJson(win.fetch.bind(win), session.url, {
            a: 'deliver',
            admin: session.admin,
            name: name,
            mime: mime,
            convert: convert,
            dataB64: bytesToBase64(new Uint8Array(buf))
          });
          if (!reply.ok) {
            $('drive-file-status').textContent = reply.e === 'bad-mime'
              ? 'That file type is not accepted for Google Drive delivery.'
              : (reply.d || 'Could not deliver the file (' + (reply.e || 'error') + ').');
            return;
          }
          $('drive-file-status').textContent = 'Saved "' + (reply.name || name) + '" privately in your Google Drive.' + (reply.converted ? ' Converted to Google format.' : '');
          showLink($('drive-file-link'), reply.url, 'Open in Google Drive');
        } catch (err) {
          $('drive-file-status').textContent = (err && err.message) || 'Could not deliver the file.';
        }
        return;
      }

      // Multi-file sequential batch delivery
      sendingBatch = true;
      cancelRequested = false;
      $('drive-send-file').disabled = true;
      if ($('drive-cancel-batch')) $('drive-cancel-batch').hidden = false;
      var sent = 0, failed = 0;
      for (var i = 0; i < files.length; i++) {
        if (cancelRequested) break;
        var f = files[i];
        var fname = String(f.name || ('Packets-file-' + (i + 1))).trim().slice(0, 120);
        $('drive-file-status').textContent = 'Sending ' + (i + 1) + ' of ' + files.length + ': ' + fname + '…';
        var _hb = win && win.AlloPacketStudioHelpers;
        if (_hb && typeof _hb.isFileWithinLimit === 'function' ? !_hb.isFileWithinLimit(f, MAX_BYTES) : f.size > MAX_BYTES) {
          failed++;
          appendResultRow(fname, '', 'Skipped (over 20 MB limit)', true);
          continue;
        }
        try {
          var fbuf = await f.arrayBuffer();
          var freply = await postJson(win.fetch.bind(win), session.url, {
            a: 'deliver',
            admin: session.admin,
            name: fname,
            mime: mimeForFile(f),
            convert: convert,
            dataB64: bytesToBase64(new Uint8Array(fbuf))
          });
          if (!freply.ok) {
            failed++;
            appendResultRow(fname, '', freply.e === 'bad-mime' ? 'File type not supported' : (freply.d || freply.e || 'Delivery error'), true);
          } else {
            sent++;
            appendResultRow(freply.name || fname, freply.url, freply.converted ? 'Converted in Google Drive' : 'Saved in Google Drive', false);
          }
        } catch (err) {
          failed++;
          appendResultRow(fname, '', (err && err.message) || 'Network error', true);
        }
      }
      sendingBatch = false;
      $('drive-send-file').disabled = false;
      if ($('drive-cancel-batch')) $('drive-cancel-batch').hidden = true;
      $('drive-file-status').textContent = (cancelRequested ? 'Stopped early. ' : 'Batch complete. ') +
        'Sent ' + sent + ' of ' + files.length + ' file(s)' + (failed ? ' (' + failed + ' skipped or failed).' : '.');
    });

    if ($('drive-extract-to-form')) {
      $('drive-extract-to-form').addEventListener('click', function () {
        var htmlFile = firstQueuedHtmlFile();
        if (!htmlFile) return;
        extractQueuedHtmlToForm(htmlFile, false).then(function (ok) {
          if (ok && $('drive-form-section') && typeof $('drive-form-section').scrollIntoView === 'function') {
            $('drive-form-section').scrollIntoView({ block: 'nearest' });
          }
        });
      });
    }

    if ($('form-import-packet') && $('form-packet-file')) {
      $('form-import-packet').addEventListener('click', function () { $('form-packet-file').click(); });
      $('form-packet-file').addEventListener('change', function () {
        var f = $('form-packet-file').files && $('form-packet-file').files[0];
        $('form-packet-file').value = '';
        if (!f) return;
        var _hf = win && win.AlloPacketStudioHelpers;
        if (_hf && typeof _hf.isFileWithinLimit === 'function' ? !_hf.isFileWithinLimit(f, MAX_BYTES) : f.size > MAX_BYTES) { $('drive-form-status').textContent = 'That HTML file is over 20 MB.'; return; }
        f.text().then(function (html) {
          var extracted = extractFormFromPacket(html, win.AlloPacketVerify);
          if (!extracted.ok) {
            $('drive-form-status').textContent = extracted.error || 'Could not read questions from that packet.';
            return;
          }
          $('form-title').value = extracted.title;
          $('form-items').value = extracted.text;
          updateFormPreview();
          $('drive-form-status').textContent = 'Imported ' + extracted.lines.length + ' question(s) from ' + f.name + '. Review or edit below, then press Create Google Form.';
        }, function () {
          $('drive-form-status').textContent = 'Could not read that HTML file.';
        });
      });
    }

    $('drive-send-form').addEventListener('click', async function () {
      if (!session) {
        $('drive-form-status').textContent = 'Connect your Class Mailbox in Step 1 above first, then press Create Google Form.';
        return;
      }
      var title = String($('form-title').value || '').trim().slice(0, 120) || 'Packets Quick Check';
      var rawItems = parseFormLines($('form-items').value);
      if (!rawItems.length) { $('drive-form-status').textContent = 'Enter at least one question line first.'; return; }
      var formB = !!($('form-shuffle') && $('form-shuffle').checked);
      var items = (formB && win.AlloPacketQuizExport && typeof win.AlloPacketQuizExport.shuffleQuizChoices === 'function')
        ? win.AlloPacketQuizExport.shuffleQuizChoices(rawItems, title + '|form-b')
        : rawItems;
      var formTitle = (formB && !/\(form\s*b\)/i.test(title)) ? (title + ' (Form B)') : title;
      $('drive-form-status').textContent = 'Creating Google Form in your Drive…';
      showLink($('drive-form-link'), '');
      try {
        var reply = await postJson(win.fetch.bind(win), session.url, {
          a: 'deliverform',
          admin: session.admin,
          title: formTitle,
          quiz: !!$('form-is-quiz').checked,
          items: items
        });
        if (!reply.ok) {
          $('drive-form-status').textContent = reply.e === 'forms-scope'
            ? 'Your Class Mailbox does not have the optional Forms scope enabled yet. Add https://www.googleapis.com/auth/forms to appsscript.json and redeploy.'
            : (reply.d || 'Could not create the Google Form (' + (reply.e || 'error') + ').');
          return;
        }
        $('drive-form-status').textContent = 'Created Google Form with ' + (reply.items || items.length) + ' item(s) in your Drive.';
        showLink($('drive-form-link'), reply.editUrl || reply.url, 'Open Form editor');
      } catch (err) {
        $('drive-form-status').textContent = (err && err.message) || 'Could not create the Google Form.';
      }
    });

    function updateFormPreview() {
      var hint = $('form-parse-hint');
      var box = $('form-items');
      if (!hint || !box) return;
      hint.textContent = summarizeFormDraft(box.value).message;
    }
    if ($('form-items')) {
      $('form-items').addEventListener('input', updateFormPreview);
      updateFormPreview();
    }
    var formTplSel = $('form-template');
    if (formTplSel && win.AlloPacketQuizExport && Array.isArray(win.AlloPacketQuizExport.STARTER_TEMPLATES)) {
      win.AlloPacketQuizExport.STARTER_TEMPLATES.forEach(function (tpl) {
        var opt = doc.createElement('option');
        opt.value = tpl.id;
        opt.textContent = tpl.label;
        formTplSel.appendChild(opt);
      });
      formTplSel.addEventListener('change', function () {
        var found = win.AlloPacketQuizExport.STARTER_TEMPLATES.find(function (t) { return t.id === formTplSel.value; });
        if (!found) return;
        $('form-title').value = found.title;
        $('form-items').value = found.text;
        updateFormPreview();
        $('drive-form-status').textContent = 'Loaded starter template "' + found.title + '". Edit any question, create a Google Form, or download offline now.';
      });
    }
    if ($('form-import-bank') && $('form-bank-file')) {
      $('form-import-bank').addEventListener('click', function () { $('form-bank-file').click(); });
      $('form-bank-file').addEventListener('change', function () {
        var f = $('form-bank-file').files && $('form-bank-file').files[0];
        $('form-bank-file').value = '';
        if (!f) return;
        readFileAsUtf8(f).then(function (txt) {
          var qe = win.AlloPacketQuizExport;
          if (!qe || typeof qe.parseImportedQuizText !== 'function') {
            $('drive-form-status').textContent = 'CSV / Aiken quiz importer is unavailable on this page.';
            return;
          }
          var got = qe.parseImportedQuizText(txt);
          if (!got.ok) { $('drive-form-status').textContent = got.error; return; }
          if ($('form-title') && !$('form-title').value.trim()) {
            $('form-title').value = String(f.name || 'Imported Quiz').replace(/\.(?:csv|tsv|txt)$/i, '').replace(/[_-]+/g, ' ').trim().slice(0, 120) || 'Imported Quiz';
          }
          $('form-items').value = got.text;
          updateFormPreview();
          $('drive-form-status').textContent = 'Imported ' + got.count + ' question(s) (' + got.format.toUpperCase() + ' format) from ' + f.name + '. Create a Google Form or download offline below.';
        }, function () {
          $('drive-form-status').textContent = 'Could not read that quiz bank file.';
        });
      });
    }
    if ($('form-save-json')) {
      $('form-save-json').addEventListener('click', function () {
        var items = parseFormLines($('form-items') ? $('form-items').value : '');
        if (!items.length) {
          $('drive-form-status').textContent = 'Enter at least one question above before saving a draft.';
          return;
        }
        var qe = win.AlloPacketQuizExport;
        var title = ($('form-title') && $('form-title').value.trim()) || 'Packets Quick Check';
        var formB = !!($('form-shuffle') && $('form-shuffle').checked);
        var checkMode = !!($('form-check-mode') && $('form-check-mode').checked);
        var readAloud = !!($('form-read-aloud') && $('form-read-aloud').checked);
        var draft = (qe && typeof qe.buildQuizDraftObject === 'function')
          ? qe.buildQuizDraftObject({ title: title, homeLang: formLangSel ? formLangSel.value : '', shuffleChoices: formB, checkMode: checkMode, readAloud: readAloud, text: $('form-items').value })
          : { kind: 'alloflow-quiz-draft/1', version: 1, title: title, homeLang: formLangSel ? formLangSel.value : '', shuffleChoices: formB, checkMode: checkMode, readAloud: readAloud, text: $('form-items').value };
        var slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 44) || 'packets-quiz';
        var fname = slug + '-quiz-draft.json';
        var url = win.URL && typeof win.URL.createObjectURL === 'function'
          ? win.URL.createObjectURL(new win.Blob([JSON.stringify(draft, null, 2) + '\n'], { type: 'application/json;charset=utf-8' })) : '';
        if (!url) { $('drive-form-status').textContent = 'Could not start download in this browser.'; return; }
        var a = doc.createElement('a');
        a.href = url; a.download = fname; a.hidden = true;
        var okD = false;
        try { doc.body.appendChild(a); a.click(); okD = true; } finally { if (a.parentNode) a.parentNode.removeChild(a); setTimeout(function () { try { win.URL.revokeObjectURL(url); } catch (_) {} }, okD ? 15000 : 0); }
        if (okD) $('drive-form-status').textContent = 'Saved reusable draft ' + fname + ' (' + items.length + ' question(s), zero PII).';
      });
    }
    if ($('form-load-json') && $('form-json-file')) {
      $('form-load-json').addEventListener('click', function () { $('form-json-file').click(); });
      $('form-json-file').addEventListener('change', function () {
        var f = $('form-json-file').files && $('form-json-file').files[0];
        $('form-json-file').value = '';
        if (!f) return;
        readFileAsUtf8(f).then(function (txt) {
          var qe = win.AlloPacketQuizExport;
          if (!qe || typeof qe.parseQuizDraftFile !== 'function') {
            $('drive-form-status').textContent = 'Quiz draft loader is unavailable on this page.';
            return;
          }
          var got = qe.parseQuizDraftFile(txt);
          if (!got.ok) { $('drive-form-status').textContent = got.error; return; }
          $('form-title').value = got.draft.title;
          $('form-items').value = got.draft.text;
          if (formLangSel) formLangSel.value = got.draft.homeLang || '';
          if ($('form-shuffle')) $('form-shuffle').checked = !!got.draft.shuffleChoices;
          if ($('form-check-mode')) $('form-check-mode').checked = !!got.draft.checkMode;
          if ($('form-read-aloud')) $('form-read-aloud').checked = !!got.draft.readAloud;
          updateFormPreview();
          $('drive-form-status').textContent = 'Loaded draft "' + got.draft.title + '" (' + got.draft.itemsCount + ' question(s)).';
        }, function () {
          $('drive-form-status').textContent = 'Could not read that JSON file.';
        });
      });
    }
    var formLangSel = $('form-home-lang');
    if (formLangSel && win.AlloPacketStationBilingual && Array.isArray(win.AlloPacketStationBilingual.ALL_LANGUAGES)) {
      win.AlloPacketStationBilingual.ALL_LANGUAGES.forEach(function (code) {
        if (code === 'en') return;
        var pack = typeof win.AlloPacketStationBilingual.getLanguagePack === 'function'
          ? win.AlloPacketStationBilingual.getLanguagePack(code) : null;
        var opt = doc.createElement('option');
        opt.value = code;
        opt.textContent = pack && pack.nativeName ? (pack.nativeName + ' (' + (pack.name || code) + ')') : code;
        formLangSel.appendChild(opt);
      });
    }
    function withFormQr(cb) {
      var pass = $('form-qr-pass') ? String($('form-qr-pass').value || '') : '';
      var pub = $('form-qr-pub') ? String($('form-qr-pub').value || '').trim() : '';
      if (!pub && !pass) {
        cb({ qrPublicKey: '', qrCrypto: win.AlloPacketQrCrypto });
        return;
      }
      if (pub) {
        if (/^AFSK1\./i.test(pub)) {
          $('drive-form-status').textContent = 'Paste a public key (AFPK1/AFPK2), never a private AFSK1 key.';
          return;
        }
        var qc = win.AlloPacketQrCrypto;
        if (!qc || typeof qc.parsePublicKey !== 'function' || !qc.parsePublicKey(pub)) {
          $('drive-form-status').textContent = 'That QR public key is not a valid AFPK1 or AFPK2 key.';
          return;
        }
        cb({ qrPublicKey: pub, qrCrypto: qc });
        return;
      }
      var qe = win.AlloPacketQuizExport;
      if (!qe || typeof qe.resolveQrPublicKeyAsync !== 'function') {
        $('drive-form-status').textContent = 'Sealed QR key derivation is unavailable in this browser.';
        return;
      }
      $('drive-form-status').textContent = 'Deriving Sealed QR public key from password…';
      qe.resolveQrPublicKeyAsync({ qrPassword: pass, qrPublicKey: '', qrCrypto: win.AlloPacketQrCrypto }).then(function (qrRes) {
        if (!qrRes || !qrRes.ok) {
          $('drive-form-status').textContent = (qrRes && qrRes.error) || 'Could not enable Sealed QR.';
          return;
        }
        cb({ qrPublicKey: qrRes.qrPublicKey || qrRes.publicKey || '', qrCrypto: win.AlloPacketQrCrypto });
      }, function () {
        $('drive-form-status').textContent = 'Could not derive Sealed QR key in this browser.';
      });
    }

    if ($('form-download-offline-quiz')) {
      $('form-download-offline-quiz').addEventListener('click', function () {
        var items = parseFormLines($('form-items') ? $('form-items').value : '');
        if (!items.length) {
          $('drive-form-status').textContent = 'Enter at least one question above before downloading an offline student quiz.';
          return;
        }
        var title = ($('form-title') && $('form-title').value.trim()) || 'Packets Quick Check';
        var formB = !!($('form-shuffle') && $('form-shuffle').checked);
        var exporter = (win.AlloPacketQuizExport && typeof win.AlloPacketQuizExport.buildOfflineStudentQuizHtml === 'function')
          ? win.AlloPacketQuizExport.buildOfflineStudentQuizHtml : buildOfflineStudentQuizHtml;
        withFormQr(function (qrOpts) {
          var html = exporter(title, items, {
            verifyCore: win.AlloPacketVerify,
            homeLang: formLangSel ? formLangSel.value : '',
            stationBilingual: win.AlloPacketStationBilingual,
            shuffleChoices: formB,
            checkMode: !!($('form-check-mode') && $('form-check-mode').checked),
            readAloud: !!($('form-read-aloud') && $('form-read-aloud').checked),
            qrPublicKey: qrOpts.qrPublicKey,
            qrCrypto: qrOpts.qrCrypto
          });
          var slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 44) || 'packets-quiz';
          var fname = slug + (formB ? '-form-b' : '') + '-offline-student-quiz.html';
          var url = win.URL && typeof win.URL.createObjectURL === 'function'
            ? win.URL.createObjectURL(new win.Blob([html], { type: 'text/html;charset=utf-8' })) : '';
          if (!url) {
            $('drive-form-status').textContent = 'Could not start download in this browser.';
            return;
          }
          var a = doc.createElement('a');
          a.href = url;
          a.download = fname;
          a.hidden = true;
          var okD = false;
          try {
            doc.body.appendChild(a);
            a.click();
            okD = true;
          } finally {
            if (a.parentNode) a.parentNode.removeChild(a);
            setTimeout(function () { try { win.URL.revokeObjectURL(url); } catch (_) {} }, okD ? 15000 : 0);
          }
          if (okD) $('drive-form-status').textContent = 'Downloaded ' + fname + ' (' + items.length + ' self-grading offline questions, SHA-256 CSP, exports Results CSV' + (qrOpts.qrPublicKey ? ' & Sealed QR' : '') + ' — zero mailbox needed).';
        });
      });
    }
    if ($('form-download-paper')) {
      $('form-download-paper').addEventListener('click', function () {
        var items = parseFormLines($('form-items') ? $('form-items').value : '');
        if (!items.length) {
          $('drive-form-status').textContent = 'Enter at least one question above before downloading a paper quiz.';
          return;
        }
        var title = ($('form-title') && $('form-title').value.trim()) || 'Packets Quick Check';
        var formB = !!($('form-shuffle') && $('form-shuffle').checked);
        var paperBuilder = (win.AlloPacketQuizExport && typeof win.AlloPacketQuizExport.buildPrintableFormQuizHtml === 'function')
          ? win.AlloPacketQuizExport.buildPrintableFormQuizHtml : buildPrintableFormQuizHtml;
        var html = paperBuilder(title, items, {
          homeLang: formLangSel ? formLangSel.value : '',
          stationBilingual: win.AlloPacketStationBilingual,
          shuffleChoices: formB
        });
        var slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 44) || 'packets-quiz';
        var fname = slug + (formB ? '-form-b' : '') + '-paper-quiz-and-key.html';
        var url = win.URL && typeof win.URL.createObjectURL === 'function'
          ? win.URL.createObjectURL(new win.Blob([html], { type: 'text/html;charset=utf-8' })) : '';
        if (!url) {
          $('drive-form-status').textContent = 'Could not start download in this browser.';
          return;
        }
        var a = doc.createElement('a');
        a.href = url;
        a.download = fname;
        a.hidden = true;
        var okD = false;
        try {
          doc.body.appendChild(a);
          a.click();
          okD = true;
        } finally {
          if (a.parentNode) a.parentNode.removeChild(a);
          setTimeout(function () { try { win.URL.revokeObjectURL(url); } catch (_) {} }, okD ? 15000 : 0);
        }
        if (okD) $('drive-form-status').textContent = 'Downloaded ' + fname + ' (' + items.length + ' questions' + (formB ? ', Form B shuffled' : '') + ' + detached teacher answer key; works offline with zero mailbox needed).';
      });
    }
    if ($('form-download-docx')) {
      $('form-download-docx').addEventListener('click', function () {
        var items = parseFormLines($('form-items') ? $('form-items').value : '');
        if (!items.length) {
          $('drive-form-status').textContent = 'Enter at least one question above before downloading a Word quiz.';
          return;
        }
        var title = ($('form-title') && $('form-title').value.trim()) || 'Packets Quick Check';
        var formB = !!($('form-shuffle') && $('form-shuffle').checked);
        var docxBuilder = win.AlloPacketQuizExport && win.AlloPacketQuizExport.buildQuizDocx;
        var res = typeof docxBuilder === 'function'
          ? docxBuilder(title, items, {
              homeLang: formLangSel ? formLangSel.value : '',
              shuffleChoices: formB,
              docxLib: win.AlloPacketDocx
            })
          : null;
        if (!res || !win.AlloPacketDocx || !win.AlloPacketDocx.downloadDocx(res, win, doc)) {
          $('drive-form-status').textContent = 'Word (.docx) export is unavailable in this browser.';
          return;
        }
        $('drive-form-status').textContent = 'Downloaded ' + res.filename + ' (editable Word quiz + detached teacher answer key; works offline with zero mailbox needed).';
      });
    }
    if ($('form-download-zip')) {
      $('form-download-zip').addEventListener('click', function () {
        var items = parseFormLines($('form-items') ? $('form-items').value : '');
        if (!items.length) {
          $('drive-form-status').textContent = 'Enter at least one question above before downloading a Classroom Quiz Kit.';
          return;
        }
        var title = ($('form-title') && $('form-title').value.trim()) || 'Packets Quick Check';
        var zipBuilder = win.AlloPacketQuizExport && win.AlloPacketQuizExport.buildQuizClassroomZip;
        if (typeof zipBuilder !== 'function') {
          $('drive-form-status').textContent = 'Classroom Quiz Kit (.zip) export is unavailable in this browser.';
          return;
        }
        withFormQr(function (qrOpts) {
          var kit = zipBuilder(title, items, {
            homeLang: formLangSel ? formLangSel.value : '',
            stationBilingual: win.AlloPacketStationBilingual,
            verifyCore: win.AlloPacketVerify,
            zipLib: win.AlloPacketZip,
            docxLib: win.AlloPacketDocx,
            checkMode: !!($('form-check-mode') && $('form-check-mode').checked),
            readAloud: !!($('form-read-aloud') && $('form-read-aloud').checked),
            qrPublicKey: qrOpts.qrPublicKey,
            qrCrypto: qrOpts.qrCrypto
          });
          if (!kit) {
            $('drive-form-status').textContent = 'Classroom Quiz Kit (.zip) export is unavailable in this browser.';
            return;
          }
          var url = win.URL && typeof win.URL.createObjectURL === 'function'
            ? win.URL.createObjectURL(new win.Blob(kit.parts, { type: 'application/zip' })) : '';
          if (!url) {
            $('drive-form-status').textContent = 'Could not start download in this browser.';
            return;
          }
          var a = doc.createElement('a');
          a.href = url;
          a.download = kit.filename;
          a.hidden = true;
          var okD = false;
          try {
            doc.body.appendChild(a);
            a.click();
            okD = true;
          } finally {
            if (a.parentNode) a.parentNode.removeChild(a);
            setTimeout(function () { try { win.URL.revokeObjectURL(url); } catch (_) {} }, okD ? 15000 : 0);
          }
          if (okD) $('drive-form-status').textContent = 'Downloaded ' + kit.filename + ' (' + kit.count + ' files: Form A + Form B student HTML' + (qrOpts.qrPublicKey ? ' with Sealed QR' : '') + ', paper backups, editable Word .docx & README; works offline with zero mailbox needed).';
        });
      });
    }
    if ($('form-import-roster') && $('form-roster-file')) {
      $('form-import-roster').addEventListener('click', function () { $('form-roster-file').click(); });
      $('form-roster-file').addEventListener('change', function () {
        var f = $('form-roster-file').files && $('form-roster-file').files[0];
        $('form-roster-file').value = '';
        if (!f) return;
        readFileAsUtf8(f).then(function (txt) {
          var qe = win.AlloPacketQuizExport;
          if (!qe || typeof qe.extractCodeNamesFromRoster !== 'function') {
            $('drive-form-status').textContent = 'Roster importer is unavailable on this page.';
            return;
          }
          var got = qe.extractCodeNamesFromRoster(txt);
          if (!got.ok) { $('drive-form-status').textContent = got.error; return; }
          if ($('form-roster-codes')) $('form-roster-codes').value = got.codes.join(', ');
          $('drive-form-status').textContent = 'Loaded ' + got.codes.length + ' student code name(s) from ' + f.name + '. Ready to build a Personalized Class Quiz Pack (.zip).';
        }, function () {
          $('drive-form-status').textContent = 'Could not read that roster JSON file.';
        });
      });
    }
    if ($('form-download-class-zip')) {
      $('form-download-class-zip').addEventListener('click', function () {
        var items = parseFormLines($('form-items') ? $('form-items').value : '');
        if (!items.length) {
          $('drive-form-status').textContent = 'Enter at least one question above before downloading a Personalized Class Quiz Pack.';
          return;
        }
        var qe = win.AlloPacketQuizExport;
        if (!qe || typeof qe.buildPersonalizedQuizClassZip !== 'function' || typeof qe.parseRosterCodeList !== 'function') {
          $('drive-form-status').textContent = 'Personalized Class Quiz Pack (.zip) export is unavailable in this browser.';
          return;
        }
        var codes = qe.parseRosterCodeList($('form-roster-codes') ? $('form-roster-codes').value : '');
        if (!codes.length) {
          $('drive-form-status').textContent = 'Enter or import at least one student code name first.';
          return;
        }
        var title = ($('form-title') && $('form-title').value.trim()) || 'Packets Quick Check';
        var alternateForms = !$('form-alternate-forms') || !!$('form-alternate-forms').checked;
        withFormQr(function (qrOpts) {
          var kit = qe.buildPersonalizedQuizClassZip(title, items, codes, {
            homeLang: formLangSel ? formLangSel.value : '',
            stationBilingual: win.AlloPacketStationBilingual,
            verifyCore: win.AlloPacketVerify,
            zipLib: win.AlloPacketZip,
            docxLib: win.AlloPacketDocx,
            alternateForms: alternateForms,
            checkMode: !!($('form-check-mode') && $('form-check-mode').checked),
            readAloud: !!($('form-read-aloud') && $('form-read-aloud').checked),
            qrPublicKey: qrOpts.qrPublicKey,
            qrCrypto: qrOpts.qrCrypto
          });
          if (!kit) {
            $('drive-form-status').textContent = 'Personalized Class Quiz Pack (.zip) export is unavailable in this browser.';
            return;
          }
          var url = win.URL && typeof win.URL.createObjectURL === 'function'
            ? win.URL.createObjectURL(new win.Blob(kit.parts, { type: 'application/zip' })) : '';
          if (!url) {
            $('drive-form-status').textContent = 'Could not start download in this browser.';
            return;
          }
          var a = doc.createElement('a');
          a.href = url;
          a.download = kit.filename;
          a.hidden = true;
          var okD = false;
          try {
            doc.body.appendChild(a);
            a.click();
            okD = true;
          } finally {
            if (a.parentNode) a.parentNode.removeChild(a);
            setTimeout(function () { try { win.URL.revokeObjectURL(url); } catch (_) {} }, okD ? 15000 : 0);
          }
          if (okD) $('drive-form-status').textContent = 'Downloaded ' + kit.filename + ' (' + kit.studentCount + ' personalized student HTML quizzes' + (alternateForms ? ', alternating Form A / Form B' : '') + (qrOpts.qrPublicKey ? ', Sealed QR enabled' : '') + ' + paper backups, Word .docx & assignment map CSV; works offline with zero mailbox needed).';
        });
      });
    }

    if (win.location && win.location.hash && win.location.hash.indexOf('form-lines=') >= 0) {
      var formDraft = parseFormDraftHash(win.location.hash);
      try { win.history.replaceState(null, '', win.location.pathname + (win.location.search || '')); } catch (_) {}
      if (formDraft) {
        if ($('drive-form-section')) $('drive-form-section').hidden = false;
        if ($('form-title')) $('form-title').value = formDraft.title;
        if ($('form-items')) $('form-items').value = formDraft.text;
        updateFormPreview();
        if ($('drive-form-status')) {
          $('drive-form-status').textContent = 'Loaded ' + formDraft.items.length + ' auto-graded quiz question(s) ("' + formDraft.title + '"). Connect your Class Mailbox above to create a Google Form, or download the offline paper quiz & key now.';
        }
      }
    }

    if (win.location && win.location.hash === '#deliver-file' && win.AlloPacketHandoff && typeof win.AlloPacketHandoff.take === 'function') {
      try { win.history.replaceState(null, '', win.location.pathname); } catch (_) {}
      win.AlloPacketHandoff.take().then(function (got) {
        if (!got || !got.bytes) return;
        var handed = {
          name: got.name || 'Packets-export.docx',
          size: got.bytes.byteLength,
          type: '',
          arrayBuffer: function () { return Promise.resolve(got.bytes); }
        };
        queuedFiles = [handed];
        $('drive-name').value = handed.name;
        updateQueueUi();
        $('drive-file-status').textContent = 'Ready to send handed-off file: ' + handed.name + '. Connect your mailbox above first.';
        if (/\.html?$/i.test(handed.name)) {
          extractQueuedHtmlToForm(handed, true);
        }
      }, function () {});
    }

    // Lazy-load DOMAIN-locked Workspace School Portal copy helper on demand (zero network outside self)
    var dpPromise = null;
    function ensureDomainPortalSource() {
      if (win.AlloDomainPortalSource && typeof win.AlloDomainPortalSource.codeGs === 'string') {
        return Promise.resolve(win.AlloDomainPortalSource);
      }
      if (dpPromise) return dpPromise;
      dpPromise = new Promise(function (resolve) {
        try {
          var sc = doc.createElement('script');
          sc.src = 'packets_domain_portal_source.js';
          sc.async = true;
          sc.onload = function () { resolve(win.AlloDomainPortalSource || null); };
          sc.onerror = function () { dpPromise = null; resolve(null); };
          (doc.head || doc.body || doc.documentElement).appendChild(sc);
        } catch (_) {
          dpPromise = null;
          resolve(null);
        }
      });
      return dpPromise;
    }
    function copyPortalField(fieldKey, label) {
      var st = $('dp-status');
      if (st) st.textContent = 'Loading ' + label + '…';
      ensureDomainPortalSource().then(function (src) {
        if (!src || typeof src[fieldKey] !== 'string') {
          if (st) st.textContent = 'Could not load the School Portal template on this page.';
          return;
        }
        var text = src[fieldKey];
        copyTextOffline(doc, win, text, function () {
          if (st) st.textContent = 'Copied ' + label + ' (Portal v' + (src.version || 2) + '). Paste it into script.google.com.';
        }, function () {
          if (st) st.textContent = 'Clipboard unavailable here; use Download setup bundle (.txt) instead.';
        });
      });
    }
    if ($('dp-copy-code')) $('dp-copy-code').addEventListener('click', function () { copyPortalField('codeGs', 'Code.gs'); });
    if ($('dp-copy-index')) $('dp-copy-index').addEventListener('click', function () { copyPortalField('indexHtml', 'Index.html'); });
    if ($('dp-copy-manifest')) $('dp-copy-manifest').addEventListener('click', function () { copyPortalField('manifestJson', 'appsscript.json'); });
    if ($('dp-download-bundle')) {
      $('dp-download-bundle').addEventListener('click', function () {
        var st = $('dp-status');
        ensureDomainPortalSource().then(function (src) {
          if (!src || typeof src.codeGs !== 'string') {
            if (st) st.textContent = 'Could not load the School Portal template on this page.';
            return;
          }
          var bundle = [
            '=== AlloFlow Packets: Domain-Locked Workspace School Portal (v' + (src.version || 2) + ') ===',
            '',
            '--- FILE 1: appsscript.json ---',
            src.manifestJson,
            '',
            '--- FILE 2: Code.gs ---',
            src.codeGs,
            '',
            '--- FILE 3: Index.html ---',
            src.indexHtml,
            '',
            '--- GUIDE: README.md ---',
            src.readmeMd || ''
          ].join('\n');
          var url = win.URL && typeof win.URL.createObjectURL === 'function'
            ? win.URL.createObjectURL(new win.Blob([bundle], { type: 'text/plain;charset=utf-8' })) : '';
          if (!url) { if (st) st.textContent = 'Could not start download in this browser.'; return; }
          var a = doc.createElement('a');
          a.href = url;
          a.download = 'AlloFlow-Domain-Portal-Setup.txt';
          a.hidden = true;
          var okD = false;
          try {
            doc.body.appendChild(a);
            a.click();
            okD = true;
          } finally {
            if (a.parentNode) a.parentNode.removeChild(a);
            setTimeout(function () { try { win.URL.revokeObjectURL(url); } catch (_) {} }, okD ? 15000 : 0);
          }
          if (okD && st) st.textContent = 'Downloaded AlloFlow-Domain-Portal-Setup.txt (contains appsscript.json, Code.gs, Index.html, and README).';
        });
      });
    }

    // Lazy-load zero-scope Mailbox Lite (Mode B0) copy helper on demand
    var mlPromise = null;
    function ensureMailboxLiteSource() {
      if (win.AlloMailboxLiteSource && typeof win.AlloMailboxLiteSource.codeGs === 'string') {
        return Promise.resolve(win.AlloMailboxLiteSource);
      }
      if (mlPromise) return mlPromise;
      mlPromise = new Promise(function (resolve) {
        try {
          var sc = doc.createElement('script');
          sc.src = 'packets_mailbox_lite_source.js';
          sc.async = true;
          sc.onload = function () { resolve(win.AlloMailboxLiteSource || null); };
          sc.onerror = function () { mlPromise = null; resolve(null); };
          (doc.head || doc.body || doc.documentElement).appendChild(sc);
        } catch (_) {
          mlPromise = null;
          resolve(null);
        }
      });
      return mlPromise;
    }
    function copyLiteField(fieldKey, label) {
      var st = $('ml-status');
      if (st) st.textContent = 'Loading ' + label + '…';
      ensureMailboxLiteSource().then(function (src) {
        if (!src || typeof src[fieldKey] !== 'string') {
          if (st) st.textContent = 'Could not load the Mailbox Lite template on this page.';
          return;
        }
        var text = src[fieldKey];
        copyTextOffline(doc, win, text, function () {
          if (st) st.textContent = 'Copied ' + label + ' (Mailbox Lite · 0 OAuth scopes). Paste it into script.google.com.';
        }, function () {
          if (st) st.textContent = 'Clipboard unavailable here; use Download Mailbox Lite bundle (.txt) instead.';
        });
      });
    }
    if ($('ml-copy-code')) $('ml-copy-code').addEventListener('click', function () { copyLiteField('codeGs', 'Code.gs'); });
    if ($('ml-copy-manifest')) $('ml-copy-manifest').addEventListener('click', function () { copyLiteField('manifestJson', 'zero-scope appsscript.json'); });
    if ($('ml-copy-domain-manifest')) $('ml-copy-domain-manifest').addEventListener('click', function () { copyLiteField('domainManifestJson', 'DOMAIN zero-scope appsscript.json'); });
    if ($('ml-download-bundle')) {
      $('ml-download-bundle').addEventListener('click', function () {
        var st = $('ml-status');
        ensureMailboxLiteSource().then(function (src) {
          if (!src || typeof src.codeGs !== 'string') {
            if (st) st.textContent = 'Could not load the Mailbox Lite template on this page.';
            return;
          }
          var bundle = [
            '=== AlloFlow Mailbox Lite — Zero-Scope E2EE Live Relay ("oauthScopes": []) ===',
            '',
            '--- FILE 1: appsscript.json (ANYONE_ANONYMOUS, zero OAuth scopes) ---',
            src.manifestJson,
            '',
            '--- OPTIONAL FILE 1B: appsscript.json (DOMAIN-locked, zero OAuth scopes) ---',
            src.domainManifestJson || '',
            '',
            '--- FILE 2: Code.gs ---',
            src.codeGs,
            '',
            '--- GUIDE: README.md ---',
            src.readmeMd || ''
          ].join('\n');
          var url = win.URL && typeof win.URL.createObjectURL === 'function'
            ? win.URL.createObjectURL(new win.Blob([bundle], { type: 'text/plain;charset=utf-8' })) : '';
          if (!url) { if (st) st.textContent = 'Could not start download in this browser.'; return; }
          var a = doc.createElement('a');
          a.href = url;
          a.download = 'AlloFlow-Mailbox-Lite-Setup.txt';
          a.hidden = true;
          var okD = false;
          try {
            doc.body.appendChild(a);
            a.click();
            okD = true;
          } finally {
            if (a.parentNode) a.parentNode.removeChild(a);
            setTimeout(function () { try { win.URL.revokeObjectURL(url); } catch (_) {} }, okD ? 15000 : 0);
          }
          if (okD && st) st.textContent = 'Downloaded AlloFlow-Mailbox-Lite-Setup.txt (contains zero-scope appsscript.json, DOMAIN manifest, Code.gs, and README).';
        });
      });
    }

    var latestReadinessReport = null;
    function currentReadinessSession() {
      if (!session) return { connected: false };
      var del = Array.isArray(session.delivery) ? session.delivery : [];
      return {
        connected: true,
        workspaceDomain: session.workspaceDomain || '',
        caps: {
          version: session.version,
          deliver: del.indexOf('file') >= 0 || del.indexOf('drive') >= 0 || del.indexOf('doc') >= 0,
          forms: del.indexOf('form') >= 0 || del.indexOf('forms') >= 0
        }
      };
    }
    async function refreshReadiness() {
      var listEl = $('readiness-list');
      var stEl = $('readiness-status');
      if (!listEl) return null;
      var report = await collectReadinessReport(doc, win, currentReadinessSession());
      latestReadinessReport = report;
      listEl.replaceChildren();
      var tagMap = { ready: 'OK', warn: 'Check', info: 'Info' };
      report.checks.forEach(function (c) {
        var li = doc.createElement('li');
        li.setAttribute('data-readiness-id', c.id);
        li.setAttribute('data-readiness-status', c.status);
        var strong = doc.createElement('strong');
        strong.textContent = '[' + (tagMap[c.status] || 'Info') + '] ' + c.label + ': ';
        li.appendChild(strong);
        li.appendChild(doc.createTextNode(c.detail));
        listEl.appendChild(li);
      });
      if (stEl) stEl.textContent = 'Checked ' + report.checks.length + ' local readiness items (zero network requests).';
      return report;
    }
    if ($('readiness-panel')) {
      $('readiness-panel').addEventListener('toggle', function () {
        if ($('readiness-panel').open) refreshReadiness();
      });
    }
    if ($('readiness-refresh')) {
      $('readiness-refresh').addEventListener('click', function () { refreshReadiness(); });
    }
    if ($('readiness-copy')) {
      $('readiness-copy').addEventListener('click', async function () {
        var st = $('readiness-status');
        var rep = latestReadinessReport || (await refreshReadiness());
        var text = formatReadinessText(rep);
        copyTextOffline(doc, win, text, function () {
          if (st) st.textContent = 'Copied IT Readiness Report (.txt). Safe to paste into a school IT ticket.';
        }, function () {
          if (st) st.textContent = 'Clipboard unavailable here; use Download IT Readiness Report (.txt).';
        });
      });
    }
    if ($('readiness-download')) {
      $('readiness-download').addEventListener('click', async function () {
        var st = $('readiness-status');
        var rep = latestReadinessReport || (await refreshReadiness());
        var text = formatReadinessText(rep);
        var url = win.URL && typeof win.URL.createObjectURL === 'function'
          ? win.URL.createObjectURL(new win.Blob([text], { type: 'text/plain;charset=utf-8' })) : '';
        if (!url) { if (st) st.textContent = 'Could not start download in this browser.'; return; }
        var a = doc.createElement('a');
        a.href = url;
        a.download = 'AlloFlow-Packets-IT-Readiness.txt';
        a.hidden = true;
        var okD = false;
        try {
          doc.body.appendChild(a);
          a.click();
          okD = true;
        } finally {
          if (a.parentNode) a.parentNode.removeChild(a);
          setTimeout(function () { try { win.URL.revokeObjectURL(url); } catch (_) {} }, okD ? 15000 : 0);
        }
        if (okD && st) st.textContent = 'Downloaded AlloFlow-Packets-IT-Readiness.txt.';
      });
    }
  }

  var api = {
    validateEndpoint: validateEndpoint,
    classifyMailboxHello: classifyMailboxHello,
    parseConnectionFile: parseConnectionFile,
    parseFormLines: parseFormLines,
    parseFormDraftHash: parseFormDraftHash,
    summarizeFormDraft: summarizeFormDraft,
    buildPrintableFormQuizHtml: buildPrintableFormQuizHtml,
    buildOfflineStudentQuizHtml: buildOfflineStudentQuizHtml,
    extractFormFromPacket: extractFormFromPacket,
    collectReadinessReport: collectReadinessReport,
    formatReadinessText: formatReadinessText,
    mimeForFile: mimeForFile,
    allowedMailboxDomain: allowedMailboxDomain,
    mount: mount
  };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else {
    root.AlloPacketDriveDeliver = api;
    if (typeof document !== 'undefined') mount(document, root);
  }
})(typeof window !== 'undefined' ? window : globalThis);
