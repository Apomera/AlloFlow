// Offline Window Compiler for Guided Reading Pathway (Current Milestone +/- 1).
// Plain UMD script for browser pages (window.AlloPacketPathwayBuilder) and Node (module.exports).
// Produces a single self-contained offline HTML file with zero network requests, zero AI,
// zero accounts, full 3-step adaptive branching, anti-frustration teacher flag, UDL display
// controls, and standard alloflow-packet-result/1 CSV + schemaVersion 3 JSON export.
(function (root) {
  'use strict';

  var VERSION = 'alloflow-pathway-window-builder/1';

  function getBank() {
    if (root && root.AlloReadingPathwayBank) return root.AlloReadingPathwayBank;
    if (typeof require === 'function') {
      try { return require('./packets_pathway_bank.js'); } catch (_) {}
    }
    return null;
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeJsonForScript(obj) {
    return JSON.stringify(obj)
      .replace(/</g, '\\u003c')
      .replace(/>/g, '\\u003e')
      .replace(/&/g, '\\u0026')
      .replace(/\u2028/g, '\\u2028')
      .replace(/\u2029/g, '\\u2029');
  }

  function cleanCode(value) {
    var s = String(value == null ? '' : value).replace(/[^\w .-]+/g, ' ').replace(/\s+/g, ' ').trim();
    return (s || 'Reader1').slice(0, 40);
  }

  function computeWindowSteps(currentStep, radius, maxStep) {
    var maxS = maxStep || 10;
    var r = Math.max(0, Math.min(2, Number(radius == null ? 1 : radius)));
    var cur = Math.max(1, Math.min(maxS, Math.round(Number(currentStep) || 1)));
    var lo = Math.max(1, cur - r);
    var hi = Math.min(maxS, cur + r);
    if (hi - lo < r * 2) {
      if (lo === 1) hi = Math.min(maxS, 1 + r * 2);
      else if (hi === maxS) lo = Math.max(1, maxS - r * 2);
    }
    var out = [];
    for (var s = lo; s <= hi; s += 1) out.push(s);
    return out;
  }

  function getDeepBanks() {
    if (root && root.AlloReadingPathwayDeepBanks) return root.AlloReadingPathwayDeepBanks;
    if (typeof require === 'function') {
      try { return require('./packets_pathway_deep_banks.js'); } catch (_) {}
    }
    return null;
  }

  function getGenerators() {
    if (root && root.AlloReadingPathwayGenerators) return root.AlloReadingPathwayGenerators;
    if (typeof require === 'function') {
      try { return require('./packets_pathway_generators.js'); } catch (_) {}
    }
    return null;
  }

  function buildPayload(options) {
    var opts = options || {};
    var bank = getBank();
    if (!bank) throw new Error('AlloReadingPathwayBank is required.');
    var deep = getDeepBanks();
    var gen = getGenerators();
    var steps = computeWindowSteps(opts.currentStep || 1, opts.radius == null ? 1 : opts.radius, bank.MILESTONES.length);
    var milestones = steps.map(function (s) { return bank.getMilestone(s); });
    var items = [];
    var capstones = [];
    steps.forEach(function (s) {
      bank.getItemsForStep(s).forEach(function (it) { items.push(it); });
      if (deep) {
        (deep.FLUENCY_ITEMS || []).filter(function (it) { return it.step === s; }).slice(0, 4).forEach(function (it) { items.push(it); });
        (deep.VOCAB_ITEMS || []).filter(function (it) { return it.step === s; }).slice(0, 4).forEach(function (it) { items.push(it); });
      }
      if (gen && typeof gen.getCapstoneForStep === 'function') {
        var cap = gen.getCapstoneForStep(s, 0);
        if (cap) capstones.push(cap);
      }
    });
    return {
      format: 'alloflow-pathway-window/1',
      learnerCode: cleanCode(opts.learnerCode),
      startStep: Math.max(steps[0], Math.min(steps[steps.length - 1], Math.round(Number(opts.currentStep) || steps[0]))),
      windowSteps: steps,
      skin: opts.skin === 'cards' ? 'cards' : 'cottage',
      milestones: milestones,
      strands: bank.STRANDS,
      items: items,
      capstones: capstones,
      maxMicroLessonCycles: 2,
      disclaimer: 'Informal reading practice file — not a standardized test or school grade. Works completely offline with no account.',
    };
  }

  function buildRuntimeScript() {
    return [
      '(function(){',
      '"use strict";',
      'var DATA = JSON.parse(document.getElementById("pw-data").textContent);',
      'var state = {',
      '  learner: DATA.learnerCode,',
      '  step: DATA.startStep,',
      '  skin: DATA.skin,',
      '  doneIds: [],',
      '  cycles: {},',
      '  alerts: [],',
      '  history: [],',
      '  activeItem: null,',
      '  branch: null,',
      '  feedback: "",',
      '  startedAt: new Date().toISOString().slice(0, 19)',
      '};',
      'function $(id){ return document.getElementById(id); }',
      'function el(tag, cls, text){ var n = document.createElement(tag); if(cls) n.className = cls; if(text != null) n.textContent = String(text); return n; }',
      'function clear(node){ while(node && node.firstChild) node.removeChild(node.firstChild); }',
      'function stepItems(s){ return DATA.items.filter(function(it){ return it.step === s; }); }',
      'function milestoneInfo(s){ for(var i=0;i<DATA.milestones.length;i++){ if(DATA.milestones[i].step===s) return DATA.milestones[i]; } return DATA.milestones[0]; }',
      'function isFlagged(it){ var key="step"+it.step+":"+it.skillCode; return state.alerts.some(function(a){ return a.id===key; }); }',
      'function pickNext(excludeId, avoidStrand){',
      '  var list = stepItems(state.step);',
      '  var open = list.filter(function(it){ return it.id!==excludeId && state.doneIds.indexOf(it.id)<0 && !isFlagged(it); });',
      '  if(avoidStrand){ var sib = open.filter(function(it){ return it.strand!==avoidStrand; }); if(sib.length) return sib[0]; }',
      '  if(open.length) return open[0];',
      '  var idx = DATA.windowSteps.indexOf(state.step);',
      '  if(idx >= 0 && idx + 1 < DATA.windowSteps.length){ state.step = DATA.windowSteps[idx + 1]; return stepItems(state.step)[0] || null; }',
      '  return list[0] || null;',
      '}',
      'function startItem(it){',
      '  state.activeItem = it;',
      '  state.branch = it ? { phase:"standard", helpLevel:0, stepsSeen:1 } : null;',
      '  render();',
      '}',
      'function handleChoice(idx){',
      '  var it = state.activeItem, br = state.branch; if(!it || !br) return;',
      '  var key = "step"+it.step+":"+it.skillCode;',
      '  if(br.phase === "standard"){',
      '    if(idx === it.answer){',
      '      finishItem(it, true, "standard", 0, 1, "", "Nice work — right on the first try.");',
      '    } else {',
      '      br.phase = "guided"; br.helpLevel = 1; br.stepsSeen = 2;',
      '      state.feedback = "Let us narrow it down to two choices with a quick visual clue.";',
      '      render();',
      '    }',
      '    return;',
      '  }',
      '  if(br.phase === "guided"){',
      '    if(idx === it.guidedAnswer){',
      '      finishItem(it, true, "guided", 1, 2, "", "Good catch using the clue.");',
      '    } else {',
      '      br.phase = "micro_lesson"; br.helpLevel = 2; br.stepsSeen = 3;',
      '      state.feedback = "Quick 30-second pattern mini-lesson — then try one fresh example.";',
      '      render();',
      '    }',
      '    return;',
      '  }',
      '  if(br.phase === "micro_lesson"){',
      '    if(idx === it.microLesson.checkAnswer){',
      '      finishItem(it, true, "micro_lesson", 2, 3, "", "You applied the rule on the fresh check.");',
      '    } else {',
      '      var cyc = (state.cycles[key] || 0) + 1; state.cycles[key] = cyc;',
      '      if(cyc >= DATA.maxMicroLessonCycles){',
      '        if(!isFlagged(it)) state.alerts.push({ id:key, step:it.step, skillCode:it.skillCode, skillName:it.skillName, word:it.targetWord || it.id });',
      '        finishItem(it, false, "micro_lesson", 2, 3, "needs_teacher", "Good effort — your teacher has a quick 5-minute tip for this pattern. Let us switch to a skill you are ready for now.", true);',
      '      } else {',
      '        finishItem(it, false, "micro_lesson", 2, 3, "", "No worries — we will take a quick breather and try this pattern once more later.", false);',
      '      }',
      '    }',
      '  }',
      '}',
      'function finishItem(it, ok, mode, lvl, seen, teachKind, msg, pivot){',
      '  if(ok && state.doneIds.indexOf(it.id) < 0) state.doneIds.push(it.id);',
      '  state.history.push({ activity: teachKind==="needs_teacher" ? "pathway_needs_teacher" : "pathway_step", word: it.targetWord || it.id, correct: !!ok, attempts: seen, sound: "step_"+it.step+"_"+it.skillCode, help_mode: mode, help_level: lvl, steps_seen: seen, missed_sound: ok ? "" : ("step_"+it.step+":"+it.skillCode), teach_kind: teachKind, taught_from: it.strand });',
      '  state.feedback = msg;',
      '  var doneOnStep = stepItems(state.step).filter(function(x){ return state.doneIds.indexOf(x.id)>=0; }).length;',
      '  if(doneOnStep >= Math.ceil(stepItems(state.step).length * 0.8)){',
      '    var idx = DATA.windowSteps.indexOf(state.step);',
      '    if(idx >= 0 && idx + 1 < DATA.windowSteps.length) state.step = DATA.windowSteps[idx + 1];',
      '  }',
      '  startItem(pickNext(it.id, pivot ? it.strand : ""));',
      '}',
      'function csvCell(v){ var s=String(v==null?"":v); return /[",\\r\\n]/.test(s) ? \'"\'+s.replace(/"/g,\'""\')+\'"\' : s; }',
      'function buildResultObj(){',
      '  var now = new Date().toISOString().slice(0, 19);',
      '  return { kind:"alloflow-take-home-result", schemaVersion:3, player:"alloflow-reading-pathway-window/1", sessionId:"pw-"+Date.now(), packet:{ id:"guided-pathway-window-step-"+state.step, version:"v1", engine:"alloflow-packet/1", mode:"practice", measure:"guided_pathway" }, lessonId:"guided-pathway-window", revision:"v1", lessonTitle:"Guided Reading Pathway Offline Window (Steps "+DATA.windowSteps[0]+"-"+DATA.windowSteps[DATA.windowSteps.length-1]+")", activityTitles:{ pathway_step:"Guided Reading Pathway", pathway_needs_teacher:"Needs 5-Min Teacher Lesson" }, learner:state.learner, learnerName:state.learner, startedLocal:state.startedAt, finishedLocal:now, durationMs:Math.max(60000, state.history.length*45000), activeMs:Math.max(60000, state.history.length*45000), items:state.history.slice() };',
      '}',
      'function downloadFile(name, text, mime){',
      '  var blob = new Blob([text], { type: mime });',
      '  var url = URL.createObjectURL(blob);',
      '  var a = document.createElement("a"); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();',
      '  setTimeout(function(){ URL.revokeObjectURL(url); }, 2000);',
      '}',
      'function exportJson(){ var r = buildResultObj(); downloadFile("pathway-results-"+state.learner+".json", JSON.stringify(r, null, 2), "application/json"); }',
      'function exportCsv(){',
      '  var r = buildResultObj();',
      '  var head = ["format","learner","lesson_id","lesson_title","started_local","finished_local","activity","word","correct","attempts","sound","help_mode","help_level","steps_seen","missed_sound","teach_kind","taught_from"];',
      '  var rows = [head.join(",")];',
      '  r.items.forEach(function(it){ rows.push(["alloflow-packet-result/1", r.learner, r.lessonId, r.lessonTitle, r.startedLocal, r.finishedLocal, it.activity, it.word, it.correct?"true":"false", it.attempts, it.sound, it.help_mode, it.help_level, it.steps_seen, it.missed_sound, it.teach_kind, it.taught_from].map(csvCell).join(",")); });',
      '  downloadFile("pathway-results-"+state.learner+".csv", rows.join("\\n")+"\\n", "text/csv");',
      '}',
      'function render(){',
      '  var map = $("pw-map"); clear(map);',
      '  DATA.milestones.forEach(function(m){',
      '    var done = stepItems(m.step).filter(function(x){ return state.doneIds.indexOf(x.id)>=0; }).length;',
      '    var tot = stepItems(m.step).length;',
      '    var b = el("button", "pw-step" + (m.step===state.step ? " is-active" : ""), "Step "+m.step+": "+(state.skin==="cottage" ? m.cottageLandmark : m.name)+" ("+done+"/"+tot+")");',
      '    b.type = "button";',
      '    b.addEventListener("click", function(){ state.step = m.step; startItem(pickNext("", "")); });',
      '    map.appendChild(b);',
      '  });',
      '  var stage = $("pw-stage"); clear(stage);',
      '  var ms = milestoneInfo(state.step);',
      '  stage.appendChild(el("p", "pw-meta", "Step "+ms.step+" — "+ms.name+" · "+state.doneIds.length+" of "+DATA.items.length+" completed"));',
      '  if(state.feedback) stage.appendChild(el("p", "pw-status", state.feedback));',
      '  var it = state.activeItem, br = state.branch;',
      '  if(!it || !br){ stage.appendChild(el("p", "", "Window complete. Save your results file below.")); return; }',
      '  if(br.phase === "micro_lesson"){',
      '    var ml = it.microLesson;',
      '    var box = el("section", "pw-lesson");',
      '    box.appendChild(el("h2", "", "30-Second Mini-Lesson: " + ml.ruleTitle));',
      '    box.appendChild(el("p", "", ml.ruleBody));',
      '    ml.workedExamples.forEach(function(ex){ box.appendChild(el("p", "pw-ex", ex.word + " -> " + ex.breakdown + " (" + ex.cue + ")")); });',
      '    box.appendChild(el("h3", "", "Try one more: " + ml.checkPrompt));',
      '    box.appendChild(el("div", "pw-stim", ml.checkStimulus));',
      '    var row = el("div", "pw-choices");',
      '    ml.checkChoices.forEach(function(c, i){ var btn = el("button", "pw-choice", c); btn.type="button"; btn.addEventListener("click", function(){ handleChoice(i); }); row.appendChild(btn); });',
      '    box.appendChild(row); stage.appendChild(box);',
      '  } else {',
      '    stage.appendChild(el("h2", "", it.prompt));',
      '    stage.appendChild(el("div", "pw-stim", it.stimulus));',
      '    if(br.phase === "guided"){',
      '      stage.appendChild(el("p", "pw-cue", "Visual clue: " + it.visualCue));',
      '      stage.appendChild(el("p", "pw-hint", "Tip: " + it.guidedHint));',
      '    }',
      '    var list = br.phase === "guided" ? it.guidedChoices : it.choices;',
      '    var row2 = el("div", "pw-choices");',
      '    list.forEach(function(c, i){ var btn = el("button", "pw-choice", c); btn.type="button"; btn.addEventListener("click", function(){ handleChoice(i); }); row2.appendChild(btn); });',
      '    stage.appendChild(row2);',
      '  }',
      '  var alertBox = $("pw-alerts"); clear(alertBox);',
      '  if(state.alerts.length){',
      '    alertBox.appendChild(el("h3", "", "Teacher check-in queue (" + state.alerts.length + ")"));',
      '    state.alerts.forEach(function(a){ alertBox.appendChild(el("p", "", "Step " + a.step + " — " + a.skillName + " (" + a.word + ")")); });',
      '  }',
      '}',
      'function speakNow(){',
      '  var it = state.activeItem, br = state.branch; if(!it || !br) return;',
      '  var txt = br.phase === "micro_lesson" ? ("Mini-lesson: " + it.microLesson.ruleTitle + ". " + it.microLesson.ruleBody + ". " + it.microLesson.checkPrompt) : (it.prompt + ". " + it.stimulus + (br.phase === "guided" ? (". Tip: " + it.guidedHint) : ""));',
      '  txt = String(txt).replace(/\\[([^\\]]+)\\]/g, "$1").replace(/\\s*·\\s*/g, ", ").replace(/___+/g, "blank");',
      '  try { if(window.speechSynthesis && typeof window.SpeechSynthesisUtterance === "function"){ window.speechSynthesis.cancel(); var u = new window.SpeechSynthesisUtterance(txt); u.lang = "en-US"; u.rate = 0.92; window.speechSynthesis.speak(u); } } catch(_) {}',
      '}',
      '$("pw-listen").addEventListener("click", speakNow);',
      '$("pw-big").addEventListener("click", function(){ document.body.classList.toggle("is-big"); });',
      '$("pw-hc").addEventListener("click", function(){ document.body.classList.toggle("is-hc"); });',
      '$("pw-csv").addEventListener("click", exportCsv);',
      '$("pw-json").addEventListener("click", exportJson);',
      'startItem(pickNext("", ""));',
      '})();',
    ].join('\n');
  }

  function buildOfflineWindowHtml(options) {
    var payload = buildPayload(options);
    var title = 'Guided Reading Pathway — Steps ' + payload.windowSteps[0] + ' to ' + payload.windowSteps[payload.windowSteps.length - 1];
    var css = [
      '*{box-sizing:border-box}',
      'body{margin:0;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:#faf8f3;color:#1f2933;line-height:1.5;padding:1rem}',
      'body.is-big{font-size:1.25rem}',
      'body.is-hc{background:#000;color:#fff}',
      'body.is-hc .pw-card,body.is-hc .pw-choice,body.is-hc .pw-step{background:#000;color:#fff;border-color:#ff0}',
      '.pw-wrap{max-width:48rem;margin:0 auto}',
      '.pw-top{display:flex;flex-wrap:wrap;gap:.5rem;align-items:center;justify-content:space-between;margin-bottom:1rem}',
      '.pw-bar{display:flex;flex-wrap:wrap;gap:.5rem}',
      'button{font:inherit;cursor:pointer;min-height:44px;padding:.55rem .9rem;border-radius:10px;border:2px solid #cbd5e1;background:#fff;color:#1f2933;font-weight:600}',
      'button:focus-visible{outline:3px solid #0f766e;outline-offset:2px}',
      '.pw-step.is-active{background:#0f766e;color:#fff;border-color:#0f766e}',
      '.pw-card{background:#fff;border:2px solid #d6d3cd;border-radius:16px;padding:1.25rem;margin:1rem 0}',
      '.pw-stim{font-size:1.5rem;font-weight:700;letter-spacing:.02em;padding:.9rem 1rem;border-radius:12px;background:#f3f0e8;margin:.75rem 0;text-align:center}',
      'body.is-hc .pw-stim{background:#111;border:2px solid #ff0}',
      '.pw-choices{display:grid;grid-template-columns:repeat(auto-fit,minmax(12rem,1fr));gap:.75rem;margin-top:1rem}',
      '.pw-choice{text-align:left;padding:.85rem 1rem;font-size:1.05rem}',
      '.pw-choice:hover{border-color:#0f766e;background:#f0fdfa}',
      '.pw-cue{background:#fef3c7;border-left:4px solid #b45309;padding:.6rem .85rem;border-radius:8px;font-weight:700}',
      '.pw-hint{color:#334155}',
      '.pw-lesson{background:#eef7f5;border:2px solid #0f766e;border-radius:12px;padding:1rem}',
      '.pw-ex{font-weight:600;margin:.35rem 0}',
      '.pw-status{padding:.6rem .85rem;border-radius:8px;background:#f1f5f9;font-weight:600}',
      '.pw-meta{font-size:.9rem;color:#475569;margin-top:0}',
      '.pw-note{font-size:.85rem;color:#475569;margin-top:1.5rem}',
      '@media (prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}}',
    ].join('');

    return [
      '<!doctype html>',
      '<html lang="en">',
      '<head>',
      '<meta charset="utf-8">',
      '<meta name="viewport" content="width=device-width,initial-scale=1">',
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; img-src data:; connect-src \'none\'; form-action \'none\'; base-uri \'none\'">',
      '<title>' + escapeHtml(title) + '</title>',
      '<style>' + css + '</style>',
      '</head>',
      '<body>',
      '<main class="pw-wrap">',
      '<header class="pw-top">',
      '<div><h1>' + escapeHtml(title) + '</h1><p class="pw-meta">Learner: ' + escapeHtml(payload.learnerCode) + ' · Offline window (current step +/- 1)</p></div>',
      '<div class="pw-bar">',
      '<button type="button" id="pw-listen">Listen</button>',
      '<button type="button" id="pw-big">Larger text</button>',
      '<button type="button" id="pw-hc">High contrast</button>',
      '<button type="button" id="pw-csv">Save results (.csv)</button>',
      '<button type="button" id="pw-json">Save results (.json)</button>',
      '</div>',
      '</header>',
      '<nav id="pw-map" class="pw-bar" aria-label="Included milestones"></nav>',
      '<section id="pw-stage" class="pw-card" aria-live="polite"></section>',
      '<section id="pw-alerts" class="pw-card" aria-live="polite"></section>',
      '<p class="pw-note">' + escapeHtml(payload.disclaimer) + '</p>',
      '</main>',
      '<script type="application/json" id="pw-data">' + safeJsonForScript(payload) + '</script>',
      '<script>' + buildRuntimeScript() + '</script>',
      '</body>',
      '</html>',
    ].join('\n');
  }

  var api = {
    VERSION: VERSION,
    computeWindowSteps: computeWindowSteps,
    buildPayload: buildPayload,
    buildOfflineWindowHtml: buildOfflineWindowHtml,
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.AlloPacketPathwayBuilder = api;
}(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this)));
