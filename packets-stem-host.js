// Reusable Zero-AI Standalone React Host for AlloFlow Packets STEM Lab tools
// (Graphing Calculator, Algebra Solver, etc.). Runs 100% locally with zero AI, zero accounts,
// strict CSP compatibility, per-student localStorage namespacing, QR student links, and Focus View.
(function () {
  'use strict';

  // Hard 5-signal fail-closed zero-AI lock before any STEM tool renders.
  window.__alloOfflineOnly = true;
  window.__alloStudentAiDisabled = true;
  window.__alloAiSecretsLocked = true;
  window.__alloAiUsable = function () { return false; };
  window.ALLOFLOW_MANAGED_AI_POLICY = { enabled: false, mode: 'standalone-zero-ai' };

  var SUITE_TOOL_ROUTES = {
    graphCalc: 'packets-graphcalc.html',
    algebraCAS: 'packets-algebra.html',
    statsLab: 'packets-stats.html',
    calculus: 'packets-calculus.html',
    physics: 'packets-physics.html',
    opticsLab: 'packets-optics.html',
    magnetism: 'packets-magnetism.html',
    chemBalance: 'packets-chemistry.html',
    punnett: 'packets-genetics.html',
    dnaLab: 'packets-dna.html',
  };

  function escHtml(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (ch) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch];
    });
  }

  function cleanCode(raw) {
    return String(raw || '').replace(/[^\w .-]+/g, '').replace(/\s+/g, ' ').trim().slice(0, 48);
  }

  function cleanGrade(raw) {
    var g = String(raw || '').trim().toUpperCase();
    if (g === '6-8' || g === '9-12' || g === 'AP') return g;
    return '';
  }

  function cleanMode(raw) {
    return String(raw || '').replace(/[^a-zA-Z0-9_-]+/g, '').slice(0, 32);
  }

  function storageKey(toolId, student) {
    var slug = String(student || '').toLowerCase().replace(/[^a-z0-9]+/g, '') || 'default';
    return 'alloflow-packets-stem/' + String(toolId || 'tool') + '::' + slug;
  }

  function cerStorageKey(toolId, student) {
    var slug = String(student || '').toLowerCase().replace(/[^a-z0-9]+/g, '') || 'default';
    return 'alloflow-packets-stem/cer::' + String(toolId || 'tool') + '::' + slug;
  }

  function handoffKey(student) {
    var slug = String(student || '').toLowerCase().replace(/[^a-z0-9]+/g, '') || 'default';
    return 'alloflow-packets-stem/handoff::' + slug;
  }

  function writeCrossLabHandoff(student, payload) {
    try {
      var safe = Object.assign({ createdAt: new Date().toISOString() }, payload || {});
      window.localStorage.setItem(handoffKey(student), JSON.stringify(safe));
      return true;
    } catch (_) {
      return false;
    }
  }

  function readCrossLabHandoff(student, targetToolId) {
    try {
      var raw = window.localStorage.getItem(handoffKey(student));
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return null;
      if (targetToolId && parsed.to && parsed.to !== '*' && parsed.to !== targetToolId) return null;
      return parsed;
    } catch (_) {
      return null;
    }
  }

  function clearCrossLabHandoff(student) {
    try {
      window.localStorage.removeItem(handoffKey(student));
    } catch (_) {}
  }

  function summarizeStemWork(toolId, toolTitle, data) {
    var d = (data && typeof data === 'object') ? data : {};
    var bullets = [];
    var done = 0;
    var total = 4;
    if (toolId === 'graphCalc') {
      var funcs = (Array.isArray(d.funcs) ? d.funcs : []).filter(function (f) { return f && f.expr && String(f.expr).trim(); });
      bullets.push('Plotted functions (' + funcs.length + '): ' + (funcs.length ? funcs.map(function (f) { return f.expr; }).slice(0, 8).join('; ') : 'None saved yet'));
      var ch = Number(d._challengesCompleted) || 0;
      if (ch) bullets.push('Graphing challenges completed: ' + ch);
      if (d._analyzed) bullets.push('Numerical root/intersection analysis run');
      done = Math.min(3, funcs.length) + (ch > 0 || d._analyzed ? 1 : 0);
      total = 4;
    } else if (toolId === 'algebraCAS') {
      var solved = Number(d._solveCount) || 0;
      var scale = Number(d._scaleSolves) || 0;
      var streak = Number(d._maxStreak) || 0;
      bullets.push('Equations solved: ' + solved);
      bullets.push('Balance-scale solves: ' + scale);
      bullets.push('Best correct streak: ' + streak);
      done = Math.min(3, solved) + (scale > 0 ? 1 : 0);
      total = 4;
    } else if (toolId === 'statsLab') {
      var runs = Number(d.testsRun) || 0;
      bullets.push('Statistical analyses run: ' + runs);
      var completed = [];
      if (d.compareMeansRun) completed.push('t-test / ANOVA');
      if (d.correlationRun) completed.push('Correlation');
      if (d.regressionRun) completed.push('Regression');
      if (completed.length) bullets.push('Completed inferential methods: ' + completed.join(', '));
      done = (runs > 0 ? 1 : 0) + completed.length;
      total = 4;
    } else if (toolId === 'opticsLab') {
      var opDone = [];
      if (d.simRunOnce) opDone.push('Ray optics simulation');
      if (d.snellRun) opDone.push("Snell's law calculator");
      if (d.realImageFormed) opDone.push('Real lens image');
      if (d.virtualImageFormed) opDone.push('Virtual lens image');
      if (d.tirTriggered) opDone.push('Total internal reflection');
      if (d.interferenceViewed) opDone.push("Young's double-slit fringes");
      if (d.diffractionViewed) opDone.push('Single-slit diffraction');
      if (d.polarizationExtinct) opDone.push('Crossed polarizers');
      bullets.push('Completed lab milestones (' + opDone.length + '): ' + (opDone.length ? opDone.join(', ') : 'Exploration in progress'));
      done = opDone.length;
      total = 8;
    } else if (toolId === 'magnetism') {
      // Align directly with stem_tool_magnetism.js stationPassportState / QUEST_DEFS / MAG_DEFAULTS
      // (while preserving legacy fallback keys for older saved sessions).
      var magItems = [];
      var hasField = !!(d.compassMoved || d.field3dUsed || d.fieldHuntSolved || (d.sawAttract && d.sawRepel) || d.forceBenchUsed || (Number(d.mazeWins) || 0) >= 1 || d.compassUsed || d.fieldTraced);
      var hasElectro = !!(d.coilTouched || d.directionSeen || d.electroCompareUsed || d.electro3dUsed || d.electromagnetBuilt || d.coilsTested);
      var hasMotor = !!(d.motorRan || d.motorDirectionSeen || d.lorentzUsed || d.motor3dUsed || d.forceLabUsed || d.analyzerUsed || d.motorSpun);
      var hasInduce = !!((Number(d.peakEMF) || 0) >= 0.5 || d.ind3dUsed || (d.genSpeedSeen && d.genPhaseSeen) || d.xfmrTouched || d.xfmrGridUsed || d.generatorCranked);
      var hasMaterials = !!(d.matPerfect || d.matRevealed || d.domainsFull || d.craneDone || d.craneRewarded || d.materialsSorted);
      var magTrials = Array.isArray(d.notebookTrials) ? d.notebookTrials : [];
      var magClaim = String(d.notebookClaim || '').replace(/\s+/g, ' ').trim();
      var hasEvidence = !!(d.earthSeen || d.earthShieldResultSeen || (Number(d.earthShieldRuns) || 0) > 0 || d.notebookUsed || magTrials.length > 0 || magClaim || (Number(d.quizBest) || 0) > 0 || d.earthShieldExplored);
      if (hasField) magItems.push('Compass & field map');
      if (hasElectro) magItems.push('Electromagnet coil');
      if (hasMotor) magItems.push('DC motor & Lorentz');
      if (hasInduce) magItems.push('Faraday induction');
      if (hasMaterials) magItems.push('Materials & domains');
      if (hasEvidence) magItems.push("Earth's shield & CER evidence");
      bullets.push('Magnetism stations (' + magItems.length + '/6): ' + (magItems.length ? magItems.join(', ') : 'Exploration ready'));
      if (magTrials.length) bullets.push('Investigation notebook trials recorded: ' + magTrials.length);
      if (magClaim) bullets.push('Recorded claim: ' + magClaim.slice(0, 120));
      done = magItems.length;
      total = 6;
    } else if (toolId === 'chemBalance') {
      var chemExt = (d._chemExt && typeof d._chemExt === 'object') ? d._chemExt : {};
      var eqBal = Number(chemExt.equationsBalanced) || 0;
      var qCor = Number(chemExt.quizCorrect) || 0;
      var cStreak = Number(d.streak) || 0;
      bullets.push('Chemical equations balanced: ' + eqBal);
      if (qCor) bullets.push('Chemistry quiz items correct: ' + qCor);
      if (cStreak) bullets.push('Best balancing streak: ' + cStreak);
      done = Math.min(3, eqBal) + (qCor >= 3 ? 1 : 0) + (cStreak >= 3 ? 1 : 0);
      total = 5;
    } else if (toolId === 'punnett') {
      var crosses = Number(d._crossCount) || 0;
      var presets = Number(d._presetsUsed) || 0;
      bullets.push('Genetic crosses completed: ' + crosses);
      if (presets) bullets.push('Genetics presets explored: ' + presets);
      done = Math.min(3, crosses) + Math.min(2, presets);
      total = 5;
    } else if (toolId === 'physics') {
      var launches = Number(d.launchCount) || 0;
      var targets = Number(d.targetsHit) || 0;
      var myths = Number(d.physMythsDone) || 0;
      bullets.push('Projectile launches run: ' + launches);
      if (targets) bullets.push('Target crates hit: ' + targets);
      if (myths) bullets.push('Physics myth checks solved: ' + myths);
      done = (launches >= 10 ? 1 : (launches > 0 ? 0.5 : 0)) + Math.min(3, targets) + (myths >= 3 ? 1 : 0);
      done = Math.floor(done);
      total = 5;
    } else if (toolId === 'dnaLab') {
      var dnaDone = [];
      if (d.mRNA && d.mRNA.length > 0) dnaDone.push('mRNA transcription');
      if (Array.isArray(d.protein) && d.protein.length >= 1) dnaDone.push('Protein translation');
      if (d.mutationApplied || (Array.isArray(d.mutationLog) && d.mutationLog.length > 0)) dnaDone.push('Mutation experiment');
      var dnaTabMap = Object.assign({}, (d.tabsViewed && typeof d.tabsViewed === 'object') ? d.tabsViewed : {}, (d.visitedTabs && typeof d.visitedTabs === 'object') ? d.visitedTabs : {});
      if (d.guidedComplete || Object.keys(dnaTabMap).length >= 3 || (Array.isArray(d.experimentHistory) && d.experimentHistory.length > 0)) {
        dnaDone.push(d.guidedComplete ? 'Guided DNA investigation' : 'Multi-mode exploration');
      }
      bullets.push('Molecular biology milestones (' + dnaDone.length + '/4): ' + (dnaDone.length ? dnaDone.join(', ') : 'Sequence ready'));
      done = dnaDone.length;
      total = 4;
    } else if (toolId === 'calculus') {
      var methods = d.methodsUsed && typeof d.methodsUsed === 'object' ? Object.keys(d.methodsUsed) : [];
      bullets.push('Riemann sum methods explored (' + methods.length + '): ' + (methods.length ? methods.join(', ') : (d.nExplored ? 'Rectangle count adjusted' : 'Exploration ready')));
      done = Math.min(4, methods.length) + (d.nExplored && !methods.length ? 1 : 0);
      total = 4;
    }
    var keysCount = Object.keys(d).length;
    if (!bullets.length) bullets.push('Saved local workspace items: ' + keysCount);
    var summary = bullets[0].slice(0, 90);
    return { bullets: bullets, milestonesDone: done, milestonesTotal: total, summary: summary };
  }

  function formatCerField(val, maxLen) {
    var limit = maxLen || 60;
    if (val == null) return '';
    if (typeof val === 'string' || typeof val === 'number' || typeof val === 'boolean') {
      return String(val).trim().slice(0, limit);
    }
    if (Array.isArray(val)) {
      return val.map(function (v) { return formatCerField(v, 24); }).filter(Boolean).join(', ').slice(0, limit);
    }
    if (typeof val === 'object') {
      var parts = [];
      Object.keys(val).forEach(function (k) {
        if (parts.length >= 4) return;
        var v = val[k];
        if (v == null || v === '' || typeof v === 'object') return;
        var fmt = (typeof v === 'number' && isFinite(v) && !Number.isInteger(v))
          ? Number(v).toFixed(2).replace(/\.?0+$/, '')
          : String(v);
        parts.push(k + '=' + fmt);
      });
      return parts.join(', ').slice(0, limit);
    }
    return '';
  }

  function formatCalcModel(d) {
    if (d.fnText && String(d.fnText).trim()) return String(d.fnText).trim();
    var hasA = typeof d.a === 'number' && isFinite(d.a);
    var hasB = typeof d.b === 'number' && isFinite(d.b);
    var hasC = typeof d.c === 'number' && isFinite(d.c);
    if (!hasA && !hasB && !hasC) return '';
    var a = hasA ? d.a : 0;
    var b = hasB ? d.b : 0;
    var c = hasC ? d.c : 0;
    var terms = [];
    if (a !== 0) terms.push((a === 1 ? '' : (a === -1 ? '-' : a)) + 'x^2');
    if (b !== 0) terms.push((terms.length ? (b > 0 ? ' + ' : ' - ') : (b < 0 ? '-' : '')) + (Math.abs(b) === 1 ? '' : Math.abs(b)) + 'x');
    if (c !== 0 || !terms.length) terms.push((terms.length ? (c > 0 ? ' + ' : ' - ') : (c < 0 ? '-' : '')) + Math.abs(c));
    return 'f(x) = ' + terms.join('');
  }

  function extractLiveCerTrials(toolId, data) {
    var d = (data && typeof data === 'object') ? data : {};
    var rows = [];
    if (toolId === 'graphCalc') {
      var funcs = (Array.isArray(d.funcs) ? d.funcs : []).filter(function (f) { return f && f.expr && String(f.expr).trim(); });
      funcs.slice(0, 4).forEach(function (f, i) {
        var zerosTxt = (i === 0 && Array.isArray(d._zeros) && d._zeros.length)
          ? ('Zeros: ' + d._zeros.slice(0, 3).map(function (z) { return Number(z.x).toFixed(2); }).join(', '))
          : '';
        var interTxt = (i === 0 && Array.isArray(d._intersections) && d._intersections.length)
          ? ('Intersections: ' + d._intersections.slice(0, 2).map(function (pt) { return '(' + Number(pt.x).toFixed(2) + ', ' + Number(pt.y).toFixed(2) + ')'; }).join('; '))
          : '';
        rows.push(['y' + (i + 1) + ' = ' + String(f.expr).trim(), zerosTxt, interTxt]);
      });
    } else if (toolId === 'magnetism') {
      var trials = Array.isArray(d.notebookTrials) ? d.notebookTrials : [];
      trials.slice(0, 4).forEach(function (tr) {
        if (!tr || typeof tr !== 'object') return;
        rows.push([
          formatCerField(tr.station || tr.title || tr.setup || 'Station trial', 60),
          formatCerField(tr.variable || tr.change || tr.setting || '', 60),
          formatCerField(tr.observation || tr.result || tr.reading || '', 90),
        ]);
      });
    } else if (toolId === 'opticsLab') {
      var runsMap = (d.opTrialRuns && typeof d.opTrialRuns === 'object') ? d.opTrialRuns : {};
      Object.keys(runsMap).forEach(function (topic) {
        var list = Array.isArray(runsMap[topic]) ? runsMap[topic] : [];
        list.slice(0, 2).forEach(function (tr) {
          if (rows.length >= 4 || !tr || typeof tr !== 'object') return;
          var setupVal = tr.input != null
            ? tr.input
            : (tr.setup != null
              ? tr.setup
              : (tr.xLabel && tr.x != null ? (tr.xLabel + '=' + tr.x + (tr.xUnit ? ' ' + tr.xUnit : '')) : tr.angle));
          var resultVal = tr.output || tr.result || tr.summary
            || (tr.yLabel && tr.y != null
              ? (tr.yLabel + '=' + (typeof tr.y === 'number' && isFinite(tr.y) ? Number(tr.y).toFixed(2).replace(/\.?0+$/, '') : tr.y) + (tr.yUnit ? ' ' + tr.yUnit : ''))
              : '');
          rows.push([
            topic,
            formatCerField(setupVal, 60),
            formatCerField(resultVal, 90),
          ]);
        });
      });
    } else if (toolId === 'dnaLab') {
      if (d.mRNA && d.mRNA.length) {
        var prot = Array.isArray(d.protein) ? d.protein.slice(0, 8).map(function (p) { return typeof p === 'string' ? p : (p && (p.abbr || p.name || p.code) || ''); }).filter(Boolean).join('-') : '';
        var muts = Array.isArray(d.mutationLog) && d.mutationLog.length ? (d.mutationLog.length + ' mutation(s) logged') : (d.mutationApplied ? 'Mutation tested' : 'Wild-type sequence');
        rows.push([String(d.dna || d.dnaSeq || d.seq || d.sequence || 'DNA template').slice(0, 42), 'mRNA: ' + String(d.mRNA).slice(0, 24) + (prot ? (' → ' + prot) : ''), muts]);
      }
    } else if (toolId === 'calculus') {
      var methods = d.methodsUsed && typeof d.methodsUsed === 'object'
        ? Object.keys(d.methodsUsed).filter(function (k) { return !!d.methodsUsed[k]; })
        : [];
      var calcModel = formatCalcModel(d);
      if (methods.length) {
        methods.slice(0, 4).forEach(function (m) {
          rows.push([String(calcModel || 'Quadratic model').slice(0, 50), m + (d.n ? (' (n=' + d.n + ')') : ''), 'Recorded in Calculus Lab']);
        });
      } else if (calcModel || d.n) {
        rows.push([String(calcModel || 'Quadratic model').slice(0, 50), d.n ? ('Riemann n=' + d.n) : 'Active function model', 'Recorded in Calculus Lab']);
      }
    } else if (toolId === 'physics') {
      var hist = Array.isArray(d.runs) ? d.runs : (Array.isArray(d.runLog) ? d.runLog : (Array.isArray(d.history) ? d.history : []));
      hist.slice(0, 4).forEach(function (r) {
        if (!r || typeof r !== 'object') return;
        var vel = r.vel != null ? r.vel : r.velocity;
        var maxH = r.maxH != null ? r.maxH : r.maxHeight;
        var dragVal = r.drag != null ? r.drag : r.airResist;
        var hasDrag = typeof dragVal === 'number' ? dragVal > 0 : !!dragVal;
        rows.push([
          (r.angle != null ? (r.angle + '°') : '') + (vel != null ? (' @ ' + vel + ' m/s') : ''),
          (r.range != null ? ('Range ' + Number(r.range).toFixed(1) + ' m') : '') + (maxH != null ? (', Peak ' + Number(maxH).toFixed(1) + ' m') : ''),
          hasDrag ? ('Air resistance ON' + (typeof dragVal === 'number' ? (' (drag ' + dragVal + ')') : '')) : 'Ideal gravity',
        ]);
      });
    } else if (toolId === 'algebraCAS') {
      var aHist = Array.isArray(d.history) ? d.history : [];
      aHist.slice(0, 4).forEach(function (item) {
        if (typeof item === 'string') rows.push([item.slice(0, 60), 'Verified in Algebra Lab', '']);
        else if (item && typeof item === 'object') rows.push([String(item.eq || item.expr || '').slice(0, 60), String(item.mode || item.method || 'Step-by-step').slice(0, 50), String(item.result || item.answer || '').slice(0, 60)]);
      });
    } else if (toolId === 'chemBalance') {
      var chemExt = (d._chemExt && typeof d._chemExt === 'object') ? d._chemExt : {};
      var eqBal = Number(chemExt.equationsBalanced) || 0;
      if (eqBal > 0 || Number(d.streak) > 0) {
        rows.push(['Chemical equations balanced: ' + eqBal, 'Best streak: ' + (Number(d.streak) || 0), 'Quiz correct: ' + (Number(chemExt.quizCorrect) || 0)]);
      }
    } else if (toolId === 'punnett') {
      var pCrosses = Number(d._crossCount) || 0;
      var pPresets = Number(d._presetsUsed) || 0;
      if (pCrosses > 0 || pPresets > 0) {
        rows.push(['Genetic crosses: ' + pCrosses, 'Presets explored: ' + pPresets, 'Punnett Square Lab']);
      }
    } else if (toolId === 'statsLab') {
      var sRuns = Number(d.testsRun) || 0;
      var sRes = (d.lastResult && typeof d.lastResult === 'object' && !d.lastResult.error) ? d.lastResult : null;
      if (sRuns > 0 || sRes || d.selectedTest || d.sampleId) {
        var sMethods = [];
        if (d.selectedTest) sMethods.push(String(d.selectedTest));
        if (d.compareMeansRun && sMethods.indexOf('t-test/ANOVA') === -1) sMethods.push('t-test/ANOVA');
        if (d.correlationRun && sMethods.indexOf('Correlation') === -1) sMethods.push('Correlation');
        if (d.regressionRun && sMethods.indexOf('Regression') === -1) sMethods.push('Regression');
        var statParts = [];
        if (sRes) {
          if (sRes.test) statParts.push(String(sRes.test));
          if (typeof sRes.t === 'number' && isFinite(sRes.t)) statParts.push('t=' + sRes.t.toFixed(2));
          if (typeof sRes.f === 'number' && isFinite(sRes.f)) statParts.push('F=' + sRes.f.toFixed(2));
          if (typeof sRes.chi2 === 'number' && isFinite(sRes.chi2)) statParts.push('χ²=' + sRes.chi2.toFixed(2));
          if (typeof sRes.r === 'number' && isFinite(sRes.r)) statParts.push('r=' + sRes.r.toFixed(3));
          if (typeof sRes.r2 === 'number' && isFinite(sRes.r2)) statParts.push('R²=' + sRes.r2.toFixed(3));
          if (typeof sRes.p === 'number' && isFinite(sRes.p)) statParts.push(sRes.p < 0.001 ? 'p<0.001' : ('p=' + sRes.p.toFixed(4)));
          if (!statParts.length && sRes.summary) statParts.push(String(sRes.summary));
        }
        var col1 = (d.sampleId ? ('Dataset: ' + String(d.sampleId)) : 'Statistical runs') + (sRuns > 0 ? (' (' + sRuns + ' run' + (sRuns === 1 ? '' : 's') + ')') : '');
        var col2 = sMethods.join('; ') || (sRes && sRes.test ? String(sRes.test) : 'Descriptive');
        var col3 = statParts.length ? statParts.join(', ') : 'Statistics & Data Lab';
        rows.push([col1.slice(0, 60), col2.slice(0, 60), col3.slice(0, 90)]);
      }
    }
    return rows.slice(0, 4);
  }

  function csvCell(val) {
    var s = String(val == null ? '' : val).replace(/\r\n/g, '\n').replace(/\r/g, '\n');
    if (/^(?:[\t\r\n\v\f\u00A0\uFEFF ]*[=+\-@|]|[\t\r\n])/.test(s)) s = "'" + s;
    if (/[",\n]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
    return s;
  }

  function buildCrossLabCsv(toolId, toolTitle, data, fallbackSummary) {
    var cols = CER_LAB_COLUMNS[toolId] || ['Setup / Variable', 'Measurement / Observation', 'Pattern / Result'];
    var header = ['Trial', cols[0], cols[1], cols[2]].map(csvCell).join(',');
    var trials = extractLiveCerTrials(toolId, data);
    if (!trials.length) {
      var workSum = summarizeStemWork(toolId, toolTitle, data);
      var note = String(fallbackSummary || workSum.summary || 'Session data ready');
      trials = [[String(toolTitle || toolId || 'STEM Lab'), note, 'Milestones ' + workSum.milestonesDone + '/' + workSum.milestonesTotal]];
    }
    var lines = [header];
    trials.forEach(function (row, idx) {
      lines.push([String(idx + 1), row[0] || '', row[1] || '', row[2] || ''].map(csvCell).join(','));
    });
    return lines.join('\r\n') + '\r\n';
  }

  function extractLiveClaim(toolId, data) {
    var d = (data && typeof data === 'object') ? data : {};
    if (toolId === 'magnetism' && d.notebookClaim) return String(d.notebookClaim).trim().slice(0, 260);
    if (toolId === 'punnett') {
      var pClaim = (d.freqDyn && (d.freqDyn.explanation || d.freqDyn.hypothesis)) || (d.iq && d.iq.explanation) || '';
      if (pClaim) return String(pClaim).trim().slice(0, 260);
    }
    if (toolId === 'opticsLab' && d.opObservationNotes && typeof d.opObservationNotes === 'object') {
      var k = Object.keys(d.opObservationNotes).find(function (key) { return d.opObservationNotes[key]; });
      if (k) return String(d.opObservationNotes[k]).trim().slice(0, 260);
    }
    return '';
  }

  function renderSnapshotsHtml(snapshots) {
    if (!snapshots || typeof snapshots !== 'object') return '';
    var list = [];
    if (Array.isArray(snapshots)) {
      snapshots.forEach(function (item) { if (item) list.push(item); });
    } else {
      Object.keys(snapshots).forEach(function (k) {
        var val = snapshots[k];
        if (!val) return;
        if (Array.isArray(val)) {
          val.forEach(function (item) { if (item) list.push(item); });
        } else {
          list.push(val);
        }
      });
    }
    if (!list.length) return '';
    var cards = list.slice(0, 4).map(function (snap, idx) {
      var label = typeof snap === 'object' ? String(snap.label || snap.title || snap.summary || ('Snapshot ' + (idx + 1))) : ('Snapshot ' + (idx + 1));
      var src = typeof snap === 'string' ? snap : (snap && (snap.dataUrl || snap.image || snap.url || ''));
      var safeImg = /^data:image\/(?:png|jpeg|webp);base64,[a-zA-Z0-9+/=]+$/.test(String(src || ''))
        ? '<img src="' + escHtml(src) + '" alt="' + escHtml(label) + '" style="max-width:100%;max-height:170px;display:block;border:1px solid #cbd5e1;border-radius:6px;margin-top:4px">'
        : '';
      var note = (typeof snap === 'object' && snap.note) ? ('<p style="margin:4px 0 0;font-size:.8rem;color:#334155">' + escHtml(snap.note) + '</p>') : '';
      return '<div style="border:1px solid #cbd5e1;border-radius:8px;padding:8px;background:#f8fafc"><strong>' + escHtml(label) + '</strong>' + safeImg + note + '</div>';
    }).join('');
    return '<h2>Captured Lab Snapshots</h2><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;margin-bottom:12px">' + cards + '</div>';
  }

  function buildStemTurnInQrPayload(toolId, toolTitle, student, data) {
    var s = summarizeStemWork(toolId, toolTitle, data);
    return {
      k: 'st-qr/1',
      s: cleanCode(student) || 'Student',
      t: String(toolId || 'stem').slice(0, 24),
      l: String(toolTitle || toolId || 'STEM Lab').slice(0, 48),
      m: s.milestonesDone,
      tot: s.milestonesTotal,
      sum: s.summary,
      d: new Date().toISOString().slice(0, 10),
    };
  }

  function buildWorkEvidenceHtml(toolId, toolTitle, student, data, taskText, snapshots, cerNotes) {
    var d = (data && typeof data === 'object') ? data : {};
    var learner = cleanCode(student) || 'Student';
    var today = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    var summaryObj = summarizeStemWork(toolId, toolTitle, d);
    var bullets = summaryObj.bullets.slice();
    var cleanTask = String(taskText || '').replace(/\s+/g, ' ').trim().slice(0, 240);
    if (cleanTask) bullets = ['Assigned lab goal: ' + cleanTask].concat(bullets);
    var cer = (cerNotes && typeof cerNotes === 'object') ? cerNotes : {};
    var cerHtml = '';
    if (String(cer.claim || '').trim() || String(cer.evidence || '').trim() || String(cer.reasoning || '').trim()) {
      cerHtml = '<h2>Claim – Evidence – Reasoning (CER)</h2><ul>' +
        (String(cer.claim || '').trim() ? ('<li><strong>Claim:</strong> ' + escHtml(String(cer.claim).trim()) + '</li>') : '') +
        (String(cer.evidence || '').trim() ? ('<li><strong>Evidence:</strong> ' + escHtml(String(cer.evidence).trim()) + '</li>') : '') +
        (String(cer.reasoning || '').trim() ? ('<li><strong>Reasoning:</strong> ' + escHtml(String(cer.reasoning).trim()) + '</li>') : '') +
        '</ul>\n';
    }
    var snapHtml = renderSnapshotsHtml(snapshots);

    return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n' +
      '<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; img-src data:; form-action \'none\'; base-uri \'none\'">\n' +
      '<title>' + escHtml(toolTitle) + ' — Student Work Evidence (' + escHtml(learner) + ')</title>\n' +
      '<style>body{font-family:system-ui,-apple-system,sans-serif;max-width:760px;margin:20px auto;padding:24px;color:#0f172a;background:#fff;line-height:1.55}h1{margin:0 0 6px;font-size:1.4rem;color:#1e3a8a}h2{font-size:1.05rem;margin:16px 0 8px}.meta{padding:10px 14px;border-radius:8px;background:#f8fafc;border:1px solid #cbd5e1;font-size:.9rem;margin-bottom:16px}ul{padding-left:20px}li{margin:6px 0}.sigs{display:flex;gap:28px;margin-top:30px;font-size:.84rem;color:#475569}.sig{flex:1;border-top:1.5px solid #64748b;padding-top:6px}@media print{body{margin:0;padding:12px}}</style>\n' +
      '</head>\n<body>\n' +
      '<h1>' + escHtml(toolTitle) + ' — Student Work Summary</h1>\n' +
      '<p class="meta"><strong>Student Code:</strong> ' + escHtml(learner) + ' &middot; <strong>Milestones:</strong> ' + escHtml(summaryObj.milestonesDone + '/' + summaryObj.milestonesTotal) + ' &middot; <strong>Date:</strong> ' + escHtml(today) + ' &middot; <strong>Mode:</strong> Zero-AI Offline Practice</p>\n' +
      '<h2>Recorded Practice &amp; Lab Evidence</h2>\n' +
      '<ul>' + bullets.map(function (b) { return '<li>' + escHtml(b) + '</li>'; }).join('') + '</ul>\n' +
      cerHtml +
      snapHtml +
      '<p style="font-size:.82rem;color:#475569">Generated locally in the browser by AlloFlow Packets (no accounts, no cloud upload). Print or Save as PDF for classroom turn-in or IEP/504 portfolio documentation.</p>\n' +
      '<div class="sigs"><div class="sig">Student / Learner</div><div class="sig">Teacher / Specialist</div><div class="sig">Date</div></div>\n' +
      '</body>\n</html>';
  }

  var CER_LAB_COLUMNS = {
    graphCalc: ['Function / Equation', 'x- & y-Intercepts', 'Key Feature / Intersection'],
    algebraCAS: ['Original Equation', 'Step-by-Step Operations', 'Verified Solution'],
    statsLab: ['Dataset / Variables', 'Test & Statistic (mean, r, t, p)', 'What the Distribution Shows'],
    calculus: ['Function & Interval [a, b]', 'Method & n Rectangles', 'Approx. Area vs. Exact'],
    physics: ['Launch Angle / Speed', 'Range / Peak Height', 'Effect of Gravity or Drag'],
    opticsLab: ['Optical Setup (Lens / Mirror / Slit)', 'Angle / Focal Distance', 'Image or Pattern Observed'],
    magnetism: ['Setup (Compass / Coils / Motor)', 'Variable Changed', 'Field / Strength Observation'],
    chemBalance: ['Unbalanced Reaction', 'Balanced Coefficients', 'Atom Count Check (L = R)'],
    punnett: ['Parent Genotypes (P1 × P2)', 'Offspring Genotype Ratio', 'Phenotype Ratio Observed'],
    dnaLab: ['DNA Template Sequence', 'Transcribed mRNA & Amino Acids', 'Effect of Mutation / Edit']
  };

  function buildCerWorksheetHtml(toolId, toolTitle, taskText, launchUrl, qrDataUrl, liveData, snapshots, cerNotes) {
    var cols = CER_LAB_COLUMNS[toolId] || ['Trial / Setup', 'Measurement / Observation', 'Pattern Noticed'];
    var cleanTask = String(taskText || '').replace(/\s+/g, ' ').trim().slice(0, 240) || ('Investigate ' + toolTitle + ' and record 3 trials of evidence below.');
    var qrBlock = qrDataUrl
      ? '<div class="qr"><img src="' + escHtml(qrDataUrl) + '" alt="Launch QR code"><span>Scan to open lab</span></div>'
      : '';
    var liveRows = liveData ? extractLiveCerTrials(toolId, liveData) : [];
    var cer = (cerNotes && typeof cerNotes === 'object') ? cerNotes : {};
    var liveClaim = String(cer.claim || '').trim() || (liveData ? extractLiveClaim(toolId, liveData) : '');
    var liveEvidence = String(cer.evidence || '').trim();
    var liveReasoning = String(cer.reasoning || '').trim();
    var liveSummary = liveData ? summarizeStemWork(toolId, toolTitle, liveData) : null;
    var rowHtml = '';
    for (var r = 0; r < 4; r++) {
      var tr = liveRows[r] || ['', '', ''];
      rowHtml += '<tr><td><strong>' + (r + 1) + '</strong></td>' +
        '<td>' + (tr[0] ? escHtml(tr[0]) : '&nbsp;') + '</td>' +
        '<td>' + (tr[1] ? escHtml(tr[1]) : '&nbsp;') + '</td>' +
        '<td>' + (tr[2] ? escHtml(tr[2]) : '&nbsp;') + '</td></tr>';
    }
    var evidencePrefill = liveEvidence
      ? ('<div class="prefill">' + escHtml(liveEvidence) + '</div>')
      : ((liveSummary && liveSummary.milestonesDone > 0)
        ? ('<div class="prefill">Recorded session summary: ' + escHtml(liveSummary.bullets.join(' · ')) + '</div>')
        : '');
    var claimPrefill = liveClaim ? ('<div class="prefill">' + escHtml(liveClaim) + '</div>') : '';
    var reasoningPrefill = liveReasoning ? ('<div class="prefill">' + escHtml(liveReasoning) + '</div>') : '';
    var snapHtml = renderSnapshotsHtml(snapshots);

    return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n' +
      '<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; img-src data:; form-action \'none\'; base-uri \'none\'">\n' +
      '<title>NGSS CER Lab Sheet — ' + escHtml(toolTitle) + '</title>\n' +
      '<style>' +
      'body{font-family:system-ui,-apple-system,sans-serif;max-width:820px;margin:14px auto;padding:18px;color:#0f172a;background:#fff;line-height:1.45;font-size:.9rem}' +
      '.hdr{display:flex;justify-content:space-between;align-items:flex-start;gap:14px;border-bottom:2px solid #1d4ed8;padding-bottom:10px;margin-bottom:12px}' +
      '.hdr h1{margin:0 0 4px;font-size:1.3rem;color:#1e3a8a}.meta{font-size:.84rem;color:#334155;margin:4px 0 0}' +
      '.qr{text-align:center;flex:0 0 auto}.qr img{width:86px;height:86px;display:block;border:1px solid #cbd5e1;padding:3px;border-radius:6px}.qr span{font-size:.7rem;color:#475569}' +
      '.goal{padding:9px 12px;border-radius:8px;border:1.5px solid #1d4ed8;background:#eff6ff;margin-bottom:12px}' +
      'h2{margin:12px 0 6px;font-size:1rem;color:#0f172a}' +
      'table{width:100%;border-collapse:collapse;margin-bottom:12px}th,td{border:1px solid #64748b;padding:7px 8px;text-align:left;vertical-align:top}th{background:#f1f5f9;font-size:.82rem}td{height:30px}' +
      '.cer-box{border:1.5px solid #64748b;border-radius:8px;padding:8px 10px;margin-bottom:10px;min-height:66px}' +
      '.cer-box strong{display:block;font-size:.84rem;color:#1e3a8a;margin-bottom:4px}' +
      '.prefill{font-size:.84rem;color:#0f172a;margin-top:4px;white-space:pre-wrap}' +
      '.foot{font-size:.76rem;color:#475569;margin-top:8px}@media(prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important;scroll-behavior:auto!important}}@media(forced-colors:active){body,.goal,.cer-box,table,th,td{background:Canvas!important;color:CanvasText!important;border-color:CanvasText!important}}@media print{body{margin:0;padding:10px}}' +
      '</style>\n</head>\n<body>\n<main>\n' +
      '<div class="hdr"><div><h1>NGSS Lab Investigation: ' + escHtml(toolTitle) + '</h1>' +
      '<p class="meta"><strong>Name / Code:</strong> ________________________ &nbsp;&nbsp; <strong>Period:</strong> ______ &nbsp;&nbsp; <strong>Date:</strong> ______________</p></div>' + qrBlock + '</div>\n' +
      '<div class="goal"><strong>Investigation Goal:</strong> ' + escHtml(cleanTask) + '</div>\n' +
      '<h2>1. Simulation Data &amp; Observations</h2>\n' +
      '<table aria-label="Simulation data and observations"><thead><tr><th scope="col">Trial</th>' + cols.map(function (c) { return '<th scope="col">' + escHtml(c) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      rowHtml +
      '</tbody></table>\n' +
      '<h2>2. Claim – Evidence – Reasoning (CER)</h2>\n' +
      '<div class="cer-box"><strong>Claim (Answer the investigation question in one clear sentence):</strong>' + claimPrefill + '</div>\n' +
      '<div class="cer-box"><strong>Evidence (Cite exact numbers, ratios, or observations from your trials above):</strong>' + evidencePrefill + '</div>\n' +
      '<div class="cer-box"><strong>Reasoning (Explain the scientific or mathematical principle connecting your evidence to your claim):</strong>' + reasoningPrefill + '</div>\n' +
      snapHtml +
      '<p class="foot">Zero-AI offline lab sheet generated by AlloFlow Packets (AGPL-3.0). ' + (launchUrl ? ('Lab link: ' + escHtml(launchUrl)) : '') + '</p>\n' +
      '</main>\n</body>\n</html>';
  }

  var MAX_STATE_ENCODED_LEN = 2048;

  function utf8ToBase64Url(str) {
    var b64 = '';
    if (typeof TextEncoder === 'function' && typeof btoa === 'function') {
      var bytes = new TextEncoder().encode(str);
      var bin = '';
      for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
      b64 = btoa(bin);
    } else if (typeof Buffer !== 'undefined' && typeof Buffer.from === 'function') {
      b64 = Buffer.from(str, 'utf8').toString('base64');
    } else if (typeof btoa === 'function') {
      b64 = btoa(unescape(encodeURIComponent(str)));
    }
    return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function base64UrlToUtf8(raw) {
    var s = String(raw || '').replace(/-/g, '+').replace(/_/g, '/');
    while (s.length % 4) s += '=';
    if (typeof atob === 'function' && typeof TextDecoder === 'function') {
      var bin = atob(s);
      var bytes = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      return new TextDecoder().decode(bytes);
    }
    if (typeof Buffer !== 'undefined' && typeof Buffer.from === 'function') {
      return Buffer.from(s, 'base64').toString('utf8');
    }
    if (typeof atob === 'function') {
      try { return decodeURIComponent(escape(atob(s))); } catch (_) { return ''; }
    }
    return '';
  }

  function isSafeStateKey(k) {
    return typeof k === 'string' && k !== '__proto__' && k !== 'constructor' && k !== 'prototype';
  }

  function pickCleanStr(val, maxLen) {
    if (typeof val !== 'string') return undefined;
    var s = val.replace(/[\r\n\t]+/g, ' ').trim().slice(0, maxLen || 160);
    return s ? s : undefined;
  }

  function pickCleanNum(val) {
    var n = typeof val === 'number' ? val : (typeof val === 'string' && val.trim() !== '' ? Number(val) : NaN);
    return Number.isFinite(n) ? n : undefined;
  }

  function pickCleanNumArray(arr, maxItems) {
    if (!Array.isArray(arr)) return undefined;
    var out = [];
    for (var i = 0; i < arr.length && out.length < (maxItems || 100); i++) {
      var n = pickCleanNum(arr[i]);
      if (n !== undefined) out.push(n);
    }
    return out.length ? out : undefined;
  }

  function sanitizeLabStateForTool(toolId, rawData) {
    if (!rawData || typeof rawData !== 'object' || Array.isArray(rawData)) return null;
    var out = {};
    var copyStr = function (k, maxLen) {
      if (!isSafeStateKey(k) || !Object.prototype.hasOwnProperty.call(rawData, k)) return;
      var v = pickCleanStr(rawData[k], maxLen);
      if (v !== undefined) out[k] = v;
    };
    var copyNum = function (k) {
      if (!isSafeStateKey(k) || !Object.prototype.hasOwnProperty.call(rawData, k)) return;
      var v = pickCleanNum(rawData[k]);
      if (v !== undefined) out[k] = v;
    };
    if (toolId === 'graphCalc') {
      if (Array.isArray(rawData.funcs)) {
        var palette = ['#2563eb', '#dc2626', '#059669', '#7c3aed'];
        var cleanFuncs = [];
        for (var fi = 0; fi < rawData.funcs.length && cleanFuncs.length < 8; fi++) {
          var f = rawData.funcs[fi];
          if (!f || typeof f !== 'object') continue;
          var expr = pickCleanStr(f.expr, 160);
          if (!expr) continue;
          var col = (typeof f.color === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(f.color.trim())) ? f.color.trim() : palette[cleanFuncs.length % palette.length];
          cleanFuncs.push({ expr: expr, color: col, visible: f.visible !== false });
        }
        if (cleanFuncs.length) out.funcs = cleanFuncs;
      }
      copyNum('xMin'); copyNum('xMax'); copyNum('yMin'); copyNum('yMax');
      copyStr('mode', 40);
    } else if (toolId === 'algebraCAS') {
      copyStr('tab', 40); copyStr('mode', 40); copyStr('expr', 160); copyStr('equation', 160);
    } else if (toolId === 'statsLab') {
      copyStr('mode', 40); copyStr('selectedTest', 60); copyStr('sampleId', 60);
      if (rawData.twoColData && typeof rawData.twoColData === 'object' && !Array.isArray(rawData.twoColData)) {
        var tc = rawData.twoColData;
        var aArr = pickCleanNumArray(tc.a, 100);
        var bArr = pickCleanNumArray(tc.b, 100);
        if (aArr && bArr) {
          var pairLen = Math.min(aArr.length, bArr.length);
          var lblA = pickCleanStr(tc.aLabel || tc.labelA, 60) || 'Group A';
          var lblB = pickCleanStr(tc.bLabel || tc.labelB, 60) || 'Group B';
          out.twoColData = {
            a: aArr.slice(0, pairLen),
            b: bArr.slice(0, pairLen),
            aLabel: lblA,
            bLabel: lblB,
            labelA: lblA,
            labelB: lblB,
          };
        }
      }
    } else if (toolId === 'calculus') {
      copyStr('fnText', 160); copyStr('fnMode', 30); copyStr('tab', 40);
      copyNum('a'); copyNum('b'); copyNum('c'); copyNum('x0'); copyNum('xMin'); copyNum('xMax'); copyNum('n');
    } else if (toolId === 'chemBalance') {
      copyStr('subtool', 40); copyStr('equation', 160); copyStr('selectedReaction', 80);
    } else if (toolId === 'physics') {
      copyStr('tab', 40); copyStr('preset', 60);
      copyNum('angle'); copyNum('vel'); copyNum('velocity'); copyNum('height'); copyNum('launchHeight'); copyNum('gravity');
      if (Object.prototype.hasOwnProperty.call(rawData, 'drag')) {
        if (typeof rawData.drag === 'boolean') out.drag = rawData.drag;
        else copyNum('drag');
      }
      if (typeof rawData.airResist === 'boolean') out.airResist = rawData.airResist;
    } else if (toolId === 'opticsLab') {
      copyStr('tab', 40); copyStr('mode', 40); copyStr('lensType', 40);
      copyNum('f'); copyNum('do'); copyNum('ho'); copyNum('lensFocal'); copyNum('lensDo'); copyNum('n1'); copyNum('n2'); copyNum('angle');
    } else if (toolId === 'magnetism') {
      copyStr('tab', 40); copyStr('mode', 40);
      copyNum('current'); copyNum('turns'); copyNum('bField'); copyNum('speed');
    } else if (toolId === 'dnaLab') {
      copyStr('dnaSeq', 240); copyStr('seq', 240); copyStr('dna', 240); copyStr('tab', 40); copyStr('viewMode', 40);
    } else if (toolId === 'punnett') {
      copyStr('subtool', 40); copyStr('mode', 40); copyStr('trait', 80); copyStr('alleleA', 20); copyStr('alleleB', 20);
      ['p1', 'p2'].forEach(function (pk) {
        if (!Object.prototype.hasOwnProperty.call(rawData, pk)) return;
        if (typeof rawData[pk] === 'string') {
          var pv = pickCleanStr(rawData[pk], 20);
          if (pv) out[pk] = pv;
        } else if (Array.isArray(rawData[pk])) {
          var arr = rawData[pk].slice(0, 4).map(function (s) { return pickCleanStr(s, 10); }).filter(Boolean);
          if (arr.length) out[pk] = arr;
        }
      });
    } else {
      return null;
    }
    return Object.keys(out).length ? out : null;
  }

  function encodeLabStateParam(toolId, data) {
    try {
      var clean = sanitizeLabStateForTool(toolId, data);
      if (!clean) return '';
      var encoded = utf8ToBase64Url(JSON.stringify({ v: 1, t: String(toolId || ''), d: clean }));
      if (encoded.length <= MAX_STATE_ENCODED_LEN) return encoded;
      if (toolId === 'statsLab' && clean.twoColData) {
        var trimmed = Object.assign({}, clean, { twoColData: Object.assign({}, clean.twoColData) });
        var cap = trimmed.twoColData.a.length;
        while (cap > 2) {
          cap = Math.floor(cap / 2);
          trimmed.twoColData.a = clean.twoColData.a.slice(0, cap);
          trimmed.twoColData.b = clean.twoColData.b.slice(0, cap);
          encoded = utf8ToBase64Url(JSON.stringify({ v: 1, t: String(toolId || ''), d: trimmed }));
          if (encoded.length <= MAX_STATE_ENCODED_LEN) return encoded;
        }
      }
      if (toolId === 'graphCalc' && Array.isArray(clean.funcs) && clean.funcs.length > 1) {
        for (var n = clean.funcs.length - 1; n >= 1; n--) {
          var sub = Object.assign({}, clean, { funcs: clean.funcs.slice(0, n) });
          encoded = utf8ToBase64Url(JSON.stringify({ v: 1, t: String(toolId || ''), d: sub }));
          if (encoded.length <= MAX_STATE_ENCODED_LEN) return encoded;
        }
      }
      return '';
    } catch (_) {
      return '';
    }
  }

  function decodeLabStateParam(toolId, raw) {
    if (typeof raw !== 'string') return null;
    var trimmed = raw.trim();
    if (!trimmed || trimmed.length > MAX_STATE_ENCODED_LEN || !/^[A-Za-z0-9_-]+$/.test(trimmed)) return null;
    try {
      var jsonText = base64UrlToUtf8(trimmed);
      if (!jsonText || jsonText.length > 8192) return null;
      if (/"(?:__proto__|constructor|prototype)"\s*:/.test(jsonText)) return null;
      var parsed = JSON.parse(jsonText);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
      if (parsed.v !== 1) return null;
      if (parsed.t && String(parsed.t) !== String(toolId || '')) return null;
      return sanitizeLabStateForTool(toolId, parsed.d);
    } catch (_) {
      return null;
    }
  }

  function extractNumericPairsForHandoff(toolId, data, trials) {
    var d = (data && typeof data === 'object') ? data : {};
    var xs = [];
    var ys = [];
    var xLabel = 'Variable X';
    var yLabel = 'Variable Y';
    var pushPair = function (xVal, yVal) {
      if (xs.length >= 100) return;
      var nx = pickCleanNum(xVal);
      var ny = pickCleanNum(yVal);
      if (nx !== undefined && ny !== undefined) {
        xs.push(nx);
        ys.push(ny);
      }
    };

    if (toolId === 'physics') {
      var hist = Array.isArray(d.runs) ? d.runs : (Array.isArray(d.runLog) ? d.runLog : (Array.isArray(d.history) ? d.history : []));
      var uniqueAngles = {};
      var uniqueVels = {};
      hist.forEach(function (r) {
        if (!r || typeof r !== 'object') return;
        var a = pickCleanNum(r.angle);
        var v = pickCleanNum(r.vel != null ? r.vel : r.velocity);
        if (a !== undefined) uniqueAngles[a] = true;
        if (v !== undefined) uniqueVels[v] = true;
      });
      var useVel = Object.keys(uniqueAngles).length <= 1 && Object.keys(uniqueVels).length >= 2;
      xLabel = useVel ? 'Launch velocity (m/s)' : 'Launch angle (°)';
      yLabel = 'Range (m)';
      hist.forEach(function (r) {
        if (!r || typeof r !== 'object') return;
        pushPair(useVel ? (r.vel != null ? r.vel : r.velocity) : r.angle, r.range);
      });
    } else if (toolId === 'opticsLab') {
      var runsMap = (d.opTrialRuns && typeof d.opTrialRuns === 'object') ? d.opTrialRuns : {};
      Object.keys(runsMap).forEach(function (topic) {
        var list = Array.isArray(runsMap[topic]) ? runsMap[topic] : [];
        list.forEach(function (tr) {
          if (!tr || typeof tr !== 'object') return;
          var xVal = tr.x != null ? tr.x : (tr.setup && typeof tr.setup === 'object' ? (tr.setup.lensDo != null ? tr.setup.lensDo : tr.setup.reflDo) : undefined);
          var yVal = tr.y != null ? tr.y : tr.imageDistance;
          if (xs.length === 0) {
            if (tr.xLabel) xLabel = String(tr.xLabel) + (tr.xUnit ? (' (' + tr.xUnit + ')') : '');
            if (tr.yLabel) yLabel = String(tr.yLabel) + (tr.yUnit ? (' (' + tr.yUnit + ')') : '');
          }
          pushPair(xVal, yVal);
        });
      });
    } else if (toolId === 'calculus') {
      var cHist = Array.isArray(d.history) ? d.history : (Array.isArray(d.trials) ? d.trials : []);
      if (cHist.length >= 2) {
        xLabel = 'Subdivisions (n)';
        yLabel = 'Estimate / Error';
        cHist.forEach(function (r) {
          if (!r || typeof r !== 'object') return;
          pushPair(r.n != null ? r.n : r.x, r.error != null ? r.error : (r.area != null ? r.area : r.y));
        });
      }
      if (xs.length < 2 && (pickCleanNum(d.a) !== undefined || pickCleanNum(d.b) !== undefined || pickCleanNum(d.c) !== undefined)) {
        xs = []; ys = [];
        var ca = pickCleanNum(d.a) || 0;
        var cb = pickCleanNum(d.b) || 0;
        var cc = pickCleanNum(d.c) || 0;
        var lo = pickCleanNum(d.xMin) !== undefined ? pickCleanNum(d.xMin) : -3;
        var hi = pickCleanNum(d.xMax) !== undefined ? pickCleanNum(d.xMax) : 3;
        if (hi <= lo) { lo = -3; hi = 3; }
        xLabel = 'x';
        yLabel = formatCalcModel(d) || 'f(x)';
        for (var ci = 0; ci <= 6; ci++) {
          var cx = Number((lo + (hi - lo) * (ci / 6)).toFixed(3));
          var cy = Number((ca * cx * cx + cb * cx + cc).toFixed(4));
          pushPair(cx, cy);
        }
      }
    } else if (toolId === 'graphCalc') {
      var pts = Array.isArray(d.points) ? d.points : (Array.isArray(d.table) ? d.table : (Array.isArray(d._intersections) ? d._intersections : []));
      xLabel = 'x';
      yLabel = 'y';
      pts.forEach(function (pt) {
        if (!pt || typeof pt !== 'object') return;
        pushPair(pt.x, pt.y);
      });
    } else if (toolId === 'magnetism') {
      var mTrials = Array.isArray(d.notebookTrials) ? d.notebookTrials : [];
      xLabel = 'Input variable';
      yLabel = 'Measured reading';
      mTrials.forEach(function (tr) {
        if (!tr || typeof tr !== 'object') return;
        var mX = tr.current != null ? tr.current : (tr.turns != null ? tr.turns : (tr.distance != null ? tr.distance : tr.variable));
        var mY = tr.field != null ? tr.field : (tr.reading != null ? tr.reading : tr.observation);
        pushPair(mX, mY);
      });
    }

    if (xs.length < 2 && Array.isArray(trials) && trials.length >= 2) {
      xs = []; ys = [];
      var cols = CER_LAB_COLUMNS[toolId] || ['Setup / Variable', 'Measurement / Observation', 'Pattern / Result'];
      xLabel = cols[0];
      yLabel = cols[1];
      var firstNum = function (txt) {
        var m = String(txt == null ? '' : txt).match(/-?\d+(?:\.\d+)?/);
        return m ? Number(m[0]) : undefined;
      };
      trials.forEach(function (row) {
        if (!Array.isArray(row)) return;
        var rx = firstNum(row[0]);
        var ry = firstNum(row[1]);
        if (ry === undefined) ry = firstNum(row[2]);
        pushPair(rx, ry);
      });
    }

    if (xs.length < 2) return null;
    return { xLabel: String(xLabel).slice(0, 60), yLabel: String(yLabel).slice(0, 60), xValues: xs, yValues: ys };
  }

  function parseLaunchHash() {
    var raw = String((window.location && window.location.hash) || '').replace(/^#/, '');
    var params = new URLSearchParams(raw);
    return {
      student: cleanCode(params.get('student') || ''),
      grade: cleanGrade(params.get('grade') || ''),
      zen: params.get('zen') === '1',
      preset: String(params.get('preset') || '').trim().toLowerCase(),
      mode: cleanMode(params.get('mode') || ''),
      expr: String(params.get('expr') || '').trim().slice(0, 160),
      state: String(params.get('state') || '').trim(),
      handoff: params.get('handoff') === '1',
      task: String(params.get('task') || '').replace(/[\r\n\t]+/g, ' ').replace(/\s{2,}/g, ' ').trim().slice(0, 240),
    };
  }

  function applyLaunchOverrides(toolId, saved, launch) {
    var base = (saved && typeof saved === 'object') ? Object.assign({}, saved) : {};
    if (!launch) return base;
    if (launch.state) {
      var decodedState = decodeLabStateParam(toolId, launch.state);
      if (decodedState) {
        Object.keys(decodedState).forEach(function (k) {
          if (isSafeStateKey(k)) base[k] = decodedState[k];
        });
      }
    }
    if (launch.mode) {
      var m = launch.mode;
      if (toolId === 'opticsLab') {
        base.mode = m;
      } else if (toolId === 'statsLab') {
        if (m === 'data' || m === 'describe') {
          base.mode = 'data';
        } else if (m === 'compare' || m === 'ttest_independent') {
          base.mode = 'test';
          base.selectedTest = 'ttest_independent';
        } else if (m === 'ttest_paired') {
          base.mode = 'test';
          base.selectedTest = 'ttest_paired';
        } else if (m === 'regression' || m === 'pearson' || m === 'correlation') {
          base.mode = 'test';
          base.selectedTest = 'pearson';
        } else if (m === 'spearman') {
          base.mode = 'test';
          base.selectedTest = 'spearman';
        } else {
          base.mode = m;
        }
      } else if (toolId === 'punnett') {
        if (m === 'dihybrid') {
          base.subtool = 'cross';
          base.mode = 'dihybrid';
        } else {
          base.subtool = m;
        }
      } else if (toolId === 'algebraCAS') {
        if (m === 'solver' || m === 'solve') {
          base.tab = 'solve';
          base.mode = 'solve';
        } else if (m === 'factor' || m === 'simplify' || m === 'expand') {
          base.tab = 'solve';
          base.mode = m;
        } else {
          base.tab = m;
        }
      } else if (toolId === 'physics') {
        if (m === 'projectile') base.tab = 'missions';
        else if (m === 'collisions') base.tab = 'analyze';
        else if (m === 'myths') base.tab = 'learn';
        else base.tab = m;
      } else if (toolId === 'chemBalance') {
        base.subtool = m === 'types' ? 'reactions' : m;
      } else if (toolId === 'magnetism' || toolId === 'dnaLab' || toolId === 'calculus') {
        base.tab = m;
      }
    }
    if (launch.expr) {
      if (toolId === 'graphCalc') {
        var palette = ['#2563eb', '#dc2626', '#059669', '#7c3aed'];
        var exprs = launch.expr.split(';').map(function (s) { return s.trim(); }).filter(Boolean).slice(0, 4);
        if (exprs.length) {
          base.funcs = exprs.map(function (expr, idx) {
            return { expr: expr, color: palette[idx % palette.length], visible: true };
          });
        }
      } else if (toolId === 'calculus') {
        base.fnMode = 'typed';
        base.fnText = launch.expr;
      }
    }
    return base;
  }

  function makeIconComponent(name) {
    return function StemIcon(props) {
      var React = window.React;
      if (!React) return null;
      var p = Object.assign({ width: 16, height: 16, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true' }, props || {});
      var path = 'M12 5v14M5 12h14';
      if (name === 'ArrowLeft') path = 'M19 12H5M12 19l-7-7 7-7';
      else if (name === 'X') path = 'M18 6 6 18M6 6l12 12';
      else if (name === 'Calculator') path = 'M4 2h16v20H4zM8 6h8M8 11h2M14 11h2M8 15h2M14 15h2';
      else if (name === 'Sparkles') path = 'M12 3l1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5z';
      else if (name === 'GripVertical') path = 'M9 5h.01M9 12h.01M9 19h.01M15 5h.01M15 12h.01M15 19h.01';
      return React.createElement('svg', p, React.createElement('path', { d: path }));
    };
  }

  function buildIconsProxy() {
    var cache = {};
    ['ArrowLeft', 'X', 'Calculator', 'Sparkles', 'GripVertical'].forEach(function (k) {
      cache[k] = makeIconComponent(k);
    });
    if (typeof Proxy === 'function') {
      return new Proxy(cache, {
        get: function (target, prop) {
          if (typeof prop !== 'string') return target[prop];
          if (!target[prop]) target[prop] = makeIconComponent(prop);
          return target[prop];
        },
      });
    }
    return cache;
  }

  function installMinimalStemLab() {
    window.StemLab = window.StemLab || {};
    window.StemLab.tools = window.StemLab.tools || {};
    if (typeof window.StemLab.registerTool !== 'function') {
      window.StemLab.registerTool = function (id, def) { window.StemLab.tools[id] = def; };
    }
    if (typeof window.StemLab.isRegistered !== 'function') {
      window.StemLab.isRegistered = function (id) {
        return !!(window.StemLab.tools[id] || Object.prototype.hasOwnProperty.call(SUITE_TOOL_ROUTES, id));
      };
    }
    if (typeof window.StemLab.renderTool !== 'function') {
      window.StemLab.renderTool = function (id, ctx) {
        var tool = window.StemLab.tools[id];
        if (!tool || typeof tool.render !== 'function') return null;
        return tool.render(ctx);
      };
    }
    if (typeof window.StemLab.writeClipboard !== 'function') {
      window.StemLab.writeClipboard = function (text) {
        var val = String(text == null ? '' : text);
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          return navigator.clipboard.writeText(val);
        }
        return Promise.reject(new Error('Clipboard unavailable'));
      };
    }
    if (typeof window.StemLab.openSafePopup !== 'function') {
      window.StemLab.openSafePopup = function (html, filename) {
        try {
          var blob = new Blob([String(html || '')], { type: 'text/html;charset=utf-8' });
          var url = URL.createObjectURL(blob);
          var win = window.open(url, '_blank', 'noopener');
          if (!win) {
            var a = document.createElement('a');
            a.href = url;
            a.download = filename || 'alloflow-stem-export.html';
            document.body.appendChild(a);
            a.click();
            a.remove();
          }
          setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, 30000);
          return { ok: true };
        } catch (_) {
          return { ok: false };
        }
      };
    }
    window.StemLab.writeCrossLabHandoff = writeCrossLabHandoff;
    window.StemLab.readCrossLabHandoff = readCrossLabHandoff;
    window.StemLab.clearCrossLabHandoff = clearCrossLabHandoff;
  }

  function showToast(msg) {
    var host = document.getElementById('stem-toast-region');
    if (!host) return;
    while (host.firstChild) host.removeChild(host.firstChild);
    if (!msg) return;
    var pill = document.createElement('div');
    pill.className = 'stem-toast-pill';
    pill.textContent = String(msg);
    host.appendChild(pill);
    setTimeout(function () {
      if (pill.parentNode === host) pill.remove();
    }, 3200);
  }

  function announceSr(msg) {
    var region = document.getElementById('stem-sr-live');
    if (!region) return;
    region.textContent = '';
    setTimeout(function () { region.textContent = String(msg || ''); }, 30);
  }

  function readThemeState() {
    var el = document.documentElement;
    var dataTheme = String((el && el.getAttribute('data-theme')) || '').toLowerCase();
    var readTheme = String((el && el.getAttribute('data-reading-theme')) || '').toLowerCase();
    var udlHc = !!(el && el.getAttribute('data-udl-hc') === '1');
    var udlWarm = !!(el && el.getAttribute('data-udl-warm') === '1');
    var prefersDark = false;
    var reduceMotion = false;
    try {
      prefersDark = !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
      reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (_) {}
    var classContrast = !!(el && el.classList.contains('theme-contrast') && el.getAttribute('data-stem-hc-source') !== 'udl');
    var explicitContrast = dataTheme === 'contrast' || readTheme === 'highcontrast' || classContrast;
    var isContrast = udlHc || explicitContrast;
    var explicitLight = udlWarm || dataTheme === 'light' || dataTheme === 'warm' || dataTheme === 'sepia' || dataTheme === 'dim' || readTheme === 'default' || readTheme === 'warm' || readTheme === 'sepia' || readTheme === 'dim';
    var isDark = !isContrast && (dataTheme === 'dark' || readTheme === 'dark' || (!!(el && el.classList.contains('theme-dark')) && !udlWarm) || (!explicitLight && prefersDark));
    return {
      isContrast: isContrast,
      fromUdlHc: udlHc && !explicitContrast,
      isDark: isDark,
      reduceMotion: reduceMotion,
      theme: isContrast ? 'contrast' : (isDark ? 'dark' : 'light'),
    };
  }

  function syncThemeDom(rootEl, state) {
    var el = document.documentElement;
    if (!el || !state) return;
    if (state.isContrast && state.fromUdlHc) el.setAttribute('data-stem-hc-source', 'udl');
    else if (!state.isContrast) el.removeAttribute('data-stem-hc-source');
    el.classList.toggle('theme-contrast', !!state.isContrast);
    el.classList.toggle('theme-dark', !!state.isDark);
    el.setAttribute('data-stem-theme', state.theme);
    if (rootEl) rootEl.setAttribute('data-stem-theme', state.theme);
  }

  function isSrQuiet() {
    try {
      if (window.AlloPacketUdl && typeof window.AlloPacketUdl.isScreenReaderQuiet === 'function' && window.AlloPacketUdl.isScreenReaderQuiet()) return true;
      var de = document.documentElement;
      if (de && de.dataset && (de.dataset.udlSrQuiet === '1' || de.dataset.alloSrQuiet === '1')) return true;
    } catch (_) {}
    return false;
  }

  function playHostBeep(kind) {
    try {
      if (isSrQuiet()) return;
      if ((typeof window.__alloIsGlobalMuted === 'function' && window.__alloIsGlobalMuted()) || window._alloGlobalMute || window.__alloGlobalMuted) return;
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      var ac = window.__alloStemHostAc || (window.__alloStemHostAc = new AC());
      if (ac.state === 'suspended' && ac.resume) ac.resume();
      var osc = ac.createOscillator();
      var gain = ac.createGain();
      osc.type = kind === 'error' ? 'triangle' : 'sine';
      osc.frequency.value = kind === 'success' ? 660 : (kind === 'error' ? 220 : 520);
      gain.gain.value = 0.05;
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start();
      osc.stop(ac.currentTime + 0.08);
    } catch (_) {}
  }

  function speakHostText(text, opts) {
    var clean = String(text || '').replace(/\s+/g, ' ').trim();
    if (!clean) return;
    try {
      if (isSrQuiet() && opts && opts.auto === true) return;
      if ((typeof window.__alloIsGlobalMuted === 'function' && window.__alloIsGlobalMuted()) || window._alloGlobalMute || window.__alloGlobalMuted) return;
      if (window.speechSynthesis && typeof SpeechSynthesisUtterance === 'function') {
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(new SpeechSynthesisUtterance(clean));
      }
    } catch (_) {}
  }

  if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
    var onStemHostSrQuiet = function () {
      if (isSrQuiet() && window.speechSynthesis && typeof window.speechSynthesis.cancel === 'function') {
        try { window.speechSynthesis.cancel(); } catch (_) {}
      }
    };
    window.addEventListener('alloflow:udl-change', onStemHostSrQuiet);
    window.addEventListener('alloflow-udl-change', onStemHostSrQuiet);
  }

  var _qrCryptoPromise = null;
  function ensureQrCrypto() {
    if (window.AlloPacketQrCrypto && typeof window.AlloPacketQrCrypto.qrPngDataUrl === 'function') {
      return Promise.resolve(window.AlloPacketQrCrypto);
    }
    if (_qrCryptoPromise) return _qrCryptoPromise;
    _qrCryptoPromise = new Promise(function (resolve) {
      var finish = function () {
        var api = window.AlloPacketQrCrypto && typeof window.AlloPacketQrCrypto.qrPngDataUrl === 'function' ? window.AlloPacketQrCrypto : null;
        if (!api) _qrCryptoPromise = null;
        resolve(api);
      };
      if (typeof document === 'undefined') {
        finish();
        return;
      }
      var existing = document.querySelector('script[data-stem-qr-crypto="1"]');
      if (existing) {
        existing.addEventListener('load', finish, { once: true });
        existing.addEventListener('error', finish, { once: true });
        return;
      }
      var s = document.createElement('script');
      s.src = 'packets_qr_crypto.js';
      s.async = true;
      s.setAttribute('data-stem-qr-crypto', '1');
      s.onload = finish;
      s.onerror = finish;
      (document.head || document.documentElement).appendChild(s);
    });
    return _qrCryptoPromise;
  }

  var _mailboxLitePromise = null;
  function ensureMailboxLite() {
    if (window.AlloPacketMailboxLiteTurnIn && typeof window.AlloPacketMailboxLiteTurnIn.sendStudentResult === 'function') {
      return Promise.resolve(window.AlloPacketMailboxLiteTurnIn);
    }
    if (_mailboxLitePromise) return _mailboxLitePromise;
    _mailboxLitePromise = new Promise(function (resolve) {
      var finish = function () {
        var api = window.AlloPacketMailboxLiteTurnIn && typeof window.AlloPacketMailboxLiteTurnIn.sendStudentResult === 'function'
          ? window.AlloPacketMailboxLiteTurnIn
          : null;
        if (!api) _mailboxLitePromise = null;
        resolve(api);
      };
      if (typeof document === 'undefined') {
        finish();
        return;
      }
      var existing = document.querySelector('script[data-stem-mailbox-lite="1"]');
      if (existing) {
        existing.addEventListener('load', finish, { once: true });
        existing.addEventListener('error', finish, { once: true });
        return;
      }
      var s = document.createElement('script');
      s.src = 'packets_mailbox_lite_turnin.js';
      s.async = true;
      s.setAttribute('data-stem-mailbox-lite', '1');
      s.onload = finish;
      s.onerror = finish;
      (document.head || document.documentElement).appendChild(s);
    });
    return _mailboxLitePromise;
  }

  var LITE_ENDPOINT_RE = /^https:\/\/script\.google\.com\/(?:a\/macros\/([A-Za-z0-9.-]+)\/|macros\/)s\/[A-Za-z0-9_-]+\/exec$/;
  var LITE_ROOM_CODE_RE = /^[A-Z0-9]{4,8}$/;
  var LITE_ROOM_KEY_RE = /^L1\.[a-f0-9]{64}$/;

  function extractLiteTurnInToken(input) {
    var raw = String(input || '').trim();
    if (!raw) return '';
    var frag = raw.indexOf('#') >= 0 ? raw.slice(raw.indexOf('#') + 1) : raw;
    if (frag.indexOf('lite-turnin=') >= 0) {
      try {
        var vals = new URLSearchParams(frag).getAll('lite-turnin');
        if (vals.length === 1 && /^[A-Za-z0-9_-]{16,2048}$/.test(vals[0])) return vals[0];
      } catch (_) {}
      return '';
    }
    if (/^[A-Za-z0-9_-]{16,2048}$/.test(raw)) return raw;
    return '';
  }

  function parseLiteTurnInHash(hashOrUrl) {
    if (window.AlloPacketMailboxLiteTurnIn && typeof window.AlloPacketMailboxLiteTurnIn.parseStudentTurnInHash === 'function') {
      try {
        return window.AlloPacketMailboxLiteTurnIn.parseStudentTurnInHash(hashOrUrl);
      } catch (_) {}
    }
    var token = extractLiteTurnInToken(hashOrUrl);
    if (!token) return null;
    try {
      var jsonText = base64UrlToUtf8(token);
      if (!jsonText || /"(?:__proto__|constructor|prototype)"\s*:/.test(jsonText)) return null;
      var parsed = JSON.parse(jsonText);
      if (!parsed || typeof parsed !== 'object' || parsed.v !== 1) return null;
      var endpoint = String(parsed.u || '').trim();
      var code = String(parsed.c || '').trim().toUpperCase();
      var roomKey = String(parsed.k || '').trim();
      if (!endpoint || endpoint.length > 1024 || !LITE_ENDPOINT_RE.test(endpoint)) return null;
      if (!LITE_ROOM_CODE_RE.test(code) || !LITE_ROOM_KEY_RE.test(roomKey)) return null;
      return { endpoint: endpoint, code: code, roomKey: roomKey };
    } catch (_) {
      return null;
    }
  }

  var LAB_KEYBOARD_TIPS = {
    graphCalc: [
      'Tab into function rows (y1–y4) and press Enter or click Analyze to scan zeros and intersections.',
      'Use Left/Right arrows inside the Describe & Hear explorer to step between zeros, extrema, and y-intercepts.',
      'Press Hear Graph for stereo pitch sonification (pitch tracks y-value, stereo pan sweeps left to right).'
    ],
    algebraCAS: [
      'Tab through operation buttons (+, −, ×, ÷) on the Balance Scale and press Enter or Space to apply to both sides.',
      'Use Tab + Enter in the symbolic solver to inspect step-by-step transformations and check solutions.'
    ],
    statsLab: [
      'Tab across analysis tabs (Describe, Compare Means, Correlation, Regression) and use Enter/Space to run tests.',
      'Open the Accessible Graph panel on plots to hear distributions and step through summary statistics.'
    ],
    calculus: [
      'Use Left/Right, Home, and End keys on the mode tab bar to switch between Riemann Sums, Derivatives, and Missions.',
      'Use Arrow keys on sliders (n rectangles, a, b, c) and open Describe & Hear to sonify f(x) and step key points.'
    ],
    physics: [
      'Adjust Launch Angle, Speed, Gravity, and Air Resistance sliders with Left/Right or PageUp/PageDown keys.',
      'Press Launch with Enter/Space and open the Accessible Graph panel to hear trajectory curves.'
    ],
    opticsLab: [
      'Use Left/Right arrows on station tabs (Reflection, Refraction, Lenses, Interference, Diffraction, Polarization).',
      'Use Arrow keys on focal length, object distance, and angle sliders; open Accessible Graph for wave-intensity audio.'
    ],
    magnetism: [
      'Use Left/Right, Home, and End on the Station Passport tablist to switch stations (Field, Coil, Motor, Generator, Earth).',
      'Use Arrow keys on coil turns, current, and field sliders; results announce live to screen readers.'
    ],
    chemBalance: [
      'Tab to coefficient −/+ steppers for each reactant and product and press Enter/Space to balance atom counts.',
      'Live atom balance announcements confirm when left and right sides match (Conservation of Mass).'
    ],
    punnett: [
      'Tab across parent allele selectors and inheritance modes (Complete, Incomplete, Codominant, Dihybrid, Pedigree).',
      'Press Space/Enter to update crosses and hear genotype and phenotype ratio summaries.'
    ],
    dnaLab: [
      'Tab across DNA workflow routes (Build, Replicate, Transcribe, Translate, Mutate, CRISPR) and press Enter/Space.',
      'Use the accessible sequence controls and audio feedback to inspect codon-to-amino-acid shifts after mutations.'
    ]
  };

  function isEditableTarget(node) {
    if (!node || typeof node !== 'object') return false;
    var tag = String(node.tagName || '').toUpperCase();
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
    if (node.isContentEditable) return true;
    if (typeof node.closest === 'function' && node.closest('[contenteditable="true"], [contenteditable=""]')) return true;
    return false;
  }

  var _booted = false;
  function bootStandaloneStemTool() {
    if (_booted) return;
    installMinimalStemLab();
    var rootEl = document.getElementById('stem-standalone-root');
    if (!rootEl) return;
    var toolId = String(rootEl.getAttribute('data-tool-id') || '').trim();
    var toolTitle = String(rootEl.getAttribute('data-tool-title') || toolId).trim();
    if (!toolId || !window.React || !window.ReactDOM || !window.StemLab.tools[toolId]) {
      if (document.readyState === 'complete') {
        rootEl.textContent = 'Could not load ' + toolTitle + '. Check that all local scripts are present.';
      }
      return;
    }
    _booted = true;

    // Bind shell/surface attributes so every lab's WCAG 1.4.3 HC & dark CSS activates in standalone mode.
    rootEl.setAttribute('data-stem-tool-shell', toolId);
    rootEl.setAttribute('data-stem-tool-surface', toolId);

    var launch = parseLaunchHash();
    var activeStudent = launch.student || '';
    var activeGrade = launch.grade || '6-8';
    var activeTask = launch.task || '';
    var icons = buildIconsProxy();

    if (launch.preset === 'low-vision' || launch.preset === 'high-contrast') {
      document.documentElement.setAttribute('data-theme', 'contrast');
    } else if (launch.preset === 'dyslexia') {
      if (window.AlloPacketPage && typeof window.AlloPacketPage.setReadingFont === 'function') {
        window.AlloPacketPage.setReadingFont('lexend');
      } else {
        document.documentElement.setAttribute('data-packets-font', 'lexend');
      }
    }
    var initialTheme = readThemeState();
    syncThemeDom(rootEl, initialTheme);

    var taskBanner = document.getElementById('stem-task-banner');
    if (taskBanner && activeTask) {
      while (taskBanner.firstChild) taskBanner.removeChild(taskBanner.firstChild);
      var tLbl = document.createElement('strong');
      tLbl.textContent = "Today's Lab Goal";
      var tBody = document.createElement('span');
      tBody.textContent = activeTask;
      taskBanner.append(tLbl, tBody);
      taskBanner.hidden = false;
    }

    function loadSaved(studentCode) {
      try {
        var raw = window.localStorage.getItem(storageKey(toolId, studentCode));
        if (!raw) return {};
        var parsed = JSON.parse(raw);
        return (parsed && typeof parsed === 'object') ? parsed : {};
      } catch (_) {
        return {};
      }
    }

    function saveData(studentCode, obj) {
      try {
        window.localStorage.setItem(storageKey(toolId, studentCode), JSON.stringify(obj || {}));
      } catch (_) {}
    }

    function loadCerNotes(studentCode) {
      try {
        var raw = window.localStorage.getItem(cerStorageKey(toolId, studentCode));
        if (!raw) return { claim: '', evidence: '', reasoning: '' };
        var parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== 'object') return { claim: '', evidence: '', reasoning: '' };
        return {
          claim: String(parsed.claim || '').slice(0, 600),
          evidence: String(parsed.evidence || '').slice(0, 800),
          reasoning: String(parsed.reasoning || '').slice(0, 800),
        };
      } catch (_) {
        return { claim: '', evidence: '', reasoning: '' };
      }
    }

    function saveCerNotes(studentCode, notes) {
      try {
        var clean = {
          claim: String((notes && notes.claim) || '').slice(0, 600),
          evidence: String((notes && notes.evidence) || '').slice(0, 800),
          reasoning: String((notes && notes.reasoning) || '').slice(0, 800),
        };
        window.localStorage.setItem(cerStorageKey(toolId, studentCode), JSON.stringify(clean));
      } catch (_) {}
    }

    // Surface incoming cross-lab handoff banner if another standalone lab sent data for this learner.
    var setToolDataRef = { current: null };
    var refreshShareRef = { current: null };
    var incomingHandoff = readCrossLabHandoff(activeStudent, toolId);
    if (incomingHandoff && taskBanner && taskBanner.parentNode && !document.getElementById('stem-handoff-banner')) {
      var sourceTitle = String(incomingHandoff.sourceTitle || incomingHandoff.fromTitle || incomingHandoff.from || 'STEM Lab');
      var handoffCsv = String(incomingHandoff.csvText || buildCrossLabCsv(incomingHandoff.from || '', sourceTitle, {}, incomingHandoff.summary || ''));
      var hBanner = document.createElement('div');
      hBanner.id = 'stem-handoff-banner';
      hBanner.className = 'stem-handoff-banner';
      hBanner.setAttribute('role', 'region');
      hBanner.setAttribute('aria-label', 'Cross-lab handoff data');
      var hText = document.createElement('div');
      hText.className = 'stem-handoff-text';
      var hStrong = document.createElement('strong');
      hStrong.textContent = 'From ' + sourceTitle + ': ';
      var hSpan = document.createElement('span');
      hSpan.textContent = String(incomingHandoff.summary || 'Session data ready.');
      hText.append(hStrong, hSpan);
      var hActs = document.createElement('div');
      hActs.className = 'stem-handoff-actions';

      var handoffPairs = incomingHandoff.numericPairs;
      var hasLoadablePairs = toolId === 'statsLab'
        && handoffPairs && typeof handoffPairs === 'object'
        && Array.isArray(handoffPairs.xValues) && Array.isArray(handoffPairs.yValues)
        && handoffPairs.xValues.length >= 2 && handoffPairs.yValues.length >= 2;
      if (hasLoadablePairs) {
        var loadStatsBtn = document.createElement('button');
        loadStatsBtn.type = 'button';
        loadStatsBtn.id = 'stem-handoff-load-stats';
        loadStatsBtn.className = 'stem-host-btn stem-host-btn-primary';
        loadStatsBtn.textContent = 'Load into Stats Lab';
        loadStatsBtn.addEventListener('click', function () {
          var nPairs = Math.min(100, handoffPairs.xValues.length, handoffPairs.yValues.length);
          var xs = [];
          var ys = [];
          for (var pi = 0; pi < nPairs; pi++) {
            var nx = pickCleanNum(handoffPairs.xValues[pi]);
            var ny = pickCleanNum(handoffPairs.yValues[pi]);
            if (nx !== undefined && ny !== undefined) {
              xs.push(nx);
              ys.push(ny);
            }
          }
          if (xs.length < 2) {
            showToast('Not enough numeric data pairs to load.');
            announceSr('Not enough numeric data pairs to load.');
            return;
          }
          var xLbl = pickCleanStr(handoffPairs.xLabel, 60) || 'Variable X';
          var yLbl = pickCleanStr(handoffPairs.yLabel, 60) || 'Variable Y';
          var twoCol = { a: xs, b: ys, aLabel: xLbl, bLabel: yLbl, labelA: xLbl, labelB: yLbl };
          if (typeof setToolDataRef.current === 'function') {
            setToolDataRef.current(function (prev) {
              var cur = (prev && prev[toolId]) || {};
              var nextSlice = Object.assign({}, cur, { twoColData: twoCol, mode: 'data', selectedTest: 'pearson' });
              var out = Object.assign({}, prev);
              out[toolId] = nextSlice;
              return out;
            });
          } else {
            var nextLocal = Object.assign({}, liveDataRef.current || {}, { twoColData: twoCol, mode: 'data', selectedTest: 'pearson' });
            liveDataRef.current = nextLocal;
            saveData(activeStudent, nextLocal);
          }
          var msg = 'Loaded ' + xs.length + ' data pairs into Stats Lab.';
          showToast(msg);
          announceSr(msg);
        });
        hActs.appendChild(loadStatsBtn);
      }

      var copyCsvBtn = document.createElement('button');
      copyCsvBtn.type = 'button';
      copyCsvBtn.id = 'stem-handoff-copy-csv';
      copyCsvBtn.className = 'stem-host-btn';
      copyCsvBtn.textContent = 'Copy trials as CSV';
      copyCsvBtn.addEventListener('click', function () {
        window.StemLab.writeClipboard(handoffCsv).then(function () {
          showToast('Copied trials as CSV to clipboard.');
          announceSr('Copied trials as CSV to clipboard.');
        }).catch(function () {
          showToast('Clipboard unavailable — use Download trials (.csv).');
          announceSr('Clipboard unavailable. Use Download trials CSV instead.');
        });
      });

      var downloadCsvBtn = document.createElement('button');
      downloadCsvBtn.type = 'button';
      downloadCsvBtn.id = 'stem-handoff-download-csv';
      downloadCsvBtn.className = 'stem-host-btn';
      downloadCsvBtn.textContent = 'Download trials (.csv)';
      downloadCsvBtn.addEventListener('click', function () {
        try {
          var blob = new Blob(['\uFEFF' + handoffCsv], { type: 'text/csv;charset=utf-8' });
          var dlUrl = URL.createObjectURL(blob);
          var a = document.createElement('a');
          a.href = dlUrl;
          a.download = 'alloflow-stem-trials.csv';
          document.body.appendChild(a);
          a.click();
          a.remove();
          setTimeout(function () { try { URL.revokeObjectURL(dlUrl); } catch (_) {} }, 10000);
          showToast('Downloaded alloflow-stem-trials.csv.');
          announceSr('Downloaded cross-lab trials as CSV.');
        } catch (_) {
          showToast('Could not download CSV in this browser.');
          announceSr('Could not download CSV.');
        }
      });

      var dismissHBtn = document.createElement('button');
      dismissHBtn.type = 'button';
      dismissHBtn.id = 'stem-handoff-dismiss';
      dismissHBtn.className = 'stem-host-btn';
      dismissHBtn.textContent = 'Dismiss';
      dismissHBtn.addEventListener('click', function () {
        clearCrossLabHandoff(activeStudent);
        hBanner.remove();
        announceSr('Dismissed cross-lab handoff banner.');
      });

      hActs.append(copyCsvBtn, downloadCsvBtn, dismissHBtn);
      hBanner.append(hText, hActs);
      taskBanner.parentNode.insertBefore(hBanner, taskBanner.nextSibling);
    }

    var learnerPill = document.getElementById('stem-host-learner-pill');
    function syncPill(dataSlice) {
      if (!learnerPill) return;
      var gradeTag = activeGrade ? (' · Grades ' + activeGrade) : '';
      var ms = summarizeStemWork(toolId, toolTitle, dataSlice || {});
      var progressTag = ' · ' + ms.milestonesDone + '/' + ms.milestonesTotal + ' milestones';
      learnerPill.textContent = activeStudent
        ? ('Learner: ' + activeStudent + gradeTag + progressTag + ' · Zero AI · Local only')
        : ('Local practice' + gradeTag + progressTag + ' · Zero AI · No account');
    }

    function buildCrossLabHref(targetId, extraParams) {
      var targetFile = SUITE_TOOL_ROUTES[targetId];
      if (!targetFile) return '';
      var parts = [];
      if (activeStudent) parts.push('student=' + encodeURIComponent(activeStudent));
      if (document.body && document.body.classList.contains('packets-focus-mode')) parts.push('zen=1');
      else if (launch.zen) parts.push('zen=1');
      if (launch.preset) parts.push('preset=' + encodeURIComponent(launch.preset));
      if (activeGrade && activeGrade !== '6-8') parts.push('grade=' + encodeURIComponent(activeGrade));
      if (extraParams && typeof extraParams === 'object') {
        Object.keys(extraParams).forEach(function (k) {
          if (extraParams[k]) parts.push(encodeURIComponent(k) + '=' + encodeURIComponent(String(extraParams[k])));
        });
      }
      return targetFile + (parts.length ? ('#' + parts.join('&')) : '');
    }

    function navigateStemTool(targetId) {
      if (!targetId) {
        window.location.href = 'packets-stem-suite.html';
        return;
      }
      if (Object.prototype.hasOwnProperty.call(SUITE_TOOL_ROUTES, targetId)) {
        var nextHref = buildCrossLabHref(targetId);
        announceSr('Opening ' + targetId + ' lab.');
        window.location.href = nextHref;
        return;
      }
      var note = 'That companion module is available in the full AlloFlow desktop app. Open All 10 STEM Labs to switch standalone labs.';
      showToast(note);
      announceSr(note);
    }

    var React = window.React;
    var h = React.createElement;
    var decodedLaunchState = launch.state ? decodeLabStateParam(toolId, launch.state) : null;
    var initialSlice = applyLaunchOverrides(toolId, loadSaved(activeStudent), launch);
    var liveDataRef = { current: initialSlice };
    var liveSnapsRef = { current: [] };
    syncPill(initialSlice);
    if (decodedLaunchState) {
      announceSr('Loaded teacher starting setup.');
      showToast('Loaded teacher starting setup.');
    }

    function ErrorBoundary(props) {
      React.Component.call(this, props);
      this.state = { err: null };
    }
    ErrorBoundary.prototype = Object.create(React.Component.prototype);
    ErrorBoundary.prototype.constructor = ErrorBoundary;
    ErrorBoundary.getDerivedStateFromError = function (err) { return { err: err }; };
    ErrorBoundary.prototype.render = function () {
      if (this.state.err) {
        return h('div', { className: 'stem-standalone-loading', role: 'alert' },
          toolTitle + ' encountered a rendering error: ' + String(this.state.err.message || this.state.err));
      }
      return this.props.children;
    };

    function StandaloneStemApp() {
      var dataTuple = React.useState(function () {
        var init = {};
        init[toolId] = initialSlice;
        return init;
      });
      var toolData = dataTuple[0], setToolDataState = dataTuple[1];
      var tabTuple = React.useState('explore');
      var stemLabTab = tabTuple[0], setStemLabTab = tabTuple[1];
      var snapTuple = React.useState([]);
      var toolSnapshots = snapTuple[0], setToolSnapshotsState = snapTuple[1];
      var xpTuple = React.useState(0);
      var xp = xpTuple[0], setXp = xpTuple[1];
      var themeTuple = React.useState(initialTheme);
      var themeState = themeTuple[0], setThemeState = themeTuple[1];

      React.useEffect(function () {
        var updateTheme = function () {
          var next = readThemeState();
          syncThemeDom(rootEl, next);
          setThemeState(function (prev) {
            if (prev.isContrast === next.isContrast && prev.isDark === next.isDark && prev.reduceMotion === next.reduceMotion) return prev;
            return next;
          });
        };
        var mo = null;
        if (typeof MutationObserver === 'function' && document.documentElement) {
          mo = new MutationObserver(updateTheme);
          mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-reading-theme', 'data-udl-hc', 'class'] });
        }
        window.addEventListener('alloflow:udl-change', updateTheme);
        window.addEventListener('alloflow-udl-change', updateTheme);
        var darkMq = null;
        var motionMq = null;
        try {
          if (window.matchMedia) {
            darkMq = window.matchMedia('(prefers-color-scheme: dark)');
            motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
            if (darkMq && darkMq.addEventListener) darkMq.addEventListener('change', updateTheme);
            if (motionMq && motionMq.addEventListener) motionMq.addEventListener('change', updateTheme);
          }
        } catch (_) {}
        return function () {
          if (mo) mo.disconnect();
          window.removeEventListener('alloflow:udl-change', updateTheme);
          window.removeEventListener('alloflow-udl-change', updateTheme);
          try {
            if (darkMq && darkMq.removeEventListener) darkMq.removeEventListener('change', updateTheme);
            if (motionMq && motionMq.removeEventListener) motionMq.removeEventListener('change', updateTheme);
          } catch (_) {}
        };
      }, []);

      var setToolData = React.useCallback(function (updater) {
        setToolDataState(function (prev) {
          var next = typeof updater === 'function' ? updater(prev) : updater;
          var slice = (next && next[toolId]) || {};
          liveDataRef.current = slice;
          saveData(activeStudent, slice);
          syncPill(slice);
          if (typeof refreshShareRef.current === 'function') {
            try { refreshShareRef.current(); } catch (_) {}
          }
          return next;
        });
      }, []);
      setToolDataRef.current = setToolData;

      var setToolSnapshots = React.useCallback(function (updater) {
        setToolSnapshotsState(function (prev) {
          var safePrev = Array.isArray(prev) ? prev : [];
          var next = typeof updater === 'function' ? updater(safePrev) : updater;
          liveSnapsRef.current = Array.isArray(next) ? next : (next && typeof next === 'object' ? next : []);
          return liveSnapsRef.current;
        });
      }, []);

      var ctx = {
        React: React,
        toolData: toolData,
        setToolData: setToolData,
        stemLabTool: toolId,
        setStemLabTool: navigateStemTool,
        stemLabTab: stemLabTab,
        setStemLabTab: setStemLabTab,
        toolSnapshots: toolSnapshots,
        setToolSnapshots: setToolSnapshots,
        addToast: showToast,
        announceToSR: announceSr,
        awardXP: function (n) { setXp(function (v) { return v + (Number(n) || 0); }); },
        getXP: function () { return xp; },
        celebrate: function () {},
        beep: playHostBeep,
        handleSpeak: speakHostText,
        t: function (k, fb) { return fb != null ? fb : k; },
        icons: icons,
        gradeLevel: activeGrade,
        gradeBand: activeGrade,
        isContrast: themeState.isContrast,
        isDark: themeState.isDark,
        reduceMotion: themeState.reduceMotion,
        theme: themeState.theme,
        callGemini: null,
        callImagen: null,
        callTTS: null,
        aiAvailable: false,
        aiHintsEnabled: false,
        standalone: true,
        hostOwnsBack: true,
        a11yClick: function (fn) {
          return {
            onClick: fn,
            onKeyDown: function (e) { if (e && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); fn(e); } },
          };
        },
        canvasNarrate: function () {
          return {
            announce: announceSr,
            describe: function (text) { if (text) announceSr(text); },
          };
        },
      };

      return h(ErrorBoundary, null, window.StemLab.renderTool(toolId, ctx));
    }

    rootEl.textContent = '';
    if (typeof window.ReactDOM.createRoot === 'function') {
      window.ReactDOM.createRoot(rootEl).render(h(StandaloneStemApp));
    } else if (typeof window.ReactDOM.render === 'function') {
      window.ReactDOM.render(h(StandaloneStemApp), rootEl);
    }

    // Wire host controls (Focus view, Export backup, Switch student, Teacher QR link builder)
    var zenBtn = document.getElementById('stem-host-zen-btn');
    if (zenBtn) {
      var syncZenBtn = function () {
        var on = document.body.classList.contains('packets-focus-mode');
        zenBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
        zenBtn.textContent = on ? 'Exit focus view' : 'Focus view';
      };
      if (launch.zen && window.AlloPacketPage && window.AlloPacketPage.setFocusView) {
        window.AlloPacketPage.setFocusView(true);
      }
      syncZenBtn();
      zenBtn.addEventListener('click', function () {
        var next = !document.body.classList.contains('packets-focus-mode');
        if (window.AlloPacketPage && window.AlloPacketPage.setFocusView) {
          window.AlloPacketPage.setFocusView(next);
        } else {
          document.body.classList.toggle('packets-focus-mode', next);
        }
        syncZenBtn();
      });
    }

    var printBtn = document.getElementById('stem-host-print-btn');
    if (printBtn) {
      printBtn.addEventListener('click', function () {
        var html = buildWorkEvidenceHtml(toolId, toolTitle, activeStudent, liveDataRef.current || {}, activeTask, liveSnapsRef.current || [], loadCerNotes(activeStudent));
        window.StemLab.openSafePopup(html, toolId.toLowerCase() + '_work_summary.html');
        showToast('Opened printable work summary.');
      });
      if (!document.getElementById('stem-host-cer-btn') && printBtn.parentNode) {
        var cerBtn = document.createElement('button');
        cerBtn.type = 'button';
        cerBtn.className = 'stem-host-btn';
        cerBtn.id = 'stem-host-cer-btn';
        cerBtn.textContent = 'CER lab sheet';
        var cerDialog = null;
        var closeCerDialog = function () {
          if (!cerDialog) return;
          if (typeof cerDialog.close === 'function' && cerDialog.open) cerDialog.close();
          else cerDialog.hidden = true;
          if (cerBtn.focus) cerBtn.focus();
        };
        var openCerDialog = function () {
          var savedCer = loadCerNotes(activeStudent);
          var currentTrials = extractLiveCerTrials(toolId, liveDataRef.current || {});
          var currentSummary = summarizeStemWork(toolId, toolTitle, liveDataRef.current || {});
          if (!cerDialog) {
            cerDialog = document.createElement('dialog');
            cerDialog.id = 'stem-cer-dialog';
            cerDialog.className = 'stem-dialog stem-cer-dialog';
            cerDialog.setAttribute('aria-modal', 'true');
            cerDialog.setAttribute('aria-labelledby', 'stem-cer-dialog-title');

            var cTitle = document.createElement('h2');
            cTitle.id = 'stem-cer-dialog-title';
            cTitle.textContent = 'NGSS Claim – Evidence – Reasoning — ' + toolTitle;

            var cGoal = document.createElement('p');
            cGoal.id = 'stem-cer-goal-preview';
            cGoal.className = 'stem-cer-preview';

            var cTrials = document.createElement('div');
            cTrials.id = 'stem-cer-trials-preview';
            cTrials.className = 'stem-cer-trials';

            var makeField = function (id, labelText, placeholder) {
              var wrap = document.createElement('div');
              wrap.className = 'stem-cer-field';
              var lbl = document.createElement('label');
              lbl.setAttribute('for', id);
              lbl.textContent = labelText;
              var ta = document.createElement('textarea');
              ta.id = id;
              ta.className = 'stem-dialog-textarea';
              ta.rows = 2;
              ta.placeholder = placeholder;
              wrap.append(lbl, ta);
              return { wrap: wrap, ta: ta };
            };

            var claimField = makeField('stem-cer-claim', 'Claim (Answer the inquiry goal in one clear sentence)', 'State your claim based on what you tested…');
            var evidenceField = makeField('stem-cer-evidence', 'Evidence (Cite exact measurements, ratios, or patterns)', 'List specific numbers or observations from your trials…');
            var reasoningField = makeField('stem-cer-reasoning', 'Reasoning (Explain the science or math principle)', 'Explain why your evidence supports your claim…');

            var persistCer = function () {
              saveCerNotes(activeStudent, {
                claim: claimField.ta.value,
                evidence: evidenceField.ta.value,
                reasoning: reasoningField.ta.value,
              });
            };
            claimField.ta.addEventListener('input', persistCer);
            evidenceField.ta.addEventListener('input', persistCer);
            reasoningField.ta.addEventListener('input', persistCer);

            var cActs = document.createElement('div');
            cActs.className = 'stem-dialog-actions';
            var cCloseBtn = document.createElement('button');
            cCloseBtn.type = 'button';
            cCloseBtn.id = 'stem-cer-close-btn';
            cCloseBtn.className = 'stem-host-btn';
            cCloseBtn.textContent = 'Close';
            cCloseBtn.addEventListener('click', closeCerDialog);

            var cPrintBtn = document.createElement('button');
            cPrintBtn.type = 'button';
            cPrintBtn.id = 'stem-cer-print-btn';
            cPrintBtn.className = 'stem-host-btn stem-host-btn-primary';
            cPrintBtn.textContent = 'Print / Save 1-Page CER Sheet';
            cPrintBtn.addEventListener('click', function () {
              persistCer();
              var urlOut = document.getElementById('stem-b-url');
              var shareUrl = (urlOut && urlOut.value) || (window.location ? window.location.href : '');
              ensureQrCrypto().then(function (qrApi) {
                var qrSrc = '';
                try {
                  if (qrApi && typeof qrApi.qrPngDataUrl === 'function' && shareUrl) {
                    var qrRes = qrApi.qrPngDataUrl(shareUrl, 4);
                    qrSrc = typeof qrRes === 'string' ? qrRes : ((qrRes && qrRes.url) || '');
                  }
                } catch (_) {}
                var cerHtml = buildCerWorksheetHtml(toolId, toolTitle, activeTask, shareUrl, qrSrc, liveDataRef.current || {}, liveSnapsRef.current || [], loadCerNotes(activeStudent));
                window.StemLab.openSafePopup(cerHtml, toolId.toLowerCase() + '_cer_lab_sheet.html');
                showToast('Opened 1-page printable NGSS CER Lab Worksheet.');
                announceSr('Opened 1-page printable NGSS CER Lab Worksheet.');
              });
            });

            cActs.append(cCloseBtn, cPrintBtn);
            cerDialog.addEventListener('cancel', function (ev) {
              ev.preventDefault();
              closeCerDialog();
            });
            cerDialog.append(cTitle, cGoal, cTrials, claimField.wrap, evidenceField.wrap, reasoningField.wrap, cActs);
            document.body.appendChild(cerDialog);
          }

          var goalNode = document.getElementById('stem-cer-goal-preview');
          if (goalNode) {
            goalNode.textContent = activeTask
              ? ('Goal: ' + activeTask)
              : ('Saved locally in this browser (' + currentSummary.milestonesDone + '/' + currentSummary.milestonesTotal + ' milestones). Also exports in Work Summary & Turn-in (.json).');
          }
          var trialsNode = document.getElementById('stem-cer-trials-preview');
          if (trialsNode) {
            while (trialsNode.firstChild) trialsNode.removeChild(trialsNode.firstChild);
            var tHead = document.createElement('strong');
            tHead.textContent = currentTrials.length ? ('Auto-captured trials (' + currentTrials.length + '):') : 'Recorded lab progress:';
            trialsNode.appendChild(tHead);
            var tUl = document.createElement('ul');
            tUl.className = 'stem-help-list';
            var previewRows = currentTrials.length
              ? currentTrials.map(function (r, idx) { return 'Trial ' + (idx + 1) + ': ' + r.filter(Boolean).join(' · '); })
              : currentSummary.bullets;
            previewRows.slice(0, 4).forEach(function (line) {
              var li = document.createElement('li');
              li.textContent = line;
              tUl.appendChild(li);
            });
            trialsNode.appendChild(tUl);
          }

          var claimIn = document.getElementById('stem-cer-claim');
          var evIn = document.getElementById('stem-cer-evidence');
          var reasIn = document.getElementById('stem-cer-reasoning');
          if (claimIn) claimIn.value = savedCer.claim || extractLiveClaim(toolId, liveDataRef.current || '');
          if (evIn) evIn.value = savedCer.evidence || '';
          if (reasIn) reasIn.value = savedCer.reasoning || '';

          if (typeof cerDialog.showModal === 'function') {
            if (!cerDialog.open) cerDialog.showModal();
          } else {
            cerDialog.hidden = false;
          }
          if (claimIn && claimIn.focus) claimIn.focus();
        };
        cerBtn.addEventListener('click', openCerDialog);
        printBtn.parentNode.insertBefore(cerBtn, printBtn.nextSibling);
      }
    }

    // Declutter STEM host toolbar: keep Focus view, CER lab sheet, and Turn-in QR
    // primary, and tuck secondary utilities neatly into a "More" menu with Escape/outside-click close.
    (function groupStemHostMoreMenu() {
      var controlsBar = document.querySelector('.stem-host-controls');
      if (!controlsBar || document.getElementById('stem-host-more-menu')) return;
      var secondaryIds = ['stem-host-print-btn', 'stem-host-export-btn', 'stem-host-switch-btn', 'stem-host-offline-btn'];
      var secondaryNodes = secondaryIds.map(function (id) { return document.getElementById(id); }).filter(Boolean);
      if (!secondaryNodes.length) return;
      var details = document.createElement('details');
      details.className = 'stem-host-more';
      details.id = 'stem-host-more-menu';
      var summary = document.createElement('summary');
      summary.className = 'stem-host-btn';
      summary.textContent = 'More';
      var panel = document.createElement('div');
      panel.className = 'stem-host-more-panel';
      panel.setAttribute('role', 'group');
      panel.setAttribute('aria-label', 'Additional lab tools');
      secondaryNodes.forEach(function (btn) { panel.appendChild(btn); });

      // Cross-lab handoff button (send live trial summary to Stats Lab or Graphing Calculator)
      var handoffTarget = toolId === 'statsLab' ? 'graphCalc' : 'statsLab';
      var handoffLabel = handoffTarget === 'statsLab' ? 'Send trials → Stats Lab' : 'Send data → Graph Calc';
      var handoffBtn = document.createElement('button');
      handoffBtn.type = 'button';
      handoffBtn.className = 'stem-host-btn';
      handoffBtn.id = 'stem-host-handoff-btn';
      handoffBtn.textContent = handoffLabel;
      handoffBtn.addEventListener('click', function () {
        var workSum = summarizeStemWork(toolId, toolTitle, liveDataRef.current || {});
        var trials = extractLiveCerTrials(toolId, liveDataRef.current || {});
        var csvText = buildCrossLabCsv(toolId, toolTitle, liveDataRef.current || {}, workSum.summary);
        var numericPairs = extractNumericPairsForHandoff(toolId, liveDataRef.current || {}, trials);
        var copyLines = workSum.bullets.concat(trials.map(function (r, idx) {
          return 'Trial ' + (idx + 1) + ': ' + r.filter(Boolean).join(' | ');
        }));
        writeCrossLabHandoff(activeStudent, {
          from: toolId,
          fromTitle: toolTitle,
          sourceTitle: toolTitle,
          to: handoffTarget,
          summary: workSum.summary,
          trials: trials,
          numericPairs: numericPairs,
          csvText: csvText,
          copyText: copyLines.join('\n'),
          createdAt: new Date().toISOString(),
        });
        window.location.href = buildCrossLabHref(handoffTarget, { handoff: '1' });
      });
      panel.appendChild(handoffBtn);

      // Accessible Keyboard & Audio Shortcuts Help (?) dialog inside More menu
      var helpDialog = null;
      var helpReturnFocus = null;
      var closeHelpDialog = function () {
        if (!helpDialog) return;
        if (typeof helpDialog.close === 'function' && helpDialog.open) helpDialog.close();
        else helpDialog.hidden = true;
        if (helpReturnFocus && typeof helpReturnFocus.focus === 'function') helpReturnFocus.focus();
      };
      var openHelpDialog = function (triggerEl) {
        helpReturnFocus = triggerEl || document.activeElement || summary;
        if (details.open) details.open = false;
        if (!helpDialog) {
          helpDialog = document.createElement('dialog');
          helpDialog.id = 'stem-help-dialog';
          helpDialog.className = 'stem-dialog stem-help-dialog';
          helpDialog.setAttribute('aria-modal', 'true');
          helpDialog.setAttribute('aria-labelledby', 'stem-help-dialog-title');

          var hTitle = document.createElement('h2');
          hTitle.id = 'stem-help-dialog-title';
          hTitle.textContent = 'Keyboard & audio shortcuts — ' + toolTitle;

          var hShared = document.createElement('h3');
          hShared.textContent = 'Universal STEM host shortcuts';
          var ulShared = document.createElement('ul');
          ulShared.className = 'stem-help-list';
          [
            ['?', 'Open or close this keyboard & audio help dialog (when not typing in a text field).'],
            ['Esc', 'Close open dialogs, the More menu, Turn-In QR card, or reading ruler.'],
            ['Tab / Shift+Tab', 'Move focus across toolbar controls, lab tabs, sliders, and action buttons.']
          ].forEach(function (pair) {
            var li = document.createElement('li');
            var kbd = document.createElement('span');
            kbd.className = 'stem-help-kbd';
            kbd.textContent = pair[0];
            li.append(kbd, document.createTextNode(' — ' + pair[1]));
            ulShared.appendChild(li);
          });

          var hLab = document.createElement('h3');
          hLab.textContent = toolTitle + ' controls';
          var ulLab = document.createElement('ul');
          ulLab.className = 'stem-help-list';
          (LAB_KEYBOARD_TIPS[toolId] || ['Use Tab, Arrow keys, Enter, and Space to operate lab controls.']).forEach(function (tip) {
            var li = document.createElement('li');
            li.textContent = tip;
            ulLab.appendChild(li);
          });

          var hAudio = document.createElement('h3');
          hAudio.textContent = 'Audio sonification & screen reader access';
          var ulAudio = document.createElement('ul');
          ulAudio.className = 'stem-help-list';
          [
            'Describe & Hear (stem_graph_access.js): Use Arrow keys or Previous/Next Feature to jump between zeros, extrema, and intercepts; press Hear Graph to listen to pitch (y) and stereo pan (x).',
            'ChromeVox, NVDA, and VoiceOver receive polite live-region announcements as you step features, solve checks, or copy Turn-In codes.'
          ].forEach(function (tip) {
            var li = document.createElement('li');
            li.textContent = tip;
            ulAudio.appendChild(li);
          });

          var hActs = document.createElement('div');
          hActs.className = 'stem-dialog-actions';
          var hClose = document.createElement('button');
          hClose.type = 'button';
          hClose.id = 'stem-help-close-btn';
          hClose.className = 'stem-host-btn stem-host-btn-primary';
          hClose.textContent = 'Close help';
          hClose.addEventListener('click', closeHelpDialog);
          hActs.appendChild(hClose);

          helpDialog.addEventListener('cancel', function (ev) {
            ev.preventDefault();
            closeHelpDialog();
          });
          helpDialog.append(hTitle, hShared, ulShared, hLab, ulLab, hAudio, ulAudio, hActs);
          document.body.appendChild(helpDialog);
        }
        if (typeof helpDialog.showModal === 'function') {
          if (!helpDialog.open) helpDialog.showModal();
        } else {
          helpDialog.hidden = false;
        }
        var closeBtn = document.getElementById('stem-help-close-btn');
        if (closeBtn && closeBtn.focus) closeBtn.focus();
      };

      var helpBtn = document.createElement('button');
      helpBtn.type = 'button';
      helpBtn.className = 'stem-host-btn';
      helpBtn.id = 'stem-host-help-btn';
      helpBtn.textContent = 'Keyboard & audio help (?)';
      helpBtn.addEventListener('click', function () { openHelpDialog(summary); });
      panel.appendChild(helpBtn);

      // Accessible 1-Click Reset workspace confirmation dialog inside More menu
      var resetDialog = null;
      var closeResetDialog = function () {
        if (!resetDialog) return;
        if (typeof resetDialog.close === 'function' && resetDialog.open) resetDialog.close();
        else resetDialog.hidden = true;
        if (summary && typeof summary.focus === 'function') summary.focus();
      };
      var openResetDialog = function () {
        if (details.open) details.open = false;
        if (!resetDialog) {
          resetDialog = document.createElement('dialog');
          resetDialog.id = 'stem-reset-dialog';
          resetDialog.className = 'stem-dialog';
          resetDialog.setAttribute('aria-modal', 'true');
          resetDialog.setAttribute('aria-labelledby', 'stem-reset-dialog-title');
          resetDialog.setAttribute('aria-describedby', 'stem-reset-dialog-desc');

          var rTitle = document.createElement('h2');
          rTitle.id = 'stem-reset-dialog-title';
          rTitle.textContent = 'Reset ' + toolTitle + ' workspace?';

          var rDesc = document.createElement('p');
          rDesc.id = 'stem-reset-dialog-desc';
          rDesc.textContent = 'This clears saved local work for ' + (activeStudent ? ('learner ' + activeStudent) : 'this browser session') + ' in ' + toolTitle + '. Your student code, daily lab goal, Focus view, display preset, and grade band stay pinned.';

          var rActs = document.createElement('div');
          rActs.className = 'stem-dialog-actions';
          var rCancel = document.createElement('button');
          rCancel.type = 'button';
          rCancel.className = 'stem-host-btn';
          rCancel.textContent = 'Cancel';
          rCancel.addEventListener('click', closeResetDialog);
          var rConfirm = document.createElement('button');
          rConfirm.type = 'button';
          rConfirm.id = 'stem-reset-confirm-btn';
          rConfirm.className = 'stem-host-btn stem-host-btn-primary';
          rConfirm.textContent = 'Reset workspace';
          rConfirm.addEventListener('click', function () {
            try { window.localStorage.removeItem(storageKey(toolId, activeStudent)); } catch (_) {}
            try { window.localStorage.removeItem(cerStorageKey(toolId, activeStudent)); } catch (_) {}
            clearCrossLabHandoff(activeStudent);
            window.location.reload();
          });
          rActs.append(rCancel, rConfirm);
          resetDialog.addEventListener('cancel', function (ev) {
            ev.preventDefault();
            closeResetDialog();
          });
          resetDialog.append(rTitle, rDesc, rActs);
          document.body.appendChild(resetDialog);
        }
        if (typeof resetDialog.showModal === 'function') {
          if (!resetDialog.open) resetDialog.showModal();
        } else {
          resetDialog.hidden = false;
        }
        var cancelNode = resetDialog.querySelector('button');
        if (cancelNode && cancelNode.focus) cancelNode.focus();
      };

      var resetBtn = document.createElement('button');
      resetBtn.type = 'button';
      resetBtn.className = 'stem-host-btn';
      resetBtn.id = 'stem-host-reset-btn';
      resetBtn.textContent = 'Reset workspace';
      resetBtn.addEventListener('click', openResetDialog);
      panel.appendChild(resetBtn);

      details.append(summary, panel);
      controlsBar.appendChild(details);

      document.addEventListener('keydown', function (e) {
        if (!e) return;
        if (e.key === 'Escape' && details.open) {
          details.open = false;
          summary.focus();
          return;
        }
        if (e.key === '?' && !e.ctrlKey && !e.metaKey && !e.altKey && !isEditableTarget(e.target)) {
          e.preventDefault();
          var isOpen = !!(helpDialog && ((typeof helpDialog.open === 'boolean' && helpDialog.open) || (!helpDialog.showModal && !helpDialog.hidden)));
          if (isOpen) closeHelpDialog();
          else openHelpDialog(e.target);
        }
      });
      document.addEventListener('click', function (e) {
        if (details.open && e && e.target && !details.contains(e.target)) {
          details.open = false;
        }
      });
    })();

    // Unified offline Service Worker registration (packets-offline-sw.js) so saving a STEM lab
    // offline does NOT evict Typing Practice's Service Worker cache.
    var offlineBtn = document.getElementById('stem-host-offline-btn');
    if (offlineBtn && window.AlloSavePacketActivity && navigator.serviceWorker && /^https?:/.test(window.location.protocol)) {
      offlineBtn.hidden = false;
      offlineBtn.addEventListener('click', function () {
        offlineBtn.disabled = true;
        offlineBtn.textContent = 'Saving offline…';
        window.AlloSavePacketActivity('stem:' + toolId).then(function () {
          offlineBtn.textContent = 'Offline ready ✓';
          showToast('This lab is ready to use offline on this device.');
        }).catch(function () {
          offlineBtn.disabled = false;
          offlineBtn.textContent = 'Save offline';
          showToast('Could not save all files. Check your connection and available storage, then try again.');
        });
      });
    }

    var turninQrBtn = document.getElementById('stem-host-turnin-qr-btn');
    var turninQrPanel = document.getElementById('stem-turnin-qr-panel');
    var turninQrHost = document.getElementById('stem-turnin-qr-host');
    var turninQrSummary = document.getElementById('stem-turnin-qr-summary');
    var turninQrClose = document.getElementById('stem-turnin-qr-close');
    if (turninQrBtn && turninQrPanel) {
      var latestTurnInJson = '';
      var studentBadgeEl = document.getElementById('stem-turnin-student-badge');
      var bilingualCaptionEl = document.getElementById('stem-turnin-bilingual');
      var turninQrCopyBtn = document.getElementById('stem-turnin-qr-copy');

      if (turninQrSummary && turninQrSummary.parentNode) {
        if (!studentBadgeEl) {
          studentBadgeEl = document.createElement('p');
          studentBadgeEl.id = 'stem-turnin-student-badge';
          studentBadgeEl.className = 'stem-turnin-student-badge';
          turninQrSummary.parentNode.insertBefore(studentBadgeEl, turninQrSummary);
        }
        if (!bilingualCaptionEl) {
          bilingualCaptionEl = document.createElement('p');
          bilingualCaptionEl.id = 'stem-turnin-bilingual';
          bilingualCaptionEl.className = 'stem-turnin-bilingual';
          bilingualCaptionEl.textContent = 'Show this QR code to your teacher · Muestra este código QR a tu maestro';
          turninQrSummary.parentNode.insertBefore(bilingualCaptionEl, turninQrSummary);
        }
      }
      if (turninQrClose && turninQrClose.parentNode && !turninQrCopyBtn) {
        var actionsWrap = document.createElement('div');
        actionsWrap.className = 'stem-turnin-actions';
        turninQrCopyBtn = document.createElement('button');
        turninQrCopyBtn.type = 'button';
        turninQrCopyBtn.className = 'stem-host-btn';
        turninQrCopyBtn.id = 'stem-turnin-qr-copy';
        turninQrCopyBtn.textContent = 'Copy code';
        turninQrCopyBtn.addEventListener('click', function () {
          if (!latestTurnInJson) return;
          window.StemLab.writeClipboard(latestTurnInJson).then(function () {
            showToast('Turn-In code copied — paste into Collect results by QR code.');
            announceSr('Turn-In code copied to clipboard.');
          }).catch(function () {
            showToast('Clipboard unavailable — use Turn in (.json) in More.');
            announceSr('Clipboard unavailable.');
          });
        });
        turninQrClose.parentNode.insertBefore(actionsWrap, turninQrClose);
        actionsWrap.append(turninQrCopyBtn, turninQrClose);
      }

      var toggleTurnInQr = function (openState, restoreFocus) {
        var nextOpen = typeof openState === 'boolean' ? openState : turninQrPanel.hidden;
        turninQrPanel.hidden = !nextOpen;
        turninQrBtn.setAttribute('aria-pressed', nextOpen ? 'true' : 'false');
        if (!nextOpen) {
          if (restoreFocus && turninQrBtn.focus) turninQrBtn.focus();
          return;
        }
        var qrObj = buildStemTurnInQrPayload(toolId, toolTitle, activeStudent, liveDataRef.current || {});
        latestTurnInJson = JSON.stringify(qrObj);
        if (studentBadgeEl) {
          studentBadgeEl.textContent = qrObj.s;
        }
        if (turninQrSummary) {
          turninQrSummary.textContent = qrObj.s + ' · ' + qrObj.l + ' · ' + qrObj.m + '/' + qrObj.tot + ' milestones · ' + qrObj.sum;
        }
        if (turninQrHost) {
          while (turninQrHost.firstChild) turninQrHost.removeChild(turninQrHost.firstChild);
          var loadingNote = document.createElement('span');
          loadingNote.textContent = 'Preparing QR…';
          turninQrHost.appendChild(loadingNote);
          var payloadSnapshot = latestTurnInJson;
          ensureQrCrypto().then(function (qrApi) {
            if (turninQrPanel.hidden || latestTurnInJson !== payloadSnapshot) return;
            while (turninQrHost.firstChild) turninQrHost.removeChild(turninQrHost.firstChild);
            try {
              var res = qrApi && typeof qrApi.qrPngDataUrl === 'function' ? qrApi.qrPngDataUrl(payloadSnapshot, 6) : null;
              var src = typeof res === 'string' ? res : ((res && res.url) || '');
              if (src) {
                var img = document.createElement('img');
                img.src = src;
                img.alt = 'Turn-in QR code for ' + qrObj.s + ' ' + qrObj.l;
                turninQrHost.appendChild(img);
              } else {
                turninQrHost.textContent = 'QR unavailable offline — press Copy code.';
              }
            } catch (_) {
              turninQrHost.textContent = 'QR unavailable — press Copy code.';
            }
          });
        }
        if (turninQrClose && turninQrClose.focus) turninQrClose.focus();
      };
      turninQrBtn.addEventListener('click', function () { toggleTurnInQr(); });
      if (turninQrClose) turninQrClose.addEventListener('click', function () { toggleTurnInQr(false, true); });
      document.addEventListener('keydown', function (e) {
        if (e && e.key === 'Escape' && !turninQrPanel.hidden) {
          toggleTurnInQr(false, true);
        }
      });
    }

    function buildTurnInSessionPayload(dataSlice, snapshots, cerNotes) {
      var slice = (dataSlice && typeof dataSlice === 'object') ? dataSlice : (liveDataRef.current || {});
      var snaps = Array.isArray(snapshots) ? snapshots : (liveSnapsRef.current || []);
      var cer = (cerNotes && typeof cerNotes === 'object') ? cerNotes : loadCerNotes(activeStudent);
      var workSum = summarizeStemWork(toolId, toolTitle, slice);
      var trials = extractLiveCerTrials(toolId, slice);
      return {
        kind: 'alloflow-packets-stem-session',
        schemaVersion: 1,
        toolId: toolId,
        toolTitle: toolTitle,
        learner: activeStudent || 'Student',
        grade: activeGrade || '6-8',
        task: activeTask || '',
        exportedAt: new Date().toISOString(),
        milestonesDone: workSum.milestonesDone,
        milestonesTotal: workSum.milestonesTotal,
        summary: workSum.summary,
        trials: trials,
        cer: cer,
        snapshots: snaps,
        data: slice,
      };
    }

    // Opt-in Google Mailbox Lite (#lite-turnin=) 1-click encrypted turn-in:
    // lazy-loads packets_mailbox_lite_turnin.js ONLY when #lite-turnin= is present in the URL hash,
    // strips the room-key fragment via replaceState, and reveals #stem-host-lite-turnin-btn.
    var activeLiteTurnIn = null;
    (function initOptInMailboxLite() {
      var rawHash = String((window.location && window.location.hash) || '');
      if (rawHash.indexOf('lite-turnin=') < 0) return;
      var preParsed = parseLiteTurnInHash(rawHash);
      if (!preParsed) return;
      ensureMailboxLite().then(function (api) {
        var parsed = (api && typeof api.parseStudentTurnInHash === 'function')
          ? api.parseStudentTurnInHash(rawHash)
          : preParsed;
        if (!parsed || !parsed.endpoint || !parsed.code || !parsed.roomKey) return;
        activeLiteTurnIn = parsed;
        try {
          if (window.history && typeof window.history.replaceState === 'function') {
            var params = new URLSearchParams(rawHash.replace(/^#/, ''));
            params.delete('lite-turnin');
            var remaining = params.toString();
            var baseHref = window.location.pathname + (window.location.search || '');
            window.history.replaceState(null, '', remaining ? (baseHref + '#' + remaining) : baseHref);
          }
        } catch (_) {}

        var controlsBar = document.querySelector('.stem-host-controls');
        if (!controlsBar || document.getElementById('stem-host-lite-turnin-btn')) return;
        var liteBtn = document.createElement('button');
        liteBtn.type = 'button';
        liteBtn.id = 'stem-host-lite-turnin-btn';
        liteBtn.className = 'stem-host-btn stem-host-btn-primary';
        liteBtn.textContent = 'Send to teacher · Room ' + parsed.code;
        liteBtn.addEventListener('click', function () {
          if (!activeLiteTurnIn) return;
          liteBtn.disabled = true;
          liteBtn.textContent = 'Sending…';
          ensureMailboxLite().then(function (liteApi) {
            if (!liteApi || typeof liteApi.sendStudentResult !== 'function') {
              throw new Error('Encrypted turn-in helper is unavailable offline.');
            }
            var payload = buildTurnInSessionPayload(liveDataRef.current || {}, liveSnapsRef.current || [], loadCerNotes(activeStudent));
            var safeStudent = (activeStudent || 'session').replace(/[^a-z0-9_-]/gi, '_') || 'session';
            var fileName = toolId.toLowerCase() + '_' + safeStudent + '_' + new Date().toISOString().slice(0, 10) + '.json';
            return liteApi.sendStudentResult({
              endpoint: activeLiteTurnIn.endpoint,
              code: activeLiteTurnIn.code,
              roomKey: activeLiteTurnIn.roomKey,
              file: { name: fileName, text: JSON.stringify(payload) },
            });
          }).then(function () {
            liteBtn.disabled = false;
            liteBtn.textContent = 'Sent · Room ' + activeLiteTurnIn.code;
            var okMsg = 'Encrypted lab results sent to teacher (Room ' + activeLiteTurnIn.code + ').';
            showToast(okMsg);
            announceSr(okMsg);
          }).catch(function (err) {
            liteBtn.disabled = false;
            liteBtn.textContent = 'Retry send · Room ' + activeLiteTurnIn.code;
            var errDetail = (err && err.message) ? String(err.message) : 'Offline or room unavailable.';
            var failMsg = errDetail + ' You can retry or use Turn-in QR / Turn in (.json).';
            showToast(failMsg);
            announceSr(failMsg);
          });
        });
        var qrAnchor = document.getElementById('stem-host-turnin-qr-btn');
        if (qrAnchor && qrAnchor.parentNode === controlsBar) {
          controlsBar.insertBefore(liteBtn, qrAnchor.nextSibling);
        } else {
          controlsBar.appendChild(liteBtn);
        }
        announceSr('Teacher live turn-in ready for Room ' + parsed.code + '.');
      });
    })();

    var exportBtn = document.getElementById('stem-host-export-btn');
    if (exportBtn) {
      exportBtn.addEventListener('click', function () {
        var payload = buildTurnInSessionPayload(liveDataRef.current || {}, liveSnapsRef.current || [], loadCerNotes(activeStudent));
        var blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = toolId.toLowerCase() + '_' + (activeStudent || 'session').replace(/[^a-z0-9_-]/gi, '_') + '_' + new Date().toISOString().slice(0, 10) + '.json';
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, 10000);
        showToast('Saved turn-in results (.json) — drop into Add up results.');
      });
    }

    // Accessible in-page Switch Student dialog (replaces blocking browser prompt and preserves hash params).
    var switchBtn = document.getElementById('stem-host-switch-btn');
    if (switchBtn) {
      var studentDialog = null;
      var openStudentDialog = function () {
        if (!studentDialog) {
          studentDialog = document.createElement('dialog');
          studentDialog.id = 'stem-student-dialog';
          studentDialog.className = 'stem-dialog';
          studentDialog.setAttribute('aria-modal', 'true');
          studentDialog.setAttribute('aria-labelledby', 'stem-student-dialog-title');
          studentDialog.setAttribute('aria-describedby', 'stem-student-dialog-desc');

          var title = document.createElement('h2');
          title.id = 'stem-student-dialog-title';
          title.textContent = 'Switch student code name';

          var desc = document.createElement('p');
          desc.id = 'stem-student-dialog-desc';
          desc.textContent = 'Stored only in this browser. Leave blank for shared practice. Your daily lab goal and display preset stay pinned.';

          var closeStudentDialog = function () {
            if (typeof studentDialog.close === 'function' && studentDialog.open) studentDialog.close();
            else studentDialog.hidden = true;
            var moreMenu = document.getElementById('stem-host-more-menu');
            var returnEl = (moreMenu && !moreMenu.open) ? moreMenu.querySelector('summary') : switchBtn;
            if (returnEl && typeof returnEl.focus === 'function') returnEl.focus();
          };

          var form = document.createElement('form');
          var lbl = document.createElement('label');
          lbl.setAttribute('for', 'stem-student-dialog-input');
          lbl.textContent = 'Student code name';
          var inp = document.createElement('input');
          inp.id = 'stem-student-dialog-input';
          inp.className = 'stem-dialog-input';
          inp.type = 'text';
          inp.maxLength = 48;
          inp.placeholder = 'e.g., BlueFox (or leave blank)';

          var acts = document.createElement('div');
          acts.className = 'stem-dialog-actions';
          var cancelBtn = document.createElement('button');
          cancelBtn.type = 'button';
          cancelBtn.className = 'stem-host-btn';
          cancelBtn.textContent = 'Cancel';
          cancelBtn.addEventListener('click', closeStudentDialog);
          var applyBtn = document.createElement('button');
          applyBtn.type = 'submit';
          applyBtn.className = 'stem-host-btn stem-host-btn-primary';
          applyBtn.textContent = 'Switch student';

          acts.append(cancelBtn, applyBtn);
          form.append(lbl, inp, acts);
          form.addEventListener('submit', function (ev) {
            ev.preventDefault();
            var nextCode = cleanCode(inp.value);
            var params = new URLSearchParams(String((window.location && window.location.hash) || '').replace(/^#/, ''));
            if (nextCode) params.set('student', nextCode);
            else params.delete('student');
            var nextHash = params.toString();
            window.location.hash = nextHash ? ('#' + nextHash) : '';
            window.location.reload();
          });

          studentDialog.addEventListener('cancel', function (ev) {
            ev.preventDefault();
            closeStudentDialog();
          });
          studentDialog.append(title, desc, form);
          document.body.appendChild(studentDialog);
        }
        var field = document.getElementById('stem-student-dialog-input');
        if (field) field.value = activeStudent;
        if (typeof studentDialog.showModal === 'function') {
          if (!studentDialog.open) studentDialog.showModal();
        } else {
          studentDialog.hidden = false;
        }
        if (field && field.focus) field.focus();
      };
      switchBtn.addEventListener('click', openStudentDialog);
    }

    // Teacher zero-AI student link & QR builder
    var urlOut = document.getElementById('stem-b-url');
    var studentIn = document.getElementById('stem-b-student');
    var presetSel = document.getElementById('stem-b-preset');
    var gradeSel = document.getElementById('stem-b-grade');
    var taskIn = document.getElementById('stem-b-task');
    var liteLinkIn = document.getElementById('stem-b-lite-link');
    if (!liteLinkIn && taskIn && taskIn.parentNode && taskIn.parentNode.parentNode) {
      var liteField = document.createElement('div');
      liteField.className = 'stem-share-field';
      var liteLbl = document.createElement('label');
      liteLbl.setAttribute('for', 'stem-b-lite-link');
      liteLbl.textContent = 'Mailbox Lite room link (optional)';
      liteLinkIn = document.createElement('input');
      liteLinkIn.id = 'stem-b-lite-link';
      liteLinkIn.type = 'text';
      liteLinkIn.maxLength = 2400;
      liteLinkIn.placeholder = 'Paste teacher Mailbox Lite link (#lite-turnin=…)';
      liteField.append(liteLbl, liteLinkIn);
      taskIn.parentNode.parentNode.appendChild(liteField);
    }
    var zenChk = document.getElementById('stem-b-zen');
    var includeStateChk = document.getElementById('stem-share-include-state');
    if (!includeStateChk && zenChk && zenChk.parentNode && zenChk.parentNode.parentNode) {
      var stateWrap = document.createElement('label');
      stateWrap.className = 'stem-share-check';
      includeStateChk = document.createElement('input');
      includeStateChk.type = 'checkbox';
      includeStateChk.id = 'stem-share-include-state';
      includeStateChk.checked = false;
      var stateTxt = document.createElement('span');
      stateTxt.textContent = 'Include current starting setup (#state=)';
      stateWrap.append(includeStateChk, stateTxt);
      zenChk.parentNode.parentNode.appendChild(stateWrap);
    }
    var copyBtn = document.getElementById('stem-b-copy');
    var qrBtn = document.getElementById('stem-b-qr-btn');
    var qrBox = document.getElementById('stem-b-qr-box');
    var qrHost = document.getElementById('stem-b-qr-host');
    var qrVisible = false;
    var projectLink = document.getElementById('stem-b-project-btn');
    if (!projectLink && qrBtn && qrBtn.parentNode) {
      projectLink = document.createElement('a');
      projectLink.id = 'stem-b-project-btn';
      projectLink.className = 'stem-host-btn';
      projectLink.href = 'packets-projector.html';
      projectLink.textContent = 'Project on SmartBoard →';
      qrBtn.parentNode.appendChild(projectLink);
    }

    function buildShareUrl() {
      var base = (window.location && /^https?:/.test(window.location.protocol))
        ? (window.location.origin + window.location.pathname)
        : (window.location.pathname.split('/').pop() || 'packets-graphcalc.html');
      var parts = [];
      var sVal = cleanCode((studentIn && studentIn.value) || '');
      var pVal = String((presetSel && presetSel.value) || '').trim();
      var gVal = cleanGrade((gradeSel && gradeSel.value) || '');
      var tVal = String((taskIn && taskIn.value) || '').replace(/[\r\n\t]+/g, ' ').replace(/\s{2,}/g, ' ').trim().slice(0, 240);
      if (sVal) parts.push('student=' + encodeURIComponent(sVal));
      if (zenChk && zenChk.checked) parts.push('zen=1');
      if (pVal) parts.push('preset=' + encodeURIComponent(pVal));
      if (gVal && gVal !== '6-8') parts.push('grade=' + encodeURIComponent(gVal));
      if (tVal.length >= 5) parts.push('task=' + encodeURIComponent(tVal));
      if (includeStateChk && includeStateChk.checked) {
        var encState = encodeLabStateParam(toolId, liveDataRef.current || {});
        if (encState) parts.push('state=' + encodeURIComponent(encState));
      }
      var liteToken = extractLiteTurnInToken((liteLinkIn && liteLinkIn.value) || '');
      if (liteToken && parseLiteTurnInHash('#lite-turnin=' + liteToken)) {
        parts.push('lite-turnin=' + encodeURIComponent(liteToken));
      }
      return parts.length ? (base + '#' + parts.join('&')) : base;
    }

    function refreshShare() {
      if (!urlOut) return;
      var u = buildShareUrl();
      urlOut.value = u;
      if (projectLink) {
        var pageFile = (window.location && window.location.pathname ? window.location.pathname.split('/').pop() : '') || 'packets-graphcalc.html';
        var tGoal = String((taskIn && taskIn.value) || '').replace(/[\r\n\t]+/g, ' ').replace(/\s{2,}/g, ' ').trim().slice(0, 160);
        var stationParts = [];
        if (!zenChk || zenChk.checked) stationParts.push('zen=1');
        var pVal = String((presetSel && presetSel.value) || '').trim();
        var gVal = cleanGrade((gradeSel && gradeSel.value) || '');
        if (pVal) stationParts.push('preset=' + encodeURIComponent(pVal));
        if (gVal && gVal !== '6-8') stationParts.push('grade=' + encodeURIComponent(gVal));
        if (tGoal.length >= 5) stationParts.push('task=' + encodeURIComponent(tGoal));
        if (includeStateChk && includeStateChk.checked) {
          var projState = encodeLabStateParam(toolId, liveDataRef.current || {});
          if (projState) stationParts.push('state=' + encodeURIComponent(projState));
        }
        var projLite = extractLiteTurnInToken((liteLinkIn && liteLinkIn.value) || '');
        if (projLite && parseLiteTurnInHash('#lite-turnin=' + projLite)) {
          stationParts.push('lite-turnin=' + encodeURIComponent(projLite));
        }
        var stationRef = pageFile + (stationParts.length ? ('#' + stationParts.join('&')) : '');
        var pParams = ['station=' + encodeURIComponent(stationRef), 'title=' + encodeURIComponent('STEM Lab — ' + toolTitle)];
        if (tGoal.length >= 5) pParams.push('goal=' + encodeURIComponent(tGoal));
        projectLink.setAttribute('href', 'packets-projector.html#' + pParams.join('&'));
      }
      if (qrVisible && qrHost) {
        while (qrHost.firstChild) qrHost.removeChild(qrHost.firstChild);
        var shareUrlSnapshot = u;
        ensureQrCrypto().then(function (qrApi) {
          if (!qrVisible || !qrHost || urlOut.value !== shareUrlSnapshot) return;
          while (qrHost.firstChild) qrHost.removeChild(qrHost.firstChild);
          try {
            var res = qrApi && typeof qrApi.qrPngDataUrl === 'function' ? qrApi.qrPngDataUrl(shareUrlSnapshot, 5) : null;
            var src = typeof res === 'string' ? res : ((res && res.url) || '');
            if (src) {
              var img = document.createElement('img');
              img.src = src;
              img.alt = 'Scannable QR code for ' + toolTitle;
              qrHost.appendChild(img);
            }
          } catch (_) {}
        });
      }
    }

    [studentIn, presetSel, gradeSel, taskIn, liteLinkIn, zenChk, includeStateChk].forEach(function (el) {
      if (!el) return;
      el.addEventListener('input', refreshShare);
      el.addEventListener('change', refreshShare);
    });
    refreshShareRef.current = function () {
      if (includeStateChk && includeStateChk.checked) refreshShare();
    };
    refreshShare();

    if (copyBtn && urlOut) {
      copyBtn.addEventListener('click', function () {
        refreshShare();
        window.StemLab.writeClipboard(urlOut.value).then(function () {
          showToast('Zero-AI student link copied.');
        }).catch(function () {
          urlOut.select();
          showToast('Link selected — press Ctrl+C / Cmd+C to copy.');
        });
      });
    }
    if (qrBtn && qrBox) {
      qrBtn.addEventListener('click', function () {
        qrVisible = !qrVisible;
        qrBtn.setAttribute('aria-pressed', qrVisible ? 'true' : 'false');
        qrBtn.textContent = qrVisible ? 'Hide QR' : 'Show scannable QR';
        qrBox.hidden = !qrVisible;
        refreshShare();
      });
    }

    window.AlloPacketsStemHost = {
      toolId: toolId,
      SUITE_TOOL_ROUTES: SUITE_TOOL_ROUTES,
      CER_LAB_COLUMNS: CER_LAB_COLUMNS,
      ensureQrCrypto: ensureQrCrypto,
      ensureMailboxLite: ensureMailboxLite,
      extractLiteTurnInToken: extractLiteTurnInToken,
      parseLiteTurnInHash: parseLiteTurnInHash,
      buildTurnInSessionPayload: buildTurnInSessionPayload,
      buildShareUrl: buildShareUrl,
      encodeLabStateParam: encodeLabStateParam,
      decodeLabStateParam: decodeLabStateParam,
      extractNumericPairsForHandoff: extractNumericPairsForHandoff,
      applyLaunchOverrides: applyLaunchOverrides,
      buildWorkEvidenceHtml: buildWorkEvidenceHtml,
      buildCerWorksheetHtml: buildCerWorksheetHtml,
      summarizeStemWork: summarizeStemWork,
      buildStemTurnInQrPayload: buildStemTurnInQrPayload,
      buildCrossLabCsv: buildCrossLabCsv,
      writeCrossLabHandoff: writeCrossLabHandoff,
      readCrossLabHandoff: readCrossLabHandoff,
      clearCrossLabHandoff: clearCrossLabHandoff,
    };
  }

  installMinimalStemLab();

  if (document.readyState !== 'complete') {
    document.addEventListener('DOMContentLoaded', bootStandaloneStemTool, { once: true });
    window.addEventListener('load', bootStandaloneStemTool, { once: true });
  } else {
    bootStandaloneStemTool();
  }
})();
