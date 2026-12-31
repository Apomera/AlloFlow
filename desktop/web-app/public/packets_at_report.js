// Cross-domain SETT-framework IEP / 504 Assistive Technology (AT) Trial Report builder for AlloFlow Packets.
// Runs 100% locally in the browser with zero network calls, zero third-party libraries, and zero storage.
(function (root) {
  'use strict';

  function escHtml(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (ch) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch];
    });
  }

  function formatDate(iso) {
    if (!iso) return '—';
    var d = new Date(iso);
    if (isNaN(d.getTime())) return String(iso).slice(0, 10);
    return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  }

  function classifyDomain(session) {
    if (!session || typeof session !== 'object') return 'General Practice';
    var m = String(session.measure || session.activity || session.tool || session.kind || '').toLowerCase();
    var mode = String(session.mode || '').toLowerCase();
    if (session.typingMetrics || m.indexOf('typing') >= 0) return 'Accessible Typing Practice';
    if (session.stemMetrics || m.indexOf('stem_lab') >= 0 || session.domain === 'stem') return 'STEM & Interactive Labs';
    if (m.indexOf('math') >= 0 || m.indexOf('digit') >= 0 || m.indexOf('fact') >= 0 || m.indexOf('manipulative') >= 0 || session.unit === 'dcpm') {
      return 'Math & Fluency';
    }
    if (m.indexOf('cbm') >= 0 || m.indexOf('fluency') >= 0 || m.indexOf('ran') >= 0 || m.indexOf('symbol_runner') >= 0 || session.unit === 'wcpm') {
      return 'Reading Fluency & Naming (CBM)';
    }
    if (m.indexOf('comprehension') >= 0 || m.indexOf('maze') >= 0 || m.indexOf('read_along') >= 0 || m.indexOf('read-along') >= 0) {
      return 'Reading Comprehension & Read-Along';
    }
    if (m.indexOf('vocab') >= 0 || m.indexOf('morph') >= 0 || m.indexOf('grammar') >= 0 || m.indexOf('writing') >= 0 || m.indexOf('choice') >= 0) {
      return 'Vocabulary, Morphology & Writing';
    }
    if (m.indexOf('sound') >= 0 || m.indexOf('phonics') >= 0 || m.indexOf('cat') >= 0 || m.indexOf('word') >= 0 || mode.indexOf('word') >= 0) {
      return 'Phonics & Word Decoding';
    }
    if (m.indexOf('aac') >= 0 || m.indexOf('sel') >= 0 || m.indexOf('life') >= 0) {
      return 'AAC, Focus & Life Skills';
    }
    return 'General Practice';
  }

  function extractAccuracyPct(session) {
    if (!session || typeof session !== 'object') return null;
    if (session.typingMetrics && typeof session.typingMetrics === 'object') {
      if (typeof session.typingMetrics.accuracyPct === 'number' && isFinite(session.typingMetrics.accuracyPct)) {
        return Math.round(session.typingMetrics.accuracyPct);
      }
      if (typeof session.typingMetrics.accuracy === 'number' && isFinite(session.typingMetrics.accuracy)) {
        return Math.round(session.typingMetrics.accuracy);
      }
    }
    if (session.summary && typeof session.summary === 'object') {
      if (typeof session.summary.accuracyOfAttemptedPct === 'number' && isFinite(session.summary.accuracyOfAttemptedPct)) {
        return Math.round(session.summary.accuracyOfAttemptedPct);
      }
      if (typeof session.summary.accuracyPct === 'number' && isFinite(session.summary.accuracyPct)) {
        return Math.round(session.summary.accuracyPct);
      }
      if (typeof session.summary.firstTryPct === 'number' && isFinite(session.summary.firstTryPct)) {
        return Math.round(session.summary.firstTryPct);
      }
      var sc = Number(session.summary.correct);
      var sa = Number(session.summary.attempted || session.summary.given);
      if (isFinite(sc) && isFinite(sa) && sa > 0) return Math.round((sc / sa) * 100);
    }
    if (typeof session.accuracy === 'number' && isFinite(session.accuracy)) {
      return session.accuracy <= 1 && session.accuracy > 0 ? Math.round(session.accuracy * 100) : Math.round(session.accuracy);
    }
    if (session.score && typeof session.score === 'object') {
      var c = Number(session.score.itemsCorrect);
      var a = Number(session.score.itemsAttempted);
      if (isFinite(c) && isFinite(a) && a > 0) return Math.round((c / a) * 100);
      if (typeof session.score.accuracy === 'number' && isFinite(session.score.accuracy)) {
        return session.score.accuracy <= 1 && session.score.accuracy > 0 ? Math.round(session.score.accuracy * 100) : Math.round(session.score.accuracy);
      }
    }
    if (typeof session.correct === 'number' && typeof session.total === 'number' && session.total > 0) {
      return Math.round((session.correct / session.total) * 100);
    }
    if (Array.isArray(session.items) && session.items.length) {
      var right = 0, counted = 0;
      for (var i = 0; i < session.items.length; i++) {
        var it = session.items[i];
        if (!it || it.practice === true || it.scored === false || it.attempted === false) continue;
        if (it.flag === 'paused' || it.flag === 'time_up') continue;
        if (typeof it.correct === 'boolean') { counted++; if (it.correct) right++; }
        else if (typeof it.ok === 'boolean') { counted++; if (it.ok) right++; }
      }
      if (counted > 0) return Math.round((right / counted) * 100);
    }
    return null;
  }

  function extractRateMetric(session) {
    if (!session || typeof session !== 'object') return null;
    if (session.typingMetrics && typeof session.typingMetrics.wpm === 'number') {
      return { value: Math.round(session.typingMetrics.wpm), unit: 'WPM' };
    }
    if (session.stemMetrics && typeof session.stemMetrics.milestonesDone === 'number') {
      return { value: Math.round(session.stemMetrics.milestonesDone), unit: '/' + (Number(session.stemMetrics.milestonesTotal) || 4) + ' milestones' };
    }
    if (session.score && typeof session.score === 'object' && typeof session.score.score === 'number' && isFinite(session.score.score)) {
      var su = String(session.unitName || session.score.unit || session.unit || '').trim();
      return { value: Math.round(session.score.score * 10) / 10, unit: su || 'score' };
    }
    if (typeof session.value === 'number' && isFinite(session.value)) {
      var u = String(session.unitName || session.unit || '').trim();
      if (session.mode === 'practice' && u === 'first-try percent') return null;
      return { value: Math.round(session.value * 10) / 10, unit: u || 'score' };
    }
    return null;
  }

  function extractDurationSeconds(session) {
    if (!session || typeof session !== 'object') return 0;
    var candidates = [
      session.activeS,
      session.durationS,
      session.durationSec,
      session.seconds,
      session.activeMs != null ? Number(session.activeMs) / 1000 : null,
      session.score && session.score.elapsedS,
      session.typingMetrics && session.typingMetrics.durationSec,
    ];
    for (var i = 0; i < candidates.length; i++) {
      var n = Number(candidates[i]);
      if (candidates[i] != null && candidates[i] !== '' && isFinite(n) && n > 0) return n;
    }
    return 0;
  }

  function mapSupportTagToLabel(rawTag) {
    var clean = String(rawTag || '').trim();
    if (!clean) return '';
    var low = clean.toLowerCase().replace(/[:=].*$/, '').trim();
    if (!low || low === 'std' || low === 'tab_leaves' || low === 'hidden_s' || low.indexOf('diag_') === 0) return '';
    if (low === 'audio' || low === 'wordreplays' || low === 'word_replays' || low === 'listen_requested' || low === 'directions_heard') {
      return 'Audio / Spoken Directions';
    }
    if (low === 'readaloud' || low === 'read_aloud' || low === 'tts') {
      return 'Read-Along / Device Voice';
    }
    if (low === 'worked_example' || low === 'workedexample' || low === 'model' || low === 'model_viewed' || low === 'mentor_example') {
      return 'Worked Examples / Modeling';
    }
    if (low === 'hint' || low === 'math_hint' || low === 'step_hint' || low === 'clue_requested' || low === 'rule_card_used' || low === 'rulecard' || low === 'lookback' || low === 'lookback_used' || low === 'firmup' || low === 'buildsupport') {
      return 'Scaffolded Hints / Rule Cards';
    }
    if (low === 'cognate_bridge' || low === 'sound_bridge') {
      return 'Home-Language Directions / Cognate Bridge';
    }
    if (low === 'focus_paragraph' || low === 'active_highlight' || low === 'reading_ruler' || low === 'readingruler') {
      return 'Reading Ruler / Focus Highlight';
    }
    if (low === 'manipulative' || low === 'visual_model' || low === 'number_line' || low === 'base_ten') {
      return 'Visual / Concrete Manipulatives';
    }
    if (low === 'lexend' || low === 'atkinson' || low === 'readable_font') {
      return 'Accessible Typography (' + clean.replace(/[_-]+/g, ' ') + ')';
    }
    return clean.replace(/[_-]+/g, ' ');
  }

  function extractSupports(session) {
    var out = [];
    var seen = {};
    function push(label) {
      var clean = String(label || '').trim();
      if (!clean || seen[clean]) return;
      seen[clean] = true;
      out.push(clean);
    }
    if (!session || typeof session !== 'object') return out;
    if (Array.isArray(session.accommodations)) {
      session.accommodations.forEach(push);
    } else if (session.accommodations && typeof session.accommodations === 'object') {
      Object.keys(session.accommodations).forEach(function (k) {
        if (session.accommodations[k]) push(mapSupportTagToLabel(k) || k);
      });
    }
    if (Array.isArray(session.supports)) {
      session.supports.forEach(function (sp) { push(mapSupportTagToLabel(sp) || sp); });
    } else if (typeof session.supports === 'string' && session.supports.trim()) {
      session.supports.split(/[;,]/).forEach(function (tok) {
        var mapped = mapSupportTagToLabel(tok);
        if (mapped) push(mapped);
      });
    }
    if (session.typingMetrics && typeof session.typingMetrics === 'object') {
      if (Array.isArray(session.typingMetrics.accommodationsUsed)) {
        session.typingMetrics.accommodationsUsed.forEach(push);
      }
      if (Array.isArray(session.typingMetrics.accommodations)) {
        session.typingMetrics.accommodations.forEach(push);
      }
    }
    if (session.score && typeof session.score === 'object') {
      if (Array.isArray(session.score.tools)) {
        session.score.tools.forEach(function (tl) { push(mapSupportTagToLabel(tl) || tl); });
      }
      if (Number(session.score.directionsHeard) > 0) {
        push('Audio / Spoken Directions');
      }
      if (session.score.slowAudioUsed) {
        push('Slowed Audio Playback');
      }
      if (session.score.untimed) {
        push('Untimed / Self-Paced Practice');
      }
    }
    if (session.audioUsed || session.heardDirections || (session.help && Number(session.help.audio) > 0) || Number(session.directionsHeard) > 0) {
      push('Audio / Spoken Directions');
    }
    if (session.readAloudUsed || (session.help && Number(session.help.readAloud) > 0)) {
      push('Read-Along / Device Voice');
    }
    if ((session.help && Number(session.help.hints) > 0) || Number(session.hintsUsed) > 0 || session.mode === 'dynamic') {
      push('Scaffolded Hints / Error Modeling');
    }
    if (session.bilingualUsed || session.homeLanguage) {
      push('Home-Language Directions');
    }
    if (session.soundBridge) {
      push('Home-Language Sound Bridge (' + String(session.soundBridge).toUpperCase() + ')');
    }
    if (session.untimed || session.untimedMode || session.extendedTime || (Array.isArray(session.flags) && session.flags.indexOf('untimed') >= 0)) {
      push('Untimed / Self-Paced Practice');
    }
    if (session.visualScaffold || session.manipulativeUsed) {
      push('Visual / Concrete Manipulatives');
    }
    if (Array.isArray(session.items)) {
      for (var i = 0; i < session.items.length; i++) {
        var it = session.items[i];
        if (!it || typeof it !== 'object') continue;
        if (typeof it.supports === 'string' && it.supports.trim()) {
          var parts = it.supports.split(';');
          for (var j = 0; j < parts.length; j++) {
            var part = parts[j].trim();
            if (!part) continue;
            var colonAt = part.indexOf(':');
            if (colonAt >= 0) {
              var valPart = part.slice(colonAt + 1).trim();
              if (valPart === '0' || valPart === 'false') continue;
            }
            var lbl = mapSupportTagToLabel(part);
            if (lbl) push(lbl);
          }
        } else if (Array.isArray(it.supports)) {
          it.supports.forEach(function (tok) {
            var lbl2 = mapSupportTagToLabel(tok);
            if (lbl2) push(lbl2);
          });
        }
        if (Array.isArray(it.supportsUsed)) {
          it.supportsUsed.forEach(function (tok) {
            var lbl3 = mapSupportTagToLabel(tok);
            if (lbl3) push(lbl3);
          });
        }
        if (it.helpMode === 'dynamic' || it.helpMode === 'guided') {
          push('Scaffolded Hints / Error Modeling');
        }
        if (it.modeledFirst === true) {
          push('Worked Examples / Modeling');
        }
      }
    }
    return out;
  }

  function sessionTaskKey(session) {
    if (!session || typeof session !== 'object') return '';
    if (session.form) return 'form:' + String(session.measure || session.packetId || '') + ':' + String(session.form);
    if (session.pathwayStep) return 'step:' + String(session.pathwayDomain || session.domain || '') + ':' + String(session.pathwayStep);
    if (session.typingMetrics && session.typingMetrics.tierLabel) return 'typing:' + String(session.typingMetrics.tierLabel).toLowerCase();
    if (session.packetId) return 'pkt:' + String(session.packetId);
    if (session.measure) return 'm:' + String(session.measure);
    return '';
  }

  function extractBottlenecks(sessions) {
    var slowKeys = {};
    var missedMap = {};
    sessions.forEach(function (s) {
      if (!s || typeof s !== 'object') return;
      if (s.typingMetrics && Array.isArray(s.typingMetrics.slowestKeys)) {
        s.typingMetrics.slowestKeys.forEach(function (sk) {
          if (!sk || !sk.key) return;
          var k = String(sk.key).toUpperCase();
          var ms = Number(sk.medianMs || sk.ewmaMs || 0);
          if (!slowKeys[k] || ms > slowKeys[k]) slowKeys[k] = ms;
        });
      }
      var missed = [];
      if (Array.isArray(s.missed)) missed = missed.concat(s.missed);
      if (Array.isArray(s.missedItems)) missed = missed.concat(s.missedItems);
      if (Array.isArray(s.items)) {
        s.items.forEach(function (it) {
          if (it && (it.correct === false || it.ok === false)) {
            var lbl = it.word || it.prompt || it.item || it.skill || it.fact;
            if (lbl) missed.push(lbl);
          }
        });
      }
      missed.forEach(function (item) {
        var text = typeof item === 'string' ? item : (item && (item.word || item.prompt || item.label || item.skill));
        if (!text) return;
        var key = String(text).trim().slice(0, 48);
        if (!key) return;
        missedMap[key] = (missedMap[key] || 0) + 1;
      });
    });
    var topSlowKeys = Object.keys(slowKeys).map(function (k) {
      return { key: k, ms: Math.round(slowKeys[k]) };
    }).sort(function (a, b) { return b.ms - a.ms; }).slice(0, 6);

    var topMissed = Object.keys(missedMap).map(function (k) {
      return { item: k, count: missedMap[k] };
    }).sort(function (a, b) { return b.count - a.count; }).slice(0, 8);

    return { slowKeys: topSlowKeys, missedItems: topMissed };
  }

  function analyzeLearnerSessions(learnerName, rawSessions, settContext) {
    var learner = String(learnerName || 'Student').trim().slice(0, 64) || 'Student';
    var ctx = settContext && typeof settContext === 'object' ? settContext : {};
    var sessions = Array.isArray(rawSessions) ? rawSessions.filter(Boolean).slice() : [];
    sessions.sort(function (a, b) {
      var ta = new Date(a.date || a.completedAt || a.finishedLocal || a.when || 0).getTime() || 0;
      var tb = new Date(b.date || b.completedAt || b.finishedLocal || b.when || 0).getTime() || 0;
      return ta - tb;
    });

    var domainBuckets = {};
    var allSupports = {};
    var totalSeconds = 0;

    sessions.forEach(function (s) {
      var domain = classifyDomain(s);
      if (!domainBuckets[domain]) domainBuckets[domain] = [];
      var acc = extractAccuracyPct(s);
      var rate = extractRateMetric(s);
      var supports = extractSupports(s);
      supports.forEach(function (lbl) { allSupports[lbl] = (allSupports[lbl] || 0) + 1; });
      var dur = extractDurationSeconds(s);
      if (isFinite(dur) && dur > 0) totalSeconds += dur;
      domainBuckets[domain].push({
        raw: s,
        date: s.date || s.completedAt || s.finishedLocal || s.when || '',
        taskKey: sessionTaskKey(s),
        accuracy: acc,
        rate: rate,
        supports: supports,
      });
    });

    var domains = Object.keys(domainBuckets).map(function (name) {
      var list = domainBuckets[name];
      var accs = list.filter(function (x) { return x.accuracy !== null; });
      var rates = list.filter(function (x) { return x.rate !== null; });
      var firstAcc = accs.length ? accs[0].accuracy : null;
      var lastAcc = accs.length ? accs[accs.length - 1].accuracy : null;
      var firstRate = rates.length ? rates[0].rate : null;
      var lastRate = rates.length ? rates[rates.length - 1].rate : null;
      var supportSet = {};
      list.forEach(function (x) { x.supports.forEach(function (sp) { supportSet[sp] = true; }); });
      return {
        domain: name,
        count: list.length,
        firstAcc: firstAcc,
        lastAcc: lastAcc,
        accDelta: (firstAcc !== null && lastAcc !== null && accs.length > 1) ? (lastAcc - firstAcc) : null,
        firstRate: firstRate,
        lastRate: lastRate,
        supports: Object.keys(supportSet),
      };
    });

    // Empirical A/B comparison per support within each domain where both with-support and without-support runs exist.
    var abComparisons = [];
    Object.keys(domainBuckets).forEach(function (domainName) {
      var list = domainBuckets[domainName];
      var candidateSupports = {};
      list.forEach(function (x) { x.supports.forEach(function (sp) { candidateSupports[sp] = true; }); });
      Object.keys(candidateSupports).forEach(function (sp) {
        var withSp = list.filter(function (x) { return x.supports.indexOf(sp) >= 0 && x.accuracy !== null; });
        var withoutSp = list.filter(function (x) { return x.supports.indexOf(sp) < 0 && x.accuracy !== null; });
        if (withSp.length >= 1 && withoutSp.length >= 1) {
          var avgWith = Math.round(withSp.reduce(function (sum, x) { return sum + x.accuracy; }, 0) / withSp.length);
          var avgWithout = Math.round(withoutSp.reduce(function (sum, x) { return sum + x.accuracy; }, 0) / withoutSp.length);
          var rateWith = withSp.filter(function (x) { return x.rate !== null; });
          var rateWithout = withoutSp.filter(function (x) { return x.rate !== null; });
          var avgRateWith = rateWith.length ? Math.round((rateWith.reduce(function (sum, x) { return sum + x.rate.value; }, 0) / rateWith.length) * 10) / 10 : null;
          var avgRateWithout = rateWithout.length ? Math.round((rateWithout.reduce(function (sum, x) { return sum + x.rate.value; }, 0) / rateWithout.length) * 10) / 10 : null;
          var withKeys = {};
          withSp.forEach(function (x) { if (x.taskKey) withKeys[x.taskKey] = true; });
          var matchedTasks = withoutSp.some(function (x) { return x.taskKey && withKeys[x.taskKey]; });
          var totalTrials = withSp.length + withoutSp.length;
          var confidence = matchedTasks
            ? (withSp.length >= 2 && withoutSp.length >= 2 ? 'matched' : 'matched-small')
            : 'mixed';
          var confidenceLabel = confidence === 'matched'
            ? ('Form-matched (n=' + totalTrials + ')')
            : (confidence === 'matched-small'
              ? ('Form-matched, small n (n=' + totalTrials + ')')
              : ('Mixed forms/tasks (n=' + totalTrials + ')'));
          abComparisons.push({
            domain: domainName,
            support: sp,
            withCount: withSp.length,
            withoutCount: withoutSp.length,
            avgAccWith: avgWith,
            avgAccWithout: avgWithout,
            accDelta: avgWith - avgWithout,
            rateUnit: rateWith.length ? rateWith[0].rate.unit : '',
            avgRateWith: avgRateWith,
            avgRateWithout: avgRateWithout,
            rateDelta: (avgRateWith !== null && avgRateWithout !== null) ? Math.round((avgRateWith - avgRateWithout) * 10) / 10 : null,
            matchedTasks: matchedTasks,
            confidence: confidence,
            confidenceLabel: confidenceLabel,
          });
        }
      });
    });

    var supportSummary = Object.keys(allSupports).map(function (label) {
      return { label: label, count: allSupports[label] };
    }).sort(function (a, b) { return b.count - a.count; });

    var bottlenecks = extractBottlenecks(sessions);
    var firstDate = sessions.length ? (sessions[0].date || sessions[0].completedAt || sessions[0].finishedLocal || sessions[0].when || '') : '';
    var lastDate = sessions.length ? (sessions[sessions.length - 1].date || sessions[sessions.length - 1].completedAt || sessions[sessions.length - 1].finishedLocal || sessions[sessions.length - 1].when || '') : '';

    var positiveSupports = abComparisons.filter(function (r) { return r.accDelta >= 5 || (r.rateDelta !== null && r.rateDelta >= 3); });
    var wordingParts = [];
    if (positiveSupports.length) {
      wordingParts.push(
        'During browser-local instructional trials (' + formatDate(firstDate) + ' to ' + formatDate(lastDate) + '), ' + learner +
        ' demonstrated measurable gains when provided with: ' +
        positiveSupports.map(function (r) {
          return r.support + ' in ' + r.domain + ' (' + r.avgAccWithout + '% without support to ' + r.avgAccWith + '% with support; ' + r.confidenceLabel + ')';
        }).join('; ') + '.'
      );
    } else if (supportSummary.length) {
      wordingParts.push(
        learner + ' completed ' + sessions.length + ' documented practice/check session' + (sessions.length === 1 ? '' : 's') +
        ' utilizing access supports including: ' + supportSummary.slice(0, 5).map(function (s) { return s.label; }).join('; ') + '.'
      );
    } else {
      wordingParts.push(
        learner + ' completed ' + sessions.length + ' baseline session' + (sessions.length === 1 ? '' : 's') +
        ' across ' + domains.length + ' instructional domain' + (domains.length === 1 ? '' : 's') +
        '. Continue collecting paired baseline and supported trials to determine ongoing Assistive Technology needs.'
      );
    }
    wordingParts.push('Team should review these empirical trial findings alongside classroom observation and state assessment accommodation eligibility guidelines.');

    var cleanCtx = function (val, maxLen) {
      return String(val == null ? '' : val).replace(/\s+/g, ' ').trim().slice(0, maxLen || 240);
    };
    var autoStudentNeeds = bottlenecks.slowKeys.length || bottlenecks.missedItems.length
      ? ('Observed instructional focus areas: ' +
          (bottlenecks.slowKeys.length ? ('key hesitation on ' + bottlenecks.slowKeys.slice(0, 4).map(function (k) { return k.key; }).join(', ')) : '') +
          (bottlenecks.slowKeys.length && bottlenecks.missedItems.length ? '; ' : '') +
          (bottlenecks.missedItems.length ? ('repeated target items: ' + bottlenecks.missedItems.slice(0, 4).map(function (m) { return m.item; }).join(', ')) : '') + '.')
      : ('Completed ' + sessions.length + ' trial session' + (sessions.length === 1 ? '' : 's') + ' across ' + (domains.length || 1) + ' domain' + (domains.length === 1 ? '' : 's') + '.');
    var autoTaskDemand = domains.length
      ? domains.map(function (d) { return d.domain + ' (' + d.count + ')'; }).join('; ')
      : 'Classroom practice and progress checks';
    var sett = {
      student: cleanCtx(ctx.studentNeeds || ctx.student, 280) || autoStudentNeeds,
      environment: cleanCtx(ctx.environment, 240) || 'Browser-local classroom / home device (offline, zero accounts)',
      task: cleanCtx(ctx.taskDemand || ctx.task, 240) || autoTaskDemand,
      tools: supportSummary.length
        ? supportSummary.map(function (s) { return s.label + ' (' + s.count + ')'; }).join('; ')
        : 'Standard baseline configuration (no toggled supports recorded yet)',
      reviewDate: cleanCtx(ctx.reviewDate, 40) || '',
    };

    var plaafpLines = [
      'PLAAFP & SETT Assistive Technology Summary — ' + learner + ' (' + formatDate(firstDate) + ' to ' + formatDate(lastDate) + ')',
      'Student: ' + sett.student,
      'Environment: ' + sett.environment,
      'Task: ' + sett.task,
      'Tools Evaluated: ' + sett.tools,
    ];
    if (domains.length) {
      plaafpLines.push('Trial Outcomes: ' + domains.map(function (d) {
        var bits = [d.domain + ' (' + d.count + ' runs)'];
        if (d.firstAcc !== null) bits.push(d.count > 1 && d.lastAcc !== null ? (d.firstAcc + '% -> ' + d.lastAcc + '%') : (d.firstAcc + '%'));
        if (d.lastRate) bits.push(d.lastRate.value + ' ' + d.lastRate.unit);
        return bits.join(': ');
      }).join(' | '));
    }
    plaafpLines.push('Draft Consideration: ' + wordingParts.join(' '));
    if (sett.reviewDate) plaafpLines.push('Scheduled Team Review Date: ' + formatDate(sett.reviewDate));

    return {
      learner: learner,
      sessionCount: sessions.length,
      totalMinutes: Math.max(0, Math.round(totalSeconds / 60)),
      firstDate: firstDate,
      lastDate: lastDate,
      generatedDate: new Date().toISOString(),
      domains: domains,
      supports: supportSummary,
      abComparisons: abComparisons,
      bottlenecks: bottlenecks,
      sett: sett,
      draftWording: wordingParts.join(' '),
      plaafpSummary: plaafpLines.join('\n'),
    };
  }

  function buildSettSnippetHtml(analysis) {
    var data = analysis || analyzeLearnerSessions('Student', []);
    var sett = data.sett || { student: '—', environment: '—', task: '—', tools: '—', reviewDate: '' };
    var abNote = data.abComparisons && data.abComparisons.length
      ? data.abComparisons.slice(0, 4).map(function (r) {
          var sign = r.accDelta >= 0 ? '+' : '';
          return '<li><strong>' + escHtml(r.support) + '</strong> (' + escHtml(r.domain) + '): '
            + r.avgAccWithout + '% \u2192 ' + r.avgAccWith + '% (' + sign + r.accDelta + ' pts; ' + escHtml(r.confidenceLabel || (r.withoutCount + '/' + r.withCount)) + ')</li>';
        }).join('')
      : '';
    return '<table class="kv" aria-label="SETT assistive technology evaluation summary"><tbody>' +
      '<tr><th scope="row">S — Student</th><td>' + escHtml(sett.student) + '</td></tr>' +
      '<tr><th scope="row">E — Environment</th><td>' + escHtml(sett.environment) + '</td></tr>' +
      '<tr><th scope="row">T — Task</th><td>' + escHtml(sett.task) + '</td></tr>' +
      '<tr><th scope="row">T — Tools Evaluated</th><td>' + escHtml(sett.tools) + '</td></tr>' +
      (sett.reviewDate ? ('<tr><th scope="row">Scheduled Review</th><td>' + escHtml(formatDate(sett.reviewDate)) + '</td></tr>') : '') +
      '</tbody></table>' +
      (abNote ? ('<p><strong>Empirical A/B Trial Comparisons:</strong></p><ul>' + abNote + '</ul>') : '') +
      '<p>' + escHtml(data.draftWording) + '</p>';
  }

  function buildCrossDomainAtReportHtml(analysis) {
    var data = analysis || analyzeLearnerSessions('Student', []);
    var domainRows = data.domains.length ? data.domains.map(function (d) {
      var accText = d.firstAcc !== null
        ? (d.count > 1 && d.lastAcc !== null
          ? (d.firstAcc + '% \u2192 ' + d.lastAcc + '%' + (d.accDelta !== null ? (' (' + (d.accDelta >= 0 ? '+' : '') + d.accDelta + ' pts)') : ''))
          : (d.firstAcc + '%'))
        : '—';
      var rateText = d.firstRate
        ? (d.count > 1 && d.lastRate
          ? (d.firstRate.value + ' \u2192 ' + d.lastRate.value + ' ' + escHtml(d.lastRate.unit))
          : (d.firstRate.value + ' ' + escHtml(d.firstRate.unit)))
        : '—';
      var supText = d.supports.length ? escHtml(d.supports.join(', ')) : 'Standard (no toggled supports recorded)';
      return '<tr><td><strong>' + escHtml(d.domain) + '</strong></td><td>' + d.count + '</td><td>' + escHtml(accText) + '</td><td>' + rateText + '</td><td>' + supText + '</td></tr>';
    }).join('') : '<tr><td colspan="5">No session records loaded yet.</td></tr>';

    var abRows = data.abComparisons.length ? data.abComparisons.map(function (r) {
      var aSign = r.accDelta >= 0 ? '+' : '';
      var rateCell = (r.avgRateWith !== null && r.avgRateWithout !== null)
        ? (r.avgRateWithout + ' \u2192 ' + r.avgRateWith + ' ' + escHtml(r.rateUnit) + ' (' + (r.rateDelta >= 0 ? '+' : '') + r.rateDelta + ')')
        : '—';
      var confClass = r.confidence === 'matched' ? 'conf-high' : (r.confidence === 'matched-small' ? 'conf-med' : 'conf-low');
      return '<tr><td>' + escHtml(r.domain) + '</td><td><strong>' + escHtml(r.support) + '</strong></td><td>' +
        r.withoutCount + ' without / ' + r.withCount + ' with</td><td>' +
        r.avgAccWithout + '% \u2192 ' + r.avgAccWith + '% (' + aSign + r.accDelta + ' pts)</td><td>' + rateCell + '</td>' +
        '<td><span class="conf ' + confClass + '">' + escHtml(r.confidenceLabel || 'Classroom trial') + '</span></td></tr>';
    }).join('') : '<tr><td colspan="6">Collect at least 1 session without a support and 1 session with that support in the same domain to populate automated A/B deltas.</td></tr>';

    var sett = data.sett || { student: '—', environment: '—', task: '—', tools: '—', reviewDate: '' };

    var slowKeyLine = data.bottlenecks.slowKeys.length
      ? escHtml(data.bottlenecks.slowKeys.map(function (sk) { return sk.key + ' (' + sk.ms + ' ms)'; }).join(', '))
      : 'None recorded in loaded files.';
    var missedLine = data.bottlenecks.missedItems.length
      ? escHtml(data.bottlenecks.missedItems.map(function (m) { return m.item + ' (' + m.count + 'x)'; }).join(', '))
      : 'No repeated missed items recorded in loaded files.';

    return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n' +
      '<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; object-src \'none\'; style-src \'unsafe-inline\'; form-action \'none\'; base-uri \'none\'">\n' +
      '<title>IEP / 504 Assistive Technology Trial Report — ' + escHtml(data.learner) + '</title>\n' +
      '<style>' +
      'body{font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;max-width:860px;margin:20px auto;padding:24px;color:#0f172a;background:#fff;line-height:1.55}' +
      'h1{margin:0 0 6px;font-size:1.5rem;color:#1e3a8a}' +
      '.meta{font-size:.9rem;color:#334155;margin:0 0 18px;padding:10px 14px;background:#f8fafc;border:1px solid #cbd5e1;border-radius:8px}' +
      'h2{margin:20px 0 8px;font-size:1.08rem;border-bottom:2px solid #cbd5e1;padding-bottom:4px;color:#0f172a}' +
      'table{width:100%;border-collapse:collapse;font-size:.88rem;margin:8px 0 14px}' +
      'caption{text-align:left;font-size:.82rem;color:#475569;margin-bottom:4px}' +
      'th,td{border:1px solid #cbd5e1;padding:7px 9px;text-align:left;vertical-align:top}' +
      'th{background:#f1f5f9;font-weight:700}' +
      '.draft-box{background:#eff6ff;border:1px solid #93c5fd;border-left:4px solid #1d4ed8;border-radius:8px;padding:12px 14px;margin:12px 0}' +
      '.conf{display:inline-block;padding:2px 7px;border-radius:999px;font-size:.78rem;font-weight:700}' +
      '.conf-high{background:#dcfce7;color:#166534}.conf-med{background:#fef3c7;color:#92400e}.conf-low{background:#f1f5f9;color:#334155}' +
      '.caveat{font-size:.82rem;color:#475569;margin-top:14px}' +
      '.sigs{display:flex;gap:28px;margin-top:30px;font-size:.84rem;color:#334155}' +
      '.sig{flex:1;border-top:1.5px solid #64748b;padding-top:6px}' +
      '@media (prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}}' +
      '@media (forced-colors:active){body,.meta,.draft-box,table,th,td,.sig{background:Canvas!important;color:CanvasText!important;border-color:CanvasText!important}}' +
      '@media print{body{margin:0;padding:12px}.draft-box,.meta{break-inside:avoid}}' +
      '</style>\n</head>\n<body>\n<main>\n' +
      '<h1>IEP / 504 Assistive Technology (AT) Trial Report (SETT Framework)</h1>\n' +
      '<p class="meta"><strong>Student Code:</strong> ' + escHtml(data.learner) +
      ' &middot; <strong>Trial Window:</strong> ' + escHtml(formatDate(data.firstDate)) + ' \u2013 ' + escHtml(formatDate(data.lastDate)) +
      ' &middot; <strong>Sessions Analyzed:</strong> ' + data.sessionCount +
      (data.totalMinutes > 0 ? (' (' + data.totalMinutes + ' active min)') : '') +
      (sett.reviewDate ? (' &middot; <strong>Team Review:</strong> ' + escHtml(formatDate(sett.reviewDate))) : '') +
      ' &middot; <strong>Prepared:</strong> ' + escHtml(formatDate(data.generatedDate)) + '</p>\n' +
      '<h2>1. Four-Part SETT Context (Student, Environment, Task, Tools)</h2>\n' +
      '<table><caption>SETT framework summary for IEP / 504 team consideration</caption>' +
      '<tbody>' +
      '<tr><th scope="row">Student</th><td>' + escHtml(sett.student) + '</td></tr>' +
      '<tr><th scope="row">Environment</th><td>' + escHtml(sett.environment) + '</td></tr>' +
      '<tr><th scope="row">Task</th><td>' + escHtml(sett.task) + '</td></tr>' +
      '<tr><th scope="row">Tools Evaluated</th><td>' + (data.supports.length
        ? escHtml(data.supports.map(function (s) { return s.label + ' (' + s.count + ' session' + (s.count === 1 ? '' : 's') + ')'; }).join(' \u00b7 '))
        : escHtml(sett.tools)) + '</td></tr>' +
      '</tbody></table>\n' +
      '<h2>2. Cross-Domain Trial Summary (Baseline to Latest)</h2>\n' +
      '<table><caption>Instructional domains evaluated during the browser-local trial window</caption>' +
      '<thead><tr><th scope="col">Domain</th><th scope="col">Sessions</th><th scope="col">Accuracy Trend</th><th scope="col">Rate / Score Trend</th><th scope="col">Supports Recorded</th></tr></thead>' +
      '<tbody>' + domainRows + '</tbody></table>\n' +
      '<h2>3. Empirical A/B Accommodation Comparison (Without vs. With Support)</h2>\n' +
      '<table><caption>Within-domain comparison of trials without vs. with each recorded support</caption>' +
      '<thead><tr><th scope="col">Domain</th><th scope="col">Support Evaluated</th><th scope="col">Trial Counts</th><th scope="col">Accuracy Delta</th><th scope="col">Rate Delta</th><th scope="col">Trial Match Confidence</th></tr></thead>' +
      '<tbody>' + abRows + '</tbody></table>\n' +
      '<h2>4. Observed Access &amp; Skill Bottlenecks</h2>\n' +
      '<ul>' +
      '<li><strong>Keyboarding hesitation bottlenecks (slowest keys):</strong> ' + slowKeyLine + '</li>' +
      '<li><strong>Repeated missed items / target skills:</strong> ' + missedLine + '</li>' +
      '</ul>\n' +
      '<h2>5. Draft IEP / 504 Accommodation Consideration Language</h2>\n' +
      '<div class="draft-box"><p>' + escHtml(data.draftWording) + '</p></div>\n' +
      '<p class="caveat">Prepared locally in the browser by AlloFlow Packets (no accounts, no cloud upload, no automated clinical diagnosis). Aggregate A/B comparisons may reflect differences in passage or task difficulty; review alongside educator and clinician observation. Use browser Print (Ctrl+P / Cmd+P) to save as PDF for the IEP/504 binder.</p>\n' +
      '<div class="sigs"><div class="sig">Special Educator / Case Manager</div><div class="sig">OT / SLP / AT Specialist</div><div class="sig">Date</div></div>\n' +
      '</main>\n</body>\n</html>';
  }

  function openReportTab(html, filename) {
    if (typeof Blob === 'undefined' || typeof URL === 'undefined' || !URL.createObjectURL) return false;
    var blob = new Blob([String(html || '')], { type: 'text/html;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var win = typeof window !== 'undefined' && typeof window.open === 'function' ? window.open(url, '_blank', 'noopener') : null;
    if (!win) {
      try { if (URL.revokeObjectURL) URL.revokeObjectURL(url); } catch (_) {}
      return downloadReportFile(html, filename);
    }
    if (typeof setTimeout === 'function') {
      setTimeout(function () { try { if (URL.revokeObjectURL) URL.revokeObjectURL(url); } catch (_) {} }, 60000);
    }
    return true;
  }

  function downloadReportFile(html, filename) {
    if (typeof document === 'undefined' || typeof Blob === 'undefined' || typeof URL === 'undefined') return false;
    var safeName = String(filename || 'IEP-AT-Trial-Report.html').replace(/[^a-zA-Z0-9._-]+/g, '-');
    var blob = new Blob([String(html || '')], { type: 'text/html;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = safeName;
    a.rel = 'noopener';
    document.body.appendChild(a);
    a.click();
    a.remove();
    if (typeof setTimeout === 'function') {
      setTimeout(function () { try { if (URL.revokeObjectURL) URL.revokeObjectURL(url); } catch (_) {} }, 10000);
    }
    return true;
  }

  function buildSampleReport() {
    var sampleSessions = [
      {
        date: '2026-11-04T15:00:00Z',
        measure: 'literacy_cbm_orf',
        value: 68,
        unit: 'wcpm',
        unitName: 'WCPM',
        accuracy: 86,
        durationSec: 180,
        missed: ['through', 'because', 'thought'],
      },
      {
        date: '2026-11-18T15:00:00Z',
        measure: 'literacy_cbm_orf',
        value: 84,
        unit: 'wcpm',
        unitName: 'WCPM',
        accuracy: 95,
        durationSec: 180,
        readAloudUsed: true,
        accommodations: ['3-Line Reading Ruler', 'Lexend Font'],
        missed: ['through'],
      },
      {
        date: '2026-11-05T16:00:00Z',
        measure: 'math_facts_mult',
        value: 14,
        unit: 'dcpm',
        unitName: 'digits/min',
        accuracy: 78,
        durationSec: 120,
        missed: ['7 x 8', '6 x 8', '7 x 9'],
      },
      {
        date: '2026-11-19T16:00:00Z',
        measure: 'math_facts_mult',
        value: 22,
        unit: 'dcpm',
        unitName: 'digits/min',
        accuracy: 94,
        durationSec: 120,
        visualScaffold: true,
        untimed: true,
        missed: ['7 x 8'],
      },
      {
        date: '2026-11-06T17:00:00Z',
        measure: 'typing_practice',
        durationSec: 240,
        typingMetrics: { wpm: 16, accuracy: 87, accommodations: [], slowestKeys: [{ key: 'r', medianMs: 740 }, { key: 't', medianMs: 690 }] },
      },
      {
        date: '2026-11-20T17:00:00Z',
        measure: 'typing_practice',
        durationSec: 240,
        typingMetrics: { wpm: 25, accuracy: 96, accommodations: ['Lexend Font', '3-Line Reading Ruler'], slowestKeys: [{ key: 'r', medianMs: 520 }] },
      },
    ];
    return analyzeLearnerSessions('CedarJay (Sample)', sampleSessions);
  }

  function classifyTypingRtiTier(bestWpm, avgAcc) {
    var w = Number(bestWpm) || 0;
    var a = avgAcc != null ? Number(avgAcc) : 0;
    if (w >= 30 && a >= 94) {
      return { key: 'exceeding', label: 'Tier 1 — Exceeding (Independent)', action: 'Advance to State Test Writing, Code Syntax, or Speed Fluency' };
    }
    if (w >= 20 && a >= 90) {
      return { key: 'proficient', label: 'Tier 1 — Proficient (On Track)', action: 'Continue Lesson Path + weekly 3-min Connected Prose check' };
    }
    if (w >= 12 && a >= 84) {
      return { key: 'approaching', label: 'Tier 2 — Approaching (Targeted Practice)', action: 'Assign Focused Slow-Key drills + 10 min/day accuracy-first pace' };
    }
    return { key: 'developing', label: 'Tier 2/3 — Developing (Intensive Support)', action: 'Enable Lexend/High Contrast, Finger Guide, or Motor Planning preset' };
  }

  function buildClassTypingRtiReportHtml(classRows, opts) {
    var list = Array.isArray(classRows) ? classRows : [];
    var cfg = opts || {};
    var title = String(cfg.title || 'Class Typing Practice RTI Grouping Sheet').trim();
    var buckets = { exceeding: [], proficient: [], approaching: [], developing: [] };
    var enriched = list.map(function (r) {
      var bestWpm = Number(r.bestWpm) || 0;
      var latestWpm = Number(r.latestWpm) || 0;
      var avgAcc = r.avgAccuracy != null ? Number(r.avgAccuracy) : null;
      var tier = classifyTypingRtiTier(bestWpm, avgAcc);
      var item = {
        student: String(r.student || 'Student'),
        sessions: Number(r.sessions) || 0,
        bestWpm: bestWpm,
        latestWpm: latestWpm,
        avgAccuracy: avgAcc,
        tierLabel: String(r.tierLabel || '—'),
        slowKeys: Array.isArray(r.slowKeys) ? r.slowKeys : [],
        rti: tier,
      };
      buckets[tier.key].push(item);
      return item;
    });

    var groupCards = [
      { key: 'developing', heading: 'Developing / Intensive Support (' + buckets.developing.length + ')' },
      { key: 'approaching', heading: 'Approaching / Targeted Practice (' + buckets.approaching.length + ')' },
      { key: 'proficient', heading: 'Proficient / On Track (' + buckets.proficient.length + ')' },
      { key: 'exceeding', heading: 'Exceeding / Extension (' + buckets.exceeding.length + ')' },
    ].map(function (g) {
      var names = buckets[g.key].length
        ? buckets[g.key].map(function (s) {
            return '<li><strong>' + escHtml(s.student) + '</strong> (' + s.bestWpm + ' WPM, ' + (s.avgAccuracy != null ? s.avgAccuracy + '%' : '—') + ')' +
              (s.slowKeys.length ? (' — slow keys: ' + escHtml(s.slowKeys.slice(0, 3).map(function (sk) { return String(sk.key || '').toUpperCase(); }).join(', '))) : '') +
              '</li>';
          }).join('')
        : '<li>No students currently in this group.</li>';
      return '<div class="grp grp-' + g.key + '">' +
        '<h3>' + escHtml(g.heading) + '</h3><ul>' + names + '</ul></div>';
    }).join('');

    var tableRows = enriched.length ? enriched.map(function (s) {
      var slowTxt = s.slowKeys.length
        ? s.slowKeys.slice(0, 4).map(function (sk) { return String(sk.key || '').toUpperCase() + (sk.medianMs ? (' (' + sk.medianMs + 'ms)') : ''); }).join(', ')
        : '—';
      return '<tr><td><strong>' + escHtml(s.student) + '</strong></td>' +
        '<td>' + s.sessions + '</td>' +
        '<td>' + s.bestWpm + ' / ' + s.latestWpm + '</td>' +
        '<td>' + (s.avgAccuracy != null ? (s.avgAccuracy + '%') : '—') + '</td>' +
        '<td>' + escHtml(s.rti.label) + '</td>' +
        '<td>' + escHtml(slowTxt) + '</td>' +
        '<td>' + escHtml(s.rti.action) + '</td></tr>';
    }).join('') : '<tr><td colspan="7">No typing sessions loaded.</td></tr>';

    return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n' +
      '<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; object-src \'none\'; style-src \'unsafe-inline\'; form-action \'none\'; base-uri \'none\'">\n' +
      '<title>' + escHtml(title) + '</title>\n' +
      '<style>body{font-family:system-ui,-apple-system,sans-serif;max-width:940px;margin:18px auto;padding:22px;color:#0f172a;background:#fff;line-height:1.48;font-size:.9rem}' +
      'h1{margin:0 0 6px;font-size:1.45rem;color:#1e3a8a}.meta{margin:0 0 14px;color:#475569;font-size:.86rem}' +
      '.groups{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px;margin-bottom:16px}' +
      '.grp{border:1px solid #cbd5e1;border-radius:8px;padding:10px 12px;break-inside:avoid}.grp h3{margin:0 0 6px;font-size:.92rem}.grp ul{margin:0;padding-left:18px;font-size:.84rem}' +
      '.grp-developing{border-left:4px solid #b45309;background:#fffbeb}.grp-approaching{border-left:4px solid #1d4ed8;background:#eff6ff}.grp-proficient{border-left:4px solid #047857;background:#ecfdf5}.grp-exceeding{border-left:4px solid #4338ca;background:#eef2ff}' +
      'table{width:100%;border-collapse:collapse;font-size:.84rem;margin-top:8px}th,td{border:1px solid #cbd5e1;padding:6px 8px;text-align:left;vertical-align:top}th{background:#f1f5f9}' +
      '@media (prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}}' +
      '@media (forced-colors:active){body,.meta,.group,table,th,td{background:Canvas!important;color:CanvasText!important;border-color:CanvasText!important}}' +
      '@media print{body{margin:0;padding:10px}}</style></head><body><main>' +
      '<h1>' + escHtml(title) + '</h1>' +
      '<p class="meta"><strong>Generated locally:</strong> ' + escHtml(formatDate(new Date().toISOString())) +
      ' &middot; <strong>Students:</strong> ' + enriched.length +
      ' &middot; Browser-local snapshot (zero uploads, zero accounts).</p>' +
      '<div class="groups">' + groupCards + '</div>' +
      '<h2>Full Class Instructional Breakdown</h2>' +
      '<table aria-label="Full class typing RTI breakdown"><thead><tr><th scope="col">Student</th><th scope="col">Sessions</th><th scope="col">Best / Latest WPM</th><th scope="col">Avg Acc</th><th scope="col">RTI Group</th><th scope="col">Slowest Keys</th><th scope="col">Recommended Next Step</th></tr></thead>' +
      '<tbody>' + tableRows + '</tbody></table>' +
      '</main></body></html>';
  }

  root.AlloPacketsAtReport = {
    analyzeLearnerSessions: analyzeLearnerSessions,
    buildCrossDomainAtReportHtml: buildCrossDomainAtReportHtml,
    buildSettSnippetHtml: buildSettSnippetHtml,
    buildPlaafpSummaryText: function (learnerName, sessions, settContext) {
      return analyzeLearnerSessions(learnerName, sessions, settContext).plaafpSummary;
    },
    buildClassTypingRtiReportHtml: buildClassTypingRtiReportHtml,
    openClassTypingRtiReport: function (classRows, opts) {
      var html = buildClassTypingRtiReportHtml(classRows, opts);
      return openReportTab(html, 'class-typing-rti-grouping-sheet.html');
    },
    openPrintableAtReport: function (learnerName, sessions, settContext) {
      var analysis = analyzeLearnerSessions(learnerName, sessions, settContext);
      var html = buildCrossDomainAtReportHtml(analysis);
      var slug = String(learnerName || 'student').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 32) || 'student';
      return openReportTab(html, 'iep-at-trial-report-' + slug + '.html');
    },
    downloadAtReport: function (learnerName, sessions, settContext) {
      var analysis = analyzeLearnerSessions(learnerName, sessions, settContext);
      var html = buildCrossDomainAtReportHtml(analysis);
      var slug = String(learnerName || 'student').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 32) || 'student';
      return downloadReportFile(html, 'iep-at-trial-report-' + slug + '.html');
    },
    buildSampleReport: buildSampleReport,
    openSampleReport: function () {
      var sample = buildSampleReport();
      return openReportTab(buildCrossDomainAtReportHtml(sample), 'sample-iep-at-trial-report.html');
    },
  };
})(typeof window !== 'undefined' ? window : globalThis);
