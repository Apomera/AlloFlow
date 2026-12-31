// AlloFlow Packets — Math Placement MST/HS/CRA Dashboard & Differentiated Tiered Class ZIP
// Pure-DOM, strict-CSP companion module for packets-results.html (zero innerHTML,
// zero inline styles, zero eval, zero network calls).
(function (root) {
  'use strict';

  var VERSION = '1.0';
  var STRAND_DEFAULT_UNITS = {
    rational_ops: { bridge: 'ms_rat_u1', builder: 'ms_rat_u4', stretch: 'ms_rat_u9' },
    proportions_algebra: { bridge: 'ms_alg_u1', builder: 'ms_alg_u5', stretch: 'ms_alg_u9' },
    geometry_data: { bridge: 'ms_geo_u1', builder: 'ms_geo_u4', stretch: 'ms_geo_u9' },
    rational: { bridge: 'ms_rat_u1', builder: 'ms_rat_u4', stretch: 'ms_rat_u9' },
    algebra: { bridge: 'ms_alg_u1', builder: 'ms_alg_u5', stretch: 'ms_alg_u9' },
    geometry: { bridge: 'ms_geo_u1', builder: 'ms_geo_u4', stretch: 'ms_geo_u9' },
  };
  var STRAND_KEY_TO_SEC = {
    rational_ops: 'rational',
    proportions_algebra: 'algebra',
    geometry_data: 'geometry',
    rational: 'rational',
    algebra: 'algebra',
    geometry: 'geometry',
  };

  function own(obj, key) {
    return !!obj && Object.prototype.hasOwnProperty.call(obj, key);
  }

  function csvCell(val) {
    var s = String(val == null ? '' : val);
    if (/^[\s\u00A0\uFEFF]*[=+\-@|\t\r]/.test(s)) s = "'" + s;
    return '"' + s.replace(/"/g, '""') + '"';
  }

  function safeSlug(str, fallback) {
    var s = String(str || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 48);
    return s || fallback || 'packet';
  }

  function getMathInstruction(opts) {
    return (opts && opts.mathInstruction)
      || (root && root.AlloPacketMathInstruction)
      || (typeof module === 'object' && typeof require === 'function' ? (function () { try { return require('./packets_math_instruction.js'); } catch (_) { return null; } })() : null);
  }

  function resolveSingleDiagCard(code, count, opts) {
    var mi = getMathInstruction(opts);
    var raw = String(code || '').trim().toLowerCase();
    var canon = (mi && typeof mi.canonicalDiagCode === 'function') ? (mi.canonicalDiagCode(raw) || raw) : raw;
    if (!canon || canon.indexOf('diag_') !== 0) return null;
    var coach = (mi && typeof mi.resolveDiagCoaching === 'function')
      ? (mi.resolveDiagCoaching(raw) || mi.resolveDiagCoaching(canon))
      : null;
    var studioHref = (coach && coach.studioHref) ? String(coach.studioHref) : 'packets-math-secondary.html#from=results';
    if (studioHref.indexOf('#') < 0) studioHref += '#from=results';
    return {
      code: canon,
      count: Math.max(1, Number(count) || 1),
      label: (coach && coach.label) ? coach.label : canon.replace(/^diag_/, '').replace(/_/g, ' '),
      summary: (coach && coach.summary) || '',
      concrete: (coach && coach.concrete) || '',
      representational: (coach && coach.representational) || '',
      abstract: (coach && coach.abstract) || '',
      studioHref: studioHref,
      studioLabel: (coach && coach.studioLabel) || 'Open Math Studio',
      altStudioHref: (coach && coach.altStudioHref) || '',
      altStudioLabel: (coach && coach.altStudioLabel) || '',
      coaching: coach || null,
    };
  }

  function resolvePlacementCraCards(source, opts) {
    var counts = Object.create(null);
    var existingByCode = Object.create(null);
    var mi = getMathInstruction(opts);
    var bump = function (code, n, pre) {
      var raw = String(code || '').trim().toLowerCase();
      if (!raw) return;
      var canon = (mi && typeof mi.canonicalDiagCode === 'function') ? (mi.canonicalDiagCode(raw) || raw) : raw;
      if (!canon || canon.indexOf('diag_') !== 0) return;
      counts[canon] = (counts[canon] || 0) + Math.max(1, Number(n) || 1);
      if (pre && typeof pre === 'object' && !existingByCode[canon]) existingByCode[canon] = pre;
    };

    var ingestReport = function (rep) {
      if (!rep || typeof rep !== 'object') return;
      if (Array.isArray(rep.coachingCards) && rep.coachingCards.length) {
        rep.coachingCards.forEach(function (c) {
          if (c && c.code) bump(c.code, c.count || 1, c);
        });
      } else if (rep.diagCounts && typeof rep.diagCounts === 'object') {
        Object.keys(rep.diagCounts).forEach(function (k) { bump(k, rep.diagCounts[k], null); });
      } else if (Array.isArray(rep.diags)) {
        rep.diags.forEach(function (d) {
          if (typeof d === 'string') bump(d, 1, null);
          else if (d && d.code) bump(d.code, d.count || 1, d);
        });
      }
    };

    if (Array.isArray(source)) {
      source.forEach(ingestReport);
    } else if (source && typeof source === 'object') {
      if (source.coachingCards || source.diagCounts || source.diags) {
        ingestReport(source);
      } else {
        Object.keys(source).forEach(function (k) {
          if (k.indexOf('diag_') === 0) bump(k, source[k], null);
        });
      }
    }

    return Object.keys(counts).sort(function (a, b) {
      return (counts[b] - counts[a]) || a.localeCompare(b);
    }).map(function (code) {
      var card = resolveSingleDiagCard(code, counts[code], opts);
      var pre = existingByCode[code];
      if (!card) return pre || null;
      if (pre) {
        if (!card.concrete && pre.concrete) card.concrete = pre.concrete;
        if (!card.representational && pre.representational) card.representational = pre.representational;
        if (!card.abstract && pre.abstract) card.abstract = pre.abstract;
        if (!card.summary && pre.summary) card.summary = pre.summary;
      }
      return card;
    }).filter(Boolean);
  }

  function collectLearnerPlacementReports(report, opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var reader = o.reader || (root && root.AlloPacketResults) || null;
    var learners = Array.isArray(o.learners) ? o.learners : [];
    var out = [];
    if (learners.length && reader && typeof reader.mathPlacementReport === 'function') {
      learners.forEach(function (lrn) {
        if (!lrn || !Array.isArray(lrn.sessions)) return;
        var rep = reader.mathPlacementReport(lrn.sessions, lrn.label || lrn.learner || '');
        if (rep && rep.hasData) out.push(rep);
      });
    }
    if (!out.length && report && report.hasData && Array.isArray(report.strands)) {
      out.push(report);
    }
    return out;
  }

  function summarizePlacementMstStats(report, opts) {
    var learnerReps = collectLearnerPlacementReports(report, opts);
    var adaptiveCount = 0;
    var fixedCount = 0;
    var hsTotal = 0;
    var hsCorrect = 0;
    var hsReadyCount = 0;
    var hsReadyStudents = [];
    var k5BridgeCount = 0;

    learnerReps.forEach(function (rep) {
      if (rep.adaptive) adaptiveCount += 1;
      else fixedCount += 1;
      hsTotal += Number(rep.hsTotal) || 0;
      hsCorrect += Number(rep.hsCorrect) || 0;
      if (rep.hsReady) {
        hsReadyCount += 1;
        if (rep.learner) hsReadyStudents.push(rep.learner);
      }
      if (rep.k5BridgeNudge) k5BridgeCount += 1;
    });

    var cards = resolvePlacementCraCards(learnerReps.length ? learnerReps : report, opts);
    var isSingle = learnerReps.length <= 1 && report && Array.isArray(report.strands);
    var singleRep = isSingle ? report : (learnerReps.length === 1 ? learnerReps[0] : null);
    return {
      isSingle: !!singleRep,
      studentCount: learnerReps.length,
      adaptive: singleRep ? !!singleRep.adaptive : (adaptiveCount > 0),
      adaptiveCount: adaptiveCount,
      fixedCount: fixedCount,
      hsTotal: singleRep ? (Number(singleRep.hsTotal) || 0) : hsTotal,
      hsCorrect: singleRep ? (Number(singleRep.hsCorrect) || 0) : hsCorrect,
      hsReady: singleRep ? !!singleRep.hsReady : (hsReadyCount > 0),
      hsReadyCount: hsReadyCount,
      hsReadyStudents: hsReadyStudents,
      k5BridgeNudge: singleRep ? !!singleRep.k5BridgeNudge : (k5BridgeCount > 0),
      k5BridgeCount: k5BridgeCount,
      coachingCards: cards,
      learnerReports: learnerReps,
    };
  }

  function renderPlacementMstAndDiagSection(doc, report, opts) {
    if (!doc || typeof doc.createElement !== 'function') return null;
    var o = opts && typeof opts === 'object' ? opts : {};
    var stats = summarizePlacementMstStats(report, o);
    if (!stats.studentCount && (!report || !report.hasData)) return null;

    var el = function (tag, cls, text) {
      var n = doc.createElement(tag);
      if (cls) n.className = cls;
      if (text !== undefined && text !== null) n.textContent = String(text);
      return n;
    };

    var wrap = el('div', 'mp-mst-diag-wrap');
    wrap.setAttribute('data-placement-mst-diag', '1');

    // Mode, HS Readiness, and K-5 Bridge summary strip
    var strip = el('div', 'mp-mst-badge-row');
    strip.setAttribute('data-placement-badge-row', '1');

    var modeLabel = stats.isSingle
      ? (stats.adaptive ? '15-item Adaptive MST' : '24-item Fixed')
      : (stats.adaptiveCount > 0 && stats.fixedCount > 0
        ? ('Mixed modes: ' + stats.adaptiveCount + ' Adaptive MST \u00b7 ' + stats.fixedCount + ' Fixed')
        : (stats.adaptiveCount > 0
          ? ('15-item Adaptive MST (' + stats.adaptiveCount + (stats.adaptiveCount === 1 ? ' student' : ' students') + ')')
          : ('24-item Fixed (' + stats.fixedCount + (stats.fixedCount === 1 ? ' student' : ' students') + ')')));
    var modeBadge = el('span', 'badge mp-mode-badge', 'Mode: ' + modeLabel);
    modeBadge.setAttribute('data-placement-mode', stats.adaptive ? 'adaptive' : 'fixed');
    strip.appendChild(modeBadge);

    if (stats.hsTotal > 0 || stats.hsReady) {
      var hsText = stats.isSingle
        ? (stats.hsReady
          ? ('HS Stretch Ready (' + stats.hsCorrect + '/' + stats.hsTotal + ' HS ceiling items)')
          : ('HS Ceiling Attempted (' + stats.hsCorrect + '/' + stats.hsTotal + ')'))
        : ('HS Stretch Ready: ' + stats.hsReadyCount + '/' + stats.studentCount
          + (stats.hsReadyStudents.length ? (' (' + stats.hsReadyStudents.slice(0, 6).join(', ') + ')') : ''));
      var hsBadge = el('span', 'badge mp-hs-badge', hsText);
      hsBadge.setAttribute('data-placement-hs-ready', stats.hsReady ? '1' : '0');
      strip.appendChild(hsBadge);
    }

    if (stats.k5BridgeNudge) {
      var k5Text = stats.isSingle
        ? 'Zone 1 < 60%: K\u20135 Foundational Bridge Recommended'
        : ('Zone 1 < 60% Bridge Alert: ' + stats.k5BridgeCount + (stats.k5BridgeCount === 1 ? ' student' : ' students'));
      var k5Badge = el('span', 'badge mp-k5-badge', k5Text);
      k5Badge.setAttribute('data-placement-k5-bridge', '1');
      strip.appendChild(k5Badge);
    }

    wrap.appendChild(strip);

    // Placement diag_* CRA Coaching Cards (resolved via AlloPacketMathInstruction.resolveDiagCoaching)
    if (stats.coachingCards.length) {
      var craSection = el('div', 'mp-cra-cards');
      craSection.setAttribute('data-placement-cra-cards', '1');
      craSection.appendChild(el('h5', 'learner-sub', 'Placement Error-Pattern CRA Coaching Cards'));
      var list = el('div', 'cra-card-grid');
      var studentTail = o.learner ? ('&learners=' + encodeURIComponent(String(o.learner))) : '';

      stats.coachingCards.slice(0, 6).forEach(function (card) {
        var art = el('article', 'cra-coaching-card');
        art.setAttribute('data-placement-cra-code', card.code);
        var h = el('strong', 'cra-card-title', card.label + ' (' + card.count + (card.count === 1 ? ' miss' : ' misses') + ')');
        art.appendChild(h);
        if (card.summary) art.appendChild(el('p', 'hint', card.summary));
        var stepsUl = el('ul', 'cra-steps-list');
        if (card.concrete) {
          var liC = el('li', '');
          liC.appendChild(el('strong', '', 'Concrete: '));
          liC.appendChild(doc.createTextNode(card.concrete));
          stepsUl.appendChild(liC);
        }
        if (card.representational) {
          var liR = el('li', '');
          liR.appendChild(el('strong', '', 'Representational: '));
          liR.appendChild(doc.createTextNode(card.representational));
          stepsUl.appendChild(liR);
        }
        if (card.abstract) {
          var liA = el('li', '');
          liA.appendChild(el('strong', '', 'Abstract: '));
          liA.appendChild(doc.createTextNode(card.abstract));
          stepsUl.appendChild(liA);
        }
        if (stepsUl.childNodes.length) art.appendChild(stepsUl);
        if (card.studioHref) {
          var link = el('a', 'btn btn-small', card.studioLabel || 'Open Live Reteach Studio');
          link.href = card.studioHref + (studentTail && card.studioHref.indexOf('#') >= 0 ? studentTail : '');
          link.setAttribute('data-placement-cra-link', card.code);
          art.appendChild(link);
        }
        list.appendChild(art);
      });
      craSection.appendChild(list);
      wrap.appendChild(craSection);
    }

    return wrap;
  }

  function appendPlacementCraRowsToBrief(craDocxRows, groupMathPlace, shownLearners, opts) {
    var rows = Array.isArray(craDocxRows) ? craDocxRows : [];
    var stats = summarizePlacementMstStats(groupMathPlace, Object.assign({}, opts || {}, { learners: shownLearners }));
    var existingLabels = Object.create(null);
    rows.forEach(function (r) {
      if (Array.isArray(r) && r[0]) {
        existingLabels[String(r[0]).toLowerCase().replace(/\s*\(\d+\)\s*$/, '').trim()] = true;
      }
    });
    var added = 0;
    stats.coachingCards.slice(0, 6).forEach(function (card) {
      var key = String(card.label || card.code).toLowerCase().trim();
      if (existingLabels[key]) return;
      existingLabels[key] = true;
      rows.push([
        card.label + ' (' + card.count + ' · Placement)',
        card.concrete || 'Model the target concept with concrete counters, tiles, or fraction bars.',
        card.representational || 'Sketch a labeled diagram, number line, or area box.',
        card.abstract || 'Connect the diagram to symbolic notation and verify with an inverse check.',
      ]);
      added += 1;
    });
    var overviewNotes = [];
    if (stats.studentCount > 0) {
      overviewNotes.push({
        label: 'Placement Assessment Mode',
        detail: (stats.adaptiveCount > 0 ? (stats.adaptiveCount + ' Adaptive MST (15-item)') : '')
          + (stats.adaptiveCount > 0 && stats.fixedCount > 0 ? ' · ' : '')
          + (stats.fixedCount > 0 ? (stats.fixedCount + ' Fixed (24-item)') : '') + '.',
      });
      if (stats.hsTotal > 0 || stats.hsReady) {
        overviewNotes.push({
          label: 'High-School Readiness (9\u201312 Ceiling)',
          detail: stats.hsReadyCount + ' of ' + stats.studentCount + ' student(s) met HS Stretch readiness (' + stats.hsCorrect + '/' + stats.hsTotal + ' HS ceiling items correct)'
            + (stats.hsReadyStudents.length ? (': ' + stats.hsReadyStudents.join(', ')) : '') + '.',
        });
      }
    }
    return { rows: rows, added: added, overviewNotes: overviewNotes, stats: stats };
  }

  function classifyStudentTierFromPlacement(rep) {
    var strands = Array.isArray(rep && rep.strands) ? rep.strands : [];
    var bridgeStrand = '';
    var builderStrand = '';
    var stretchStrand = '';
    strands.forEach(function (st) {
      if (!st) return;
      if (st.track === 'bridge' && !bridgeStrand) bridgeStrand = st.strand;
      else if (st.track === 'builder' && !builderStrand) builderStrand = st.strand;
      else if (st.track === 'stretch' && !stretchStrand) stretchStrand = st.strand;
    });
    if (rep.k5BridgeNudge || bridgeStrand) {
      var focusB = bridgeStrand || (strands[0] ? strands[0].strand : 'rational_ops');
      return {
        tierKey: 'Tier_3_Bridge',
        track: 'bridge',
        strand: focusB,
        unitId: (STRAND_DEFAULT_UNITS[focusB] && STRAND_DEFAULT_UNITS[focusB].bridge) || 'ms_rat_u1',
        hsReady: !!rep.hsReady,
        topDiag: rep.topDiag || '',
      };
    }
    var allStretch = strands.length > 0 && strands.every(function (st) { return st.track === 'stretch'; });
    if (rep.hsReady || allStretch) {
      var focusS = stretchStrand || (strands[0] ? strands[0].strand : 'proportions_algebra');
      return {
        tierKey: 'Tier_1_Stretch',
        track: 'stretch',
        strand: focusS,
        unitId: (STRAND_DEFAULT_UNITS[focusS] && STRAND_DEFAULT_UNITS[focusS].stretch) || 'ms_alg_u9',
        hsReady: !!rep.hsReady,
        topDiag: rep.topDiag || '',
      };
    }
    var focusM = builderStrand || (strands[0] ? strands[0].strand : 'proportions_algebra');
    return {
      tierKey: 'Tier_2_Core_Builder',
      track: 'builder',
      strand: focusM,
      unitId: (STRAND_DEFAULT_UNITS[focusM] && STRAND_DEFAULT_UNITS[focusM].builder) || 'ms_alg_u5',
      hsReady: !!rep.hsReady,
      topDiag: rep.topDiag || '',
    };
  }

  function classifyStudentTierFromSecondary(secRep) {
    var strands = Array.isArray(secRep && secRep.strands) ? secRep.strands : [];
    var worstStrand = strands[0] || null;
    strands.forEach(function (st) {
      if (!st) return;
      if (!worstStrand || (st.pctFirstTry != null && (worstStrand.pctFirstTry == null || st.pctFirstTry < worstStrand.pctFirstTry))) {
        worstStrand = st;
      }
    });
    var pct = worstStrand && worstStrand.pctFirstTry != null ? worstStrand.pctFirstTry : (secRep.overallFirstTryPct != null ? secRep.overallFirstTryPct : 75);
    var rescues = Number(secRep.totalRescues) || 0;
    var strandKey = (worstStrand && worstStrand.strand) || 'proportions_algebra';
    var topDiag = (worstStrand && Array.isArray(worstStrand.misconceptions) && worstStrand.misconceptions[0]) ? worstStrand.misconceptions[0].code : '';
    if (pct < 65 || rescues >= 2) {
      return {
        tierKey: 'Tier_3_Bridge',
        track: 'bridge',
        strand: strandKey,
        unitId: (worstStrand && worstStrand.unitId) || (STRAND_DEFAULT_UNITS[strandKey] && STRAND_DEFAULT_UNITS[strandKey].bridge) || 'ms_rat_u1',
        hsReady: false,
        topDiag: topDiag,
      };
    }
    if (pct >= 85 && rescues === 0) {
      return {
        tierKey: 'Tier_1_Stretch',
        track: 'stretch',
        strand: strandKey,
        unitId: (STRAND_DEFAULT_UNITS[strandKey] && STRAND_DEFAULT_UNITS[strandKey].stretch) || 'ms_alg_u9',
        hsReady: true,
        topDiag: topDiag,
      };
    }
    return {
      tierKey: 'Tier_2_Core_Builder',
      track: 'builder',
      strand: strandKey,
      unitId: (worstStrand && worstStrand.unitId) || (STRAND_DEFAULT_UNITS[strandKey] && STRAND_DEFAULT_UNITS[strandKey].builder) || 'ms_alg_u5',
      hsReady: false,
      topDiag: topDiag,
    };
  }

  function buildTieredMathClassZip(report, opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var zipMod = o.zip || (root && root.AlloPacketZip) || null;
    var secBuilder = o.secBuilder || (root && (root.AlloPacketMathSecondary || root.AlloPacketMathSecondaryBuilder)) || null;
    var loader = o.loader || (root && root.AlloWordSoundsTakeHome) || null;
    var mathRender = o.mathRender || (root && root.AlloPacketMathRender) || null;
    var stationBilingual = o.stationBilingual || (root && root.AlloPacketStationBilingual) || null;
    var reader = o.reader || (root && root.AlloPacketResults) || null;
    var dateStr = String(o.today || new Date().toISOString().slice(0, 10));

    if (!zipMod || typeof zipMod.create !== 'function') {
      return { ok: false, error: 'AlloPacketZip is required to build a tiered class ZIP.' };
    }
    if (!secBuilder || typeof secBuilder.buildHtml !== 'function') {
      return { ok: false, error: 'AlloPacketMathSecondary is required to build tiered HTML packets.' };
    }

    var assignments = [];
    var learners = Array.isArray(o.learners) ? o.learners : [];
    if (learners.length && reader) {
      learners.forEach(function (lrn) {
        if (!lrn || !Array.isArray(lrn.sessions)) return;
        var code = String(lrn.label || lrn.learner || 'Student').trim() || 'Student';
        var mp = typeof reader.mathPlacementReport === 'function' ? reader.mathPlacementReport(lrn.sessions, code) : null;
        if (mp && mp.hasData) {
          assignments.push(Object.assign({ studentCode: code }, classifyStudentTierFromPlacement(mp)));
          return;
        }
        var sm = typeof reader.secondaryMathReport === 'function' ? reader.secondaryMathReport(lrn.sessions, code) : null;
        if (sm && sm.hasData) {
          assignments.push(Object.assign({ studentCode: code }, classifyStudentTierFromSecondary(sm)));
        }
      });
    }

    // Fallback: classify directly from a group report's studentRows / single report
    if (!assignments.length && report && typeof report === 'object') {
      if (Array.isArray(report.studentRows) && report.studentRows.length) {
        report.studentRows.forEach(function (row) {
          var code = String(row.learner || row.student || 'Student').trim() || 'Student';
          var joined = [row.rationalOps, row.proportionsAlgebra, row.geometryData].join(' ').toLowerCase();
          var tierKey = (row.k5BridgeNudge || /bridge/.test(joined))
            ? 'Tier_3_Bridge'
            : ((/stretch/.test(joined) && !/builder/.test(joined)) ? 'Tier_1_Stretch' : 'Tier_2_Core_Builder');
          var track = tierKey === 'Tier_3_Bridge' ? 'bridge' : (tierKey === 'Tier_1_Stretch' ? 'stretch' : 'builder');
          var strand = /bridge/.test(String(row.proportionsAlgebra || '').toLowerCase()) ? 'proportions_algebra'
            : (/bridge/.test(String(row.geometryData || '').toLowerCase()) ? 'geometry_data' : 'rational_ops');
          var unitId = (STRAND_DEFAULT_UNITS[strand] && STRAND_DEFAULT_UNITS[strand][track]) || 'ms_alg_u5';
          assignments.push({
            studentCode: code,
            tierKey: tierKey,
            track: track,
            strand: strand,
            unitId: unitId,
            hsReady: tierKey === 'Tier_1_Stretch',
            topDiag: String(row.topMisconceptions || '').split(';')[0].trim(),
          });
        });
      } else if (report.hasData && Array.isArray(report.strands)) {
        var singleCode = String(report.learner || o.learner || 'Student').trim() || 'Student';
        assignments.push(Object.assign({ studentCode: singleCode }, classifyStudentTierFromPlacement(report)));
      }
    }

    if (!assignments.length) {
      return { ok: false, error: 'No Math Placement or Secondary Math learner data found to group.' };
    }

    var tierDefs = [
      { key: 'Tier_1_Stretch', label: 'Tier 1 — Stretch & High-School Extension', track: 'stretch', defaultUnit: 'ms_alg_u9' },
      { key: 'Tier_2_Core_Builder', label: 'Tier 2 — Core Builder Practice', track: 'builder', defaultUnit: 'ms_alg_u5' },
      { key: 'Tier_3_Bridge', label: 'Tier 3 — Foundational Bridge & Scaffolds', track: 'bridge', defaultUnit: 'ms_rat_u1' },
    ];
    var buckets = Object.create(null);
    tierDefs.forEach(function (td) {
      buckets[td.key] = {
        key: td.key,
        label: td.label,
        track: td.track,
        students: [],
        unitCounts: Object.create(null),
        strandCounts: Object.create(null),
        packetFile: '',
        unitId: td.defaultUnit,
      };
    });

    assignments.forEach(function (a) {
      var bk = buckets[a.tierKey] || buckets.Tier_2_Core_Builder;
      bk.students.push(a);
      bk.unitCounts[a.unitId] = (bk.unitCounts[a.unitId] || 0) + 1;
      bk.strandCounts[a.strand] = (bk.strandCounts[a.strand] || 0) + 1;
    });

    var zip = zipMod.create();
    var enc = typeof TextEncoder === 'function' ? new TextEncoder() : null;
    var toBytes = function (str) {
      if (enc) return enc.encode(String(str));
      if (typeof Buffer !== 'undefined') return new Uint8Array(Buffer.from(String(str), 'utf8'));
      var arr = new Uint8Array(str.length);
      for (var i = 0; i < str.length; i++) arr[i] = str.charCodeAt(i) & 0xFF;
      return arr;
    };

    var addZipEntry = function (pathStr, dataBytes) {
      if (typeof zip.add === 'function') zip.add(pathStr, dataBytes);
      else if (typeof zip.addFile === 'function') zip.addFile(pathStr, dataBytes);
    };
    var addedFiles = [];
    var builtTiers = [];
    var manifestLines = [
      ['tier', 'student_code', 'strand_focus', 'recommended_unit', 'track', 'hs_ready', 'top_diag', 'packet_file'].map(csvCell).join(','),
    ];

    tierDefs.forEach(function (td) {
      var bk = buckets[td.key];
      if (!bk.students.length) return;
      var topUnit = Object.keys(bk.unitCounts).sort(function (a, b) { return bk.unitCounts[b] - bk.unitCounts[a]; })[0] || td.defaultUnit;
      var topStrand = Object.keys(bk.strandCounts).sort(function (a, b) { return bk.strandCounts[b] - bk.strandCounts[a]; })[0] || 'proportions_algebra';
      if (typeof secBuilder.unitById === 'function' && !secBuilder.unitById(topUnit)) {
        topUnit = td.defaultUnit;
      }
      bk.unitId = topUnit;
      var built = secBuilder.buildHtml({
        unitId: topUnit,
        strand: STRAND_KEY_TO_SEC[topStrand] || 'algebra',
        track: td.track,
        mode: 'practice',
        title: td.label,
        loader: loader,
        mathRender: mathRender,
        stationBilingual: stationBilingual,
        homeLanguages: Array.isArray(o.homeLanguages) ? o.homeLanguages : [],
      });
      var packetFile = td.key + '/' + safeSlug(td.key + '-' + topUnit, td.key) + '.html';
      bk.packetFile = packetFile;
      addZipEntry(packetFile, toBytes(built.html));
      addedFiles.push({ path: packetFile, html: built.html, tier: td.key, unitId: topUnit, track: td.track });

      bk.students.forEach(function (st) {
        manifestLines.push([
          td.key,
          st.studentCode,
          st.strand,
          topUnit,
          td.track,
          st.hsReady ? 'yes' : 'no',
          st.topDiag || '',
          packetFile,
        ].map(csvCell).join(','));
      });

      builtTiers.push({
        key: td.key,
        label: td.label,
        track: td.track,
        unitId: topUnit,
        packetFile: packetFile,
        studentCount: bk.students.length,
        students: bk.students.map(function (st) { return st.studentCode; }),
      });
    });

    var manifestCsv = '\ufeff' + manifestLines.join('\r\n') + '\r\n';
    addZipEntry('00-Teacher-Tiered-Routing-Manifest.csv', toBytes(manifestCsv));

    var readmeLines = [
      'AlloFlow Differentiated Tiered Math Class Bundle',
      'Generated: ' + dateStr + ' (Code names only, 100% offline, zero network calls)',
      '',
      'Included Tier Packets:',
    ].concat(builtTiers.map(function (t) {
      return '  - ' + t.key + ' (' + t.studentCount + ' student' + (t.studentCount === 1 ? '' : 's') + '): '
        + t.packetFile + ' [' + t.unitId + '] -> ' + t.students.join(', ');
    })).concat([
      '',
      'Open 00-Teacher-Tiered-Routing-Manifest.csv for the full student-to-tier routing roster.',
    ]);
    var readme = readmeLines.join('\r\n') + '\r\n';
    addZipEntry('00-README.txt', toBytes(readme));

    var rawOut = typeof zip.toUint8Array === 'function'
      ? zip.toUint8Array()
      : (typeof zip.finish === 'function' ? zip.finish() : null);
    var bytes = null;
    var concatParts = function (parts) {
      var totalLen = 0;
      parts.forEach(function (p) { if (p && p.byteLength) totalLen += p.byteLength; });
      var merged = new Uint8Array(totalLen);
      var off = 0;
      parts.forEach(function (p) {
        if (!p || !p.byteLength) return;
        var u8 = (p instanceof Uint8Array) ? p : new Uint8Array(p.buffer || p, p.byteOffset || 0, p.byteLength);
        merged.set(u8, off);
        off += u8.byteLength;
      });
      return merged;
    };
    if (rawOut && (rawOut instanceof Uint8Array || ArrayBuffer.isView(rawOut))) {
      bytes = new Uint8Array(rawOut.buffer, rawOut.byteOffset || 0, rawOut.byteLength);
    } else if (Array.isArray(rawOut)) {
      bytes = concatParts(rawOut);
    } else if (rawOut && Array.isArray(rawOut.parts)) {
      bytes = concatParts(rawOut.parts);
    } else if (rawOut && rawOut.bytes && (rawOut.bytes instanceof Uint8Array || ArrayBuffer.isView(rawOut.bytes))) {
      bytes = new Uint8Array(rawOut.bytes.buffer, rawOut.bytes.byteOffset || 0, rawOut.bytes.byteLength);
    }
    var filename = 'differentiated-math-class-tiers__' + dateStr + '.zip';

    return {
      ok: true,
      filename: filename,
      bytes: bytes,
      tiers: builtTiers,
      studentCount: assignments.length,
      manifestCsv: manifestCsv,
      readme: readme,
      files: addedFiles,
    };
  }

  function renderLongitudinalMathGrowthPanel(doc, growth, opts) {
    if (!doc || typeof doc.createElement !== 'function' || !growth || !growth.hasData) return null;
    var o = opts && typeof opts === 'object' ? opts : {};
    var el = function (tag, cls, text) {
      var n = doc.createElement(tag);
      if (cls) n.className = cls;
      if (text !== undefined && text !== null) n.textContent = String(text);
      return n;
    };

    var box = el('section', 'help-needed-section math-growth-panel');
    box.setAttribute('data-longitudinal-math-growth', '1');
    box.appendChild(el('h4', 'learner-sub', 'Longitudinal Math Growth & Misconception Resolution'));
    if (growth.summaryLine) box.appendChild(el('p', 'hint', growth.summaryLine));

    // Summary trajectory badge strip
    var strip = el('div', 'mp-mst-badge-row');
    strip.setAttribute('data-growth-summary-row', '1');
    var dateRange = (growth.dateStart && growth.dateEnd && growth.dateStart !== growth.dateEnd)
      ? (growth.dateStart + ' \u2013 ' + growth.dateEnd)
      : (growth.dateStart || '');
    var sessBadge = el('span', 'badge', growth.sessionCount + (growth.sessionCount === 1 ? ' Math Session' : ' Math Sessions') + (dateRange ? (' (' + dateRange + ')') : ''));
    sessBadge.setAttribute('data-growth-sessions', String(growth.sessionCount));
    strip.appendChild(sessBadge);

    if (growth.firstPct != null && growth.latestPct != null) {
      var deltaSign = growth.deltaPct > 0 ? '+' : '';
      var accText = growth.sessionCount >= 2
        ? ('Accuracy: ' + growth.firstPct + '% \u2192 ' + growth.latestPct + '% (' + deltaSign + growth.deltaPct + ' pts)')
        : ('Accuracy: ' + growth.latestPct + '%');
      var accBadge = el('span', 'badge', accText);
      accBadge.setAttribute('data-growth-delta', String(growth.deltaPct));
      strip.appendChild(accBadge);
    }
    if (growth.firstRate != null && growth.latestRate != null) {
      var rateUnitText = growth.rateUnit ? (' ' + growth.rateUnit) : '';
      var rText = growth.deltaRate != null
        ? ('Fluency: ' + growth.firstRate + ' \u2192 ' + growth.latestRate + rateUnitText)
        : ('Fluency: ' + growth.latestRate + rateUnitText);
      strip.appendChild(el('span', 'badge', rText));
    }

    var resCount = Array.isArray(growth.resolved) ? growth.resolved.length : 0;
    var impCount = Array.isArray(growth.improving) ? growth.improving.length : 0;
    var perCount = Array.isArray(growth.persistent) ? growth.persistent.length : 0;
    var resBadge = el('span', 'badge', 'Resolved: ' + resCount);
    resBadge.setAttribute('data-growth-count', 'resolved');
    strip.appendChild(resBadge);
    var impBadge = el('span', 'badge', 'Improving: ' + impCount);
    impBadge.setAttribute('data-growth-count', 'improving');
    strip.appendChild(impBadge);
    var perBadge = el('span', 'badge', 'Persistent: ' + perCount);
    perBadge.setAttribute('data-growth-count', 'persistent');
    strip.appendChild(perBadge);
    box.appendChild(strip);

    // Chronological session trajectory table
    if (Array.isArray(growth.sessions) && growth.sessions.length) {
      var tblWrap = el('div', 'table-wrap table-scroll');
      tblWrap.tabIndex = 0;
      tblWrap.setAttribute('role', 'region');
      tblWrap.setAttribute('aria-label', 'Math session history');
      var tbl = el('table', 'wide');
      var cap = el('caption', '', 'Chronological math session history for ' + (o.learner || growth.learner || 'student'));
      tbl.appendChild(cap);
      var thead = doc.createElement('thead');
      var hr = doc.createElement('tr');
      ['Date', 'Activity', 'Accuracy', 'Misconceptions Logged'].forEach(function (col) {
        var th = el('th', '', col);
        th.scope = 'col';
        hr.appendChild(th);
      });
      thead.appendChild(hr);
      tbl.appendChild(thead);
      var tbody = doc.createElement('tbody');
      growth.sessions.forEach(function (sn) {
        var tr = doc.createElement('tr');
        var accStr = sn.pct != null
          ? (sn.total > 0 ? (sn.pct + '% (' + sn.correct + '/' + sn.total + ')') : (sn.pct + '%'))
          : '\u2014';
        if (sn.rate != null) accStr += ' \u00b7 ' + sn.rate + (sn.rateUnit ? (' ' + sn.rateUnit) : '');
        var diagKeys = sn.diags ? Object.keys(sn.diags) : [];
        var diagText = diagKeys.length
          ? diagKeys.map(function (k) { return k.replace(/^diag_/, '').replace(/_/g, ' ') + ' (' + sn.diags[k] + ')'; }).join('; ')
          : 'None logged';
        [sn.date || '', sn.label || sn.activity || 'Math', accStr, diagText].forEach(function (cellText) {
          tr.appendChild(el('td', '', cellText));
        });
        tbody.appendChild(tr);
      });
      tbl.appendChild(tbody);
      tblWrap.appendChild(tbl);
      box.appendChild(tblWrap);
    }

    // Misconception resolution cards (Persistent -> Improving -> Resolved)
    var allMisc = Array.isArray(growth.misconceptions) ? growth.misconceptions : [];
    var studentTail = o.learner ? ('&learners=' + encodeURIComponent(String(o.learner))) : '';
    if (allMisc.length) {
      var listWrap = el('div', 'cra-card-grid');
      listWrap.setAttribute('data-growth-misconceptions', '1');
      var statusLabels = { resolved: 'Resolved', improving: 'Improving', persistent: 'Persistent' };
      allMisc.forEach(function (m) {
        var card = el('article', 'cra-coaching-card');
        card.setAttribute('data-growth-status', m.status);
        card.setAttribute('data-growth-diag-code', m.code);
        var hdr = el('div', 'mp-mst-badge-row');
        hdr.appendChild(el('span', 'badge', statusLabels[m.status] || m.status));
        hdr.appendChild(el('strong', 'cra-card-title', m.label));
        card.appendChild(hdr);
        var trendDetail = 'First: ' + m.firstCount + ' (' + (m.firstDate || 'earlier') + ') \u2192 Latest: ' + m.recentCount
          + ' \u00b7 Total: ' + m.totalCount + ' across ' + m.sessionsPresent + (m.sessionsPresent === 1 ? ' session' : ' sessions');
        card.appendChild(el('p', 'hint', trendDetail));
        if (m.coaching && m.coaching.summary) {
          card.appendChild(el('p', '', m.coaching.summary));
        }
        if ((m.status === 'persistent' || m.status === 'improving') && m.studioHref) {
          var href = m.studioHref;
          if (studentTail) href += (href.indexOf('#') >= 0 ? studentTail : ('#' + studentTail.slice(1)));
          var lnk = el('a', 'btn btn-small', 'Reteach in ' + (m.studioLabel || 'Live CRA Studio'));
          lnk.href = href;
          lnk.setAttribute('data-growth-studio-link', m.code);
          card.appendChild(lnk);
        }
        listWrap.appendChild(card);
      });
      box.appendChild(listWrap);
    }

    // Action row: 1-click IEP/MTSS Progress Report (.docx) + next recommended studio
    var actions = el('div', 'next-practice-links no-print');
    if (typeof o.onDownloadIepDocx === 'function') {
      var docxBtn = el('button', 'btn btn-small', 'Download IEP / MTSS Math Progress Report (.docx)');
      docxBtn.type = 'button';
      docxBtn.setAttribute('data-download-iep-math-docx', '1');
      docxBtn.addEventListener('click', function () { o.onDownloadIepDocx(growth, docxBtn); });
      actions.appendChild(docxBtn);
    }
    if (growth.recommendedNext && growth.recommendedNext.studioHref) {
      var nextHref = growth.recommendedNext.studioHref;
      if (studentTail) nextHref += (nextHref.indexOf('#') >= 0 ? studentTail : ('#' + studentTail.slice(1)));
      var nextLink = el('a', 'btn btn-small', 'Open Recommended Studio: ' + (growth.recommendedNext.studioLabel || 'Math Studio'));
      nextLink.href = nextHref;
      nextLink.setAttribute('data-growth-next-studio', '1');
      actions.appendChild(nextLink);
    }
    if (actions.childNodes.length) box.appendChild(actions);

    return box;
  }

  function buildIepMathProgressDocxModel(growth, opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var g = growth && typeof growth === 'object' ? growth : {};
    var mi = getMathInstruction(o);
    var studentCode = String(o.learner || g.learner || 'Student Code').trim() || 'Student Code';
    var dateStr = String(o.today || new Date().toISOString().slice(0, 10));
    var periodText = (g.dateStart && g.dateEnd)
      ? (g.dateStart + ' through ' + g.dateEnd)
      : (g.dateStart || dateStr);
    var accSummary = (g.firstPct != null && g.latestPct != null)
      ? (g.sessionCount >= 2
        ? (g.firstPct + '% to ' + g.latestPct + '% (' + (g.deltaPct >= 0 ? '+' : '') + g.deltaPct + ' percentage points)')
        : (g.latestPct + '% (baseline session)'))
      : 'See session table below';
    var rateSummary = (g.firstRate != null && g.latestRate != null)
      ? (g.firstRate + ' to ' + g.latestRate + (g.rateUnit ? (' ' + g.rateUnit) : ''))
      : 'Not recorded (accuracy-based math sessions)';

    var resolved = Array.isArray(g.resolved) ? g.resolved : [];
    var improving = Array.isArray(g.improving) ? g.improving : [];
    var persistent = Array.isArray(g.persistent) ? g.persistent : [];
    var allMisc = Array.isArray(g.misconceptions) ? g.misconceptions : persistent.concat(improving, resolved);
    var sessions = Array.isArray(g.sessions) ? g.sessions : [];

    var sessionRows = sessions.length
      ? sessions.map(function (sn) {
        var accStr = sn.pct != null
          ? (sn.total > 0 ? (sn.pct + '% (' + sn.correct + '/' + sn.total + ')') : (sn.pct + '%'))
          : '—';
        var rateStr = sn.rate != null ? (sn.rate + (sn.rateUnit ? (' ' + sn.rateUnit) : '')) : '—';
        var diagKeys = sn.diags ? Object.keys(sn.diags) : [];
        var diagStr = diagKeys.length
          ? diagKeys.map(function (k) { return k.replace(/^diag_/, '').replace(/_/g, ' ') + ' (' + sn.diags[k] + ')'; }).join('; ')
          : 'None logged';
        return [sn.date || dateStr, sn.label || sn.activity || 'Math Session', accStr, rateStr, diagStr];
      })
      : [[dateStr, 'No math sessions recorded yet', '—', '—', '—']];

    var statusLabels = { resolved: 'Resolved', improving: 'Improving', persistent: 'Persistent' };
    var miscRows = allMisc.length
      ? allMisc.map(function (m) {
        var prog = 'First ' + m.firstCount + ' -> Latest ' + m.recentCount + ' (Total ' + m.totalCount + ')';
        var span = (m.firstDate && m.lastDate && m.firstDate !== m.lastDate)
          ? (m.firstDate + ' to ' + m.lastDate)
          : (m.lastDate || m.firstDate || periodText);
        var note = m.status === 'resolved'
          ? 'Absent in most recent math session; spot-check for retention in 2 weeks.'
          : (m.status === 'improving'
            ? 'Frequency declining across sessions; continue faded representational cues.'
            : 'Active misconception; prioritize explicit Concrete-Representational-Abstract reteach.');
        return [statusLabels[m.status] || m.status, m.label || m.code, prog, span, note];
      })
      : [['On Track', 'No recurring misconceptions flagged', '0 recurring errors', periodText, 'Continue grade-level progression and periodic cumulative review.']];

    var activeTargets = persistent.concat(improving);
    var craRows = activeTargets.length
      ? activeTargets.slice(0, 6).map(function (m) {
        var coach = m.coaching || (mi && typeof mi.resolveDiagCoaching === 'function' ? mi.resolveDiagCoaching(m.code) : null);
        return [
          (m.label || m.code) + ' [' + (statusLabels[m.status] || m.status) + ']',
          (coach && coach.concrete) || 'Model the concept with concrete manipulatives, tiles, or counters.',
          (coach && coach.representational) || 'Draw a labeled visual model (double number line, coordinate grid, bar, or geometry diagram).',
          (coach && coach.abstract) || 'Connect the diagram to symbolic notation and verify with an inverse or unit check.',
          (m.studioLabel || 'Live CRA Studio') + (m.studioHref ? (' (' + m.studioHref.split('#')[0] + ')') : ''),
        ];
      })
      : [[
        'Cumulative Math Fluency & Reasoning',
        'Use concrete models briefly to introduce each new unit concept.',
        'Sketch visual verification diagrams before symbolic computation.',
        'Confirm reasonableness of answers with estimation and unit checks.',
        'Grades 6-12 Secondary Math Studio (packets-math-secondary.html)',
      ]];

    var recNext = g.recommendedNext || {};
    var nextStudioFile = recNext.studioHref ? String(recNext.studioHref).split('#')[0] : 'packets-math-secondary.html';
    var nextStudioLabel = recNext.studioLabel || 'Grades 6-12 Secondary Math Studio';
    var nextUnit = recNext.unitId || (Array.isArray(g.unitsSeen) && g.unitsSeen.length ? g.unitsSeen[g.unitsSeen.length - 1] : 'Matched strand unit');

    return {
      title: 'IEP / MTSS Longitudinal Math Progress Report',
      subtitle: 'Code Name: ' + studentCode + ' · Period: ' + periodText + ' · Generated ' + dateStr + ' (Zero-PII Editable Report)',
      sections: [
        {
          heading: '1. Editable IEP / MTSS Progress Header (Code Name Only — Zero PII)',
          type: 'checklist',
          items: [
            { label: 'Student Code Name', detail: studentCode + ' (Do not add legal names if sharing outside secure district storage.)' },
            { label: 'Reporting Period & Sessions', detail: periodText + ' · ' + (g.sessionCount || sessions.length) + ' math session(s) reviewed.' },
            { label: 'Overall Accuracy Trajectory', detail: accSummary },
            { label: 'Fluency / Rate Trend', detail: rateSummary },
            { label: 'Misconception Resolution Snapshot', detail: resolved.length + ' Resolved · ' + improving.length + ' Improving · ' + persistent.length + ' Persistent.' },
            { label: 'IEP Goal / Accommodations Note (Editable)', detail: String(o.goalNote || 'Enter IEP annual goal alignment, approved accommodations, and team progress-review notes here.') },
          ],
        },
        {
          heading: '2. Multi-Session Accuracy & Fluency Trend',
          type: 'table',
          columns: ['Date', 'Activity / Assessment', 'Accuracy', 'Fluency / Rate', 'Error Patterns Logged'],
          rows: sessionRows,
        },
        {
          heading: '3. Misconception Resolution Status (Resolved vs. Improving vs. Persistent)',
          type: 'table',
          columns: ['Status', 'Misconception Pattern', 'Progression', 'Dates Observed', 'Instructional Interpretation'],
          rows: miscRows,
        },
        {
          heading: '4. CRA Intervention History & Coaching Moves',
          type: 'table',
          columns: ['Focus Pattern', 'Concrete', 'Representational', 'Abstract', 'Live CRA Studio'],
          rows: craRows,
        },
        {
          heading: '5. Next Recommended Live CRA Teach Studio & Secondary Math Unit',
          type: 'checklist',
          items: [
            { label: 'Recommended Live CRA Teach Studio', detail: nextStudioLabel + ' (' + nextStudioFile + ')' },
            { label: 'Matched Secondary Math Unit', detail: String(nextUnit) },
            { label: 'Progress-Monitoring Follow-Up', detail: 'Re-assess target skill after 3-5 targeted 10-minute CRA reteach sessions using a parallel alternate form or timed CBM check.' },
          ],
        },
      ],
    };
  }

  function normalizeCohortGrowth(cohortOrSessions, opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var reader = o.reader || (root && root.AlloPacketResults)
      || (typeof module === 'object' && typeof require === 'function' ? (function () { try { return require('./packets_results_reader.js'); } catch (_) { return null; } })() : null);
    var src = cohortOrSessions;
    if (src && !Array.isArray(src) && Array.isArray(src.learners)) {
      return src;
    }
    if (reader && typeof reader.buildLongitudinalMathGrowth === 'function') {
      return reader.buildLongitudinalMathGrowth(src);
    }
    return { hasData: false, learners: [], resolved: [], improving: [], persistent: [], misconceptions: [] };
  }

  function buildHeatmapMatrix(cohortGrowth, opts) {
    var g = normalizeCohortGrowth(cohortGrowth, opts);
    var learners = (g && Array.isArray(g.learners) && g.learners.length)
      ? g.learners
      : (g && g.hasData ? [g] : []);
    if (!learners.length) {
      return { hasData: false, learners: [], columns: [], rows: [], studioCounts: [], topStudio: null };
    }
    var codeStats = Object.create(null);
    learners.forEach(function (lrn) {
      var list = Array.isArray(lrn && lrn.misconceptions) ? lrn.misconceptions : [];
      list.forEach(function (m) {
        if (!m || !m.code) return;
        if (!codeStats[m.code]) {
          codeStats[m.code] = {
            code: m.code,
            label: m.label || m.code.replace(/^diag_/, '').replace(/_/g, ' '),
            persistentCount: 0,
            improvingCount: 0,
            resolvedCount: 0,
            totalStudents: 0,
            studioHref: m.studioHref || '',
            studioLabel: m.studioLabel || 'Live CRA Studio',
          };
        }
        var cs = codeStats[m.code];
        cs.totalStudents += 1;
        if (m.status === 'persistent') cs.persistentCount += 1;
        else if (m.status === 'improving') cs.improvingCount += 1;
        else if (m.status === 'resolved') cs.resolvedCount += 1;
        if (!cs.studioHref && m.studioHref) cs.studioHref = m.studioHref;
      });
    });

    var maxCols = Math.max(1, Math.min(10, Number(opts && opts.maxColumns) || 6));
    var columns = Object.keys(codeStats).map(function (k) { return codeStats[k]; }).sort(function (a, b) {
      return (b.persistentCount - a.persistentCount)
        || (b.improvingCount - a.improvingCount)
        || (b.totalStudents - a.totalStudents)
        || a.code.localeCompare(b.code);
    }).slice(0, maxCols);

    var studioTotals = Object.create(null);
    var rows = learners.map(function (lrn) {
      var byCode = Object.create(null);
      (Array.isArray(lrn.misconceptions) ? lrn.misconceptions : []).forEach(function (m) {
        if (m && m.code) byCode[m.code] = m;
      });
      var cells = columns.map(function (col) {
        var m = byCode[col.code];
        if (!m) return { code: col.code, status: 'none', symbol: '\u2014', text: '\u2014' };
        if (m.status === 'resolved') return { code: col.code, status: 'resolved', symbol: '\u2713 Resolved', text: '\u2713 Resolved' };
        if (m.status === 'improving') return { code: col.code, status: 'improving', symbol: '\u2197 Improving', text: '\u2197 Improving' };
        return { code: col.code, status: 'persistent', symbol: '\u25cf Focus Now', text: '\u25cf Focus Now' };
      });
      var rec = lrn.recommendedNext || {};
      var studioFile = rec.studioHref ? String(rec.studioHref).split('#')[0] : 'packets-math-secondary.html';
      var studioLabel = rec.studioLabel || 'Secondary Math Studio';
      var sKey = studioFile + '|' + studioLabel;
      if (!studioTotals[sKey]) studioTotals[sKey] = { href: studioFile, label: studioLabel, students: [] };
      studioTotals[sKey].students.push(lrn.learner || 'Student');
      var deltaStr = (lrn.sessionCount >= 2 && lrn.firstPct != null && lrn.latestPct != null)
        ? ((lrn.deltaPct > 0 ? '+' : '') + lrn.deltaPct + '% (' + lrn.firstPct + '%\u2192' + lrn.latestPct + '%)')
        : (lrn.latestPct != null ? (lrn.latestPct + '%') : '\u2014');
      return {
        learner: lrn.learner || 'Student',
        sessionCount: lrn.sessionCount || 0,
        deltaPct: lrn.deltaPct || 0,
        deltaStr: deltaStr,
        cells: cells,
        studioHref: rec.studioHref || studioFile,
        studioFile: studioFile,
        studioLabel: studioLabel,
      };
    });

    var studioCounts = Object.keys(studioTotals).map(function (k) { return studioTotals[k]; }).sort(function (a, b) {
      return (b.students.length - a.students.length) || a.label.localeCompare(b.label);
    });

    return {
      hasData: true,
      learners: learners,
      columns: columns,
      rows: rows,
      studioCounts: studioCounts,
      topStudio: studioCounts[0] || null,
      resolvedTotal: Array.isArray(g.resolved) ? g.resolved.length : 0,
      improvingTotal: Array.isArray(g.improving) ? g.improving.length : 0,
      persistentTotal: Array.isArray(g.persistent) ? g.persistent.length : 0,
    };
  }

  function renderClassMathHeatmapPanel(doc, cohortGrowth, opts) {
    if (!doc || typeof doc.createElement !== 'function') return null;
    var o = opts && typeof opts === 'object' ? opts : {};
    var hm = buildHeatmapMatrix(cohortGrowth, o);
    if (!hm.hasData) return null;

    var el = function (tag, cls, text) {
      var n = doc.createElement(tag);
      if (cls) n.className = cls;
      if (text !== undefined && text !== null) n.textContent = String(text);
      return n;
    };

    var sec = el('section', 'help-needed-section class-math-heatmap');
    sec.setAttribute('data-class-math-heatmap', '1');
    sec.appendChild(el('h4', 'learner-sub', 'Class PLC / MTSS Math Misconception Heatmap (Zero PII)'));
    sec.appendChild(el(
      'p',
      'hint',
      hm.rows.length + (hm.rows.length === 1 ? ' student' : ' students') + ' tracked across math sessions \u00b7 '
        + hm.resolvedTotal + ' Resolved (\u2713) \u00b7 ' + hm.improvingTotal + ' Improving (\u2197) \u00b7 ' + hm.persistentTotal + ' Focus Now (\u25cf).'
    ));

    var strip = el('div', 'mp-mst-badge-row');
    strip.appendChild(el('span', 'badge', '\u2713 Resolved: ' + hm.resolvedTotal));
    strip.appendChild(el('span', 'badge', '\u2197 Improving: ' + hm.improvingTotal));
    strip.appendChild(el('span', 'badge', '\u25cf Focus Now: ' + hm.persistentTotal));
    if (hm.topStudio) {
      strip.appendChild(el('span', 'badge', 'Top Group Studio: ' + hm.topStudio.label + ' (' + hm.topStudio.students.length + ')'));
    }
    sec.appendChild(strip);

    var tblWrap = el('div', 'table-wrap table-scroll');
    tblWrap.tabIndex = 0;
    tblWrap.setAttribute('role', 'region');
    tblWrap.setAttribute('aria-label', 'Class math skills');
    var tbl = el('table', 'wide');
    tbl.appendChild(el('caption', '', 'Class PLC math misconception heatmap (code names only)'));
    var thead = doc.createElement('thead');
    var hr = doc.createElement('tr');
    var headers = ['Code Name', '\u0394%'].concat(hm.columns.map(function (c) { return c.label; })).concat(['Recommended Studio']);
    headers.forEach(function (h) {
      var th = el('th', '', h);
      th.scope = 'col';
      hr.appendChild(th);
    });
    thead.appendChild(hr);
    tbl.appendChild(thead);

    var tbody = doc.createElement('tbody');
    hm.rows.forEach(function (row) {
      var tr = doc.createElement('tr');
      tr.setAttribute('data-heatmap-student', row.learner);
      var thName = el('th', '', row.learner);
      thName.scope = 'row';
      tr.appendChild(thName);
      tr.appendChild(el('td', '', row.deltaStr));
      row.cells.forEach(function (cell) {
        var td = el('td', 'hm-cell hm-' + cell.status, cell.text);
        td.setAttribute('data-heatmap-cell', cell.status);
        td.setAttribute('data-heatmap-code', cell.code);
        tr.appendChild(td);
      });
      var stTd = doc.createElement('td');
      var stLink = el('a', 'btn btn-small', row.studioLabel);
      stLink.href = row.studioHref;
      stTd.appendChild(stLink);
      tr.appendChild(stTd);
      tbody.appendChild(tr);
    });
    tbl.appendChild(tbody);
    tblWrap.appendChild(tbl);
    sec.appendChild(tblWrap);

    var actions = el('div', 'next-practice-links no-print');
    if (typeof o.onDownloadHeatmapDocx === 'function') {
      var btn = el('button', 'btn btn-small', 'Download Class Math Heatmap (.docx)');
      btn.type = 'button';
      btn.setAttribute('data-download-class-heatmap-docx', '1');
      btn.addEventListener('click', function () { o.onDownloadHeatmapDocx(cohortGrowth, btn); });
      actions.appendChild(btn);
    }
    if (hm.topStudio && hm.topStudio.href) {
      var grpCodes = hm.topStudio.students.slice(0, 6).join(',');
      var topA = el('a', 'btn btn-small', 'Launch ' + hm.topStudio.label + ' (' + hm.topStudio.students.length + ')');
      topA.href = hm.topStudio.href + '#from=results&learners=' + encodeURIComponent(grpCodes);
      topA.setAttribute('data-heatmap-top-studio', '1');
      actions.appendChild(topA);
    }
    if (actions.childNodes.length) sec.appendChild(actions);

    return sec;
  }

  function buildClassMathHeatmapDocxModel(cohortGrowth, opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var hm = buildHeatmapMatrix(cohortGrowth, o);
    var dateStr = String(o.today || new Date().toISOString().slice(0, 10));
    var columns = ['Code Name', 'Delta %']
      .concat(hm.columns.map(function (c) { return c.label; }))
      .concat(['Recommended Small-Group Studio']);
    var matrixRows = hm.hasData
      ? hm.rows.map(function (row) {
        return [row.learner, row.deltaStr]
          .concat(row.cells.map(function (c) { return c.text; }))
          .concat([row.studioLabel + ' (' + row.studioFile + ')']);
      })
      : [['No math sessions loaded', '\u2014', 'Drop saved math results files to populate the class heatmap.']];

    var groupRows = hm.studioCounts.length
      ? hm.studioCounts.map(function (sc) {
        return [sc.label + ' (' + sc.href + ')', String(sc.students.length), sc.students.join(', ')];
      })
      : [['General Math Review (packets-math-secondary.html)', '0', 'No students assigned yet']];

    return {
      title: 'Class PLC / MTSS Math Misconception Heatmap',
      subtitle: 'Code Names Only (Zero PII) \u00b7 ' + hm.rows.length + ' Student(s) \u00b7 Generated ' + dateStr,
      sections: [
        {
          heading: '1. PLC / MTSS Cohort Decision Summary',
          type: 'checklist',
          items: [
            { label: 'Legend', detail: '\u2713 Resolved = absent on latest math session; \u2197 Improving = declining frequency; \u25cf Focus Now = persistent misconception needing explicit CRA reteach.' },
            { label: 'Class Resolution Counts', detail: hm.resolvedTotal + ' Resolved \u00b7 ' + hm.improvingTotal + ' Improving \u00b7 ' + hm.persistentTotal + ' Focus Now across ' + hm.rows.length + ' student(s).' },
            { label: 'Highest-Leverage Small-Group Studio', detail: hm.topStudio ? (hm.topStudio.label + ' (' + hm.topStudio.href + ') \u2014 ' + hm.topStudio.students.join(', ')) : 'Continue core progression.' },
          ],
        },
        {
          heading: '2. Student Code x Misconception Status Heatmap',
          type: 'table',
          columns: columns,
          rows: matrixRows,
        },
        {
          heading: '3. Recommended Small-Group Reteach Huddles by Live CRA Studio',
          type: 'table',
          columns: ['Live CRA Studio', 'Students', 'Code Names'],
          rows: groupRows,
        },
      ],
    };
  }

  var api = {
    VERSION: VERSION,
    resolvePlacementCraCards: resolvePlacementCraCards,
    summarizePlacementMstStats: summarizePlacementMstStats,
    renderPlacementMstAndDiagSection: renderPlacementMstAndDiagSection,
    appendPlacementCraRowsToBrief: appendPlacementCraRowsToBrief,
    buildTieredMathClassZip: buildTieredMathClassZip,
    renderLongitudinalMathGrowthPanel: renderLongitudinalMathGrowthPanel,
    buildIepMathProgressDocxModel: buildIepMathProgressDocxModel,
    renderClassMathHeatmapPanel: renderClassMathHeatmapPanel,
    buildClassMathHeatmapDocxModel: buildClassMathHeatmapDocxModel,
  };

  if (root) root.AlloPacketResultsMathUi = api;
  if (typeof module === 'object' && module && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
