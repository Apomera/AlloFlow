// Consolidated Classroom, School, and District Progress Monitoring Console.
// Pure DOM (zero markup strings, zero inline handlers, zero AI).
// Operates in two modes:
//   1. Live District Hub mode (connects strictly to the district's self-hosted server or Google Apps Script URL)
//   2. 100% Local Offline mode (sample school demo or dropped student CSV/JSON files, zero network calls)
(function (root) {
  'use strict';

  function $(id) { return (typeof document !== 'undefined' && document) ? document.getElementById(id) : null; }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = String(text);
    return node;
  }

  function clear(node) {
    while (node && node.firstChild) node.removeChild(node.firstChild);
  }

  function downloadBlob(filename, content, mime) {
    var url = '';
    var a = null;
    try {
      var blob = new Blob(Array.isArray(content) ? content : [content], { type: mime });
      url = URL.createObjectURL(blob);
      a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      try { a.click(); } finally { a.remove(); }
      var rev = url;
      url = '';
      setTimeout(function () { try { URL.revokeObjectURL(rev); } catch (_) {} }, 2500);
      return true;
    } catch (_) {
      if (a && a.parentNode) { try { a.parentNode.removeChild(a); } catch (__) {} }
      if (url) { try { URL.revokeObjectURL(url); } catch (__) {} }
      return false;
    }
  }

  function csvCell(v) {
    var s = String(v == null ? '' : v);
    if (/^(?:[\t\r\n\v\f\u00A0\uFEFF ]*[=+\-@|]|[\t\r\n])/.test(s)) s = "'" + s;
    return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }

  function copyTextWithFallback(text, onOk, onFail) {
    var payload = String(text == null ? '' : text);
    var runFallback = function () {
      var ok = false;
      var ta = null;
      var prev = (typeof document !== 'undefined' && document.activeElement) ? document.activeElement : null;
      try {
        if (typeof document !== 'undefined' && document.body && typeof document.execCommand === 'function') {
          ta = document.createElement('textarea');
          ta.value = payload;
          ta.readOnly = true;
          ta.setAttribute('readonly', '');
          ta.setAttribute('aria-hidden', 'true');
          ta.tabIndex = -1;
          ta.className = 'dc-sr-input';
          document.body.appendChild(ta);
          if (typeof ta.focus === 'function') ta.focus();
          if (typeof ta.select === 'function') ta.select();
          if (typeof ta.setSelectionRange === 'function') {
            try { ta.setSelectionRange(0, ta.value.length); } catch (_) {}
          }
          ok = !!document.execCommand('copy');
        }
      } catch (_) {
        ok = false;
      } finally {
        if (ta && ta.parentNode) { try { ta.parentNode.removeChild(ta); } catch (_) {} }
        if (prev && typeof prev.focus === 'function') { try { prev.focus(); } catch (_) {} }
      }
      if (ok) {
        if (typeof onOk === 'function') onOk();
      } else if (typeof onFail === 'function') {
        onFail();
      }
    };
    try {
      var clip = (typeof navigator !== 'undefined' && navigator.clipboard) ? navigator.clipboard : null;
      if (clip && typeof clip.writeText === 'function') {
        var p = clip.writeText(payload);
        if (p && typeof p.then === 'function') {
          p.then(function () { if (typeof onOk === 'function') onOk(); }, runFallback);
          return;
        }
      }
    } catch (_) {}
    runFallback();
  }

  function isStudentPlateauing(st) {
    if (!st) return false;
    if (st.plateau === true) return true;
    if (st.usageStatus === 'needs_minutes') return true;
    if (st.supportGroup === 'boost_minutes' || st.supportGroup === 'specialist_checkin') return true;
    if (st.firstTryPct != null && Number.isFinite(Number(st.firstTryPct)) && Number(st.firstTryPct) < 75) return true;
    return false;
  }

  function isStudentOnTrack(st) {
    if (!st) return false;
    var hasDi = Array.isArray(st.needsTeacherAlerts) && st.needsTeacherAlerts.length > 0;
    if (hasDi || isStudentPlateauing(st)) return false;
    return st.usageStatus === 'met' || st.usageStatus === 'on_track';
  }

  function deriveStepsGained(st) {
    if (!st || typeof st !== 'object') return 0;
    if (st.stepsGained != null && isFinite(Number(st.stepsGained))) {
      return Math.max(0, Math.round(Number(st.stepsGained)));
    }
    if (Array.isArray(st.sixWeekSteps)) {
      var pts = [];
      for (var i = 0; i < st.sixWeekSteps.length; i += 1) {
        if (st.sixWeekSteps[i] != null && isFinite(Number(st.sixWeekSteps[i]))) {
          pts.push(Number(st.sixWeekSteps[i]));
        }
      }
      if (pts.length >= 2) {
        return Math.max(0, Math.round(pts[pts.length - 1] - pts[0]));
      }
    }
    if (st.initialStep != null && st.currentStep != null && isFinite(Number(st.initialStep)) && isFinite(Number(st.currentStep))) {
      return Math.max(0, Math.round(Number(st.currentStep) - Number(st.initialStep)));
    }
    return 0;
  }

  function formatIsoDateFromVal(val) {
    if (val == null || val === '') return '';
    if (typeof val === 'number' && isFinite(val) && val > 0) {
      try { return new Date(val).toISOString().slice(0, 10); } catch (_) { return ''; }
    }
    var s = String(val).trim();
    if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
    var ts = Date.parse(s);
    if (isFinite(ts)) {
      try { return new Date(ts).toISOString().slice(0, 10); } catch (_) { return ''; }
    }
    return '';
  }

  function formatCheckObservation(raw) {
    var key = String(raw || '').trim().toLowerCase();
    var map = {
      independent: 'Independent',
      with_support: 'With support',
      revisit: 'Revisit',
      not_checked: 'Not checked',
      needs_practice: 'Needs practice',
      pending: 'Pending',
      cleared: 'Cleared',
      recheck: 'Recheck scheduled',
    };
    return Object.prototype.hasOwnProperty.call(map, key) ? map[key] : (cleanSingleLine(raw, 40) || '—');
  }

  function normalizeTeacherCheck(entry, fallbackDomain) {
    if (!entry || typeof entry !== 'object') return null;
    var dom = entry.domain === 'math' ? 'math' : (entry.domain === 'reading' ? 'reading' : (fallbackDomain === 'math' ? 'math' : 'reading'));
    var maxSt = dom === 'math' ? 17 : 16;
    var stepNum = Math.max(1, Math.min(maxSt, Math.round(Number(entry.step) || 1)));
    var taughtAt = (typeof entry.taughtAt === 'number' && isFinite(entry.taughtAt))
      ? entry.taughtAt
      : (Date.parse(String(entry.recordedAt || entry.date || '')) || 0);
    var dueAt = (typeof entry.dueAt === 'number' && isFinite(entry.dueAt))
      ? entry.dueAt
      : (Date.parse(String(entry.nextRecheckDate || '')) || 0);
    var dateStr = cleanSingleLine(entry.date || '', 20) || formatIsoDateFromVal(taughtAt);
    var nextStr = cleanSingleLine(entry.nextRecheckDate || '', 20) || formatIsoDateFromVal(dueAt);
    var skillName = cleanSingleLine(entry.skillName || entry.milestoneName || entry.skill || '', 120) || ('Step ' + stepNum);
    var obs = cleanSingleLine(entry.observation || entry.outcome || '', 40);
    if (!obs && !entry.note && !entry.key && !entry.id) return null;
    return {
      id: cleanSingleLine(entry.id || '', 80),
      key: cleanSingleLine(entry.key || ('step' + stepNum + ':' + skillName), 120),
      step: stepNum,
      domain: dom,
      strand: cleanSingleLine(entry.strand || '', 48),
      skillName: skillName,
      observation: obs || 'not_checked',
      note: cleanSingleLine(entry.note || '', 180),
      followUp: cleanSingleLine(entry.followUp || '', 32) || 'pending',
      recheckDays: Number.isFinite(Number(entry.recheckDays)) ? Math.max(1, Math.min(7, Math.round(Number(entry.recheckDays)))) : 1,
      taughtAt: taughtAt || 0,
      dueAt: dueAt || 0,
      checkedAt: (typeof entry.checkedAt === 'number' && isFinite(entry.checkedAt)) ? entry.checkedAt : null,
      date: dateStr,
      nextRecheckDate: nextStr,
      adHoc: Boolean(entry.adHoc),
    };
  }

  function mergeTeacherChecks(listA, listB, fallbackDomain) {
    var seenIds = Object.create(null);
    var seenSig = Object.create(null);
    var out = [];
    var combined = []
      .concat(Array.isArray(listA) ? listA : [])
      .concat(Array.isArray(listB) ? listB : []);
    combined.forEach(function (raw) {
      var norm = normalizeTeacherCheck(raw, fallbackDomain);
      if (!norm) return;
      if (norm.id) {
        if (seenIds[norm.id]) return;
        seenIds[norm.id] = true;
      }
      var sig = [norm.domain, norm.taughtAt || norm.date, norm.step, norm.skillName, norm.observation, norm.note].join('|');
      if (seenSig[sig]) return;
      seenSig[sig] = true;
      out.push(norm);
    });
    return out.sort(function (a, b) {
      return (Number(b.taughtAt || 0) - Number(a.taughtAt || 0)) || String(b.date || '').localeCompare(String(a.date || ''));
    }).slice(0, 50);
  }

  function formatOralSummary(st, verboseAcc) {
    if (!st || typeof st !== 'object') return null;
    var accPart = (st.latestOralAccuracy != null && isFinite(Number(st.latestOralAccuracy)))
      ? (' (' + Math.round(Number(st.latestOralAccuracy)) + (verboseAcc ? '% accuracy)' : '%)'))
      : '';
    var scVal = st.latestOralSc != null ? st.latestOralSc : st.latestSelfCorrections;
    var scPart = (scVal != null && isFinite(Number(scVal)))
      ? (' · ' + Math.max(0, Math.round(Number(scVal))) + ' SC')
      : '';
    var deltaPart = (st.wcpmDelta != null && isFinite(Number(st.wcpmDelta)))
      ? (' · ' + (Number(st.wcpmDelta) >= 0 ? '+' : '') + Math.round(Number(st.wcpmDelta)))
      : '';
    if (st.latestWcpm != null && isFinite(Number(st.latestWcpm))) {
      return Math.round(Number(st.latestWcpm)) + ' WCPM' + accPart + scPart + deltaPart;
    }
    if (st.latestOralUntimed) {
      return 'Untimed' + accPart + scPart;
    }
    return null;
  }

  function formatCbmChipsList(st) {
    if (!st || typeof st !== 'object' || !st.cbmMetrics || typeof st.cbmMetrics !== 'object') return [];
    var m = st.cbmMetrics;
    var out = [];
    if (m.maze && m.maze.score != null) {
      out.push('Maze ' + Math.round(Number(m.maze.score)) + (m.maze.accuracyPct != null ? (' (' + Math.round(Number(m.maze.accuracyPct)) + '%)') : ''));
    }
    if (m.nwf && m.nwf.cls != null) {
      out.push('NWF ' + Math.round(Number(m.nwf.cls)) + ' CLS' + (m.nwf.wwr != null ? (' / ' + Math.round(Number(m.nwf.wwr)) + ' WWR') : ''));
    }
    if (m.lnf && m.lnf.lpm != null) {
      out.push('LNF ' + Math.round(Number(m.lnf.lpm)) + ' LPM');
    }
    if (m.ran && m.ran.value != null) {
      out.push('RAN ' + Math.round(Number(m.ran.value)) + (m.ran.unit === 'IPM' ? ' IPM' : 's'));
    }
    return out;
  }

  function formatFluencyAndCbmSummary(st, verboseAcc) {
    var parts = [];
    var oral = formatOralSummary(st, verboseAcc);
    if (oral) parts.push(oral);
    formatCbmChipsList(st).forEach(function (chip) { parts.push(chip); });
    return parts.length ? parts.join(' · ') : null;
  }

  var SAFE_ORAL_DATA_URL_RE = /^data:audio\/(?:webm|ogg|mp4|mpeg|wav)(?:;[a-z0-9.=_-]+)*;base64,[A-Za-z0-9+/=]+$/i;
  var oralClipFallbackSeq = 0;

  function sanitizeOralClip(raw, fallbackLearner) {
    if (!raw || typeof raw !== 'object') return null;
    var dataUrl = typeof raw.dataUrl === 'string' ? raw.dataUrl.trim() : '';
    var blobUrl = typeof raw.blobUrl === 'string' && raw.blobUrl.indexOf('blob:') === 0 ? raw.blobUrl.trim() : '';
    var hasSafeData = Boolean(dataUrl && dataUrl.length <= 360000 && SAFE_ORAL_DATA_URL_RE.test(dataUrl));
    if (!hasSafeData && !blobUrl) return null;
    var text = cleanSingleLine(raw.text || '', 2400);
    var words = Array.isArray(raw.words)
      ? raw.words.map(function (w) { return cleanSingleLine(w, 40); }).filter(Boolean).slice(0, 350)
      : (text ? text.split(/\s+/).filter(Boolean).slice(0, 350) : []);
    var step = Math.max(1, Math.min(16, Math.round(Number(raw.step) || 1)));
    var durRaw = Number(raw.durationSec);
    var durationSec = (isFinite(durRaw) && durRaw > 0) ? Math.max(1, Math.min(600, Math.round(durRaw))) : 0;
    var learner = cleanSingleLine(raw.learner || raw.learnerCode || fallbackLearner || 'Reader', 64) || 'Reader';
    var title = cleanSingleLine(raw.title || ('Step ' + step + ' Oral Reading'), 100);
    var source = raw.source === 'minibook' ? 'minibook' : (raw.source === 'webm_file' ? 'webm_file' : 'oral_check');
    var recAt = cleanSingleLine(raw.recordedAt || raw.date || '', 40);
    var id = cleanSingleLine(raw.id || ('clip_' + learner.toLowerCase().replace(/[^a-z0-9]+/g, '_') + '_s' + step + '_' + (recAt || words.length) + '_' + (++oralClipFallbackSeq)), 96);
    return {
      id: id,
      learner: learner,
      step: step,
      title: title,
      source: source,
      text: text || words.join(' '),
      words: words,
      durationSec: durationSec,
      mime: cleanSingleLine(raw.mime || 'audio/webm', 64),
      dataUrl: hasSafeData ? dataUrl : '',
      blobUrl: blobUrl,
      byteLength: Math.max(0, Math.round(Number(raw.byteLength) || 0)),
      recordedAt: recAt,
      reviewed: Boolean(raw.reviewed),
      savedScore: raw.savedScore && typeof raw.savedScore === 'object' ? Object.assign({}, raw.savedScore) : null,
    };
  }

  function parseOralClipFilename(fileName) {
    var base = String(fileName || '').split(/[\\/]/).pop() || '';
    var m = /^oral-reading-([a-z0-9_-]+)-step(\d+)-(\d{4}-\d{2}-\d{2})\.(?:webm|ogg|wav|mp4)$/i.exec(base);
    if (m) {
      return {
        learner: cleanSingleLine(m[1], 40) || 'Reader',
        step: Math.max(1, Math.min(16, Number(m[2]) || 1)),
        recordedAt: m[3],
        title: 'Step ' + Math.max(1, Math.min(16, Number(m[2]) || 1)) + ' Oral Reading Clip',
      };
    }
    var stem = base.replace(/\.(?:webm|ogg|wav|mp4)$/i, '').replace(/[^a-z0-9_-]+/gi, ' ').trim();
    var stepM = /step[_\s-]?(\d+)/i.exec(base);
    return {
      learner: cleanSingleLine(stem.split(/[\s_-]+/)[0] || 'Reader', 40) || 'Reader',
      step: stepM ? Math.max(1, Math.min(16, Number(stepM[1]) || 1)) : 1,
      recordedAt: new Date().toISOString().slice(0, 10),
      title: cleanSingleLine(stem || 'Oral Reading Clip', 80),
    };
  }

  function computeOralClipMetrics(words, marksByIdx, lastWordIdx, durationSec) {
    var list = Array.isArray(words) ? words : [];
    var totalTokens = list.length;
    var lastIdx = (lastWordIdx != null && isFinite(Number(lastWordIdx)) && Number(lastWordIdx) >= 0 && totalTokens > 0)
      ? Math.min(totalTokens - 1, Math.floor(Number(lastWordIdx)))
      : (totalTokens - 1);
    var wordsAttempted = totalTokens > 0 ? Math.max(0, lastIdx + 1) : 0;
    var miscues = 0;
    var selfCorrections = 0;
    var marks = marksByIdx && typeof marksByIdx === 'object' ? marksByIdx : {};
    for (var i = 0; i < wordsAttempted; i += 1) {
      var st = marks[i];
      if (st === 'miscue') miscues += 1;
      else if (st === 'sc') selfCorrections += 1;
    }
    var wordsCorrect = Math.max(0, wordsAttempted - miscues);
    var dur = (durationSec != null && isFinite(Number(durationSec)) && Number(durationSec) > 0)
      ? Math.max(1, Math.min(600, Math.round(Number(durationSec))))
      : 60;
    var wcpm = wordsAttempted > 0 ? Math.round((wordsCorrect / dur) * 60) : 0;
    var accuracyPct = wordsAttempted > 0 ? Math.round((wordsCorrect / wordsAttempted) * 100) : 0;
    return {
      wordsAttempted: wordsAttempted,
      wordsCorrect: wordsCorrect,
      miscues: miscues,
      selfCorrections: selfCorrections,
      durationSec: dur,
      wcpm: wcpm,
      accuracyPct: accuracyPct,
    };
  }

  var EDUCATOR_HANDOFF_KEY = 'alloflow-educator-workspace-handoff/1';

  function extractOralMissedWords(words, marksByIdx, lastWordIdx) {
    var list = Array.isArray(words) ? words : [];
    var marks = marksByIdx && typeof marksByIdx === 'object' ? marksByIdx : {};
    var limit = (lastWordIdx != null && isFinite(Number(lastWordIdx)) && Number(lastWordIdx) >= 0 && list.length > 0)
      ? Math.min(list.length - 1, Math.floor(Number(lastWordIdx)))
      : (list.length - 1);
    var out = [];
    var seen = Object.create(null);
    for (var i = 0; i <= limit; i += 1) {
      if (marks[i] !== 'miscue') continue;
      var cleaned = String(list[i] || '').replace(/^[^A-Za-z]+|[^A-Za-z']+$/g, '').trim();
      var low = cleaned.toLowerCase();
      if (cleaned && !seen[low] && out.length < 12) {
        seen[low] = true;
        out.push(cleaned);
      }
    }
    return out;
  }

  function buildOralReteachHref(clip, missedWords, metrics) {
    var c = clip && typeof clip === 'object' ? clip : {};
    var step = Math.max(1, Math.min(16, Math.round(Number(c.step) || 1)));
    var words = Array.isArray(missedWords) ? missedWords.filter(Boolean).slice(0, 12) : [];
    var learner = cleanSingleLine(c.learner || '', 48);
    var base = step <= 6
      ? 'packets-chain-teach.html'
      : (step <= 8 ? 'packets-spelling-teach.html' : 'packets-read-along.html');
    if (!words.length && step <= 8) base = 'packets-read-along.html';
    var params = [];
    if (words.length) params.push('words=' + encodeURIComponent(words.join(',')));
    if (learner) params.push('learners=' + encodeURIComponent(learner));
    params.push('from=console');
    return base + '#' + params.join('&');
  }

  function buildOralRunningRecordCsv(clip, marksByIdx, lastWordIdx, metrics, teacherNote) {
    var c = clip && typeof clip === 'object' ? clip : {};
    var m = metrics || computeOralClipMetrics(c.words, marksByIdx, lastWordIdx, c.durationSec || 60);
    var missed = extractOralMissedWords(c.words, marksByIdx, lastWordIdx);
    var dt = cleanSingleLine(c.recordedAt || '', 10) || new Date().toISOString().slice(0, 10);
    var head = [
      'date', 'learner_code', 'step', 'passage_title', 'duration_sec',
      'words_attempted', 'words_correct', 'wcpm', 'accuracy_pct',
      'miscues', 'self_corrections', 'missed_words', 'note',
    ];
    var row = [
      dt,
      cleanSingleLine(c.learner || 'Reader', 64),
      Math.max(1, Math.min(16, Math.round(Number(c.step) || 1))),
      cleanSingleLine(c.title || 'Oral Reading Clip', 100),
      m.durationSec,
      m.wordsAttempted,
      m.wordsCorrect,
      m.wcpm,
      m.accuracyPct,
      m.miscues,
      m.selfCorrections,
      missed.join('; '),
      cleanSingleLine(teacherNote || '', 160),
    ];
    return head.join(',') + '\n' + row.map(csvCell).join(',') + '\n';
  }

  function buildOralRunningRecordHtml(clip, marksByIdx, lastWordIdx, metrics, teacherNote) {
    var c = clip && typeof clip === 'object' ? clip : {};
    var words = Array.isArray(c.words) ? c.words : [];
    var marks = marksByIdx && typeof marksByIdx === 'object' ? marksByIdx : {};
    var m = metrics || computeOralClipMetrics(words, marks, lastWordIdx, c.durationSec || 60);
    var lastIdx = (lastWordIdx != null && isFinite(Number(lastWordIdx)) && Number(lastWordIdx) >= 0 && words.length > 0)
      ? Math.min(words.length - 1, Math.floor(Number(lastWordIdx)))
      : (words.length - 1);
    var missed = extractOralMissedWords(words, marks, lastIdx);
    var esc = function (v) {
      return String(v == null ? '' : v)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    };
    var dt = cleanSingleLine(c.recordedAt || '', 10) || new Date().toISOString().slice(0, 10);
    var learner = cleanSingleLine(c.learner || 'Reader', 64);
    var step = Math.max(1, Math.min(16, Math.round(Number(c.step) || 1)));
    var title = cleanSingleLine(c.title || ('Step ' + step + ' Oral Reading'), 100);
    var note = cleanSingleLine(teacherNote || '', 180);
    var passageHtml = words.map(function (w, idx) {
      var st = marks[idx] || 'clean';
      var cls = st === 'miscue' ? 'tok tok-m' : (st === 'sc' ? 'tok tok-sc' : 'tok');
      if (idx > lastIdx) cls += ' tok-after';
      var tag = st === 'miscue' ? ' <em>[M]</em>' : (st === 'sc' ? ' <em>[SC]</em>' : '');
      var endBar = idx === lastIdx ? ' <strong class="tok-end">||</strong>' : '';
      return '<span class="' + cls + '">' + esc(w) + tag + '</span>' + endBar;
    }).join(' ');
    var csp = "default-src 'none'; style-src 'unsafe-inline'; script-src 'none'; img-src 'none'; connect-src 'none'; form-action 'none'; base-uri 'none'";
    return [
      '<!doctype html>',
      '<html lang="en">',
      '<head>',
      '<meta charset="utf-8">',
      '<meta name="viewport" content="width=device-width, initial-scale=1">',
      '<meta http-equiv="Content-Security-Policy" content="' + csp + '">',
      '<meta name="referrer" content="no-referrer">',
      '<title>Running-Record Slip — ' + esc(learner) + ' (' + esc(dt) + ')</title>',
      '<style>',
      '@page{size:letter;margin:12mm}',
      'body{margin:0;padding:12mm;font-family:system-ui,-apple-system,Segoe UI,Arial,sans-serif;font-size:13px;line-height:1.5;color:#0f172a;background:#ffffff}',
      '.slip{max-width:740px;margin:0 auto;border:1.5px solid #334155;border-radius:10px;padding:14px 16px}',
      'h1{margin:0 0 4px;font-size:1.25rem;color:#0f172a}',
      '.meta{margin:0 0 10px;color:#475569;font-size:.92rem}',
      '.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:8px;margin:10px 0 12px}',
      '.kpi{border:1px solid #cbd5e1;border-radius:8px;padding:8px 10px;background:#f8fafc}',
      '.kpi span{display:block;font-size:.75rem;text-transform:uppercase;color:#475569;font-weight:700}',
      '.kpi strong{font-size:1.15rem;color:#0f172a}',
      '.passage{border:1px solid #cbd5e1;border-radius:8px;padding:10px 12px;background:#ffffff;line-height:1.9;font-size:1rem}',
      '.tok{display:inline-block;padding:1px 3px;border-radius:4px}',
      '.tok-m{background:#fee2e2;color:#991b1b;font-weight:700;text-decoration:underline}',
      '.tok-sc{background:#fef3c7;color:#92400e;font-weight:700}',
      '.tok-after{color:#94a3b8}',
      '.tok-end{color:#0f766e;padding:0 3px}',
      '.missed{margin:10px 0 0;padding:8px 10px;border-radius:8px;border:1px solid #f59e0b;background:#fffbeb;font-size:.92rem}',
      '.note{margin:8px 0 0;font-size:.92rem;color:#1e293b}',
      '.foot{margin-top:12px;padding-top:6px;border-top:1px solid #e2e8f0;font-size:.78rem;color:#64748b}',
      '@media print{body{padding:0}.slip{max-width:none}}',
      '</style>',
      '</head>',
      '<body>',
      '<article class="slip">',
      '<h1>Oral Reading Running-Record Slip</h1>',
      '<p class="meta">Learner Code: <strong>' + esc(learner) + '</strong> · Date: <strong>' + esc(dt) + '</strong> · Step ' + esc(step) + ' — ' + esc(title) + '</p>',
      '<div class="grid">',
      '<div class="kpi"><span>Rate</span><strong>' + esc(m.wcpm) + ' WCPM</strong></div>',
      '<div class="kpi"><span>Accuracy</span><strong>' + esc(m.accuracyPct) + '%</strong></div>',
      '<div class="kpi"><span>Words Correct</span><strong>' + esc(m.wordsCorrect) + ' / ' + esc(m.wordsAttempted) + '</strong></div>',
      '<div class="kpi"><span>Miscues / SC</span><strong>' + esc(m.miscues) + ' M · ' + esc(m.selfCorrections) + ' SC</strong></div>',
      '<div class="kpi"><span>Duration</span><strong>' + esc(m.durationSec) + ' sec</strong></div>',
      '</div>',
      '<div class="passage">' + (passageHtml || '<em>No passage text provided.</em>') + '</div>',
      (missed.length ? ('<p class="missed"><strong>Missed words for reteach:</strong> ' + esc(missed.join(', ')) + '</p>') : ''),
      (note ? ('<p class="note"><strong>Teacher note:</strong> ' + esc(note) + '</p>') : ''),
      '<p class="foot">Legend: [M] = Miscue · [SC] = Self-Correction (not counted as error) · || = Last word read. Pseudonymous code only · Offline zero-script printable slip.</p>',
      '</article>',
      '</body>',
      '</html>',
    ].join('\n');
  }

  function inferMathStepFromMetadata(hintText, actHint) {
    var hay = (String(hintText || '') + ' ' + String(actHint || '')).toLowerCase();
    var explicitM = /guided-math-pathway-step-(\d+)|guided-math-step-(\d+)|guided math step (\d+)|math[_\s-]*step[_\s-]?(\d+)/i.exec(hay);
    if (explicitM) {
      var exNum = Number(explicitM[1] || explicitM[2] || explicitM[3] || explicitM[4]);
      if (isFinite(exNum) && exNum >= 1 && exNum <= 17) return Math.round(exNum);
    }
    if (/data[-_ ]teach|math_data_teach/.test(hay)) return 17;
    if (/geom[-_ ]teach|math_geom_teach|math_sec_geometry/.test(hay)) return 16;
    if (/coord[-_ ]teach|math_coord_teach/.test(hay)) return 15;
    if (/ratio[-_ ]teach|math_ratio_teach/.test(hay)) return 14;
    if (/\b(?:data|stat|prob|iqr|box.?plot|dot.?plot|histogram|median)\b/.test(hay)) return 17;
    if (/\b(?:geom|pythag|volume|angle|perimeter|surface.?area)\b/.test(hay)) return 16;
    if (/\b(?:coord|slope|quadrant|y\s*=\s*mx|linear.?graph)\b/.test(hay)) return 15;
    if (/\b(?:ratio|unit.?rate|double.?number|proport|percent)\b/.test(hay)) return 14;
    if (/balance[-_ ]teach|math_balance_teach|manip_balance|math_sec_algebra/.test(hay)) {
      return /multi.?step|linear|sec_algebra|step.?13|algebra/.test(hay) ? 13 : 10;
    }
    if (/time[-_ ]teach|math_time_teach|manip_clock|\b(?:elapsed|clock)\b/.test(hay)) return 9;
    if (/fraction[-_ ]teach|math_fraction_teach|manip_fraction/.test(hay)) {
      return /compar|add|step.?8/.test(hay) ? 8 : 7;
    }
    if (/area[-_ ]model[-_ ]teach|manip_area_model|area.?model|partial.?product/.test(hay)) {
      return /rational|step.?12/.test(hay) ? 12 : (/multi.?digit|partial|step.?6/.test(hay) ? 6 : 5);
    }
    if (/number[-_ ]line[-_ ]teach|manip_number_line|math_sec_rational/.test(hay)) {
      return /integer|signed|negat|rational|step.?11/.test(hay) ? 11 : 3;
    }
    if (/place[-_ ]value[-_ ]teach|manip_base_ten|place.?value|regroup/.test(hay)) {
      return /three.?digit|hundreds|step.?4/.test(hay) ? 4 : 2;
    }
    if (/math[-_ ]teach|math_ccc|math_rehearsal|math_computation|make.?10/.test(hay)) return 1;
    return 0;
  }

  function inferLiteracyWaveMeta(session) {
    if (!session || typeof session !== 'object') return null;
    var items = Array.isArray(session.items) ? session.items : [];
    var measure = String(session.measure || (session.score && session.score.measure) || '').toLowerCase();
    var hay = [
      session.title || '', session.lessonTitle || '', session.lessonId || '',
      session.packetId || '', session.form || '', session.sourceFile || '',
      session.zone || '', measure
    ].join(' ').toLowerCase();
    var actCounts = Object.create(null);
    items.forEach(function (it) {
      var a = String((it && it.activity) || '').toLowerCase();
      if (a) actCounts[a] = (actCounts[a] || 0) + 1;
    });
    var hasAct = function (re) {
      return Object.keys(actCounts).some(function (a) { return re.test(a); });
    };
    var zone = /elem_23|\b2[-_ ]3\b/.test(hay) ? 'elem_23'
      : (/elem_45|\b4[-_ ]5\b/.test(hay) ? 'elem_45'
        : (/\belem\b|k[-–]5|grades?\s*2[-–]5/.test(hay) ? 'elem'
          : (/hilo|\b6[-–]8\b|\bms\b|middle/.test(hay) ? 'ms'
            : (/\b9[-–]12\b|\bhs\b|high school|advanced/.test(hay) ? 'hs' : ''))));

    if (/^decodable-book-step-(\d+)/i.test(String(session.lessonId || session.packetId || ''))) {
      var dbM = /^decodable-book-step-(\d+)/i.exec(String(session.lessonId || session.packetId || ''));
      var dbStep = Math.max(1, Math.min(16, Number(dbM[1]) || 6));
      return { step: dbStep, strand: 'decodable_minibook', zone: zone || 'elem', skillCode: 'decodable_minibook', skillName: 'Decodable Mini-Book Reading & Encoding', studioHref: 'packets-make.html#sor-tools-fold', studioLabel: 'Decodable Mini-Book Studio' };
    }
    if (hasAct(/^heart_words$/) || measure === 'heart_words_items') {
      var hwStep = /tier\s*2|silent/.test(hay) ? 6 : (/tier\s*k/.test(hay) ? 3 : 4);
      return { step: hwStep, strand: 'heart_words', zone: zone || 'elem', skillCode: 'heart_words', skillName: 'Heart Words & Irregular Spellings', studioHref: 'packets-make.html#sor-tools-fold', studioLabel: 'Heart Words Studio' };
    }
    if (hasAct(/^word_chain$/) || measure === 'word_chain_items') {
      var wcStep = /r.?control|diphthong/.test(hay) ? 8 : (/vowel.?team/.test(hay) ? 7 : (/vce|silent.?e/.test(hay) ? 6 : (/blend/.test(hay) ? 5 : (/digraph/.test(hay) ? 4 : 3))));
      return { step: wcStep, strand: 'word_chain', zone: zone || 'elem', skillCode: 'word_chain', skillName: 'Word Chaining & Sound Swaps', studioHref: 'packets-chain-teach.html', studioLabel: 'Teach Word Chaining' };
    }
    if (hasAct(/^sound_box_dictation$/) || measure === 'sound_box_dictation_items' || hasAct(/^(?:spelling_bee|orthography|mapping)$/)) {
      var sbStep = /r.?control|complex/.test(hay) ? 8 : (/vowel.?team/.test(hay) ? 7 : 5);
      return { step: sbStep, strand: 'sound_box_dictation', zone: zone || 'elem', skillCode: 'sound_box_dictation', skillName: 'Sound-Box Dictation & Encoding', studioHref: 'packets-spelling-teach.html', studioLabel: 'Teach Spelling & Dictation' };
    }
    if (hasAct(/^contrast_warmup$/) || hasAct(/^(?:sound_check|sound_skills_check|isolation|blending|segmentation|counting|rhyming)$/) || measure === 'sound_skills_check' || measure === 'cbm_lnf_lpm' || measure === 'cbm_ran_sec' || measure === 'cbm_ran_ipm' || measure === 'lnf' || measure === 'ran') {
      return { step: 2, strand: 'phonics_sounds', zone: zone || 'elem', skillCode: 'phonics_sounds', skillName: 'Phonemic Awareness & Sound Contrasts', studioHref: 'packets-make.html#teach=1', studioLabel: 'Phonics & Sounds DI Script' };
    }
    if (measure === 'cbm_nwf_cls' || measure === 'nwf' || measure === 'nwf_cls' || hasAct(/^(?:cbm_nwf|nwf)$/)) {
      return { step: 3, strand: 'nwf_decoding', zone: zone || 'elem', skillCode: 'nwf_decoding', skillName: 'Nonsense Word Decoding (NWF)', studioHref: 'packets-chain-teach.html', studioLabel: 'Word Chaining DI Script' };
    }
    if (hasAct(/^decodable_transfer$/) || hasAct(/^read_along$/) || measure === 'cbm_orf_wcpm' || measure === 'orf' || hasAct(/^(?:cbm_orf|orf)$/)) {
      var orfStep = /g[6-9]|grade\s*[6-9]/.test(hay) ? 11 : (/g[45]|grade\s*[45]/.test(hay) ? 8 : (/g3|grade\s*3/.test(hay) ? 7 : (/g1|grade\s*1/.test(hay) ? 4 : 6)));
      return { step: orfStep, strand: 'fluency_decodable', zone: zone || 'elem', skillCode: 'fluency_decodable', skillName: 'Connected Decodable Text & Fluency', studioHref: 'packets-fluency-teach.html', studioLabel: 'Teach Fluency & Echo Reading' };
    }
    if (hasAct(/^morph_/) || measure === 'morphology_items' || hasAct(/^vocab_word_parts$/)) {
      var mStep = zone === 'elem' || zone === 'elem_23' || zone === 'elem_45' ? 9 : (zone === 'hs' ? 13 : 10);
      return { step: mStep, strand: 'morphology', zone: zone || 'ms', skillCode: 'morphology', skillName: 'Multisyllabic Words & Morphology', studioHref: 'packets-morphology-teach.html', studioLabel: 'Morphology DI Script' };
    }
    if (hasAct(/^cognate_match$/) || measure === 'cognate_match_items') {
      var cgStep = zone === 'elem' || zone === 'elem_23' || zone === 'elem_45' ? 8 : 11;
      return { step: cgStep, strand: 'cognate_bridge', zone: zone || 'elem', skillCode: 'cognate_bridge', skillName: 'Bilingual Academic Cognates', studioHref: 'packets-vocab-teach.html', studioLabel: 'Vocabulary Teaching DI Script' };
    }
    if (hasAct(/^vocab_/) || measure === 'vocab_items') {
      var vStep = zone === 'elem' || zone === 'elem_23' || zone === 'elem_45' ? 8 : 11;
      return { step: vStep, strand: 'deep_vocab', zone: zone || 'ms', skillCode: 'deep_vocab', skillName: 'Deep Academic Vocabulary', studioHref: 'packets-vocab-teach.html', studioLabel: 'Vocabulary Teaching DI Script' };
    }
    if (hasAct(/^tiered_writing$/) || hasAct(/^choice_board$/)) {
      var twStep = zone === 'elem_23' ? 7 : (zone === 'elem' || zone === 'elem_45' ? 9 : (zone === 'hs' ? 15 : 12));
      return { step: twStep, strand: 'structured_writing', zone: zone || 'ms', skillCode: 'structured_writing', skillName: 'Structured Writing & Synthesis', studioHref: 'packets-choice.html#mode=writing', studioLabel: 'K–12 Structured Writing Studio' };
    }
    if (hasAct(/^gram_/) || measure === 'grammar_items') {
      var gStep = zone === 'elem' || zone === 'elem_23' || zone === 'elem_45' ? 9 : (zone === 'hs' ? 15 : 12);
      return { step: gStep, strand: 'grammar_syntax', zone: zone || 'ms', skillCode: 'grammar_syntax', skillName: 'Grammar & Academic Syntax', studioHref: 'packets-sentence-teach.html', studioLabel: 'Sentence Building DI Script' };
    }
    if (hasAct(/^comp_/) || measure === 'comprehension_items' || hasAct(/^maze_reading$/) || measure === 'maze_correct_3m') {
      var cStep = zone === 'elem_23' ? 7 : (zone === 'elem_45' || zone === 'elem' ? 8 : (zone === 'hs' || /paired|synth/.test(hay) ? 16 : 14));
      var isMaze = hasAct(/^maze_reading$/) || measure === 'maze_correct_3m';
      return {
        step: cStep,
        strand: isMaze ? 'cbm_maze' : 'comprehension',
        zone: zone || 'ms',
        skillCode: isMaze ? 'cbm_maze' : 'comprehension',
        skillName: isMaze ? 'CBM-Maze Reading Comprehension' : 'Guided Reading Comprehension',
        studioHref: isMaze ? 'packets-maze.html' : 'packets-comprehension.html',
        studioLabel: isMaze ? 'CBM-Maze Practice Maker' : 'Comprehension Craft DI Script',
      };
    }
    return null;
  }

  function zoneForReadingStep(step, hintZone) {
    var n = Math.max(1, Math.min(16, Math.round(Number(step) || 1)));
    var hz = String(hintZone || '').toLowerCase();
    if (n <= 5) return hz === 'elem_23' ? 'elem_23' : 'elem';
    if (n <= 10) return (hz === 'elem_23' || hz === 'elem_45') ? hz : 'elem';
    if (n <= 13) return 'ms';
    return 'hs';
  }

  function svgEl(tag, attrs, text) {
    var ns = 'http://www.w3.org/2000/svg';
    var node = document.createElementNS(ns, tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) { node.setAttribute(k, String(attrs[k])); });
    }
    if (text != null) node.textContent = String(text);
    return node;
  }

  function buildSparklineSvg(series, goalMin, domain) {
    var raw = Array.isArray(series) ? series.map(function (v) { return Math.max(0, Math.round(Number(v) || 0)); }) : [];
    var vals;
    if (raw.length >= 4 && raw.length <= 6) {
      vals = raw;
    } else if (raw.length > 6) {
      vals = raw.slice(-6);
    } else {
      vals = [0, 0, 0, 0];
    }
    var n = vals.length;
    var goal = Math.max(10, Number(goalMin) || 45);
    var maxV = Math.max.apply(null, [goal, 10].concat(vals));
    var w = n >= 6 ? 320 : (n === 5 ? 290 : 260);
    var domWord = domain === 'math' ? 'math' : (domain === 'combined' ? 'reading and math' : 'reading');
    var periodWord = n === 6 ? 'Six-week' : (n === 5 ? 'Five-week' : 'Four-week');
    var aria = periodWord + ' active ' + domWord + ' minutes';
    var svg = svgEl('svg', { viewBox: '0 0 ' + w + ' 95', class: 'dc-svg-chart', role: 'img', 'aria-label': aria });
    var goalY = 72 - Math.round((goal / maxV) * 56);
    svg.appendChild(svgEl('line', { x1: 12, y1: goalY, x2: w - 12, y2: goalY, stroke: '#b45309', 'stroke-dasharray': '4 3', 'stroke-width': 1.5 }));
    var labels = n === 6
      ? ['W-5', 'W-4', 'W-3', 'W-2', 'W-1', 'Now']
      : (n === 5 ? ['W-4', 'W-3', 'W-2', 'W-1', 'Now'] : ['W-3', 'W-2', 'W-1', 'Now']);
    var barW = n >= 6 ? 30 : 32;
    var pitch = Math.floor((w - 36) / n);
    var startX = Math.round((w - (pitch * (n - 1) + barW)) / 2);
    vals.forEach(function (v, idx) {
      var h = Math.round((v / maxV) * 56);
      var x = startX + idx * pitch;
      var y = 72 - h;
      svg.appendChild(svgEl('rect', { x: x, y: y, width: barW, height: Math.max(3, h), rx: 4, fill: v >= goal ? '#15803d' : '#0f766e' }));
      svg.appendChild(svgEl('text', { x: x + Math.round(barW / 2), y: y - 4, 'text-anchor': 'middle', 'font-size': 10, fill: '#0f172a' }, v + 'm'));
      svg.appendChild(svgEl('text', { x: x + Math.round(barW / 2), y: 88, 'text-anchor': 'middle', 'font-size': 10, fill: '#475569' }, labels[idx]));
    });
    return svg;
  }

  function normalizeAlertEvidence(raw) {
    var obj = raw && typeof raw === 'object' ? raw : {};
    var missedArr = Array.isArray(obj.missedResponses)
      ? obj.missedResponses.slice(0, 6).map(function (r) { return cleanSingleLine(r, 80); }).filter(Boolean)
      : [];
    return {
      misconceptionCode: cleanSingleLine(obj.misconceptionCode || obj.misconception_code || '', 64),
      misconceptionLabel: cleanSingleLine(obj.misconceptionLabel || obj.misconception_label || '', 120),
      misconceptionNote: cleanSingleLine(obj.misconceptionNote || obj.misconception_note || '', 200),
      firstResponse: cleanSingleLine(obj.firstResponse || obj.first_response || '', 80),
      lastResponse: cleanSingleLine(obj.lastResponse || obj.last_response || '', 80),
      expectedResponse: cleanSingleLine(obj.expectedResponse || obj.expected_response || '', 80),
      prompt: cleanSingleLine(obj.prompt || '', 160),
      missedResponses: missedArr,
    };
  }

  function isUnplacedStepValue(val) {
    if (val === 'place' || val == null || val === '') return true;
    var n = Number(val);
    return !Number.isFinite(n) || n < 1;
  }

  function isStudentDay1Unplaced(st, domHint) {
    if (!st || typeof st !== 'object') return false;
    var dom = (st.domain === 'math' || st.domain === 'combined' || st.domain === 'reading')
      ? st.domain
      : (domHint || 'reading');
    var rRaw = st.readingStep != null ? st.readingStep : (dom !== 'math' ? st.currentStep : null);
    var mRaw = st.mathStep != null ? st.mathStep : (dom === 'math' ? st.currentStep : null);
    if (dom === 'combined') {
      return isUnplacedStepValue(rRaw) && isUnplacedStepValue(mRaw) && isUnplacedStepValue(st.currentStep);
    }
    if (dom === 'math') {
      return Boolean(st.unplaced === true && isUnplacedStepValue(mRaw)) || isUnplacedStepValue(mRaw);
    }
    return Boolean(st.unplaced === true && isUnplacedStepValue(rRaw)) || isUnplacedStepValue(rRaw);
  }

  function computeTrendSlope(points) {
    var arr = Array.isArray(points) ? points : [];
    var dated = [];
    for (var i = 0; i < arr.length; i += 1) {
      if (arr[i] != null && Number.isFinite(Number(arr[i]))) {
        dated.push({ x: i, y: Number(arr[i]) });
      }
    }
    if (dated.length < 3) return { ready: false, count: dated.length, slopePerWeek: null, label: 'Need 3+ dated points before showing slope.' };
    var n = dated.length;
    var sumX = 0, sumY = 0, sumXY = 0, sumXX = 0;
    for (var j = 0; j < n; j += 1) {
      sumX += dated[j].x;
      sumY += dated[j].y;
      sumXY += dated[j].x * dated[j].y;
      sumXX += dated[j].x * dated[j].x;
    }
    var denom = (n * sumXX) - (sumX * sumX);
    var slope = denom ? ((n * sumXY) - (sumX * sumY)) / denom : 0;
    var label = slope > 0.2 ? 'Accelerating' : (slope >= -0.05 ? 'Steady progress' : 'Flat / review support');
    return { ready: true, count: n, slopePerWeek: Number(slope.toFixed(2)), label: label, first: dated[0], last: dated[n - 1] };
  }

  function appendDiHandoffHash(baseHref, opts) {
    var href = String(baseHref || '').trim();
    if (!href) return '';
    var o = opts && typeof opts === 'object' ? opts : {};
    var isMath = Boolean(o.isMath);
    var stepNum = Number(o.step) || 0;
    var hashIdx = href.indexOf('#');
    var pagePart = hashIdx >= 0 ? href.slice(0, hashIdx) : href;
    var existingHash = hashIdx >= 0 ? href.slice(hashIdx + 1) : '';
    var existingKeys = Object.create(null);
    var segs = [];
    if (existingHash) {
      existingHash.split('&').forEach(function (pair) {
        if (!pair) return;
        segs.push(pair);
        var eq = pair.indexOf('=');
        var k = (eq >= 0 ? pair.slice(0, eq) : pair).trim().toLowerCase();
        if (k) existingKeys[k] = true;
      });
    }
    var rawCodes = Array.isArray(o.learners)
      ? o.learners
      : (typeof o.learners === 'string' ? o.learners.split(/[,;\r\n]+/) : []);
    var codes = [];
    rawCodes.forEach(function (c) {
      var raw = (c && typeof c === 'object') ? (c.code || c.displayAlias || '') : c;
      var clean = cleanSingleLine(raw, 40);
      if (clean && codes.indexOf(clean) < 0 && codes.length < 12) codes.push(clean);
    });
    var rawProbs = Array.isArray(o.problems)
      ? o.problems
      : (typeof o.problems === 'string' ? o.problems.split(/[\r\n;]+/) : []);
    var rawWords = Array.isArray(o.words)
      ? o.words
      : (typeof o.words === 'string' ? o.words.split(/[,;\r\n]+/) : []);
    var probs = [];
    (rawProbs.length ? rawProbs : (isMath ? rawWords : [])).forEach(function (p) {
      var clean = cleanSingleLine(p, 80);
      if (clean && probs.indexOf(clean) < 0 && probs.length < 10) probs.push(clean);
    });
    var words = [];
    rawWords.forEach(function (w) {
      var clean = cleanSingleLine(w, 40);
      if (clean && words.indexOf(clean) < 0 && words.length < 10) words.push(clean);
    });
    if (isMath) {
      if (probs.length && !existingKeys.problems) {
        segs.push('problems=' + encodeURIComponent(probs.join('\n')));
        existingKeys.problems = true;
      }
    } else {
      var isMakeTeach = pagePart.indexOf('packets-make.html') >= 0 || (stepNum > 0 && stepNum <= 2);
      if (isMakeTeach) {
        if (words.length && !existingKeys.rehearse) {
          segs.push('rehearse=' + encodeURIComponent(words.join(',')));
          existingKeys.rehearse = true;
        }
      } else if (words.length && !existingKeys.words) {
        segs.push('words=' + encodeURIComponent(words.join(',')));
        existingKeys.words = true;
      }
    }
    if (codes.length && !existingKeys.learners) {
      segs.push('learners=' + encodeURIComponent(codes.join(',')));
      existingKeys.learners = true;
    }
    var fromVal = o.from === false ? '' : cleanSingleLine(o.from || 'console', 32);
    if (fromVal && !existingKeys.from) {
      segs.push('from=' + encodeURIComponent(fromVal));
      existingKeys.from = true;
    }
    return segs.length ? (pagePart + '#' + segs.join('&')) : pagePart;
  }

  function computeDatasetDomain(ds) {
    if (!ds || !ds.classDashboards) return (ds && ds.domain) || 'reading';
    var anyMath = false;
    var anyRead = false;
    var seenAny = false;
    Object.keys(ds.classDashboards).forEach(function (cid) {
      var cDash = ds.classDashboards[cid];
      if (!cDash) return;
      var list = Array.isArray(cDash.students) ? cDash.students : [];
      if (list.length) {
        list.forEach(function (st) {
          seenAny = true;
          var sd = (st && st.domain) || cDash.domain || 'reading';
          if (sd === 'combined') { anyMath = true; anyRead = true; }
          else if (sd === 'math') anyMath = true;
          else anyRead = true;
        });
      } else if (cDash.domain) {
        seenAny = true;
        if (cDash.domain === 'combined') { anyMath = true; anyRead = true; }
        else if (cDash.domain === 'math') anyMath = true;
        else anyRead = true;
      }
    });
    if (!seenAny) return ds.domain || 'reading';
    if (anyMath && anyRead) return 'combined';
    if (anyMath) return 'math';
    return 'reading';
  }

  function recomputeDatasetAggregates(ds) {
    if (!ds || !ds.classDashboards) return;
    var clsMetaById = Object.create(null);
    (ds.classes || []).forEach(function (c) { if (c && c.id) clsMetaById[c.id] = c; });
    var classStats = Object.create(null);
    Object.keys(ds.classDashboards).forEach(function (cid) {
      var cDash = ds.classDashboards[cid];
      if (!cDash) return;
      var list = Array.isArray(cDash.students) ? cDash.students : [];
      var met = list.filter(function (s) { return s.usageStatus === 'met'; }).length;
      var onTrack = list.filter(function (s) { return s.usageStatus === 'on_track'; }).length;
      var needMin = list.filter(function (s) { return s.usageStatus === 'needs_minutes'; }).length;
      var alerts = list.reduce(function (acc, s) { return acc + ((s.needsTeacherAlerts && s.needsTeacherAlerts.length) || 0); }, 0);
      var metPct = list.length ? Math.round((met / list.length) * 100) : 0;
      cDash.studentCount = list.length;
      cDash.usageSummary = { met: met, onTrack: onTrack, needsMinutes: needMin, metPct: metPct };
      classStats[cid] = { studentCount: list.length, met: met, metPct: metPct, activeAlerts: alerts };
    });
    var overallDom = computeDatasetDomain(ds);
    ds.domain = overallDom;
    if (ds.schoolBoard) {
      var sb = ds.schoolBoard;
      sb.domain = overallDom;
      var schDist = {};
      for (var k = 1; k <= 17; k += 1) schDist[k] = 0;
      var schStuTotal = 0;
      var schMetTotal = 0;
      var schAlertTotal = 0;
      var schClassIds = (Array.isArray(sb.classes) && sb.classes.length)
        ? sb.classes.map(function (c) { return c.id; }).filter(function (id) { return !!ds.classDashboards[id]; })
        : Object.keys(ds.classDashboards);
      var seenSchoolStudents = Object.create(null);
      schClassIds.forEach(function (cid) {
        var cDash = ds.classDashboards[cid];
        if (!cDash) return;
        (cDash.students || []).forEach(function (st) {
          var sKey = String(st.code || '') + ':' + String(st.domain || cDash.domain || 'reading');
          if (seenSchoolStudents[sKey]) return;
          seenSchoolStudents[sKey] = true;
          schStuTotal += 1;
          if (st.usageStatus === 'met') schMetTotal += 1;
          schAlertTotal += (st.needsTeacherAlerts && st.needsTeacherAlerts.length) || 0;
          if (st.unplaced !== true && st.currentStep != null && isFinite(Number(st.currentStep))) {
            var stp = Math.max(1, Math.min(17, Math.round(Number(st.currentStep))));
            schDist[stp] = (schDist[stp] || 0) + 1;
          }
        });
      });
      if (Array.isArray(sb.classes)) {
        sb.classes.forEach(function (cRow) {
          var stStat = classStats[cRow.id];
          if (!stStat) return;
          cRow.studentCount = stStat.studentCount;
          cRow.usageMetPct = stStat.metPct;
          cRow.activeAlerts = stStat.activeAlerts;
        });
        sb.classCount = sb.classes.length;
      }
      sb.studentCount = schStuTotal;
      sb.usageMetPct = schStuTotal ? Math.round((schMetTotal / schStuTotal) * 100) : 0;
      sb.activeAlerts = schAlertTotal;
      sb.stepDistribution = schDist;
    }
    if (ds.districtBoard) {
      var db = ds.districtBoard;
      db.domain = overallDom;
      var bySchool = Object.create(null);
      Object.keys(ds.classDashboards).forEach(function (cid) {
        if (cid === 'cls_combined_east') return;
        var cDash = ds.classDashboards[cid];
        var meta = clsMetaById[cid] || (cDash && cDash.classInfo) || {};
        var sid = meta.school_id || (ds.schoolBoard && ds.schoolBoard.school && ds.schoolBoard.school.id) || 'local_school';
        if (!bySchool[sid]) bySchool[sid] = { classCount: 0, studentCount: 0, met: 0, activeAlerts: 0 };
        var cs = classStats[cid];
        if (!cs) return;
        bySchool[sid].classCount += 1;
        bySchool[sid].studentCount += cs.studentCount;
        bySchool[sid].met += cs.met;
        bySchool[sid].activeAlerts += cs.activeAlerts;
      });
      var distTotalStu = 0;
      var distTotalMet = 0;
      var distTotalAlerts = 0;
      if (Array.isArray(db.schools) && db.schools.length) {
        var seenSchId = Object.create(null);
        db.schools.forEach(function (sc) {
          if (sc && sc.id && bySchool[sc.id] && !seenSchId[sc.id]) {
            seenSchId[sc.id] = true;
            if (db.schools.filter(function (x) { return x.id === sc.id; }).length === 1) {
              sc.classCount = bySchool[sc.id].classCount;
              sc.studentCount = bySchool[sc.id].studentCount;
              sc.usageMetPct = bySchool[sc.id].studentCount ? Math.round((bySchool[sc.id].met / bySchool[sc.id].studentCount) * 100) : 0;
              sc.activeAlerts = bySchool[sc.id].activeAlerts;
            }
          }
        });
      }
      Object.keys(bySchool).forEach(function (sid) {
        distTotalStu += bySchool[sid].studentCount;
        distTotalMet += bySchool[sid].met;
        distTotalAlerts += bySchool[sid].activeAlerts;
      });
      db.studentCount = distTotalStu || db.studentCount;
      db.usageMetPct = distTotalStu ? Math.round((distTotalMet / distTotalStu) * 100) : db.usageMetPct;
      db.activeAlerts = distTotalAlerts;
    }
  }

  function mathDiStudioForStep(step) {
    var s = Math.max(1, Math.min(17, Math.round(Number(step) || 1)));
    if (s === 1) return { href: 'packets-math-teach.html', label: 'Teach Math Facts (On Screen)' };
    if (s === 2 || s === 4) return { href: 'packets-place-value-teach.html', label: 'Teach Place Value & Regrouping' };
    if (s === 3 || s === 11) return { href: 'packets-number-line-teach.html', label: 'Teach Open Number Lines & Integers' };
    if (s === 5 || s === 6 || s === 12) return { href: 'packets-area-model-teach.html', label: 'Teach Multiplication Area Models' };
    if (s === 7 || s === 8) return { href: 'packets-fraction-teach.html', label: 'Teach Fraction Comparison' };
    if (s === 9) return { href: 'packets-time-teach.html', label: 'Teach Clocks & Elapsed Time' };
    if (s === 10 || s === 13) return { href: 'packets-balance-teach.html', label: 'Teach Balance-Scale Equations' };
    if (s === 14) return { href: 'packets-ratio-teach.html', label: 'Ratios & Double Number Line Studio' };
    if (s === 15) return { href: 'packets-coord-teach.html', label: 'Coordinate Plane & Linear Studio' };
    if (s === 16) return { href: 'packets-geom-teach.html', label: 'Geometry, Angles & Volume Studio' };
    return { href: 'packets-data-teach.html', label: 'Data, Statistics & Probability Studio' };
  }

  function studioKeyForGroup(g, isMathGrp) {
    var s = Math.max(1, Math.min(isMathGrp ? 17 : 16, Math.round(Number(g && g.step) || 1)));
    if (isMathGrp) {
      if (s === 1) return 'math';
      if (s === 2 || s === 4) return 'place_value';
      if (s === 3 || s === 11) return 'number_line';
      if (s === 5 || s === 6 || s === 12) return 'area_model';
      if (s === 7 || s === 8) return 'fractions';
      if (s === 9) return 'time';
      if (s === 10 || s === 13) return 'balance';
      if (s === 14) return 'ratio';
      if (s === 15) return 'coord';
      if (s === 16) return 'geom';
      return 'data';
    }
    if (s <= 2) return 'phonics';
    if (s <= 6) return 'chain';
    if (s <= 8) return 'spelling';
    if (s === 12 || s === 15) return 'sentence';
    if (s === 14 || s === 16) return 'comprehension';
    return 'morphology';
  }

  function isGroupMath(g, clsDash) {
    if (!g) return false;
    if (g.domain === 'math') return true;
    if (g.domain === 'reading') return false;
    return /^(?:math_|di-math-s)/i.test(String(g.id || ''))
      || String(g.skillBuilderHref || '').indexOf('packets-math-pathway') >= 0
      || Boolean(clsDash && clsDash.domain === 'math');
  }

  function buildAllGroupsWeekPlannerHref(clsDash, groups) {
    var list = (Array.isArray(groups) ? groups : []).slice(0, 6);
    if (!list.length) return 'packets-week-planner.html';
    var clsName = cleanSingleLine((clsDash && clsDash.classInfo && clsDash.classInfo.name) || (clsDash && clsDash.name) || 'Classroom', 80);
    var rows = list.map(function (g) {
      var isMathGrp = isGroupMath(g, clsDash);
      var lbl = cleanSingleLine((isMathGrp ? 'Math Step ' : 'Reading Step ') + g.step + ' — ' + (g.skillName || g.skillCode || 'Skill'), 80).replace(/\|/g, '-');
      var codes = (g.students || []).map(function (x) { return cleanSingleLine(x && (x.code || x.displayAlias), 40); }).filter(Boolean).slice(0, 6).join(', ');
      var focus = (g.words || []).map(function (w) { return cleanSingleLine(w, 40).replace(/\|/g, ''); }).filter(Boolean).slice(0, 8).join(', ');
      var studioKey = studioKeyForGroup(g, isMathGrp);
      var pathwayKey = isMathGrp ? 'math_pathway' : 'reading_pathway';
      var checkKey = isMathGrp ? 'math_check' : 'orf';
      return [lbl, '', codes || 'SmallGroup', focus, studioKey, pathwayKey, studioKey, pathwayKey, checkKey].join(' | ');
    });
    return 'packets-week-planner.html#title=' + encodeURIComponent(clsName + ' — 5-Min DI Rotation')
      + '&rows=' + encodeURIComponent(rows.join('\n'));
  }

  function buildLessonBlockHref(title, groups, clsDash) {
    var list = (Array.isArray(groups) ? groups : []).slice(0, 6);
    if (!list.length) return 'packets-lesson-block.html';
    var stepLines = [];
    var allCodes = [];
    var allWords = [];
    var allProblems = [];
    var single = list.length === 1;
    list.forEach(function (g) {
      var isMathGrp = isGroupMath(g, clsDash);
      var studioKey = studioKeyForGroup(g, isMathGrp);
      var pathwayKey = isMathGrp ? 'math_pathway' : 'reading_pathway';
      var codes = (g.students || []).map(function (x) { return cleanSingleLine(x && (x.code || x.displayAlias), 40); }).filter(Boolean);
      codes.forEach(function (c) { if (allCodes.indexOf(c) < 0 && allCodes.length < 6) allCodes.push(c); });
      var focus = (g.words || []).map(function (w) { return cleanSingleLine(w, 60).replace(/\|/g, ''); }).filter(Boolean);
      focus.forEach(function (w) {
        if (isMathGrp) {
          if (allProblems.indexOf(w) < 0 && allProblems.length < 12) allProblems.push(w);
        } else {
          if (allWords.indexOf(w) < 0 && allWords.length < 12) allWords.push(w);
        }
      });
      var skillClean = cleanSingleLine(g.skillName || g.skillCode || ('Step ' + g.step), 70).replace(/\|/g, '-');
      var groupNote = (codes.length ? ('Group: ' + codes.slice(0, 6).join(', ')) : '') + (focus.length ? (' · Focus: ' + focus.slice(0, 4).join(', ')) : '');
      if (single) {
        stepLines.push(['1', 'My Turn: Model Step ' + g.step + ' — ' + skillClean, studioKey, cleanSingleLine('Model target pattern aloud. ' + groupNote, 180).replace(/\|/g, '-')].join(' | '));
        stepLines.push(['2', 'Together: Guided Practice — ' + skillClean, studioKey, cleanSingleLine('Choral & partner practice with immediate feedback. ' + groupNote, 180).replace(/\|/g, '-')].join(' | '));
        stepLines.push(['2', 'Your Turn: Individual Mastery Check', pathwayKey, cleanSingleLine('1-2 unprompted items per learner before returning to pathway. ' + groupNote, 180).replace(/\|/g, '-')].join(' | '));
      } else {
        var tag = isMathGrp ? 'Math' : 'Reading';
        stepLines.push(['5', tag + ' Step ' + g.step + ' — ' + skillClean, studioKey, cleanSingleLine(groupNote || '5-min My Turn / Together / Your Turn cycle', 180).replace(/\|/g, '-')].join(' | '));
      }
    });
    var parts = [
      'title=' + encodeURIComponent(cleanSingleLine(title || '5-Min Small-Group DI Block', 100)),
      'steps=' + encodeURIComponent(stepLines.join('\n')),
    ];
    if (allCodes.length) parts.push('learners=' + encodeURIComponent(allCodes.join(',')));
    if (allWords.length) parts.push('words=' + encodeURIComponent(allWords.join(',')));
    if (allProblems.length) parts.push('problems=' + encodeURIComponent(allProblems.join('\n')));
    return 'packets-lesson-block.html#' + parts.join('&');
  }

  function buildMtssBriefText(pkt, paceW, genDate, allStudents) {
    var sc = (pkt && pkt.supportCounts) || {};
    var schoolName = String((pkt && pkt.schoolName) || 'Building Summary');
    var weeks = Math.max(1, Math.min(8, Math.round(Number(paceW) || 3)));
    var dateTxt = String(genDate || new Date().toISOString().slice(0, 10));
    var isMathBrief = Boolean(pkt && pkt.domain === 'math');
    var isCombinedBrief = Boolean(pkt && pkt.domain === 'combined');
    var domainTitle = isMathBrief
      ? 'MTSS Math Data-Team Brief — '
      : (isCombinedBrief ? 'MTSS Literacy & Math Data-Team Brief — ' : 'MTSS Literacy Data-Team Brief — ');
    var bandDetail = isMathBrief
      ? (Number((pkt && pkt.coreCount) || 0) + ' Core 1–10 · ' + Number((pkt && pkt.bridgeCount) || 0) + ' Bridge 11–13 · ' + Number((pkt && pkt.secondaryCount) || 0) + ' Secondary 14–17')
      : (isCombinedBrief
        ? (Number((pkt && pkt.coreCount) || 0) + ' Core 1–10 · ' + Number((pkt && pkt.powerUpCount) || 0) + ' Advanced 11–17')
        : (Number((pkt && pkt.coreCount) || 0) + ' Core · ' + Number((pkt && pkt.powerUpCount) || 0) + ' PowerUp'));
    var lines = [
      domainTitle + schoolName,
      'MTSS Principal Huddle Summary — ' + schoolName + ' (' + dateTxt + ')',
      'Generated: ' + dateTxt,
      'Building Scope: ' + schoolName,
      'Local Seasonal Pace Target: 1 step every ' + weeks + ' week' + (weeks === 1 ? '' : 's') + ' (criterion-referenced)',
      'Total Monitored: ' + Number((pkt && pkt.studentCount) || 0) + ' learners (' + bandDetail + ')',
      'Weekly Goal Met: ' + Number((pkt && pkt.usageMetPct) || 0) + '% of building',
      'Support Grouping: On Pace ' + Number(sc.on_pace || 0)
        + ' · Boost Weekly Minutes ' + Number(sc.boost_minutes || 0)
        + ' · Targeted 5-Min DI ' + Number(sc.targeted_5min_di || 0)
        + ' · Specialist Check-In ' + Number(sc.specialist_checkin || 0),
    ];
    var oral = (pkt && pkt.oralFluencySummary) || { loggedCount: 0, avgWcpm: null };
    if (isMathBrief) {
      lines.push('First-Try CRA Mastery: ' + (pkt && pkt.avgCraPct != null ? (pkt.avgCraPct + '% class average') : 'Not yet logged'));
    } else if (isCombinedBrief) {
      lines.push('Oral Fluency (WCPM): ' + Number(oral.loggedCount || 0) + ' logged' + (oral.avgWcpm != null ? (' · Avg ' + oral.avgWcpm + ' WCPM') : ''));
      lines.push('First-Try CRA Mastery: ' + (pkt && pkt.avgCraPct != null ? (pkt.avgCraPct + '% building average') : 'Not yet logged'));
    } else {
      lines.push('Oral Fluency (WCPM): ' + Number(oral.loggedCount || 0) + ' logged' + (oral.avgWcpm != null ? (' · Avg ' + oral.avgWcpm + ' WCPM') : ''));
    }

    var groups = (pkt && Array.isArray(pkt.crossClassDiGroups)) ? pkt.crossClassDiGroups : [];
    var alertCodes = [];
    var seenCodes = Object.create(null);
    var addCode = function (raw) {
      var c = String(raw || '').trim();
      if (c && !seenCodes[c]) {
        seenCodes[c] = true;
        alertCodes.push(c);
      }
    };
    if (groups.length) {
      lines.push('5-Minute DI Priority Groups (pseudonymous codes only):');
      groups.forEach(function (g) {
        var codes = (g.students || []).map(function (x) {
          var c = String((x && x.code) || '').trim();
          addCode(c);
          return c;
        }).filter(Boolean);
        lines.push('- Step ' + g.step + ' (' + String(g.skillName || g.skillCode || 'Skill') + ') — ' + (g.studentCount || codes.length) + ' learners: ' + (codes.length ? codes.join(', ') : 'None'));
      });
    }
    (Array.isArray(allStudents) ? allStudents : []).forEach(function (st) {
      if (st && Array.isArray(st.needsTeacherAlerts) && st.needsTeacherAlerts.length) {
        addCode(st.code);
      }
    });
    lines.push('DI Alert Codenames: ' + (alertCodes.length ? alertCodes.join(', ') : 'None'));
    lines.push('Multilingual Equity Check (L1): ' + String((pkt && pkt.l1EquityNote) || 'Review multilingual learners\' home-language transfer notes (3-min contrastive listening) before changing intervention tier.'));
    lines.push('Disclaimer: ' + String((pkt && pkt.disclaimer) || 'Criterion-referenced MTSS data-team brief — informal instructional monitoring, not a standardized norm or formal diagnosis.'));
    lines.push('Privacy Notice: Pseudonymous learner codes only — no raw student names.');
    return lines.join('\n');
  }

  var DI_STUDIOS_BY_STEP = {
    1: { href: 'packets-make.html#teach=1', label: 'Sound Skills DI Script' },
    2: { href: 'packets-make.html#teach=1', label: 'Sound Blending DI Script' },
    3: { href: 'packets-chain-teach.html', label: 'Word Chaining DI Script' },
    4: { href: 'packets-chain-teach.html', label: 'Digraph Chaining DI Script' },
    5: { href: 'packets-chain-teach.html', label: 'Blend Chaining DI Script' },
    6: { href: 'packets-chain-teach.html', label: 'Silent-e Contrast DI Script' },
    7: { href: 'packets-spelling-teach.html', label: 'Vowel Team Spelling DI Script' },
    8: { href: 'packets-spelling-teach.html', label: 'Complex Patterns DI Script' },
    9: { href: 'packets-morphology-teach.html', label: 'Syllable Split DI Script' },
    10: { href: 'packets-morphology-teach.html', label: 'Morphology Peel DI Script' },
    11: { href: 'packets-morphology-teach.html', label: 'PowerUp Bridge DI Script' },
    12: { href: 'packets-grammar-teach.html', label: 'Academic Syntax DI Script' },
    13: { href: 'packets-morphology-teach.html', label: 'Greek Morpheme DI Script' },
    14: { href: 'packets-comprehension-teach.html', label: 'Comprehension Craft DI Script' },
    15: { href: 'packets-grammar-teach.html', label: 'Argument & Syntax DI Script' },
    16: { href: 'packets-comprehension-teach.html', label: 'Cross-Text Synthesis DI Script' },
  };
  var STEP_MILESTONE_LABELS = {
    1: 'Letter Sounds & Listening',
    2: 'Sound Blending & Short Vowels',
    3: 'CVC Word Chaining',
    4: 'Consonant Digraphs',
    5: 'Consonant Blends',
    6: 'Silent-e Long Vowels',
    7: 'Vowel Teams & Spelling',
    8: 'R-Controlled & Complex Patterns',
    9: 'Multisyllabic Syllable Splitting',
    10: 'Prefixes, Suffixes & Roots',
    11: 'PowerUp Morphology Bridge',
    12: 'Academic Syntax & Clauses',
    13: 'Greek & Latin Morphemes',
    14: 'Comprehension Craft',
    15: 'Argument & Evidence Syntax',
    16: 'Cross-Text Synthesis',
  };
  var CERT_I18N = {
    en: {
      dir: 'ltr',
      docTitle: 'Reading Milestone Achievement Certificates',
      eyebrow: 'READING MILESTONE CERTIFICATE',
      presentedTo: 'Awarded to',
      coreBadge: 'Core Reading Pathway · Steps 1–10',
      powerUpBadge: 'PowerUp Reading Pathway · Steps 11–16',
      stepLine: function (step, skill) { return 'Reached Step ' + step + ' — ' + skill; },
      gainedLine: function (n) { return n === 1 ? 'Celebrates +1 reading milestone step gained!' : ('Celebrates +' + n + ' reading milestone steps gained!'); },
      steadyLine: 'Celebrates steady effort and active reading growth!',
      dateLbl: 'Date',
      sigLbl: 'Educator Signature',
      footer: 'Informal classroom reading milestone award · Pseudonymous learner code · Offline printable card.',
    },
    es: {
      dir: 'ltr',
      docTitle: 'Certificados de Logro en Lectura',
      eyebrow: 'CERTIFICADO DE LOGRO EN LECTURA',
      presentedTo: 'Otorgado a',
      coreBadge: 'Ruta Base de Lectura · Pasos 1–10',
      powerUpBadge: 'Ruta PowerUp de Lectura · Pasos 11–16',
      stepLine: function (step, skill) { return 'Alcanzó el Paso ' + step + ' — ' + skill; },
      gainedLine: function (n) { return n === 1 ? '¡Celebra +1 paso de lectura alcanzado!' : ('¡Celebra +' + n + ' pasos de lectura alcanzados!'); },
      steadyLine: '¡Celebra el esfuerzo constante y el progreso en lectura!',
      dateLbl: 'Fecha',
      sigLbl: 'Firma del docente',
      footer: 'Reconocimiento informal de lectura en clase · Código seudónimo · Tarjeta imprimible sin conexión.',
    },
    fr: {
      dir: 'ltr',
      docTitle: 'Certificats de réussite en lecture',
      eyebrow: 'CERTIFICAT DE RÉUSSITE EN LECTURE',
      presentedTo: 'Décerné à',
      coreBadge: 'Parcours fondamental · Étapes 1–10',
      powerUpBadge: 'Parcours PowerUp · Étapes 11–16',
      stepLine: function (step, skill) { return 'A atteint l\'étape ' + step + ' — ' + skill; },
      gainedLine: function (n) { return n === 1 ? 'Célèbre +1 étape de lecture franchie !' : ('Célèbre +' + n + ' étapes de lecture franchies !'); },
      steadyLine: 'Célèbre un effort régulier et des progrès constants en lecture !',
      dateLbl: 'Date',
      sigLbl: 'Signature de l\'enseignant(e)',
      footer: 'Félicitations informelles de lecture en classe · Code pseudonyme · Carte imprimable hors ligne.',
    },
    zh: {
      dir: 'ltr',
      docTitle: '阅读里程碑成就证书',
      eyebrow: '阅读里程碑成就证书',
      presentedTo: '特此表彰',
      coreBadge: '基础阅读路径 · 第 1–10 阶',
      powerUpBadge: 'PowerUp 进阶阅读 · 第 11–16 阶',
      stepLine: function (step, skill) { return '达到第 ' + step + ' 阶 — ' + skill; },
      gainedLine: function (n) { return '祝贺阅读能力提升 +' + n + ' 阶！'; },
      steadyLine: '祝贺持续努力与稳步阅读成长！',
      dateLbl: '日期',
      sigLbl: '教师签名',
      footer: '课堂非正式阅读进步表彰 · 化名学习编号 · 离线可打印奖状。',
    },
    ar: {
      dir: 'rtl',
      docTitle: 'شهادات إنجاز مراحل القراءة',
      eyebrow: 'شهادة إنجاز في القراءة',
      presentedTo: 'تُمنح إلى',
      coreBadge: 'المسار الأساسي للقراءة · الخطوات 1–10',
      powerUpBadge: 'مسار PowerUp المتقدم · الخطوات 11–16',
      stepLine: function (step, skill) { return 'بلغ الخطوة ' + step + ' — ' + skill; },
      gainedLine: function (n) { return 'احتفاءً بتقدّم +' + n + ' خطوة في مسار القراءة!'; },
      steadyLine: 'احتفاءً بالجهد المستمر والتقدّم النشط في القراءة!',
      dateLbl: 'التاريخ',
      sigLbl: 'توقيع المعلم',
      footer: 'شهادة تشجيعية غير رسمية للقراءة الصفية · رمز طالب مستعار · بطاقة قابلة للطباعة دون اتصال.',
    },
    vi: {
      dir: 'ltr',
      docTitle: 'Giấy khen cột mốc đọc hiểu',
      eyebrow: 'GIẤY KHEN CỘT MỐC ĐỌC',
      presentedTo: 'Trao tặng cho',
      coreBadge: 'Lộ trình đọc nền tảng · Bước 1–10',
      powerUpBadge: 'Lộ trình đọc PowerUp · Bước 11–16',
      stepLine: function (step, skill) { return 'Đã đạt Bước ' + step + ' — ' + skill; },
      gainedLine: function (n) { return 'Chúc mừng đã tiến thêm +' + n + ' bước đọc!'; },
      steadyLine: 'Chúc mừng sự nỗ lực bền bỉ và tiến bộ đọc hiểu!',
      dateLbl: 'Ngày',
      sigLbl: 'Chữ ký giáo viên',
      footer: 'Ghi nhận khích lệ đọc trên lớp · Mã học sinh ẩn danh · Thẻ in ngoại tuyến.',
    },
    pt: {
      dir: 'ltr',
      docTitle: 'Certificados de Conquista em Leitura',
      eyebrow: 'CERTIFICADO DE CONQUISTA EM LEITURA',
      presentedTo: 'Concedido a',
      coreBadge: 'Trilha Base de Leitura · Etapas 1–10',
      powerUpBadge: 'Trilha PowerUp de Leitura · Etapas 11–16',
      stepLine: function (step, skill) { return 'Alcançou a Etapa ' + step + ' — ' + skill; },
      gainedLine: function (n) { return n === 1 ? 'Comemora +1 etapa de leitura conquistada!' : ('Comemora +' + n + ' etapas de leitura conquistadas!'); },
      steadyLine: 'Comemora o esforço constante e o progresso na leitura!',
      dateLbl: 'Data',
      sigLbl: 'Assinatura do(a) professor(a)',
      footer: 'Reconhecimento informal de leitura em sala · Código pseudônimo · Cartão imprimível offline.',
    },
  };

  function normalizeCertLang(raw) {
    var code = String(raw || 'en').trim().toLowerCase();
    return Object.prototype.hasOwnProperty.call(CERT_I18N, code) ? code : 'en';
  }

  function buildMilestoneCertificatesDocument(studentsList, opts) {
    var lang = normalizeCertLang(opts && opts.lang);
    var i18n = CERT_I18N[lang];
    var dateStr = String((opts && opts.date) || new Date().toISOString().slice(0, 10));
    var className = cleanSingleLine((opts && opts.className) || '', 96);
    function escH(v) {
      return String(v == null ? '' : v)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }
    var list = Array.isArray(studentsList) ? studentsList.filter(Boolean) : [];
    var cards = list.map(function (st) {
      var curStep = Math.max(1, Math.min(16, Math.round(Number(st.currentStep || st.step) || 1)));
      var isPowerUp = curStep >= 11;
      var gained = Math.max(0, Math.round(Number(st.stepsGained) || 0));
      var skill = STEP_MILESTONE_LABELS[curStep] || ('Step ' + curStep);
      var badgeText = isPowerUp ? i18n.powerUpBadge : i18n.coreBadge;
      var badgeCls = isPowerUp ? 'cert-badge is-powerup' : 'cert-badge is-core';
      var celebLine = gained > 0 ? i18n.gainedLine(gained) : i18n.steadyLine;
      var learnerName = cleanSingleLine(st.displayAlias || st.code || 'Reader', 64);
      var classLine = className ? ('<div class="cert-class">' + escH(className) + '</div>') : '';
      return [
        '<article class="cert-card" data-cert-student="' + escH(st.code || learnerName) + '">',
        '<div class="cert-frame">',
        '<div class="cert-inner">',
        '<div class="cert-eyebrow">' + escH(i18n.eyebrow) + '</div>',
        '<div class="' + badgeCls + '">' + escH(badgeText) + '</div>',
        '<p class="cert-label">' + escH(i18n.presentedTo) + '</p>',
        '<h1 class="cert-name">' + escH(learnerName) + '</h1>',
        classLine,
        '<p class="cert-step">' + escH(i18n.stepLine(curStep, skill)) + '</p>',
        '<p class="cert-celeb">' + escH(celebLine) + '</p>',
        '<div class="cert-sigs">',
        '<div class="cert-sig"><div class="cert-sig-val">' + escH(dateStr) + '</div><div class="cert-sig-line">' + escH(i18n.dateLbl) + '</div></div>',
        '<div class="cert-sig"><div class="cert-sig-val">&nbsp;</div><div class="cert-sig-line">' + escH(i18n.sigLbl) + '</div></div>',
        '</div>',
        '<footer class="cert-foot">' + escH(i18n.footer) + '</footer>',
        '</div></div></article>',
      ].join('\n');
    }).join('\n');

    return [
      '<!doctype html><html lang="' + lang + '" dir="' + i18n.dir + '"><head><meta charset="utf-8"><meta name="referrer" content="no-referrer">',
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; connect-src \'none\'; form-action \'none\'; base-uri \'none\'">',
      '<title>' + escH(i18n.docTitle) + '</title>',
      '<style>',
      '@page{size:landscape;margin:10mm}',
      '*{box-sizing:border-box}',
      'body{margin:0;padding:1rem;font-family:Georgia,"Times New Roman",serif;background:#f8fafc;color:#0f172a}',
      '.cert-card{max-width:960px;margin:0 auto 1.5rem;background:#ffffff;page-break-after:always;break-after:page}',
      '.cert-card:last-child{page-break-after:auto;break-after:auto;margin-bottom:0}',
      '.cert-frame{border:6px solid #1e3a8a;border-radius:14px;padding:10px;background:#fffdf7}',
      '.cert-inner{border:2.5px dashed #d97706;border-radius:8px;padding:2rem 2.5rem;text-align:center}',
      '.cert-eyebrow{font-family:system-ui,-apple-system,sans-serif;font-size:.85rem;font-weight:700;letter-spacing:.14em;color:#b45309;margin-bottom:.75rem}',
      '.cert-badge{display:inline-block;font-family:system-ui,-apple-system,sans-serif;font-size:.9rem;font-weight:700;padding:.35rem 1rem;border-radius:999px;margin-bottom:1.1rem}',
      '.cert-badge.is-core{background:#e0e7ff;color:#1e3a8a;border:1px solid #818cf8}',
      '.cert-badge.is-powerup{background:#d1fae5;color:#065f46;border:1px solid #34d399}',
      '.cert-label{font-size:1.05rem;color:#475569;margin:.25rem 0}',
      '.cert-name{font-size:2.45rem;margin:.35rem 0 .4rem;color:#0f172a;letter-spacing:.02em}',
      '.cert-class{font-family:system-ui,-apple-system,sans-serif;font-size:.95rem;color:#475569;margin-bottom:.75rem}',
      '.cert-step{font-family:system-ui,-apple-system,sans-serif;font-size:1.25rem;font-weight:700;color:#1e3a8a;margin:.75rem 0 .35rem}',
      '.cert-celeb{font-size:1.1rem;color:#0f766e;margin:.25rem 0 1.75rem}',
      '.cert-sigs{display:flex;justify-content:space-around;gap:2.5rem;margin:1.75rem auto 1.25rem;max-width:680px}',
      '.cert-sig{flex:1;min-width:180px}',
      '.cert-sig-val{font-family:system-ui,-apple-system,sans-serif;font-size:1rem;min-height:1.4rem;color:#0f172a}',
      '.cert-sig-line{border-top:1.5px solid #475569;padding-top:.35rem;font-family:system-ui,-apple-system,sans-serif;font-size:.85rem;color:#475569}',
      '.cert-foot{font-family:system-ui,-apple-system,sans-serif;font-size:.78rem;color:#64748b;margin-top:1rem}',
      '@media print{body{padding:0;background:#ffffff}.cert-card{max-width:none;margin:0}}',
      '</style></head><body>',
      cards,
      '</body></html>',
    ].join('\n');
  }

  function buildStudentIepBriefHtml(st, opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var student = st && typeof st === 'object' ? st : {};
    function escH(v) {
      return String(v == null ? '' : v)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }
    var dateStr = String(o.date || new Date().toISOString().slice(0, 10));
    var code = cleanSingleLine(student.displayAlias || student.code || 'Reader', 64);
    var className = cleanSingleLine(o.className || student.classId || '', 96);
    var curStep = Math.max(1, Math.min(16, Math.round(Number(student.currentStep) || 1)));
    var initStep = Math.max(1, Math.min(16, Math.round(Number(student.initialStep) || curStep)));
    var gained = student.stepsGained != null ? Math.max(0, Math.round(Number(student.stepsGained) || 0)) : Math.max(0, curStep - initStep);
    var bandLabel = curStep >= 11 ? 'PowerUp Reading Pathway (Steps 11–16)' : 'Core Reading Pathway (Steps 1–10)';
    var stepLabel = 'Step ' + curStep + ' — ' + (STEP_MILESTONE_LABELS[curStep] || ('Step ' + curStep));
    var weeklyMin = Math.max(0, Math.round(Number(student.weeklyMinutes) || 0));
    var goalMin = Math.max(15, Math.min(120, Math.round(Number(student.weeklyGoalMin) || 45)));
    var usagePct = goalMin > 0 ? Math.min(100, Math.round((weeklyMin / goalMin) * 100)) : 0;
    var usageLbl = student.usageStatus === 'met' ? 'Goal met' : (student.usageStatus === 'on_track' ? 'On track' : 'Needs minutes');
    var firstTryText = student.firstTryPct != null ? (String(Math.round(Number(student.firstTryPct))) + '%') : 'Not yet logged';
    var oralText = student.latestWcpm != null
      ? (Math.round(Number(student.latestWcpm)) + ' WCPM' + (student.latestOralAccuracy != null ? (' (' + Math.round(Number(student.latestOralAccuracy)) + '% accuracy)') : ''))
      : 'Not yet logged';
    var paceW = Math.max(1, Math.min(8, Math.round(Number(o.paceWeeks) || 3)));
    var stepStats = o.stepStats || null;
    var trendSummary = (stepStats && stepStats.ready)
      ? (stepStats.label + ' (' + (stepStats.slopePerWeek >= 0 ? '+' : '') + stepStats.slopePerWeek + ' steps/wk vs target 1 step / ' + paceW + ' wk)')
      : ('Building 6-week baseline (' + ((stepStats && stepStats.count) || 0) + ' dated point(s); target 1 step / ' + paceW + ' wk)');
    var wcpmStats = o.wcpmStats || null;
    var wcpmTrendSummary = (wcpmStats && wcpmStats.ready)
      ? (' · 6-wk trend: ' + (wcpmStats.slopePerWeek >= 0 ? '+' : '') + wcpmStats.slopePerWeek + ' WCPM/wk')
      : '';

    var alerts = Array.isArray(student.needsTeacherAlerts) ? student.needsTeacherAlerts : [];
    var groupsById = Object.create(null);
    (Array.isArray(o.skillGroups) ? o.skillGroups : []).forEach(function (g) {
      if (g && g.id) groupsById[g.id] = g;
    });
    var alertsHtml = '';
    if (!alerts.length) {
      alertsHtml = '<p class="muted">No active 5-minute Direct Instruction check-in flags right now.</p>';
    } else {
      alertsHtml = '<ul>' + alerts.map(function (al) {
        var grp = (al && al.id && groupsById[al.id]) ? groupsById[al.id] : null;
        var l1 = cleanSingleLine((al && (al.l1Note || al.l1TransferNote)) || (grp && Array.isArray(grp.l1Notes) && grp.l1Notes[0]) || '', 200);
        var words = (al && al.word) ? [al.word] : ((grp && Array.isArray(grp.words)) ? grp.words : []);
        var wStr = words.length ? (' · Focus words: ' + escH(words.slice(0, 8).join(', '))) : '';
        var l1Str = l1 ? ('<br><small>L1 phonological transfer note: ' + escH(l1) + ' (try 3-min contrastive listening before intensifying tier).</small>') : '';
        return '<li><strong>Step ' + escH(al.step || curStep) + ' — ' + escH(al.skillName || al.skillCode || 'Skill check-in') + '</strong>' + wStr + l1Str + '</li>';
      }).join('\n') + '</ul>';
    }

    var minArr = Array.isArray(o.sixWeekMinutes) && o.sixWeekMinutes.length === 6 ? o.sixWeekMinutes : [null, null, null, null, null, weeklyMin];
    var stepArr = Array.isArray(o.sixWeekSteps) && o.sixWeekSteps.length === 6 ? o.sixWeekSteps : [null, null, null, null, initStep, curStep];
    var wcpmArr = Array.isArray(o.sixWeekWcpm) && o.sixWeekWcpm.length === 6 ? o.sixWeekWcpm : [null, null, null, null, null, student.latestWcpm != null ? student.latestWcpm : null];
    var wkLabels = ['W-5', 'W-4', 'W-3', 'W-2', 'W-1', 'This Week'];
    var trendRowsHtml = wkLabels.map(function (lbl, idx) {
      var mVal = minArr[idx] != null ? (String(minArr[idx]) + ' min') : '—';
      var sVal = stepArr[idx] != null ? ('Step ' + String(stepArr[idx])) : '—';
      var wVal = wcpmArr[idx] != null ? (String(wcpmArr[idx]) + ' WCPM') : '—';
      return '<tr><td>' + escH(lbl) + '</td><td>' + escH(mVal) + '</td><td>' + escH(sVal) + '</td><td>' + escH(wVal) + '</td></tr>';
    }).join('\n');

    var svgPts = [];
    for (var si = 0; si < stepArr.length; si += 1) {
      if (stepArr[si] != null && isFinite(Number(stepArr[si]))) {
        svgPts.push({ xIdx: si, label: wkLabels[si], step: Math.max(1, Math.min(16, Math.round(Number(stepArr[si])))) });
      }
    }
    if (svgPts.length < 2) {
      svgPts = [
        { xIdx: 0, label: 'Baseline', step: initStep },
        { xIdx: 5, label: 'Current', step: curStep },
      ];
    }
    var minSt = Math.max(1, Math.min.apply(null, svgPts.map(function (p) { return p.step; })) - 1);
    var maxSt = Math.min(16, Math.max.apply(null, svgPts.map(function (p) { return p.step; })) + 1);
    if (maxSt <= minSt) maxSt = Math.min(16, minSt + 2);
    var sw = 540;
    var sh = 132;
    var pL = 42;
    var pR = 24;
    var pT = 18;
    var pB = 26;
    var sx = function (idx) { return pL + (idx / 5) * (sw - pL - pR); };
    var sy = function (val) { return pT + (1 - ((val - minSt) / Math.max(1, maxSt - minSt))) * (sh - pT - pB); };
    var polyCoords = svgPts.map(function (p) { return sx(p.xIdx).toFixed(1) + ',' + sy(p.step).toFixed(1); }).join(' ');
    var xAxisLabels = svgPts.length === 2 && svgPts[0].label === 'Baseline'
      ? [
          '<text x="' + sx(0).toFixed(1) + '" y="' + (sh - 7) + '" text-anchor="middle" font-size="10" fill="#475569">Baseline</text>',
          '<text x="' + sx(5).toFixed(1) + '" y="' + (sh - 7) + '" text-anchor="middle" font-size="10" fill="#475569">Current</text>',
        ].join('')
      : wkLabels.map(function (lbl, idx) {
          return '<text x="' + sx(idx).toFixed(1) + '" y="' + (sh - 7) + '" text-anchor="middle" font-size="10" fill="#475569">' + escH(lbl) + '</text>';
        }).join('');
    var powerUpGuide = (minSt <= 10 && maxSt >= 11)
      ? '<line x1="' + pL + '" y1="' + sy(10.5).toFixed(1) + '" x2="' + (sw - pR) + '" y2="' + sy(10.5).toFixed(1) + '" stroke="#059669" stroke-width="1" stroke-dasharray="4 3" /><text x="' + (sw - pR) + '" y="' + (sy(10.5) - 3).toFixed(1) + '" text-anchor="end" font-size="9" fill="#065f46">PowerUp (S11+)</text>'
      : '';
    var circlesMarkup = svgPts.map(function (p) {
      var cx = sx(p.xIdx).toFixed(1);
      var cy = sy(p.step).toFixed(1);
      var fill = p.step >= 11 ? '#059669' : '#1e3a8a';
      return '<circle cx="' + cx + '" cy="' + cy + '" r="4.5" fill="' + fill + '" />'
        + '<text x="' + cx + '" y="' + (Number(cy) - 8).toFixed(1) + '" text-anchor="middle" font-size="10" font-weight="700" fill="#0f172a">S' + escH(p.step) + '</text>';
    }).join('');
    var svgAria = 'Six-week reading step growth sparkline for ' + code + ': Step ' + initStep + ' to Step ' + curStep;
    var sparklineSvgHtml = [
      '<svg class="iep-growth-svg" viewBox="0 0 ' + sw + ' ' + sh + '" role="img" aria-label="' + escH(svgAria) + '" xmlns="http://www.w3.org/2000/svg">',
      '<title>' + escH(svgAria) + '</title>',
      '<rect x="0" y="0" width="' + sw + '" height="' + sh + '" rx="6" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1" />',
      '<line x1="' + pL + '" y1="' + (sh - pB) + '" x2="' + (sw - pR) + '" y2="' + (sh - pB) + '" stroke="#94a3b8" stroke-width="1" />',
      '<line x1="' + pL + '" y1="' + pT + '" x2="' + pL + '" y2="' + (sh - pB) + '" stroke="#94a3b8" stroke-width="1" />',
      '<text x="' + (pL - 6) + '" y="' + (pT + 4) + '" text-anchor="end" font-size="10" fill="#475569">S' + escH(maxSt) + '</text>',
      '<text x="' + (pL - 6) + '" y="' + (sh - pB + 3) + '" text-anchor="end" font-size="10" fill="#475569">S' + escH(minSt) + '</text>',
      powerUpGuide,
      '<polyline fill="none" stroke="' + (curStep >= 11 ? '#059669' : '#1e3a8a') + '" stroke-width="2.5" stroke-linejoin="round" points="' + polyCoords + '" />',
      circlesMarkup,
      xAxisLabels,
      '</svg>',
    ].join('');

    var accommParts = [];
    if (student.untimedMode) accommParts.push('Untimed fluency enabled');
    if (student.homeLanguage && student.homeLanguage !== 'en') accommParts.push('Home-language L1 support (' + String(student.homeLanguage).toUpperCase() + ')');
    var accommRowHtml = accommParts.length
      ? ('<tr><th>IEP / Language Accommodations</th><td>' + escH(accommParts.join(' · ')) + '</td></tr>')
      : '';

    return [
      '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="referrer" content="no-referrer">',
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\'; img-src \'none\'; connect-src \'none\'; form-action \'none\'; base-uri \'none\'">',
      '<title>IEP / MTSS Reading Progress Brief — ' + escH(code) + '</title>',
      '<style>',
      '@page{size:letter;margin:12mm}',
      '*{box-sizing:border-box}',
      'body{margin:0;padding:12mm;font-family:system-ui,-apple-system,Segoe UI,Arial,sans-serif;font-size:13px;line-height:1.42;color:#0f172a;background:#fff}',
      'h1{margin:0 0 4px;font-size:1.35rem;color:#0f172a}',
      'h2{margin:12px 0 6px;font-size:1.02rem;color:#1e3a8a;border-bottom:1.5px solid #cbd5e1;padding-bottom:3px}',
      '.meta{margin:0 0 10px;color:#475569;font-size:.9rem}',
      'table{width:100%;border-collapse:collapse;margin:6px 0 10px}',
      'th,td{border:1px solid #94a3b8;padding:6px 8px;text-align:left;vertical-align:top}',
      'th{background:#f1f5f9;font-weight:700}',
      '.kv th{width:30%}',
      'ul{margin:4px 0 8px;padding-left:20px}',
      '.muted{color:#475569}',
      '.disc{margin-top:12px;padding:8px 10px;border:1px solid #cbd5e1;border-radius:6px;background:#f8fafc;font-size:.86rem;color:#334155}',
      '.iep-growth-svg{display:block;width:100%;max-width:540px;height:auto;margin:6px 0 10px}',
      '.sigs{margin-top:12px;font-size:.88rem;color:#334155}',
      '@media print{body{padding:0}}',
      '</style></head><body>',
      '<main>',
      '<h1>Individual IEP / MTSS Reading Progress Brief</h1>',
      '<p class="meta">Learner Code: <strong>' + escH(code) + '</strong>' + (className ? (' · Class: ' + escH(className)) : '') + ' · Generated: ' + escH(dateStr) + ' · ' + escH(bandLabel) + '</p>',
      '<h2>1. Current Instructional Profile</h2>',
      '<table class="kv"><tbody>',
      '<tr><th>Current Reading Step</th><td><strong>' + escH(stepLabel) + '</strong></td></tr>',
      '<tr><th>Milestone Steps Gained</th><td>+' + escH(gained) + ' step' + (gained === 1 ? '' : 's') + ' (Step ' + escH(initStep) + ' → Step ' + escH(curStep) + ')</td></tr>',
      '<tr><th>6-Week Growth Velocity</th><td>' + escH(trendSummary) + '</td></tr>',
      '<tr><th>Weekly Active Reading Time</th><td>' + escH(weeklyMin) + ' / ' + escH(goalMin) + ' min (' + escH(usagePct) + '% — ' + escH(usageLbl) + ')</td></tr>',
      '<tr><th>First-Try Accuracy</th><td>' + escH(firstTryText) + '</td></tr>',
      '<tr><th>Oral Reading Fluency (WCPM)</th><td>' + escH(oralText + wcpmTrendSummary) + '</td></tr>',
      accommRowHtml,
      '</tbody></table>',
      '<h2>2. Active 5-Minute Direct Instruction Focus &amp; L1 Transfer Notes</h2>',
      alertsHtml,
      '<h2>3. Six-Week Growth Sparkline &amp; Progress Monitoring Log</h2>',
      sparklineSvgHtml,
      '<table><thead><tr><th>Window</th><th>Active Minutes</th><th>Highest Step</th><th>Oral WCPM</th></tr></thead><tbody>',
      trendRowsHtml,
      '</tbody></table>',
      '<p class="disc"><strong>Measurement Note:</strong> Criterion-referenced classroom progress monitoring for IEP progress updates and MTSS data-team planning — not a standardized norm, course grade, or formal diagnosis. Contains pseudonymous learner code only; zero third-party network connections.</p>',
      '<p class="sigs">Educator / Specialist: ___________________________ &nbsp;&nbsp; MTSS / IEP Review Date: ______________</p>',
      '</main></body></html>',
    ].join('\n');
  }

  function formatPrincipalHuddleSummary(pkt, paceWeeks) {
    var p = pkt && typeof pkt === 'object' ? pkt : {};
    var sc = p.supportCounts || { on_pace: 0, boost_minutes: 0, targeted_5min_di: 0, specialist_checkin: 0 };
    var oral = p.oralFluencySummary || { loggedCount: 0, avgWcpm: null };
    var dateStr = String(p.generatedAt || new Date().toISOString()).slice(0, 10);
    var paceW = Math.max(1, Math.min(8, Math.round(Number(paceWeeks) || 3)));
    var lines = [
      'MTSS Principal Huddle Summary — ' + cleanSingleLine(p.schoolName || 'Building Summary', 96) + ' (' + dateStr + ')',
      '- Monitored: ' + (p.studentCount || 0) + ' learners (' + (p.coreCount || 0) + ' Core Steps 1-10 · ' + (p.readingStudioCount != null ? p.readingStudioCount : (p.powerUpCount || 0)) + ' PowerUp Steps 11-16)',
      '- Weekly Goal Met: ' + (p.usageMetPct || 0) + '% · Pace Target: 1 step / ' + paceW + ' week' + (paceW === 1 ? '' : 's'),
      '- Support Grouping: On Pace ' + (sc.on_pace || 0) + ' · Boost Minutes ' + (sc.boost_minutes || 0) + ' · 5-Min DI ' + (sc.targeted_5min_di || 0) + ' · Specialist ' + (sc.specialist_checkin || 0),
      '- Oral Fluency (WCPM): ' + (oral.loggedCount || 0) + ' logged' + (oral.avgWcpm != null ? (' · Avg ' + oral.avgWcpm + ' WCPM') : ''),
    ];
    if (Array.isArray(p.crossClassDiGroups) && p.crossClassDiGroups.length) {
      lines.push('- Top 5-Min DI Priority Groups:');
      p.crossClassDiGroups.slice(0, 5).forEach(function (g) {
        var count = g.studentCount || (Array.isArray(g.students) ? g.students.length : 0);
        lines.push('  * Step ' + g.step + ' (' + cleanSingleLine(g.skillName || g.skillCode || '', 60) + '): ' + count + ' learner(s)');
      });
    }
    if (p.l1EquityNote) lines.push('- Multilingual Equity Note: ' + cleanSingleLine(p.l1EquityNote, 200));
    lines.push('- Note: Criterion-referenced instructional monitoring — not a standardized norm or formal diagnosis.');
    return lines.join('\n');
  }

  function buildMtssExecutiveBriefHtml(pkt, stepDistribution, paceWeeks) {
    var p = pkt && typeof pkt === 'object' ? pkt : {};
    var dist = stepDistribution && typeof stepDistribution === 'object' ? stepDistribution : {};
    var sc = p.supportCounts || { on_pace: 0, boost_minutes: 0, targeted_5min_di: 0, specialist_checkin: 0 };
    var oral = p.oralFluencySummary || { loggedCount: 0, avgWcpm: null };
    var dateStr = String(p.generatedAt || new Date().toISOString()).slice(0, 10);
    var paceW = Math.max(1, Math.min(8, Math.round(Number(paceWeeks) || 3)));
    function escH(v) {
      return String(v == null ? '' : v)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }

    var schoolName = cleanSingleLine(p.schoolName || 'Building Summary', 96);
    var maxVal = 1;
    for (var sIdx = 1; sIdx <= 16; sIdx += 1) {
      maxVal = Math.max(maxVal, Number(dist[sIdx] || 0));
    }
    var barParts = [];
    for (var s = 1; s <= 16; s += 1) {
      var val = Math.max(0, Math.round(Number(dist[s] || 0)));
      var h = val > 0 ? Math.max(10, Math.round((val / maxVal) * 86)) : 4;
      var x = 20 + (s - 1) * 46;
      var y = 118 - h;
      var fill = val > 0 ? (s <= 10 ? '#3730a3' : '#059669') : '#e2e8f0';
      barParts.push(
        '<rect x="' + x + '" y="' + y + '" width="32" height="' + h + '" rx="4" fill="' + fill + '" />'
        + '<text x="' + (x + 16) + '" y="' + (y - 5) + '" text-anchor="middle" font-size="10" font-weight="700" fill="#0f172a">' + escH(val) + '</text>'
        + '<text x="' + (x + 16) + '" y="136" text-anchor="middle" font-size="10" font-weight="600" fill="' + (s <= 10 ? '#3730a3' : '#065f46') + '">S' + escH(s) + '</text>'
      );
    }
    var divX = 20 + 10 * 46 - 7;
    var svgAria = 'Building reading step distribution across Core Steps 1 to 10 and PowerUp Steps 11 to 16 for ' + schoolName;
    var stepSvgHtml = [
      '<svg class="mtss-step-svg" viewBox="0 0 776 154" role="img" aria-label="' + escH(svgAria) + '" xmlns="http://www.w3.org/2000/svg">',
      '<title>' + escH(svgAria) + '</title>',
      '<rect x="0" y="0" width="776" height="154" rx="8" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1" />',
      '<line x1="14" y1="118" x2="762" y2="118" stroke="#94a3b8" stroke-width="1.5" />',
      '<line x1="' + divX + '" y1="16" x2="' + divX + '" y2="142" stroke="#059669" stroke-width="1.2" stroke-dasharray="4 3" />',
      '<text x="20" y="16" font-size="10" font-weight="700" fill="#3730a3">Core Pathway (Steps 1–10)</text>',
      '<text x="' + (divX + 8) + '" y="16" font-size="10" font-weight="700" fill="#065f46">PowerUp Pathway (Steps 11–16)</text>',
      barParts.join(''),
      '</svg>',
    ].join('');

    var groups = Array.isArray(p.crossClassDiGroups) ? p.crossClassDiGroups : [];
    var groupsHtml = groups.length
      ? ('<ul>' + groups.map(function (g) {
          var who = (g.students || []).map(function (x) { return escH(x.displayAlias || x.code); }).join(', ');
          var cnt = g.studentCount || (g.students ? g.students.length : 0);
          var l1 = (Array.isArray(g.l1Notes) && g.l1Notes.length) ? ('<br><small>L1 transfer note: ' + escH(g.l1Notes[0]) + '</small>') : '';
          return '<li><strong>Step ' + escH(g.step) + ' — ' + escH(g.skillName || g.skillCode || '') + '</strong> (' + escH(cnt) + ' learner' + (cnt === 1 ? '' : 's') + '): ' + who + l1 + '</li>';
        }).join('\n') + '</ul>')
      : '<p class="muted">No active cross-classroom 5-minute Direct Instruction clusters flagged right now.</p>';

    return [
      '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="referrer" content="no-referrer">',
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\'; img-src \'none\'; connect-src \'none\'; form-action \'none\'; base-uri \'none\'">',
      '<title>MTSS Literacy Executive Brief — ' + escH(schoolName) + '</title>',
      '<style>',
      '@page{size:letter;margin:11mm}',
      '*{box-sizing:border-box}',
      'body{margin:0;padding:11mm;font-family:system-ui,-apple-system,Segoe UI,Arial,sans-serif;font-size:12.5px;line-height:1.42;color:#0f172a;background:#fff}',
      'h1{margin:0 0 3px;font-size:1.35rem;color:#0f172a}',
      'h2{margin:11px 0 5px;font-size:1.02rem;color:#1e3a8a;border-bottom:1.5px solid #cbd5e1;padding-bottom:3px}',
      '.meta{margin:0 0 9px;color:#475569;font-size:.88rem}',
      '.kpis{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:6px 0 10px}',
      '.kpi{border:1px solid #cbd5e1;border-radius:8px;padding:7px 10px;background:#f8fafc}',
      '.kpi-lbl{font-size:.78rem;font-weight:700;text-transform:uppercase;color:#475569}',
      '.kpi-val{font-size:.98rem;font-weight:700;color:#0f172a;margin-top:2px}',
      '.mtss-step-svg{display:block;width:100%;max-width:740px;height:auto;margin:6px 0 10px}',
      '.equity{border:1.5px solid #0f766e;border-radius:8px;padding:8px 10px;background:#f0fdfa;margin:8px 0}',
      'ul{margin:4px 0 8px;padding-left:20px}',
      '.muted{color:#475569}',
      '.disc{margin-top:10px;padding:7px 10px;border:1px solid #cbd5e1;border-radius:6px;background:#f8fafc;font-size:.84rem;color:#334155}',
      '@media print{body{padding:0}}',
      '</style></head><body>',
      '<main>',
      '<h1>Building MTSS Literacy Executive Brief — ' + escH(schoolName) + '</h1>',
      '<p class="meta">Generated ' + escH(dateStr) + ' · Local Seasonal Pace Target: 1 step every ' + escH(paceW) + ' week' + (paceW === 1 ? '' : 's') + ' · Pseudonymous learner codes only</p>',
      '<div class="kpis">',
      '<div class="kpi"><div class="kpi-lbl">Total Monitored</div><div class="kpi-val">' + escH(p.studentCount || 0) + ' learners (' + escH(p.coreCount || 0) + ' Core · ' + escH(p.readingStudioCount != null ? p.readingStudioCount : (p.powerUpCount || 0)) + ' Steps 11–16)</div></div>',
      '<div class="kpi"><div class="kpi-lbl">Weekly Goal Met</div><div class="kpi-val">' + escH(p.usageMetPct || 0) + '% of building</div></div>',
      '<div class="kpi"><div class="kpi-lbl">Support Grouping</div><div class="kpi-val">On Pace: ' + escH(sc.on_pace || 0) + ' · Boost Minutes: ' + escH(sc.boost_minutes || 0) + ' · 5-Min DI: ' + escH(sc.targeted_5min_di || 0) + ' · Specialist: ' + escH(sc.specialist_checkin || 0) + '</div></div>',
      '<div class="kpi"><div class="kpi-lbl">Oral Fluency (WCPM)</div><div class="kpi-val">' + escH(oral.loggedCount || 0) + ' logged' + (oral.avgWcpm != null ? (' · Avg ' + escH(oral.avgWcpm) + ' WCPM') : '') + '</div></div>',
      '</div>',
      '<h2>1. Building Milestone Distribution (Core Steps 1–10 &amp; PowerUp Steps 11–16)</h2>',
      stepSvgHtml,
      '<h2>2. Cross-Classroom 5-Minute DI Priority Groups</h2>',
      groupsHtml,
      '<div class="equity"><strong>Multilingual Equity Check:</strong> ' + escH(p.l1EquityNote || 'Review multilingual learners\' home-language transfer notes before changing intervention tier.') + '</div>',
      '<p class="disc">' + escH(p.disclaimer || 'Criterion-referenced MTSS data-team brief — informal instructional monitoring, not a standardized norm or formal diagnosis.') + '</p>',
      '</main></body></html>',
    ].join('\n');
  }

  var CLASS_MAILBOX_URL_RE = /^https:\/\/script\.google\.com\/(?:a\/macros\/([A-Za-z0-9.-]+)\/|macros\/)s\/[A-Za-z0-9_-]+\/exec$/;
  var MAILBOX_LITE_HONEST_MSG = 'Mailbox Lite (6-hr cache, E2EE) stays end-to-end encrypted to the packets-class.html tab where the session was opened. Save or download results from packets-class.html, then drop those JSON/CSV files into Section 2 below to inspect them completely offline.';

  function safeJsonParse(raw) {
    try {
      return JSON.parse(String(raw || ''), function (k, v) {
        return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v;
      });
    } catch (_) {
      return null;
    }
  }


  function validateClassMailboxUrl(rawUrl) {
    var u = String(rawUrl || '').trim();
    if (!u || u.length > 1024 || !CLASS_MAILBOX_URL_RE.test(u)) {
      return { ok: false, error: 'Enter a Full Class Mailbox Web App URL ending in /exec (https://script.google.com/macros/s/.../exec).' };
    }
    try {
      if (new URL(u).href !== u) {
        return { ok: false, error: 'Use a clean https://script.google.com/.../exec address.' };
      }
    } catch (_) {
      return { ok: false, error: 'Enter a valid https://script.google.com/.../exec address.' };
    }
    return { ok: true, url: u };
  }

  function diLinkForStep(step, words) {
    var s = Math.max(1, Math.min(16, Number(step) || 1));
    var info = DI_STUDIOS_BY_STEP[s] || DI_STUDIOS_BY_STEP[3];
    var uniq = [];
    (words || []).forEach(function (w) {
      var clean = cleanSingleLine(w, 40);
      if (clean && uniq.indexOf(clean) < 0 && uniq.length < 10) uniq.push(clean);
    });
    if (s > 2 && uniq.length) {
      return { href: info.href + '#words=' + encodeURIComponent(uniq.join(',')), label: info.label };
    }
    return { href: info.href, label: info.label };
  }

  function decorateSessionMeta(sessObj, extra) {
    if (!sessObj || typeof sessObj !== 'object' || Array.isArray(sessObj)) return null;
    var out = Object.assign({}, sessObj);
    if (!out.learner) {
      out.learner = cleanSingleLine(out.learnerName || (extra && extra.studentName) || (out.meta && out.meta.learner) || '', 64) || 'Reader';
    }
    if (!out.classCode && !out.classId && !out.className && extra) {
      var clsHint = cleanSingleLine(extra.classCode || extra.className || extra.classId || '', 64);
      if (clsHint) out.classCode = clsHint;
    }
    return out;
  }

  async function extractSessionsFromText(rawText, fileName, reader, meta) {
    var txt = String(rawText || '');
    if (txt.charCodeAt(0) === 0xFEFF) txt = txt.slice(1);
    var trimmed = txt.trim();
    if (!trimmed) return [];

    if (trimmed.charAt(0) === '{' || trimmed.charAt(0) === '[') {
      var parsed = safeJsonParse(trimmed);
      if (Array.isArray(parsed)) {
        return parsed.map(function (entry) { return decorateSessionMeta(entry, meta); }).filter(function (s) {
          return s && (Array.isArray(s.items) || s.kind === 'alloflow-take-home-result' || s.score);
        });
      }
      if (parsed && typeof parsed === 'object') {
        if (Array.isArray(parsed.sessions) && parsed.sessions.length) {
          return parsed.sessions.map(function (entry) { return decorateSessionMeta(entry, parsed); }).filter(Boolean);
        }
        if (parsed.takeHomeResult && typeof parsed.takeHomeResult === 'object') {
          var wrapped = decorateSessionMeta(parsed.takeHomeResult, {
            studentName: parsed.studentName || parsed.learner,
            classCode: parsed.classCode || parsed.className || (meta && meta.classCode) || '',
          });
          return wrapped ? [wrapped] : [];
        }
        if (parsed.kind === 'alloflow-take-home-result' || Array.isArray(parsed.items)) {
          var direct = decorateSessionMeta(parsed, meta);
          return direct ? [direct] : [];
        }
        if (typeof parsed.csv === 'string' || typeof parsed.text === 'string') {
          var innerTxt = typeof parsed.csv === 'string' ? parsed.csv : parsed.text;
          return extractSessionsFromText(innerTxt, fileName || parsed.name || 'submission.csv', reader, meta);
        }
      }
    }

    if (reader && typeof reader.read === 'function') {
      try {
        var r = await reader.read(txt, { name: fileName || 'submission' });
        if (r && r.ok) {
          if (Array.isArray(r.sessions) && r.sessions.length) {
            return r.sessions.map(function (s) { return decorateSessionMeta(s, meta); }).filter(Boolean);
          }
          if (r.bundle && Array.isArray(r.bundle.sessions) && r.bundle.sessions.length) {
            return r.bundle.sessions.map(function (s) { return decorateSessionMeta(s, meta); }).filter(Boolean);
          }
        }
      } catch (_) {}
    }
    return [];
  }


  function buildSampleSchoolDataset() {
    var classes = [
      { id: 'cls_rm104', school_id: 'sch_east', name: 'Room 104 — Foundational Readers', teacher_id: 't_morales', grade_band: 'Early Elementary' },
      { id: 'cls_rm208', school_id: 'sch_east', name: 'Room 208 — Word Builders', teacher_id: 't_chen', grade_band: 'Upper Elementary' },
      { id: 'cls_ms_int', school_id: 'sch_harbor', name: 'Harbor Reading Lab (Section B)', teacher_id: 't_hassan', grade_band: 'Secondary Bridge' },
    ];
    var classDashboards = {
      cls_rm104: {
        scope: 'class',
        classInfo: classes[0],
        studentCount: 5,
        usageSummary: { met: 3, onTrack: 1, needsMinutes: 1, metPct: 60 },
        skillGroups: [
          {
            id: 'step4:digraph_sh_ch', step: 4, skillCode: 'digraph_sh_ch', skillName: 'sh vs ch digraphs',
            students: [{ code: 'RiverFox4', displayAlias: 'RiverFox4' }, { code: 'CedarOwl2', displayAlias: 'CedarOwl2' }],
            words: ['ship', 'chop', 'fish', 'chin'],
            diStudioHref: appendDiHandoffHash('packets-chain-teach.html', { words: ['ship', 'chop', 'fish', 'chin'], learners: ['RiverFox4', 'CedarOwl2'], isMath: false, step: 4, from: 'console' }),
            diStudioLabel: 'Digraph Chaining DI Script',
            skillBuilderHref: 'packets-pathway.html#step=4&builder=1',
            weekPlannerHref: 'packets-week-planner.html#learners=RiverFox4%2CCedarOwl2&group=' + encodeURIComponent('Step 4 — sh vs ch digraphs') + '&studio=chain&domain=reading&words=' + encodeURIComponent('ship,chip,chop,shop'),
          },
        ],
        students: [
          { code: 'RiverFox4', displayAlias: 'RiverFox4', classId: 'cls_rm104', initialStep: 4, currentStep: 4, stepsGained: 0, weeklyMinutes: 48, weeklyGoalMin: 45, usagePct: 100, usageStatus: 'met', firstTryPct: 74, needsTeacherAlerts: [{ id: 'step4:digraph_sh_ch', step: 4, skillName: 'sh vs ch digraphs' }] },
          { code: 'CedarOwl2', displayAlias: 'CedarOwl2', classId: 'cls_rm104', initialStep: 4, currentStep: 4, stepsGained: 0, weeklyMinutes: 31, weeklyGoalMin: 45, usagePct: 69, usageStatus: 'on_track', firstTryPct: 68, needsTeacherAlerts: [{ id: 'step4:digraph_sh_ch', step: 4, skillName: 'sh vs ch digraphs' }] },
          { code: 'MapleFinch3', displayAlias: 'MapleFinch3', classId: 'cls_rm104', initialStep: 4, currentStep: 5, stepsGained: 1, weeklyMinutes: 52, weeklyGoalMin: 45, usagePct: 100, usageStatus: 'met', firstTryPct: 88, needsTeacherAlerts: [] },
          { code: 'BirchJay7', displayAlias: 'BirchJay7', classId: 'cls_rm104', initialStep: 3, currentStep: 3, stepsGained: 0, weeklyMinutes: 14, weeklyGoalMin: 45, usagePct: 31, usageStatus: 'needs_minutes', firstTryPct: 81, needsTeacherAlerts: [] },
          { code: 'LoonSong2', displayAlias: 'LoonSong2', classId: 'cls_rm104', initialStep: 5, currentStep: 6, stepsGained: 1, weeklyMinutes: 46, weeklyGoalMin: 45, usagePct: 100, usageStatus: 'met', firstTryPct: 92, needsTeacherAlerts: [] },
        ],
      },
      cls_rm208: {
        scope: 'class',
        classInfo: classes[1],
        studentCount: 4,
        usageSummary: { met: 2, onTrack: 2, needsMinutes: 0, metPct: 50 },
        skillGroups: [
          {
            id: 'step9:syllable_cle', step: 9, skillCode: 'syllable_cle', skillName: 'Consonant-le syllable split',
            students: [{ code: 'PineHawk5', displayAlias: 'PineHawk5' }, { code: 'BrookWren8', displayAlias: 'BrookWren8' }],
            words: ['candle', 'turtle', 'maple'],
            diStudioHref: appendDiHandoffHash('packets-morphology-teach.html', { words: ['candle', 'turtle', 'maple'], learners: ['PineHawk5', 'BrookWren8'], isMath: false, step: 9, from: 'console' }),
            diStudioLabel: 'Syllable Split DI Script',
            skillBuilderHref: 'packets-pathway.html#step=9&builder=1',
            weekPlannerHref: 'packets-week-planner.html#learners=PineHawk5%2CBrookWren8&group=' + encodeURIComponent('Step 9 — Consonant-le syllables') + '&studio=morphology&domain=reading&words=' + encodeURIComponent('table,candle,turtle,maple'),
          },
        ],
        students: [
          { code: 'PineHawk5', displayAlias: 'PineHawk5', classId: 'cls_rm208', currentStep: 9, weeklyMinutes: 45, weeklyGoalMin: 45, usagePct: 100, usageStatus: 'met', firstTryPct: 72, needsTeacherAlerts: [{ id: 'step9:syllable_cle', step: 9, skillName: 'Consonant-le syllable split' }] },
          { code: 'BrookWren8', displayAlias: 'BrookWren8', classId: 'cls_rm208', currentStep: 9, weeklyMinutes: 35, weeklyGoalMin: 45, usagePct: 78, usageStatus: 'on_track', firstTryPct: 76, needsTeacherAlerts: [{ id: 'step9:syllable_cle', step: 9, skillName: 'Consonant-le syllable split' }] },
          { code: 'SpruceSeal6', displayAlias: 'SpruceSeal6', classId: 'cls_rm208', currentStep: 10, weeklyMinutes: 50, weeklyGoalMin: 45, usagePct: 100, usageStatus: 'met', firstTryPct: 91, needsTeacherAlerts: [] },
          { code: 'AcornDeer1', displayAlias: 'AcornDeer1', classId: 'cls_rm208', currentStep: 7, weeklyMinutes: 28, weeklyGoalMin: 45, usagePct: 62, usageStatus: 'on_track', firstTryPct: 84, needsTeacherAlerts: [] },
        ],
      },
      cls_ms_int: {
        scope: 'class',
        classInfo: classes[2],
        studentCount: 3,
        usageSummary: { met: 2, onTrack: 1, needsMinutes: 0, metPct: 67 },
        skillGroups: [],
        students: [
          { code: 'HarborStar9', displayAlias: 'HarborStar9', classId: 'cls_ms_int', currentStep: 10, secondaryTrack: 'bridge', weeklyMinutes: 49, weeklyGoalMin: 45, usagePct: 100, usageStatus: 'met', firstTryPct: 85, needsTeacherAlerts: [] },
          { code: 'CoveGull3', displayAlias: 'CoveGull3', classId: 'cls_ms_int', currentStep: 10, secondaryTrack: 'builder', weeklyMinutes: 55, weeklyGoalMin: 45, usagePct: 100, usageStatus: 'met', firstTryPct: 89, needsTeacherAlerts: [] },
          { code: 'TideCrab4', displayAlias: 'TideCrab4', classId: 'cls_ms_int', currentStep: 8, weeklyMinutes: 30, weeklyGoalMin: 45, usagePct: 67, usageStatus: 'on_track', firstTryPct: 79, needsTeacherAlerts: [] },
        ],
      },
    };
    var schoolBoard = {
      scope: 'school',
      school: { id: 'sch_east', name: 'Eastside Elementary (Demo)' },
      classCount: 2,
      studentCount: 9,
      usageMetPct: 56,
      activeAlerts: 4,
      stepDistribution: { 1: 0, 2: 0, 3: 1, 4: 2, 5: 1, 6: 1, 7: 1, 8: 0, 9: 2, 10: 1 },
      classes: [
        { id: 'cls_rm104', name: classes[0].name, gradeBand: classes[0].grade_band, studentCount: 5, usageMetPct: 60, activeAlerts: 2 },
        { id: 'cls_rm208', name: classes[1].name, gradeBand: classes[1].grade_band, studentCount: 4, usageMetPct: 50, activeAlerts: 2 },
      ],
    };
    var districtBoard = {
      scope: 'district',
      schoolCount: 2,
      studentCount: 12,
      usageMetPct: 58,
      activeAlerts: 4,
      schools: [
        { id: 'sch_east', name: 'Eastside Elementary (Demo)', classCount: 2, studentCount: 9, usageMetPct: 56, activeAlerts: 4 },
        { id: 'sch_harbor', name: 'Harbor Middle & High (Demo)', classCount: 1, studentCount: 3, usageMetPct: 67, activeAlerts: 0 },
      ],
    };
    return { source: 'demo', domain: 'reading', classes: classes, classDashboards: classDashboards, schoolBoard: schoolBoard, districtBoard: districtBoard };
  }

  function buildSampleMathSchoolDataset() {
    var classes = [
      { id: 'cls_math_302', school_id: 'sch_east', name: 'Room 302 — Visual Math & Fractions', teacher_id: 't_patel', grade_band: 'Elementary CRA' },
      { id: 'cls_math_ms', school_id: 'sch_harbor', name: 'Harbor Algebra Bridge (Section A)', teacher_id: 't_kim', grade_band: 'Middle Bridge' },
    ];
    var classDashboards = {
      cls_math_302: {
        scope: 'class',
        domain: 'math',
        classInfo: classes[0],
        studentCount: 4,
        usageSummary: { met: 2, onTrack: 1, needsMinutes: 1, metPct: 50 },
        skillGroups: [
          {
            id: 'math_s8:fraction_compare', step: 8, skillCode: 'fraction_compare', skillName: 'Comparing & Adding Fractions Visually',
            students: [{ code: 'OakOtter6', displayAlias: 'OakOtter6' }, { code: 'FernLynx1', displayAlias: 'FernLynx1' }],
            words: ['2/3 > 3/6', '1/2 + 1/4'],
            diStudioHref: appendDiHandoffHash('packets-fraction-teach.html', { problems: ['2/3 > 3/6', '1/2 + 1/4'], learners: ['OakOtter6', 'FernLynx1'], isMath: true, step: 8, from: 'console' }),
            diStudioLabel: 'Launch 5-Min Fraction Bars DI Studio',
            skillBuilderHref: 'packets-math-pathway.html#step=8&builder=1',
            weekPlannerHref: 'packets-week-planner.html#learners=OakOtter6%2CFernLynx1&group=' + encodeURIComponent('Step 8 — Comparing & Adding Fractions') + '&studio=fractions&domain=math&problems=' + encodeURIComponent('2/3 > 3/6\n1/2 + 1/4'),
          },
        ],
        students: [
          { code: 'OakOtter6', displayAlias: 'OakOtter6', domain: 'math', classId: 'cls_math_302', initialStep: 6, currentStep: 8, weeklyMinutes: 46, weeklyGoalMin: 45, usagePct: 100, usageStatus: 'met', firstTryPct: 71, sixWeekMinutes: [32, 38, 42, 44, 45, 46], sixWeekSteps: [6, 6, 7, 7, 8, 8], sixWeekMasteryPct: [64, 68, 70, 69, 72, 71], needsTeacherAlerts: [{ id: 'math_s8:fraction_compare', step: 8, skillName: 'Comparing & Adding Fractions Visually' }] },
          { code: 'FernLynx1', displayAlias: 'FernLynx1', domain: 'math', classId: 'cls_math_302', initialStep: 6, currentStep: 8, weeklyMinutes: 34, weeklyGoalMin: 45, usagePct: 76, usageStatus: 'on_track', firstTryPct: 68, sixWeekMinutes: [24, 28, 30, 32, 36, 34], sixWeekSteps: [6, 7, 7, 7, 8, 8], sixWeekMasteryPct: [60, 63, 65, 66, 67, 68], needsTeacherAlerts: [{ id: 'math_s8:fraction_compare', step: 8, skillName: 'Comparing & Adding Fractions Visually' }] },
          { code: 'CreekFox5', displayAlias: 'CreekFox5', domain: 'math', classId: 'cls_math_302', initialStep: 3, currentStep: 6, weeklyMinutes: 50, weeklyGoalMin: 45, usagePct: 100, usageStatus: 'met', firstTryPct: 89, sixWeekMinutes: [38, 42, 45, 48, 49, 50], sixWeekSteps: [3, 4, 4, 5, 5, 6], sixWeekMasteryPct: [74, 79, 82, 85, 88, 89], needsTeacherAlerts: [] },
          { code: 'PebbleOwl9', displayAlias: 'PebbleOwl9', domain: 'math', classId: 'cls_math_302', initialStep: 3, currentStep: 4, weeklyMinutes: 16, weeklyGoalMin: 45, usagePct: 36, usageStatus: 'needs_minutes', firstTryPct: 78, sixWeekMinutes: [22, 20, 18, 15, 14, 16], sixWeekSteps: [3, 3, 3, 4, 4, 4], sixWeekMasteryPct: [70, 72, 75, 76, 77, 78], needsTeacherAlerts: [] },
        ],
      },
      cls_math_ms: {
        scope: 'class',
        domain: 'math',
        classInfo: classes[1],
        studentCount: 2,
        usageSummary: { met: 2, onTrack: 0, needsMinutes: 0, metPct: 100 },
        skillGroups: [],
        students: [
          { code: 'SummitJay3', displayAlias: 'SummitJay3', domain: 'math', classId: 'cls_math_ms', initialStep: 7, currentStep: 10, weeklyMinutes: 48, weeklyGoalMin: 45, usagePct: 100, usageStatus: 'met', firstTryPct: 86, sixWeekMinutes: [40, 42, 44, 46, 47, 48], sixWeekSteps: [7, 8, 8, 9, 9, 10], sixWeekMasteryPct: [76, 78, 81, 83, 84, 86], needsTeacherAlerts: [] },
          { code: 'DeltaWren7', displayAlias: 'DeltaWren7', domain: 'math', classId: 'cls_math_ms', initialStep: 9, currentStep: 12, weeklyMinutes: 52, weeklyGoalMin: 45, usagePct: 100, usageStatus: 'met', firstTryPct: 91, sixWeekMinutes: [45, 48, 50, 49, 51, 52], sixWeekSteps: [9, 10, 10, 11, 11, 12], sixWeekMasteryPct: [80, 83, 86, 88, 90, 91], needsTeacherAlerts: [] },
        ],
      },
    };
    Object.keys(classDashboards).forEach(function (cid) {
      (classDashboards[cid].students || []).forEach(function (st) {
        if (st.stepsGained == null) st.stepsGained = deriveStepsGained(st);
      });
    });
    var schoolBoard = {
      scope: 'school', domain: 'math',
      school: { id: 'sch_east', name: 'Eastside Elementary — Math CRA (Demo)' },
      classCount: 1, studentCount: 4, usageMetPct: 50, activeAlerts: 2,
      stepDistribution: { 1: 0, 2: 0, 3: 0, 4: 1, 5: 0, 6: 1, 7: 0, 8: 2, 9: 0, 10: 0, 11: 0, 12: 0, 13: 0, 14: 0, 15: 0, 16: 0, 17: 0 },
      classes: [{ id: 'cls_math_302', name: classes[0].name, gradeBand: classes[0].grade_band, studentCount: 4, usageMetPct: 50, activeAlerts: 2 }],
    };
    var districtBoard = {
      scope: 'district', domain: 'math',
      schoolCount: 2, studentCount: 6, usageMetPct: 67, activeAlerts: 2,
      schools: [
        { id: 'sch_east', name: 'Eastside Elementary — Math CRA (Demo)', classCount: 1, studentCount: 4, usageMetPct: 50, activeAlerts: 2 },
        { id: 'sch_harbor', name: 'Harbor Middle — Math Bridge (Demo)', classCount: 1, studentCount: 2, usageMetPct: 100, activeAlerts: 0 },
      ],
    };
    return { source: 'demo', domain: 'math', classes: classes, classDashboards: classDashboards, schoolBoard: schoolBoard, districtBoard: districtBoard };
  }

  function buildSampleCombinedSchoolDataset() {
    var readDs = buildSampleSchoolDataset();
    var mathDs = buildSampleMathSchoolDataset();
    var readFirst = readDs.classes && readDs.classes[0] ? readDs.classDashboards[readDs.classes[0].id] : null;
    var mathFirst = mathDs.classes && mathDs.classes[0] ? mathDs.classDashboards[mathDs.classes[0].id] : null;
    var readStudents = ((readFirst && readFirst.students) || []).map(function (s) {
      return Object.assign({ domain: 'reading' }, s);
    });
    var mathStudents = (mathFirst && mathFirst.students) || [];
    var combinedStudents = readStudents.concat(mathStudents);
    var combinedGroups = []
      .concat((readFirst && readFirst.skillGroups) || [])
      .concat((mathFirst && mathFirst.skillGroups) || []);
    var metCount = combinedStudents.filter(function (s) { return s.usageStatus === 'met'; }).length;
    var onTrackCount = combinedStudents.filter(function (s) { return s.usageStatus === 'on_track'; }).length;
    var needCount = combinedStudents.length - metCount - onTrackCount;
    var metPct = combinedStudents.length ? Math.round((metCount / combinedStudents.length) * 100) : 0;
    var allClsMeta = { id: 'cls_combined_east', school_id: 'sch_east', name: 'Eastside All Domains (Reading + Math)', teacher_id: 't_team', grade_band: 'K-8 MTSS Team' };
    var classes = [allClsMeta].concat(readDs.classes).concat(mathDs.classes);
    var classDashboards = Object.assign(
      {
        cls_combined_east: {
          scope: 'class',
          domain: 'combined',
          classInfo: allClsMeta,
          studentCount: combinedStudents.length,
          usageSummary: { met: metCount, onTrack: onTrackCount, needsMinutes: needCount, metPct: metPct },
          skillGroups: combinedGroups,
          students: combinedStudents,
        },
      },
      readDs.classDashboards,
      mathDs.classDashboards
    );
    var schoolBoard = {
      scope: 'school',
      domain: 'combined',
      school: { id: 'sch_east', name: 'Eastside Elementary — Reading & Math (Demo)' },
      classCount: (readDs.schoolBoard.classes || []).length + (mathDs.schoolBoard.classes || []).length,
      studentCount: (readDs.schoolBoard.studentCount || 0) + (mathDs.schoolBoard.studentCount || 0),
      usageMetPct: metPct,
      activeAlerts: combinedGroups.reduce(function (n, g) { return n + (g.students ? g.students.length : 0); }, 0),
      stepDistribution: Object.assign({}, readDs.schoolBoard.stepDistribution),
      classes: readDs.schoolBoard.classes.concat(mathDs.schoolBoard.classes),
    };
    Object.keys(mathDs.schoolBoard.stepDistribution || {}).forEach(function (k) {
      schoolBoard.stepDistribution[k] = (schoolBoard.stepDistribution[k] || 0) + (mathDs.schoolBoard.stepDistribution[k] || 0);
    });
    var districtBoard = {
      scope: 'district',
      domain: 'combined',
      schoolCount: 2,
      studentCount: readDs.districtBoard.studentCount + mathDs.districtBoard.studentCount,
      usageMetPct: Math.round(((readDs.districtBoard.usageMetPct || 0) + (mathDs.districtBoard.usageMetPct || 0)) / 2),
      activeAlerts: (readDs.districtBoard.activeAlerts || 0) + (mathDs.districtBoard.activeAlerts || 0),
      schools: readDs.districtBoard.schools.concat(mathDs.districtBoard.schools),
    };
    return { source: 'demo', domain: 'combined', classes: classes, classDashboards: classDashboards, schoolBoard: schoolBoard, districtBoard: districtBoard };
  }

  function parseCsvLineSimple(line) {
    var cells = [];
    var cur = '';
    var inQ = false;
    for (var i = 0; i < line.length; i += 1) {
      var ch = line.charAt(i);
      if (inQ) {
        if (ch === '"' && line.charAt(i + 1) === '"') { cur += '"'; i += 1; }
        else if (ch === '"') inQ = false;
        else cur += ch;
      } else if (ch === '"') {
        inQ = true;
      } else if (ch === ',') {
        cells.push(cur.trim());
        cur = '';
      } else {
        cur += ch;
      }
    }
    cells.push(cur.trim());
    return cells;
  }

  function parseSupportsKv(rawSupports) {
    var out = Object.create(null);
    if (!rawSupports) return out;
    if (typeof rawSupports === 'string') {
      rawSupports.split(/[;,]+/).forEach(function (tok) {
        var s = String(tok || '').trim();
        if (!s) return;
        var m = /^([a-z0-9_]+)\s*[:=]\s*(.+)$/i.exec(s);
        if (!m) return;
        var k = m[1].toLowerCase();
        if (k === '__proto__' || k === 'constructor' || k === 'prototype') return;
        out[k] = m[2].trim();
      });
      return out;
    }
    if (typeof rawSupports === 'object' && !Array.isArray(rawSupports)) {
      Object.keys(rawSupports).forEach(function (k) {
        var lk = String(k || '').toLowerCase();
        if (!lk || lk === '__proto__' || lk === 'constructor' || lk === 'prototype') return;
        out[lk] = rawSupports[k];
      });
    }
    return out;
  }

  function extractSessionAccommodations(obj) {
    var o = obj && typeof obj === 'object' ? obj : {};
    var prof = o.profile && typeof o.profile === 'object' ? o.profile : {};
    var acc = o.accommodations && typeof o.accommodations === 'object' ? o.accommodations : {};
    var pkt = o.packet && typeof o.packet === 'object' ? o.packet : {};
    var rawLang = cleanSingleLine(
      o.homeLanguage || prof.homeLanguage || acc.homeLanguage
      || o.language || prof.language || pkt.homeLanguage || pkt.soundBridge || '',
      16
    ).toLowerCase();
    var untimed = Boolean(
      o.untimedMode === true || o.untimed === true
      || prof.untimedMode === true || prof.untimed === true
      || acc.untimedMode === true || acc.untimed === true
      || pkt.untimedMode === true || pkt.untimed === true
    );
    var rawGoalVal = o.weeklyGoalMin != null ? o.weeklyGoalMin
      : (prof.weeklyGoalMin != null ? prof.weeklyGoalMin
        : (acc.weeklyGoalMin != null ? acc.weeklyGoalMin : pkt.weeklyGoalMin));
    var rawGoalNum = (rawGoalVal != null && rawGoalVal !== '') ? Number(rawGoalVal) : NaN;
    var goalMin = (isFinite(rawGoalNum) && rawGoalNum > 0)
      ? Math.max(15, Math.min(120, Math.round(rawGoalNum)))
      : null;
    return {
      homeLanguage: rawLang || '',
      untimedMode: untimed,
      weeklyGoalMin: goalMin,
    };
  }

  function isRawSkillName(name, skillCode, step) {
    var n = String(name || '').trim();
    if (!n) return true;
    var rawFromCode = String(skillCode || '').replace(/[_-]+/g, ' ').trim();
    if (rawFromCode && n.toLowerCase() === rawFromCode.toLowerCase()) return true;
    if (/^step\s+\d+$/i.test(n)) return true;
    if (skillCode && n === String(skillCode).trim()) return true;
    return false;
  }

  function pickRicherSkillName(existingName, incomingName, skillCode, step) {
    var ex = cleanSingleLine(existingName || '', 80);
    var inc = cleanSingleLine(incomingName || '', 80);
    if (!ex) return inc || ('Step ' + (step || 1));
    if (!inc) return ex;
    var exRaw = isRawSkillName(ex, skillCode, step);
    var incRaw = isRawSkillName(inc, skillCode, step);
    if (!exRaw && incRaw) return ex;
    if (exRaw && !incRaw) return inc;
    return ex.length >= inc.length ? ex : inc;
  }

  function parseReadingAlertMeta(it, fallbackStep, maxStep) {
    var obj = it && typeof it === 'object' ? it : {};
    var rawTag = String(obj.missed_sound || obj.missedSound || obj.target || obj.skillCode || obj.sound || obj.itemId || '').trim();
    var sm = /step[_\s-]?(\d+)/i.exec(rawTag);
    var rawStep = Number(obj.step) || (sm ? Number(sm[1]) : 0) || Number(fallbackStep) || 1;
    var maxLim = Number(maxStep) > 0 ? Math.round(Number(maxStep)) : 16;
    var stepNum = Math.max(1, Math.min(maxLim, Math.round(rawStep)));
    var explicitCode = cleanSingleLine(obj.skillCode || '', 60).replace(/^step[_\s-]?\d+[:_]?/i, '').trim();
    var strippedTag = rawTag.replace(/^step[_\s-]?\d+[:_]?/i, '').trim();
    var wordTxt = cleanSingleLine(obj.word || (Array.isArray(obj.missedWords) && obj.missedWords[0]) || '', 40);
    var skillCode = explicitCode || strippedTag || wordTxt || 'pattern';
    var explicitName = cleanSingleLine(obj.skillName || obj.milestoneName || '', 80);
    var skillName = explicitName || skillCode.replace(/[_-]+/g, ' ').trim() || ('Step ' + stepNum);
    var l1Note = cleanSingleLine(obj.l1_transfer || obj.l1TransferNote || obj.l1Note || '', 180);
    return {
      id: 'step' + stepNum + ':' + skillCode,
      step: stepNum,
      skillCode: skillCode,
      skillName: skillName,
      word: wordTxt,
      l1Note: l1Note,
    };
  }

  function parsePathwayDroppedFile(rawText, fileName) {
    var txt = String(rawText || '').replace(/^\uFEFF/, '').trim();
    if (!txt) return null;
    if (txt.charAt(0) === '{') {
      var parsed = null;
      try {
        parsed = JSON.parse(txt, function (k, v) {
          return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v;
        });
      } catch (_) { parsed = null; }
      if (!parsed || typeof parsed !== 'object') return null;
      if (parsed.kind === 'alloflow-kiosk-station-backpacks' && Array.isArray(parsed.backpacks)) {
        var bpList = [];
        parsed.backpacks.slice(0, 60).forEach(function (bp) {
          if (!bp || typeof bp !== 'object') return;
          var subBp = parsePathwayDroppedFile(JSON.stringify(bp), fileName);
          if (Array.isArray(subBp)) bpList = bpList.concat(subBp);
          else if (subBp) bpList.push(subBp);
        });
        return bpList.length ? bpList : null;
      }
      if (parsed.kind === 'alloflow-kiosk-station-bundle' && Array.isArray(parsed.sessions)) {
        var bundleDom = parsed.domain === 'math' ? 'math' : 'reading';
        var mapped = [];
        parsed.sessions.forEach(function (sess) {
          if (!sess || typeof sess !== 'object') return;
          var sub = parsePathwayDroppedFile(JSON.stringify(sess), fileName);
          if (Array.isArray(sub)) mapped = mapped.concat(sub);
          else if (sub) mapped.push(sub);
          else {
            var fbDom = sess.domain || bundleDom;
            var fbAc = extractSessionAccommodations(sess);
            mapped.push({
              domain: fbDom,
              activity: sess.activity || (fbDom === 'math' ? 'guided_math_pathway' : 'guided_reading_pathway'),
              sessionId: cleanSingleLine(sess.sessionId || '', 120),
              learner: String(sess.learner || sess.learnerCode || 'Reader1').slice(0, 40),
              currentStep: Math.max(1, Math.min(fbDom === 'math' ? 17 : 16, Number(sess.currentStep) || 1)),
              weeklyMinutes: Number(sess.weeklyMinutes) || Number(sess.summary && sess.summary.activeMinutes) || 0,
              weeklyGoalMin: fbAc.weeklyGoalMin || 45,
              homeLanguage: fbAc.homeLanguage || undefined,
              untimedMode: fbAc.untimedMode,
              finishedAt: String(sess.finishedAt || sess.finishedLocal || parsed.exportedAt || ''),
              needsTeacherAlerts: Array.isArray(sess.needsTeacherAlerts) ? sess.needsTeacherAlerts : [],
              teacherChecks: Array.isArray(sess.teacherChecks)
                ? sess.teacherChecks.map(function (c) { return normalizeTeacherCheck(c, fbDom); }).filter(Boolean)
                : [],
              items: Array.isArray(sess.items) ? sess.items : [],
              sourceFile: fileName || '',
            });
          }
        });
        return mapped.length ? mapped : null;
      }
      if (parsed.kind === 'alloflow-math-pathway-backpack') {
        var hist = Array.isArray(parsed.attemptHistory) ? parsed.attemptHistory : [];
        var mBpStep = Math.max(1, Math.min(17, Number(parsed.currentStep) || 1));
        var mBpAc = extractSessionAccommodations(parsed);
        var mBpAlerts = (Array.isArray(parsed.needsTeacherQueue) ? parsed.needsTeacherQueue : [])
          .filter(function (a) { return a && !a.resolved; })
          .map(function (a) {
            return Object.assign({}, a, normalizeAlertEvidence(a));
          });
        var mBpChecks = Array.isArray(parsed.teacherChecks)
          ? parsed.teacherChecks.map(function (c) { return normalizeTeacherCheck(c, 'math'); }).filter(Boolean)
          : [];
        var mCollapsed = [];
        var mByFirstSeq = Object.create(null);
        hist.forEach(function (row) {
          if (!row || typeof row !== 'object') return;
          var first = Number(row.firstSeq) || 0;
          var prev = first ? mByFirstSeq[first] : null;
          var supports = prev ? prev.supports.slice() : [];
          (Array.isArray(row.supports) ? row.supports : []).forEach(function (tag) {
            if (supports.indexOf(tag) < 0) supports.push(tag);
          });
          var merged = Object.assign({}, row, {
            supports: supports,
            practice: Boolean(row.practice === true || row.scored === false || (prev && prev.practice)),
            teachKind: (row.teachKind === 'needs_teacher' || (prev && prev.teachKind === 'needs_teacher')) ? 'needs_teacher' : '',
            attempts: Number(row.attemptNo) || Number(row.attempts) || (prev ? prev.attempts + 1 : 1),
          });
          if (prev) {
            merged.firstResponse = prev.firstResponse || prev.response || '';
            if (prev.phase === 'micro_lesson') merged.phase = 'micro_lesson';
            else if (prev.phase === 'guided' && (!merged.phase || merged.phase === 'standard')) merged.phase = 'guided';
            if (!merged.misconceptionCode && prev.misconceptionCode) {
              merged.misconceptionCode = prev.misconceptionCode;
              merged.misconceptionLabel = prev.misconceptionLabel || '';
              merged.misconceptionNote = prev.misconceptionNote || '';
            }
            mCollapsed[prev._pos] = merged;
            merged._pos = prev._pos;
          } else {
            merged._pos = mCollapsed.push(merged) - 1;
          }
          if (first) mByFirstSeq[first] = merged;
        });
        return {
          domain: 'math',
          activity: 'guided_math_pathway',
          learner: String(parsed.learnerCode || 'MathExplorer1').slice(0, 40),
          currentStep: mBpStep,
          weeklyMinutes: Math.round((Number(parsed.activeSeconds) || 0) / 60),
          weeklyGoalMin: mBpAc.weeklyGoalMin || 45,
          homeLanguage: mBpAc.homeLanguage || undefined,
          untimedMode: mBpAc.untimedMode,
          finishedAt: String(parsed.updatedAt || ''),
          needsTeacherAlerts: mBpAlerts,
          teacherChecks: mBpChecks,
          items: mCollapsed.map(function (h) {
            var hStep = Math.max(1, Math.min(17, Number(h.step) || mBpStep));
            var hStrand = cleanSingleLine(h.strand || h.skillCode || '', 60);
            var hPrac = Boolean(h.practice === true || h.scored === false);
            var hAttempts = Math.max(1, Number(h.attempts) || Number(h.attemptNo) || 1);
            var hasHelpSup = (Array.isArray(h.supports) ? h.supports : []).some(function (tag) {
              return tag === 'hint' || tag === 'workedExample';
            });
            var isIndep = !hPrac && !!h.correct && (!h.phase || h.phase === 'standard') && !(hAttempts > 1) && !hasHelpSup;
            var itemFirstTry = (h.firstTry != null && !hPrac && !(hAttempts > 1))
              ? Boolean(h.firstTry && h.correct && !hasHelpSup)
              : isIndep;
            return {
              activity: h.activity || 'guided_math_pathway',
              itemId: h.itemId || '',
              word: h.prompt || ('Step ' + hStep),
              target: h.target || (hStrand ? ('step_' + hStep + ':' + hStrand) : ('step_' + hStep)),
              correct: !!h.correct,
              firstTry: Boolean(itemFirstTry),
              practice: hPrac,
              scored: !hPrac,
              tries: hAttempts,
              attempts: hAttempts,
              teachKind: h.teachKind || '',
              missedSound: h.correct ? '' : (hStrand ? ('step_' + hStep + ':' + hStrand) : ''),
              misconceptionCode: h.misconceptionCode || '',
              misconceptionLabel: h.misconceptionLabel || '',
              misconceptionNote: h.misconceptionNote || '',
              firstResponse: h.firstResponse || '',
            };
          }),
          sourceFile: fileName || '',
        };
      }
      if (parsed.kind === 'alloflow-take-home-result' && parsed.player === 'alloflow-story-trail/1') {
        var stItems = Array.isArray(parsed.items) ? parsed.items : [];
        var stSubj = String((parsed.trailMeta && parsed.trailMeta.subject) || '').toLowerCase();
        if (!stSubj) {
          if ((parsed.activityTitles && parsed.activityTitles.math_rehearsal)
            || stItems.some(function (it) { return /^math_/i.test(String((it && it.activity) || '')); })) {
            stSubj = 'math';
          } else if (stItems.some(function (it) { return /vocab|context/i.test(String((it && it.activity) || '')); })) {
            stSubj = 'vocab';
          } else {
            stSubj = 'phonics';
          }
        }
        var isMathTrail = stSubj === 'math';
        var inferredTrailStep = Number(parsed.currentStep) || (isMathTrail ? 4 : (stSubj === 'vocab' ? 8 : 4));
        var stAc = extractSessionAccommodations(parsed);
        return {
          domain: isMathTrail ? 'math' : 'reading',
          activity: isMathTrail ? 'story_trail_math' : ('story_trail_' + stSubj),
          sessionId: cleanSingleLine(parsed.sessionId || '', 120),
          learner: String(parsed.learner || parsed.learnerName || 'Explorer').slice(0, 40),
          currentStep: Math.max(1, Math.min(isMathTrail ? 17 : 16, inferredTrailStep)),
          weeklyMinutes: Math.max(1, Math.round((Number(parsed.durationMs) || 60000) / 60000)),
          weeklyGoalMin: stAc.weeklyGoalMin || 45,
          homeLanguage: stAc.homeLanguage || undefined,
          untimedMode: stAc.untimedMode,
          finishedAt: String(parsed.finishedAt || parsed.finishedLocal || ''),
          needsTeacherAlerts: [],
          teacherChecks: [],
          items: stItems.map(function (it) {
            var itObj = it && typeof it === 'object' ? it : {};
            var isPrac = Boolean(itObj.practice === true || itObj.scored === false);
            var attN = Math.max(1, Number(itObj.attempts || itObj.tries || 1));
            return {
              activity: itObj.activity || 'story_trail',
              word: itObj.word || '',
              correct: !!itObj.correct,
              firstTry: isPrac ? false : ((itObj.firstTry != null) ? !!itObj.firstTry : !!(itObj.correct && attN <= 1)),
              practice: isPrac,
              scored: !isPrac,
              tries: attN,
              attempts: attN,
            };
          }),
          sourceFile: fileName || '',
        };
      }
      var isMathResultJson = parsed.kind === 'alloflow-take-home-result' && (
        parsed.domain === 'math'
        || parsed.pathwayDomain === 'math'
        || parsed.activity === 'guided_math_pathway'
        || /^manip_|^math_/i.test(String(parsed.activity || ''))
        || /guided[-_ ]math/i.test(String(parsed.lessonId || parsed.packetId || parsed.lessonTitle || ''))
        || (Array.isArray(parsed.items) && parsed.items.some(function (it) { return /^manip_|^math_|guided_math_pathway/i.test(String((it && it.activity) || '')); }))
      );
      if (isMathResultJson) {
        var rawAct = String(parsed.activity || (Array.isArray(parsed.items) && parsed.items[0] && parsed.items[0].activity) || 'guided_math_pathway');
        var actStepMap = { manip_base_ten: 2, manip_number_line: 3, manip_area_model: 5, manip_fraction_bars: 8, manip_clock: 9, manip_balance_scale: 10 };
        var mIdAndTitle = [parsed.lessonId || '', parsed.packetId || '', parsed.lessonTitle || '', parsed.title || '', fileName || ''].join(' ');
        var mStepMatch = /guided-math-pathway-step-(\d+)/i.exec(mIdAndTitle)
          || /guided-math-step-(\d+)/i.exec(mIdAndTitle)
          || /guided math step (\d+)/i.exec(mIdAndTitle);
        var explicitMathStep = Number(parsed.currentStep)
          || Number(parsed.pathwayStep)
          || (parsed.packet && Number(parsed.packet.pathwayStep))
          || (parsed.score && (parsed.score.measure === 'guided_math_pathway' || parsed.score.measure === 'guided_pathway') ? Number(parsed.score.value != null ? parsed.score.value : parsed.score.score) : 0)
          || (mStepMatch ? Number(mStepMatch[1]) : 0);
        var inferredMathMetaStep = inferMathStepFromMetadata(mIdAndTitle, rawAct);
        var inferredStep = Math.max(1, Math.min(17, explicitMathStep || inferredMathMetaStep || actStepMap[rawAct.toLowerCase()] || 1));
        var mResAlerts = (Array.isArray(parsed.needsTeacherAlerts) ? parsed.needsTeacherAlerts : []).map(function (a) {
          return a && typeof a === 'object' ? Object.assign({}, a, normalizeAlertEvidence(a)) : a;
        }).filter(Boolean);
        var mResChecks = Array.isArray(parsed.teacherChecks)
          ? parsed.teacherChecks.map(function (c) { return normalizeTeacherCheck(c, 'math'); }).filter(Boolean)
          : [];
        var mActiveMs = Number(parsed.activeMs || (parsed.activeS ? Number(parsed.activeS) * 1000 : 0) || parsed.durationMs || (parsed.durationS ? Number(parsed.durationS) * 1000 : 0) || 0);
        var mResAc = extractSessionAccommodations(parsed);
        return {
          domain: 'math',
          activity: rawAct,
          sessionId: cleanSingleLine(parsed.sessionId || '', 120),
          learner: String(parsed.learner || parsed.learnerCode || 'MathExplorer1').slice(0, 40),
          currentStep: inferredStep,
          activeMs: mActiveMs > 0 ? mActiveMs : undefined,
          weeklyMinutes: Number(parsed.weeklyMinutes) || Number(parsed.summary && parsed.summary.activeMinutes) || Math.max(1, Math.round((mActiveMs || 60000) / 60000)),
          weeklyGoalMin: mResAc.weeklyGoalMin || 45,
          homeLanguage: mResAc.homeLanguage || undefined,
          untimedMode: mResAc.untimedMode,
          finishedAt: String(parsed.finishedAt || parsed.finishedLocal || ''),
          needsTeacherAlerts: mResAlerts,
          teacherChecks: mResChecks,
          items: Array.isArray(parsed.items) ? parsed.items : [],
          sourceFile: fileName || '',
        };
      }
      if (parsed.kind === 'alloflow-reading-pathway-backpack' || parsed.kind === 'alloflow-pathway-backpack') {
        var rHist = Array.isArray(parsed.attemptHistory) ? parsed.attemptHistory : [];
        var rBpStep = Math.max(1, Math.min(16, Number(parsed.currentStep) || 1));
        var rBpAc = extractSessionAccommodations(parsed);
        var rBpAlerts = (Array.isArray(parsed.needsTeacherQueue) ? parsed.needsTeacherQueue : [])
          .filter(function (a) { return a && !a.resolved; })
          .map(function (a) {
            var meta = parseReadingAlertMeta(a, rBpStep, 16);
            return Object.assign({}, a, normalizeAlertEvidence(a), {
              id: a.id || meta.id,
              step: meta.step,
              skillCode: meta.skillCode,
              skillName: meta.skillName,
              word: meta.word,
              l1Note: meta.l1Note,
            });
          });
        var rBpChecks = Array.isArray(parsed.teacherChecks)
          ? parsed.teacherChecks.map(function (c) { return normalizeTeacherCheck(c, 'reading'); }).filter(Boolean)
          : [];
        var rActiveSec = Number(parsed.activeSeconds) || (Number(parsed.activeMinutes) ? Number(parsed.activeMinutes) * 60 : 0);
        return {
          domain: 'reading',
          activity: 'guided_reading_pathway',
          learner: String(parsed.learnerCode || parsed.learner || 'Reader1').slice(0, 40),
          currentStep: rBpStep,
          weeklyMinutes: Math.round(rActiveSec / 60),
          weeklyGoalMin: rBpAc.weeklyGoalMin || 45,
          homeLanguage: rBpAc.homeLanguage || undefined,
          untimedMode: rBpAc.untimedMode,
          finishedAt: String(parsed.updatedAt || ''),
          oralChecks: Array.isArray(parsed.oralChecks) ? parsed.oralChecks : [],
          oralClips: Array.isArray(parsed.oralClips) ? parsed.oralClips.slice(0, 3) : [],
          cerWrites: Array.isArray(parsed.cerWrites) ? parsed.cerWrites.slice(0, 20) : [],
          needsTeacherAlerts: rBpAlerts,
          teacherChecks: rBpChecks,
          items: rHist.map(function (h) {
            var hObj = h && typeof h === 'object' ? h : {};
            var hStep = Math.max(1, Math.min(16, Number(hObj.step) || rBpStep));
            var hSkill = cleanSingleLine(hObj.skillCode || '', 60);
            var hIsAlert = String(hObj.teachKind || '').toLowerCase() === 'needs_teacher' || String(hObj.activity || '').toLowerCase() === 'pathway_needs_teacher';
            var hPrac = Boolean(hObj.practice === true || hObj.scored === false);
            var hSeen = Math.max(1, Number(hObj.stepsSeen || hObj.steps_seen || 1));
            var hAtt = Math.max(1, Number(hObj.attempts || hObj.tries || hSeen));
            var hHelpLvl = Number(hObj.helpLevel || hObj.help_level || 0);
            var hStdMode = (!hObj.helpMode && !hObj.phase) || hObj.helpMode === 'standard' || hObj.phase === 'standard';
            var hFirst = hPrac
              ? false
              : (hObj.firstTry != null
                ? Boolean(hObj.firstTry && hObj.correct)
                : Boolean(hObj.correct && hStdMode && hSeen === 1 && hAtt <= 1 && !hHelpLvl));
            return {
              activity: hObj.activity || (hIsAlert ? 'pathway_needs_teacher' : 'guided_reading_pathway'),
              itemId: hObj.itemId || '',
              word: hObj.targetWord || hObj.word || '',
              correct: !!hObj.correct,
              firstTry: hFirst,
              practice: hPrac,
              scored: !hPrac,
              tries: hAtt,
              attempts: hAtt,
              steps_seen: hSeen,
              skillCode: hSkill,
              target: hObj.target || (hSkill ? ('step_' + hStep + ':' + hSkill) : ('step_' + hStep)),
              teachKind: hObj.teachKind || '',
              l1TransferNote: hObj.l1TransferNote || '',
              misconceptionCode: hObj.misconceptionCode || '',
              misconceptionLabel: hObj.misconceptionLabel || '',
              misconceptionNote: hObj.misconceptionNote || '',
            };
          }),
          sourceFile: fileName || '',
        };
      }
      var isReadingPathwayResultJson = parsed.kind === 'alloflow-take-home-result' && (
        parsed.player === 'alloflow-reading-pathway/1'
        || parsed.activity === 'guided_reading_pathway'
        || (parsed.packet && parsed.packet.measure === 'guided_pathway')
        || /guided[-_]reading[-_]pathway/i.test(String(parsed.lessonId || ''))
      );
      if (isReadingPathwayResultJson) {
        var rStepMatch = /step[-_ ](\d+)/i.exec(String(parsed.lessonId || parsed.lessonTitle || ''));
        var rStep = Number(parsed.currentStep)
          || (parsed.packet && Number(parsed.packet.pathwayStep))
          || (parsed.score && parsed.score.measure === 'guided_pathway' ? Number(parsed.score.value) : 0)
          || (rStepMatch ? Number(rStepMatch[1]) : 0)
          || 1;
        var clampedRStep = Math.max(1, Math.min(16, rStep));
        var rItems = Array.isArray(parsed.items) ? parsed.items : [];
        var rAlerts = (Array.isArray(parsed.needsTeacherAlerts) ? parsed.needsTeacherAlerts : []).map(function (a) {
          return a && typeof a === 'object' ? Object.assign({}, a, normalizeAlertEvidence(a)) : a;
        }).filter(Boolean);
        var rChecks = Array.isArray(parsed.teacherChecks)
          ? parsed.teacherChecks.map(function (c) { return normalizeTeacherCheck(c, 'reading'); }).filter(Boolean)
          : [];
        var rResAc = extractSessionAccommodations(parsed);
        rItems.forEach(function (it) {
          if (it && (it.activity === 'pathway_needs_teacher' || String(it.teachKind || it.teach_kind || '').toLowerCase() === 'needs_teacher')) {
            var meta = parseReadingAlertMeta(it, clampedRStep, 16);
            rAlerts.push(Object.assign(normalizeAlertEvidence(it), {
              id: meta.id,
              step: meta.step,
              skillCode: meta.skillCode,
              skillName: meta.skillName,
              word: meta.word,
              l1Note: meta.l1Note,
              activity: it.target || 'pathway_step',
            }));
          }
        });
        var rRawActiveMs = Number(parsed.activeMs || (parsed.activeS ? Number(parsed.activeS) * 1000 : 0) || parsed.durationMs || (parsed.durationS ? Number(parsed.durationS) * 1000 : 0) || 0);
        return {
          domain: 'reading',
          activity: 'guided_reading_pathway',
          sessionId: cleanSingleLine(parsed.sessionId || '', 120),
          learner: String(parsed.learner || parsed.learnerName || parsed.learnerCode || 'Reader1').slice(0, 40),
          currentStep: clampedRStep,
          activeMs: (!parsed.weeklyMinutes && rRawActiveMs > 0) ? rRawActiveMs : undefined,
          weeklyMinutes: Number(parsed.weeklyMinutes)
            || Number(parsed.summary && parsed.summary.activeMinutes)
            || Math.round(rRawActiveMs / 60000),
          weeklyGoalMin: rResAc.weeklyGoalMin || 45,
          homeLanguage: rResAc.homeLanguage || undefined,
          untimedMode: rResAc.untimedMode,
          finishedAt: String(parsed.finishedAt || parsed.finishedLocal || ''),
          oralChecks: Array.isArray(parsed.oralChecks) ? parsed.oralChecks : [],
          oralClips: Array.isArray(parsed.oralClips) ? parsed.oralClips.slice(0, 3) : [],
          needsTeacherAlerts: rAlerts,
          teacherChecks: rChecks,
          items: rItems.map(function (it) {
            var itObj = it && typeof it === 'object' ? it : {};
            var isPrac = Boolean(itObj.practice === true || itObj.scored === false);
            var attN = Math.max(1, Number(itObj.attempts || itObj.tries || itObj.steps_seen || 1));
            var mappedIt = {
              activity: itObj.activity || 'pathway_step',
              itemId: itObj.itemId || '',
              word: itObj.word || '',
              target: itObj.target || '',
              missedSound: itObj.missedSound || itObj.missed_sound || '',
              sound: itObj.sound || '',
              skillCode: itObj.skillCode || '',
              teachKind: itObj.teachKind || itObj.teach_kind || '',
              l1_transfer: itObj.l1_transfer || itObj.l1TransferNote || itObj.l1Note || '',
              correct: !!itObj.correct,
              firstTry: isPrac ? false : ((itObj.firstTry != null) ? !!itObj.firstTry : !!(itObj.correct && attN <= 1)),
              practice: isPrac,
              scored: !isPrac,
              tries: attN,
              attempts: attN,
            };
            if (itObj.supports != null) mappedIt.supports = itObj.supports;
            if (Array.isArray(itObj.responses)) mappedIt.responses = itObj.responses.slice(0, 4);
            if (itObj.response != null) mappedIt.response = itObj.response;
            if (itObj.answer != null) mappedIt.answer = itObj.answer;
            if (itObj.misconceptionCode) mappedIt.misconceptionCode = itObj.misconceptionCode;
            if (itObj.misconceptionLabel) mappedIt.misconceptionLabel = itObj.misconceptionLabel;
            if (itObj.misconceptionNote) mappedIt.misconceptionNote = itObj.misconceptionNote;
            if (itObj.firstResponse) mappedIt.firstResponse = itObj.firstResponse;
            if (itObj.expectedResponse) mappedIt.expectedResponse = itObj.expectedResponse;
            if (itObj.wcpm != null) mappedIt.wcpm = itObj.wcpm;
            if (itObj.accuracy_pct != null) mappedIt.accuracy_pct = itObj.accuracy_pct;
            if (itObj.accuracyPct != null) mappedIt.accuracyPct = itObj.accuracyPct;
            if (itObj.selfCorrections != null) mappedIt.selfCorrections = itObj.selfCorrections;
            if (itObj.self_corrections != null) mappedIt.self_corrections = itObj.self_corrections;
            if (itObj.untimed != null) mappedIt.untimed = Boolean(itObj.untimed);
            if (itObj.recordedAt || itObj.at) mappedIt.recordedAt = itObj.recordedAt || itObj.at;
            return mappedIt;
          }),
          sourceFile: fileName || '',
        };
      }
      return null;
    }
    var lines = txt.split(/\r?\n/).filter(Boolean);
    if (lines.length >= 2) {
      var hdr = parseCsvLineSimple(lines[0]).map(function (h) { return h.toLowerCase(); });
      var iLearner = hdr.indexOf('learner');
      var iDomain = hdr.indexOf('domain');
      var iStep = hdr.indexOf('step');
      var iAct = hdr.indexOf('activity');
      var iCorrect = hdr.indexOf('correct');
      var iFirst = hdr.indexOf('first_try');
      var iWeekly = hdr.indexOf('weekly_minutes');
      var iPrompt = hdr.indexOf('prompt');
      var iAt = hdr.indexOf('at');
      if (iLearner >= 0 && iDomain >= 0 && iStep >= 0 && iAct >= 0) {
        var rows = lines.slice(1).map(parseCsvLineSimple);
        var firstDom = String((rows[0] && rows[0][iDomain]) || '').toLowerCase();
        if (firstDom === 'math') {
          var byLearner = Object.create(null);
          var learnerOrder = [];
          rows.forEach(function (r) {
            var ln = String((r && r[iLearner]) || 'MathExplorer1').replace(/^'/, '').trim().slice(0, 40) || 'MathExplorer1';
            var lKey = ln.toLowerCase();
            if (!byLearner[lKey]) {
              byLearner[lKey] = { learner: ln, maxStep: 1, maxMin: 0, lastAt: '', items: [] };
              learnerOrder.push(lKey);
            }
            var rec = byLearner[lKey];
            var st = Number(r[iStep]) || 1;
            if (st > rec.maxStep) rec.maxStep = st;
            var wm = iWeekly >= 0 ? (Number(r[iWeekly]) || 0) : 0;
            if (wm > rec.maxMin) rec.maxMin = wm;
            if (iAt >= 0 && r[iAt]) rec.lastAt = String(r[iAt]);
            var actVal = String(r[iAct] || 'guided_math_pathway');
            if (r[iCorrect] === '1' || r[iCorrect] === '0') {
              rec.items.push({
                activity: actVal,
                word: iPrompt >= 0 ? String(r[iPrompt] || '') : ('Step ' + st),
                correct: r[iCorrect] === '1',
                firstTry: iFirst >= 0 ? (r[iFirst] === '1') : (r[iCorrect] === '1'),
              });
            }
          });
          var csvSessions = learnerOrder.map(function (lk) {
            var rec = byLearner[lk];
            return {
              domain: 'math',
              activity: 'guided_math_pathway',
              learner: rec.learner,
              currentStep: rec.maxStep,
              weeklyMinutes: rec.maxMin,
              weeklyGoalMin: 45,
              finishedAt: rec.lastAt,
              needsTeacherAlerts: [],
              items: rec.items,
              sourceFile: fileName || '',
            };
          });
          return csvSessions.length === 1 ? csvSessions[0] : (csvSessions.length > 1 ? csvSessions : null);
        }
      }
      var iFormat = hdr.indexOf('format');
      var iSid = hdr.indexOf('session_id');
      var iPktId = hdr.indexOf('packet_id');
      var iItemId = hdr.indexOf('item_id');
      var iScored = hdr.indexOf('scored');
      var iTries = hdr.indexOf('tries') >= 0 ? hdr.indexOf('tries') : hdr.indexOf('attempts');
      var iTeachKind = hdr.indexOf('teach_kind');
      var iMissedSound = hdr.indexOf('missed_sound');
      var iTarget = hdr.indexOf('target');
      var iDurS = hdr.indexOf('duration_s');
      var iActS = hdr.indexOf('active_s');
      var iTitleCol = hdr.indexOf('lesson_title') >= 0 ? hdr.indexOf('lesson_title') : hdr.indexOf('title');
      var iFin = hdr.indexOf('finished_local');
      var iWord = hdr.indexOf('word');
      if (iFormat >= 0 && iPktId >= 0 && iLearner >= 0 && iAct >= 0) {
        var parsedAllRows = lines.slice(1).map(parseCsvLineSimple);
        var summaryBySid = Object.create(null);
        var fallbackSummary = null;
        parsedAllRows.forEach(function (r) {
          if (!r || !r.length) return;
          if (String(r[0] || '').trim().toLowerCase() === '#summary') {
            var sumSid = cleanSingleLine(String(r[1] || '').replace(/^'/, ''), 120);
            var kv = Object.create(null);
            r.slice(2).forEach(function (cell) {
              var cleanC = String(cell || '').replace(/^'/, '').trim();
              var eq = cleanC.indexOf('=');
              if (eq > 0) {
                var k = cleanC.slice(0, eq).trim().toLowerCase();
                if (k && k !== '__proto__' && k !== 'constructor' && k !== 'prototype') {
                  kv[k] = cleanC.slice(eq + 1).trim();
                }
              }
            });
            if (sumSid) summaryBySid[sumSid] = kv;
            fallbackSummary = kv;
          }
        });
        var stdRows = parsedAllRows.filter(function (r) {
          return r && String(r[iFormat] || '').indexOf('alloflow-packet-result/') === 0;
        });
        var isStdMath = stdRows.length > 0 && stdRows.some(function (r) {
          var pid = String(r[iPktId] || '').toLowerCase();
          var ttl = iTitleCol >= 0 ? String(r[iTitleCol] || '').toLowerCase() : '';
          var act = String(r[iAct] || '').toLowerCase();
          var fnLow = String(fileName || '').toLowerCase();
          return pid.indexOf('guided-math-pathway') === 0
            || pid.indexOf('guided-math-step-') === 0
            || /guided math step \d+/i.test(ttl)
            || /^manip_|^math_|guided_math_pathway|^(?:data|geom|coord|ratio|balance|time|fraction|area_model|number_line|place_value)_teach$/.test(act)
            || /(?:data|geom|coord|ratio|balance|time|fraction|area-model|number-line|place-value|math)-teach/.test(pid + ' ' + ttl + ' ' + fnLow);
        });
        if (isStdMath) {
          var unguardMathCell = function (val) {
            return String(val == null ? '' : val).replace(/^'(?=[=+\-@|\t\r])/, '');
          };
          var byStd = Object.create(null);
          var stdOrder = [];
          stdRows.forEach(function (r) {
            var ln = String(r[iLearner] || 'MathExplorer1').replace(/^'/, '').trim().slice(0, 40) || 'MathExplorer1';
            var rowSid = iSid >= 0 ? cleanSingleLine(unguardMathCell(r[iSid]), 120) : '';
            var lKey = ln.toLowerCase() + (rowSid ? ('|' + rowSid) : '');
            if (!byStd[lKey]) {
              byStd[lKey] = { learner: ln, sessionId: rowSid, maxStep: 0, durS: 0, lastAt: '', title: '', packetId: '', items: [] };
              stdOrder.push(lKey);
            }
            var rec = byStd[lKey];
            if (rowSid && !rec.sessionId) rec.sessionId = rowSid;
            var pidStr = String(r[iPktId] || '');
            var ttlStr = iTitleCol >= 0 ? String(r[iTitleCol] || '') : '';
            var actStr = String(r[iAct] || 'guided_math_pathway');
            if (pidStr && !rec.packetId) rec.packetId = pidStr;
            if (ttlStr && !rec.title) rec.title = ttlStr;
            var tgtStr = iTarget >= 0 ? cleanSingleLine(unguardMathCell(r[iTarget]), 120) : '';
            var msStr = iMissedSound >= 0 ? cleanSingleLine(unguardMathCell(r[iMissedSound]), 120) : '';
            var pidM = /guided-math-pathway-step-(\d+)/i.exec(pidStr)
              || /guided-math-step-(\d+)/i.exec(pidStr)
              || /guided math step (\d+)/i.exec(ttlStr)
              || /guided-math-pathway-step-(\d+)/i.exec(String(fileName || ''))
              || /guided-math-step-(\d+)/i.exec(String(fileName || ''));
            var tgtM = /step[_\s-]?(\d+)/i.exec(tgtStr) || /step[_\s-]?(\d+)/i.exec(msStr);
            var inferredStudioStep = inferMathStepFromMetadata([pidStr, ttlStr, fileName || '', tgtStr, msStr].join(' '), actStr);
            var st = Math.max(1, Math.min(17, Number((pidM && pidM[1]) || (tgtM && tgtM[1]) || inferredStudioStep || 1) || 1));
            if (st > rec.maxStep) rec.maxStep = st;
            var ds = (iActS >= 0 && Number(r[iActS]) > 0)
              ? Number(r[iActS])
              : (iDurS >= 0 ? (Number(r[iDurS]) || 0) : 0);
            if (ds > rec.durS) rec.durS = ds;
            if (iFin >= 0 && r[iFin]) rec.lastAt = String(r[iFin]);
            var corrRaw = iCorrect >= 0 ? String(r[iCorrect] || '').trim().toLowerCase() : '';
            if (iCorrect >= 0 && (corrRaw === '1' || corrRaw === '0' || corrRaw === 'true' || corrRaw === 'false')) {
              var isOk = corrRaw === '1' || corrRaw === 'true';
              var scoredRaw = iScored >= 0 ? String(r[iScored] || '').trim().toLowerCase() : '';
              var isScored = scoredRaw === '' ? true : (scoredRaw === '1' || scoredRaw === 'true' || scoredRaw === 'yes');
              var triesVal = iTries >= 0 ? Math.max(1, Number(r[iTries]) || 1) : 1;
              var firstRaw = iFirst >= 0 ? String(r[iFirst] || '').trim().toLowerCase() : '';
              var isFirstTry = iFirst >= 0
                ? (firstRaw === '1' || firstRaw === 'true')
                : (isOk && triesVal <= 1);
              var tkVal = iTeachKind >= 0 ? cleanSingleLine(unguardMathCell(r[iTeachKind]), 40) : '';
              var itemIdVal = iItemId >= 0 ? cleanSingleLine(unguardMathCell(r[iItemId]), 100) : '';
              rec.items.push({
                activity: String(r[iAct] || 'guided_math_pathway'),
                itemId: itemIdVal,
                word: iWord >= 0 ? unguardMathCell(r[iWord]) : ('Step ' + st),
                target: tgtStr,
                missedSound: msStr,
                missed_sound: msStr,
                teachKind: tkVal,
                teach_kind: tkVal,
                correct: isOk,
                firstTry: isScored ? isFirstTry : false,
                scored: isScored,
                practice: !isScored,
                tries: triesVal,
                attempts: triesVal,
              });
            }
          });
          var stdSessions = stdOrder.map(function (lk) {
            var rec = byStd[lk];
            var sumKv = (rec.sessionId && summaryBySid[rec.sessionId]) ? summaryBySid[rec.sessionId] : fallbackSummary;
            if (sumKv && sumKv.title) {
              var sumStepM = /step\s*(\d+)/i.exec(sumKv.title);
              var sumInfSt = sumStepM ? Number(sumStepM[1]) : inferMathStepFromMetadata(sumKv.title + ' ' + rec.packetId + ' ' + (fileName || ''), '');
              if (sumInfSt > 0) {
                var sumSt = Math.max(1, Math.min(17, sumInfSt));
                if (sumSt > rec.maxStep) rec.maxStep = sumSt;
              }
            }
            var sumActS = sumKv && Number(sumKv.active_s) > 0 ? Number(sumKv.active_s) : 0;
            var effSec = sumActS > 0 ? sumActS : rec.durS;
            var resolvedStep = rec.maxStep > 0 ? rec.maxStep : 1;
            var inferredPrimaryAct = (rec.items[0] && rec.items[0].activity) || 'guided_math_pathway';
            return {
              domain: 'math',
              activity: inferredPrimaryAct,
              packetId: rec.packetId || '',
              title: rec.title || (sumKv && sumKv.title) || '',
              sessionId: rec.sessionId || '',
              learner: rec.learner,
              currentStep: resolvedStep,
              activeMs: effSec > 0 ? Math.round(effSec * 1000) : undefined,
              weeklyMinutes: Math.max(1, Math.round(effSec / 60)),
              weeklyGoalMin: 45,
              finishedAt: rec.lastAt,
              needsTeacherAlerts: [],
              items: rec.items,
              sourceFile: fileName || '',
            };
          });
          return stdSessions.length === 1 ? stdSessions[0] : (stdSessions.length > 1 ? stdSessions : null);
        }
      }
    }
    return null;
  }

  var DI_STUDIOS_BY_STEP = {
    1: { href: 'packets-make.html#teach=1', label: 'Sound Skills DI Script' },
    2: { href: 'packets-make.html#teach=1', label: 'Sound Blending DI Script' },
    3: { href: 'packets-chain-teach.html', label: 'Word Chaining DI Script' },
    4: { href: 'packets-chain-teach.html', label: 'Digraph Chaining DI Script' },
    5: { href: 'packets-chain-teach.html', label: 'Blend Chaining DI Script' },
    6: { href: 'packets-chain-teach.html', label: 'Silent-e Contrast DI Script' },
    7: { href: 'packets-spelling-teach.html', label: 'Vowel Team Spelling DI Script' },
    8: { href: 'packets-spelling-teach.html', label: 'Complex Patterns DI Script' },
    9: { href: 'packets-morphology-teach.html', label: 'Syllable Split DI Script' },
    10: { href: 'packets-morphology-teach.html', label: 'Morphology Peel DI Script' },
    11: { href: 'packets-morphology-teach.html', label: 'PowerUp Bridge DI Script' },
    12: { href: 'packets-sentence-teach.html', label: 'Academic Syntax DI Script' },
    13: { href: 'packets-morphology-teach.html', label: 'Greek Morpheme DI Script' },
    14: { href: 'packets-comprehension.html', label: 'Comprehension Craft DI Script' },
    15: { href: 'packets-sentence-teach.html', label: 'Argument & Syntax DI Script' },
    16: { href: 'packets-comprehension.html', label: 'Cross-Text Synthesis DI Script' },
  };
  var STEP_MILESTONE_LABELS = {
    1: 'Letter Sounds & Listening',
    2: 'Sound Blending & Short Vowels',
    3: 'CVC Word Chaining',
    4: 'Consonant Digraphs',
    5: 'Consonant Blends',
    6: 'Silent-e Long Vowels',
    7: 'Vowel Teams & Spelling',
    8: 'R-Controlled & Complex Patterns',
    9: 'Multisyllabic Syllable Splitting',
    10: 'Prefixes, Suffixes & Roots',
    11: 'PowerUp Morphology Bridge',
    12: 'Academic Syntax & Clauses',
    13: 'Greek & Latin Morphemes',
    14: 'Comprehension Craft',
    15: 'Argument & Evidence Syntax',
    16: 'Cross-Text Synthesis',
  };
  var MATH_STEP_MILESTONE_LABELS = {
    1: 'Make-10 & Early Number Jumps',
    2: 'Tens, Ones & Place-Value Trading',
    3: 'Open Number-Line Addition & Subtraction',
    4: 'Three-Digit Place Value & Hundreds Trading',
    5: 'Multiplication Arrays & Equal Groups',
    6: 'Partial Products & Area Models',
    7: 'Unit Fractions & Equivalent Fraction Bars',
    8: 'Comparing & Adding Fractions Visually',
    9: 'Analog Clocks, Elapsed Time & Fraction Lines',
    10: 'Balance-Scale 1- & 2-Step Equations',
    11: 'Bridge: Signed Integers on the Number Line',
    12: 'Bridge: Two-Digit Area Models & Rational Comparisons',
    13: 'Bridge: Multi-Step Equations & Inverse Operations',
    14: 'Ratios, Unit Rates & Double Number Lines',
    15: 'Coordinate Plane, Graphing & Slope',
    16: 'Geometry — Area, Angles, Volume & Pythagorean',
    17: 'Data & Statistics — Dot Plots, Mean, Median & IQR',
  };
  var CERT_I18N = {
    en: {
      dir: 'ltr',
      docTitle: 'Reading Milestone Achievement Certificates',
      eyebrow: 'READING MILESTONE CERTIFICATE',
      presentedTo: 'Awarded to',
      coreBadge: 'Core Reading Pathway · Steps 1–10',
      powerUpBadge: 'PowerUp Reading Pathway · Steps 11–16',
      stepLine: function (step, skill) { return 'Reached Step ' + step + ' — ' + skill; },
      gainedLine: function (n) { return n === 1 ? 'Celebrates +1 reading milestone step gained!' : ('Celebrates +' + n + ' reading milestone steps gained!'); },
      steadyLine: 'Celebrates steady effort and active reading growth!',
      dateLbl: 'Date',
      sigLbl: 'Educator Signature',
      footer: 'Informal classroom reading milestone award · Pseudonymous learner code · Offline printable card.',
      mathDocTitle: 'Math Milestone Achievement Certificates',
      mathEyebrow: 'MATH MILESTONE CERTIFICATE',
      mathCoreBadge: 'Core Math CRA Pathway · Steps 1–10',
      mathBridgeBadge: 'Math Bridge Pathway · Steps 11–13',
      mathSecondaryBadge: 'Secondary Math Pathway · Steps 14–17',
      mathGainedLine: function (n) { return n === 1 ? 'Celebrates +1 math milestone step gained!' : ('Celebrates +' + n + ' math milestone steps gained!'); },
      mathSteadyLine: 'Celebrates steady effort and active math growth!',
      mathFooter: 'Informal classroom math milestone award · Pseudonymous learner code · Offline printable card.',
      combinedDocTitle: 'Reading & Math Milestone Achievement Certificates',
      combinedEyebrow: 'READING & MATH MILESTONE CERTIFICATE',
      combinedBadge: 'Reading & Math Pathways · Whole-Child Milestone',
      combinedStepLine: function (rS, rSk, mS, mSk) { return 'Reading Step ' + rS + ' — ' + rSk + ' · Math Step ' + mS + ' — ' + mSk; },
      combinedGainedLine: function (n) { return n === 1 ? 'Celebrates +1 reading & math milestone step gained!' : ('Celebrates +' + n + ' reading & math milestone steps gained!'); },
      combinedSteadyLine: 'Celebrates steady effort and active reading & math growth!',
      combinedFooter: 'Informal classroom reading & math milestone award · Pseudonymous learner code · Offline printable card.',
    },
    es: {
      dir: 'ltr',
      docTitle: 'Certificados de Logro en Lectura',
      eyebrow: 'CERTIFICADO DE LOGRO EN LECTURA',
      presentedTo: 'Otorgado a',
      coreBadge: 'Ruta Base de Lectura · Pasos 1–10',
      powerUpBadge: 'Ruta PowerUp de Lectura · Pasos 11–16',
      stepLine: function (step, skill) { return 'Alcanzó el Paso ' + step + ' — ' + skill; },
      gainedLine: function (n) { return n === 1 ? '¡Celebra +1 paso de lectura alcanzado!' : ('¡Celebra +' + n + ' pasos de lectura alcanzados!'); },
      steadyLine: '¡Celebra el esfuerzo constante y el progreso en lectura!',
      dateLbl: 'Fecha',
      sigLbl: 'Firma del docente',
      footer: 'Reconocimiento informal de lectura en clase · Código seudónimo · Tarjeta imprimible sin conexión.',
      mathDocTitle: 'Certificados de Logro en Matemáticas',
      mathEyebrow: 'CERTIFICADO DE LOGRO EN MATEMÁTICAS',
      mathCoreBadge: 'Ruta Base de Matemáticas CRA · Pasos 1–10',
      mathBridgeBadge: 'Ruta Puente de Matemáticas · Pasos 11–13',
      mathSecondaryBadge: 'Ruta Secundaria de Matemáticas · Pasos 14–17',
      mathGainedLine: function (n) { return n === 1 ? '¡Celebra +1 paso de matemáticas alcanzado!' : ('¡Celebra +' + n + ' pasos de matemáticas alcanzados!'); },
      mathSteadyLine: '¡Celebra el esfuerzo constante y el progreso en matemáticas!',
      mathFooter: 'Reconocimiento informal de matemáticas en clase · Código seudónimo · Tarjeta imprimible sin conexión.',
      combinedDocTitle: 'Certificados de Logro en Lectura y Matemáticas',
      combinedEyebrow: 'CERTIFICADO DE LOGRO EN LECTURA Y MATEMÁTICAS',
      combinedBadge: 'Rutas de Lectura y Matemáticas · Logro Integral',
      combinedStepLine: function (rS, rSk, mS, mSk) { return 'Lectura Paso ' + rS + ' — ' + rSk + ' · Matemáticas Paso ' + mS + ' — ' + mSk; },
      combinedGainedLine: function (n) { return n === 1 ? '¡Celebra +1 paso de logro alcanzado!' : ('¡Celebra +' + n + ' pasos de logro alcanzados!'); },
      combinedSteadyLine: '¡Celebra el esfuerzo constante en lectura y matemáticas!',
      combinedFooter: 'Reconocimiento informal de lectura y matemáticas en clase · Código seudónimo · Tarjeta imprimible sin conexión.',
    },
    fr: {
      dir: 'ltr',
      docTitle: 'Certificats de réussite en lecture',
      eyebrow: 'CERTIFICAT DE RÉUSSITE EN LECTURE',
      presentedTo: 'Décerné à',
      coreBadge: 'Parcours fondamental · Étapes 1–10',
      powerUpBadge: 'Parcours PowerUp · Étapes 11–16',
      stepLine: function (step, skill) { return 'A atteint l\'étape ' + step + ' — ' + skill; },
      gainedLine: function (n) { return n === 1 ? 'Célèbre +1 étape de lecture franchie !' : ('Célèbre +' + n + ' étapes de lecture franchies !'); },
      steadyLine: 'Célèbre un effort régulier et des progrès constants en lecture !',
      dateLbl: 'Date',
      sigLbl: 'Signature de l\'enseignant(e)',
      footer: 'Félicitations informelles de lecture en classe · Code pseudonyme · Carte imprimable hors ligne.',
      mathDocTitle: 'Certificats de réussite en mathématiques',
      mathEyebrow: 'CERTIFICAT DE RÉUSSITE EN MATHÉMATIQUES',
      mathCoreBadge: 'Parcours fondamental Math CRA · Étapes 1–10',
      mathBridgeBadge: 'Parcours Passerelle Math · Étapes 11–13',
      mathSecondaryBadge: 'Parcours Secondaire Math · Étapes 14–17',
      mathGainedLine: function (n) { return n === 1 ? 'Célèbre +1 étape de mathématiques franchie !' : ('Célèbre +' + n + ' étapes de mathématiques franchies !'); },
      mathSteadyLine: 'Célèbre un effort régulier et des progrès constants en mathématiques !',
      mathFooter: 'Félicitations informelles de mathématiques en classe · Code pseudonyme · Carte imprimable hors ligne.',
      combinedDocTitle: 'Certificats de réussite en lecture et mathématiques',
      combinedEyebrow: 'CERTIFICAT DE RÉUSSITE EN LECTURE ET MATHÉMATIQUES',
      combinedBadge: 'Parcours Lecture et Mathématiques · Étape globale',
      combinedStepLine: function (rS, rSk, mS, mSk) { return 'Lecture Étape ' + rS + ' — ' + rSk + ' · Math Étape ' + mS + ' — ' + mSk; },
      combinedGainedLine: function (n) { return n === 1 ? 'Célèbre +1 étape de progression franchie !' : ('Célèbre +' + n + ' étapes de progression franchies !'); },
      combinedSteadyLine: 'Célèbre des progrès constants en lecture et mathématiques !',
      combinedFooter: 'Félicitations informelles en classe · Code pseudonyme · Carte imprimable hors ligne.',
    },
    zh: {
      dir: 'ltr',
      docTitle: '阅读里程碑成就证书',
      eyebrow: '阅读里程碑成就证书',
      presentedTo: '特此表彰',
      coreBadge: '基础阅读路径 · 第 1–10 阶',
      powerUpBadge: 'PowerUp 进阶阅读 · 第 11–16 阶',
      stepLine: function (step, skill) { return '达到第 ' + step + ' 阶 — ' + skill; },
      gainedLine: function (n) { return '祝贺阅读能力提升 +' + n + ' 阶！'; },
      steadyLine: '祝贺持续努力与稳步阅读成长！',
      dateLbl: '日期',
      sigLbl: '教师签名',
      footer: '课堂非正式阅读进步表彰 · 化名学习编号 · 离线可打印奖状。',
      mathDocTitle: '数学里程碑成就证书',
      mathEyebrow: '数学里程碑成就证书',
      mathCoreBadge: '基础数学 CRA 路径 · 第 1–10 阶',
      mathBridgeBadge: '数学进阶衔接路径 · 第 11–13 阶',
      mathSecondaryBadge: '中学数学路径 · 第 14–17 阶',
      mathGainedLine: function (n) { return '祝贺数学能力提升 +' + n + ' 阶！'; },
      mathSteadyLine: '祝贺持续努力与稳步数学成长！',
      mathFooter: '课堂非正式数学进步表彰 · 化名学习编号 · 离线可打印奖状。',
      combinedDocTitle: '阅读与数学里程碑成就证书',
      combinedEyebrow: '阅读与数学里程碑成就证书',
      combinedBadge: '阅读与数学综合路径 · 全面成长',
      combinedStepLine: function (rS, rSk, mS, mSk) { return '阅读第 ' + rS + ' 阶 — ' + rSk + ' · 数学第 ' + mS + ' 阶 — ' + mSk; },
      combinedGainedLine: function (n) { return '祝贺阅读与数学累计提升 +' + n + ' 阶！'; },
      combinedSteadyLine: '祝贺阅读与数学的持续努力与稳步成长！',
      combinedFooter: '课堂非正式综合进步表彰 · 化名学习编号 · 离线可打印奖状。',
    },
    ar: {
      dir: 'rtl',
      docTitle: 'شهادات إنجاز مراحل القراءة',
      eyebrow: 'شهادة إنجاز في القراءة',
      presentedTo: 'تُمنح إلى',
      coreBadge: 'المسار الأساسي للقراءة · الخطوات 1–10',
      powerUpBadge: 'مسار PowerUp المتقدم · الخطوات 11–16',
      stepLine: function (step, skill) { return 'بلغ الخطوة ' + step + ' — ' + skill; },
      gainedLine: function (n) { return 'احتفاءً بتقدّم +' + n + ' خطوة في مسار القراءة!'; },
      steadyLine: 'احتفاءً بالجهد المستمر والتقدّم النشط في القراءة!',
      dateLbl: 'التاريخ',
      sigLbl: 'توقيع المعلم',
      footer: 'شهادة تشجيعية غير رسمية للقراءة الصفية · رمز طالب مستعار · بطاقة قابلة للطباعة دون اتصال.',
      mathDocTitle: 'شهادات إنجاز مراحل الرياضيات',
      mathEyebrow: 'شهادة إنجاز في الرياضيات',
      mathCoreBadge: 'المسار الأساسي للرياضيات CRA · الخطوات 1–10',
      mathBridgeBadge: 'المسار الانتقالي للرياضيات · الخطوات 11–13',
      mathSecondaryBadge: 'المسار الثانوي للرياضيات · الخطوات 14–17',
      mathGainedLine: function (n) { return 'احتفاءً بتقدّم +' + n + ' خطوة في مسار الرياضيات!'; },
      mathSteadyLine: 'احتفاءً بالجهد المستمر والتقدّم النشط في الرياضيات!',
      mathFooter: 'شهادة تشجيعية غير رسمية للرياضيات الصفية · رمز طالب مستعار · بطاقة قابلة للطباعة دون اتصال.',
      combinedDocTitle: 'شهادات إنجاز القراءة والرياضيات',
      combinedEyebrow: 'شهادة إنجاز في القراءة والرياضيات',
      combinedBadge: 'مسارا القراءة والرياضيات · إنجاز شامل',
      combinedStepLine: function (rS, rSk, mS, mSk) { return 'القراءة الخطوة ' + rS + ' — ' + rSk + ' · الرياضيات الخطوة ' + mS + ' — ' + mSk; },
      combinedGainedLine: function (n) { return 'احتفاءً بتقدّم +' + n + ' خطوة في القراءة والرياضيات!'; },
      combinedSteadyLine: 'احتفاءً بالجهد المستمر في القراءة والرياضيات!',
      combinedFooter: 'شهادة تشجيعية غير رسمية في الصف · رمز طالب مستعار · بطاقة قابلة للطباعة دون اتصال.',
    },
    vi: {
      dir: 'ltr',
      docTitle: 'Giấy khen cột mốc đọc hiểu',
      eyebrow: 'GIẤY KHEN CỘT MỐC ĐỌC',
      presentedTo: 'Trao tặng cho',
      coreBadge: 'Lộ trình đọc nền tảng · Bước 1–10',
      powerUpBadge: 'Lộ trình đọc PowerUp · Bước 11–16',
      stepLine: function (step, skill) { return 'Đã đạt Bước ' + step + ' — ' + skill; },
      gainedLine: function (n) { return 'Chúc mừng đã tiến thêm +' + n + ' bước đọc!'; },
      steadyLine: 'Chúc mừng sự nỗ lực bền bỉ và tiến bộ đọc hiểu!',
      dateLbl: 'Ngày',
      sigLbl: 'Chữ ký giáo viên',
      footer: 'Ghi nhận khích lệ đọc trên lớp · Mã học sinh ẩn danh · Thẻ in ngoại tuyến.',
      mathDocTitle: 'Giấy khen cột mốc toán học',
      mathEyebrow: 'GIẤY KHEN CỘT MỐC TOÁN HỌC',
      mathCoreBadge: 'Lộ trình Toán CRA nền tảng · Bước 1–10',
      mathBridgeBadge: 'Lộ trình Toán chuyển tiếp · Bước 11–13',
      mathSecondaryBadge: 'Lộ trình Toán trung học · Bước 14–17',
      mathGainedLine: function (n) { return 'Chúc mừng đã tiến thêm +' + n + ' bước toán học!'; },
      mathSteadyLine: 'Chúc mừng sự nỗ lực bền bỉ và tiến bộ toán học!',
      mathFooter: 'Ghi nhận khích lệ toán học trên lớp · Mã học sinh ẩn danh · Thẻ in ngoại tuyến.',
      combinedDocTitle: 'Giấy khen cột mốc Đọc & Toán',
      combinedEyebrow: 'GIẤY KHEN CỘT MỐC ĐỌC & TOÁN',
      combinedBadge: 'Lộ trình Đọc & Toán · Cột mốc toàn diện',
      combinedStepLine: function (rS, rSk, mS, mSk) { return 'Đọc Bước ' + rS + ' — ' + rSk + ' · Toán Bước ' + mS + ' — ' + mSk; },
      combinedGainedLine: function (n) { return 'Chúc mừng đã tiến thêm +' + n + ' bước Đọc & Toán!'; },
      combinedSteadyLine: 'Chúc mừng sự tiến bộ đều đặn ở cả Đọc và Toán!',
      combinedFooter: 'Ghi nhận khích lệ trên lớp · Mã học sinh ẩn danh · Thẻ in ngoại tuyến.',
    },
    pt: {
      dir: 'ltr',
      docTitle: 'Certificados de Conquista em Leitura',
      eyebrow: 'CERTIFICADO DE CONQUISTA EM LEITURA',
      presentedTo: 'Concedido a',
      coreBadge: 'Trilha Base de Leitura · Etapas 1–10',
      powerUpBadge: 'Trilha PowerUp de Leitura · Etapas 11–16',
      stepLine: function (step, skill) { return 'Alcançou a Etapa ' + step + ' — ' + skill; },
      gainedLine: function (n) { return n === 1 ? 'Comemora +1 etapa de leitura conquistada!' : ('Comemora +' + n + ' etapas de leitura conquistadas!'); },
      steadyLine: 'Comemora o esforço constante e o progresso na leitura!',
      dateLbl: 'Data',
      sigLbl: 'Assinatura do(a) professor(a)',
      footer: 'Reconhecimento informal de leitura em sala · Código pseudônimo · Cartão imprimível offline.',
      mathDocTitle: 'Certificados de Conquista em Matemática',
      mathEyebrow: 'CERTIFICADO DE CONQUISTA EM MATEMÁTICA',
      mathCoreBadge: 'Trilha Base de Matemática CRA · Etapas 1–10',
      mathBridgeBadge: 'Trilha Ponte de Matemática · Etapas 11–13',
      mathSecondaryBadge: 'Trilha Secundária de Matemática · Etapas 14–17',
      mathGainedLine: function (n) { return n === 1 ? 'Comemora +1 etapa de matemática conquistada!' : ('Comemora +' + n + ' etapas de matemática conquistadas!'); },
      mathSteadyLine: 'Comemora o esforço constante e o progresso na matemática!',
      mathFooter: 'Reconhecimento informal de matemática em sala · Código pseudônimo · Cartão imprimível offline.',
      combinedDocTitle: 'Certificados de Conquista em Leitura e Matemática',
      combinedEyebrow: 'CERTIFICADO DE CONQUISTA EM LEITURA E MATEMÁTICA',
      combinedBadge: 'Trilhas de Leitura e Matemática · Conquista Integral',
      combinedStepLine: function (rS, rSk, mS, mSk) { return 'Leitura Etapa ' + rS + ' — ' + rSk + ' · Matemática Etapa ' + mS + ' — ' + mSk; },
      combinedGainedLine: function (n) { return n === 1 ? 'Comemora +1 etapa conquistada!' : ('Comemora +' + n + ' etapas conquistadas!'); },
      combinedSteadyLine: 'Comemora o esforço constante em leitura e matemática!',
      combinedFooter: 'Reconhecimento informal em sala · Código pseudônimo · Cartão imprimível offline.',
    },
  };

  function normalizeCertLang(raw) {
    var code = String(raw || 'en').trim().toLowerCase();
    return Object.prototype.hasOwnProperty.call(CERT_I18N, code) ? code : 'en';
  }

  function buildMilestoneCertificatesDocument(studentsList, opts) {
    var lang = normalizeCertLang(opts && opts.lang);
    var i18n = CERT_I18N[lang];
    var dateStr = String((opts && opts.date) || new Date().toISOString().slice(0, 10));
    var className = cleanSingleLine((opts && opts.className) || '', 96);
    var defaultDom = (opts && (opts.domain === 'math' || opts.domain === 'combined' || opts.domain === 'reading')) ? opts.domain : '';
    function escH(v) {
      return String(v == null ? '' : v)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }
    var list = Array.isArray(studentsList) ? studentsList.filter(Boolean) : [];
    var seenDomains = Object.create(null);
    var cards = list.map(function (st) {
      var stDom = (st.domain === 'math' || st.domain === 'combined' || st.domain === 'reading')
        ? st.domain
        : (defaultDom || 'reading');
      seenDomains[stDom] = true;
      var gained = deriveStepsGained(st);
      var eyebrowText = i18n.eyebrow;
      var badgeText = i18n.coreBadge;
      var badgeCls = 'cert-badge is-core';
      var stepLineText = '';
      var celebLine = '';
      var footText = i18n.footer;
      if (stDom === 'math') {
        var mStep = Math.max(1, Math.min(17, Math.round(Number(st.mathStep || st.currentStep || st.step) || 1)));
        var mSkill = MATH_STEP_MILESTONE_LABELS[mStep] || ('Step ' + mStep);
        eyebrowText = i18n.mathEyebrow;
        badgeText = mStep >= 14 ? i18n.mathSecondaryBadge : (mStep >= 11 ? i18n.mathBridgeBadge : i18n.mathCoreBadge);
        badgeCls = mStep >= 11 ? 'cert-badge is-powerup' : 'cert-badge is-core';
        stepLineText = i18n.stepLine(mStep, mSkill);
        celebLine = gained > 0 ? i18n.mathGainedLine(gained) : i18n.mathSteadyLine;
        footText = i18n.mathFooter;
      } else if (stDom === 'combined') {
        var rStepC = Math.max(1, Math.min(16, Math.round(Number(st.readingStep || st.currentStep || st.step) || 1)));
        var mStepC = Math.max(1, Math.min(17, Math.round(Number(st.mathStep || st.currentStep || st.step) || 1)));
        var rSkillC = STEP_MILESTONE_LABELS[rStepC] || ('Step ' + rStepC);
        var mSkillC = MATH_STEP_MILESTONE_LABELS[mStepC] || ('Step ' + mStepC);
        eyebrowText = i18n.combinedEyebrow;
        badgeText = i18n.combinedBadge;
        badgeCls = (rStepC >= 11 || mStepC >= 11) ? 'cert-badge is-powerup' : 'cert-badge is-core';
        stepLineText = i18n.combinedStepLine(rStepC, rSkillC, mStepC, mSkillC);
        celebLine = gained > 0 ? i18n.combinedGainedLine(gained) : i18n.combinedSteadyLine;
        footText = i18n.combinedFooter;
      } else {
        var curStep = Math.max(1, Math.min(16, Math.round(Number(st.readingStep || st.currentStep || st.step) || 1)));
        var isPowerUp = curStep >= 11;
        var skill = STEP_MILESTONE_LABELS[curStep] || ('Step ' + curStep);
        badgeText = isPowerUp ? i18n.powerUpBadge : i18n.coreBadge;
        badgeCls = isPowerUp ? 'cert-badge is-powerup' : 'cert-badge is-core';
        stepLineText = i18n.stepLine(curStep, skill);
        celebLine = gained > 0 ? i18n.gainedLine(gained) : i18n.steadyLine;
      }
      var learnerName = cleanSingleLine(st.displayAlias || st.code || 'Learner', 64);
      var classLine = className ? ('<div class="cert-class"><bdi>' + escH(className) + '</bdi></div>') : '';
      return [
        '<article class="cert-card" data-cert-student="' + escH(st.code || learnerName) + '" data-cert-domain="' + escH(stDom) + '">',
        '<div class="cert-frame">',
        '<div class="cert-inner">',
        '<div class="cert-eyebrow">' + escH(eyebrowText) + '</div>',
        '<div class="' + badgeCls + '">' + escH(badgeText) + '</div>',
        '<p class="cert-label">' + escH(i18n.presentedTo) + '</p>',
        '<h1 class="cert-name"><bdi>' + escH(learnerName) + '</bdi></h1>',
        classLine,
        '<p class="cert-step">' + escH(stepLineText) + '</p>',
        '<p class="cert-celeb">' + escH(celebLine) + '</p>',
        '<div class="cert-sigs">',
        '<div class="cert-sig"><div class="cert-sig-val">' + escH(dateStr) + '</div><div class="cert-sig-line">' + escH(i18n.dateLbl) + '</div></div>',
        '<div class="cert-sig"><div class="cert-sig-val">&nbsp;</div><div class="cert-sig-line">' + escH(i18n.sigLbl) + '</div></div>',
        '</div>',
        '<footer class="cert-foot">' + escH(footText) + '</footer>',
        '</div></div></article>',
      ].join('\n');
    }).join('\n');

    var hasMathCert = Boolean(seenDomains.math || defaultDom === 'math');
    var hasReadCert = Boolean(seenDomains.reading || defaultDom === 'reading');
    var hasCombCert = Boolean(seenDomains.combined || defaultDom === 'combined' || (hasMathCert && hasReadCert));
    var resolvedDocTitle = hasCombCert ? i18n.combinedDocTitle : (hasMathCert && !hasReadCert ? i18n.mathDocTitle : i18n.docTitle);

    return [
      '<!doctype html><html lang="' + lang + '" dir="' + i18n.dir + '"><head><meta charset="utf-8"><meta name="referrer" content="no-referrer">',
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; connect-src \'none\'; form-action \'none\'; base-uri \'none\'">',
      '<title>' + escH(resolvedDocTitle) + '</title>',
      '<style>',
      '@page{size:landscape;margin:10mm}',
      '*{box-sizing:border-box}',
      'body{margin:0;padding:1rem;font-family:Georgia,"Times New Roman",serif;background:#f8fafc;color:#0f172a}',
      '.cert-card{max-width:960px;margin:0 auto 1.5rem;background:#ffffff;page-break-after:always;break-after:page}',
      '.cert-card:last-child{page-break-after:auto;break-after:auto;margin-bottom:0}',
      '.cert-frame{border:6px solid #1e3a8a;border-radius:14px;padding:10px;background:#fffdf7}',
      '.cert-inner{border:2.5px dashed #d97706;border-radius:8px;padding:2rem 2.5rem;text-align:center}',
      '.cert-eyebrow{font-family:system-ui,-apple-system,sans-serif;font-size:.85rem;font-weight:700;letter-spacing:.14em;color:#b45309;margin-bottom:.75rem}',
      '.cert-badge{display:inline-block;font-family:system-ui,-apple-system,sans-serif;font-size:.9rem;font-weight:700;padding:.35rem 1rem;border-radius:999px;margin-bottom:1.1rem}',
      '.cert-badge.is-core{background:#e0e7ff;color:#1e3a8a;border:1px solid #818cf8}',
      '.cert-badge.is-powerup{background:#d1fae5;color:#065f46;border:1px solid #34d399}',
      '.cert-label{font-size:1.05rem;color:#475569;margin:.25rem 0}',
      '.cert-name{font-size:2.45rem;margin:.35rem 0 .4rem;color:#0f172a;letter-spacing:.02em}',
      '.cert-class{font-family:system-ui,-apple-system,sans-serif;font-size:.95rem;color:#475569;margin-bottom:.75rem}',
      '.cert-step{font-family:system-ui,-apple-system,sans-serif;font-size:1.25rem;font-weight:700;color:#1e3a8a;margin:.75rem 0 .35rem}',
      '.cert-celeb{font-size:1.1rem;color:#0f766e;margin:.25rem 0 1.75rem}',
      '.cert-sigs{display:flex;justify-content:space-around;gap:2.5rem;margin:1.75rem auto 1.25rem;max-width:680px}',
      '.cert-sig{flex:1;min-width:180px}',
      '.cert-sig-val{font-family:system-ui,-apple-system,sans-serif;font-size:1rem;min-height:1.4rem;color:#0f172a}',
      '.cert-sig-line{border-top:1.5px solid #475569;padding-top:.35rem;font-family:system-ui,-apple-system,sans-serif;font-size:.85rem;color:#475569}',
      '.cert-foot{font-family:system-ui,-apple-system,sans-serif;font-size:.78rem;color:#64748b;margin-top:1rem}',
      '@media print{body{padding:0;background:#ffffff}.cert-card{max-width:none;margin:0}}',
      '</style></head><body>',
      cards,
      '</body></html>',
    ].join('\n');
  }

  function buildStudentIepBriefHtml(st, opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var student = st && typeof st === 'object' ? st : {};
    function escH(v) {
      return String(v == null ? '' : v)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }
    var dom = (student.domain === 'math' || student.domain === 'combined' || student.domain === 'reading')
      ? student.domain
      : ((o.domain === 'math' || o.domain === 'combined') ? o.domain : 'reading');
    var isMath = dom === 'math';
    var isCombined = dom === 'combined';
    var maxStepLimit = isMath || isCombined ? 17 : 16;
    var dateStr = String(o.date || new Date().toISOString().slice(0, 10));
    var code = cleanSingleLine(student.displayAlias || student.code || 'Learner', 64);
    var className = cleanSingleLine(o.className || student.classId || '', 96);
    var rRawStep = student.readingStep != null ? student.readingStep : (!isMath ? student.currentStep : null);
    var mRawStep = student.mathStep != null ? student.mathStep : (isMath ? student.currentStep : null);
    var rUnplaced = Boolean(student.unplaced === true && isUnplacedStepValue(rRawStep)) || isUnplacedStepValue(rRawStep);
    var mUnplaced = Boolean(student.unplaced === true && isUnplacedStepValue(mRawStep)) || isUnplacedStepValue(mRawStep);
    var isDay1Unplaced = isCombined
      ? (rUnplaced && mUnplaced)
      : (isMath ? mUnplaced : rUnplaced);
    var curStep = isDay1Unplaced
      ? null
      : Math.max(1, Math.min(maxStepLimit, Math.round(Number(student.currentStep != null && !isUnplacedStepValue(student.currentStep) ? student.currentStep : (isMath ? mRawStep : rRawStep)) || 1)));
    var initStep = isDay1Unplaced
      ? null
      : Math.max(1, Math.min(maxStepLimit, Math.round(Number(!isUnplacedStepValue(student.initialStep) ? student.initialStep : curStep) || curStep || 1)));
    var gained = isDay1Unplaced ? 0 : deriveStepsGained(student);
    var rStepVal = rUnplaced ? null : Math.max(1, Math.min(16, Math.round(Number(rRawStep))));
    var mStepVal = mUnplaced ? null : Math.max(1, Math.min(17, Math.round(Number(mRawStep))));

    var titlePrefix = isMath
      ? 'IEP / MTSS Math Progress Brief'
      : (isCombined ? 'IEP / MTSS Reading & Math Progress Brief' : 'IEP / MTSS Reading Progress Brief');
    var h1Text = isMath
      ? 'Individual IEP / MTSS Math Progress Brief'
      : (isCombined ? 'Individual IEP / MTSS Reading & Math Progress Brief' : 'Individual IEP / MTSS Reading Progress Brief');
    var bandLabel = isDay1Unplaced
      ? 'Day-1 Getting Started — Quick Placement Pending'
      : (isMath
        ? (curStep >= 14 ? 'Secondary Math Pathway (Steps 14–17)' : (curStep >= 11 ? 'Math Bridge Pathway (Steps 11–13)' : 'Core Math CRA Pathway (Steps 1–10)'))
        : (isCombined
          ? 'Whole-Child Reading & Math Pathways'
          : (curStep >= 11 ? 'PowerUp Reading Pathway (Steps 11–16)' : 'Core Reading Pathway (Steps 1–10)')));
    var stepRowLbl = isMath ? 'Current Math Step' : (isCombined ? 'Current Milestones' : 'Current Reading Step');
    var rStepDesc = rUnplaced
      ? 'Quick Placement Pending (Day-1 Getting Started)'
      : ('Step ' + rStepVal + ' — ' + (STEP_MILESTONE_LABELS[rStepVal] || ('Step ' + rStepVal)));
    var mStepDesc = mUnplaced
      ? 'Quick Placement Pending (Day-1 Getting Started)'
      : ('Step ' + mStepVal + ' — ' + (MATH_STEP_MILESTONE_LABELS[mStepVal] || ('Step ' + mStepVal)));
    var stepLabel = isDay1Unplaced
      ? 'Quick Placement Pending (Day-1 Getting Started)'
      : (isMath
        ? mStepDesc
        : (isCombined
          ? ('Reading ' + rStepDesc + ' · Math ' + mStepDesc)
          : rStepDesc));
    var stepRowsHtml = isCombined
      ? ('<tr><th>Current Reading Step</th><td><strong>' + escH(rStepDesc) + '</strong></td></tr>'
        + '\n<tr><th>Current Math Step</th><td><strong>' + escH(mStepDesc) + '</strong></td></tr>')
      : ('<tr><th>' + escH(stepRowLbl) + '</th><td><strong>' + escH(stepLabel) + '</strong></td></tr>');
    var stepsGainedText = isDay1Unplaced
      ? 'Quick Placement Pending (Day-1 baseline not yet recorded)'
      : ('+' + gained + ' step' + (gained === 1 ? '' : 's') + ' (Step ' + initStep + ' → Step ' + curStep + ')');
    var weeklyMin = Math.max(0, Math.round(Number(student.weeklyMinutes) || 0));
    var goalMin = Math.max(15, Math.min(120, Math.round(Number(student.weeklyGoalMin) || 45)));
    var usagePct = goalMin > 0 ? Math.min(100, Math.round((weeklyMin / goalMin) * 100)) : 0;
    var usageLbl = student.usageStatus === 'met'
      ? 'Goal met'
      : (student.usageStatus === 'day1_ready' || isDay1Unplaced
        ? 'Day-1 Ready (Quick Placement Pending)'
        : (student.usageStatus === 'on_track' ? 'On track' : 'Needs minutes'));
    var timeRowLbl = isMath ? 'Weekly Active Math Time' : (isCombined ? 'Weekly Active Practice Time' : 'Weekly Active Reading Time');
    var firstTryText = student.firstTryPct != null ? (String(Math.round(Number(student.firstTryPct))) + '%') : 'Not yet logged';
    var oralText = formatOralSummary(student, true) || 'Not yet logged';
    var paceW = Math.max(1, Math.min(8, Math.round(Number(o.paceWeeks) || 3)));
    var stepStats = o.stepStats || null;
    var trendSummary = isDay1Unplaced
      ? 'Day-1 Getting Started — 6-week velocity begins after Quick Placement and weekly practice.'
      : ((stepStats && stepStats.ready)
        ? (stepStats.label + ' (' + (stepStats.slopePerWeek >= 0 ? '+' : '') + stepStats.slopePerWeek + ' steps/wk vs target 1 step / ' + paceW + ' wk)')
        : ('Building 6-week baseline (' + ((stepStats && stepStats.count) || 0) + ' dated point(s); target 1 step / ' + paceW + ' wk)'));
    var wcpmStats = o.wcpmStats || null;
    var wcpmTrendSummary = (wcpmStats && wcpmStats.ready)
      ? (' · 6-wk trend: ' + (wcpmStats.slopePerWeek >= 0 ? '+' : '') + wcpmStats.slopePerWeek + ' WCPM/wk')
      : '';

    var alerts = Array.isArray(student.needsTeacherAlerts) ? student.needsTeacherAlerts : [];
    var groupsById = Object.create(null);
    (Array.isArray(o.skillGroups) ? o.skillGroups : []).forEach(function (g) {
      if (g && g.id) groupsById[g.id] = g;
    });
    var alertsHtml = '';
    if (!alerts.length) {
      alertsHtml = '<p class="muted">No active 5-minute Direct Instruction check-in flags right now.</p>';
    } else {
      alertsHtml = '<ul>' + alerts.map(function (al) {
        var grp = (al && al.id && groupsById[al.id]) ? groupsById[al.id] : null;
        var l1 = cleanSingleLine((al && (al.l1Note || al.l1TransferNote)) || (grp && Array.isArray(grp.l1Notes) && grp.l1Notes[0]) || '', 200);
        var words = (al && al.word) ? [al.word] : ((grp && Array.isArray(grp.words)) ? grp.words : []);
        var focusLbl = (isMath || (al && al.domain === 'math')) ? 'Focus items' : 'Focus words';
        var wStr = words.length ? (' · ' + focusLbl + ': ' + escH(words.slice(0, 8).join(', '))) : '';
        var evParts = [];
        if (al && al.misconceptionLabel) evParts.push('Misconception: ' + al.misconceptionLabel);
        if (al && al.misconceptionNote) evParts.push(al.misconceptionNote);
        if (al && al.firstResponse && al.expectedResponse) {
          evParts.push('Response: "' + al.firstResponse + '" (expected "' + al.expectedResponse + '")');
        } else if (al && al.firstResponse) {
          evParts.push('Response: "' + al.firstResponse + '"');
        }
        var evStr = evParts.length ? ('<br><small>Recorded error evidence: ' + escH(evParts.join(' · ')) + '</small>') : '';
        var l1Str = l1 ? ('<br><small>L1 phonological transfer note: ' + escH(l1) + ' (try 3-min contrastive listening before intensifying tier).</small>') : '';
        return '<li><strong>' + (isUnplacedStepValue(al && al.step) ? (curStep != null ? ('Step ' + escH(curStep)) : 'Check-In') : ('Step ' + escH(al.step))) + ' — ' + escH((al && (al.skillName || al.skillCode)) || 'Skill check-in') + '</strong>' + wStr + evStr + l1Str + '</li>';
      }).join('\n') + '</ul>';
    }

    var rawChecks = Array.isArray(o.teacherChecks) ? o.teacherChecks : (Array.isArray(student.teacherChecks) ? student.teacherChecks : []);
    var normChecks = rawChecks.map(function (c) { return normalizeTeacherCheck(c, isMath ? 'math' : 'reading'); }).filter(Boolean);
    var rtiTimelineHtml = '';
    if (!normChecks.length) {
      rtiTimelineHtml = '<p class="muted">No 30-second RTI teacher check-ins recorded yet.</p>';
    } else {
      rtiTimelineHtml = '<table><thead><tr><th>Date</th><th>Step / Skill</th><th>Observation</th><th>Follow-Up / Recheck</th><th>Educator Note</th></tr></thead><tbody>'
        + normChecks.slice(0, 12).map(function (chk) {
          var domTag = chk.domain === 'math' ? 'Math' : 'Reading';
          var fuTxt = formatCheckObservation(chk.followUp) + (chk.nextRecheckDate ? (' · Recheck ' + chk.nextRecheckDate) : '');
          return '<tr><td>' + escH(chk.date || '—') + '</td><td>' + escH(domTag + ' · Step ' + chk.step + ' — ' + chk.skillName) + '</td><td>' + escH(formatCheckObservation(chk.observation)) + '</td><td>' + escH(fuTxt) + '</td><td>' + escH(chk.note || '—') + '</td></tr>';
        }).join('\n') + '</tbody></table>';
    }

    var minArr = Array.isArray(o.sixWeekMinutes) && o.sixWeekMinutes.length === 6 ? o.sixWeekMinutes : (Array.isArray(student.sixWeekMinutes) && student.sixWeekMinutes.length === 6 ? student.sixWeekMinutes : [null, null, null, null, null, weeklyMin]);
    var defaultStepArr = isDay1Unplaced ? [null, null, null, null, null, null] : [null, null, null, null, initStep, curStep];
    var stepArr = Array.isArray(o.sixWeekSteps) && o.sixWeekSteps.length === 6 ? o.sixWeekSteps : (Array.isArray(student.sixWeekSteps) && student.sixWeekSteps.length === 6 ? student.sixWeekSteps : defaultStepArr);
    var wcpmArr = Array.isArray(o.sixWeekWcpm) && o.sixWeekWcpm.length === 6 ? o.sixWeekWcpm : (Array.isArray(student.sixWeekWcpm) && student.sixWeekWcpm.length === 6 ? student.sixWeekWcpm : [null, null, null, null, null, student.latestWcpm != null ? student.latestWcpm : null]);
    var masteryArr = Array.isArray(o.sixWeekMasteryPct) && o.sixWeekMasteryPct.length === 6 ? o.sixWeekMasteryPct : (Array.isArray(student.sixWeekMasteryPct) && student.sixWeekMasteryPct.length === 6 ? student.sixWeekMasteryPct : [null, null, null, null, null, student.firstTryPct != null ? student.firstTryPct : null]);
    var weeksAtGoal = 0;
    for (var wi = 0; wi < minArr.length; wi += 1) {
      if (minArr[wi] != null && isFinite(Number(minArr[wi])) && Number(minArr[wi]) >= goalMin) weeksAtGoal += 1;
    }
    var dosageText = isDay1Unplaced
      ? '0 of 6 weeks at goal (Day-1 Getting Started)'
      : (weeksAtGoal + ' of 6 weeks at goal (' + goalMin + ' min/wk target)');
    var wkLabels = ['W-5', 'W-4', 'W-3', 'W-2', 'W-1', 'This Week'];
    var metricColHead = isCombined
      ? '<th>First-Try CRA %</th><th>Oral WCPM</th>'
      : (isMath ? '<th>First-Try CRA %</th>' : '<th>Oral WCPM</th>');
    var trendRowsHtml = wkLabels.map(function (lbl, idx) {
      var mVal = minArr[idx] != null ? (String(minArr[idx]) + ' min') : '—';
      var sVal = (!isUnplacedStepValue(stepArr[idx])) ? ('Step ' + String(Math.round(Number(stepArr[idx])))) : '—';
      var wVal = wcpmArr[idx] != null ? (String(wcpmArr[idx]) + ' WCPM') : '—';
      var cVal = masteryArr[idx] != null ? (String(masteryArr[idx]) + '%') : '—';
      var extraCols = isCombined
        ? ('<td>' + escH(cVal) + '</td><td>' + escH(wVal) + '</td>')
        : (isMath ? ('<td>' + escH(cVal) + '</td>') : ('<td>' + escH(wVal) + '</td>'));
      return '<tr><td>' + escH(lbl) + '</td><td>' + escH(mVal) + '</td><td>' + escH(sVal) + '</td>' + extraCols + '</tr>';
    }).join('\n');

    var sw = 540;
    var sh = isCombined && !isDay1Unplaced ? 148 : 132;
    var pL = 42;
    var pR = 24;
    var pT = isCombined && !isDay1Unplaced ? 28 : 18;
    var pB = 26;
    var domAriaWord = isMath ? 'math' : (isCombined ? 'reading and math' : 'reading');
    var sparklineSvgHtml = '';
    if (isDay1Unplaced) {
      var unpAria = 'Day-1 Getting Started placeholder chart for ' + code + ': Quick Placement Pending';
      sparklineSvgHtml = [
        '<svg class="iep-growth-svg" viewBox="0 0 ' + sw + ' 96" role="img" aria-label="' + escH(unpAria) + '" xmlns="http://www.w3.org/2000/svg">',
        '<title>' + escH(unpAria) + '</title>',
        '<rect x="0" y="0" width="' + sw + '" height="96" rx="6" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1" />',
        '<text x="' + Math.round(sw / 2) + '" y="42" text-anchor="middle" font-size="12" font-weight="700" fill="#1e3a8a">Quick Placement Pending (Day-1 Getting Started)</text>',
        '<text x="' + Math.round(sw / 2) + '" y="62" text-anchor="middle" font-size="10.5" fill="#475569">Six-week ' + escH(domAriaWord) + ' growth trend starts once Day-1 Quick Placement is recorded.</text>',
        '</svg>',
      ].join('');
    } else if (isCombined && (!rUnplaced || !mUnplaced)) {
      var readStepArr = Array.isArray(o.sixWeekReadingSteps) && o.sixWeekReadingSteps.length === 6
        ? o.sixWeekReadingSteps
        : (Array.isArray(student.sixWeekReadingSteps) && student.sixWeekReadingSteps.length === 6
          ? student.sixWeekReadingSteps
          : (rUnplaced ? [null, null, null, null, null, null] : [null, null, null, null, Math.max(1, Math.min(16, rStepVal - Math.min(gained, rStepVal - 1))), rStepVal]));
      var mathStepArr = Array.isArray(o.sixWeekMathSteps) && o.sixWeekMathSteps.length === 6
        ? o.sixWeekMathSteps
        : (Array.isArray(student.sixWeekMathSteps) && student.sixWeekMathSteps.length === 6
          ? student.sixWeekMathSteps
          : (mUnplaced ? [null, null, null, null, null, null] : [null, null, null, null, Math.max(1, Math.min(17, mStepVal - Math.min(gained, mStepVal - 1))), mStepVal]));
      var rPts = [];
      var mPts = [];
      for (var ci = 0; ci < 6; ci += 1) {
        if (!isUnplacedStepValue(readStepArr[ci])) rPts.push({ xIdx: ci, step: Math.max(1, Math.min(16, Math.round(Number(readStepArr[ci])))) });
        if (!isUnplacedStepValue(mathStepArr[ci])) mPts.push({ xIdx: ci, step: Math.max(1, Math.min(17, Math.round(Number(mathStepArr[ci])))) });
      }
      if (rPts.length === 1) rPts = [{ xIdx: 0, step: rPts[0].step }, { xIdx: 5, step: rPts[0].step }];
      if (mPts.length === 1) mPts = [{ xIdx: 0, step: mPts[0].step }, { xIdx: 5, step: mPts[0].step }];
      var allCombVals = rPts.concat(mPts).map(function (p) { return p.step; });
      var minStC = Math.max(1, Math.min.apply(null, allCombVals) - 1);
      var maxStC = Math.min(17, Math.max.apply(null, allCombVals) + 1);
      if (maxStC <= minStC) maxStC = Math.min(17, minStC + 2);
      var sxC = function (idx) { return pL + (idx / 5) * (sw - pL - pR); };
      var syC = function (val) { return pT + (1 - ((val - minStC) / Math.max(1, maxStC - minStC))) * (sh - pT - pB); };
      var rPoly = rPts.length >= 2 ? ('<polyline fill="none" stroke="#1e3a8a" stroke-width="2.5" stroke-linejoin="round" points="' + rPts.map(function (p) { return sxC(p.xIdx).toFixed(1) + ',' + syC(p.step).toFixed(1); }).join(' ') + '" />') : '';
      var mPoly = mPts.length >= 2 ? ('<polyline fill="none" stroke="#0f766e" stroke-width="2.5" stroke-dasharray="5 3" stroke-linejoin="round" points="' + mPts.map(function (p) { return sxC(p.xIdx).toFixed(1) + ',' + syC(p.step).toFixed(1); }).join(' ') + '" />') : '';
      var rDots = rPts.map(function (p) {
        var cx = sxC(p.xIdx).toFixed(1);
        var cy = syC(p.step).toFixed(1);
        return '<circle cx="' + cx + '" cy="' + cy + '" r="4" fill="#1e3a8a" />'
          + '<text x="' + cx + '" y="' + (Number(cy) - 7).toFixed(1) + '" text-anchor="middle" font-size="9.5" font-weight="700" fill="#1e3a8a">R' + escH(p.step) + '</text>';
      }).join('');
      var mDots = mPts.map(function (p) {
        var cx = sxC(p.xIdx).toFixed(1);
        var cy = syC(p.step).toFixed(1);
        return '<circle cx="' + cx + '" cy="' + cy + '" r="4" fill="#0f766e" />'
          + '<text x="' + cx + '" y="' + (Number(cy) + 13).toFixed(1) + '" text-anchor="middle" font-size="9.5" font-weight="700" fill="#0f766e">M' + escH(p.step) + '</text>';
      }).join('');
      var xAxisComb = wkLabels.map(function (lbl, idx) {
        return '<text x="' + sxC(idx).toFixed(1) + '" y="' + (sh - 7) + '" text-anchor="middle" font-size="10" fill="#475569">' + escH(lbl) + '</text>';
      }).join('');
      var combSvgAria = 'Six-week reading and math step growth sparkline for ' + code + ': Reading ' + (rUnplaced ? 'Quick Placement Pending' : ('Step ' + rStepVal)) + ', Math ' + (mUnplaced ? 'Quick Placement Pending' : ('Step ' + mStepVal));
      sparklineSvgHtml = [
        '<svg class="iep-growth-svg" viewBox="0 0 ' + sw + ' ' + sh + '" role="img" aria-label="' + escH(combSvgAria) + '" xmlns="http://www.w3.org/2000/svg">',
        '<title>' + escH(combSvgAria) + '</title>',
        '<rect x="0" y="0" width="' + sw + '" height="' + sh + '" rx="6" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1" />',
        '<g class="iep-legend">',
        '<line x1="' + pL + '" y1="13" x2="' + (pL + 18) + '" y2="13" stroke="#1e3a8a" stroke-width="2.5" />',
        '<text x="' + (pL + 23) + '" y="16" font-size="10" font-weight="700" fill="#1e3a8a">Reading Step (R)</text>',
        '<line x1="' + (pL + 138) + '" y1="13" x2="' + (pL + 156) + '" y2="13" stroke="#0f766e" stroke-width="2.5" stroke-dasharray="5 3" />',
        '<text x="' + (pL + 161) + '" y="16" font-size="10" font-weight="700" fill="#0f766e">Math Step (M)</text>',
        '</g>',
        '<line x1="' + pL + '" y1="' + (sh - pB) + '" x2="' + (sw - pR) + '" y2="' + (sh - pB) + '" stroke="#94a3b8" stroke-width="1" />',
        '<line x1="' + pL + '" y1="' + pT + '" x2="' + pL + '" y2="' + (sh - pB) + '" stroke="#94a3b8" stroke-width="1" />',
        '<text x="' + (pL - 6) + '" y="' + (pT + 4) + '" text-anchor="end" font-size="10" fill="#475569">S' + escH(maxStC) + '</text>',
        '<text x="' + (pL - 6) + '" y="' + (sh - pB + 3) + '" text-anchor="end" font-size="10" fill="#475569">S' + escH(minStC) + '</text>',
        rPoly,
        mPoly,
        rDots,
        mDots,
        xAxisComb,
        '</svg>',
      ].join('');
    } else {
      var svgPts = [];
      for (var si = 0; si < stepArr.length; si += 1) {
        if (!isUnplacedStepValue(stepArr[si])) {
          svgPts.push({ xIdx: si, label: wkLabels[si], step: Math.max(1, Math.min(maxStepLimit, Math.round(Number(stepArr[si])))) });
        }
      }
      if (svgPts.length < 2) {
        svgPts = [
          { xIdx: 0, label: 'Baseline', step: initStep },
          { xIdx: 5, label: 'Current', step: curStep },
        ];
      }
      var minSt = Math.max(1, Math.min.apply(null, svgPts.map(function (p) { return p.step; })) - 1);
      var maxSt = Math.min(maxStepLimit, Math.max.apply(null, svgPts.map(function (p) { return p.step; })) + 1);
      if (maxSt <= minSt) maxSt = Math.min(maxStepLimit, minSt + 2);
      var sx = function (idx) { return pL + (idx / 5) * (sw - pL - pR); };
      var sy = function (val) { return pT + (1 - ((val - minSt) / Math.max(1, maxSt - minSt))) * (sh - pT - pB); };
      var polyCoords = svgPts.map(function (p) { return sx(p.xIdx).toFixed(1) + ',' + sy(p.step).toFixed(1); }).join(' ');
      var xAxisLabels = svgPts.length === 2 && svgPts[0].label === 'Baseline'
        ? [
            '<text x="' + sx(0).toFixed(1) + '" y="' + (sh - 7) + '" text-anchor="middle" font-size="10" fill="#475569">Baseline</text>',
            '<text x="' + sx(5).toFixed(1) + '" y="' + (sh - 7) + '" text-anchor="middle" font-size="10" fill="#475569">Current</text>',
          ].join('')
        : wkLabels.map(function (lbl, idx) {
            return '<text x="' + sx(idx).toFixed(1) + '" y="' + (sh - 7) + '" text-anchor="middle" font-size="10" fill="#475569">' + escH(lbl) + '</text>';
          }).join('');
      var guideLabel = isMath ? 'Bridge (S11+)' : 'PowerUp (S11+)';
      var powerUpGuide = (minSt <= 10 && maxSt >= 11)
        ? '<line x1="' + pL + '" y1="' + sy(10.5).toFixed(1) + '" x2="' + (sw - pR) + '" y2="' + sy(10.5).toFixed(1) + '" stroke="#059669" stroke-width="1" stroke-dasharray="4 3" /><text x="' + (sw - pR) + '" y="' + (sy(10.5) - 3).toFixed(1) + '" text-anchor="end" font-size="9" fill="#065f46">' + escH(guideLabel) + '</text>'
        : '';
      var circlesMarkup = svgPts.map(function (p) {
        var cx = sx(p.xIdx).toFixed(1);
        var cy = sy(p.step).toFixed(1);
        var fill = p.step >= 14 && isMath ? '#0284c7' : (p.step >= 11 ? '#059669' : '#1e3a8a');
        return '<circle cx="' + cx + '" cy="' + cy + '" r="4.5" fill="' + fill + '" />'
          + '<text x="' + cx + '" y="' + (Number(cy) - 8).toFixed(1) + '" text-anchor="middle" font-size="10" font-weight="700" fill="#0f172a">S' + escH(p.step) + '</text>';
      }).join('');
      var svgAria = 'Six-week ' + domAriaWord + ' step growth sparkline for ' + code + ': Step ' + initStep + ' to Step ' + curStep;
      sparklineSvgHtml = [
        '<svg class="iep-growth-svg" viewBox="0 0 ' + sw + ' ' + sh + '" role="img" aria-label="' + escH(svgAria) + '" xmlns="http://www.w3.org/2000/svg">',
        '<title>' + escH(svgAria) + '</title>',
        '<rect x="0" y="0" width="' + sw + '" height="' + sh + '" rx="6" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1" />',
        '<line x1="' + pL + '" y1="' + (sh - pB) + '" x2="' + (sw - pR) + '" y2="' + (sh - pB) + '" stroke="#94a3b8" stroke-width="1" />',
        '<line x1="' + pL + '" y1="' + pT + '" x2="' + pL + '" y2="' + (sh - pB) + '" stroke="#94a3b8" stroke-width="1" />',
        '<text x="' + (pL - 6) + '" y="' + (pT + 4) + '" text-anchor="end" font-size="10" fill="#475569">S' + escH(maxSt) + '</text>',
        '<text x="' + (pL - 6) + '" y="' + (sh - pB + 3) + '" text-anchor="end" font-size="10" fill="#475569">S' + escH(minSt) + '</text>',
        powerUpGuide,
        '<polyline fill="none" stroke="' + (curStep >= 14 && isMath ? '#0284c7' : (curStep >= 11 ? '#059669' : '#1e3a8a')) + '" stroke-width="2.5" stroke-linejoin="round" points="' + polyCoords + '" />',
        circlesMarkup,
        xAxisLabels,
        '</svg>',
      ].join('');
    }

    var accommParts = [];
    if (student.untimedMode) accommParts.push('Untimed fluency enabled');
    if (student.homeLanguage && student.homeLanguage !== 'en') accommParts.push('Home-language L1 support (' + String(student.homeLanguage).toUpperCase() + ')');
    if (student.accommodationsMap && typeof student.accommodationsMap === 'object') {
      Object.keys(student.accommodationsMap).forEach(function (ak) {
        if (student.accommodationsMap[ak] && accommParts.indexOf(ak) < 0) accommParts.push(ak);
      });
    }
    if (student.typingSummary && Array.isArray(student.typingSummary.accommodationsUsed)) {
      student.typingSummary.accommodationsUsed.forEach(function (ak) {
        var lbl = String(ak || '').trim();
        if (lbl && accommParts.indexOf(lbl) < 0) accommParts.push(lbl);
      });
    }
    var accommRowHtml = accommParts.length
      ? ('<tr><th>IEP / Language Accommodations</th><td>' + escH(accommParts.join(' · ')) + '</td></tr>')
      : '';
    var oralRowHtml = isMath
      ? ''
      : ('<tr><th>Oral Reading Fluency (WCPM)</th><td>' + escH(oralText + wcpmTrendSummary) + '</td></tr>');

    var settStudentDesc = isDay1Unplaced
      ? 'Day-1 Getting Started — baseline strengths and access profile pending Quick Placement.'
      : ('Working at ' + stepLabel + '; dosage ' + dosageText + '; first-try ' + firstTryText + (alerts.length ? ('; ' + alerts.length + ' active 5-min DI focus area(s)') : '; no active DI pauses') + '.');
    var settEnvDesc = (o.settContext && o.settContext.environment) || 'Browser-local classroom / home device (offline, pseudonymous learner code only)';
    var settTaskDesc = (o.settContext && o.settContext.task) || (bandLabel + ' — weekly practice goal ' + goalMin + ' min/wk; target pace 1 step / ' + paceW + ' wk');
    var settToolsDesc = accommParts.length ? accommParts.join('; ') : 'Standard baseline access configuration (no special accommodations toggled)';
    var settSectionHtml = '';
    if (typeof root !== 'undefined' && root && root.AlloPacketsAtReport && typeof root.AlloPacketsAtReport.buildSettSnippetHtml === 'function') {
      var synthSettSessions = [];
      if (Array.isArray(student.sessions) && student.sessions.length) {
        synthSettSessions = student.sessions;
      } else {
        synthSettSessions.push({
          date: dateStr,
          domain: isMath ? 'math' : 'reading',
          measure: isMath ? 'guided_math_pathway' : 'guided_pathway',
          accuracy: student.firstTryPct != null ? Number(student.firstTryPct) : null,
          value: student.latestWcpm != null ? Number(student.latestWcpm) : null,
          unitName: student.latestWcpm != null ? 'WCPM' : '',
          durationS: weeklyMin * 60,
          untimedMode: !!student.untimedMode,
          homeLanguage: student.homeLanguage || '',
          accommodations: accommParts,
        });
      }
      var settAnalysis = root.AlloPacketsAtReport.analyzeLearnerSessions(code, synthSettSessions, {
        studentNeeds: (o.settContext && o.settContext.studentNeeds) || settStudentDesc,
        environment: settEnvDesc,
        taskDemand: settTaskDesc,
        reviewDate: (o.settContext && o.settContext.reviewDate) || '',
      });
      settSectionHtml = '<h2>5. SETT Assistive Technology &amp; Accommodations Profile</h2>\n' + root.AlloPacketsAtReport.buildSettSnippetHtml(settAnalysis);
    } else {
      settSectionHtml = [
        '<h2>5. SETT Assistive Technology &amp; Accommodations Profile</h2>',
        '<table class="kv"><tbody>',
        '<tr><th>S — Student</th><td>' + escH((o.settContext && o.settContext.studentNeeds) || settStudentDesc) + '</td></tr>',
        '<tr><th>E — Environment</th><td>' + escH(settEnvDesc) + '</td></tr>',
        '<tr><th>T — Task</th><td>' + escH(settTaskDesc) + '</td></tr>',
        '<tr><th>T — Tools Evaluated</th><td>' + escH(settToolsDesc) + '</td></tr>',
        '</tbody></table>',
        '<p class="muted"><strong>PLAAFP Consideration:</strong> Review recorded supports alongside classroom observation and paired unsupported/supported trials during IEP / 504 team meetings.</p>',
      ].join('\n');
    }

    return [
      '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="referrer" content="no-referrer">',
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\'; img-src \'none\'; connect-src \'none\'; form-action \'none\'; base-uri \'none\'">',
      '<title>' + escH(titlePrefix) + ' — ' + escH(code) + '</title>',
      '<style>',
      '@page{size:letter;margin:12mm}',
      '*{box-sizing:border-box}',
      'body{margin:0;padding:12mm;font-family:system-ui,-apple-system,Segoe UI,Arial,sans-serif;font-size:13px;line-height:1.42;color:#0f172a;background:#fff}',
      'h1{margin:0 0 4px;font-size:1.35rem;color:#0f172a}',
      'h2{margin:12px 0 6px;font-size:1.02rem;color:#1e3a8a;border-bottom:1.5px solid #cbd5e1;padding-bottom:3px}',
      '.meta{margin:0 0 10px;color:#475569;font-size:.9rem}',
      'table{width:100%;border-collapse:collapse;margin:6px 0 10px}',
      'th,td{border:1px solid #94a3b8;padding:6px 8px;text-align:left;vertical-align:top}',
      'th{background:#f1f5f9;font-weight:700}',
      '.kv th{width:30%}',
      'ul{margin:4px 0 8px;padding-left:20px}',
      '.muted{color:#475569}',
      '.disc{margin-top:12px;padding:8px 10px;border:1px solid #cbd5e1;border-radius:6px;background:#f8fafc;font-size:.86rem;color:#334155}',
      '.iep-growth-svg{display:block;width:100%;max-width:540px;height:auto;margin:6px 0 10px}',
      '.sigs{margin-top:12px;font-size:.88rem;color:#334155}',
      '@media print{body{padding:0}}',
      '</style></head><body>',
      '<main>',
      '<h1>' + escH(h1Text) + '</h1>',
      '<p class="meta">Learner Code: <strong>' + escH(code) + '</strong>' + (className ? (' · Class: ' + escH(className)) : '') + ' · Generated: ' + escH(dateStr) + ' · ' + escH(bandLabel) + '</p>',
      '<h2>1. Current Instructional Profile</h2>',
      '<table class="kv"><tbody>',
      stepRowsHtml,
      '<tr><th>Milestone Steps Gained</th><td>' + escH(stepsGainedText) + '</td></tr>',
      '<tr><th>6-Week Growth Velocity</th><td>' + escH(trendSummary) + '</td></tr>',
      '<tr><th>' + escH(timeRowLbl) + '</th><td>' + escH(weeklyMin) + ' / ' + escH(goalMin) + ' min (' + escH(usagePct) + '% — ' + escH(usageLbl) + ')</td></tr>',
      '<tr data-iep-dosage="1"><th>Dosage Fidelity</th><td>' + escH(dosageText) + '</td></tr>',
      '<tr><th>' + escH(isMath ? 'First-Try CRA Mastery' : 'First-Try Accuracy') + '</th><td>' + escH(firstTryText) + '</td></tr>',
      oralRowHtml,
      accommRowHtml,
      '</tbody></table>',
      '<h2>2. Active 5-Minute Direct Instruction Focus &amp; L1 Transfer Notes</h2>',
      alertsHtml,
      '<h2>3. 30-Second RTI Check-In Timeline</h2>',
      rtiTimelineHtml,
      '<h2>4. Six-Week Growth Sparkline &amp; Progress Monitoring Log</h2>',
      sparklineSvgHtml,
      '<table><thead><tr><th>Window</th><th>Active Minutes</th><th>Highest Step</th>' + metricColHead + '</tr></thead><tbody>',
      trendRowsHtml,
      '</tbody></table>',
      settSectionHtml,
      '<p class="disc"><strong>Measurement Note:</strong> Criterion-referenced classroom progress monitoring for IEP progress updates and MTSS data-team planning — not a standardized norm, course grade, or formal diagnosis. Contains pseudonymous learner code only; zero third-party network connections.</p>',
      '<p class="sigs">Educator / Specialist: ___________________________ &nbsp;&nbsp; MTSS / IEP Review Date: ______________</p>',
      '</main></body></html>',
    ].join('\n');
  }

  function formatPrincipalHuddleSummary(pkt, paceWeeks) {
    var p = pkt && typeof pkt === 'object' ? pkt : {};
    var sc = p.supportCounts || { on_pace: 0, boost_minutes: 0, targeted_5min_di: 0, specialist_checkin: 0 };
    var oral = p.oralFluencySummary || { loggedCount: 0, avgWcpm: null };
    var dateStr = String(p.generatedAt || new Date().toISOString()).slice(0, 10);
    var paceW = Math.max(1, Math.min(8, Math.round(Number(paceWeeks) || 3)));
    var isMathP = p.domain === 'math';
    var isCombP = p.domain === 'combined';
    var bandText = isMathP
      ? ((p.coreCount || 0) + ' Core Steps 1-10 · ' + (p.bridgeCount || 0) + ' Bridge 11-13 · ' + (p.secondaryCount || 0) + ' Secondary 14-17')
      : (isCombP
        ? ((p.coreCount || 0) + ' Core Steps 1-10 · ' + (p.powerUpCount || 0) + ' Advanced Steps 11-17')
        : ((p.coreCount || 0) + ' Core Steps 1-10 · ' + (p.powerUpCount || 0) + ' PowerUp Steps 11-16'));
    var lines = [
      'MTSS Principal Huddle Summary — ' + cleanSingleLine(p.schoolName || 'Building Summary', 96) + ' (' + dateStr + ')',
      '- Monitored: ' + (p.studentCount || 0) + ' learners (' + bandText + ')',
      '- Weekly Goal Met: ' + (p.usageMetPct || 0) + '% · Pace Target: 1 step / ' + paceW + ' week' + (paceW === 1 ? '' : 's'),
      '- Support Grouping: On Pace ' + (sc.on_pace || 0) + ' · Boost Minutes ' + (sc.boost_minutes || 0) + ' · 5-Min DI ' + (sc.targeted_5min_di || 0) + ' · Specialist ' + (sc.specialist_checkin || 0),
      isMathP
        ? ('- First-Try CRA Mastery: ' + (p.avgCraPct != null ? (p.avgCraPct + '% avg') : 'Not yet logged'))
        : ('- Oral Fluency (WCPM): ' + (oral.loggedCount || 0) + ' logged' + (oral.avgWcpm != null ? (' · Avg ' + oral.avgWcpm + ' WCPM') : '')),
    ];
    if (Array.isArray(p.crossClassDiGroups) && p.crossClassDiGroups.length) {
      lines.push('- Top 5-Min DI Priority Groups:');
      p.crossClassDiGroups.slice(0, 5).forEach(function (g) {
        var count = g.studentCount || (Array.isArray(g.students) ? g.students.length : 0);
        lines.push('  * Step ' + g.step + ' (' + cleanSingleLine(g.skillName || g.skillCode || '', 60) + '): ' + count + ' learner(s)');
      });
    }
    if (p.l1EquityNote) lines.push('- Multilingual Equity Note: ' + cleanSingleLine(p.l1EquityNote, 200));
    lines.push('- Note: Criterion-referenced instructional monitoring — not a standardized norm or formal diagnosis.');
    return lines.join('\n');
  }

  function buildMtssExecutiveBriefHtml(pkt, stepDistribution, paceWeeks) {
    var p = pkt && typeof pkt === 'object' ? pkt : {};
    var dist = stepDistribution && typeof stepDistribution === 'object' ? stepDistribution : {};
    var sc = p.supportCounts || { on_pace: 0, boost_minutes: 0, targeted_5min_di: 0, specialist_checkin: 0 };
    var oral = p.oralFluencySummary || { loggedCount: 0, avgWcpm: null };
    var dateStr = String(p.generatedAt || new Date().toISOString()).slice(0, 10);
    var paceW = Math.max(1, Math.min(8, Math.round(Number(paceWeeks) || 3)));
    var isMathB = p.domain === 'math';
    var isCombB = p.domain === 'combined';
    var stepCount = (isMathB || isCombB) ? 17 : 16;
    function escH(v) {
      return String(v == null ? '' : v)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }

    var schoolName = cleanSingleLine(p.schoolName || 'Building Summary', 96);
    var maxVal = 1;
    for (var sIdx = 1; sIdx <= stepCount; sIdx += 1) {
      maxVal = Math.max(maxVal, Number(dist[sIdx] || 0));
    }
    var colPitch = stepCount === 17 ? 43 : 46;
    var barW = stepCount === 17 ? 30 : 32;
    var svgW = 20 + stepCount * colPitch + 14;
    var barParts = [];
    for (var s = 1; s <= stepCount; s += 1) {
      var val = Math.max(0, Math.round(Number(dist[s] || 0)));
      var h = val > 0 ? Math.max(10, Math.round((val / maxVal) * 86)) : 4;
      var x = 20 + (s - 1) * colPitch;
      var y = 118 - h;
      var isSecStep = (isMathB || isCombB) && s >= 14;
      var fill = val > 0 ? (s <= 10 ? '#3730a3' : (isSecStep ? '#0284c7' : '#059669')) : '#e2e8f0';
      var lblFill = s <= 10 ? '#3730a3' : (isSecStep ? '#0369a1' : '#065f46');
      barParts.push(
        '<rect x="' + x + '" y="' + y + '" width="' + barW + '" height="' + h + '" rx="4" fill="' + fill + '" />'
        + '<text x="' + (x + Math.round(barW / 2)) + '" y="' + (y - 5) + '" text-anchor="middle" font-size="10" font-weight="700" fill="#0f172a">' + escH(val) + '</text>'
        + '<text x="' + (x + Math.round(barW / 2)) + '" y="136" text-anchor="middle" font-size="10" font-weight="600" fill="' + lblFill + '">S' + escH(s) + '</text>'
      );
    }
    var divX = 20 + 10 * colPitch - 7;
    var divX2 = 20 + 13 * colPitch - 7;
    var svgAria = isMathB
      ? ('Building math step distribution across Core Steps 1 to 10, Bridge Steps 11 to 13, and Secondary Steps 14 to 17 for ' + schoolName)
      : (isCombB
        ? ('Building reading and math step distribution across Steps 1 to 17 for ' + schoolName)
        : ('Building reading step distribution across Core Steps 1 to 10 and PowerUp Steps 11 to 16 for ' + schoolName));
    var bandHeadersSvg = isMathB
      ? ('<text x="20" y="16" font-size="10" font-weight="700" fill="#3730a3">Core Math CRA (Steps 1–10)</text>'
        + '<text x="' + (divX + 6) + '" y="16" font-size="10" font-weight="700" fill="#065f46">Bridge (11–13)</text>'
        + '<line x1="' + divX2 + '" y1="16" x2="' + divX2 + '" y2="142" stroke="#0284c7" stroke-width="1.2" stroke-dasharray="4 3" />'
        + '<text x="' + (divX2 + 6) + '" y="16" font-size="10" font-weight="700" fill="#0369a1">Secondary (14–17)</text>')
      : (isCombB
        ? ('<text x="20" y="16" font-size="10" font-weight="700" fill="#3730a3">Core Pathways (Steps 1–10)</text>'
          + '<text x="' + (divX + 6) + '" y="16" font-size="10" font-weight="700" fill="#065f46">Bridge / PU (11–13)</text>'
          + '<line x1="' + divX2 + '" y1="16" x2="' + divX2 + '" y2="142" stroke="#0284c7" stroke-width="1.2" stroke-dasharray="4 3" />'
          + '<text x="' + (divX2 + 6) + '" y="16" font-size="10" font-weight="700" fill="#0369a1">Secondary / PU (14–17)</text>')
        : ('<text x="20" y="16" font-size="10" font-weight="700" fill="#3730a3">Core Pathway (Steps 1–10)</text>'
          + '<text x="' + (divX + 8) + '" y="16" font-size="10" font-weight="700" fill="#065f46">PowerUp Pathway (Steps 11–16)</text>'));
    var stepSvgHtml = [
      '<svg class="mtss-step-svg" viewBox="0 0 ' + svgW + ' 154" role="img" aria-label="' + escH(svgAria) + '" xmlns="http://www.w3.org/2000/svg">',
      '<title>' + escH(svgAria) + '</title>',
      '<rect x="0" y="0" width="' + svgW + '" height="154" rx="8" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1" />',
      '<line x1="14" y1="118" x2="' + (svgW - 14) + '" y2="118" stroke="#94a3b8" stroke-width="1.5" />',
      '<line x1="' + divX + '" y1="16" x2="' + divX + '" y2="142" stroke="#059669" stroke-width="1.2" stroke-dasharray="4 3" />',
      bandHeadersSvg,
      barParts.join(''),
      '</svg>',
    ].join('');

    var groups = Array.isArray(p.crossClassDiGroups) ? p.crossClassDiGroups : [];
    var groupsHtml = groups.length
      ? ('<ul>' + groups.map(function (g) {
          var who = (g.students || []).map(function (x) { return escH(x.code || x.displayAlias || ''); }).filter(Boolean).join(', ');
          var cnt = g.studentCount || (g.students ? g.students.length : 0);
          var l1 = (Array.isArray(g.l1Notes) && g.l1Notes.length) ? ('<br><small>L1 transfer note: ' + escH(g.l1Notes[0]) + '</small>') : '';
          return '<li><strong>Step ' + escH(g.step) + ' — ' + escH(g.skillName || g.skillCode || '') + '</strong> (' + escH(cnt) + ' learner' + (cnt === 1 ? '' : 's') + '): ' + who + l1 + '</li>';
        }).join('\n') + '</ul>')
      : '<p class="muted">No active cross-classroom 5-minute Direct Instruction clusters flagged right now.</p>';

    var classSummaries = Array.isArray(p.classSummaries) ? p.classSummaries : [];
    var classRollupHtml = classSummaries.length
      ? ('<table class="rollup-table" data-mtss-class-rollup="1"><thead><tr><th>Class</th><th>Learners</th><th>% Weekly Goal Met</th><th>Active 5-Min DI Alerts</th><th>Push-In Priority</th></tr></thead><tbody>'
        + classSummaries.map(function (cr) {
          var cnt = Math.max(0, Math.round(Number(cr.studentCount) || 0));
          var pct = Math.max(0, Math.min(100, Math.round(Number(cr.usageMetPct) || 0)));
          var alN = Math.max(0, Math.round(Number(cr.activeAlerts) || 0));
          var prio = cleanSingleLine(cr.pushInPriority || (alN >= 3 || (cnt > 0 && pct < 50) ? 'Priority Push-In' : (alN >= 1 || (cnt > 0 && pct < 75) ? 'Targeted Check-In' : 'Maintain')), 40);
          return '<tr><td><strong>' + escH(cleanSingleLine(cr.name || cr.id || 'Class', 80)) + '</strong></td><td>' + escH(cnt) + '</td><td>' + escH(pct) + '%</td><td>' + escH(alN) + '</td><td>' + escH(prio) + '</td></tr>';
        }).join('\n') + '</tbody></table>')
      : '<p class="muted">Single-scope building summary — add multiple classes to compare classroom rollups side by side.</p>';

    var briefDocTitle = isMathB
      ? ('MTSS Math Executive Brief — ' + schoolName)
      : (isCombB ? ('MTSS Literacy & Math Executive Brief — ' + schoolName) : ('MTSS Literacy Executive Brief — ' + schoolName));
    var briefH1 = isMathB
      ? ('Building MTSS Math Executive Brief — ' + schoolName)
      : (isCombB ? ('Building MTSS Literacy & Math Executive Brief — ' + schoolName) : ('Building MTSS Literacy Executive Brief — ' + schoolName));
    var distH2 = isMathB
      ? '1. Building Math Milestone Distribution (Core Steps 1–10 · Bridge 11–13 · Secondary 14–17)'
      : (isCombB
        ? '1. Building Reading & Math Milestone Distribution (Core Steps 1–10 &amp; Advanced Steps 11–17)'
        : '1. Building Milestone Distribution (Core Steps 1–10 &amp; PowerUp Steps 11–16)');
    var monitoredVal = isMathB
      ? (escH(p.studentCount || 0) + ' learners (' + escH(p.coreCount || 0) + ' Core · ' + escH(p.bridgeCount != null ? p.bridgeCount : (p.powerUpCount || 0)) + ' Bridge' + (p.secondaryCount != null ? (' · ' + escH(p.secondaryCount) + ' Secondary') : '') + ')')
      : (isCombB
        ? (escH(p.studentCount || 0) + ' learners (' + escH(p.coreCount || 0) + ' Core 1–10 · ' + escH(p.bridgeCount != null ? p.bridgeCount : 0) + ' Bridge/PU 11–13 · ' + escH(p.secondaryCount != null ? p.secondaryCount : (p.powerUpCount || 0)) + ' Upper 14–17)')
        : (escH(p.studentCount || 0) + ' learners (' + escH(p.coreCount || 0) + ' Core · ' + escH(p.powerUpCount || 0) + ' PowerUp)'));
    var fourthKpiHtml = isMathB
      ? ('<div class="kpi"><div class="kpi-lbl">First-Try CRA Mastery</div><div class="kpi-val">' + escH(p.avgCraPct != null ? (p.avgCraPct + '% building avg') : 'Not yet logged') + '</div></div>')
      : (isCombB
        ? ('<div class="kpi"><div class="kpi-lbl">Oral Fluency (WCPM)</div><div class="kpi-val">' + escH(oral.loggedCount || 0) + ' logged' + (oral.avgWcpm != null ? (' · Avg ' + escH(oral.avgWcpm) + ' WCPM') : '') + '</div></div>'
          + '\n<div class="kpi kpi-wide"><div class="kpi-lbl">First-Try CRA Mastery</div><div class="kpi-val">' + escH(p.avgCraPct != null ? (p.avgCraPct + '% building avg') : 'Not yet logged') + '</div></div>')
        : ('<div class="kpi"><div class="kpi-lbl">Oral Fluency (WCPM)</div><div class="kpi-val">' + escH(oral.loggedCount || 0) + ' logged' + (oral.avgWcpm != null ? (' · Avg ' + escH(oral.avgWcpm) + ' WCPM') : '') + '</div></div>'));

    return [
      '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="referrer" content="no-referrer">',
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\'; img-src \'none\'; connect-src \'none\'; form-action \'none\'; base-uri \'none\'">',
      '<title>' + escH(briefDocTitle) + '</title>',
      '<style>',
      '@page{size:letter;margin:11mm}',
      '*{box-sizing:border-box}',
      'body{margin:0;padding:11mm;font-family:system-ui,-apple-system,Segoe UI,Arial,sans-serif;font-size:12.5px;line-height:1.42;color:#0f172a;background:#fff}',
      'h1{margin:0 0 3px;font-size:1.35rem;color:#0f172a}',
      'h2{margin:11px 0 5px;font-size:1.02rem;color:#1e3a8a;border-bottom:1.5px solid #cbd5e1;padding-bottom:3px}',
      '.meta{margin:0 0 9px;color:#475569;font-size:.88rem}',
      '.kpis{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:6px 0 10px}',
      '.kpi{border:1px solid #cbd5e1;border-radius:8px;padding:7px 10px;background:#f8fafc}',
      '.kpi-wide{grid-column:1 / -1}',
      '.kpi-lbl{font-size:.78rem;font-weight:700;text-transform:uppercase;color:#475569}',
      '.kpi-val{font-size:.98rem;font-weight:700;color:#0f172a;margin-top:2px}',
      '.mtss-step-svg{display:block;width:100%;max-width:740px;height:auto;margin:6px 0 10px}',
      '.rollup-table{width:100%;border-collapse:collapse;margin:6px 0 10px}',
      '.rollup-table th,.rollup-table td{border:1px solid #94a3b8;padding:5px 8px;text-align:left;font-size:.86rem}',
      '.rollup-table th{background:#f1f5f9;font-weight:700}',
      '.equity{border:1.5px solid #0f766e;border-radius:8px;padding:8px 10px;background:#f0fdfa;margin:8px 0}',
      '.action-box{border:1.5px solid #cbd5e1;border-radius:8px;padding:8px 10px;margin:8px 0;background:#f8fafc;page-break-inside:avoid;break-inside:avoid}',
      '.action-box h2{margin-top:0}',
      '.action-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:6px 0 8px}',
      '.action-cell strong{display:block;font-size:.82rem;color:#334155;margin-bottom:4px}',
      '.write-line{border-bottom:1px solid #94a3b8;height:18px;margin-bottom:4px}',
      '.sigs{margin:6px 0 0;font-size:.84rem;color:#334155}',
      'ul{margin:4px 0 8px;padding-left:20px}',
      '.muted{color:#475569}',
      '.disc{margin-top:10px;padding:7px 10px;border:1px solid #cbd5e1;border-radius:6px;background:#f8fafc;font-size:.84rem;color:#334155}',
      '@media print{body{padding:0}}',
      '</style></head><body>',
      '<main>',
      '<h1>' + escH(briefH1) + '</h1>',
      '<p class="meta">Generated ' + escH(dateStr) + ' · Local Seasonal Pace Target: 1 step every ' + escH(paceW) + ' week' + (paceW === 1 ? '' : 's') + ' · Pseudonymous learner codes only</p>',
      '<div class="kpis">',
      '<div class="kpi"><div class="kpi-lbl">Total Monitored</div><div class="kpi-val">' + monitoredVal + '</div></div>',
      '<div class="kpi"><div class="kpi-lbl">Weekly Goal Met</div><div class="kpi-val">' + escH(p.usageMetPct || 0) + '% of building</div></div>',
      '<div class="kpi"><div class="kpi-lbl">Support Grouping</div><div class="kpi-val">On Pace: ' + escH(sc.on_pace || 0) + ' · Boost Minutes: ' + escH(sc.boost_minutes || 0) + ' · 5-Min DI: ' + escH(sc.targeted_5min_di || 0) + ' · Specialist: ' + escH(sc.specialist_checkin || 0) + '</div></div>',
      fourthKpiHtml,
      '</div>',
      '<h2>' + distH2 + '</h2>',
      stepSvgHtml,
      '<h2>2. Cross-Classroom 5-Minute DI Priority Groups</h2>',
      groupsHtml,
      '<h2>3. Classroom-by-Classroom Rollup</h2>',
      classRollupHtml,
      '<div class="equity"><strong>Multilingual Equity Check:</strong> ' + escH(p.l1EquityNote || (isMathB ? 'Review multilingual learners\' home-language math vocabulary and visual CRA models before changing intervention tier.' : 'Review multilingual learners\' home-language transfer notes before changing intervention tier.')) + '</div>',
      '<section class="action-box" data-mtss-action-plan="1">',
      '<h2>4. 2-Week Action Plan &amp; Team Sign-Off</h2>',
      '<div class="action-grid">',
      '<div class="action-cell"><strong>Priority Push-In &amp; 5-Min DI Focus (Next 2 Weeks)</strong><div class="write-line"></div><div class="write-line"></div></div>',
      '<div class="action-cell"><strong>Minutes Coaching &amp; Follow-Up Owner</strong><div class="write-line"></div><div class="write-line"></div></div>',
      '</div>',
      '<p class="sigs">Principal / MTSS Lead: _______________________ &nbsp;&nbsp; Coach / Specialist: _______________________ &nbsp;&nbsp; Next Huddle: ____________</p>',
      '</section>',
      '<p class="disc">' + escH(p.disclaimer || 'Criterion-referenced MTSS data-team brief — informal instructional monitoring, not a standardized norm or formal diagnosis.') + '</p>',
      '</main></body></html>',
    ].join('\n');
  }
  var CLASS_MAILBOX_URL_RE = /^https:\/\/script\.google\.com\/(?:a\/macros\/([A-Za-z0-9.-]+)\/|macros\/)s\/[A-Za-z0-9_-]+\/exec$/;
  var MAILBOX_LITE_HONEST_MSG = 'Mailbox Lite (6-hr cache, E2EE) stays end-to-end encrypted to the packets-class.html tab where the session was opened. Save or download results from packets-class.html, then drop those JSON/CSV files into Section 2 below to inspect them completely offline.';

  function safeJsonParse(raw) {
    try {
      return JSON.parse(String(raw || ''), function (k, v) {
        return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v;
      });
    } catch (_) {
      return null;
    }
  }

  function cleanSingleLine(value, maxLen) {
    return String(value == null ? '' : value)
      .replace(/[\r\n\t]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, maxLen || 140);
  }

  function validateClassMailboxUrl(rawUrl) {
    var u = String(rawUrl || '').trim();
    if (!u || u.length > 1024 || !CLASS_MAILBOX_URL_RE.test(u)) {
      return { ok: false, error: 'Enter a Full Class Mailbox Web App URL ending in /exec (https://script.google.com/macros/s/.../exec).' };
    }
    try {
      if (new URL(u).href !== u) {
        return { ok: false, error: 'Use a clean https://script.google.com/.../exec address.' };
      }
    } catch (_) {
      return { ok: false, error: 'Enter a valid https://script.google.com/.../exec address.' };
    }
    return { ok: true, url: u };
  }

  function diLinkForStep(step, words, studentCodes) {
    var s = Math.max(1, Math.min(16, Number(step) || 1));
    var info = DI_STUDIOS_BY_STEP[s] || DI_STUDIOS_BY_STEP[3];
    return {
      href: appendDiHandoffHash(info.href, {
        words: words,
        learners: studentCodes,
        isMath: false,
        step: s,
        from: 'console',
      }),
      label: info.label,
    };
  }

  function computeSessionFingerprint(s, isMathSess, sessMs, sessStep) {
    if (!s || typeof s !== 'object') return '';
    var sid = cleanSingleLine(s.sessionId || s.id || '', 120);
    if (sid) return 'sid:' + sid;
    var learner = cleanSingleLine(s.learner || s.learnerCode || s.learnerName || s.studentName || '', 48).toLowerCase();
    var tsStr = cleanSingleLine(s.finishedAt || s.finishedLocal || s.updatedAt || s.startedAt || s.startedLocal || '', 48);
    var src = cleanSingleLine(s.sourceFile || '', 80);
    if (!tsStr && !src) return '';
    var secs = Math.round(Number(sessMs || 0) / 1000);
    var itemsLen = Array.isArray(s.items) ? s.items.length : 0;
    return 'fp:' + [learner, isMathSess ? 'm' : 'r', tsStr, src, secs, Number(sessStep || 0), itemsLen].join('|');
  }

  function decorateSessionMeta(sessObj, extra) {
    if (!sessObj || typeof sessObj !== 'object' || Array.isArray(sessObj)) return null;
    var out = Object.assign({}, sessObj);
    if (!out.learner) {
      out.learner = cleanSingleLine(out.learnerName || (extra && extra.studentName) || (out.meta && out.meta.learner) || '', 64) || 'Reader';
    }
    if (!out.classCode && !out.classId && !out.className && extra) {
      var clsHint = cleanSingleLine(extra.classCode || extra.className || extra.classId || '', 64);
      if (clsHint) out.classCode = clsHint;
    }
    return out;
  }

  async function extractSessionsFromText(rawText, fileName, reader, meta) {
    var txt = String(rawText || '');
    if (txt.charCodeAt(0) === 0xFEFF) txt = txt.slice(1);
    var trimmed = txt.trim();
    if (!trimmed) return [];

    if (trimmed.charAt(0) === '{' || trimmed.charAt(0) === '[') {
      var parsed = safeJsonParse(trimmed);
      if (Array.isArray(parsed)) {
        return parsed.map(function (entry) { return decorateSessionMeta(entry, meta); }).filter(function (s) {
          return s && (Array.isArray(s.items) || s.kind === 'alloflow-take-home-result' || s.score);
        });
      }
      if (parsed && typeof parsed === 'object') {
        if (parsed.kind === 'alloflow-student-backpack/2' || parsed.kind === 'alloflow-packets-stem-session') {
          if (reader && typeof reader.read === 'function') {
            try {
              var rb = await reader.read(txt, { name: fileName || 'submission.json' });
              if (rb && rb.ok && Array.isArray(rb.sessions) && rb.sessions.length) {
                return rb.sessions.map(function (s) { return decorateSessionMeta(s, meta); }).filter(Boolean);
              }
            } catch (_) {}
          }
        }
        if (Array.isArray(parsed.sessions) && parsed.sessions.length) {
          return parsed.sessions.map(function (entry) { return decorateSessionMeta(entry, parsed); }).filter(Boolean);
        }
        if (parsed.takeHomeResult && typeof parsed.takeHomeResult === 'object') {
          var wrapped = decorateSessionMeta(parsed.takeHomeResult, {
            studentName: parsed.studentName || parsed.learner,
            classCode: parsed.classCode || parsed.className || (meta && meta.classCode) || '',
          });
          return wrapped ? [wrapped] : [];
        }
        if (parsed.kind === 'alloflow-take-home-result' || Array.isArray(parsed.items)) {
          var direct = decorateSessionMeta(parsed, meta);
          return direct ? [direct] : [];
        }
        if (typeof parsed.csv === 'string' || typeof parsed.text === 'string') {
          var innerTxt = typeof parsed.csv === 'string' ? parsed.csv : parsed.text;
          return extractSessionsFromText(innerTxt, fileName || parsed.name || 'submission.csv', reader, meta);
        }
      }
    }

    if (reader && typeof reader.read === 'function') {
      try {
        var r = await reader.read(txt, { name: fileName || 'submission' });
        if (r && r.ok) {
          if (Array.isArray(r.sessions) && r.sessions.length) {
            return r.sessions.map(function (s) { return decorateSessionMeta(s, meta); }).filter(Boolean);
          }
          if (r.bundle && Array.isArray(r.bundle.sessions) && r.bundle.sessions.length) {
            return r.bundle.sessions.map(function (s) { return decorateSessionMeta(s, meta); }).filter(Boolean);
          }
        }
      } catch (_) {}
    }
    return [];
  }


  function buildLocalBoardFromSessions(sessions, options) {
    var opts = options && typeof options === 'object' ? options : {};
    var sourceTag = opts.source || 'local';
    var groupByClass = Boolean(opts.groupByClass);
    var defaultClassId = opts.defaultClassId || 'local_drop';
    var defaultClassName = opts.defaultClassName || 'Dropped Local Files';
    var schoolId = opts.schoolId || (sourceTag === 'class_mailbox' ? 'mailbox_school' : 'local_school');
    var schoolName = opts.schoolName || (sourceTag === 'class_mailbox' ? 'Full Class Mailbox (Google Drive)' : 'Local Dropped Files');
    var gradeBandLabel = opts.gradeBand || (sourceTag === 'class_mailbox' ? 'Class Mailbox' : 'Local');

    var stepDist = {};
    for (var sd = 1; sd <= 17; sd += 1) stepDist[sd] = 0;

    var latestAnchorTs = 0;
    (sessions || []).forEach(function (s) {
      var ts = Date.parse(String((s && (s.finishedAt || s.finishedLocal || s.updatedAt || s.startedAt)) || ''));
      if (isFinite(ts) && ts > latestAnchorTs) latestAnchorTs = ts;
    });
    if (!latestAnchorTs) latestAnchorTs = Date.now();

    var byClass = Object.create(null);
    var globalSkillMap = Object.create(null);

    function slugClassId(label) {
      var slug = String(label || '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 40);
      return slug ? ('cls_' + slug) : defaultClassId;
    }

    function ensureClassBucket(rawClassLabel) {
      var cleanLabel = groupByClass ? cleanSingleLine(rawClassLabel, 80) : '';
      var cid = cleanLabel ? slugClassId(cleanLabel) : defaultClassId;
      var cname = cleanLabel || defaultClassName;
      if (!byClass[cid]) {
        byClass[cid] = {
          info: { id: cid, school_id: schoolId, name: cname, grade_band: gradeBandLabel },
          byStudent: Object.create(null),
          skillMap: Object.create(null),
        };
      }
      return byClass[cid];
    }

    function recordOralReading(st, wcpmVal, accVal, tsMs, meta) {
      var m = meta && typeof meta === 'object' ? meta : {};
      var isUntimed = Boolean(m.untimed);
      var wRaw = Number(wcpmVal);
      var w = (!isUntimed && isFinite(wRaw) && wRaw > 0) ? Math.round(wRaw) : null;
      var acc = (accVal != null && accVal !== '' && isFinite(Number(accVal)))
        ? Math.max(0, Math.min(100, Math.round(Number(accVal))))
        : null;
      var scRaw = m.selfCorrections != null ? m.selfCorrections : m.self_corrections;
      var sc = (scRaw != null && scRaw !== '' && isFinite(Number(scRaw)))
        ? Math.max(0, Math.round(Number(scRaw)))
        : null;
      if (!isUntimed && w == null) return;
      var histEntry = { ts: tsMs, wcpm: w, accuracyPct: acc, selfCorrections: sc, untimed: isUntimed };
      var dup = st.oralHistory.some(function (h) {
        return h.ts === histEntry.ts && h.wcpm === histEntry.wcpm && h.accuracyPct === histEntry.accuracyPct && h.selfCorrections === histEntry.selfCorrections && h.untimed === histEntry.untimed;
      });
      if (!dup) st.oralHistory.push(histEntry);
      if (st.latestOralTs < 0 || tsMs >= st.latestOralTs) {
        if (w != null) {
          st.latestWcpm = w;
          st.latestOralUntimed = false;
        } else if (isUntimed) {
          st.latestOralUntimed = true;
        }
        st.latestOralAccuracy = acc;
        st.latestOralSc = sc;
        st.latestOralTs = tsMs;
      }
    }

    function recordSkillAlert(bucket, st, code, al) {
      var prev = st.alertMap[al.id];
      var mergedAl;
      if (prev) {
        mergedAl = Object.assign({}, prev, {
          step: prev.step || al.step,
          skillCode: prev.skillCode || al.skillCode,
          skillName: pickRicherSkillName(prev.skillName, al.skillName, prev.skillCode || al.skillCode, prev.step || al.step),
          word: prev.word || al.word || '',
          l1Note: prev.l1Note || al.l1Note || '',
          studioHref: prev.studioHref || al.studioHref || '',
          studioLabel: prev.studioLabel || al.studioLabel || '',
          domain: prev.domain || al.domain || 'reading',
          misconceptionCode: prev.misconceptionCode || al.misconceptionCode || '',
          misconceptionLabel: prev.misconceptionLabel || al.misconceptionLabel || '',
          misconceptionNote: prev.misconceptionNote || al.misconceptionNote || '',
          firstResponse: prev.firstResponse || al.firstResponse || '',
          lastResponse: prev.lastResponse || al.lastResponse || '',
          expectedResponse: prev.expectedResponse || al.expectedResponse || '',
          prompt: prev.prompt || al.prompt || '',
          missedResponses: (Array.isArray(prev.missedResponses) && prev.missedResponses.length)
            ? prev.missedResponses
            : (Array.isArray(al.missedResponses) ? al.missedResponses : []),
        });
      } else {
        mergedAl = Object.assign({}, al);
      }
      st.alertMap[al.id] = mergedAl;
      [bucket.skillMap, globalSkillMap].forEach(function (mapObj) {
        if (!mapObj[mergedAl.id]) {
          mapObj[mergedAl.id] = {
            id: mergedAl.id, step: mergedAl.step, skillCode: mergedAl.skillCode, skillName: mergedAl.skillName,
            students: [], words: [], l1Notes: [], evidenceItems: [],
            studioHref: mergedAl.studioHref || '', studioLabel: mergedAl.studioLabel || '', domain: mergedAl.domain || 'reading',
          };
        }
        var g = mapObj[mergedAl.id];
        g.skillName = pickRicherSkillName(g.skillName, mergedAl.skillName, g.skillCode || mergedAl.skillCode, g.step || mergedAl.step);
        if (!g.students.some(function (x) { return x.code === code; })) {
          g.students.push({ code: code, displayAlias: code });
        }
        if (al.word && g.words.indexOf(al.word) < 0) g.words.push(al.word);
        if (al.l1Note && g.l1Notes.indexOf(al.l1Note) < 0) g.l1Notes.push(al.l1Note);
        if (al.misconceptionLabel || al.misconceptionNote || al.firstResponse || al.expectedResponse) {
          var evKey = [code, al.misconceptionLabel || '', al.firstResponse || '', al.expectedResponse || ''].join('|');
          if (!g.evidenceItems.some(function (ev) { return ev._key === evKey; }) && g.evidenceItems.length < 10) {
            g.evidenceItems.push({
              _key: evKey,
              code: code,
              word: al.word || '',
              misconceptionCode: al.misconceptionCode || '',
              misconceptionLabel: al.misconceptionLabel || '',
              misconceptionNote: al.misconceptionNote || '',
              firstResponse: al.firstResponse || '',
              expectedResponse: al.expectedResponse || '',
            });
          }
        }
        if (mergedAl.studioHref && !g.studioHref) g.studioHref = mergedAl.studioHref;
        if (mergedAl.studioLabel && !g.studioLabel) g.studioLabel = mergedAl.studioLabel;
      });
    }

    function buildSkillGroupList(mapObj) {
      return Object.keys(mapObj).map(function (k) {
        var g = mapObj[k];
        var isMathGrp = g.domain === 'math';
        var codes = g.students.map(function (x) { return x.code; }).join(',');
        var mathFallbackDi = isMathGrp ? mathDiStudioForStep(g.step) : null;
        var readFallbackDi = !isMathGrp ? diLinkForStep(g.step, g.words, g.students) : null;
        var baseDiHref = isMathGrp
          ? (g.studioHref || (mathFallbackDi ? mathFallbackDi.href : 'packets-math-studio.html'))
          : (g.studioHref || (readFallbackDi ? readFallbackDi.href : 'packets-chain-teach.html'));
        var diLabel = isMathGrp
          ? (g.studioLabel || (mathFallbackDi ? mathFallbackDi.label : ('Launch 5-min Live DI Script (Step ' + g.step + ')')))
          : (g.studioLabel || (readFallbackDi ? readFallbackDi.label : ('Launch 5-min Live DI Script (Step ' + g.step + ')')));
        var di = {
          href: appendDiHandoffHash(baseDiHref, {
            learners: g.students,
            words: g.words,
            problems: (Array.isArray(g.problems) && g.problems.length) ? g.problems : (isMathGrp ? g.words : []),
            isMath: isMathGrp,
            step: g.step,
            from: 'console',
          }),
          label: diLabel,
        };
        var wkStudio = studioKeyForGroup(g, isMathGrp);
        var wkProblems = isMathGrp
          ? (Array.isArray(g.problems) && g.problems.length ? g.problems : (Array.isArray(g.words) ? g.words : []))
              .map(function (p) { return cleanSingleLine(p, 80); }).filter(Boolean).slice(0, 12)
          : [];
        var wkHref = 'packets-week-planner.html#learners=' + encodeURIComponent(codes)
          + '&group=' + encodeURIComponent('Step ' + g.step + ' — ' + g.skillName)
          + '&studio=' + encodeURIComponent(wkStudio)
          + '&domain=' + (isMathGrp ? 'math' : 'reading')
          + (isMathGrp
            ? (wkProblems.length ? ('&problems=' + encodeURIComponent(wkProblems.join('\n'))) : '')
            : (g.words && g.words.length ? ('&words=' + encodeURIComponent(g.words.join(','))) : ''));
        return {
          id: g.id, step: g.step, skillCode: g.skillCode, skillName: g.skillName, domain: g.domain || 'reading',
          students: g.students, studentCount: g.students.length,
          words: g.words, l1Notes: g.l1Notes.slice(),
          evidenceItems: (g.evidenceItems || []).map(function (ev) {
            return {
              code: ev.code,
              word: ev.word,
              misconceptionCode: ev.misconceptionCode,
              misconceptionLabel: ev.misconceptionLabel,
              misconceptionNote: ev.misconceptionNote,
              firstResponse: ev.firstResponse,
              expectedResponse: ev.expectedResponse,
            };
          }),
          diStudioHref: di.href, diStudioLabel: di.label,
          skillBuilderHref: isMathGrp ? ('packets-math-pathway.html#step=' + g.step + '&builder=1') : ('packets-pathway.html#step=' + g.step + '&builder=1'),
          weekPlannerHref: wkHref,
          oralCheckHref: 'packets-literacy-cbm.html',
        };
      }).sort(function (a, b) { return b.students.length - a.students.length || a.step - b.step; });
    }

    function isUnscoredItem(it) {
      if (!it || typeof it !== 'object') return true;
      var act = String(it.activity || '').toLowerCase();
      var itemIdStr = String(it.itemId || it.id || '').toLowerCase();
      return it.scored === false
        || it.practice === true
        || act === 'pathway_oral_wcpm'
        || act === 'pathway_oral_untimed'
        || act === 'pathway_warmup'
        || act === 'pathway_needs_teacher'
        || act === 'pathway_placement'
        || /^minibook_step_/i.test(act)
        || /^minibook_step_/i.test(itemIdStr);
    }

    var seenExplicitSid = Object.create(null);
    var mergedSessionIdMap = Object.create(null);
    var globalOralQueue = [];
    var seenOralClipIds = Object.create(null);

    (sessions || []).forEach(function (s, sIdx) {
      if (!s || typeof s !== 'object') return;
      var explicitSid = cleanSingleLine(s.sessionId || '', 120);
      if (explicitSid) {
        if (seenExplicitSid[explicitSid]) return;
        seenExplicitSid[explicitSid] = true;
      }
      var code = cleanSingleLine(s.learner || s.learnerCode || s.learnerName || s.studentName || 'Reader', 64) || 'Reader';
      var sAct = String(s.activity || '').toLowerCase();
      var sessDomRaw = String(s.domain || s.pathwayDomain || '').toLowerCase();
      var sIdTitleHay = [s.lessonId || '', s.packetId || '', s.lessonTitle || '', s.title || '', s.sourceFile || ''].join(' ');
      var isTypingSession = sessDomRaw === 'typing' || sAct === 'typing_practice' || /^typing_/.test(sAct)
        || /^typing[-_]practice/i.test(String(s.packetId || '')) || Boolean(s.typingMetrics && typeof s.typingMetrics === 'object');
      var isStemSession = !isTypingSession && (sessDomRaw === 'stem' || sAct === 'stem_lab_standalone'
        || /^stem[-_]/i.test(String(s.packetId || '')) || Boolean(s.stemMetrics && typeof s.stemMetrics === 'object'));
      var isMathSession = !isTypingSession && !isStemSession && (sessDomRaw === 'math' || sAct === 'guided_math_pathway' || /^manip_/.test(sAct) || /^math_/.test(sAct)
        || /^(?:data|geom|coord|ratio|balance|time|fraction|area_model|number_line|place_value)_teach$/.test(sAct)
        || /guided[-_ ]math|(?:data|geom|coord|ratio|balance|time|fraction|area-model|number-line|place-value|math)-teach/i.test(sIdTitleHay)
        || (Array.isArray(s.items) && s.items.some(function (it) { return /^manip_|^math_|guided_math_pathway|^(?:data|geom|coord|ratio)_teach$/.test(String((it && it.activity) || '').toLowerCase()); })));
      var maxSessStep = isMathSession ? 17 : 16;
      var bucket = ensureClassBucket(s.classCode || s.className || s.classId || '');
      if (!bucket.byStudent[code]) {
        bucket.byStudent[code] = {
          code: code, displayAlias: code, domain: isTypingSession ? 'typing' : (isMathSession ? 'math' : 'reading'), classId: bucket.info.id,
          initialStep: null, currentStep: null, readingStep: null, mathStep: null,
          explicitReadingStep: null, explicitMathStep: null,
          explicitInitialStep: null, explicitCurrentStep: null,
          inferredReadingHints: [], inferredMathHints: [],
          literacyStrands: [], literacyZone: '',
          weeklyMs: 0, readingMs: 0, mathMs: 0, typingMs: 0, stemMs: 0,
          typingAcc: null,
          stemLabs: [],
          stemLabKeys: Object.create(null),
          weeklyGoalMin: null, homeLanguage: '', untimedMode: false,
          itemsTotal: 0, itemsFirstTry: 0,
          latestWcpm: null, latestOralAccuracy: null, latestOralSc: null, latestOralUntimed: false, latestOralTs: -1,
          oralHistory: [],
          cbmMetrics: { maze: null, nwf: null, lnf: null, ran: null },
          writingSamples: [],
          writingSampleKeys: Object.create(null),
          oralClips: [],
          alertMap: Object.create(null),
          teacherChecks: [],
          teacherCheckKeys: Object.create(null),
          datedPoints: [],
          sessionIdMap: Object.create(null),
        };
      }
      var st = bucket.byStudent[code];
      var sAc = extractSessionAccommodations(s);
      if (sAc.untimedMode) st.untimedMode = true;
      if (sAc.homeLanguage && (!st.homeLanguage || sAc.homeLanguage !== 'en')) {
        st.homeLanguage = sAc.homeLanguage;
      }
      if (sAc.weeklyGoalMin != null) {
        if (st.weeklyGoalMin == null || sAc.weeklyGoalMin !== 45) {
          st.weeklyGoalMin = sAc.weeklyGoalMin;
        }
      }
      if (!isTypingSession && !isStemSession) {
        if (st.domain === 'typing') st.domain = isMathSession ? 'math' : 'reading';
        else if ((isMathSession && st.domain !== 'math') || (!isMathSession && st.domain === 'math')) st.domain = 'combined';
      }
      var rawSessTs = Date.parse(String(s.finishedAt || s.finishedLocal || s.updatedAt || s.startedAt || s.startedLocal || ''));
      var sessionTs = isFinite(rawSessTs) ? rawSessTs : sIdx;
      var sessMs = Math.max(60000, Number(
        s.activeMs
        || (s.activeS ? Number(s.activeS) * 1000 : 0)
        || s.durationMs
        || (s.durationS ? Number(s.durationS) * 1000 : 0)
        || (Number(s.weeklyMinutes || 0) * 60000)
        || 0
      ));
      st.weeklyMs += sessMs;
      if (isTypingSession) {
        st.typingMs = (st.typingMs || 0) + sessMs;
        if (!st.typingAcc) {
          st.typingAcc = {
            sessionsCount: 0, latestWpm: 0, bestWpm: 0, accSum: 0, accCount: 0,
            masteryLevel: 0, activeMs: 0, latestTs: -1, latestLayout: 'qwerty',
            accommodationsMap: Object.create(null), errorChars: Object.create(null),
            slowKeysMap: Object.create(null)
          };
        }
        var tmObj = (s.typingMetrics && typeof s.typingMetrics === 'object') ? s.typingMetrics : {};
        st.typingAcc.sessionsCount += 1;
        st.typingAcc.activeMs += sessMs;
        var wVal = Math.max(0, Math.round(Number(tmObj.wpm) || 0));
        var aVal = Number(tmObj.accuracyPct != null ? tmObj.accuracyPct : tmObj.accuracy);
        if (isFinite(aVal)) { st.typingAcc.accSum += aVal; st.typingAcc.accCount += 1; }
        if (tmObj.metricComparable !== false && wVal > st.typingAcc.bestWpm) st.typingAcc.bestWpm = wVal;
        if (Number(tmObj.masteryLevel) > st.typingAcc.masteryLevel) st.typingAcc.masteryLevel = Math.round(Number(tmObj.masteryLevel));
        if (sessionTs >= st.typingAcc.latestTs) {
          st.typingAcc.latestTs = sessionTs;
          st.typingAcc.latestWpm = wVal;
          if (tmObj.keyboardLayout) st.typingAcc.latestLayout = String(tmObj.keyboardLayout);
        }
        if (Array.isArray(tmObj.accommodationsUsed)) {
          tmObj.accommodationsUsed.forEach(function (a) { if (a) st.typingAcc.accommodationsMap[String(a)] = true; });
        }
        if (tmObj.topErrorChars && typeof tmObj.topErrorChars === 'object') {
          Object.keys(tmObj.topErrorChars).forEach(function (ch) {
            st.typingAcc.errorChars[ch] = (st.typingAcc.errorChars[ch] || 0) + (Number(tmObj.topErrorChars[ch]) || 0);
          });
        }
        if (Array.isArray(tmObj.slowestKeys)) {
          tmObj.slowestKeys.forEach(function (sk) {
            if (!sk || !sk.key) return;
            var kCh = String(sk.key).trim().slice(0, 8).toLowerCase();
            var msVal = Math.max(0, Math.round(Number(sk.medianMs || sk.ewmaMs) || 0));
            if (kCh && msVal > (st.typingAcc.slowKeysMap[kCh] || 0)) st.typingAcc.slowKeysMap[kCh] = msVal;
          });
        }
      } else if (isStemSession) {
        st.stemMs = (st.stemMs || 0) + sessMs;
        var smObj = (s.stemMetrics && typeof s.stemMetrics === 'object') ? s.stemMetrics : {};
        var stemKey = String(smObj.toolId || s.packetId || s.title || 'stem').toLowerCase();
        var stemRec = {
          toolId: cleanSingleLine(smObj.toolId || s.packetId || 'stem', 32),
          toolTitle: cleanSingleLine(smObj.toolTitle || s.title || 'STEM Lab', 64),
          milestonesDone: Math.max(0, Math.round(Number(smObj.milestonesDone) || 0)),
          milestonesTotal: Math.max(1, Math.round(Number(smObj.milestonesTotal) || 4)),
          summary: cleanSingleLine(smObj.summary || '', 120),
          cer: smObj.cer && typeof smObj.cer === 'object' ? smObj.cer : null,
        };
        if (!st.stemLabKeys[stemKey]) {
          st.stemLabKeys[stemKey] = st.stemLabs.length + 1;
          st.stemLabs.push(stemRec);
        } else {
          st.stemLabs[st.stemLabKeys[stemKey] - 1] = stemRec;
        }
      } else if (isMathSession) st.mathMs += sessMs;
      else st.readingMs += sessMs;

      if (Array.isArray(s.teacherChecks)) {
        s.teacherChecks.forEach(function (rawChk) {
          var norm = normalizeTeacherCheck(rawChk, isMathSession ? 'math' : 'reading');
          if (!norm) return;
          var cKey = [norm.domain, norm.date || norm.taughtAt, norm.step, norm.skillName, norm.observation, norm.note].join('|');
          if (st.teacherCheckKeys[cKey]) return;
          st.teacherCheckKeys[cKey] = true;
          st.teacherChecks.push(norm);
        });
      }

      var explicitSessStep = 0;
      var titleAndId = [s.title || '', s.lessonTitle || '', s.lessonId || '', s.packetId || '', s.sourceFile || ''].join(' ');
      var isExplicitPathway = Boolean(
        sAct === 'guided_reading_pathway' || sAct === 'guided_math_pathway'
        || /guided[-_ ](?:reading|math)[-_ ]pathway/i.test(titleAndId)
        || (s.score && (s.score.measure === 'guided_pathway' || s.score.measure === 'guided_math_pathway'))
        || (s.pathwayStep != null && Number(s.pathwayStep) > 0)
        || (s.packet && s.packet.pathwayStep != null && Number(s.packet.pathwayStep) > 0)
      );
      var titleM = /guided-math-pathway-step-(\d+)/i.exec(titleAndId)
        || /guided-math-step-(\d+)/i.exec(titleAndId)
        || /guided math step (\d+)/i.exec(titleAndId)
        || /decodable-book-step-(\d+)/i.exec(titleAndId)
        || /step\s+(\d+)/i.exec(titleAndId);
      if (titleM) explicitSessStep = Math.max(explicitSessStep, Math.min(maxSessStep, Number(titleM[1]) || 0));
      if (s.score && (s.score.measure === 'guided_pathway' || s.score.measure === 'guided_math_pathway')) {
        var scVal = Number(s.score.value != null ? s.score.value : s.score.score);
        if (scVal > 0) explicitSessStep = Math.max(explicitSessStep, Math.min(maxSessStep, Math.round(scVal)));
      }
      var directSessStep = Number(
        s.currentStep != null ? s.currentStep
          : (s.pathwayStep != null ? s.pathwayStep : (s.packet && s.packet.pathwayStep))
      );
      if (isFinite(directSessStep) && directSessStep > 0) {
        explicitSessStep = Math.max(explicitSessStep, Math.min(maxSessStep, Math.round(directSessStep)));
      }
      var waveMeta = !isMathSession ? inferLiteracyWaveMeta(s) : null;
      var mathMetaStep = isMathSession ? inferMathStepFromMetadata(titleAndId, sAct) : 0;
      if (isMathSession && !explicitSessStep && mathMetaStep > 0) {
        st.inferredMathHints.push({ step: mathMetaStep, ts: sessionTs, idx: sIdx });
      }
      if (!isMathSession && waveMeta) {
        if (waveMeta.strand && st.literacyStrands.indexOf(waveMeta.strand) < 0) st.literacyStrands.push(waveMeta.strand);
        if (!isExplicitPathway && !explicitSessStep && waveMeta.step > 0) {
          st.inferredReadingHints.push({
            step: waveMeta.step,
            zone: waveMeta.zone || '',
            ts: sessionTs,
            idx: sIdx,
          });
        }
      }
      var sessionStepHint = explicitSessStep || (isMathSession ? mathMetaStep : (waveMeta ? waveMeta.step : 0)) || 0;

      // Extract CBM-Maze, NWF, LNF, RAN alongside ORF
      var sessMeasure = String(s.measure || (s.score && s.score.measure) || '').toLowerCase();
      var scoreNumeric = s.score
        ? (s.score.score != null ? Number(s.score.score) : (s.score.value != null ? Number(s.score.value) : null))
        : (s.value != null ? Number(s.value) : null);
      var scoreAcc = (s.score && s.score.accuracyPct != null)
        ? Number(s.score.accuracyPct)
        : (s.summary && s.summary.accuracyPct != null ? Number(s.summary.accuracyPct) : null);
      var sessDateStr = cleanSingleLine(s.date || String(s.finishedAt || s.finishedLocal || '').slice(0, 10), 20);
      if (sessMeasure === 'maze_correct_3m' || (Array.isArray(s.items) && s.items.some(function (x) { return x && String(x.activity || '').toLowerCase() === 'maze_reading'; }))) {
        var mazeScore = (scoreNumeric != null && isFinite(scoreNumeric))
          ? Math.round(scoreNumeric)
          : (Array.isArray(s.items) ? s.items.filter(function (x) { return x && !x.practice && x.correct === true; }).length : null);
        if (mazeScore != null && (!st.cbmMetrics.maze || sessionTs >= st.cbmMetrics.maze.ts)) {
          st.cbmMetrics.maze = { score: mazeScore, accuracyPct: isFinite(scoreAcc) ? Math.round(scoreAcc) : null, form: cleanSingleLine(s.form || '', 16), date: sessDateStr, ts: sessionTs };
        }
      }
      if (sessMeasure === 'cbm_nwf_cls' || sessMeasure === 'nwf' || sessMeasure === 'nwf_cls') {
        if (scoreNumeric != null && isFinite(scoreNumeric) && (!st.cbmMetrics.nwf || sessionTs >= st.cbmMetrics.nwf.ts)) {
          var wwrVal = s.score && s.score.wwr != null && isFinite(Number(s.score.wwr)) ? Math.round(Number(s.score.wwr)) : null;
          st.cbmMetrics.nwf = { cls: Math.round(scoreNumeric), wwr: wwrVal, accuracyPct: isFinite(scoreAcc) ? Math.round(scoreAcc) : null, date: sessDateStr, ts: sessionTs };
        }
      }
      if (sessMeasure === 'cbm_lnf_lpm' || sessMeasure === 'lnf') {
        if (scoreNumeric != null && isFinite(scoreNumeric) && (!st.cbmMetrics.lnf || sessionTs >= st.cbmMetrics.lnf.ts)) {
          st.cbmMetrics.lnf = { lpm: Math.round(scoreNumeric), accuracyPct: isFinite(scoreAcc) ? Math.round(scoreAcc) : null, date: sessDateStr, ts: sessionTs };
        }
      }
      if (sessMeasure === 'cbm_ran_sec' || sessMeasure === 'cbm_ran_ipm' || sessMeasure === 'ran') {
        if (scoreNumeric != null && isFinite(scoreNumeric) && (!st.cbmMetrics.ran || sessionTs >= st.cbmMetrics.ran.ts)) {
          st.cbmMetrics.ran = { value: Math.round(scoreNumeric), unit: sessMeasure === 'cbm_ran_ipm' ? 'IPM' : 's', accuracyPct: isFinite(scoreAcc) ? Math.round(scoreAcc) : null, date: sessDateStr, ts: sessionTs };
        }
      }
      if ((sessMeasure === 'cbm_orf_wcpm' || sessMeasure === 'orf') && ((scoreNumeric != null && scoreNumeric > 0) || (s.score && s.score.untimed))) {
        recordOralReading(st, scoreNumeric, scoreAcc, sessionTs, {
          selfCorrections: s.score ? (s.score.selfCorrections != null ? s.score.selfCorrections : s.score.self_corrections) : null,
          untimed: Boolean(s.score && s.score.untimed),
        });
      }
      if (Array.isArray(s.oralClips)) {
        s.oralClips.slice(0, 3).forEach(function (rawClip) {
          var cleanClip = sanitizeOralClip(rawClip, code);
          if (!cleanClip) return;
          if (!seenOralClipIds[cleanClip.id]) {
            seenOralClipIds[cleanClip.id] = true;
            globalOralQueue.push(cleanClip);
          }
          if (!st.oralClips.some(function (c) { return c.id === cleanClip.id; }) && st.oralClips.length < 6) {
            st.oralClips.push(cleanClip);
          }
        });
      }
      if (Array.isArray(s.oralChecks)) {
        s.oralChecks.forEach(function (oc, ocIdx) {
          if (!oc || typeof oc !== 'object') return;
          if (Number(oc.step) > 0) explicitSessStep = Math.max(explicitSessStep, Math.min(maxSessStep, Math.round(Number(oc.step))));
          var ocRawTs = Date.parse(String(oc.recordedAt || oc.at || oc.date || ''));
          var ocTs = isFinite(ocRawTs) ? ocRawTs : (sessionTs + ocIdx);
          if (Number(oc.wcpm) > 0 || oc.untimed === true || oc.accuracyPct != null || oc.accuracy_pct != null) {
            recordOralReading(st, oc.wcpm, oc.accuracyPct != null ? oc.accuracyPct : oc.accuracy_pct, ocTs, {
              selfCorrections: oc.selfCorrections != null ? oc.selfCorrections : oc.self_corrections,
              untimed: Boolean(oc.untimed),
            });
          }
        });
      }

      if (explicitSessStep > 0) {
        var clampedPre = Math.min(maxSessStep, explicitSessStep);
        if (isMathSession) st.explicitMathStep = Math.max(st.explicitMathStep || 0, Math.min(17, clampedPre));
        else st.explicitReadingStep = Math.max(st.explicitReadingStep || 0, Math.min(16, clampedPre));
      } else if (isExplicitPathway) {
        if (isMathSession && !st.explicitMathStep) st.explicitMathStep = 1;
        else if (!isMathSession && !st.explicitReadingStep) st.explicitReadingStep = 1;
      }

      var sessItems = Array.isArray(s.items) ? s.items : [];
      var scoredSessItems = sessItems.filter(function (it) { return !isUnscoredItem(it); });
      var sessCorrect = scoredSessItems.filter(function (it) {
        return it.correct === true || it.correct === 1 || String(it.correct).toLowerCase() === 'true';
      }).length;
      var sessFirst = scoredSessItems.filter(function (it) {
        var isOk = it.correct === true || it.correct === 1 || String(it.correct).toLowerCase() === 'true';
        var triesN = Number(it.tries || it.attempts || it.steps_seen || 1);
        return isOk && (it.firstTry === true || (it.firstTry == null && triesN <= 1));
      }).length;
      if (isFinite(rawSessTs)) {
        st.datedPoints.push({
          ts: rawSessTs,
          step: explicitSessStep > 0 ? explicitSessStep : (isExplicitPathway ? 1 : null),
          mins: Math.round(sessMs / 60000),
          masteryPct: scoredSessItems.length ? Math.round((sessFirst / scoredSessItems.length) * 100) : null,
          wcpm: s.latestWcpm != null ? Number(s.latestWcpm) : null,
        });
      }
      // Generate skill alerts & DI small groups when accuracy < 70% on Wave 1-80 non-pathway returns (or Math studio returns)
      if (!isExplicitPathway && scoredSessItems.length >= 2) {
        var sessAccPct = Math.round((sessCorrect / scoredSessItems.length) * 100);
        if (sessAccPct < 70) {
          var missedItemWords = [];
          scoredSessItems.forEach(function (it) {
            var isOk = it.correct === true || it.correct === 1 || String(it.correct).toLowerCase() === 'true';
            if (!isOk) {
              var mw = cleanSingleLine(it.word || it.target || '', 60);
              if (mw && missedItemWords.indexOf(mw) < 0 && missedItemWords.length < 6) missedItemWords.push(mw);
            }
          });
          if (!isMathSession && waveMeta) {
            var wAlertId = 'wave_' + waveMeta.strand + '_s' + waveMeta.step;
            missedItemWords.concat(missedItemWords.length ? [] : ['']).forEach(function (mw) {
              recordSkillAlert(bucket, st, code, {
                id: wAlertId,
                step: waveMeta.step,
                skillCode: waveMeta.skillCode,
                skillName: waveMeta.skillName + ' (' + sessAccPct + '% acc)',
                word: mw,
                l1Note: '',
                studioHref: waveMeta.studioHref,
                studioLabel: waveMeta.studioLabel,
                domain: 'reading',
              });
            });
          } else if (isMathSession && sessionStepHint > 0) {
            var mDi = mathDiStudioForStep(sessionStepHint);
            var mAlertId = 'math_s' + sessionStepHint + ':studio_check';
            missedItemWords.concat(missedItemWords.length ? [] : ['']).forEach(function (mw) {
              recordSkillAlert(bucket, st, code, {
                id: mAlertId,
                step: sessionStepHint,
                skillCode: 'step_' + sessionStepHint,
                skillName: (MATH_STEP_MILESTONE_LABELS[sessionStepHint] || ('Math Step ' + sessionStepHint)) + ' (' + sessAccPct + '% acc)',
                word: mw,
                l1Note: '',
                studioHref: mDi.href,
                studioLabel: mDi.label,
                domain: 'math',
              });
            });
          }
        }
      }
      if (Array.isArray(s.needsTeacherAlerts)) {
        s.needsTeacherAlerts.forEach(function (na) {
          if (!na || na.resolved) return;
          var sn = Math.max(1, Math.min(maxSessStep, Number(na.step) || explicitSessStep || sessionStepHint || st.explicitCurrentStep || 1));
          var ev = normalizeAlertEvidence(na);
          if (isMathSession) {
            var mCode = cleanSingleLine(na.strand || na.skillCode || 'skill', 60) || 'skill';
            var mKey = 'math_s' + sn + ':' + mCode;
            var mLabel = cleanSingleLine(na.milestoneName || na.skillName || '', 80) || MATH_STEP_MILESTONE_LABELS[sn] || mCode.replace(/[_-]+/g, ' ').trim() || ('Step ' + sn);
            recordSkillAlert(bucket, st, code, Object.assign(ev, {
              id: mKey, step: sn, skillCode: mCode, skillName: mLabel,
              word: cleanSingleLine(na.word || na.problem || na.prompt || '', 80),
              l1Note: cleanSingleLine(na.l1Note || na.l1TransferNote || '', 180),
              studioHref: na.studioHref || '', studioLabel: na.studioLabel || '', domain: 'math',
            }));
          } else {
            var rMeta = parseReadingAlertMeta(na, sn, 16);
            recordSkillAlert(bucket, st, code, Object.assign(ev, {
              id: rMeta.id, step: rMeta.step, skillCode: rMeta.skillCode, skillName: rMeta.skillName,
              word: rMeta.word,
              l1Note: rMeta.l1Note,
              studioHref: na.studioHref || '', studioLabel: na.studioLabel || '', domain: 'reading',
            }));
          }
        });
      }

      if (Array.isArray(s.cerWrites)) {
        s.cerWrites.slice(0, 20).forEach(function (cw) {
          if (!cw || typeof cw !== 'object') return;
          var cwText = String(cw.response || cw.text || cw.answer || '').replace(/\s+/g, ' ').trim().slice(0, 400);
          if (!cwText) return;
          var cwDate = cleanSingleLine(cw.recordedAt || cw.date || sessDateStr, 20).slice(0, 10);
          var cwKey = ['pathway_cer_write', cwDate, cwText.slice(0, 60)].join('|');
          if (!st.writingSampleKeys[cwKey] && st.writingSamples.length < 12) {
            st.writingSampleKeys[cwKey] = true;
            st.writingSamples.push({
              activity: 'pathway_cer_write',
              activityLabel: 'PowerUp CER Quick Write',
              title: cleanSingleLine(cw.title || cw.word || 'PowerUp Evidence Quick Write', 80),
              date: cwDate,
              prompt: cleanSingleLine(cw.prompt || cw.word || '', 120),
              text: cwText,
            });
          }
        });
      }

      sessItems.forEach(function (it, itIdx) {
        if (!it || typeof it !== 'object') return;
        var act = String(it.activity || '').toLowerCase();
        var tk = String(it.teachKind || it.teach_kind || '').toLowerCase();
        if (act === 'tiered_writing' || act === 'pathway_cer_write' || act === 'vocab_own_it' || act === 'comp_reflect' || act === 'choice_board') {
          var rArr = Array.isArray(it.responses) ? it.responses : (Array.isArray(it.answers) ? it.answers : []);
          var maxDraftLen = act === 'tiered_writing' ? 560 : (act === 'pathway_cer_write' ? 400 : (act === 'vocab_own_it' ? 120 : 260));
          var rawDraft = String((rArr.length ? rArr[rArr.length - 1] : '') || it.response || it.answer || (typeof it.responses === 'string' ? it.responses : '') || '').replace(/\s+/g, ' ').trim().slice(0, maxDraftLen);
          if (rawDraft && !/^(?:recorded|traced|read|skipped|played|done)$/i.test(rawDraft)) {
            var wKey = [act, sessDateStr, rawDraft.slice(0, 60)].join('|');
            if (!st.writingSampleKeys[wKey] && st.writingSamples.length < 12) {
              st.writingSampleKeys[wKey] = true;
              st.writingSamples.push({
                activity: act,
                activityLabel: act === 'tiered_writing' ? 'Structured Writing'
                  : (act === 'pathway_cer_write' ? 'PowerUp CER Quick Write'
                    : (act === 'vocab_own_it' ? 'Vocabulary Own It'
                      : (act === 'comp_reflect' ? 'Comprehension Synthesis' : 'Choice Board'))),
                title: cleanSingleLine(s.title || s.lessonTitle || '', 80) || (act === 'pathway_cer_write' ? 'PowerUp CER Quick Write' : (act === 'vocab_own_it' ? 'Vocabulary Own It' : 'Student Writing')),
                date: sessDateStr,
                prompt: cleanSingleLine(it.word || '', 120),
                text: rawDraft,
              });
            }
          }
        }
        if (!isUnscoredItem(it)) {
          st.itemsTotal += 1;
          var isOk = it.correct === true || it.correct === 1 || String(it.correct).toLowerCase() === 'true';
          var triesN = Number(it.tries || it.attempts || it.steps_seen || 1);
          if (isOk && (it.firstTry === true || (it.firstTry == null && triesN <= 1))) st.itemsFirstTry += 1;
        }

        var rawTag = String(it.missed_sound || it.missedSound || it.target || it.skillCode || it.itemId || it.sound || '');
        var sm = /step[_\s-]?(\d+)/i.exec(rawTag);
        if (sm && (isExplicitPathway || /^pathway_|^guided_/.test(act))) {
          explicitSessStep = Math.max(explicitSessStep, Math.min(maxSessStep, Number(sm[1]) || 0));
        }

        var supKv = parseSupportsKv(it.supports);
        var oralWcpm = it.wcpm != null ? it.wcpm : (supKv.wcpm != null ? supKv.wcpm : null);
        var oralAcc = it.accuracy_pct != null ? it.accuracy_pct
          : (it.accuracyPct != null ? it.accuracyPct
            : (supKv.oral_acc != null ? supKv.oral_acc
              : (supKv.accuracy_pct != null ? supKv.accuracy_pct : (supKv.accuracy != null ? supKv.accuracy : null))));
        var oralSc = it.selfCorrections != null ? it.selfCorrections
          : (it.self_corrections != null ? it.self_corrections
            : (supKv.sc != null ? supKv.sc : (supKv.self_corrections != null ? supKv.self_corrections : null)));
        var supUntimed = supKv.untimed === true || supKv.untimed === 1 || String(supKv.untimed || '').toLowerCase() === '1' || String(supKv.untimed || '').toLowerCase() === 'true';
        var oralUntimed = Boolean(it.untimed === true || act === 'pathway_oral_untimed' || supUntimed);
        if (act === 'pathway_oral_wcpm' || act === 'pathway_oral_untimed' || (Number(oralWcpm) > 0) || (oralUntimed && (oralAcc != null || oralSc != null))) {
          var itRawTs = Date.parse(String(it.recordedAt || it.at || ''));
          var itTs = isFinite(itRawTs) ? itRawTs : (sessionTs + itIdx);
          recordOralReading(st, oralWcpm, oralAcc, itTs, {
            selfCorrections: oralSc,
            untimed: oralUntimed,
          });
        }
        if (act === 'pathway_needs_teacher' || tk === 'needs_teacher') {
          var fallbackSt = Math.max(1, explicitSessStep || sessionStepHint || st.explicitCurrentStep || 1);
          var alMeta = parseReadingAlertMeta(it, fallbackSt, maxSessStep);
          var stepN = Math.min(maxSessStep, alMeta.step);
          var key = (isMathSession ? 'math_s' : 'step') + stepN + ':' + alMeta.skillCode;
          var resolvedSkillName = alMeta.skillName;
          if (isMathSession && !it.skillName && !it.milestoneName && isRawSkillName(resolvedSkillName, alMeta.skillCode, stepN) && MATH_STEP_MILESTONE_LABELS[stepN]) {
            resolvedSkillName = MATH_STEP_MILESTONE_LABELS[stepN];
          }
          recordSkillAlert(bucket, st, code, Object.assign(normalizeAlertEvidence(it), {
            id: key,
            step: stepN,
            skillCode: alMeta.skillCode,
            skillName: resolvedSkillName,
            word: alMeta.word,
            l1Note: alMeta.l1Note,
            domain: isMathSession ? 'math' : 'reading',
          }));
        }
      });

      if (explicitSessStep > 0) {
        if (st.explicitInitialStep == null || explicitSessStep < st.explicitInitialStep) st.explicitInitialStep = explicitSessStep;
        st.explicitCurrentStep = Math.max(st.explicitCurrentStep || 0, explicitSessStep);
        if (isMathSession) st.explicitMathStep = Math.max(st.explicitMathStep || 0, Math.min(17, explicitSessStep));
        else st.explicitReadingStep = Math.max(st.explicitReadingStep || 0, Math.min(16, explicitSessStep));
        if (isFinite(rawSessTs) && st.datedPoints.length && st.datedPoints[st.datedPoints.length - 1].ts === rawSessTs) {
          st.datedPoints[st.datedPoints.length - 1].step = explicitSessStep;
        }
      }
      var sessFp = computeSessionFingerprint(s, isMathSession, sessMs, explicitSessStep || sessionStepHint || st.explicitCurrentStep || 1);
      if (sessFp) {
        mergedSessionIdMap[sessFp] = true;
        st.sessionIdMap[sessFp] = true;
      }
    });

    var classIds = Object.keys(byClass);
    if (!classIds.length) {
      ensureClassBucket('');
      classIds = Object.keys(byClass);
    }

    var classes = [];
    var classDashboards = {};
    var schoolClasses = [];
    var allBuiltStudents = [];
    var totalStudents = 0;
    var totalMet = 0;
    var totalAlerts = 0;

    classIds.sort().forEach(function (cid) {
      var bucket = byClass[cid];
      var cls = bucket.info;
      var students = Object.keys(bucket.byStudent).sort().map(function (k) {
        var r = bucket.byStudent[k];
        var mins = Math.round(r.weeklyMs / 60000);
        var goalMin = r.weeklyGoalMin || 45;
        var pct = Math.min(100, Math.round((mins / goalMin) * 100));

        // Resolve reading & math steps cleanly:
        // (a) Real Pathway steps take precedence and ignore inferred Wave/CBM hints.
        // (b) For inferred-only learners, pick the lowest inferred step across strands
        //     (tie-breaking by most recent timestamp), never max().
        // (c) Never fabricate stepsGained from inferred-only hints.
        // (d) Keep literacyZone consistent with the resolved reading step.
        var pickLowestHint = function (hints) {
          if (!Array.isArray(hints) || !hints.length) return null;
          var best = hints[0];
          for (var hi = 1; hi < hints.length; hi += 1) {
            var cand = hints[hi];
            if (cand.step < best.step || (cand.step === best.step && (cand.ts > best.ts || (cand.ts === best.ts && cand.idx > best.idx)))) {
              best = cand;
            }
          }
          return best;
        };
        var chosenReadHint = r.explicitReadingStep == null ? pickLowestHint(r.inferredReadingHints) : null;
        var chosenMathHint = r.explicitMathStep == null ? pickLowestHint(r.inferredMathHints) : null;
        var resolvedReadingStep = r.explicitReadingStep != null ? r.explicitReadingStep : (chosenReadHint ? chosenReadHint.step : null);
        var resolvedMathStep = r.explicitMathStep != null ? r.explicitMathStep : (chosenMathHint ? chosenMathHint.step : null);
        var hasExplicitStep = Boolean(r.explicitCurrentStep != null || r.explicitReadingStep != null || r.explicitMathStep != null);
        var resolvedCurrentStep = hasExplicitStep
          ? (r.explicitCurrentStep != null ? r.explicitCurrentStep : (r.explicitReadingStep || r.explicitMathStep || 1))
          : (resolvedReadingStep != null ? resolvedReadingStep : (resolvedMathStep != null ? resolvedMathStep : 1));
        var initStep = hasExplicitStep
          ? (r.explicitInitialStep != null ? r.explicitInitialStep : resolvedCurrentStep)
          : resolvedCurrentStep;
        var resolvedZone = '';
        if (resolvedReadingStep != null && (r.domain !== 'math' || (r.literacyStrands && r.literacyStrands.length))) {
          resolvedZone = zoneForReadingStep(resolvedReadingStep, chosenReadHint ? chosenReadHint.zone : '');
        }
        stepDist[resolvedCurrentStep] = (stepDist[resolvedCurrentStep] || 0) + 1;
        var sixSteps = [null, null, null, null, null, null];
        var sixMins = [0, 0, 0, 0, 0, 0];
        var sixMastery = [null, null, null, null, null, null];
        var sixWcpm = [null, null, null, null, null, null];
        var hasDatedMulti = false;
        (r.datedPoints || []).forEach(function (pt) {
          var wksAgo = Math.floor((latestAnchorTs - pt.ts) / (7 * 86400000));
          if (wksAgo < 0 || wksAgo > 5) return;
          var slot = 5 - wksAgo;
          if (slot < 5) hasDatedMulti = true;
          sixMins[slot] += pt.mins;
          if (pt.step != null && isFinite(Number(pt.step)) && Number(pt.step) > 0) {
            sixSteps[slot] = Math.max(sixSteps[slot] || 0, Math.round(Number(pt.step)));
          }
          if (pt.masteryPct != null) sixMastery[slot] = pt.masteryPct;
          if (pt.wcpm != null) sixWcpm[slot] = pt.wcpm;
        });
        var sortedChecks = (r.teacherChecks || []).slice().sort(function (a, b) {
          return (Number(b.taughtAt || 0) - Number(a.taughtAt || 0)) || String(b.date || '').localeCompare(String(a.date || ''));
        }).slice(0, 50);
        var timedOral = (r.oralHistory || [])
          .filter(function (h) { return h && !h.untimed && h.wcpm != null && h.wcpm > 0; })
          .sort(function (a, b) { return a.ts - b.ts; });
        var computedWcpmDelta = timedOral.length >= 2
          ? (timedOral[timedOral.length - 1].wcpm - timedOral[timedOral.length - 2].wcpm)
          : null;
        var compactOralHistory = (r.oralHistory || []).slice().sort(function (a, b) {
          return Number(a.ts || 0) - Number(b.ts || 0);
        }).slice(-12).map(function (h) {
          return {
            ts: Number(h.ts || 0),
            wcpm: h.wcpm != null ? Math.round(Number(h.wcpm)) : null,
            accuracyPct: h.accuracyPct != null ? Math.round(Number(h.accuracyPct)) : null,
            selfCorrections: h.selfCorrections != null ? Math.round(Number(h.selfCorrections)) : null,
            untimed: Boolean(h.untimed),
          };
        });
        var outSt = {
          code: r.code, displayAlias: r.displayAlias, domain: r.domain || 'reading', classId: cid,
          initialStep: initStep,
          currentStep: resolvedCurrentStep,
          stepsGained: hasExplicitStep ? Math.max(0, resolvedCurrentStep - initStep) : 0,
          stepInferred: !hasExplicitStep,
          readingStep: resolvedReadingStep,
          mathStep: resolvedMathStep,
          literacyStrands: Array.isArray(r.literacyStrands) ? r.literacyStrands.slice() : [],
          literacyZone: resolvedZone,
          readingMinutes: r.readingMs ? Math.round(r.readingMs / 60000) : null,
          mathMinutes: r.mathMs ? Math.round(r.mathMs / 60000) : null,
          latestWcpm: r.latestWcpm,
          latestOralAccuracy: r.latestOralAccuracy,
          latestOralSc: r.latestOralSc,
          latestSelfCorrections: r.latestOralSc,
          latestOralUntimed: Boolean(r.latestOralUntimed),
          wcpmDelta: computedWcpmDelta,
          oralHistory: compactOralHistory,
          cbmMetrics: r.cbmMetrics ? {
            maze: r.cbmMetrics.maze ? Object.assign({}, r.cbmMetrics.maze) : null,
            nwf: r.cbmMetrics.nwf ? Object.assign({}, r.cbmMetrics.nwf) : null,
            lnf: r.cbmMetrics.lnf ? Object.assign({}, r.cbmMetrics.lnf) : null,
            ran: r.cbmMetrics.ran ? Object.assign({}, r.cbmMetrics.ran) : null,
          } : null,
          writingSamples: Array.isArray(r.writingSamples) ? r.writingSamples.slice(0, 10) : [],
          oralClips: Array.isArray(r.oralClips) ? r.oralClips.slice(0, 6) : [],
          weeklyMinutes: mins, weeklyGoalMin: goalMin,
          usagePct: pct, usageStatus: pct >= 100 ? 'met' : (pct >= 50 ? 'on_track' : 'needs_minutes'),
          untimedMode: Boolean(r.untimedMode),
          homeLanguage: r.homeLanguage || 'en',
          firstTryPct: r.itemsTotal ? Math.round((r.itemsFirstTry / r.itemsTotal) * 100) : null,
          needsTeacherAlerts: Object.keys(r.alertMap).map(function (ak) { return r.alertMap[ak]; }),
          teacherChecks: sortedChecks,
          hasTyping: Boolean(r.typingAcc),
          typingSummary: r.typingAcc ? {
            sessionsCount: r.typingAcc.sessionsCount,
            latestWpm: r.typingAcc.latestWpm,
            bestWpm: r.typingAcc.bestWpm,
            avgAccuracyPct: r.typingAcc.accCount ? Math.round(r.typingAcc.accSum / r.typingAcc.accCount) : null,
            masteryLevel: r.typingAcc.masteryLevel,
            activeMinutes: Math.round(r.typingAcc.activeMs / 60000),
            keyboardLayout: r.typingAcc.latestLayout,
            accommodationsUsed: Object.keys(r.typingAcc.accommodationsMap).sort(),
            topErrorChars: r.typingAcc.errorChars,
            slowKeys: Object.keys(r.typingAcc.slowKeysMap || {}).map(function (k) {
              return { key: k, medianMs: r.typingAcc.slowKeysMap[k] };
            }).sort(function (a, b) { return b.medianMs - a.medianMs; }).slice(0, 6)
          } : null,
          stemLabs: Array.isArray(r.stemLabs) ? r.stemLabs.slice(0, 20) : [],
          sessionIds: Object.keys(r.sessionIdMap || {}),
        };
        if (hasDatedMulti) {
          outSt.sixWeekSteps = sixSteps;
          outSt.sixWeekMinutes = sixMins;
          outSt.sixWeekMasteryPct = sixMastery;
          outSt.sixWeekWcpm = sixWcpm;
          if (hasExplicitStep) {
            var derivedSixGain = deriveStepsGained({ sixWeekSteps: sixSteps });
            if (derivedSixGain > outSt.stepsGained) outSt.stepsGained = derivedSixGain;
          }
        }
        return outSt;
      });

      allBuiltStudents = allBuiltStudents.concat(students);
      var skillGroups = buildSkillGroupList(bucket.skillMap);
      var met = students.filter(function (s) { return s.usageStatus === 'met'; }).length;
      var onTrack = students.filter(function (s) { return s.usageStatus === 'on_track'; }).length;
      var needMin = students.filter(function (s) { return s.usageStatus === 'needs_minutes'; }).length;
      var alerts = students.reduce(function (acc, s) { return acc + s.needsTeacherAlerts.length; }, 0);
      var metPct = students.length ? Math.round((met / students.length) * 100) : 0;
      var clsAllMath = students.length > 0 && students.every(function (s) { return s.domain === 'math'; });
      var clsAnyMath = students.some(function (s) { return s.domain === 'math' || s.domain === 'combined'; });
      var clsAnyRead = students.some(function (s) { return s.domain === 'reading' || s.domain === 'combined'; });
      var clsDomain = clsAllMath ? 'math' : (clsAnyMath && clsAnyRead ? 'combined' : 'reading');

      totalStudents += students.length;
      totalMet += met;
      totalAlerts += alerts;

      classes.push(cls);
      classDashboards[cid] = {
        scope: 'class', id: cid, name: cls.name, domain: clsDomain, classInfo: cls, studentCount: students.length,
        usageSummary: { met: met, onTrack: onTrack, needsMinutes: needMin, metPct: metPct },
        skillGroups: skillGroups, students: students,
      };
      schoolClasses.push({
        id: cid, name: cls.name, gradeBand: cls.grade_band,
        studentCount: students.length, usageMetPct: metPct, activeAlerts: alerts,
      });
    });

    var overallMetPct = totalStudents ? Math.round((totalMet / totalStudents) * 100) : 0;
    var allMathLocal = allBuiltStudents.length > 0 && allBuiltStudents.every(function (s) { return s.domain === 'math'; });
    var anyMathLocal = allBuiltStudents.some(function (s) { return s.domain === 'math' || s.domain === 'combined'; });
    var anyReadLocal = allBuiltStudents.some(function (s) { return s.domain === 'reading' || s.domain === 'combined'; });
    var localDomain = allMathLocal ? 'math' : (anyMathLocal && anyReadLocal ? 'combined' : 'reading');

    return {
      source: sourceTag,
      domain: localDomain,
      mergedSessionIds: Object.keys(mergedSessionIdMap),
      oralReviewQueue: globalOralQueue,
      classes: classes,
      classDashboards: classDashboards,
      schoolBoard: {
        scope: 'school', domain: localDomain, school: { id: schoolId, name: schoolName },
        classCount: classes.length, studentCount: totalStudents,
        usageMetPct: overallMetPct,
        activeAlerts: totalAlerts, stepDistribution: stepDist,
        topSkillGroups: buildSkillGroupList(globalSkillMap).slice(0, 10),
        classes: schoolClasses,
      },
      districtBoard: {
        scope: 'district', domain: localDomain, schoolCount: 1, studentCount: totalStudents,
        usageMetPct: overallMetPct,
        activeAlerts: totalAlerts,
        schools: [{ id: schoolId, name: schoolName, classCount: classes.length, studentCount: totalStudents, usageMetPct: overallMetPct, activeAlerts: totalAlerts }],
      },
    };
  }

  function buildLearnerMtssBriefHtml(st, opts) {
    var o = opts || {};
    var student = st && typeof st === 'object' ? st : {};
    function esc(v) {
      return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }
    var dom = student.domain || o.domain || 'reading';
    var domLabel = dom === 'math' ? 'Math (K–12 CRA)' : (dom === 'combined' ? 'Reading & Math (Whole-Child)' : 'Reading (Structured Literacy)');
    var rRaw = student.readingStep != null ? student.readingStep : (dom !== 'math' ? student.currentStep : null);
    var mRaw = student.mathStep != null ? student.mathStep : (dom === 'math' ? student.currentStep : null);
    var rUnp = Boolean(student.unplaced === true && isUnplacedStepValue(rRaw)) || isUnplacedStepValue(rRaw);
    var mUnp = Boolean(student.unplaced === true && isUnplacedStepValue(mRaw)) || isUnplacedStepValue(mRaw);
    var isUnplaced = dom === 'combined' ? (rUnp && mUnp) : (dom === 'math' ? mUnp : rUnp);
    var stepLine = isUnplaced
      ? 'Quick Placement Pending (Day-1 Getting Started)'
      : (dom === 'combined'
        ? ('Reading ' + (rUnp ? 'Quick Placement Pending' : ('Step ' + Math.round(Number(rRaw))))
          + ' · Math ' + (mUnp ? 'Quick Placement Pending' : ('Step ' + Math.round(Number(mRaw)))))
        : ('Step ' + Math.round(Number(dom === 'math' ? mRaw : rRaw))));
    var labels = ['W-5', 'W-4', 'W-3', 'W-2', 'W-1', 'Now'];
    var minsArr = Array.isArray(o.minutesSeries) ? o.minutesSeries : (Array.isArray(student.sixWeekMinutes) ? student.sixWeekMinutes : []);
    var stepsArr = Array.isArray(o.stepSeries) ? o.stepSeries : (Array.isArray(student.sixWeekSteps) ? student.sixWeekSteps : []);
    var masteryArr = Array.isArray(o.mathMasterySeries) ? o.mathMasterySeries : (Array.isArray(student.sixWeekMasteryPct) ? student.sixWeekMasteryPct : []);
    var wcpmArr = Array.isArray(o.wcpmSeries) ? o.wcpmSeries : (Array.isArray(student.sixWeekWcpm) ? student.sixWeekWcpm : []);
    var rowsHtml = labels.map(function (wk, idx) {
      var stpV = !isUnplacedStepValue(stepsArr[idx]) ? ('Step ' + Math.round(Number(stepsArr[idx]))) : '—';
      var minV = minsArr[idx] != null ? (minsArr[idx] + ' min') : '—';
      var masV = masteryArr[idx] != null ? (masteryArr[idx] + '%') : '—';
      var wcV = wcpmArr[idx] != null ? (wcpmArr[idx] + ' WCPM') : '—';
      var extraTd = dom === 'combined'
        ? ('<td>' + esc(masV) + '</td><td>' + esc(wcV) + '</td>')
        : (dom === 'math' ? ('<td>' + esc(masV) + '</td>') : ('<td>' + esc(wcV) + '</td>'));
      return '<tr><td>' + esc(wk) + '</td><td>' + esc(stpV) + '</td><td>' + esc(minV) + '</td>' + extraTd + '</tr>';
    }).join('\n');
    var alerts = Array.isArray(student.needsTeacherAlerts) ? student.needsTeacherAlerts : [];
    var alertHtml = alerts.length
      ? ('<ul>' + alerts.map(function (a) {
        var alStepTxt = isUnplacedStepValue(a && a.step) ? 'Check-In' : ('Step ' + Math.round(Number(a.step)));
        return '<li><strong>' + esc(alStepTxt) + ' — ' + esc((a && (a.skillName || a.skillCode)) || 'Skill Check-In') + '</strong>'
          + (a && a.studioLabel ? (' (Recommended 5-min DI: ' + esc(a.studioLabel) + ')') : '') + '</li>';
      }).join('') + '</ul>')
      : '<p>No active 5-minute teacher check-in alerts right now.</p>';
    var metricHeaders = dom === 'combined'
      ? '<th>First-Try CRA %</th><th>Oral WCPM</th>'
      : (dom === 'math' ? '<th>First-Try CRA %</th>' : '<th>Oral WCPM</th>');
    var today = esc(o.generatedDate || new Date().toISOString().slice(0, 10));
    var trendSummary = o.trendSummary
      ? ('<p><strong>RTI Trend Summary:</strong> ' + esc(o.trendSummary) + '</p>')
      : (isUnplaced ? '<p><strong>Day-1 Getting Started:</strong> Quick Placement Pending — weekly trend tracking begins after the first session.</p>' : '');
    var usageLabel = student.usageStatus === 'met'
      ? 'Goal met'
      : (student.usageStatus === 'day1_ready' || isUnplaced
        ? 'Day-1 Ready'
        : (student.usageStatus === 'on_track' ? 'On track' : 'Needs minutes'));
    return [
      '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="referrer" content="no-referrer">',
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\'; connect-src \'none\'; form-action \'none\'; base-uri \'none\'">',
      '<title>MTSS / IEP Progress Brief — ' + esc(student.displayAlias || student.code || 'Learner') + '</title>',
      '<style>body{font-family:system-ui,-apple-system,sans-serif;max-width:760px;margin:1.5rem auto;padding:0 1rem;color:#0f172a;line-height:1.5}h1{font-size:1.35rem;margin:0 0 .25rem}h2{font-size:1.05rem;margin:1.25rem 0 .4rem;border-bottom:1px solid #cbd5e1;padding-bottom:.2rem}.meta-sub{color:#475569;margin:0}.meta{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:.6rem;background:#f8fafc;border:1px solid #cbd5e1;border-radius:8px;padding:.75rem;margin:.8rem 0}.meta div{font-size:.9rem}.meta strong{display:block;font-size:.75rem;color:#475569;text-transform:uppercase;letter-spacing:.03em}table{width:100%;border-collapse:collapse;margin:.5rem 0}th,td{border:1px solid #cbd5e1;padding:.4rem .55rem;text-align:left;font-size:.88rem}th{background:#f1f5f9}.foot{margin-top:1.5rem;font-size:.8rem;color:#475569;border-top:1px solid #e2e8f0;padding-top:.6rem}@media print{body{margin:.5rem auto}}</style>',
      '</head><body>',
      '<h1>Individual Learner MTSS / IEP Progress Brief</h1>',
      '<p class="meta-sub">Generated ' + today + ' · Learner Code: <strong>' + esc(student.displayAlias || student.code || 'Learner') + '</strong> · ' + esc(domLabel) + '</p>',
      '<div class="meta">',
      '<div><strong>Current Milestone</strong>' + esc(stepLine) + '</div>',
      '<div><strong>Weekly Practice</strong>' + esc(student.weeklyMinutes || 0) + ' / ' + esc(student.weeklyGoalMin || 45) + ' min (' + esc(usageLabel) + ')</div>',
      '<div><strong>First-Try Accuracy</strong>' + esc(student.firstTryPct != null ? (student.firstTryPct + '%') : '—') + '</div>',
      (dom !== 'math' ? ('<div><strong>Latest Oral Fluency</strong>' + esc(student.latestWcpm != null ? (student.latestWcpm + ' WCPM') : '—') + '</div>') : ''),
      '</div>',
      trendSummary,
      '<h2>6-Week Progress Monitoring Data</h2>',
      '<table><thead><tr><th>Week</th><th>Milestone</th><th>Active Minutes</th>' + metricHeaders + '</tr></thead><tbody>',
      rowsHtml,
      '</tbody></table>',
      '<h2>Active 5-Minute Direct Instruction Queue</h2>',
      alertHtml,
      '<p class="foot">Pseudonymous learner code only (zero PII). Informal classroom practice monitoring data from the Guided Pathway — not a standardized test or formal diagnostic evaluation. Works completely offline.</p>',
      '</body></html>',
    ].join('\n');
  }

  function cloneSnapshotStudent(st) {
    if (!st || typeof st !== 'object') return st;
    var copy = Object.assign({}, st);
    if (Array.isArray(st.needsTeacherAlerts)) {
      copy.needsTeacherAlerts = st.needsTeacherAlerts.map(function (a) { return a && typeof a === 'object' ? Object.assign({}, a) : a; });
    }
    if (Array.isArray(st.teacherChecks)) {
      copy.teacherChecks = st.teacherChecks.map(function (c) { return c && typeof c === 'object' ? Object.assign({}, c) : c; });
    }
    if (Array.isArray(st.oralHistory)) {
      copy.oralHistory = st.oralHistory.slice(-12).map(function (h) { return h && typeof h === 'object' ? Object.assign({}, h) : h; });
    }
    if (st.cbmMetrics && typeof st.cbmMetrics === 'object') {
      copy.cbmMetrics = {
        maze: st.cbmMetrics.maze ? Object.assign({}, st.cbmMetrics.maze) : null,
        nwf: st.cbmMetrics.nwf ? Object.assign({}, st.cbmMetrics.nwf) : null,
        lnf: st.cbmMetrics.lnf ? Object.assign({}, st.cbmMetrics.lnf) : null,
        ran: st.cbmMetrics.ran ? Object.assign({}, st.cbmMetrics.ran) : null,
      };
    }
    if (Array.isArray(st.writingSamples)) {
      copy.writingSamples = st.writingSamples.slice(0, 10).map(function (w) { return w && typeof w === 'object' ? Object.assign({}, w) : w; });
    }
    if (Array.isArray(st.oralClips)) {
      copy.oralClips = st.oralClips.filter(function (c) { return c && c.dataUrl; }).slice(0, 12).map(function (c) { return Object.assign({}, c, { blobUrl: '' }); });
    }
    if (Array.isArray(st.literacyStrands)) copy.literacyStrands = st.literacyStrands.slice();
    if (st.literacyZone) copy.literacyZone = String(st.literacyZone);
    if (st.stepInferred === true) copy.stepInferred = true;
    if (Array.isArray(st.clearedAlertIds)) copy.clearedAlertIds = st.clearedAlertIds.slice();
    if (Array.isArray(st.recentOverrides)) {
      copy.recentOverrides = st.recentOverrides.slice(0, 20).map(function (ov) { return ov && typeof ov === 'object' ? Object.assign({}, ov) : ov; });
    }
    if (Array.isArray(st.sessionIds)) copy.sessionIds = st.sessionIds.slice();
    if (Array.isArray(st.sixWeekMinutes)) copy.sixWeekMinutes = st.sixWeekMinutes.slice();
    if (Array.isArray(st.sixWeekSteps)) copy.sixWeekSteps = st.sixWeekSteps.slice();
    if (Array.isArray(st.sixWeekWcpm)) copy.sixWeekWcpm = st.sixWeekWcpm.slice();
    if (Array.isArray(st.sixWeekMasteryPct)) copy.sixWeekMasteryPct = st.sixWeekMasteryPct.slice();
    copy.untimedMode = Boolean(st.untimedMode);
    if (st.homeLanguage) copy.homeLanguage = String(st.homeLanguage).trim().toLowerCase();
    if (st.unplaced === true) copy.unplaced = true;
    if (st.domain) copy.domain = st.domain;
    return copy;
  }

  function buildOfflineSnapshot(dataset, opts) {
    if (!dataset || typeof dataset !== 'object' || !dataset.classDashboards) return null;
    var o = opts && typeof opts === 'object' ? opts : {};
    var seenIds = Object.create(null);
    var mergedIds = [];
    []
      .concat(Array.isArray(dataset.mergedSessionIds) ? dataset.mergedSessionIds : [])
      .concat(Array.isArray(o.mergedSessionIds) ? o.mergedSessionIds : [])
      .forEach(function (id) {
        var clean = cleanSingleLine(id, 200);
        if (clean && !seenIds[clean]) {
          seenIds[clean] = true;
          mergedIds.push(clean);
        }
      });
    var clonedDashboards = {};
    Object.keys(dataset.classDashboards).forEach(function (cid) {
      var dash = dataset.classDashboards[cid];
      if (!dash || typeof dash !== 'object') return;
      var cloned = Object.assign({}, dash);
      if (dash.classInfo && typeof dash.classInfo === 'object') cloned.classInfo = Object.assign({}, dash.classInfo);
      if (dash.usageSummary && typeof dash.usageSummary === 'object') cloned.usageSummary = Object.assign({}, dash.usageSummary);
      if (Array.isArray(dash.students)) {
        cloned.students = dash.students.map(cloneSnapshotStudent);
      }
      if (Array.isArray(dash.skillGroups)) {
        cloned.skillGroups = dash.skillGroups.map(function (g) {
          if (!g || typeof g !== 'object') return g;
          return Object.assign({}, g, {
            students: Array.isArray(g.students) ? g.students.map(function (x) { return x && typeof x === 'object' ? Object.assign({}, x) : x; }) : [],
            words: Array.isArray(g.words) ? g.words.slice() : [],
            l1Notes: Array.isArray(g.l1Notes) ? g.l1Notes.slice() : [],
            evidenceItems: Array.isArray(g.evidenceItems) ? g.evidenceItems.map(function (e) { return e && typeof e === 'object' ? Object.assign({}, e) : e; }) : [],
          });
        });
      }
      clonedDashboards[cid] = cloned;
    });
    var activeClsId = cleanSingleLine(o.activeClassId || dataset.activeClassId || (dataset.classes && dataset.classes[0] && dataset.classes[0].id) || '', 64);
    var paceW = Math.max(1, Math.min(8, Math.round(Number(o.paceWeeks || dataset.paceWeeks) || 3)));
    var snap = {
      kind: 'alloflow-district-snapshot/1',
      schemaVersion: 2,
      exportedAt: new Date().toISOString(),
      source: cleanSingleLine(o.source || dataset.source || 'local', 40) || 'local',
      domain: computeDatasetDomain(dataset),
      activeClassId: activeClsId,
      paceWeeks: paceW,
      mergedSessionIds: mergedIds,
      oralReviewQueue: Array.isArray(dataset.oralReviewQueue)
        ? dataset.oralReviewQueue.filter(function (c) { return c && c.dataUrl; }).slice(0, 40).map(function (c) { return Object.assign({}, c, { blobUrl: '' }); })
        : [],
      classes: Array.isArray(dataset.classes) ? dataset.classes.map(function (c) { return c && typeof c === 'object' ? Object.assign({}, c) : c; }) : [],
      classDashboards: clonedDashboards,
      schoolBoard: dataset.schoolBoard ? safeJsonParse(JSON.stringify(dataset.schoolBoard)) : null,
      districtBoard: dataset.districtBoard ? safeJsonParse(JSON.stringify(dataset.districtBoard)) : null,
    };
    if (Array.isArray(o.rawSessions) && o.rawSessions.length) {
      snap.rawSessions = o.rawSessions;
    } else if (Array.isArray(dataset.rawSessions) && dataset.rawSessions.length) {
      snap.rawSessions = dataset.rawSessions;
    }
    return snap;
  }

  function parseOfflineSnapshot(rawText) {
    if (!rawText || typeof rawText !== 'string') return null;
    var trimmed = rawText.trim();
    if (!trimmed || trimmed.charAt(0) !== '{') return null;
    var parsed = null;
    try {
      parsed = JSON.parse(trimmed, function (k, v) {
        return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v;
      });
    } catch (_) { return null; }
    if (!parsed || typeof parsed !== 'object' || parsed.kind !== 'alloflow-district-snapshot/1') return null;
    if (!Array.isArray(parsed.classes) || !parsed.classes.length || !parsed.classDashboards || typeof parsed.classDashboards !== 'object') return null;
    var restored = {
      source: 'local',
      domain: parsed.domain || 'reading',
      exportedAt: cleanSingleLine(parsed.exportedAt || '', 48),
      activeClassId: cleanSingleLine(parsed.activeClassId || '', 64),
      paceWeeks: Number.isFinite(Number(parsed.paceWeeks)) ? Math.max(1, Math.min(8, Math.round(Number(parsed.paceWeeks)))) : 3,
      mergedSessionIds: Array.isArray(parsed.mergedSessionIds) ? parsed.mergedSessionIds.map(function (s) { return cleanSingleLine(s, 200); }).filter(Boolean) : [],
      oralReviewQueue: Array.isArray(parsed.oralReviewQueue)
        ? parsed.oralReviewQueue.map(function (c) { return sanitizeOralClip(c, c && c.learner); }).filter(Boolean)
        : [],
      classes: parsed.classes,
      classDashboards: parsed.classDashboards,
      schoolBoard: parsed.schoolBoard || null,
      districtBoard: parsed.districtBoard || null,
    };
    if (Array.isArray(parsed.rawSessions) && parsed.rawSessions.length) {
      restored.rawSessions = parsed.rawSessions;
    }
    recomputeDatasetAggregates(restored);
    return restored;
  }


  var CAREGIVER_I18N = {
    en: {
      dir: 'ltr',
      docTitle: 'Class Caregiver Progress Notes',
      mathDocTitle: 'Class Math Caregiver Progress Notes',
      combinedDocTitle: 'Class Reading & Math Caregiver Progress Notes',
      heading: 'Reading Progress Note — ',
      mathHeading: 'Math Progress Note — ',
      combinedHeading: 'Reading & Math Progress Note — ',
      sub: function (d) { return 'Date: ' + d + ' · Informal classroom reading update (not a standardized test).'; },
      mathSub: function (d) { return 'Date: ' + d + ' · Informal classroom math update (not a standardized test).'; },
      combinedSub: function (d) { return 'Date: ' + d + ' · Informal classroom reading & math update (not a standardized test).'; },
      stepLbl: 'Current Reading Step:',
      mathStepLbl: 'Current Math Step:',
      combinedStepLbl: 'Current Steps:',
      readingTag: 'Reading',
      mathTag: 'Math',
      stepWord: 'Step ',
      minLbl: 'Weekly Active Practice:',
      minUnit: ' of ',
      minEnd: ' minutes',
      ideasTitle: '5-Minute At-Home Ideas',
      progressLbl: 'Progress Note:',
      trendReady: function (sl, lbl) { return '6-week reading growth: ' + lbl + ' (' + sl + ' steps/week).'; },
      mathTrendReady: function (sl, lbl) { return '6-week math growth: ' + lbl + ' (' + sl + ' steps/week).'; },
      combinedTrendReady: function (sl, lbl) { return '6-week reading & math growth: ' + lbl + ' (' + sl + ' steps/week).'; },
      trendBuilding: 'Building a 6-week trend line as weekly sessions accumulate.',
      placementPending: 'Quick Placement Pending (Day-1 Getting Started)',
      day1Trend: 'Day-1 Getting Started — a short, calm Quick Placement check finds the best starting step.',
      day1Tips: ['Scan your take-home QR card or open the Guided Pathway together for a calm 5-minute Day-1 Quick Placement.', 'Read aloud together for 5 minutes and talk about one interesting word, idea, or question from the page.'],
      day1MathTips: ['Scan your take-home QR card or open the Guided Math Pathway together for a calm 5-minute Day-1 Quick Placement.', 'Talk about everyday numbers together — estimating time, measuring ingredients, or splitting totals into friendly parts.'],
      tips: {
        early: ['Play a 3-minute sound swap game ("Say cat — now change /c/ to /m/").', 'Point under each letter sound as your child blends short words aloud.'],
        mid: ['Read a short page together: you read one paragraph smoothly, then they echo it.', 'When a longer word appears, cover the ending and spot the smaller base word first.'],
        upper: ['Spot prefixes and roots in everyday words (re-, un-, -tion, struct, port).', 'Ask one open question after 5 minutes of reading: "What was the strongest clue or reason?"'],
      },
      mathTips: {
        early: ['Group everyday objects (coins, beans, blocks) into bundles of 10 and leftover ones and name the total.', 'Play a 2-minute "Make 10" game ("If I say 7, how many more to make 10?") during breakfast or a walk.'],
        mid: ['When cooking or slicing fruit, compare halves, thirds, and fourths and discuss why fewer cuts make bigger pieces.', 'Split larger multiplication into tens and ones (24 × 3 = 20 × 3 + 4 × 3) before adding the parts.'],
        upper: ['Compare unit prices or recipe ratios together ("If 2 cups serve 4, how much for 6?") using quick mental steps.', 'Play calm balance riddles ("I thought of a number, added 5, and got 12 — how do we undo each step?") aloud.'],
      },
    },
    es: {
      dir: 'ltr',
      docTitle: 'Notas de Progreso de Lectura para Familias',
      mathDocTitle: 'Notas de Progreso de Matemáticas para Familias',
      combinedDocTitle: 'Notas de Progreso de Lectura y Matemáticas para Familias',
      heading: 'Nota de Progreso de Lectura — ',
      mathHeading: 'Nota de Progreso de Matemáticas — ',
      combinedHeading: 'Nota de Progreso de Lectura y Matemáticas — ',
      sub: function (d) { return 'Fecha: ' + d + ' · Actualización informal de lectura en clase (no es una prueba estandarizada).'; },
      mathSub: function (d) { return 'Fecha: ' + d + ' · Actualización informal de matemáticas en clase (no es una prueba estandarizada).'; },
      combinedSub: function (d) { return 'Fecha: ' + d + ' · Actualización informal de lectura y matemáticas en clase (no es una prueba estandarizada).'; },
      stepLbl: 'Paso Actual de Lectura:',
      mathStepLbl: 'Paso Actual de Matemáticas:',
      combinedStepLbl: 'Pasos Actuales:',
      readingTag: 'Lectura',
      mathTag: 'Matemáticas',
      stepWord: 'Paso ',
      minLbl: 'Práctica Activa Semanal:',
      minUnit: ' de ',
      minEnd: ' minutos',
      ideasTitle: 'Ideas de 5 Minutos en Casa',
      progressLbl: 'Nota de Progreso:',
      trendReady: function (sl) { return 'Crecimiento de lectura en 6 semanas: ' + sl + ' pasos/semana.'; },
      mathTrendReady: function (sl) { return 'Crecimiento de matemáticas en 6 semanas: ' + sl + ' pasos/semana.'; },
      combinedTrendReady: function (sl) { return 'Crecimiento en 6 semanas: ' + sl + ' pasos/semana.'; },
      trendBuilding: 'Construyendo tendencia de 6 semanas a medida que se acumulan las sesiones.',
      placementPending: 'Ubicación Rápida Pendiente (Inicio Día 1)',
      day1Trend: 'Inicio Día 1 — una breve revisión tranquila encuentra el mejor paso para comenzar.',
      day1Tips: ['Escanee la tarjeta QR para casa o abra la Ruta Guiada juntos para una breve Ubicación Rápida de 5 minutos.', 'Lean juntos 5 minutos con calma y conversen sobre una palabra, idea o pregunta interesante de la página.'],
      day1MathTips: ['Escanee la tarjeta QR para casa o abra la Ruta de Matemáticas juntos para una breve Ubicación Rápida de 5 minutos.', 'Conversen sobre números cotidianos: estimar tiempo, medir ingredientes o separar totales en partes fáciles.'],
      tips: {
        early: ['Jueguen 3 minutos a cambiar sonidos ("Di sol — ahora cambia /s/ por /c/").', 'Señale debajo de cada sonido de letra mientras su estudiante une palabras cortas en voz alta.'],
        mid: ['Lean juntos una página corta: usted lee un párrafo con calma y luego su estudiante lo repite.', 'Cuando aparezca una palabra larga, cubran el final y busquen primero la palabra base.'],
        upper: ['Identifiquen prefijos y raíces en palabras cotidianas (re-, des-, -ción, port, struct).', 'Haga una pregunta abierta tras 5 minutos de lectura: "¿Cuál fue la pista o razón más fuerte?"'],
      },
      mathTips: {
        early: ['Cuenten monedas o frijoles en grupos de 10 y unidades sueltas; pida a su estudiante decir el total.', 'Jueguen 2 minutos a "¿Cuánto falta para 10?" con números pequeños durante el desayuno.'],
        mid: ['Al cocinar o repartir fruta, comparen mitades, cuartos y tercios preguntando por qué menos cortes dan piezas más grandes.', 'Separen multiplicaciones en decenas y unidades (24 × 3 = 20 × 3 + 4 × 3) antes de sumar.'],
        upper: ['Comparen precios por unidad o proporciones de recetas ("Si 2 tazas alcanzan para 4, ¿cuánto para 6?").', 'Resuelvan acertijos cortos de equilibrio ("Pensé en un número, le sumé 5 y dio 12") explicando cada paso.'],
      },
    },
    fr: {
      dir: 'ltr',
      docTitle: 'Notes de progrès de lecture pour les familles',
      mathDocTitle: 'Notes de progrès de mathématiques pour les familles',
      combinedDocTitle: 'Notes de progrès de lecture et mathématiques pour les familles',
      heading: 'Note de progrès de lecture — ',
      mathHeading: 'Note de progrès de mathématiques — ',
      combinedHeading: 'Note de progrès de lecture et mathématiques — ',
      sub: function (d) { return 'Date : ' + d + ' · Suivi informel de lecture en classe (ce n\'est pas un test standardisé).'; },
      mathSub: function (d) { return 'Date : ' + d + ' · Suivi informel de mathématiques en classe (ce n\'est pas un test standardisé).'; },
      combinedSub: function (d) { return 'Date : ' + d + ' · Suivi informel de lecture et mathématiques en classe (ce n\'est pas un test standardisé).'; },
      stepLbl: 'Étape de lecture actuelle :',
      mathStepLbl: 'Étape de mathématiques actuelle :',
      combinedStepLbl: 'Étapes actuelles :',
      readingTag: 'Lecture',
      mathTag: 'Mathématiques',
      stepWord: 'Étape ',
      minLbl: 'Pratique active hebdomadaire :',
      minUnit: ' sur ',
      minEnd: ' minutes',
      ideasTitle: 'Idées de 5 minutes à la maison',
      progressLbl: 'Note de progrès :',
      trendReady: function (sl) { return 'Progression en lecture sur 6 semaines : ' + sl + ' étapes/semaine.'; },
      mathTrendReady: function (sl) { return 'Progression en mathématiques sur 6 semaines : ' + sl + ' étapes/semaine.'; },
      combinedTrendReady: function (sl) { return 'Progression sur 6 semaines : ' + sl + ' étapes/semaine.'; },
      trendBuilding: 'Tendance sur 6 semaines en cours de construction au fil des séances.',
      placementPending: 'Placement rapide en attente (Démarrage Jour 1)',
      day1Trend: 'Démarrage Jour 1 — un court placement calme détermine la meilleure étape de départ.',
      day1Tips: ['Scannez la carte QR à la maison ou ouvrez le Parcours Guidé ensemble pour un court placement rapide de 5 minutes.', 'Lisez ensemble 5 minutes calmement et parlez d’un mot, d’une idée ou d’une question intéressante.'],
      day1MathTips: ['Scannez la carte QR à la maison ou ouvrez le Parcours Mathématiques ensemble pour un court placement rapide de 5 minutes.', 'Parlez des nombres du quotidien : estimer une durée, mesurer des ingrédients ou décomposer un total en parts simples.'],
      tips: {
        early: ['Jouez 3 minutes à changer un son dans un mot court (ex. « sac » devient « lac »).', 'Pointez sous chaque son de lettre pendant que votre enfant lit des mots courts à voix haute.'],
        mid: ['Lisez une courte page ensemble : vous lisez un paragraphe avec fluidité, puis votre enfant le relit.', 'Devant un mot long, cachez la fin pour repérer d\'abord le mot de base.'],
        upper: ['Repérez les préfixes et racines dans les mots courants (re-, dé-, -tion, port, struct).', 'Posez une question ouverte après 5 minutes de lecture : « Quel est l\'indice le plus solide ? »'],
      },
      mathTips: {
        early: ['Regroupez des petits objets (pièces, haricots, cubes) en paquets de 10 et unités restantes pour nommer le total.', 'Jouez 2 minutes à « Compléter à 10 » (« Si je dis 7, combien manque-t-il pour faire 10 ? »).'],
        mid: ['En cuisinant ou en partageant un fruit, comparez moitiés, tiers et quarts en observant pourquoi moins de parts donnent de plus gros morceaux.', 'Découpez une multiplication en dizaines et unités (24 × 3 = 20 × 3 + 4 × 3) avant d\'additionner.'],
        upper: ['Comparez ensemble des prix unitaires ou des proportions d\'une recette (« Si 2 tasses servent 4 personnes, combien pour 6 ? »).', 'Résolvez calmement une devinette d\'équilibre (« Je pense à un nombre, j\'ajoute 5 et j\'obtiens 12 : comment revenir en arrière ? »).'],
      },
    },
    zh: {
      dir: 'ltr',
      docTitle: '家庭阅读进度通知',
      mathDocTitle: '家庭数学进度通知',
      combinedDocTitle: '家庭阅读与数学进度通知',
      heading: '阅读进度说明 — ',
      mathHeading: '数学进度说明 — ',
      combinedHeading: '阅读与数学进度说明 — ',
      sub: function (d) { return '日期：' + d + ' · 课堂非正式阅读进展更新（非标准化考试）。'; },
      mathSub: function (d) { return '日期：' + d + ' · 课堂非正式数学进展更新（非标准化考试）。'; },
      combinedSub: function (d) { return '日期：' + d + ' · 课堂非正式阅读与数学进展更新（非标准化考试）。'; },
      stepLbl: '当前阅读阶段：',
      mathStepLbl: '当前数学阶段：',
      combinedStepLbl: '当前学习阶段：',
      readingTag: '阅读',
      mathTag: '数学',
      stepWord: '第 ',
      minLbl: '本周主动练习时间：',
      minUnit: ' / ',
      minEnd: ' 分钟',
      ideasTitle: '在家 5 分钟学习小建议',
      progressLbl: '进度说明：',
      trendReady: function (sl) { return '6周阅读进展：每周 ' + sl + ' 阶。'; },
      mathTrendReady: function (sl) { return '6周数学进展：每周 ' + sl + ' 阶。'; },
      combinedTrendReady: function (sl) { return '6周综合进展：每周 ' + sl + ' 阶。'; },
      trendBuilding: '随着每周练习增加，正在生成 6 周学习趋势。',
      placementPending: '待完成快速起点定位（第一天起步）',
      day1Trend: '第一天起步 — 简短轻松的快速定位将匹配最合适的起始阶段。',
      day1Tips: ['一起扫描家庭二维码卡片或打开学习路径，轻松完成 5 分钟第一天快速定位。', '每天一起安静阅读 5 分钟，聊一聊书页里一个有趣的词语、想法或问题。'],
      day1MathTips: ['一起扫描家庭二维码卡片或打开数学路径，轻松完成 5 分钟第一天快速定位。', '在日常生活中聊一聊数字：估算时间、量取食材，或把总数拆分成容易计算的部分。'],
      tips: {
        early: ['玩 3 分钟换音小游戏（把单词开头的一个音换成另一个音）。', '孩子大声拼读短词时，用手指依次点读每个字母发音。'],
        mid: ['一起读一小页：您先流畅地朗读一段，再请孩子跟着朗读。', '遇到较长的词时，先遮住词尾，找出里面的基础词根。'],
        upper: ['在日常英文单词中寻找常见前缀和词根（re-、un-、-tion、struct、port）。', '阅读 5 分钟后问一个开放问题：“文章里最有力的线索或理由是什么？”'],
      },
      mathTips: {
        early: ['把硬币、豆子或积木按每 10 个分成一组，再数余下的个数，请孩子说出总数。', '玩 2 分钟“凑十”小游戏（“我说 7，再加几凑成 10？”）。'],
        mid: ['做饭或切水果时，比较二分之一、三分之一和四分之一，聊聊为什么切得越少每份越大。', '把两位数乘法拆成十位和个位来算（24 × 3 = 20 × 3 + 4 × 3），再把两部分相加。'],
        upper: ['购物或做菜时一起比较单价或食谱比例（“2 杯够 4 人，6 人需要多少？”）。', '玩轻松的天平猜数游戏（“我想了一个数，加 5 等于 12，怎么一步步倒推回去？”）。'],
      },
    },
    ar: {
      dir: 'rtl',
      docTitle: 'ملاحظات تقدم القراءة للأسر',
      mathDocTitle: 'ملاحظات تقدم الرياضيات للأسر',
      combinedDocTitle: 'ملاحظات تقدم القراءة والرياضيات للأسر',
      heading: 'ملاحظة تقدم القراءة — ',
      mathHeading: 'ملاحظة تقدم الرياضيات — ',
      combinedHeading: 'ملاحظة تقدم القراءة والرياضيات — ',
      sub: function (d) { return 'التاريخ: ' + d + ' · تحديث غير رسمي للقراءة الصفية (ليس اختباراً معيارياً).'; },
      mathSub: function (d) { return 'التاريخ: ' + d + ' · تحديث غير رسمي للرياضيات الصفية (ليس اختباراً معيارياً).'; },
      combinedSub: function (d) { return 'التاريخ: ' + d + ' · تحديث غير رسمي للقراءة والرياضيات الصفية (ليس اختباراً معيارياً).'; },
      stepLbl: 'خطوة القراءة الحالية:',
      mathStepLbl: 'خطوة الرياضيات الحالية:',
      combinedStepLbl: 'الخطوات الحالية:',
      readingTag: 'القراءة',
      mathTag: 'الرياضيات',
      stepWord: 'الخطوة ',
      minLbl: 'الممارسة النشطة الأسبوعية:',
      minUnit: ' من ',
      minEnd: ' دقيقة',
      ideasTitle: 'أفكار سريعة لمدة 5 دقائق في المنزل',
      progressLbl: 'ملاحظة التقدم:',
      trendReady: function (sl) { return 'تقدم القراءة خلال 6 أسابيع: ' + sl + ' خطوة/أسبوع.'; },
      mathTrendReady: function (sl) { return 'تقدم الرياضيات خلال 6 أسابيع: ' + sl + ' خطوة/أسبوع.'; },
      combinedTrendReady: function (sl) { return 'التقدم خلال 6 أسابيع: ' + sl + ' خطوة/أسبوع.'; },
      trendBuilding: 'يتم بناء اتجاه التقدم خلال 6 أسابيع مع تراكم الجلسات الأسبوعية.',
      placementPending: 'تحديد الخطوة السريع قيد الانتظار (بداية اليوم الأول)',
      day1Trend: 'بداية اليوم الأول — يساعد فحص سريع وهادئ في اختيار أفضل خطوة للبدء.',
      day1Tips: ['امسحوا بطاقة رمز QR المنزلية أو افتحوا المسار الموجه معاً لإكمال تحديد الخطوة السريع خلال 5 دقائق.', 'اقرؤوا معاً بهدوء لمدة 5 دقائق وتحدثوا عن كلمة أو فكرة أو سؤال ممتع من الصفحة.'],
      day1MathTips: ['امسحوا بطاقة رمز QR المنزلية أو افتحوا مسار الرياضيات معاً لإكمال تحديد الخطوة السريع خلال 5 دقائق.', 'تحدثوا عن الأعداد في الحياة اليومية — تقدير الوقت أو قياس المكونات أو تقسيم المجموع إلى أجزاء سهلة.'],
      tips: {
        early: ['العبوا لعبة تبديل الأصوات لمدة 3 دقائق (استبدال الصوت الأول في كلمة قصيرة بصوت آخر).', 'أشيروا أسفل كل صوت حرف أثناء دمج الطفل للكلمات القصيرة بصوت عالٍ.'],
        mid: ['اقرؤوا صفحة قصيرة معاً: اقرأ فقرة بسلاسة ثم يرددها الطفل بعدك.', 'عند ظهور كلمة طويلة، غطوا نهايتها وابحثوا عن الكلمة الأساسية أولاً.'],
        upper: ['ابحثوا عن البادئات والجذور في الكلمات اليومية (re-, un-, -tion, struct, port).', 'اسألوا سؤالاً مفتوحاً بعد 5 دقائق من القراءة: «ما أقوى دليل أو سبب في النص؟»'],
      },
      mathTips: {
        early: ['اجمعوا أشياء يومية (عملات أو مكعبات) في مجموعات من 10 وآحاد متبقية، ثم اطلبوا من الطفل تسمية المجموع.', 'العبوا لمدة دقيقتين لعبة «إكمال العشرة» («إذا قلت 7، فكم نحتاج لنصل إلى 10؟»).'],
        mid: ['أثناء الطبخ أو تقطيع الفاكهة، قارنوا بين النصف والثلث والربع وتحدثوا لماذا تعطي القطع الأقل أجزاء أكبر.', 'قسّموا الضرب إلى عشرات وآحاد (24 × 3 = 20 × 3 + 4 × 3) قبل جمع الناتجين.'],
        upper: ['قارنوا أسعار الوحدة أو نسب الوصفات معاً («إذا كان كوبان يكفيان لأربعة أشخاص، فكم نحتاج لستة؟»).', 'حلّوا ألغاز توازن هادئة («فكّرت في عدد، أضفت 5 فصار 12 — كيف نعكس الخطوة؟»).'],
      },
    },
    vi: {
      dir: 'ltr',
      docTitle: 'Ghi chú tiến độ đọc cho gia đình',
      mathDocTitle: 'Ghi chú tiến độ toán học cho gia đình',
      combinedDocTitle: 'Ghi chú tiến độ Đọc & Toán cho gia đình',
      heading: 'Ghi chú tiến độ đọc — ',
      mathHeading: 'Ghi chú tiến độ toán học — ',
      combinedHeading: 'Ghi chú tiến độ Đọc & Toán — ',
      sub: function (d) { return 'Ngày: ' + d + ' · Cập nhật không chính thức về việc đọc trên lớp (không phải bài kiểm tra chuẩn hóa).'; },
      mathSub: function (d) { return 'Ngày: ' + d + ' · Cập nhật không chính thức về toán học trên lớp (không phải bài kiểm tra chuẩn hóa).'; },
      combinedSub: function (d) { return 'Ngày: ' + d + ' · Cập nhật không chính thức về Đọc & Toán trên lớp (không phải bài kiểm tra chuẩn hóa).'; },
      stepLbl: 'Bước đọc hiện tại:',
      mathStepLbl: 'Bước toán hiện tại:',
      combinedStepLbl: 'Các bước hiện tại:',
      readingTag: 'Đọc',
      mathTag: 'Toán',
      stepWord: 'Bước ',
      minLbl: 'Thời gian luyện tập chủ động trong tuần:',
      minUnit: ' / ',
      minEnd: ' phút',
      ideasTitle: 'Ý tưởng 5 phút tại nhà',
      progressLbl: 'Ghi chú tiến độ:',
      trendReady: function (sl) { return 'Tiến độ đọc 6 tuần: ' + sl + ' bước/tuần.'; },
      mathTrendReady: function (sl) { return 'Tiến độ toán 6 tuần: ' + sl + ' bước/tuần.'; },
      combinedTrendReady: function (sl) { return 'Tiến độ 6 tuần: ' + sl + ' bước/tuần.'; },
      trendBuilding: 'Đang hình thành xu hướng 6 tuần khi các buổi học được tích lũy.',
      placementPending: 'Đang chờ Xếp nhanh bước đầu (Bắt đầu Ngày 1)',
      day1Trend: 'Bắt đầu Ngày 1 — phần xếp nhanh ngắn gọn, nhẹ nhàng sẽ chọn bước khởi đầu phù hợp nhất.',
      day1Tips: ['Quét thẻ mã QR tại nhà hoặc mở Lộ trình Hướng dẫn cùng nhau để làm phần Xếp nhanh 5 phút cho Ngày 1.', 'Cùng đọc nhẹ nhàng 5 phút và trò chuyện về một từ, ý hay hoặc câu hỏi thú vị trên trang sách.'],
      day1MathTips: ['Quét thẻ mã QR tại nhà hoặc mở Lộ trình Toán cùng nhau để làm phần Xếp nhanh 5 phút cho Ngày 1.', 'Trò chuyện về các con số hằng ngày — ước lượng thời gian, đong nguyên liệu hoặc tách tổng thành các phần dễ tính.'],
      tips: {
        early: ['Chơi trò đổi âm trong 3 phút (đổi âm đầu của một từ ngắn sang âm khác).', 'Chỉ tay dưới từng âm chữ khi con ghép và đọc to các từ ngắn.'],
        mid: ['Cùng đọc một trang ngắn: phụ huynh đọc trôi chảy một đoạn, sau đó con đọc lại theo.', 'Khi gặp từ dài, hãy che phần đuôi để tìm từ gốc nhỏ hơn trước.'],
        upper: ['Tìm tiền tố và gốc từ trong các từ hằng ngày (re-, un-, -tion, struct, port).', 'Hỏi một câu hỏi mở sau 5 phút đọc: "Manh mối hoặc lý do thuyết phục nhất là gì?"'],
      },
      mathTips: {
        early: ['Nhóm đồ vật hằng ngày (đồng xu, hạt đậu, khối gỗ) thành từng bó 10 và số lẻ còn lại rồi đọc tổng số.', 'Chơi trò "Gộp thành 10" trong 2 phút ("Nếu bố/mẹ nói 7, cần thêm mấy để đủ 10?").'],
        mid: ['Khi nấu ăn hoặc cắt trái cây, so sánh 1/2, 1/3 và 1/4 để thấy vì sao cắt ít phần hơn thì mỗi miếng lớn hơn.', 'Tách phép nhân thành hàng chục và hàng đơn vị (24 × 3 = 20 × 3 + 4 × 3) trước khi cộng lại.'],
        upper: ['Cùng so sánh đơn giá hoặc tỉ lệ công thức nấu ăn ("Nếu 2 cốc đủ cho 4 người, thì 6 người cần bao nhiêu?").', 'Giải câu đố cân bằng nhẹ nhàng ("Mình nghĩ một số, cộng 5 được 12 — làm sao tính ngược lại?").'],
      },
    },
    pt: {
      dir: 'ltr',
      docTitle: 'Notas de progresso de leitura para famílias',
      mathDocTitle: 'Notas de progresso de matemática para famílias',
      combinedDocTitle: 'Notas de progresso de leitura e matemática para famílias',
      heading: 'Nota de progresso de leitura — ',
      mathHeading: 'Nota de progresso de matemática — ',
      combinedHeading: 'Nota de progresso de leitura e matemática — ',
      sub: function (d) { return 'Data: ' + d + ' · Atualização informal de leitura em sala (não é um teste padronizado).'; },
      mathSub: function (d) { return 'Data: ' + d + ' · Atualização informal de matemática em sala (não é um teste padronizado).'; },
      combinedSub: function (d) { return 'Data: ' + d + ' · Atualização informal de leitura e matemática em sala (não é um teste padronizado).'; },
      stepLbl: 'Etapa atual de leitura:',
      mathStepLbl: 'Etapa atual de matemática:',
      combinedStepLbl: 'Etapas atuais:',
      readingTag: 'Leitura',
      mathTag: 'Matemática',
      stepWord: 'Etapa ',
      minLbl: 'Prática ativa semanal:',
      minUnit: ' de ',
      minEnd: ' minutos',
      ideasTitle: 'Ideias de 5 minutos em casa',
      progressLbl: 'Nota de progresso:',
      trendReady: function (sl) { return 'Progresso de leitura em 6 semanas: ' + sl + ' etapas/semana.'; },
      mathTrendReady: function (sl) { return 'Progresso de matemática em 6 semanas: ' + sl + ' etapas/semana.'; },
      combinedTrendReady: function (sl) { return 'Progresso em 6 semanas: ' + sl + ' etapas/semana.'; },
      trendBuilding: 'Construindo a tendência de 6 semanas conforme as sessões semanais avançam.',
      placementPending: 'Posicionamento Rápido Pendente (Início Dia 1)',
      day1Trend: 'Início Dia 1 — uma verificação rápida e tranquila encontra a melhor etapa inicial.',
      day1Tips: ['Escaneie o cartão QR para casa ou abra a Trilha Guiada juntos para um Posicionamento Rápido tranquilo de 5 minutos.', 'Leiam juntos por 5 minutos com calma e conversem sobre uma palavra, ideia ou pergunta interessante da página.'],
      day1MathTips: ['Escaneie o cartão QR para casa ou abra a Trilha de Matemática juntos para um Posicionamento Rápido tranquilo de 5 minutos.', 'Conversem sobre números do dia a dia — estimar o tempo, medir ingredientes ou separar totais em partes simples.'],
      tips: {
        early: ['Brinquem por 3 minutos de trocar sons em palavras curtas (troque o som inicial por outro).', 'Aponte embaixo de cada som de letra enquanto a criança junta palavras curtas em voz alta.'],
        mid: ['Leiam uma página curta juntos: você lê um parágrafo com calma e depois a criança repete.', 'Quando aparecer uma palavra longa, cubra o final e procure primeiro a palavra base.'],
        upper: ['Identifiquem prefixos e raízes em palavras do dia a dia (re-, un-, -tion, struct, port).', 'Faça uma pergunta aberta após 5 minutos de leitura: "Qual foi a pista ou razão mais forte?"'],
      },
      mathTips: {
        early: ['Agrupe objetos do dia a dia (moedas, feijões, blocos) em grupos de 10 e unidades soltas e digam o total.', 'Brinquem por 2 minutos de "Completar 10" ("Se eu disser 7, quanto falta para chegar a 10?").'],
        mid: ['Ao cozinhar ou cortar frutas, compare metades, terços e quartos conversando sobre por que menos cortes fazem pedaços maiores.', 'Divida multiplicações maiores em dezenas e unidades (24 × 3 = 20 × 3 + 4 × 3) antes de somar.'],
        upper: ['Comparem preços por unidade ou proporções de receitas ("Se 2 xícaras servem 4 pessoas, quanto para 6?").', 'Resolvam charadas calmas de equilíbrio ("Pensei em um número, somei 5 e deu 12 — como desfazer cada passo?").'],
      },
    },
  };


  function normalizeNoteLang(raw) {
    var code = String(raw || 'en').trim().toLowerCase();
    return Object.prototype.hasOwnProperty.call(CAREGIVER_I18N, code) ? code : 'en';
  }

  function buildDiScriptPrompts(g, isMathGrp) {
    var s = Math.max(1, Math.min(isMathGrp ? 17 : 16, Math.round(Number(g && g.step) || 1)));
    var skill = cleanSingleLine((g && (g.skillName || g.skillCode)) || ('Step ' + s), 80);
    var focusList = (g && Array.isArray(g.words) && g.words.length) ? g.words.slice(0, 4) : [];
    var sampleItem = focusList.length ? focusList[0] : (isMathGrp ? 'the target model' : 'the target word');
    var focusText = focusList.length ? focusList.join(', ') : skill;
    if (isMathGrp) {
      if (s <= 4) {
        return {
          myTurn: 'Model ' + sampleItem + ' with base-ten rods/cubes or an open number line. Think aloud: "Watch how I make a friendly 10 or trade 10 ones for 1 ten before naming the total."',
          together: 'Build 2 problems together (' + focusText + '). Point to each place-value column or jump arc together; if anyone hesitates, reset on the visual model and count aloud together.',
          yourTurn: 'Give each learner 1 fresh problem from Step ' + s + ' to show on a whiteboard or manipulative mat, then explain their trading or friendly-jump step in 1 sentence.',
        };
      }
      if (s === 5 || s === 6 || s === 12 || s === 16) {
        return {
          myTurn: 'Model ' + sampleItem + ' by splitting factors into place-value area boxes (tens + ones). Think aloud: "Each rectangle shows one partial product; then we add all box areas."',
          together: 'Fill out an area model together for ' + focusText + '. Check each box product aloud and compare against a quick rounded estimate before summing.',
          yourTurn: 'Have each learner sketch and label 1 partial-product area box independently, sum the parts, and verify units.',
        };
      }
      if (s === 7 || s === 8 || s === 14) {
        return {
          myTurn: 'Model ' + sampleItem + ' on equal-whole fraction or double-number-line bars. Think aloud: "Same whole length first — compare against 1/2 or scale both tracks by the same factor."',
          together: 'Compare or scale 2 examples together (' + focusText + '). Have learners explain why fewer cuts create larger pieces or why both ratio quantities multiply equally.',
          yourTurn: 'Ask each learner to shade or justify 1 comparison/equivalence item independently without hints, naming the common unit or scale factor.',
        };
      }
      if (s === 9) {
        return {
          myTurn: 'Model ' + sampleItem + ' on an analog clock and open time line. Think aloud: "First check which hour the short hand just passed, then jump to the next :00 hour."',
          together: 'Trace 2 elapsed-time hops together (' + focusText + '), labeling the friendly :00 bridge first and adding leftover minutes.',
          yourTurn: 'Give each learner 1 clock-reading or elapsed-time hop to solve independently and explain their jump.',
        };
      }
      return {
        myTurn: 'Model ' + sampleItem + ' step by step (' + skill + '). Think aloud: "Keep both sides balanced (or trace rise over run / ordered data) and verify by substituting back."',
        together: 'Walk through 2 guided problems together (' + focusText + '), pausing before each inverse operation so the group predicts the next move in unison.',
        yourTurn: 'Have each learner solve 1 fresh Step ' + s + ' equation or problem independently and perform a quick substitution or reasonableness check.',
      };
    }
    if (s <= 2) {
      return {
        myTurn: 'Say and model the target sound for ' + skill + ' using ' + sampleItem + '. Show mouth position, tap each phoneme slowly, and blend smoothly from left to right.',
        together: 'Tap and blend 3–4 words together (' + focusText + '). If a sound drops or swaps, repeat the mouth cue and blend the word chorally right away.',
        yourTurn: 'Point to 2 unprompted words/sounds per learner for an independent read-aloud and quick sound-swap check.',
      };
    }
    if (s <= 6) {
      return {
        myTurn: 'Write ' + sampleItem + ' and underline the target pattern (' + skill + '). Think aloud: "Watch how changing one sound or adding silent-e shifts the word."',
        together: 'Chain and read ' + focusText + ' together, tapping sounds before blending the whole word smoothly. Immediately contrast any confused digraph or vowel pair.',
        yourTurn: 'Have each learner read and spell 2 target words from Step ' + s + ' independently on dry-erase boards without prompts.',
      };
    }
    if (s <= 8) {
      return {
        myTurn: 'Highlight the vowel team or spelling pattern in ' + sampleItem + ' (' + skill + '). Say the sound, map graphemes into sound boxes, and read the whole word.',
        together: 'Map and read ' + focusText + ' chorally, naming which letters work together to spell the vowel sound.',
        yourTurn: 'Dictate 2 fresh pattern words per learner for independent sound-box spelling and immediate read-back.',
      };
    }
    if (s === 12 || s === 15) {
      return {
        myTurn: 'Read one model sentence featuring ' + sampleItem + ' (' + skill + '). Highlight the clause connector/conjunction and think aloud about how it links the ideas.',
        together: 'Combine or expand 2 kernel sentences together using ' + focusText + ' orally first, then read the completed sentence smoothly in unison.',
        yourTurn: 'Have each learner craft or identify 1 accurate complex sentence independently and explain what the connector signals.',
      };
    }
    if (s === 14 || s === 16) {
      return {
        myTurn: 'Read a 3-sentence excerpt aloud, underline the exact clue tied to ' + skill + ', and think aloud: "Here is the claim, and here is the direct text evidence that proves it."',
        together: 'Read the next short excerpt together (' + focusText + '), locate the strongest evidence phrase, and summarize the main idea in 10 words or fewer.',
        yourTurn: 'Ask each learner to answer 1 fresh comprehension prompt independently while pointing to the exact supporting line in the text.',
      };
    }
    return {
      myTurn: 'Write ' + sampleItem + ' and scoop/peel prefixes, roots, and suffixes (' + skill + '). Think aloud: "Peel the affixes, read the base cleanly, then blend all parts and explain the meaning."',
      together: 'Scoop and decode ' + focusText + ' together, checking vowel sounds in each syllable and connecting morphemes to word meaning.',
      yourTurn: 'Have each learner independently peel and read 2 multisyllabic words from Step ' + s + ' and give a brief meaning cue.',
    };
  }

  function buildCorrectionCuesForStep(g, isMathGrp, stepNum) {
    var s = Math.max(1, Math.min(isMathGrp ? 17 : 16, Math.round(Number(stepNum) || 1)));
    var skill = cleanSingleLine((g && (g.skillName || g.skillCode)) || ('Step ' + s), 80);
    if (isMathGrp) {
      if (s <= 4) {
        return {
          patternCue: 'Expected math reasoning (' + skill + '): bundle 10 ones into 1 ten (or jump to the nearest friendly ten) and verify each place-value column.',
          correctionCue: 'If student swaps tens and ones or forgets to trade -> say "Build it on the tens/ones mat or number line first, then recount each column with me."',
        };
      }
      if (s === 5 || s === 6 || s === 12) {
        return {
          patternCue: 'Expected math reasoning (' + skill + '): split each factor into tens and ones, compute every partial-product box, and sum all box areas.',
          correctionCue: 'If student multiplies only tens by tens and ones by ones -> say "Check all four area boxes — every part of the first number meets every part of the second."',
        };
      }
      if (s === 7 || s === 8 || s === 14) {
        return {
          patternCue: 'Expected math reasoning (' + skill + '): align equal-whole bars first (more cuts = smaller pieces) or scale both ratio tracks by the exact same factor.',
          correctionCue: 'If student says a larger denominator means a bigger fraction -> say "Look at the equal-whole strips: more cuts make smaller pieces. Compare both to 1/2."',
        };
      }
      if (s === 9) {
        return {
          patternCue: 'Expected math reasoning (' + skill + '): name the hour the short hand just passed, count minutes by 5s from 12, and jump to the next :00 hour first.',
          correctionCue: 'If student reads the minute numeral as single minutes (e.g., 3 as :03) -> say "Count by 5s around the clock from 12 — the 3 mark is 15 minutes."',
        };
      }
      return {
        patternCue: 'Expected math reasoning (' + skill + '): apply the same inverse operation to both sides (or verify slope rise/run, units, and ordered data) and substitute back.',
        correctionCue: 'If student undoes only one side or drops a sign -> say "Keep both sides balanced — apply the inverse to each side, then plug your value back in to verify."',
      };
    }
    if (s <= 2) {
      return {
        patternCue: 'Expected sound response (' + skill + '): crisp continuous sounds blended left to right without adding an extra "-uh" to stop sounds.',
        correctionCue: 'If student drops or swaps a sound -> say "My turn: watch my mouth. Tap each sound with me, then slide them smoothly into the word."',
      };
    }
    if (s <= 6) {
      return {
        patternCue: 'Expected pattern response (' + skill + '): identify the underlined digraph, blend, or silent-e cue before blending the whole word smoothly.',
        correctionCue: 'If student reads a short vowel on a silent-e word or swaps sh/ch -> say "Point to the target pattern first. Say its sound, then blend the whole word with me."',
      };
    }
    if (s <= 8) {
      return {
        patternCue: 'Expected pattern response (' + skill + '): keep the vowel team or r-controlled pair together in one sound box and pronounce one vowel sound.',
        correctionCue: 'If student sounds out each vowel letter separately -> say "These letters team up for one vowel sound. Say the team sound, then read the whole word."',
      };
    }
    if (s === 12 || s === 15) {
      return {
        patternCue: 'Expected syntax response (' + skill + '): complete sentence using the target clause connector with accurate meaning relationship.',
        correctionCue: 'If student joins clauses with the wrong connector -> say "Check how the two ideas relate (cause, contrast, or condition), then reread the full sentence aloud."',
      };
    }
    if (s === 14 || s === 16) {
      return {
        patternCue: 'Expected comprehension response (' + skill + '): concise answer backed by a direct supporting phrase or sentence from the text.',
        correctionCue: 'If student guesses without text support -> say "Point to the exact line in the passage that proves it, then restate the answer in your own words."',
      };
    }
    return {
      patternCue: 'Expected decoding response (' + skill + '): peel prefixes and suffixes first, read each syllable cleanly, then blend the whole word and name the root meaning.',
      correctionCue: 'If student guesses from the first letters -> say "Cover the ending, scoop the base word first, then blend all parts together smoothly."',
    };
  }

  function sanitizeStudentStripPrompt(rawItem, isMathGrp) {
    var txt = cleanSingleLine(rawItem, 80);
    if (!txt) return '';
    if (isMathGrp) {
      // Mask comparison answer signs (e.g., "2/3 > 3/6" -> "2/3 ___ 3/6") so the student tear-off strip leaks ZERO answers.
      txt = txt.replace(/\s*[<>]\s*/g, ' ___ ');
      // If an arithmetic expression already has a computed answer after "=" (e.g., "1/2 + 1/4 = 3/4" without variables), strip the answer side.
      var eqIdx = txt.indexOf('=');
      if (eqIdx > 0 && !/[a-zA-Z]/.test(txt) && /[+\-×÷*/]/.test(txt.slice(0, eqIdx))) {
        txt = txt.slice(0, eqIdx).trim() + ' = ____';
      }
    }
    return txt;
  }

  function buildSmallGroupReteachHtml(clsDash, groupsOverride) {
    var groups = Array.isArray(groupsOverride)
      ? groupsOverride
      : ((clsDash && Array.isArray(clsDash.skillGroups)) ? clsDash.skillGroups : []);
    if (!groups.length) return '';
    function escH(v) {
      return String(v == null ? '' : v)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }
    var clsName = cleanSingleLine((clsDash && clsDash.classInfo && clsDash.classInfo.name) || (clsDash && clsDash.name) || 'Class', 96);
    var genDate = new Date().toISOString().slice(0, 10);
    var studentsByCode = Object.create(null);
    ((clsDash && Array.isArray(clsDash.students)) ? clsDash.students : []).forEach(function (st) {
      if (st && st.code) studentsByCode[st.code] = st;
    });

    var cardsHtml = groups.map(function (g, gIdx) {
      var isMathGrp = isGroupMath(g, clsDash);
      var domBadgeCls = isMathGrp ? 'domain-badge is-math' : 'domain-badge is-reading';
      var domBadgeText = isMathGrp ? 'Math' : 'Reading';
      var stepNum = Math.max(1, Math.min(isMathGrp ? 17 : 16, Math.round(Number(g.step) || 1)));
      var milestoneName = isMathGrp
        ? (MATH_STEP_MILESTONE_LABELS[stepNum] || ('Math Step ' + stepNum))
        : (STEP_MILESTONE_LABELS[stepNum] || ('Reading Step ' + stepNum));
      var gStudents = Array.isArray(g.students) ? g.students : [];
      var learnerNames = gStudents.map(function (x) { return escH(x.displayAlias || x.code); }).join(', ') || 'SmallGroup';
      var rawFocusList = (Array.isArray(g.words) && g.words.length)
        ? g.words
        : (Array.isArray(g.problems) && g.problems.length ? g.problems : []);
      var focusWords = rawFocusList.length ? escH(rawFocusList.join(', ')) : '—';
      var focusLabel = isMathGrp ? 'Focus Problems / Models' : 'Focus Words / Patterns';

      var evidenceLines = [];
      var seenEv = Object.create(null);
      var expectedCues = [];
      var seenExp = Object.create(null);
      var pushExpectedCue = function (line) {
        var clean = cleanSingleLine(line, 240);
        if (clean && !seenExp[clean] && expectedCues.length < 6) {
          seenExp[clean] = true;
          expectedCues.push(clean);
        }
      };
      var pushEv = function (evObj, fallbackCode) {
        if (!evObj || typeof evObj !== 'object') return;
        var bits = [];
        if (evObj.misconceptionLabel) bits.push(evObj.misconceptionLabel);
        if (evObj.misconceptionNote) bits.push(evObj.misconceptionNote);
        if (evObj.firstResponse && evObj.expectedResponse) {
          bits.push('answered "' + evObj.firstResponse + '" (expected "' + evObj.expectedResponse + '")');
          pushExpectedCue(
            'If student says "' + evObj.firstResponse + '" -> say "Check the target pattern together; the expected response is \'' + evObj.expectedResponse + '\'."'
            + (evObj.misconceptionLabel ? (' [' + evObj.misconceptionLabel + ']') : '')
          );
        } else if (evObj.expectedResponse) {
          pushExpectedCue('Expected response: "' + evObj.expectedResponse + '"' + (evObj.misconceptionNote ? (' — ' + evObj.misconceptionNote) : ''));
        } else if (evObj.firstResponse) {
          bits.push('answered "' + evObj.firstResponse + '"');
        }
        if (!bits.length) return;
        var who = cleanSingleLine(evObj.code || fallbackCode || '', 40);
        var line = (who ? (who + ': ') : '') + bits.join(' — ');
        if (!seenEv[line]) {
          seenEv[line] = true;
          evidenceLines.push(line);
        }
      };
      (Array.isArray(g.evidenceItems) ? g.evidenceItems : []).forEach(function (ev) { pushEv(ev, ev && ev.code); });
      var l1List = Array.isArray(g.l1Notes) ? g.l1Notes.slice() : [];
      gStudents.forEach(function (stu) {
        var fullSt = stu && stu.code ? studentsByCode[stu.code] : null;
        ((fullSt && fullSt.needsTeacherAlerts) || []).forEach(function (al) {
          if (!al) return;
          if (al.id === g.id || Number(al.step) === stepNum) {
            pushEv(al, stu.displayAlias || stu.code);
            var alL1 = cleanSingleLine(al.l1Note || al.l1TransferNote || '', 180);
            if (alL1 && l1List.indexOf(alL1) < 0) l1List.push(alL1);
          }
        });
      });

      var stepCues = buildCorrectionCuesForStep(g, isMathGrp, stepNum);
      pushExpectedCue(stepCues.patternCue);
      pushExpectedCue(stepCues.correctionCue);

      var evidenceHtml = evidenceLines.length
        ? ('<section class="callout callout-evidence"><strong>Recorded Error / Misconception Evidence:</strong><ul>'
          + evidenceLines.slice(0, 6).map(function (ln) { return '<li>' + escH(ln) + '</li>'; }).join('')
          + '</ul></section>')
        : '';
      var l1Html = l1List.length
        ? ('<section class="callout callout-l1"><strong>L1 Contrastive Listening Cue (try 3 minutes first):</strong> ' + escH(l1List[0]) + '</section>')
        : '';
      var expectedBoxHtml = '<section class="callout callout-expected" data-reteach-expected="1">'
        + '<h2>Expected Responses &amp; Quick Correction Cue (Teacher / Para Key)</h2><ul>'
        + expectedCues.map(function (ln) { return '<li>' + escH(ln) + '</li>'; }).join('')
        + '</ul></section>';

      var script = buildDiScriptPrompts(g, isMathGrp);
      var tallyRowsHtml = (gStudents.length ? gStudents : [{ code: 'SmallGroup', displayAlias: 'SmallGroup' }]).map(function (stObj) {
        var nm = escH(stObj.displayAlias || stObj.code || 'Learner');
        return '<tr><td><strong>' + nm + '</strong></td><td class="tally">&#9744; [ + ] &nbsp; &#9744; [ &minus; ]</td><td class="tally">&#9744; [ + ] &nbsp; &#9744; [ &minus; ]</td><td class="tally">&#9744; Independent &nbsp; &#9744; Revisit</td><td class="notes-col">&nbsp;</td></tr>';
      }).join('\n');

      var stripItems = rawFocusList
        .map(function (item) { return sanitizeStudentStripPrompt(item, isMathGrp); })
        .filter(Boolean)
        .slice(0, 6);
      var studentStripItemsHtml = stripItems.length
        ? stripItems.map(function (item, idx) {
            return '<li><span class="stu-num">' + escH(idx + 1) + '.</span> <span class="stu-box" aria-hidden="true">&#9744;</span> <span class="stu-prompt">' + escH(item) + '</span><span class="stu-write" aria-hidden="true"></span></li>';
          }).join('\n')
        : [1, 2, 3, 4].map(function (num) {
            return '<li><span class="stu-num">' + num + '.</span> <span class="stu-box" aria-hidden="true">&#9744;</span> <span class="stu-write stu-write-wide" aria-hidden="true"></span></li>';
          }).join('\n');

      return [
        '<article class="reteach-page" data-reteach-group="' + escH(g.id || ('group-' + (gIdx + 1))) + '" data-reteach-domain="' + escH(isMathGrp ? 'math' : 'reading') + '">',
        '<header class="card-head">',
        '<div><p class="eyebrow">5-Minute Small-Group Reteach Sheet · Group ' + escH(gIdx + 1) + ' of ' + escH(groups.length) + '</p>',
        '<h1>Step ' + escH(stepNum) + ' — ' + escH(g.skillName || g.skillCode || milestoneName) + '</h1>',
        '<p class="sub">' + escH(clsName) + ' · ' + escH(milestoneName) + ' · Generated ' + escH(genDate) + '</p></div>',
        '<span class="' + domBadgeCls + '">' + escH(domBadgeText) + '</span>',
        '</header>',
        '<section class="timing-strip" data-reteach-timing="1"><strong>Para / Sub 5-Min Plan:</strong> 1m Model · 2m Together · 2m Check · <strong>Exit Rule:</strong> 2/2 unprompted = Independent; otherwise Revisit</section>',
        '<div class="meta-grid">',
        '<div class="meta-box"><strong>Learners (Pseudonymous Codes)</strong><div>' + learnerNames + '</div></div>',
        '<div class="meta-box"><strong>' + escH(focusLabel) + '</strong><div>' + focusWords + '</div></div>',
        '</div>',
        evidenceHtml,
        l1Html,
        '<section class="script-box">',
        '<h2>5-Minute Direct Instruction Script (My Turn / Together / Your Turn)</h2>',
        '<ol class="script-steps">',
        '<li><strong>1. My Turn (1 min — Model):</strong> ' + escH(script.myTurn) + '</li>',
        '<li><strong>2. Together (2 min — Guided Practice):</strong> ' + escH(script.together) + '</li>',
        '<li><strong>3. Your Turn (2 min — Individual Check):</strong> ' + escH(script.yourTurn) + '</li>',
        '</ol>',
        '</section>',
        expectedBoxHtml,
        '<section class="tally-box">',
        '<h2>Student Mastery Tally ([ + ] Accurate · [ &minus; ] Needs Reteach)</h2>',
        '<table><thead><tr><th>Learner Code</th><th>Trial 1</th><th>Trial 2</th><th>Exit Check</th><th>Next Step / Notes</th></tr></thead><tbody>',
        tallyRowsHtml,
        '</tbody></table>',
        '</section>',
        '<div class="para-signoff">Led by (Initials): ____________ &nbsp;&nbsp; Date: ____________ &nbsp;&nbsp; Hand back to teacher</div>',
        '<footer class="foot">Pseudonymous learner codes only · Offline zero-script printable intervention card · Criterion-referenced classroom support.</footer>',
        '<section class="student-strip" data-reteach-student-strip="1" aria-label="Student Practice Strip">',
        '<p class="cut-line">&#9986; Cut or fold along dashed line — Student Practice Strip (Step ' + escH(stepNum) + ')</p>',
        '<ol class="student-items">',
        studentStripItemsHtml,
        '</ol>',
        '</section>',
        '</article>',
      ].join('\n');
    }).join('\n');

    return [
      '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="referrer" content="no-referrer">',
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\'; img-src \'none\'; connect-src \'none\'; form-action \'none\'; base-uri \'none\'">',
      '<title>5-Minute Small-Group Reteach Sheet — ' + escH(clsName) + '</title>',
      '<style>',
      '@page{size:letter;margin:10mm}',
      '*{box-sizing:border-box}',
      'body{font-family:system-ui,-apple-system,Segoe UI,Arial,sans-serif;margin:0;padding:10mm;color:#0f172a;background:#f8fafc;line-height:1.38;font-size:12.5px}',
      '.reteach-page{max-width:760px;margin:0 auto 1.25rem;background:#ffffff;border:1.5px solid #cbd5e1;border-radius:12px;padding:14px 16px;page-break-after:always;break-after:page}',
      '.reteach-page:last-child{page-break-after:auto;break-after:auto;margin-bottom:0}',
      '.card-head{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;border-bottom:2px solid #cbd5e1;padding-bottom:7px;margin-bottom:8px}',
      '.eyebrow{margin:0 0 2px;font-size:.76rem;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:#0f766e}',
      'h1{font-size:1.2rem;margin:0 0 2px;color:#0f172a}',
      '.sub{margin:0;color:#475569;font-size:.84rem}',
      '.domain-badge{display:inline-block;padding:4px 12px;border-radius:999px;font-size:.8rem;font-weight:800;white-space:nowrap}',
      '.domain-badge.is-reading{background:#e0e7ff;color:#1e3a8a;border:1.5px solid #818cf8}',
      '.domain-badge.is-math{background:#fef3c7;color:#92400e;border:1.5px solid #f59e0b}',
      '.timing-strip{border:1.5px solid #0f766e;border-radius:8px;padding:6px 10px;margin:0 0 8px;background:#f0fdfa;color:#115e59;font-size:.84rem}',
      '.meta-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:6px 0 8px}',
      '.meta-box{border:1px solid #cbd5e1;border-radius:8px;padding:7px 9px;background:#f8fafc}',
      '.meta-box strong{display:block;font-size:.74rem;text-transform:uppercase;color:#475569;margin-bottom:2px}',
      '.callout{border-radius:8px;padding:7px 10px;margin:7px 0;font-size:.85rem}',
      '.callout-evidence{border:1.5px solid #d97706;background:#fffbeb;color:#78350f}',
      '.callout-evidence ul,.callout-expected ul{margin:4px 0 0;padding-left:18px}',
      '.callout-expected{border:1.5px solid #059669;background:#ecfdf5;color:#065f46}',
      '.callout-expected h2{margin:0 0 3px;font-size:.92rem;color:#065f46}',
      '.callout-l1{border:1.5px solid #0284c7;background:#f0f9ff;color:#0c4a6e}',
      'h2{font-size:.95rem;margin:8px 0 5px;color:#1e3a8a}',
      '.script-steps{margin:0;padding-left:18px}',
      '.script-steps li{margin-bottom:5px}',
      'table{width:100%;border-collapse:collapse;margin-top:5px}',
      'th,td{border:1px solid #94a3b8;padding:5px 7px;text-align:left;vertical-align:middle;font-size:.84rem}',
      'th{background:#f1f5f9;font-weight:700}',
      '.tally{white-space:nowrap;font-weight:600}',
      '.notes-col{min-width:110px}',
      '.para-signoff{margin-top:9px;padding:6px 9px;border:1px solid #cbd5e1;border-radius:6px;background:#f8fafc;font-size:.84rem;font-weight:600;color:#1e293b}',
      '.foot{margin-top:7px;padding-top:5px;border-top:1px solid #e2e8f0;font-size:.76rem;color:#64748b}',
      '.student-strip{margin-top:12px;padding-top:10px;border-top:2px dashed #334155;page-break-inside:avoid;break-inside:avoid}',
      '.cut-line{margin:0 0 8px;font-size:.78rem;font-weight:700;text-transform:uppercase;letter-spacing:.05em;color:#334155}',
      '.student-items{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px 16px}',
      '.student-items li{display:flex;flex-wrap:wrap;align-items:baseline;gap:8px;font-size:16pt;font-weight:700;line-height:1.35;color:#0f172a;padding:4px 0}',
      '.stu-num{font-size:13pt;color:#475569;min-width:1.4em}',
      '.stu-box{font-size:16pt;color:#0f172a}',
      '.stu-prompt{white-space:normal;overflow-wrap:anywhere}',
      '.stu-write{flex:1;min-width:48px;border-bottom:1.5px solid #475569;height:1.1em}',
      '.stu-write-wide{min-width:120px}',
      '@media print{body{padding:0;background:#ffffff}.reteach-page{max-width:none;border:0;border-radius:0;padding:0;margin:0}}',
      '</style></head><body>',
      cardsHtml,
      '</body></html>',
    ].join('\n');
  }

  function getStudentNextRecheckDate(st) {
    if (!st || !Array.isArray(st.teacherChecks) || !st.teacherChecks.length) return '';
    var latestDate = '';
    var latestRecheck = '';
    st.teacherChecks.forEach(function (chk) {
      if (!chk || typeof chk !== 'object') return;
      var d = String(chk.date || '').slice(0, 10);
      if (/^\d{4}-\d{2}-\d{2}$/.test(d) && d > latestDate) latestDate = d;
      var rd = String(chk.nextRecheckDate || '').slice(0, 10);
      if (/^\d{4}-\d{2}-\d{2}$/.test(rd) && rd > latestRecheck) latestRecheck = rd;
    });
    if (!latestRecheck) return '';
    if (latestDate && latestDate >= latestRecheck) return '';
    return latestRecheck;
  }

  function isStudentOverdueRecheck(st, todayIso) {
    var todayStr = String(todayIso || new Date().toISOString().slice(0, 10)).slice(0, 10);
    var nextRd = getStudentNextRecheckDate(st);
    return Boolean(nextRd && nextRd < todayStr);
  }

  function buildTypingSkillGroups(clsDash) {
    var students = (clsDash && Array.isArray(clsDash.students)) ? clsDash.students : [];
    var buckets = Object.create(null);
    students.forEach(function (st) {
      if (!st) return;
      var ts = st.typingSummary || null;
      if (!ts && !st.hasTyping && st.domain !== 'typing') return;
      var bestWpm = ts ? Number(ts.bestWpm || ts.latestWpm || 0) : 0;
      var rawAcc = ts ? (ts.avgAccuracyPct != null ? ts.avgAccuracyPct : ts.avgAccuracy) : null;
      var avgAcc = rawAcc != null ? Number(rawAcc) : null;
      var slowKeys = (ts && Array.isArray(ts.slowKeys)) ? ts.slowKeys : [];
      var errMap = (ts && ts.topErrorChars && typeof ts.topErrorChars === 'object')
        ? ts.topErrorChars
        : ((st.errorChars && typeof st.errorChars === 'object') ? st.errorChars : {});
      var topErrKeys = Object.keys(errMap).sort(function (a, b) { return (Number(errMap[b]) || 0) - (Number(errMap[a]) || 0); }).slice(0, 3);
      var focusKeys = slowKeys.length
        ? slowKeys.slice(0, 3).map(function (sk) { return String((sk && sk.key) || sk || '').toUpperCase(); }).filter(Boolean)
        : topErrKeys.map(function (k) { return String(k).toUpperCase(); });
      var needsSupport = (bestWpm < 20) || (avgAcc != null && avgAcc < 90) || focusKeys.length > 0;
      if (!needsSupport) return;
      var groupKey = (bestWpm < 12 || (avgAcc != null && avgAcc < 84)) ? 'typing_intensive' : (focusKeys.length ? ('typing_keys_' + focusKeys[0].toLowerCase()) : 'typing_accuracy');
      var groupTitle = groupKey === 'typing_intensive'
        ? 'Developing Keyboarding (Accuracy-First & Ergonomics)'
        : (focusKeys.length ? ('Slow-Key Drill: ' + focusKeys.slice(0, 2).join(' / ') + ' Cluster') : 'Approaching Fluency (90%+ Accuracy Pace)');
      if (!buckets[groupKey]) {
        buckets[groupKey] = {
          id: groupKey,
          domain: 'typing',
          step: 1,
          skillCode: groupKey,
          skillName: groupTitle,
          students: [],
          words: [],
          diStudioLabel: 'Assign Focused Typing Practice',
          diStudioHref: 'packets-typing.html#zen=1',
        };
      }
      buckets[groupKey].students.push({ code: st.code, displayAlias: st.displayAlias || st.code });
      focusKeys.forEach(function (fk) {
        if (buckets[groupKey].words.indexOf(fk) < 0 && buckets[groupKey].words.length < 8) {
          buckets[groupKey].words.push(fk);
        }
      });
    });
    return Object.keys(buckets).map(function (k) { return buckets[k]; }).sort(function (a, b) {
      return b.students.length - a.students.length;
    });
  }

  function buildOfflineRtiCsv(dataset, opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var paceW = Math.max(1, Math.min(8, Math.round(Number(o.paceWeeks) || 3)));
    var targetSlope = 1 / paceW;
    var domFilter = String(o.domainFilter || 'all');
    var todayStr = String(o.today || new Date().toISOString().slice(0, 10)).slice(0, 10);
    var header = [
      'learner_code',
      'class_id',
      'domain',
      'support_group',
      'current_step',
      'initial_step',
      'steps_gained',
      'weekly_minutes',
      'weekly_goal_min',
      'dosage_weeks_at_goal_of_6',
      'six_week_step_slope',
      'six_week_wcpm_slope',
      'pace_status',
      'first_try_pct',
      'latest_wcpm',
      'active_di_skills',
      'reteach_checks_count',
      'next_recheck_date',
      'overdue_recheck',
      'home_language',
      'l1_transfer_flag',
      'untimed_mode',
    ];
    var lines = [header.map(csvCell).join(',')];
    var seen = Object.create(null);
    var dashboards = (dataset && dataset.classDashboards) || {};
    Object.keys(dashboards).forEach(function (cid) {
      var cls = dashboards[cid];
      ((cls && cls.students) || []).forEach(function (st) {
        if (!st || !st.code) return;
        var stDom = st.domain || (cls && cls.domain) || 'reading';
        if (domFilter !== 'all' && stDom !== 'combined' && stDom !== domFilter && !(domFilter === 'typing' && (st.hasTyping || st.typingSummary))) return;
        var key = String(st.code).toLowerCase() + '|' + cid;
        if (seen[key]) return;
        seen[key] = true;
        var alList = Array.isArray(st.needsTeacherAlerts) ? st.needsTeacherAlerts : [];
        var supGrp = st.supportGroup || (alList.length >= 2 ? 'specialist_checkin' : (alList.length === 1 ? 'targeted_5min_di' : (st.usageStatus === 'needs_minutes' ? 'boost_minutes' : 'on_pace')));
        var goalMin = Math.max(15, Math.min(120, Math.round(Number(st.weeklyGoalMin) || 45)));
        var minArr = Array.isArray(st.sixWeekMinutes) && st.sixWeekMinutes.length ? st.sixWeekMinutes : [st.weeklyMinutes];
        var weeksAtGoal = minArr.filter(function (v) { return v != null && isFinite(Number(v)) && Number(v) >= goalMin; }).length;
        var stepSlopeObj = computeTrendSlope(Array.isArray(st.sixWeekSteps) ? st.sixWeekSteps : []);
        var wcpmSlopeObj = computeTrendSlope(Array.isArray(st.sixWeekWcpm) ? st.sixWeekWcpm : []);
        var paceStatus = !stepSlopeObj.ready
          ? 'building_baseline'
          : (stepSlopeObj.slopePerWeek >= targetSlope ? 'on_pace' : (stepSlopeObj.slopePerWeek > 0 ? 'below_pace' : 'flat_review'));
        var diSkills = alList.map(function (a) { return 'S' + (a.step || st.currentStep || 1) + ':' + (a.skillName || a.skillCode || 'Skill'); }).join('; ');
        var checks = Array.isArray(st.teacherChecks) ? st.teacherChecks : [];
        var nextRd = getStudentNextRecheckDate(st);
        var overdue = Boolean(nextRd && nextRd < todayStr);
        var hasL1 = Boolean((st.homeLanguage && st.homeLanguage !== 'en') || alList.some(function (a) { return !!(a && (a.l1Note || a.l1TransferNote)); }));
        lines.push([
          st.code,
          st.classId || cid,
          stDom,
          supGrp,
          st.currentStep != null ? st.currentStep : '',
          st.initialStep != null ? st.initialStep : '',
          deriveStepsGained(st),
          st.weeklyMinutes != null ? st.weeklyMinutes : 0,
          goalMin,
          weeksAtGoal,
          stepSlopeObj.ready ? stepSlopeObj.slopePerWeek : '',
          wcpmSlopeObj.ready ? wcpmSlopeObj.slopePerWeek : '',
          paceStatus,
          st.firstTryPct != null ? st.firstTryPct : '',
          st.latestWcpm != null ? st.latestWcpm : '',
          diSkills,
          checks.length,
          nextRd,
          overdue ? 'yes' : 'no',
          st.homeLanguage || '',
          hasL1 ? 'yes' : 'no',
          st.untimedMode ? 'yes' : 'no',
        ].map(csvCell).join(','));
      });
    });
    return '\uFEFF' + lines.join('\r\n') + '\r\n';
  }

  function buildFilteredRosterCsv(rowsList, defaultDomain) {
    var rows = Array.isArray(rowsList) ? rowsList : [];
    var isCombinedCsv = defaultDomain === 'combined' || rows.some(function (st) {
      return st && (st.domain === 'combined' || (st.readingStep != null && st.mathStep != null));
    });
    var head = [
      'learner_code', 'domain', 'current_step', 'weekly_minutes', 'weekly_goal_min', 'usage_status',
      'first_try_pct', 'oral_wcpm', 'needs_5min_di',
      'oral_accuracy_pct', 'oral_sc', 'oral_wcpm_delta', 'teacher_checks_count', 'latest_check_observation',
    ];
    if (isCombinedCsv) head.push('reading_step', 'math_step');
    var lines = [head.join(',')];
    rows.forEach(function (st) {
      var alertsStr = (st.needsTeacherAlerts || []).map(function (a) { return 'Step ' + a.step + ' ' + (a.skillName || ''); }).join('; ');
      var dom = st.domain || defaultDomain || 'reading';
      var checks = Array.isArray(st.teacherChecks) ? st.teacherChecks : [];
      var latestObs = checks.length ? formatCheckObservation(checks[0].observation) : '';
      var curStepCell = st.currentStep != null ? st.currentStep : (st.unplaced ? 'place' : '');
      var cells = [
        st.code || '',
        dom,
        curStepCell,
        st.weeklyMinutes,
        st.weeklyGoalMin,
        st.usageStatus,
        st.firstTryPct != null ? st.firstTryPct : '',
        st.latestWcpm != null ? st.latestWcpm : '',
        alertsStr,
        st.latestOralAccuracy != null ? st.latestOralAccuracy : '',
        (st.latestOralSc != null ? st.latestOralSc : (st.latestSelfCorrections != null ? st.latestSelfCorrections : '')),
        st.wcpmDelta != null ? st.wcpmDelta : '',
        checks.length,
        latestObs,
      ];
      if (isCombinedCsv) {
        var rCell = st.readingStep != null ? st.readingStep : (dom === 'reading' ? curStepCell : '');
        var mCell = st.mathStep != null ? st.mathStep : (dom === 'math' ? curStepCell : '');
        cells.push(rCell, mCell);
      }
      lines.push(cells.map(csvCell).join(','));
    });
    return lines.join('\n') + '\n';
  }

  function buildCaregiverNotesDocument(rowsList, opts) {
    var requestedLang = String((opts && opts.lang) || 'en').trim().toLowerCase() || 'en';
    var hasNative = Object.prototype.hasOwnProperty.call(CAREGIVER_I18N, requestedLang);
    var nativeLang = hasNative ? requestedLang : 'en';
    var i18n = CAREGIVER_I18N[nativeLang];
    var trendByCode = (opts && opts.trendByCode) || {};
    var defaultDomOpt = (opts && (opts.domain === 'math' || opts.domain === 'combined' || opts.domain === 'reading')) ? opts.domain : '';
    var bi = (opts && opts.stationBilingual) || (typeof window !== 'undefined' && window.AlloPacketStationBilingual) || null;
    var biPack = (!hasNative && requestedLang !== 'en' && bi && typeof bi.getLanguagePack === 'function')
      ? bi.getLanguagePack(requestedLang)
      : null;
    var docDir = (i18n.dir === 'rtl' || (biPack && (biPack.dir === 'rtl' || biPack.rtl))) ? 'rtl' : 'ltr';
    function escH(v) {
      return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }
    var dateStr = new Date().toISOString().slice(0, 10);
    var seenDom = Object.create(null);
    var pages = (Array.isArray(rowsList) ? rowsList : []).map(function (st) {
      var effDom = (st && (st.domain === 'math' || st.domain === 'combined' || st.domain === 'reading'))
        ? st.domain
        : (defaultDomOpt || 'reading');
      var isCombined = effDom === 'combined';
      var isMath = effDom === 'math';
      seenDom[isCombined ? 'combined' : (isMath ? 'math' : 'reading')] = true;
      var rRaw = st.readingStep != null ? st.readingStep : (!isMath ? st.currentStep : null);
      var mRaw = st.mathStep != null ? st.mathStep : (isMath ? st.currentStep : null);
      var rUnplaced = Boolean(st.unplaced === true && isUnplacedStepValue(rRaw)) || isUnplacedStepValue(rRaw);
      var mUnplaced = Boolean(st.unplaced === true && isUnplacedStepValue(mRaw)) || isUnplacedStepValue(mRaw);
      var allUnplaced = isCombined ? (rUnplaced && mUnplaced) : (isMath ? mUnplaced : rUnplaced);

      var readStepVal = rUnplaced ? null : Math.max(1, Math.min(16, Math.round(Number(rRaw))));
      var mathStepVal = mUnplaced ? null : Math.max(1, Math.min(17, Math.round(Number(mRaw))));
      var curStep = isMath ? mathStepVal : readStepVal;
      var tips;
      if (allUnplaced) {
        var d1Read = i18n.day1Tips || CAREGIVER_I18N.en.day1Tips;
        var d1Math = i18n.day1MathTips || CAREGIVER_I18N.en.day1MathTips;
        tips = isCombined ? [d1Read[0], d1Math[1]] : (isMath ? d1Math : d1Read);
      } else {
        var readTier = (readStepVal != null ? readStepVal : 5) <= 4 ? 'early' : ((readStepVal != null ? readStepVal : 5) <= 10 ? 'mid' : 'upper');
        var mathTier = (mathStepVal != null ? mathStepVal : 5) <= 4 ? 'early' : ((mathStepVal != null ? mathStepVal : 5) <= 8 ? 'mid' : 'upper');
        var readTips = rUnplaced ? (i18n.day1Tips || CAREGIVER_I18N.en.day1Tips) : i18n.tips[readTier];
        var mathTips = mUnplaced
          ? (i18n.day1MathTips || CAREGIVER_I18N.en.day1MathTips)
          : ((i18n.mathTips && i18n.mathTips[mathTier]) || CAREGIVER_I18N.en.mathTips[mathTier]);
        tips = isCombined ? [readTips[0], mathTips[0]] : (isMath ? mathTips : readTips);
      }
      var heading = isCombined
        ? (i18n.combinedHeading || i18n.heading)
        : (isMath ? (i18n.mathHeading || i18n.heading) : i18n.heading);
      var sub = isCombined
        ? escH((i18n.combinedSub || i18n.sub)(dateStr))
        : (isMath ? escH((i18n.mathSub || i18n.sub)(dateStr)) : escH(i18n.sub(dateStr)));
      var pendingLbl = i18n.placementPending || CAREGIVER_I18N.en.placementPending;
      var stepLineHtml;
      if (isCombined) {
        var rPart = rUnplaced ? escH(pendingLbl) : (escH(i18n.stepWord) + escH(readStepVal));
        var mPart = mUnplaced ? escH(pendingLbl) : (escH(i18n.stepWord) + escH(mathStepVal));
        stepLineHtml = '<strong>' + escH(i18n.combinedStepLbl || i18n.stepLbl) + '</strong> '
          + escH(i18n.readingTag || 'Reading') + ' ' + rPart
          + ' · ' + escH(i18n.mathTag || 'Math') + ' ' + mPart;
      } else if (isMath) {
        stepLineHtml = '<strong>' + escH(i18n.mathStepLbl || i18n.stepLbl) + '</strong> '
          + (mUnplaced ? escH(pendingLbl) : (escH(i18n.stepWord) + escH(mathStepVal)));
      } else {
        stepLineHtml = '<strong>' + escH(i18n.stepLbl) + '</strong> '
          + (rUnplaced ? escH(pendingLbl) : (escH(i18n.stepWord) + escH(curStep)));
      }
      var minLbl = i18n.minLbl;
      var minUnit = i18n.minUnit;
      var minEnd = i18n.minEnd;
      var ideasTitle = i18n.ideasTitle;
      var progressLbl = i18n.progressLbl;
      var trendText = trendByCode[st.code] || (allUnplaced ? (i18n.day1Trend || CAREGIVER_I18N.en.day1Trend) : '');
      var trendHtml = trendText
        ? ('<br><strong>' + escH(progressLbl) + '</strong> ' + escH(trendText))
        : '';
      var weeklyMinVal = Math.max(0, Math.round(Number(st.weeklyMinutes) || 0));
      var weeklyGoalVal = Math.max(15, Math.min(120, Math.round(Number(st.weeklyGoalMin) || 45)));
      var biHtml = '';
      if (biPack) {
        var bs = biPack.strings || {};
        var dirAttr = (biPack.dir === 'rtl' || biPack.rtl) ? ' dir="rtl"' : '';
        var bHead = (biPack.nativeName || biPack.name || requestedLang) + ' · ' + (bs.family_note_heading || bs.directions_heading || 'Family Guide');
        var bBody = bs.family_note || bs.intro || biPack.startLine || biPack.sayTogether || '';
        biHtml = '<div class="box bi-box" data-dc-caregiver-home-lang="' + escH(biPack.code || requestedLang) + '" lang="' + escH(biPack.code || requestedLang) + '"' + dirAttr + '><strong>' + escH(bHead) + '</strong>' + (bBody ? ('<p>' + escH(bBody) + '</p>') : '') + (bs.offline_badge ? ('<small>' + escH(bs.offline_badge) + '</small>') : '') + '</div>';
      }
      return [
        '<article class="note-page">',
        '<h1>' + escH(heading) + '<bdi>' + escH(st.displayAlias || st.code) + '</bdi></h1>',
        '<small>' + sub + '</small>',
        biHtml,
        '<div class="box">' + stepLineHtml + '<br><strong>' + escH(minLbl) + '</strong> ' + escH(weeklyMinVal) + escH(minUnit) + escH(weeklyGoalVal) + escH(minEnd) + trendHtml + '</div>',
        '<div class="box"><strong>' + escH(ideasTitle) + '</strong><ul><li>' + escH(tips[0]) + '</li><li>' + escH(tips[1]) + '</li></ul></div>',
        '</article>',
      ].join('\n');
    }).join('\n');
    var docTitle = (seenDom.combined || (seenDom.reading && seenDom.math))
      ? (i18n.combinedDocTitle || i18n.docTitle)
      : (seenDom.math && !seenDom.reading ? (i18n.mathDocTitle || i18n.docTitle) : i18n.docTitle);
    var padRule = docDir === 'rtl' ? 'padding-right:1.25rem;padding-left:0' : 'padding-left:1.25rem';
    return [
      '<!doctype html><html lang="' + escH(requestedLang) + '" dir="' + docDir + '"><head><meta charset="utf-8"><meta name="referrer" content="no-referrer">',
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; connect-src \'none\'; form-action \'none\'; base-uri \'none\'">',
      '<title>' + escH(docTitle) + '</title>',
      '<style>body{font-family:system-ui,-apple-system,sans-serif;max-width:44rem;margin:0 auto;padding:1rem;color:#0f172a;line-height:1.55}.note-page{padding:1rem 0;border-bottom:2px dashed #cbd5e1;page-break-after:always}.note-page:last-child{border-bottom:0;page-break-after:auto}h1{font-size:1.35rem;margin:0 0 .25rem}.box{border:1px solid #cbd5e1;border-radius:10px;padding:.9rem 1rem;margin:.85rem 0;background:#f8fafc}.bi-box{background:#eff6ff;border-color:#93c5fd}ul{margin:.4rem 0 0;' + padRule + '}small{color:#475569}@media print{.note-page{border-bottom:0}}</style>',
      '</head><body>',
      pages,
      '</body></html>',
    ].join('\n');
  }

  var DAY1_CODE_HEADERS = {
    code: true, student_code: true, learner_code: true, codename: true, code_name: true,
    alias: true, display_alias: true, pseudonym: true, student_id: true, learner_id: true,
    learner: true, student: true,
  };
  var DAY1_PII_HEADERS = {
    first_name: true, firstname: true, first: true, last_name: true, lastname: true, last: true,
    given_name: true, givenname: true, family_name: true, familyname: true, full_name: true,
    fullname: true, legal_name: true, student_name: true, name: true, email: true, 'e-mail': true,
    dob: true, date_of_birth: true, birth_date: true, birthdate: true, ssn: true, phone: true,
    address: true, parent_email: true, guardian_name: true, guardian_email: true,
  };
  var RESULT_CSV_HEADERS = {
    format: true, packet_id: true, duration_s: true, first_try: true, activity: true,
  };

  function normalizeCsvHeaderKey(raw) {
    return String(raw || '').replace(/^\uFEFF/, '').trim().toLowerCase().replace(/[\s-]+/g, '_');
  }

  function sanitizeDay1Code(raw) {
    var s = String(raw == null ? '' : raw).replace(/^\uFEFF/, '').trim().replace(/^["']+|["']+$/g, '').trim();
    if (!s || s.indexOf('@') >= 0) return '';
    try { s = s.normalize('NFC'); } catch (_) {}
    s = s.replace(/\s+/g, ' ').trim();
    if (!s || s.length > 40) return '';
    var safeOk = false;
    try {
      safeOk = /^[\p{L}\p{M}\p{N} ._-]+$/u.test(s) && /[\p{L}\p{N}]/u.test(s);
    } catch (_) {
      safeOk = /^[A-Za-z0-9 ._-]+$/.test(s) && /[A-Za-z0-9]/.test(s);
    }
    return safeOk ? s : '';
  }

  function normalizeDay1Step(val, maxStep) {
    if (val === 'place' || val === '' || val == null) return 'place';
    var n = Number(val);
    if (Number.isInteger(n) && n >= 1 && n <= maxStep) return n;
    return 'place';
  }

  function parsePacketsClassRosterJson(rawText) {
    var txt = String(rawText || '').replace(/^\uFEFF/, '').trim();
    if (!txt || txt.charAt(0) !== '{') return null;
    var parsed = safeJsonParse(txt);
    if (!parsed || typeof parsed !== 'object' || parsed.kind !== 'alloflow-packets-class' || !Array.isArray(parsed.students) || !parsed.students.length) {
      return null;
    }
    var parsedClassName = cleanSingleLine(parsed.name || parsed.className || parsed.title || '', 80);
    var defs = (parsed.defaults && typeof parsed.defaults === 'object') ? parsed.defaults : {};
    var defRead = defs.readingStep !== undefined ? normalizeDay1Step(defs.readingStep, 16) : null;
    var defMath = defs.mathStep !== undefined ? normalizeDay1Step(defs.mathStep, 17) : null;
    var defLang = cleanSingleLine(defs.homeLanguage || defs.language || '', 16).toLowerCase();
    var defUntimed = Boolean(defs.untimedMode || defs.untimed);
    var seen = Object.create(null);
    var entries = [];
    var hasRead = defRead !== null;
    var hasMath = defMath !== null;
    parsed.students.slice(0, 60).forEach(function (stu) {
      if (!stu || typeof stu !== 'object') return;
      var code = sanitizeDay1Code(stu.code);
      if (!code) return;
      var key = code.toLowerCase();
      if (seen[key]) return;
      seen[key] = true;
      var prof = (stu.profile && typeof stu.profile === 'object') ? stu.profile : {};
      var rawR = stu.readingStep !== undefined ? stu.readingStep : (prof.readingStep !== undefined ? prof.readingStep : defRead);
      var rawM = stu.mathStep !== undefined ? stu.mathStep : (prof.mathStep !== undefined ? prof.mathStep : defMath);
      if (rawR !== null && rawR !== undefined) hasRead = true;
      if (rawM !== null && rawM !== undefined) hasMath = true;
      var stLang = cleanSingleLine(stu.homeLanguage || prof.homeLanguage || stu.language || prof.language || defLang || '', 16).toLowerCase();
      var stUntimed = Boolean(stu.untimedMode || stu.untimed || prof.untimedMode || prof.untimed || defUntimed);
      var entry = {
        code: code,
        readingStep: normalizeDay1Step(rawR, 16),
        mathStep: normalizeDay1Step(rawM, 17),
      };
      if (stLang && stLang !== 'en') entry.homeLanguage = stLang;
      if (stUntimed) entry.untimedMode = true;
      entries.push(entry);
    });
    if (!entries.length) return null;
    var inferredDomain = (hasRead && hasMath) ? 'combined' : (hasMath ? 'math' : (hasRead ? 'reading' : ''));
    return {
      ok: true,
      sourceFormat: 'packets_class_json',
      className: parsedClassName,
      entries: entries,
      skippedPiiCols: [],
      skippedInvalidCount: 0,
      inferredDomain: inferredDomain,
    };
  }

  function parseDay1RosterText(rawText, fileName) {
    var txt = String(rawText || '').replace(/^\uFEFF/, '').trim();
    if (!txt) {
      return { ok: false, error: 'Enter at least one student code name (for example: OWL-14, FOX-07, BEAR-22).' };
    }
    if (txt.charAt(0) === '{') {
      var clsParsed = parsePacketsClassRosterJson(txt);
      if (clsParsed) return clsParsed;
      return null;
    }
    var lines = txt.split(/\r?\n/).map(function (l) { return l.trim(); }).filter(Boolean);
    if (!lines.length) {
      return { ok: false, error: 'Enter at least one student code name (for example: OWL-14, FOX-07, BEAR-22).' };
    }
    var firstCells = parseCsvLineSimple(lines[0]);
    var firstKeys = firstCells.map(normalizeCsvHeaderKey);
    var looksLikeResultCsv = firstKeys.some(function (k) { return !!RESULT_CSV_HEADERS[k]; });
    if (looksLikeResultCsv) return null;

    var codeColIdx = -1;
    var piiCols = [];
    for (var hi = 0; hi < firstKeys.length; hi += 1) {
      var hk = firstKeys[hi];
      if (DAY1_CODE_HEADERS[hk] && codeColIdx < 0) codeColIdx = hi;
      else if (DAY1_PII_HEADERS[hk]) piiCols.push(firstCells[hi] || hk);
    }

    if (codeColIdx < 0 && piiCols.length > 0) {
      return {
        ok: false,
        piiRejected: true,
        error: 'This CSV appears to contain legal names or contact details (' + piiCols.slice(0, 3).join(', ') + ') without a student code column. Please use pseudonymous code names only (for example: OWL-14, FOX-07) — never upload legal student names.',
      };
    }

    var rawTokens = [];
    if (codeColIdx >= 0) {
      for (var r = 1; r < lines.length; r += 1) {
        var rowCells = parseCsvLineSimple(lines[r]);
        if (rowCells[codeColIdx] != null) rawTokens.push(rowCells[codeColIdx]);
      }
    } else {
      lines.forEach(function (ln) {
        if (ln.indexOf(',') >= 0 || ln.indexOf(';') >= 0) {
          ln.split(/[,;]+/).forEach(function (tok) { rawTokens.push(tok); });
        } else {
          rawTokens.push(ln);
        }
      });
    }

    var seen = Object.create(null);
    var entries = [];
    var skippedInvalidCount = 0;
    for (var ti = 0; ti < rawTokens.length; ti += 1) {
      var rawTok = String(rawTokens[ti] || '').trim();
      if (!rawTok) continue;
      var clean = sanitizeDay1Code(rawTok);
      if (!clean) {
        skippedInvalidCount += 1;
        continue;
      }
      var lKey = clean.toLowerCase();
      if (seen[lKey]) continue;
      seen[lKey] = true;
      entries.push({ code: clean, readingStep: 'place', mathStep: 'place' });
      if (entries.length >= 60) break;
    }

    if (!entries.length) {
      return {
        ok: false,
        error: 'No valid student code names found. Use short code names with letters, numbers, dashes, or underscores (code names only — never emails or legal names).',
      };
    }
    return {
      ok: true,
      sourceFormat: fileName && /\.csv$/i.test(fileName) ? 'roster_csv' : 'code_list',
      entries: entries,
      skippedPiiCols: piiCols,
      skippedInvalidCount: skippedInvalidCount,
      inferredDomain: '',
    };
  }

  function buildDay1RosterDataset(entries, options) {
    var opts = options && typeof options === 'object' ? options : {};
    var dom = (opts.domain === 'math' || opts.domain === 'combined') ? opts.domain : 'reading';
    var clsId = cleanSingleLine(opts.classId || 'cls_day1', 48) || 'cls_day1';
    var domTitle = dom === 'math' ? 'Math Pathway' : (dom === 'combined' ? 'Reading + Math' : 'Reading Pathway');
    var clsName = cleanSingleLine(opts.className || ('Day-1 Class — ' + domTitle), 80) || ('Day-1 Class — ' + domTitle);
    var schoolId = 'day1_school';
    var schoolName = cleanSingleLine(opts.schoolName || 'Day-1 Classroom Setup (Local)', 80);
    var stepDist = {};
    for (var s = 1; s <= 17; s += 1) stepDist[s] = 0;

    var students = (Array.isArray(entries) ? entries : []).map(function (item) {
      var entry = (typeof item === 'string') ? { code: item, readingStep: 'place', mathStep: 'place' } : (item || {});
      var code = sanitizeDay1Code(entry.code);
      if (!code) return null;
      var rStep = normalizeDay1Step(entry.readingStep, 16);
      var mStep = normalizeDay1Step(entry.mathStep, 17);
      var isReadPlaced = typeof rStep === 'number';
      var isMathPlaced = typeof mStep === 'number';
      var isUnplaced = dom === 'math'
        ? !isMathPlaced
        : (dom === 'combined' ? (!isReadPlaced && !isMathPlaced) : !isReadPlaced);
      var chosenStep = null;
      if (dom === 'math' && isMathPlaced) chosenStep = mStep;
      else if (dom === 'reading' && isReadPlaced) chosenStep = rStep;
      else if (dom === 'combined') {
        if (isReadPlaced) chosenStep = rStep;
        else if (isMathPlaced) chosenStep = mStep;
      }
      if (chosenStep != null) stepDist[chosenStep] = (stepDist[chosenStep] || 0) + 1;
      var stLang = cleanSingleLine(entry.homeLanguage || (entry.profile && (entry.profile.homeLanguage || entry.profile.language)) || '', 16).toLowerCase();
      var stUntimed = Boolean(entry.untimedMode || entry.untimed || (entry.profile && (entry.profile.untimedMode || entry.profile.untimed)));
      return {
        code: code,
        displayAlias: code,
        domain: dom,
        classId: clsId,
        unplaced: isUnplaced,
        sessionCount: 0,
        initialStep: chosenStep,
        currentStep: chosenStep,
        stepsGained: 0,
        readingStep: dom !== 'math' ? (isReadPlaced ? rStep : 'place') : null,
        mathStep: dom !== 'reading' ? (isMathPlaced ? mStep : 'place') : null,
        weeklyMinutes: 0,
        weeklyGoalMin: 45,
        usagePct: 0,
        usageStatus: isUnplaced ? 'day1_ready' : 'needs_minutes',
        firstTryPct: null,
        latestWcpm: null,
        latestOralAccuracy: null,
        untimedMode: stUntimed,
        homeLanguage: stLang || 'en',
        needsTeacherAlerts: [],
        teacherChecks: [],
        sixWeekMinutes: [0, 0, 0, 0, 0, 0],
      };
    }).filter(Boolean);

    var clsInfo = { id: clsId, school_id: schoolId, name: clsName, grade_band: 'Day-1 Setup' };
    var clsDash = {
      scope: 'class',
      id: clsId,
      name: clsName,
      domain: dom,
      day1Unplaced: students.some(function (st) { return st.unplaced === true; }),
      classInfo: clsInfo,
      studentCount: students.length,
      usageSummary: { met: 0, onTrack: 0, needsMinutes: 0, metPct: 0 },
      skillGroups: [],
      students: students,
    };
    var classDashboards = {};
    classDashboards[clsId] = clsDash;
    return {
      source: 'day1_roster',
      domain: dom,
      classes: [clsInfo],
      classDashboards: classDashboards,
      schoolBoard: {
        scope: 'school',
        domain: dom,
        school: { id: schoolId, name: schoolName },
        classCount: 1,
        studentCount: students.length,
        usageMetPct: 0,
        activeAlerts: 0,
        stepDistribution: stepDist,
        topSkillGroups: [],
        classes: [{ id: clsId, name: clsName, gradeBand: 'Day-1 Setup', studentCount: students.length, usageMetPct: 0, activeAlerts: 0 }],
      },
      districtBoard: {
        scope: 'district',
        domain: dom,
        schoolCount: 1,
        studentCount: students.length,
        usageMetPct: 0,
        activeAlerts: 0,
        schools: [{ id: schoolId, name: schoolName, classCount: 1, studentCount: students.length, usageMetPct: 0, activeAlerts: 0 }],
      },
    };
  }

  var PARENT_QR_I18N = {
    en: {
      dir: 'ltr',
      name: 'English',
      docTitle: 'Parent & Caregiver Take-Home QR Practice Sheet',
      headerSub: 'Cut along dashed lines and send each family only their child\u2019s code card (code names only — never legal names).',
      cardHeading: 'At-Home Practice Card',
      codeLabel: 'Student Code',
      readingLabel: 'Reading Pathway',
      mathLabel: 'Math Pathway',
      placeLabel: 'Quick Placement (Day 1)',
      stepLabel: function (n) { return 'Step ' + n; },
      stepsHeading: '3 Easy Steps at Home',
      steps: [
        'Point your phone or tablet camera at the square code',
        'Tap the link — no login needed',
        'Practice 10\u201315 calm minutes',
      ],
      trustBadge: 'No account \u00b7 No password \u00b7 No login \u00b7 Works offline',
    },
    es: {
      dir: 'ltr',
      name: 'Espa\u00f1ol',
      docTitle: 'Hoja de C\u00f3digos QR para Practicar en Casa',
      headerSub: 'Recorte por las l\u00edneas punteadas y entregue a cada familia solo la tarjeta con el c\u00f3digo de su estudiante.',
      cardHeading: 'Tarjeta de Pr\u00e1ctica en Casa',
      codeLabel: 'C\u00f3digo del estudiante',
      readingLabel: 'Ruta de Lectura',
      mathLabel: 'Ruta de Matem\u00e1ticas',
      placeLabel: 'Ubicaci\u00f3n R\u00e1pida (D\u00eda 1)',
      stepLabel: function (n) { return 'Paso ' + n; },
      stepsHeading: '3 pasos sencillos en casa',
      steps: [
        'Apunte la c\u00e1mara de su tel\u00e9fono o tableta al c\u00f3digo cuadrado',
        'Toque el enlace — no necesita iniciar sesi\u00f3n',
        'Practiquen 10 a 15 minutos con calma',
      ],
      trustBadge: 'Sin cuenta \u00b7 Sin contrase\u00f1a \u00b7 Sin inicio de sesi\u00f3n \u00b7 Funciona sin internet',
    },
    zh: {
      dir: 'ltr',
      name: '\u4e2d\u6587',
      docTitle: '\u5bb6\u5ead\u626b\u7801\u7ec3\u4e60\u5361\u7247',
      headerSub: '\u6cbf\u865a\u7ebf\u526a\u5f00\uff0c\u4ec5\u5c06\u5bf9\u5e94\u5b66\u751f\u4ee3\u53f7\u7684\u5361\u7247\u4ea4\u7ed9\u5bb6\u957f\u3002',
      cardHeading: '\u5bb6\u5ead\u7ec3\u4e60\u5361\u7247',
      codeLabel: '\u5b66\u751f\u4ee3\u53f7',
      readingLabel: '\u9605\u8bfb\u5b66\u4e60\u8def\u5f84',
      mathLabel: '\u6570\u5b66\u5b66\u4e60\u8def\u5f84',
      placeLabel: '\u7b2c\u4e00\u5929\u5feb\u901f\u8d77\u70b9\u5b9a\u4f4d',
      stepLabel: function (n) { return '\u7b2c ' + n + ' \u6b65'; },
      stepsHeading: '\u5728\u5bb6\u8f7b\u677e 3 \u6b65\u5f00\u59cb',
      steps: [
        '\u7528\u624b\u673a\u6216\u5e73\u677f\u7535\u8111\u7684\u76f8\u673a\u5bf9\u51c6\u65b9\u5f62\u4e8c\u7ef4\u7801',
        '\u70b9\u51fb\u51fa\u73b0\u7684\u94fe\u63a5 — \u65e0\u9700\u767b\u5f55\u8d26\u53f7',
        '\u6bcf\u5929\u8f7b\u677e\u7ec3\u4e60 10\u201315 \u5206\u949f',
      ],
      trustBadge: '\u65e0\u9700\u8d26\u53f7 \u00b7 \u65e0\u9700\u5bc6\u7801 \u00b7 \u65e0\u9700\u767b\u5f55 \u00b7 \u79bb\u7ebf\u53ef\u7528',
    },
    vi: {
      dir: 'ltr',
      name: 'Ti\u1ebfng Vi\u1ec7t',
      docTitle: 'Phi\u1ebfu M\u00e3 QR Luy\u1ec7n T\u1eadp T\u1ea1i Nh\u00e0 Cho Gia \u0110\u00ecnh',
      headerSub: 'C\u1eaft theo \u0111\u01b0\u1eddng n\u00e9t \u0111\u1ee9t v\u00e0 ch\u1ec9 g\u1eedi cho m\u1ed7i gia \u0111\u00ecnh th\u1ebb c\u00f3 m\u00e3 c\u1ee7a h\u1ecdc sinh.',
      cardHeading: 'Th\u1ebb Luy\u1ec7n T\u1eadp T\u1ea1i Nh\u00e0',
      codeLabel: 'M\u00e3 h\u1ecdc sinh',
      readingLabel: 'L\u1ed9 Tr\u00ecnh \u0110\u1ecdc',
      mathLabel: 'L\u1ed9 Tr\u00ecnh To\u00e1n',
      placeLabel: 'X\u1ebfp Nhanh B\u01b0\u1edbc \u0110\u1ea7u (Ng\u00e0y 1)',
      stepLabel: function (n) { return 'B\u01b0\u1edbc ' + n; },
      stepsHeading: '3 b\u01b0\u1edbc \u0111\u01a1n gi\u1ea3n t\u1ea1i nh\u00e0',
      steps: [
        'H\u01b0\u1edbng m\u00e1y \u1ea3nh \u0111i\u1ec7n tho\u1ea1i ho\u1eb7c m\u00e1y t\u00ednh b\u1ea3ng v\u00e0o m\u00e3 \u00f4 vu\u00f4ng',
        'Ch\u1ea1m v\u00e0o \u0111\u01b0\u1eddng d\u1eabn — kh\u00f4ng c\u1ea7n \u0111\u0103ng nh\u1eadp',
        'Luy\u1ec7n t\u1eadp nh\u1eb9 nh\u00e0ng 10\u201315 ph\u00fat',
      ],
      trustBadge: 'Kh\u00f4ng c\u1ea7n t\u00e0i kho\u1ea3n \u00b7 Kh\u00f4ng m\u1eadt kh\u1ea9u \u00b7 Kh\u00f4ng \u0111\u0103ng nh\u1eadp \u00b7 D\u00f9ng ngo\u1ea1i tuy\u1ebfn',
    },
    ar: {
      dir: 'rtl',
      name: '\u0627\u0644\u0639\u0631\u0628\u064a\u0629',
      docTitle: '\u0648\u0631\u0642\u0629 \u0631\u0645\u0648\u0632 QR \u0644\u0644\u062a\u062f\u0631\u064a\u0628 \u0627\u0644\u0645\u0646\u0632\u0644\u064a \u0644\u0644\u0623\u0633\u0631',
      headerSub: '\u0642\u064f\u0635\u0651 \u0639\u0644\u0649 \u0627\u0644\u062e\u0637\u0648\u0637 \u0627\u0644\u0645\u062a\u0642\u0637\u0639\u0629 \u0648\u0623\u0631\u0633\u0644 \u0644\u0643\u0644 \u0623\u0633\u0631\u0629 \u0628\u0637\u0627\u0642\u0629 \u0631\u0645\u0632 \u0637\u0641\u0644\u0647\u0627 \u0641\u0642\u0637.',
      cardHeading: '\u0628\u0637\u0627\u0642\u0629 \u0627\u0644\u062a\u062f\u0631\u064a\u0628 \u0627\u0644\u0645\u0646\u0632\u0644\u064a',
      codeLabel: '\u0631\u0645\u0632 \u0627\u0644\u0637\u0627\u0644\u0628',
      readingLabel: '\u0645\u0633\u0627\u0631 \u0627\u0644\u0642\u0631\u0627\u0621\u0629',
      mathLabel: '\u0645\u0633\u0627\u0631 \u0627\u0644\u0631\u064a\u0627\u0636\u064a\u0627\u062a',
      placeLabel: '\u062a\u062d\u062f\u064a\u062f \u0627\u0644\u062e\u0637\u0648\u0629 \u0627\u0644\u0633\u0631\u064a\u0639 (\u0627\u0644\u064a\u0648\u0645 \u0627\u0644\u0623\u0648\u0644)',
      stepLabel: function (n) { return '\u0627\u0644\u062e\u0637\u0648\u0629 ' + n; },
      stepsHeading: '3 \u062e\u0637\u0648\u0627\u062a \u0633\u0647\u0644\u0629 \u0641\u064a \u0627\u0644\u0645\u0646\u0632\u0644',
      steps: [
        '\u0648\u062c\u0651\u0647 \u0643\u0627\u0645\u064a\u0631\u0627 \u0627\u0644\u0647\u0627\u062a\u0641 \u0623\u0648 \u0627\u0644\u062c\u0647\u0627\u0632 \u0627\u0644\u0644\u0648\u062d\u064a \u0646\u062d\u0648 \u0627\u0644\u0631\u0645\u0632 \u0627\u0644\u0645\u0631\u0628\u0639',
        '\u0627\u0636\u063a\u0637 \u0639\u0644\u0649 \u0627\u0644\u0631\u0627\u0628\u0637 — \u0644\u0627 \u062d\u0627\u062c\u0629 \u0644\u062a\u0633\u062c\u064a\u0644 \u0627\u0644\u062f\u062e\u0648\u0644',
        '\u062a\u062f\u0631\u0651\u0628 \u0628\u0647\u062f\u0648\u0621 \u0644\u0645\u062f\u0629 10 \u0625\u0644\u0649 15 \u062f\u0642\u064a\u0642\u0629',
      ],
      trustBadge: '\u0628\u0644\u0627 \u062d\u0633\u0627\u0628 \u00b7 \u0628\u0644\u0627 \u0643\u0644\u0645\u0629 \u0645\u0631\u0648\u0631 \u00b7 \u0628\u0644\u0627 \u062a\u0633\u062c\u064a\u0644 \u062f\u062e\u0648\u0644 \u00b7 \u064a\u0639\u0645\u0644 \u062f\u0648\u0646 \u0625\u0646\u062a\u0631\u0646\u062a',
    },
    fr: {
      dir: 'ltr',
      name: 'Fran\u00e7ais',
      docTitle: 'Fiche QR de Pratique \u00e0 la Maison pour les Familles',
      headerSub: 'D\u00e9coupez le long des pointill\u00e9s et remettez \u00e0 chaque famille uniquement la carte de son enfant.',
      cardHeading: 'Carte de Pratique \u00e0 la Maison',
      codeLabel: 'Code de l\u2019\u00e9l\u00e8ve',
      readingLabel: 'Parcours Lecture',
      mathLabel: 'Parcours Math\u00e9matiques',
      placeLabel: 'Placement Rapide (Jour 1)',
      stepLabel: function (n) { return '\u00c9tape ' + n; },
      stepsHeading: '3 \u00e9tapes simples \u00e0 la maison',
      steps: [
        'Pointez la cam\u00e9ra de votre t\u00e9l\u00e9phone ou tablette vers le code carr\u00e9',
        'Touchez le lien — aucune connexion requise',
        'Pratiquez calmement pendant 10 \u00e0 15 minutes',
      ],
      trustBadge: 'Sans compte \u00b7 Sans mot de passe \u00b7 Sans connexion \u00b7 Fonctionne hors ligne',
    },
    ht: {
      dir: 'ltr',
      name: 'Krey\u00f2l Ayisyen',
      docTitle: 'F\u00e8y K\u00f2d QR pou Pratik Lakay pou Fanmi',
      headerSub: 'Koupe sou liy pwentiye yo epi bay chak fanmi s\u00e8lman kat k\u00f2d el\u00e8v pa yo.',
      cardHeading: 'Kat Pratik Lakay',
      codeLabel: 'K\u00f2d el\u00e8v la',
      readingLabel: 'Chemen Lekti',
      mathLabel: 'Chemen Matematik',
      placeLabel: 'Plasman Rapid (Jou 1)',
      stepLabel: function (n) { return 'Etap ' + n; },
      stepsHeading: '3 etap fasil lakay ou',
      steps: [
        'Lonje kamera telef\u00f2n oswa tabl\u00e8t ou sou k\u00f2d kare a',
        'Peze lyen an — pa bezwen konekte',
        'Pratike trankilman pandan 10 a 15 minit',
      ],
      trustBadge: 'San kont \u00b7 San modpas \u00b7 San koneksyon \u00b7 Mache san ent\u00e8n\u00e8t',
    },
    pt: {
      dir: 'ltr',
      name: 'Portugu\u00eas',
      docTitle: 'Folha de C\u00f3digos QR para Pr\u00e1tica em Casa',
      headerSub: 'Recorte nas linhas tracejadas e entregue a cada fam\u00edlia apenas o cart\u00e3o com o c\u00f3digo do estudante.',
      cardHeading: 'Cart\u00e3o de Pr\u00e1tica em Casa',
      codeLabel: 'C\u00f3digo do estudante',
      readingLabel: 'Trilha de Leitura',
      mathLabel: 'Trilha de Matem\u00e1tica',
      placeLabel: 'Posicionamento R\u00e1pido (Dia 1)',
      stepLabel: function (n) { return 'Etapa ' + n; },
      stepsHeading: '3 passos simples em casa',
      steps: [
        'Aponte a c\u00e2mera do celular ou tablet para o c\u00f3digo quadrado',
        'Toque no link — n\u00e3o precisa fazer login',
        'Pratique com calma por 10 a 15 minutos',
      ],
      trustBadge: 'Sem conta \u00b7 Sem senha \u00b7 Sem login \u00b7 Funciona offline',
    },
  };

  function buildQrSvgString(url, ariaLabel, px, qrApiOverride) {
    var qrApi = qrApiOverride || (root && root.AlloPacketQrCrypto);
    if (!qrApi || typeof qrApi.qrMatrix !== 'function') return '';
    function escA(v) {
      return String(v == null ? '' : v)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }
    try {
      var m = qrApi.qrMatrix(String(url || ''));
      if (!m || !m.size || !m.modules) return '';
      var n = m.size;
      var pad = 4;
      var full = n + pad * 2;
      var parts = [];
      for (var r = 0; r < n; r += 1) {
        for (var c = 0; c < n; c += 1) {
          if (m.modules[r * n + c]) parts.push('M' + (c + pad) + ',' + (r + pad) + 'h1v1h-1z');
        }
      }
      var size = px || 132;
      return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + full + ' ' + full
        + '" width="' + size + '" height="' + size + '" shape-rendering="crispEdges" role="img" aria-label="' + escA(ariaLabel || 'Scannable QR code') + '">'
        + '<rect width="' + full + '" height="' + full + '" fill="#ffffff"/>'
        + '<path fill="#0f172a" d="' + parts.join('') + '"/></svg>';
    } catch (_) {
      return '';
    }
  }

  function buildParentQrTakeHomeDocument(entries, opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var requestedLang = String(o.lang || 'en').trim().toLowerCase() || 'en';
    var hasNative = Object.prototype.hasOwnProperty.call(PARENT_QR_I18N, requestedLang);
    var enPack = PARENT_QR_I18N.en;
    var bi = o.stationBilingual || (typeof window !== 'undefined' && window.AlloPacketStationBilingual) || null;
    var biPack = (!hasNative && requestedLang !== 'en' && bi && typeof bi.getLanguagePack === 'function')
      ? bi.getLanguagePack(requestedLang)
      : null;
    var locPack = hasNative ? PARENT_QR_I18N[requestedLang] : enPack;
    var isRtl = Boolean(locPack.dir === 'rtl' || (biPack && (biPack.dir === 'rtl' || biPack.rtl)));
    var docDir = isRtl ? 'rtl' : 'ltr';
    var isBilingual = requestedLang !== 'en' && (hasNative || Boolean(biPack));
    var className = cleanSingleLine(o.className || '', 80);
    var qrApi = o.qrApi || (root && root.AlloPacketQrCrypto) || null;

    function escH(v) {
      return String(v == null ? '' : v)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }

    var csp = "default-src 'none'; style-src 'unsafe-inline'; img-src data:; script-src 'none'; connect-src 'none'; form-action 'none'; base-uri 'none'";
    var icons = ['\uD83E\uDD8A', '\uD83E\uDD89', '\uD83D\uDC26', '\uD83D\uDC3B', '\uD83D\uDC22', '\uD83D\uDC2C', '\uD83E\uDD8B', '\uD83E\uDD8C', '\uD83D\uDC1D', '\uD83D\uDC0B', '\uD83D\uDC27', '\uD83E\uDD9D'];
    var list = Array.isArray(entries) ? entries : [];

    var formatSlotStep = function (stepVal, pack) {
      if (stepVal === 'place' || stepVal == null || stepVal === '') return pack.placeLabel;
      var n = Math.round(Number(stepVal) || 1);
      return pack.stepLabel(n);
    };

    var cardsHtml = list.map(function (entry, idx) {
      var code = cleanSingleLine((entry && entry.code) || 'Learner', 40) || 'Learner';
      var icon = icons[idx % icons.length];
      var effDom = String((entry && entry.domain) || o.domain || 'reading').toLowerCase();
      var rStepVal = (entry && entry.unplaced) ? 'place' : (entry && entry.readingStep != null ? entry.readingStep : (entry && entry.currentStep));
      var mStepVal = (entry && entry.unplaced) ? 'place' : (entry && entry.mathStep != null ? entry.mathStep : (entry && entry.currentStep));
      var rFallbackUrl = 'packets-pathway.html#step=' + (rStepVal === 'place' || rStepVal == null ? 'place&placement=1' : encodeURIComponent(String(rStepVal))) + '&student=' + encodeURIComponent(code) + '&zen=1';
      var mFallbackUrl = 'packets-math-pathway.html#step=' + (mStepVal === 'place' || mStepVal == null ? 'place&placement=1' : encodeURIComponent(String(mStepVal))) + '&student=' + encodeURIComponent(code) + '&zen=1';
      var rUrl = (entry && entry.readingUrl) || ((effDom === 'reading' || effDom === 'combined') ? rFallbackUrl : '');
      var mUrl = (entry && entry.mathUrl) || ((effDom === 'math' || effDom === 'combined') ? mFallbackUrl : '');
      var hasR = Boolean(rUrl);
      var hasM = Boolean(mUrl);
      var isDual = hasR && hasM;
      var qrPx = isDual ? 108 : 136;
      var qrFallbackHtml = '<div class="qr-fallback" role="note">QR unavailable — type code on launcher</div>';
      var qrSlots = [];
      if (hasR) {
        var rLbl = isBilingual && hasNative ? (locPack.readingLabel + ' / ' + enPack.readingLabel) : enPack.readingLabel;
        var rStepTxt = formatSlotStep(rStepVal, hasNative ? locPack : enPack);
        var rSvg = buildQrSvgString(rUrl, enPack.readingLabel + ' QR code for ' + code, qrPx, qrApi);
        qrSlots.push(
          '<div class="qr-slot">'
          + '<span class="qr-lbl">' + escH(rLbl) + '</span>'
          + (rSvg || qrFallbackHtml)
          + '<span class="qr-step">' + escH(rStepTxt) + '</span>'
          + '</div>'
        );
      }
      if (hasM) {
        var mLbl = isBilingual && hasNative ? (locPack.mathLabel + ' / ' + enPack.mathLabel) : enPack.mathLabel;
        var mStepTxt = formatSlotStep(mStepVal, hasNative ? locPack : enPack);
        var mSvg = buildQrSvgString(mUrl, enPack.mathLabel + ' QR code for ' + code, qrPx, qrApi);
        qrSlots.push(
          '<div class="qr-slot">'
          + '<span class="qr-lbl">' + escH(mLbl) + '</span>'
          + (mSvg || qrFallbackHtml)
          + '<span class="qr-step">' + escH(mStepTxt) + '</span>'
          + '</div>'
        );
      }

      var localizedStepsHtml = '';
      if (hasNative && requestedLang !== 'en') {
        localizedStepsHtml = '<div class="inst-block inst-home" lang="' + escH(requestedLang) + '" dir="' + escH(locPack.dir) + '">'
          + '<p class="inst-title">' + escH(locPack.stepsHeading) + '</p>'
          + '<ol class="inst-list">'
          + locPack.steps.map(function (stTxt) { return '<li>' + escH(stTxt) + '</li>'; }).join('')
          + '</ol></div>';
      } else if (biPack) {
        var bs = biPack.strings || {};
        var bDir = (biPack.dir === 'rtl' || biPack.rtl) ? 'rtl' : 'ltr';
        var bHeading = (biPack.nativeName || biPack.name || requestedLang) + ' \u00b7 ' + (bs.family_note_heading || bs.directions_heading || enPack.stepsHeading);
        var bBody = bs.family_note || bs.intro || '';
        localizedStepsHtml = '<div class="inst-block inst-home" lang="' + escH(biPack.code || requestedLang) + '" dir="' + bDir + '">'
          + '<p class="inst-title">' + escH(bHeading) + '</p>'
          + (bBody ? ('<p class="inst-note">' + escH(bBody) + '</p>') : '')
          + '</div>';
      }

      var englishStepsHtml = '<div class="inst-block inst-en" lang="en" dir="ltr">'
        + '<p class="inst-title">' + escH(enPack.stepsHeading) + '</p>'
        + '<ol class="inst-list">'
        + enPack.steps.map(function (stTxt) { return '<li>' + escH(stTxt) + '</li>'; }).join('')
        + '</ol></div>';

      var trustHtml = '<div class="trust-row" lang="en" dir="ltr">' + escH(enPack.trustBadge) + '</div>'
        + (hasNative && requestedLang !== 'en'
          ? ('<div class="trust-row trust-local" lang="' + escH(requestedLang) + '" dir="' + escH(locPack.dir) + '">' + escH(locPack.trustBadge) + '</div>')
          : '');

      var syncTag = entry && entry.syncNote
        ? ('<span class="sync-pill">' + escH(entry.syncNote) + '</span>')
        : '';

      var codeLbl = isBilingual && hasNative ? (locPack.codeLabel + ' / ' + enPack.codeLabel) : enPack.codeLabel;
      return [
        '<article class="card" data-parent-qr-card="' + escH(code) + '">',
        '<div class="card-top">',
        '<div class="who"><span class="icon" aria-hidden="true">' + icon + '</span>',
        '<div><p class="eyebrow">' + escH(hasNative && requestedLang !== 'en' ? (locPack.cardHeading + ' \u00b7 ' + enPack.cardHeading) : enPack.cardHeading) + '</p>',
        '<p class="code">' + escH(codeLbl) + ': <bdi>' + escH(code) + '</bdi></p></div></div>',
        syncTag,
        '</div>',
        '<div class="qr-row' + (isDual ? ' is-dual' : '') + '">' + qrSlots.join('') + '</div>',
        localizedStepsHtml,
        englishStepsHtml,
        trustHtml,
        '</article>',
      ].join('\n');
    }).join('\n');

    var css = [
      '@page{size:letter;margin:10mm}',
      '*{box-sizing:border-box}',
      'body{margin:0;padding:10mm;font-family:system-ui,-apple-system,Segoe UI,Arial,sans-serif;font-size:12px;line-height:1.4;color:#0f172a;background:#ffffff}',
      '.head{margin:0 0 6mm;padding:9px 12px;border:1.5px solid #0f766e;border-radius:8px;background:#f0fdfa}',
      '.head h1{margin:0 0 3px;font-size:1.25em;color:#0f172a}',
      '.head p{margin:0;font-size:.9em;color:#334155}',
      '.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6mm}',
      '.card{border:1.5px dashed #334155;border-radius:10px;padding:9px 10px;page-break-inside:avoid;break-inside:avoid;display:flex;flex-direction:column;gap:6px;background:#ffffff}',
      '.card-top{display:flex;align-items:flex-start;justify-content:space-between;gap:6px}',
      '.who{display:flex;align-items:center;gap:7px;min-width:0}',
      '.icon{font-size:1.55em;line-height:1}',
      '.eyebrow{margin:0;font-size:.76em;font-weight:700;text-transform:uppercase;letter-spacing:.03em;color:#0f766e}',
      '.code{margin:1px 0 0;font-size:1.15em;font-weight:800;color:#0f172a}',
      '.sync-pill{font-size:.74em;font-weight:700;padding:2px 7px;border:1px solid #0f766e;border-radius:999px;background:#f0fdfa;color:#115e59;white-space:nowrap}',
      '.qr-row{display:flex;flex-wrap:wrap;justify-content:center;gap:8px}',
      '.qr-row.is-dual{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}',
      '.qr-slot{display:flex;flex-direction:column;align-items:center;gap:3px;border:1px solid #cbd5e1;border-radius:8px;padding:6px;background:#f8fafc}',
      '.qr-slot svg{display:block;max-width:100%;height:auto}',
      '.qr-fallback{width:112px;min-height:84px;display:flex;align-items:center;justify-content:center;text-align:center;padding:8px;border:1.5px dashed #94a3b8;border-radius:6px;background:#fff7ed;color:#9a3412;font-size:.78em;font-weight:700;line-height:1.3}',
      '.qr-lbl{font-size:.82em;font-weight:700;color:#0f172a;text-align:center}',
      '.qr-step{font-size:.76em;color:#334155;text-align:center}',
      '.inst-block{border:1px solid #e2e8f0;border-radius:7px;padding:6px 8px;background:#f8fafc}',
      '.inst-home{background:#eff6ff;border-color:#93c5fd}',
      '.inst-title{margin:0 0 3px;font-size:.84em;font-weight:700;color:#0f172a}',
      '.inst-list{margin:0;padding-inline-start:18px;font-size:.82em;color:#1e293b}',
      '.inst-list li{margin:2px 0}',
      '.inst-note{margin:2px 0 0;font-size:.82em;color:#1e293b}',
      '.trust-row{margin-top:auto;padding:5px 7px;border:1px solid #0f766e;border-radius:6px;background:#f0fdfa;color:#115e59;font-size:.78em;font-weight:700;text-align:center}',
      '.trust-local{margin-top:3px;background:#ffffff;border-color:#cbd5e1;color:#0f172a}',
      '@media print{body{padding:0}.head{margin-bottom:4mm}}',
      '@media (max-width:640px){.grid{grid-template-columns:1fr}}',
    ].join('\n');

    var docTitle = (hasNative && requestedLang !== 'en')
      ? (locPack.docTitle + ' — ' + enPack.docTitle)
      : enPack.docTitle;
    var headerSub = (hasNative && requestedLang !== 'en')
      ? (locPack.headerSub + ' ' + enPack.headerSub)
      : enPack.headerSub;

    return [
      '<!doctype html>',
      '<html lang="' + escH(requestedLang) + '" dir="' + docDir + '">',
      '<head>',
      '<meta charset="utf-8">',
      '<meta name="viewport" content="width=device-width, initial-scale=1">',
      '<meta http-equiv="Content-Security-Policy" content="' + csp + '">',
      '<meta name="referrer" content="no-referrer">',
      '<title>' + escH(docTitle) + (className ? (' — ' + escH(className)) : '') + '</title>',
      '<style>\n' + css + '\n</style>',
      '</head>',
      '<body>',
      '<header class="head">',
      '<h1>' + escH(docTitle) + (className ? (' — <bdi>' + escH(className) + '</bdi>') : '') + ' (' + list.length + ')</h1>',
      '<p>' + escH(headerSub) + '</p>',
      '</header>',
      '<main class="grid">',
      cardsHtml,
      '</main>',
      '</body>',
      '</html>',
    ].join('\n');
  }

  var consoleInitialized = false;

  function init() {
    try { applyCvdPalette(readDcCvdPref()); mountCvdPaletteToggle(); } catch (_) {}
    if (consoleInitialized) return;
    consoleInitialized = true;
    var syncMod = root.AlloDistrictSync;
    var syncClient = syncMod ? syncMod.createSyncClient() : null;
    var reader = root.AlloPacketResults || root.AlloPacketResultsReader;

    var DC_CVD_KEY = 'alloflow_dc_cvd_palette_v1';
  function getAllowedMailboxDomain() {
    if (typeof document === 'undefined' || typeof document.querySelector !== 'function') return '';
    var meta = document.querySelector('meta[name="alloflow-mailbox-domain"]');
    var val = meta ? String(meta.getAttribute('content') || '').trim().toLowerCase() : '';
    return MAILBOX_DOMAIN_RE.test(val) ? val : '';
  }

  function validateHubDomainLock(mode, url, overrideDomain) {
    var rawLock = overrideDomain != null ? String(overrideDomain).trim().toLowerCase() : getAllowedMailboxDomain();
    var lock = MAILBOX_DOMAIN_RE.test(rawLock) ? rawLock : '';
    if (!lock) return { ok: true, domain: '' };
    var rawUrl = String(url || '').trim();
    var isAppsScriptHost = false;
    if (rawUrl) {
      try {
        isAppsScriptHost = new URL(rawUrl).hostname.toLowerCase() === 'script.google.com';
      } catch (_) {}
    }
    if (mode !== 'apps_script' && !isAppsScriptHost) return { ok: true, domain: '' };
    var m = APPS_SCRIPT_HUB_RE.exec(rawUrl);
    if (!m) {
      return { ok: false, error: 'This site only allows Google Apps Script Hub addresses under ' + lock + ' (https://script.google.com/a/macros/' + lock + '/s/.../exec).' };
    }
    if (String(m[1] || '').toLowerCase() !== lock) {
      return { ok: false, error: 'This site only allows Google Apps Script Hub addresses under ' + lock + ' (personal /macros/s/ URLs are blocked).' };
    }
    try {
      if (new URL(rawUrl).href !== rawUrl) {
        return { ok: false, error: 'Use a clean https://script.google.com/a/macros/' + lock + '/s/.../exec address without query parameters or fragments.' };
      }
    } catch (_) {
      return { ok: false, error: 'Use a valid https://script.google.com/a/macros/' + lock + '/s/.../exec address.' };
    }
    return { ok: true, domain: lock };
  }

    function readDcCvdPref() {
      try {
        var ls = root && root.localStorage;
        return !!(ls && typeof ls.getItem === 'function' && ls.getItem(DC_CVD_KEY) === '1');
      } catch (_) {
        return false;
      }
    }

    function writeDcCvdPref(on) {
      try {
        var ls = root && root.localStorage;
        if (!ls) return;
        if (on && typeof ls.setItem === 'function') ls.setItem(DC_CVD_KEY, '1');
        else if (!on && typeof ls.removeItem === 'function') ls.removeItem(DC_CVD_KEY);
      } catch (_) {}
    }

    function applyCvdPalette(on) {
      state.cvdPalette = !!on;
      if (typeof document !== 'undefined' && document.documentElement) {
        if (state.cvdPalette) document.documentElement.setAttribute('data-cvd-palette', 'okabe-ito');
        else document.documentElement.removeAttribute('data-cvd-palette');
      }
      var btn = $('dc-cvd-toggle');
      if (btn) {
        btn.setAttribute('aria-pressed', state.cvdPalette ? 'true' : 'false');
        btn.textContent = state.cvdPalette ? 'Colorblind palette: On' : 'Colorblind palette';
      }
      if (state.dataset) {
        renderSchoolPanel(state.dataset.schoolBoard);
      }
    }

    function toggleCvdPalette() {
      applyCvdPalette(!state.cvdPalette);
      writeDcCvdPref(state.cvdPalette);
      announce(state.cvdPalette ? 'Okabe-Ito colorblind palette turned on.' : 'Okabe-Ito colorblind palette turned off.');
    }

    function mountCvdPaletteToggle() {
      if ($('dc-cvd-toggle') || typeof document === 'undefined') return $('dc-cvd-toggle');
      var host = document.querySelector('.dc-quick-bar') || document.querySelector('.dc-filter-row') || $('dc-exec-tabs');
      if (!host) return null;
      var btn = el('button', 'dc-btn', state.cvdPalette ? 'Colorblind palette: On' : 'Colorblind palette');
      btn.type = 'button';
      btn.id = 'dc-cvd-toggle';
      btn.setAttribute('data-cvd-toggle', '1');
      btn.setAttribute('aria-pressed', state.cvdPalette ? 'true' : 'false');
      btn.addEventListener('click', toggleCvdPalette);
      host.appendChild(btn);
      applyCvdPalette(state.cvdPalette);
      return btn;
    }

  var state = {
      dataset: null,
      activeTab: 'class',
      activeClassId: '',
      liveMode: false,
      domainFilter: 'all',
      sourceKind: '',
      loadedSessions: [],
      rosterQuery: '',
      rosterFilter: 'all',
      rosterSort: 'code',
      oralClips: [],
      activeOralClipId: '',
      oralTapMode: 'cycle',
      oralMarks: Object.create(null),
      oralLastWordIdx: Object.create(null),
      oralBlobUrls: [],
      watchedClassDir: null,
      watchedFileKeys: Object.create(null),
      watchedTimerId: 0,
    };

    function setTab(tabName) {
      state.activeTab = tabName;
      ['class', 'school', 'district', 'growth'].forEach(function (t) {
        var btn = $('dc-tab-' + t);
        var panel = $('dc-panel-' + t);
        var isSel = t === tabName;
        if (btn) {
          btn.setAttribute('aria-selected', isSel ? 'true' : 'false');
          btn.setAttribute('tabindex', isSel ? '0' : '-1');
        }
        if (panel) panel.hidden = !isSel;
      });
      var pulseBar = $('dc-pulse-bar');
      if (pulseBar && state.dataset) {
        pulseBar.hidden = tabName !== 'class';
      }
      var actionPlan = $('dc-action-plan');
      if (actionPlan && state.dataset) {
        actionPlan.hidden = tabName !== 'class';
      }
    }

    function printSheetOnly() {
      var body = document.body;
      var cleaned = false;
      var cleanup = function () {
        if (cleaned) return;
        cleaned = true;
        if (body && body.classList) body.classList.remove('dc-print-sheet-only');
        if (typeof window !== 'undefined' && typeof window.removeEventListener === 'function') {
          try { window.removeEventListener('afterprint', cleanup); } catch (_) {}
        }
      };
      if (body && body.classList) body.classList.add('dc-print-sheet-only');
      if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
        try { window.addEventListener('afterprint', cleanup); } catch (_) {}
      }
      try { window.print(); } finally {
        setTimeout(cleanup, 1500);
      }
    }

    function renderStepBarChart(host, dist, maxSteps) {
      if (!host || typeof document.createElementNS !== 'function') return;
      clear(host);
      var count = maxSteps === 17 ? 17 : (maxSteps === 13 ? 13 : 16);
      var maxVal = 1;
      for (var i = 1; i <= count; i += 1) {
        maxVal = Math.max(maxVal, Number((dist && dist[i]) || 0));
      }
      var colStep = Math.floor(768 / count);
      var barW = Math.min(42, colStep - 10);
      var svg = svgEl('svg', { viewBox: '0 0 800 154', class: 'dc-svg-chart', role: 'img', 'aria-label': 'Students across Steps 1 to ' + count });
      svg.appendChild(svgEl('line', { x1: 14, y1: 118, x2: 786, y2: 118, stroke: '#cbd5e1', 'stroke-width': 2 }));
      for (var s = 1; s <= count; s += 1) {
        var val = Number((dist && dist[s]) || 0);
        var h = val > 0 ? Math.max(12, Math.round((val / maxVal) * 86)) : 5;
        var x = 18 + (s - 1) * colStep;
        var y = 118 - h;
        var barFill = val > 0 ? (s <= 10 ? '#3730a3' : (s <= 13 ? '#059669' : '#0284c7')) : '#e2e8f0';
        svg.appendChild(svgEl('rect', { x: x, y: y, width: barW, height: h, rx: 5, fill: barFill }));
        svg.appendChild(svgEl('text', { x: x + Math.round(barW / 2), y: y - 5, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 'bold', fill: '#0f172a' }, String(val)));
        svg.appendChild(svgEl('text', { x: x + Math.round(barW / 2), y: 138, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': '600', fill: s <= 10 ? '#475569' : '#065f46' }, 'S' + s));
      }
      host.appendChild(svg);
    }

    function buildQrSvg(text) {
      var qrApi = root && root.AlloPacketQrCrypto;
      if (!qrApi || typeof qrApi.qrMatrix !== 'function' || typeof document.createElementNS !== 'function') return null;
      try {
        var m = qrApi.qrMatrix(String(text || ''));
        if (!m || !m.size || !m.modules) return null;
        var pad = 4;
        var full = m.size + pad * 2;
        var svg = svgEl('svg', { viewBox: '0 0 ' + full + ' ' + full, class: 'dc-qr-svg', role: 'img', 'aria-label': 'Scannable student launch QR code' });
        svg.appendChild(svgEl('title', {}, 'Scannable student launch QR code'));
        svg.appendChild(svgEl('rect', { x: 0, y: 0, width: full, height: full, fill: '#ffffff' }));
        var dParts = [];
        for (var r = 0; r < m.size; r += 1) {
          for (var c = 0; c < m.size; c += 1) {
            if (m.modules[r * m.size + c]) {
              dParts.push('M' + (c + pad) + ' ' + (r + pad) + 'h1v1h-1z');
            }
          }
        }
        svg.appendChild(svgEl('path', { d: dParts.join(''), fill: '#0f172a' }));
        return svg;
      } catch (_) {
        return null;
      }
    }

    function describeOverrideAction(ov) {
      if (!ov || !ov.action) return 'Teacher override';
      var pl = (ov.payload && typeof ov.payload === 'object') ? ov.payload : {};
      if (ov.action === 'set_step') {
        var domTag = pl.domain === 'math' ? 'Math ' : (pl.domain === 'reading' ? 'Reading ' : 'Pathway ');
        return 'Set ' + domTag + 'Step → Step ' + (pl.step || '?');
      }
      if (ov.action === 'set_weekly_goal') return 'Set Weekly Goal → ' + (pl.weeklyGoalMin || '?') + ' min';
      if (ov.action === 'mark_retaught') return 'Retaught & cleared: ' + (pl.alertId || 'skill flag');
      if (ov.action === 'set_accommodations') {
        var bits = [pl.untimedMode ? 'Untimed Mode' : 'Standard Timing'];
        if (pl.homeLanguage) bits.push('L1: ' + String(pl.homeLanguage).toUpperCase());
        return 'IEP Accommodations (' + bits.join(', ') + ')';
      }
      return String(ov.action);
    }

    function renderOverrideStatusList(box, overridesList, studentObj) {
      if (!box) return;
      clear(box);
      box.appendChild(el('strong', '', state.liveMode ? 'Teacher Overrides & Chromebook Sync Status' : 'Teacher Overrides (Zero-Server Local Mode)'));
      var items = Array.isArray(overridesList) ? overridesList.slice(0, 10) : [];
      if (!items.length) {
        box.appendChild(el('p', 'hint', 'No teacher overrides recorded for this learner yet.'));
      } else {
        var ul = el('ul', 'dc-override-status-list');
        items.forEach(function (ov) {
          var li = el('li');
          li.appendChild(document.createTextNode(describeOverrideAction(ov) + ' '));
          var isLocal = Boolean((ov && ov.status === 'local') || !state.liveMode);
          var isApplied = Boolean((ov && ov.appliedAt) || (ov && ov.status === 'applied'));
          var dateTag = (ov && ov.appliedAt) ? (' · ' + String(ov.appliedAt).slice(0, 10)) : '';
          var pillCls = isApplied ? 'dc-badge dc-badge-met' : (isLocal ? 'dc-badge dc-badge-track' : 'dc-badge dc-badge-need');
          var pillText = isApplied
            ? ('Applied on Chromebook' + dateTag)
            : (isLocal ? 'Applied locally — refresh student QR or Kiosk link' : 'Waiting for Chromebook sync');
          var pill = el('span', pillCls, pillText);
          pill.setAttribute('data-override-status', isApplied ? 'applied' : (isLocal ? 'local' : 'pending'));
          li.appendChild(pill);
          ul.appendChild(li);
        });
        box.appendChild(ul);
      }

      if (!state.liveMode && studentObj) {
        var shareRow = el('div', 'dc-actions');
        var shareBtn = el('button', 'dc-btn', 'Show Updated Student QR / Copy Launch Link');
        shareBtn.type = 'button';
        shareBtn.id = 'dc-override-share-link';
        shareBtn.setAttribute('data-dc-override-share', 'true');
        var shareStatus = el('span', 'hint', '');
        shareStatus.id = 'dc-override-share-status';
        shareStatus.setAttribute('role', 'status');
        shareStatus.setAttribute('aria-live', 'polite');
        var shareBox = el('div', 'dc-override-share-box');
        shareBox.id = 'dc-override-share-box';
        shareBox.hidden = true;
        shareBtn.addEventListener('click', function () {
          var liteToken = extractLiteTurnInToken($('dc-qr-mailbox-link') ? $('dc-qr-mailbox-link').value : '');
          var isComb = studentObj.domain === 'combined';
          var isMathOnly = studentObj.domain === 'math';
          var rUrl = (!isMathOnly) ? buildStudentLaunchUrl(studentObj, null, liteToken, false) : '';
          var mUrl = (isMathOnly || isComb) ? buildStudentLaunchUrl(studentObj, null, liteToken, true) : '';
          var primaryUrl = isComb ? ('Reading: ' + rUrl + '\nMath: ' + mUrl) : (isMathOnly ? mUrl : rUrl);
          clear(shareBox);
          shareBox.hidden = false;
          shareBox.appendChild(el('strong', '', 'Updated Student Launch QR & Link (' + studentObj.code + ')'));
          var qrGrid = el('div', 'dc-override-qr-grid');
          if (rUrl) {
            var rSlot = el('div', 'dc-dual-qr-slot');
            rSlot.appendChild(el('span', 'dc-dual-qr-label', 'Reading Pathway'));
            var rQr = buildQrSvg(rUrl);
            rSlot.appendChild(rQr || el('div', 'dc-qr-fallback', 'QR unavailable — type code on launcher'));
            rSlot.appendChild(el('code', 'dc-override-url-text', rUrl));
            qrGrid.appendChild(rSlot);
          }
          if (mUrl) {
            var mSlot = el('div', 'dc-dual-qr-slot');
            mSlot.appendChild(el('span', 'dc-dual-qr-label', 'Math Pathway'));
            var mQr = buildQrSvg(mUrl);
            mSlot.appendChild(mQr || el('div', 'dc-qr-fallback', 'QR unavailable — type code on launcher'));
            mSlot.appendChild(el('code', 'dc-override-url-text', mUrl));
            qrGrid.appendChild(mSlot);
          }
          shareBox.appendChild(qrGrid);
          shareBtn.setAttribute('data-copied-launch-url', primaryUrl);
          copyTextWithFallback(primaryUrl, function () {
            shareStatus.textContent = 'Copied updated launch link for ' + studentObj.code + ' — scan QR or paste on the student Chromebook.';
          }, function () {
            shareStatus.textContent = 'Updated QR and launch link shown below for ' + studentObj.code + '.';
          });
        });
        shareRow.appendChild(shareBtn);
        shareRow.appendChild(shareStatus);
        box.appendChild(shareRow);
        box.appendChild(shareBox);
      }
    }

    function applyLocalOverrideToStudent(cls, st, overrideObj) {
      if (!st || !overrideObj) return;
      if (overrideObj.action === 'set_step') {
        var targetDom = overrideObj.domain === 'math' ? 'math' : (overrideObj.domain === 'reading' ? 'reading' : (st.domain === 'math' ? 'math' : 'reading'));
        var maxLim = targetDom === 'math' ? 17 : 16;
        var nextStep = Math.max(1, Math.min(maxLim, Math.round(Number(overrideObj.step) || Number(st.currentStep) || 1)));
        if (st.domain === 'combined') {
          if (targetDom === 'math') st.mathStep = nextStep;
          else st.readingStep = nextStep;
          st.currentStep = nextStep;
        } else if (st.domain === 'math' || targetDom === 'math') {
          st.mathStep = nextStep;
          st.currentStep = nextStep;
        } else {
          st.readingStep = nextStep;
          st.currentStep = nextStep;
        }
        st.unplaced = false;
        if (st.usageStatus === 'day1_ready') st.usageStatus = 'needs_minutes';
      }
      if (overrideObj.action === 'set_weekly_goal') {
        st.weeklyGoalMin = Math.max(15, Math.min(120, Math.round(Number(overrideObj.weeklyGoalMin) || Number(st.weeklyGoalMin) || 45)));
        st.usagePct = Math.min(100, Math.round((Number(st.weeklyMinutes || 0) / st.weeklyGoalMin) * 100));
        st.usageStatus = st.usagePct >= 100 ? 'met' : (st.usagePct >= 50 ? 'on_track' : 'needs_minutes');
      }
      if (overrideObj.action === 'mark_retaught') {
        var alId = String(overrideObj.alertId || '');
        st.needsTeacherAlerts = (st.needsTeacherAlerts || []).filter(function (a) { return a.id !== alId; });
        if (alId) {
          if (!Array.isArray(st.clearedAlertIds)) st.clearedAlertIds = [];
          if (st.clearedAlertIds.indexOf(alId) < 0) st.clearedAlertIds.push(alId);
        }
        if (overrideObj.teacherCheck) {
          var chkDomHint = overrideObj.domain === 'math' ? 'math' : (overrideObj.domain === 'reading' ? 'reading' : (st.domain === 'math' ? 'math' : 'reading'));
          var normChk = normalizeTeacherCheck(overrideObj.teacherCheck, chkDomHint);
          if (normChk) st.teacherChecks = mergeTeacherChecks([normChk], st.teacherChecks, normChk.domain);
        }
        if (cls && Array.isArray(cls.skillGroups) && alId) {
          cls.skillGroups = cls.skillGroups.map(function (g) {
            if (!g || g.id !== alId) return g;
            var rem = (g.students || []).filter(function (x) { return x && x.code !== st.code; });
            return Object.assign({}, g, { students: rem, studentCount: rem.length });
          }).filter(function (g) { return g && Array.isArray(g.students) && g.students.length > 0; });
        }
      }
      if (overrideObj.action === 'set_accommodations') {
        st.untimedMode = Boolean(overrideObj.untimedMode);
        if (overrideObj.homeLanguage) st.homeLanguage = String(overrideObj.homeLanguage).trim().toLowerCase();
      }
    }

    async function applyTeacherOverrideAction(studentCode, overrideObj, opts) {
      var o = opts && typeof opts === 'object' ? opts : {};
      var isLive = Boolean(state.liveMode && syncClient && syncClient.isConfigured());
      var optimisticRec = {
        action: overrideObj && overrideObj.action ? String(overrideObj.action) : '',
        payload: overrideObj || {},
        createdAt: new Date().toISOString(),
        appliedAt: '',
        status: isLive ? 'pending' : 'local',
      };
      var activeCls = state.dataset && state.dataset.classDashboards ? state.dataset.classDashboards[state.activeClassId] : null;
      var targetSt = null;
      if (activeCls) {
        (activeCls.students || []).forEach(function (st) {
          if (st.code !== studentCode) return;
          targetSt = st;
          if (!Array.isArray(st.recentOverrides)) st.recentOverrides = [];
          st.recentOverrides.unshift(optimisticRec);
          st.recentOverrides = st.recentOverrides.slice(0, 10);
        });
      }

      if (isLive) {
        await syncClient.applyOverride(studentCode, overrideObj);
        if (!o.skipRefresh) await connectLiveHub();
        return;
      }

      // Zero-server / offline local update
      if (!state.dataset || !activeCls) return;
      if (targetSt) applyLocalOverrideToStudent(activeCls, targetSt, overrideObj);
      if (o.skipRefresh) return;
      recomputeDatasetAggregates(state.dataset);
      renderDataset(state.dataset);
      var drawer = $('dc-student-drawer');
      if (drawer && !drawer.hidden && drawer.getAttribute('data-drawer-student') === studentCode && targetSt) {
        openStudentDrawer(targetSt);
      }
    }

    async function applyGroupMarkRetaught(groupObj, checkRecord) {
      if (!groupObj) return;
      var codes = (groupObj.students || []).map(function (x) { return x && x.code; }).filter(Boolean);
      if (!codes.length) return;
      var activeClsForDom = state.dataset && state.dataset.classDashboards ? state.dataset.classDashboards[state.activeClassId] : null;
      var isMathGrp = isGroupMath(groupObj, activeClsForDom) || Boolean(checkRecord && checkRecord.domain === 'math');
      var grpStep = Number(groupObj.step || (checkRecord && checkRecord.step) || 0);
      var payload = { action: 'mark_retaught', alertId: groupObj.id, domain: isMathGrp ? 'math' : 'reading' };
      if (grpStep > 0) payload.step = Math.round(grpStep);
      if (checkRecord) payload.teacherCheck = checkRecord;
      if (state.liveMode && syncClient && syncClient.isConfigured()) {
        await Promise.all(codes.map(function (c) {
          return applyTeacherOverrideAction(c, payload, { skipRefresh: true });
        }));
        await connectLiveHub();
        return;
      }
      var activeCls = state.dataset && state.dataset.classDashboards ? state.dataset.classDashboards[state.activeClassId] : null;
      if (!activeCls) return;
      codes.forEach(function (c) {
        var st = (activeCls.students || []).find(function (x) { return x.code === c; });
        if (!st) return;
        if (!Array.isArray(st.recentOverrides)) st.recentOverrides = [];
        st.recentOverrides.unshift({
          action: 'mark_retaught',
          payload: payload,
          createdAt: new Date().toISOString(),
          appliedAt: '',
          status: 'local',
        });
        st.recentOverrides = st.recentOverrides.slice(0, 10);
        applyLocalOverrideToStudent(activeCls, st, payload);
      });
      activeCls.skillGroups = (activeCls.skillGroups || []).filter(function (g) { return g && g.id !== groupObj.id; });
      recomputeDatasetAggregates(state.dataset);
      renderDataset(state.dataset);
      var drawer = $('dc-student-drawer');
      if (drawer && !drawer.hidden) {
        var openCode = drawer.getAttribute('data-drawer-student') || '';
        if (codes.indexOf(openCode) >= 0) {
          var openSt = (activeCls.students || []).find(function (x) { return x.code === openCode; });
          if (openSt) openStudentDrawer(openSt);
        }
      }
    }

    function buildInlineCheckInStrip(opts) {
      var o = opts && typeof opts === 'object' ? opts : {};
      var strip = el('div', 'dc-checkin-strip');
      strip.hidden = true;
      strip.setAttribute('data-checkin-strip', o.groupId || '');
      if (o.stripId) strip.id = o.stripId;
      strip.appendChild(el('strong', 'dc-checkin-title', '15-Second RTI Check-In — Step ' + (o.step || 1) + ' (' + (o.skillName || 'Skill') + ')'));

      var formGrid = el('div', 'dc-checkin-grid');

      var obsWrap = el('label', 'dc-checkin-field', 'Observation');
      var obsSel = el('select', 'dc-input dc-checkin-obs');
      obsSel.setAttribute('aria-label', 'Observation');
      obsSel.setAttribute('data-checkin-obs', o.groupId || '');
      [
        ['independent', 'Independent'],
        ['with_support', 'With support'],
        ['revisit', 'Revisit'],
      ].forEach(function (pair) {
        var opt = el('option', '', pair[1]);
        opt.value = pair[0];
        obsSel.appendChild(opt);
      });
      obsWrap.appendChild(obsSel);
      formGrid.appendChild(obsWrap);

      var noteWrap = el('label', 'dc-checkin-field dc-checkin-field-note', 'Optional 1-line note');
      var noteInp = el('input', 'dc-input dc-checkin-note');
      noteInp.type = 'text';
      noteInp.maxLength = 180;
      noteInp.autocomplete = 'off';
      noteInp.placeholder = 'Optional 1-line observation note';
      noteInp.setAttribute('aria-label', 'Optional 1-line check-in note');
      noteInp.setAttribute('data-checkin-note', o.groupId || '');
      noteWrap.appendChild(noteInp);
      formGrid.appendChild(noteWrap);

      var recWrap = el('label', 'dc-checkin-field', 'Recheck in');
      var recSel = el('select', 'dc-input dc-checkin-recheck');
      recSel.setAttribute('aria-label', 'Recheck in days');
      recSel.setAttribute('data-checkin-recheck', o.groupId || '');
      [
        ['1', '1 day'],
        ['2', '2 days'],
        ['3', '3 days'],
        ['5', '5 days'],
      ].forEach(function (pair) {
        var opt = el('option', '', pair[1]);
        opt.value = pair[0];
        if (pair[0] === '2') opt.selected = true;
        recSel.appendChild(opt);
      });
      recWrap.appendChild(recSel);
      formGrid.appendChild(recWrap);

      strip.appendChild(formGrid);

      var actRow = el('div', 'dc-actions');
      var saveBtn = el('button', 'dc-btn dc-btn-primary', 'Save Check-In & Clear Alert');
      saveBtn.type = 'button';
      if (o.clearGroupAttr) saveBtn.setAttribute('data-clear-group', o.clearGroupAttr);
      saveBtn.setAttribute('data-checkin-save', o.groupId || '');
      saveBtn.addEventListener('click', function () {
        var nowMs = Date.now();
        var recheckDays = Math.max(1, Math.min(7, Math.round(Number(recSel.value) || 2)));
        var dueMs = nowMs + recheckDays * 86400000;
        var obsVal = String(obsSel.value || 'independent');
        var rec = normalizeTeacherCheck({
          id: 'chk_' + nowMs + '_' + Math.random().toString(36).slice(2, 7),
          key: o.groupId || ('step' + (o.step || 1) + ':' + (o.skillName || 'skill')),
          step: o.step || 1,
          domain: o.domain === 'math' ? 'math' : 'reading',
          skillName: o.skillName || ('Step ' + (o.step || 1)),
          observation: obsVal,
          note: noteInp.value.trim(),
          followUp: obsVal === 'independent' ? 'cleared' : 'recheck',
          recheckDays: recheckDays,
          taughtAt: nowMs,
          dueAt: dueMs,
          date: new Date(nowMs).toISOString().slice(0, 10),
          nextRecheckDate: new Date(dueMs).toISOString().slice(0, 10),
        }, o.domain === 'math' ? 'math' : 'reading');
        if (typeof o.onSave === 'function') o.onSave(rec);
      });
      var cancelBtn = el('button', 'dc-btn', 'Cancel');
      cancelBtn.type = 'button';
      cancelBtn.setAttribute('data-checkin-cancel', o.groupId || '');
      cancelBtn.addEventListener('click', function () {
        strip.hidden = true;
        if (typeof o.onCancel === 'function') o.onCancel();
      });
      actRow.appendChild(saveBtn);
      actRow.appendChild(cancelBtn);
      strip.appendChild(actRow);
      return { strip: strip, focusFirst: function () { try { obsSel.focus(); } catch (_) {} } };
    }

    function closeStudentDrawer() {
      var drawer = $('dc-student-drawer');
      if (!drawer || drawer.hidden) return false;
      var code = drawer.getAttribute('data-drawer-student');
      drawer.hidden = true;
      document.querySelectorAll('#dc-student-tbody tr.is-active-row').forEach(function (row) {
        row.classList.remove('is-active-row');
      });
      var trigger = Array.from(document.querySelectorAll('[data-inspect-student]')).find(function (button) {
        return button.getAttribute('data-inspect-student') === code;
      });
      (trigger || $('dc-roster-search')).focus();
      announce('Closed student details.');
      return true;
    }

    async function openStudentDrawer(st) {
      var host = $('dc-student-drawer');
      if (!host || !st) return;
      clear(host);
      host.hidden = false;
      host.setAttribute('data-drawer-student', st.code);
      var heading = el('h2', '', 'Learner Deep-Dive — ' + (st.displayAlias || st.code));
      heading.tabIndex = -1;
      host.appendChild(heading);
      var closeBtn = el('button', 'dc-btn', 'Back to class');
      closeBtn.type = 'button';
      closeBtn.id = 'dc-close-student';
      closeBtn.addEventListener('click', closeStudentDrawer);
      host.appendChild(closeBtn);
      if (typeof heading.focus === 'function') {
        try { heading.focus({ preventScroll: true }); } catch (_) {}
      }

      var detail = null;
      if (state.liveMode && syncClient && syncClient.isConfigured()) {
        try {
          var resp = await syncClient.getStudentDetail(st.code);
          if (resp && resp.detail) detail = resp.detail;
        } catch (_) {}
      }

      function getPaceWeeks() {
        var inp = $('dc-pace-weeks');
        var v = inp ? Math.round(Number(inp.value) || 3) : 3;
        return Math.max(1, Math.min(8, v));
      }

      function buildTrendSvg(points, opts) {
        var ns = 'http://www.w3.org/2000/svg';
        var w = 320, h = 110, padL = 28, padR = 12, padT = 12, padB = 22;
        var wkNames = ['W-5', 'W-4', 'W-3', 'W-2', 'W-1', 'Now'];
        var ptSummary = points.map(function (v, idx) {
          return (v != null && Number.isFinite(Number(v))) ? ((wkNames[idx] || ('W' + idx)) + ': ' + Number(v)) : null;
        }).filter(Boolean);
        var trendAlt = opts.title + (ptSummary.length ? ('. Data points: ' + ptSummary.join(', ') + '.') : '. No dated points yet.');
        var svg = document.createElementNS(ns, 'svg');
        svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
        svg.setAttribute('class', 'dc-trend-svg');
        svg.setAttribute('role', 'img');
        svg.setAttribute('aria-label', trendAlt);
        var titleEl = document.createElementNS(ns, 'title');
        titleEl.textContent = opts.title;
        svg.appendChild(titleEl);
        var descEl = document.createElementNS(ns, 'desc');
        descEl.textContent = trendAlt;
        svg.appendChild(descEl);

        var vals = [];
        points.forEach(function (v) { if (v != null && Number.isFinite(Number(v))) vals.push(Number(v)); });
        var targetLine = null;
        if (opts.targetSlopePerWeek && vals.length) {
          var firstIdx = points.findIndex(function (v) { return v != null && Number.isFinite(Number(v)); });
          var startY = Number(points[firstIdx]);
          var endY = startY + (opts.targetSlopePerWeek * (points.length - 1 - firstIdx));
          targetLine = { x1: firstIdx, y1: startY, x2: points.length - 1, y2: endY };
          vals.push(endY);
        }
        var minV = vals.length ? Math.floor(Math.min.apply(null, vals)) : 0;
        var maxV = vals.length ? Math.ceil(Math.max.apply(null, vals)) : 10;
        if (maxV <= minV) maxV = minV + 2;

        function px(idx) {
          return padL + (idx / Math.max(1, points.length - 1)) * (w - padL - padR);
        }
        function py(val) {
          return padT + (1 - ((val - minV) / (maxV - minV))) * (h - padT - padB);
        }
        function make(tag, attrs) {
          var n = document.createElementNS(ns, tag);
          Object.keys(attrs).forEach(function (k) { n.setAttribute(k, String(attrs[k])); });
          svg.appendChild(n);
          return n;
        }
        make('line', { x1: padL, y1: h - padB, x2: w - padR, y2: h - padB, stroke: '#cbd5e1', 'stroke-width': 1 });
        make('line', { x1: padL, y1: padT, x2: padL, y2: h - padB, stroke: '#cbd5e1', 'stroke-width': 1 });
        var lblMin = make('text', { x: 4, y: h - padB + 4, fill: '#475569', 'font-size': 9 }); lblMin.textContent = String(minV);
        var lblMax = make('text', { x: 4, y: padT + 4, fill: '#475569', 'font-size': 9 }); lblMax.textContent = String(maxV);
        ['W-5', 'W-4', 'W-3', 'W-2', 'W-1', 'Now'].forEach(function (wk, idx) {
          var t = make('text', { x: px(idx) - 8, y: h - 6, fill: '#475569', 'font-size': 8.5 });
          t.textContent = wk;
        });
        if (targetLine) {
          make('line', {
            x1: px(targetLine.x1), y1: py(targetLine.y1),
            x2: px(targetLine.x2), y2: py(targetLine.y2),
            stroke: '#b45309', 'stroke-width': 1.5, 'stroke-dasharray': '4 3',
          });
        }
        var dParts = [];
        points.forEach(function (v, idx) {
          if (v == null || !Number.isFinite(Number(v))) return;
          dParts.push((dParts.length ? 'L' : 'M') + px(idx).toFixed(1) + ',' + py(Number(v)).toFixed(1));
        });
        if (dParts.length >= 2) {
          make('path', { d: dParts.join(' '), fill: 'none', stroke: opts.color || '#0f766e', 'stroke-width': 2.5, 'stroke-linejoin': 'round' });
        }
        points.forEach(function (v, idx) {
          if (v == null || !Number.isFinite(Number(v))) return;
          make('circle', { cx: px(idx).toFixed(1), cy: py(Number(v)).toFixed(1), r: 3.5, fill: opts.color || '#0f766e' });
        });
        return svg;
      }

      var isMathSt = st.domain === 'math';
      var isCombinedSt = st.domain === 'combined';
      var isDay1Unplaced = Boolean(st.unplaced === true || st.currentStep == null);
      var detailChecks = (detail && Array.isArray(detail.teacherChecks))
        ? detail.teacherChecks
        : ((detail && detail.backpack && Array.isArray(detail.backpack.teacherChecks)) ? detail.backpack.teacherChecks : []);
      var mergedChecks = mergeTeacherChecks(detailChecks, st.teacherChecks, isMathSt ? 'math' : 'reading');
      if (mergedChecks.length) st.teacherChecks = mergedChecks;

      var isDemoSource = Boolean(state.sourceKind === 'demo' || (state.dataset && state.dataset.source === 'demo'));
      var series = (detail && Array.isArray(detail.sixWeekMinutes) && detail.sixWeekMinutes.length >= 4)
        ? detail.sixWeekMinutes
        : ((detail && Array.isArray(detail.weeklySeries) && detail.weeklySeries.length >= 4)
          ? detail.weeklySeries
          : ((Array.isArray(st.sixWeekMinutes) && st.sixWeekMinutes.length >= 4)
            ? st.sixWeekMinutes
            : (isDay1Unplaced
              ? [0, 0, 0, 0]
              : (isDemoSource
                ? [Math.max(12, st.weeklyMinutes - 12), Math.max(15, st.weeklyMinutes - 6), Math.max(15, st.weeklyMinutes - 3), st.weeklyMinutes]
                : [0, 0, 0, Math.max(0, Math.round(Number(st.weeklyMinutes) || 0))]))));
      var paceWeeks = getPaceWeeks();
      var safeCurStep = st.currentStep != null && isFinite(Number(st.currentStep)) ? Number(st.currentStep) : null;
      var safeInitStep = st.initialStep != null && isFinite(Number(st.initialStep)) ? Number(st.initialStep) : safeCurStep;
      var stepSeries = (detail && Array.isArray(detail.sixWeekSteps)) ? detail.sixWeekSteps : (Array.isArray(st.sixWeekSteps) ? st.sixWeekSteps : [null, null, null, null, safeInitStep, safeCurStep]);
      var wcpmSeries = (detail && Array.isArray(detail.sixWeekWcpm)) ? detail.sixWeekWcpm : (Array.isArray(st.sixWeekWcpm) ? st.sixWeekWcpm : [null, null, null, null, null, st.latestWcpm != null ? st.latestWcpm : null]);
      var mathMasterySeries = (detail && Array.isArray(detail.sixWeekMasteryPct)) ? detail.sixWeekMasteryPct : (Array.isArray(st.sixWeekMasteryPct) ? st.sixWeekMasteryPct : [null, null, null, null, null, st.firstTryPct != null ? st.firstTryPct : null]);
      var grid = el('div', 'dc-drawer-grid');

      var chartBox = el('div');
      chartBox.appendChild(el('strong', '', series.length + '-Week Active ' + (isCombinedSt ? 'Reading & Math' : (isMathSt ? 'Math' : 'Reading')) + ' Minutes (Target: ' + st.weeklyGoalMin + 'm)'));
      if (typeof document.createElementNS === 'function') {
        chartBox.appendChild(buildSparklineSvg(series, st.weeklyGoalMin, st.domain || 'reading'));
      }
      grid.appendChild(chartBox);

      var ovBox = el('div');
      ovBox.appendChild(el('strong', '', state.liveMode ? 'Teacher Overrides (Applies to Student Device)' : 'Teacher Overrides (Applies Locally & Updates QR / Kiosk Link)'));
      if (isCombinedSt) {
        var rStepRow = el('div', 'dc-actions');
        var rStepSel = el('select', 'dc-input');
        rStepSel.setAttribute('aria-label', 'Set Reading Pathway step');
        rStepSel.setAttribute('data-override-step-domain', 'reading');
        var curR = (st.readingStep != null && st.readingStep !== 'place' && isFinite(Number(st.readingStep)))
          ? Number(st.readingStep)
          : (safeCurStep || 1);
        for (var rStp = 1; rStp <= 16; rStp += 1) {
          var rOpt = el('option', '', 'Reading Step ' + rStp + (rStp >= 11 ? ' (PowerUp)' : ''));
          rOpt.value = String(rStp);
          if (rStp === curR) rOpt.selected = true;
          rStepSel.appendChild(rOpt);
        }
        var rStepBtn = el('button', 'dc-btn dc-btn-primary', 'Update Reading Step');
        rStepBtn.type = 'button';
        rStepBtn.setAttribute('data-override-step-btn', 'reading');
        rStepBtn.addEventListener('click', function () {
          applyTeacherOverrideAction(st.code, { action: 'set_step', step: Number(rStepSel.value), domain: 'reading' });
        });
        rStepRow.appendChild(rStepSel);
        rStepRow.appendChild(rStepBtn);
        ovBox.appendChild(rStepRow);

        var mStepRow = el('div', 'dc-actions');
        var mStepSel = el('select', 'dc-input');
        mStepSel.setAttribute('aria-label', 'Set Math Pathway step');
        mStepSel.setAttribute('data-override-step-domain', 'math');
        var curM = (st.mathStep != null && st.mathStep !== 'place' && isFinite(Number(st.mathStep)))
          ? Number(st.mathStep)
          : (safeCurStep || 1);
        for (var mStp = 1; mStp <= 17; mStp += 1) {
          var mSuffix = mStp >= 14 ? ' (Secondary)' : (mStp >= 11 ? ' (Bridge)' : '');
          var mOpt = el('option', '', 'Math Step ' + mStp + mSuffix);
          mOpt.value = String(mStp);
          if (mStp === curM) mOpt.selected = true;
          mStepSel.appendChild(mOpt);
        }
        var mStepBtn = el('button', 'dc-btn dc-btn-primary', 'Update Math Step');
        mStepBtn.type = 'button';
        mStepBtn.setAttribute('data-override-step-btn', 'math');
        mStepBtn.addEventListener('click', function () {
          applyTeacherOverrideAction(st.code, { action: 'set_step', step: Number(mStepSel.value), domain: 'math' });
        });
        mStepRow.appendChild(mStepSel);
        mStepRow.appendChild(mStepBtn);
        ovBox.appendChild(mStepRow);
      } else {
        var stepRow = el('div', 'dc-actions');
        var stepSel = el('select');
        stepSel.setAttribute('aria-label', isMathSt ? 'Set Math Pathway step' : 'Set Pathway step');
        stepSel.setAttribute('data-override-step-domain', isMathSt ? 'math' : 'reading');
        var maxStp = isMathSt ? 17 : 16;
        for (var stp = 1; stp <= maxStp; stp += 1) {
          var stpSuffix = stp >= 14 && isMathSt ? ' (Secondary)' : (stp >= 11 ? (isMathSt ? ' (Bridge)' : ' (PowerUp)') : '');
          var o = el('option', '', 'Step ' + stp + stpSuffix);
          o.value = String(stp);
          if (safeCurStep != null && stp === safeCurStep) o.selected = true;
          stepSel.appendChild(o);
        }
        var stepBtn = el('button', 'dc-btn dc-btn-primary', 'Update Step');
        stepBtn.type = 'button';
        stepBtn.addEventListener('click', function () {
          applyTeacherOverrideAction(st.code, { action: 'set_step', step: Number(stepSel.value), domain: isMathSt ? 'math' : 'reading' });
        });
        stepRow.appendChild(stepSel);
        stepRow.appendChild(stepBtn);
        ovBox.appendChild(stepRow);
      }

      var goalRow = el('div', 'dc-actions');
      var goalLbl = el('label', 'hint', 'IEP Weekly Goal (15–120 min):');
      goalLbl.setAttribute('for', 'dc-override-goal-input');
      var goalInp = el('input', 'dc-input');
      goalInp.type = 'number';
      goalInp.id = 'dc-override-goal-input';
      goalInp.min = '15';
      goalInp.max = '120';
      goalInp.step = '5';
      goalInp.value = String(Math.max(15, Math.min(120, Math.round(Number(st.weeklyGoalMin) || 45))));
      goalInp.setAttribute('aria-label', 'Set weekly minutes goal (15 to 120 minutes)');
      var goalBtn = el('button', 'dc-btn', 'Update Weekly Goal');
      goalBtn.type = 'button';
      goalBtn.id = 'dc-override-goal-btn';
      goalBtn.addEventListener('click', function () {
        var clamped = Math.max(15, Math.min(120, Math.round(Number(goalInp.value) || 45)));
        goalInp.value = String(clamped);
        applyTeacherOverrideAction(st.code, { action: 'set_weekly_goal', weeklyGoalMin: clamped });
      });
      goalRow.appendChild(goalLbl);
      goalRow.appendChild(goalInp);
      goalRow.appendChild(goalBtn);
      ovBox.appendChild(goalRow);

      var accommRow = el('div', 'dc-actions');
      var untimedLbl = el('label', 'dc-inline-check');
      var untimedCb = el('input');
      untimedCb.type = 'checkbox';
      untimedCb.id = 'dc-override-untimed';
      untimedCb.checked = Boolean(st.untimedMode);
      untimedLbl.appendChild(untimedCb);
      untimedLbl.appendChild(el('span', '', 'Untimed Mode (IEP)'));
      accommRow.appendChild(untimedLbl);

      var langLbl = el('label', 'hint', 'Home Language:');
      langLbl.setAttribute('for', 'dc-override-home-lang');
      var langSel = el('select', 'dc-input');
      langSel.id = 'dc-override-home-lang';
      langSel.setAttribute('aria-label', 'Home Language for L1 Transfer');
      var curHomeLang = String(st.homeLanguage || 'en').trim().toLowerCase() || 'en';
      var hasHomeLangOpt = false;
      [
        ['en', 'English (en)'],
        ['es', 'Español (es)'],
        ['fr', 'Français (fr)'],
        ['zh', '中文 (zh)'],
        ['ar', 'العربية (ar)'],
        ['vi', 'Tiếng Việt (vi)'],
        ['pt', 'Português (pt)'],
      ].forEach(function (pair) {
        var lo = el('option', '', pair[1]);
        lo.value = pair[0];
        if (curHomeLang === pair[0]) { lo.selected = true; hasHomeLangOpt = true; }
        langSel.appendChild(lo);
      });
      if (!hasHomeLangOpt && curHomeLang) {
        var extraLo = el('option', '', curHomeLang.toUpperCase() + ' (' + curHomeLang + ')');
        extraLo.value = curHomeLang;
        extraLo.selected = true;
        langSel.appendChild(extraLo);
      }
      accommRow.appendChild(langLbl);
      accommRow.appendChild(langSel);

      var accommBtn = el('button', 'dc-btn', 'Save IEP Accommodations');
      accommBtn.type = 'button';
      accommBtn.id = 'dc-override-accomm-btn';
      accommBtn.addEventListener('click', function () {
        applyTeacherOverrideAction(st.code, {
          action: 'set_accommodations',
          untimedMode: Boolean(untimedCb.checked),
          homeLanguage: String(langSel.value || 'en'),
        });
      });
      accommRow.appendChild(accommBtn);
      ovBox.appendChild(accommRow);

      var initialOverrides = (detail && Array.isArray(detail.recentOverrides))
        ? detail.recentOverrides.slice()
        : ((detail && Array.isArray(detail.pendingOverrides))
          ? detail.pendingOverrides.map(function (ov) { return Object.assign({ appliedAt: '', status: 'pending' }, ov); })
          : (Array.isArray(st.recentOverrides) ? st.recentOverrides.slice() : []));
      st.recentOverrides = initialOverrides;
      var ovStatusBox = el('div', 'dc-override-status-box');
      ovStatusBox.id = 'dc-drawer-overrides';
      renderOverrideStatusList(ovStatusBox, initialOverrides, st);
      ovBox.appendChild(ovStatusBox);

      if (state.liveMode && syncClient && syncClient.isConfigured() && typeof syncClient.revokeStudentSyncTokens === 'function') {
        var revRow = el('div', 'dc-actions');
        var revBtn = el('button', 'dc-btn', 'Revoke QR Sync Tokens');
        revBtn.type = 'button';
        revBtn.id = 'dc-revoke-sync-tokens';
        revBtn.addEventListener('click', async function () {
          try {
            var revRes = await syncClient.revokeStudentSyncTokens(st.code);
            var nRev = (revRes && typeof revRes.revokedCount === 'number') ? revRes.revokedCount : null;
            var msg = nRev != null
              ? ('Revoked ' + nRev + ' QR sync token' + (nRev === 1 ? '' : 's') + ' for ' + st.code + '.')
              : ('Revoked QR sync tokens for ' + st.code + '.');
            if ($('dc-connect-status')) $('dc-connect-status').textContent = msg;
            revBtn.textContent = nRev != null ? ('Revoked (' + nRev + ')') : 'Revoked';
          } catch (err) {
            if ($('dc-connect-status')) {
              $('dc-connect-status').textContent = 'Could not revoke QR sync tokens: ' + ((err && err.message) || 'request failed.');
            }
          }
        });
        revRow.appendChild(revBtn);
        ovBox.appendChild(revRow);
      }
      grid.appendChild(ovBox);
      host.appendChild(grid);
      var trendWrap = el('div', 'dc-trend-wrap');
      var stepStats = computeTrendSlope(stepSeries);
      var stepCard = el('div', 'dc-trend-card');
      stepCard.setAttribute('data-trend-kind', 'steps');
      stepCard.appendChild(el('strong', '', (isMathSt ? '6-Week Math Milestone Velocity' : '6-Week Step Velocity') + ' (Target: 1 step / ' + paceWeeks + ' wk)'));
      if (typeof document.createElementNS === 'function') {
        stepCard.appendChild(buildTrendSvg(stepSeries, { title: '6-week step velocity with criterion-referenced pace target', color: '#0f766e', targetSlopePerWeek: 1 / paceWeeks }));
      }
      stepCard.appendChild(el('p', 'hint', stepStats.count + ' dated point(s) · ' + (stepStats.ready ? (stepStats.label + ' (' + (stepStats.slopePerWeek >= 0 ? '+' : '') + stepStats.slopePerWeek + ' steps/wk)') : stepStats.label)));
      trendWrap.appendChild(stepCard);

      if (isMathSt || isCombinedSt) {
        var mStats = computeTrendSlope(mathMasterySeries);
        var mCard = el('div', 'dc-trend-card');
        mCard.setAttribute('data-trend-kind', 'math_mastery');
        mCard.appendChild(el('strong', '', '6-Week First-Try CRA Mastery (%)'));
        if (typeof document.createElementNS === 'function') {
          mCard.appendChild(buildTrendSvg(mathMasterySeries, { title: '6-week first-try CRA mastery percentage trend', color: '#4338ca' }));
        }
        mCard.appendChild(el('p', 'hint', mStats.count + ' dated point(s) · ' + (mStats.ready ? (mStats.label + ' (' + (mStats.slopePerWeek >= 0 ? '+' : '') + mStats.slopePerWeek + '%/wk)') : mStats.label)));
        trendWrap.appendChild(mCard);
      }
      if (!isMathSt || isCombinedSt) {
        var wcpmStats = computeTrendSlope(wcpmSeries);
        var wcpmCard = el('div', 'dc-trend-card');
        wcpmCard.setAttribute('data-trend-kind', 'wcpm');
        wcpmCard.appendChild(el('strong', '', '6-Week Oral Fluency (WCPM)'));
        var oralLatestTxt = formatOralSummary(st, false);
        if (oralLatestTxt) {
          wcpmCard.appendChild(el('p', 'hint', 'Latest check: ' + oralLatestTxt));
        }
        if (typeof document.createElementNS === 'function') {
          wcpmCard.appendChild(buildTrendSvg(wcpmSeries, { title: '6-week oral WCPM trend', color: '#1d4ed8' }));
        }
        wcpmCard.appendChild(el('p', 'hint', wcpmStats.count + ' dated point(s) · ' + (wcpmStats.ready ? (wcpmStats.label + ' (' + (wcpmStats.slopePerWeek >= 0 ? '+' : '') + wcpmStats.slopePerWeek + ' WCPM/wk)') : wcpmStats.label)));
        trendWrap.appendChild(wcpmCard);
      }
      host.appendChild(trendWrap);

      var drawerCbmChips = formatCbmChipsList(st);
      var drawerOralTxt = formatOralSummary(st, true);
      var hasLitStrands = Array.isArray(st.literacyStrands) && st.literacyStrands.length > 0;
      if (drawerOralTxt || drawerCbmChips.length || hasLitStrands) {
        var cbmBox = el('div', 'dc-drawer-cbm');
        cbmBox.setAttribute('data-dc-cbm-snapshot', 'true');
        cbmBox.appendChild(el('strong', '', 'Literacy Fluency & CBM Snapshot'));
        var chipRow = el('div', 'dc-drawer-cbm-chips');
        if (drawerOralTxt) chipRow.appendChild(el('span', 'dc-badge dc-badge-track', 'ORF: ' + drawerOralTxt));
        drawerCbmChips.forEach(function (lbl) {
          chipRow.appendChild(el('span', 'dc-badge dc-badge-met', lbl));
        });
        if (st.literacyZone) {
          var zoneLbl = st.literacyZone === 'sec' ? 'Grades 6–12' : (st.literacyZone === 'elem' ? 'Elementary' : st.literacyZone);
          chipRow.appendChild(el('span', 'dc-badge dc-badge-track', 'Zone: ' + zoneLbl));
        }
        if (hasLitStrands) {
          chipRow.appendChild(el('span', 'hint', 'Strands: ' + st.literacyStrands.slice(0, 4).join(', ')));
        }
        cbmBox.appendChild(chipRow);
        host.appendChild(cbmBox);
      }

      var writingSamples = Array.isArray(st.writingSamples) ? st.writingSamples : [];
      if (writingSamples.length) {
        var wBox = el('div', 'dc-drawer-writing');
        wBox.setAttribute('data-dc-writing-samples', 'true');
        wBox.appendChild(el('strong', '', 'Student Writing & Vocabulary Samples (' + writingSamples.length + ')'));
        writingSamples.slice(0, 6).forEach(function (sample) {
          var itemDiv = el('div', 'dc-drawer-writing-item');
          itemDiv.setAttribute('data-writing-activity', sample.activity || '');
          var headParts = [sample.activityLabel || sample.title || sample.activity || 'Writing Sample'];
          if (sample.date) headParts.push(sample.date);
          itemDiv.appendChild(el('div', 'dc-drawer-writing-meta', headParts.join(' · ')));
          if (sample.prompt) {
            itemDiv.appendChild(el('div', 'hint', 'Prompt: ' + sample.prompt));
          }
          itemDiv.appendChild(el('p', 'dc-drawer-writing-text', sample.text || ''));
          wBox.appendChild(itemDiv);
        });
        host.appendChild(wBox);
      }

      var activeAlerts = Array.isArray(st.needsTeacherAlerts) ? st.needsTeacherAlerts : [];
      if (activeAlerts.length) {
        var alBox = el('div', 'dc-drawer-alerts');
        alBox.setAttribute('data-dc-drawer-alerts', 'true');
        alBox.appendChild(el('strong', '', 'Active 5-Minute DI Alerts (' + activeAlerts.length + ')'));
        activeAlerts.forEach(function (al) {
          var alRow = el('div', 'dc-drawer-alert-row');
          alRow.setAttribute('data-drawer-alert', al.id || '');
          var alDom = (al.domain === 'math' || /^(?:math_|di-math-s)/i.test(String(al.id || '')) || isMathSt) ? 'math' : 'reading';
          var alStep = Number(al.step) || safeCurStep || 1;
          var alSkill = al.skillName || al.skillCode || ('Step ' + alStep);
          alRow.appendChild(el('p', '', (alDom === 'math' ? 'Math ' : 'Reading ') + 'Step ' + alStep + ' — ' + alSkill));
          var alActs = el('div', 'dc-actions');
          var toggleBtn = el('button', 'dc-btn', 'Mark Retaught & Clear');
          toggleBtn.type = 'button';
          toggleBtn.setAttribute('aria-expanded', 'false');
          toggleBtn.setAttribute('data-drawer-checkin-toggle', al.id || '');
          var ci = buildInlineCheckInStrip({
            groupId: al.id || ('step' + alStep + ':' + alSkill),
            step: alStep,
            skillName: alSkill,
            domain: alDom,
            onSave: function (chkRec) {
              applyTeacherOverrideAction(st.code, {
                action: 'mark_retaught',
                alertId: al.id,
                step: alStep,
                domain: alDom === 'math' ? 'math' : 'reading',
                teacherCheck: chkRec,
              });
            },
            onCancel: function () {
              toggleBtn.setAttribute('aria-expanded', 'false');
            },
          });
          toggleBtn.addEventListener('click', function () {
            var nextOpen = ci.strip.hidden;
            ci.strip.hidden = !nextOpen;
            toggleBtn.setAttribute('aria-expanded', nextOpen ? 'true' : 'false');
            if (nextOpen) ci.focusFirst();
          });
          alActs.appendChild(toggleBtn);
          alRow.appendChild(alActs);
          alRow.appendChild(ci.strip);
          alBox.appendChild(alRow);
        });
        host.appendChild(alBox);
      }

      var rtiChecks = Array.isArray(mergedChecks) ? mergedChecks.slice(0, 12) : [];
      if (rtiChecks.length) {
        var rtiBox = el('div', 'dc-rti-history');
        rtiBox.setAttribute('data-dc-rti-history', 'true');
        rtiBox.appendChild(el('strong', '', '30-Second RTI Check-In History (' + rtiChecks.length + ')'));
        var rtiUl = el('ul', 'dc-rti-list');
        rtiChecks.forEach(function (chk) {
          var li = el('li');
          var parts = [
            chk.date || 'Logged',
            (chk.domain === 'math' ? 'Math ' : 'Reading ') + 'Step ' + (chk.step || safeCurStep || 1),
            chk.skillName || 'Skill check-in',
            formatCheckObservation(chk.observation),
          ];
          if (chk.note) parts.push('Note: ' + chk.note);
          if (chk.nextRecheckDate) parts.push('Recheck: ' + chk.nextRecheckDate);
          li.textContent = parts.join(' · ');
          rtiUl.appendChild(li);
        });
        rtiBox.appendChild(rtiUl);
        host.appendChild(rtiBox);
      }

      var stemLabsList = Array.isArray(st.stemLabs) ? st.stemLabs.slice(0, 12) : [];
      if (stemLabsList.length) {
        var stemBox = el('div', 'dc-drawer-writing');
        stemBox.setAttribute('data-dc-stem-labs', 'true');
        stemBox.appendChild(el('strong', '', 'Standalone STEM Labs & CER Evidence (' + stemLabsList.length + ')'));
        stemLabsList.forEach(function (lab) {
          if (!lab || typeof lab !== 'object') return;
          var card = el('div', 'dc-writing-sample-item');
          card.setAttribute('data-dc-stem-lab-id', cleanSingleLine(lab.toolId || 'stem', 32));
          var metaParts = [cleanSingleLine(lab.toolTitle || lab.toolId || 'STEM Lab', 64)];
          if (lab.milestonesTotal > 0) {
            metaParts.push((Number(lab.milestonesDone) || 0) + '/' + Number(lab.milestonesTotal) + ' milestones');
          }
          if (lab.summary) metaParts.push(cleanSingleLine(lab.summary, 120));
          card.appendChild(el('p', 'dc-writing-sample-meta', metaParts.join(' · ')));
          if (lab.cer && typeof lab.cer === 'object') {
            var cerClaim = cleanSingleLine(lab.cer.claim || '', 300);
            var cerEvidence = cleanSingleLine(lab.cer.evidence || '', 400);
            var cerReasoning = cleanSingleLine(lab.cer.reasoning || '', 400);
            if (cerClaim) card.appendChild(el('p', 'dc-writing-sample-text', 'Claim: ' + cerClaim));
            if (cerEvidence) card.appendChild(el('p', 'dc-writing-sample-text', 'Evidence: ' + cerEvidence));
            if (cerReasoning) card.appendChild(el('p', 'dc-writing-sample-text', 'Reasoning: ' + cerReasoning));
          }
          stemBox.appendChild(card);
        });
        host.appendChild(stemBox);
      }

      var targetPathwayPage = isMathSt ? 'packets-math-pathway.html' : 'packets-pathway.html';
      var actions = el('div', 'dc-actions');
      var liteTokenDrawer = extractLiteTurnInToken($('dc-qr-mailbox-link') ? $('dc-qr-mailbox-link').value : '');
      if (isDay1Unplaced) {
        if (isCombinedSt) {
          var rUnpLaunch = isStudentUnplacedForDomain(st, false);
          var mUnpLaunch = isStudentUnplacedForDomain(st, true);
          var rPlaceA = el('a', 'dc-btn dc-btn-primary', rUnpLaunch ? 'Launch Day-1 Quick Placement' : ('Reading Pathway (Step ' + st.readingStep + ')'));
          rPlaceA.href = buildStudentLaunchUrl(st, null, liteTokenDrawer, false);
          actions.appendChild(rPlaceA);
          var mPlaceA = el('a', 'dc-btn dc-btn-primary', mUnpLaunch ? 'Launch Day-1 Quick Placement (Math)' : ('Math Pathway (Step ' + st.mathStep + ')'));
          mPlaceA.href = buildStudentLaunchUrl(st, null, liteTokenDrawer, true);
          actions.appendChild(mPlaceA);
        } else {
          var placeA = el('a', 'dc-btn dc-btn-primary', 'Launch Day-1 Quick Placement');
          placeA.href = buildStudentLaunchUrl(st, null, liteTokenDrawer, isMathSt);
          actions.appendChild(placeA);
        }
        host.appendChild(el('p', 'hint', 'Milestone Certificates and Family Progress Notes unlock once Day-1 Quick Placement or a starting step override is saved.'));
      } else {
        if (isCombinedSt) {
          var rUnpComb = isStudentUnplacedForDomain(st, false);
          var mUnpComb = isStudentUnplacedForDomain(st, true);
          var rStepDisp = rUnpComb ? null : Number(st.readingStep || safeCurStep || 1);
          var mStepDisp = mUnpComb ? null : Number(st.mathStep || safeCurStep || 1);
          var rPwA = el('a', 'dc-btn dc-btn-primary', rUnpComb ? 'Launch Day-1 Quick Placement (Reading)' : ('Reading Pathway (Step ' + rStepDisp + ')'));
          rPwA.href = rUnpComb
            ? buildStudentLaunchUrl(st, null, liteTokenDrawer, false)
            : ('packets-pathway.html#step=' + rStepDisp + '&student=' + encodeURIComponent(st.code) + '&zen=0');
          actions.appendChild(rPwA);
          var mPwA = el('a', 'dc-btn dc-btn-primary', mUnpComb ? 'Launch Day-1 Quick Placement (Math)' : ('Math Pathway (Step ' + mStepDisp + ')'));
          mPwA.href = mUnpComb
            ? buildStudentLaunchUrl(st, null, liteTokenDrawer, true)
            : ('packets-math-pathway.html#step=' + mStepDisp + '&student=' + encodeURIComponent(st.code) + '&zen=0');
          actions.appendChild(mPwA);
        } else {
          var pwA = el('a', 'dc-btn dc-btn-primary', (isMathSt ? 'Launch Math Pathway (Step ' : 'Launch Student Pathway (Step ') + safeCurStep + ')');
          pwA.href = targetPathwayPage + '#step=' + safeCurStep + '&student=' + encodeURIComponent(st.code) + '&zen=0';
          actions.appendChild(pwA);
        }
        var certA = el('a', 'dc-btn', 'Print Milestone Certificate');
        certA.href = targetPathwayPage + '#step=' + safeCurStep + '&student=' + encodeURIComponent(st.code) + '&zen=0&print=cert';
        actions.appendChild(certA);
        var certBtnLabel = isMathSt
          ? 'Download Math Certificate (.html)'
          : (isCombinedSt ? 'Download Reading & Math Certificate (.html)' : 'Download Reading Certificate (.html)');
        var certDlBtn = el('button', 'dc-btn', certBtnLabel);
        certDlBtn.type = 'button';
        certDlBtn.id = 'dc-detail-certificate';
        certDlBtn.addEventListener('click', function () {
          var lang = normalizeNoteLang($('dc-note-lang') && $('dc-note-lang').value);
          var activeCls = state.dataset && state.dataset.classDashboards ? state.dataset.classDashboards[state.activeClassId] : null;
          var html = buildMilestoneCertificatesDocument([st], {
            lang: lang,
            domain: st.domain || (activeCls && activeCls.domain) || 'reading',
            className: (activeCls && activeCls.classInfo && activeCls.classInfo.name) || '',
          });
          var filePrefix = isMathSt ? 'math-certificate-' : (isCombinedSt ? 'milestone-certificate-' : 'reading-certificate-');
          downloadBlob(filePrefix + String(st.code || 'learner').replace(/[^a-z0-9_-]/gi, '-') + '-' + lang + '.html', html, 'text/html;charset=utf-8');
        });
        actions.appendChild(certDlBtn);
        var famA = el('a', 'dc-btn', 'Print Bilingual Family Note');
        var drawerLangInit = ($('dc-note-lang') && $('dc-note-lang').value) ? String($('dc-note-lang').value).trim().toLowerCase() : 'en';
        famA.href = targetPathwayPage + '#step=' + safeCurStep + '&student=' + encodeURIComponent(st.code) + '&zen=0&print=family&lang=' + encodeURIComponent(drawerLangInit);
        actions.appendChild(famA);
        var careBtn = el('button', 'dc-btn', 'Download 1-Page Caregiver Summary (.html)');
        careBtn.type = 'button';
        careBtn.id = 'dc-detail-family-note';
        careBtn.addEventListener('click', function () {
          var rawLang = ($('dc-note-lang') && $('dc-note-lang').value) ? String($('dc-note-lang').value).trim().toLowerCase() : 'en';
          var i18n = CAREGIVER_I18N[normalizeNoteLang(rawLang)];
          var signedSlope = (stepStats.slopePerWeek >= 0 ? '+' : '') + stepStats.slopePerWeek;
          var trendFn = isCombinedSt
            ? (i18n.combinedTrendReady || i18n.trendReady)
            : (isMathSt ? (i18n.mathTrendReady || i18n.trendReady) : i18n.trendReady);
          var trendLine = stepStats.ready ? trendFn(signedSlope, stepStats.label) : i18n.trendBuilding;
          var html = buildCaregiverNotesDocument([st], { lang: rawLang, trendByCode: Object.fromEntries([[st.code, trendLine]]) });
          downloadBlob('caregiver-note-' + String(st.code || 'learner').replace(/[^a-z0-9_-]/gi, '-') + '-' + rawLang + '.html', html, 'text/html;charset=utf-8');
        });
        actions.appendChild(careBtn);
      }
      var iepBtn = el('button', 'dc-btn', '1-Page IEP / MTSS Progress Brief (.html)');
      iepBtn.type = 'button';
      iepBtn.id = 'dc-detail-iep-brief';
      iepBtn.addEventListener('click', function () {
        var activeCls = state.dataset && state.dataset.classDashboards ? state.dataset.classDashboards[state.activeClassId] : null;
        var html = buildStudentIepBriefHtml(st, {
          domain: st.domain || (activeCls && activeCls.domain) || 'reading',
          className: (activeCls && activeCls.classInfo && activeCls.classInfo.name) || '',
          skillGroups: (activeCls && activeCls.skillGroups) || [],
          teacherChecks: mergedChecks,
          paceWeeks: paceWeeks,
          stepStats: stepStats,
          wcpmStats: typeof wcpmStats !== 'undefined' ? wcpmStats : null,
          mathMasteryStats: typeof mStats !== 'undefined' ? mStats : null,
          sixWeekMinutes: series,
          sixWeekSteps: stepSeries,
          sixWeekWcpm: wcpmSeries,
          sixWeekMasteryPct: mathMasterySeries,
        });
        downloadBlob('iep-mtss-brief-' + String(st.code || 'learner').replace(/[^a-z0-9_-]/gi, '-') + '.html', html, 'text/html;charset=utf-8');
      });
      actions.appendChild(iepBtn);
      var checkA = el('a', 'dc-btn', isMathSt ? 'Launch Math Intervention Studio' : '1-Min Oral Reading Check');
      checkA.href = isMathSt ? 'packets-math-studio.html' : 'packets-literacy-cbm.html';
      actions.appendChild(checkA);
      var closeBtn = el('button', 'dc-btn', 'Close Deep-Dive');
      closeBtn.type = 'button';
      closeBtn.addEventListener('click', function () {
        host.hidden = true;
        document.querySelectorAll('#dc-student-tbody tr.is-active-row').forEach(function (r) { r.classList.remove('is-active-row'); });
      });
      actions.appendChild(closeBtn);
      host.appendChild(actions);
      document.querySelectorAll('#dc-student-tbody tr').forEach(function (r) {
        r.classList.toggle('is-active-row', r.getAttribute('data-student-row') === st.code);
      });
      if (typeof host.scrollIntoView === 'function') {
        try { host.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch (_) {}
      }
    }

    function isMathSkillGroup(g, clsDash) {
      if (!g) return false;
      if (g.domain === 'math') return true;
      if (g.domain === 'reading') return false;
      return /^(?:math_|di-math-s)/i.test(String(g.id || ''))
        || String(g.skillBuilderHref || '').indexOf('packets-math-pathway') >= 0
        || (clsDash && clsDash.domain === 'math');
    }

    function renderTodaysActionPlan(clsDash) {
      var host = $('dc-action-plan');
      if (!host) return;
      clear(host);
      if (!clsDash) {
        host.hidden = true;
        return;
      }
      host.hidden = Boolean(state.activeTab && state.activeTab !== 'class');
      var dMode = state.domainFilter || 'all';
      var rawStudents = Array.isArray(clsDash.students) ? clsDash.students : [];
      var scopedStudents = dMode === 'all' ? rawStudents : rawStudents.filter(function (st) {
        var stDom = st.domain || clsDash.domain || 'reading';
        return stDom === 'combined' || stDom === dMode;
      });
      var rawGroups = Array.isArray(clsDash.skillGroups) ? clsDash.skillGroups : [];
      var scopedGroups = dMode === 'all' ? rawGroups : rawGroups.filter(function (g) {
        return (isMathSkillGroup(g, clsDash) ? 'math' : 'reading') === dMode;
      });
      var needMinStudents = scopedStudents.filter(function (st) { return st.usageStatus === 'needs_minutes'; });
      var readyCertStudents = scopedStudents.filter(function (st) { return deriveStepsGained(st) > 0; });

      var head = el('div', 'dc-action-plan-head');
      var clsName = (clsDash.classInfo && clsDash.classInfo.name) || clsDash.name || 'Classroom';
      head.appendChild(el('h2', '', 'Today’s Action Plan — ' + clsName));
      head.appendChild(el('p', 'hint', 'Three quick morning priorities (pseudonymous codes only).'));
      if (scopedStudents.length) {
        var headActs = el('div', 'dc-actions dc-no-print');
        var parentQrActBtn = el('button', 'dc-btn', 'Download Parent/Caregiver Take-Home QR Sheet (.html)');
        parentQrActBtn.type = 'button';
        parentQrActBtn.id = 'dc-action-parent-qr-sheet';
        parentQrActBtn.addEventListener('click', downloadParentQrTakeHomeSheet);
        headActs.appendChild(parentQrActBtn);
        head.appendChild(headActs);
      }
      host.appendChild(head);

      var pillars = el('div', 'dc-action-pillars');

      // Pillar 1: Teach Today (5-Min Small Groups)
      var pTeach = el('div', 'dc-action-pillar');
      pTeach.setAttribute('data-action-pillar', 'teach');
      pTeach.appendChild(el('h3', '', '1. Teach Today (5-Min Small Groups)'));
      var teachStuSet = Object.create(null);
      scopedGroups.forEach(function (g) {
        (g.students || []).forEach(function (s) { if (s && s.code) teachStuSet[s.code] = true; });
      });
      var teachStuCount = Object.keys(teachStuSet).length;
      pTeach.appendChild(el('p', 'dc-action-pillar-metric', scopedGroups.length
        ? (scopedGroups.length + (scopedGroups.length === 1 ? ' skill group' : ' skill groups') + ' (' + teachStuCount + (teachStuCount === 1 ? ' learner' : ' learners') + ')')
        : 'All caught up — 0 groups waiting'));
      if (scopedGroups.length) {
        var tUl = el('ul', 'dc-action-pillar-list');
        scopedGroups.slice(0, 3).forEach(function (g) {
          var domTag = isMathSkillGroup(g, clsDash) ? 'Math ' : 'Reading ';
          var who = (g.students || []).map(function (s) { return s.displayAlias || s.code; }).slice(0, 4).join(', ');
          tUl.appendChild(el('li', '', domTag + 'Step ' + g.step + ' (' + (g.skillName || 'Skill') + '): ' + who));
        });
        pTeach.appendChild(tUl);
        var tActs = el('div', 'dc-actions dc-no-print');
        var topGroup = scopedGroups[0];
        if (topGroup) {
          var topIsMath = isMathSkillGroup(topGroup, clsDash);
          var topStep = Math.max(1, Math.min(topIsMath ? 17 : 16, Math.round(Number(topGroup.step) || 1)));
          var topCount = (topGroup.students && topGroup.students.length) || topGroup.studentCount || 0;
          var topBaseHref = topGroup.diStudioHref
            || (topIsMath ? mathDiStudioForStep(topStep).href : diLinkForStep(topStep, topGroup.words, topGroup.students).href);
          var topDiLink = el(
            'a',
            'dc-btn dc-btn-primary dc-action-top-di',
            'Start Top Group Live DI (Step ' + topStep + ' — ' + topCount + (topCount === 1 ? ' learner' : ' learners') + ')'
          );
          topDiLink.id = 'dc-action-top-group-di';
          topDiLink.setAttribute('data-action-top-di', topGroup.id || '');
          topDiLink.href = appendDiHandoffHash(topBaseHref, {
            learners: topGroup.students,
            words: topGroup.words,
            problems: (Array.isArray(topGroup.problems) && topGroup.problems.length) ? topGroup.problems : (topIsMath ? topGroup.words : []),
            isMath: topIsMath,
            step: topStep,
            from: 'console',
          });
          tActs.appendChild(topDiLink);
        }
        var pktBtn = el('button', 'dc-btn', 'Download Today’s 5-Min Lesson Packet (.html)');
        pktBtn.type = 'button';
        pktBtn.id = 'dc-action-reteach-packet';
        pktBtn.addEventListener('click', function () {
          var html = buildSmallGroupReteachHtml(clsDash, scopedGroups);
          if (html) {
            downloadBlob('todays-5min-lesson-packet-' + String((clsDash.classInfo && clsDash.classInfo.id) || state.activeClassId || 'class').replace(/[^a-z0-9_-]/gi, '-') + '.html', html, 'text/html;charset=utf-8');
          }
        });
        tActs.appendChild(pktBtn);
        var wpAll = el('a', 'dc-btn', 'Open All Groups in Weekly Planner');
        wpAll.id = 'dc-action-week-planner';
        wpAll.href = buildAllGroupsWeekPlannerHref(clsDash, scopedGroups);
        tActs.appendChild(wpAll);
        var lbAll = el('a', 'dc-btn', 'Run Timed Lesson Block');
        lbAll.id = 'dc-action-lesson-block';
        lbAll.href = buildLessonBlockHref(clsName + ' — 5-Min DI', scopedGroups, clsDash);
        tActs.appendChild(lbAll);
        pTeach.appendChild(tActs);
      } else {
        pTeach.appendChild(el('p', 'hint', 'No learners are currently paused for a 5-minute teacher lesson.'));
      }
      pillars.appendChild(pTeach);

      // Pillar 2: Boost Weekly Minutes
      var pMin = el('div', 'dc-action-pillar');
      pMin.setAttribute('data-action-pillar', 'minutes');
      pMin.appendChild(el('h3', '', '2. Boost Weekly Minutes'));
      pMin.appendChild(el('p', 'dc-action-pillar-metric', needMinStudents.length
        ? (needMinStudents.length + (needMinStudents.length === 1 ? ' learner' : ' learners') + ' behind weekly target')
        : 'All learners on pace for weekly minutes'));
      if (needMinStudents.length) {
        var mUl = el('ul', 'dc-action-pillar-list');
        needMinStudents.slice(0, 4).forEach(function (st) {
          mUl.appendChild(el('li', '', (st.displayAlias || st.code) + ' — ' + Number(st.weeklyMinutes || 0) + ' of ' + Number(st.weeklyGoalMin || 45) + ' min'));
        });
        pMin.appendChild(mUl);
        var mActs = el('div', 'dc-actions dc-no-print');
        var fltBtn = el('button', 'dc-btn', 'Filter to Needs Minutes');
        fltBtn.type = 'button';
        fltBtn.id = 'dc-action-filter-minutes';
        fltBtn.addEventListener('click', function () {
          setRosterFilter('minutes');
          var tbl = $('dc-student-table');
          if (tbl && typeof tbl.scrollIntoView === 'function') {
            try { tbl.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch (_) {}
          }
        });
        mActs.appendChild(fltBtn);
        var copyMinBtn = el('button', 'dc-btn', 'Copy Reminder Codenames');
        copyMinBtn.type = 'button';
        copyMinBtn.id = 'dc-action-copy-minutes';
        copyMinBtn.addEventListener('click', function () {
          var txt = needMinStudents.map(function (st) {
            return (st.displayAlias || st.code) + ' (' + Number(st.weeklyMinutes || 0) + '/' + Number(st.weeklyGoalMin || 45) + ' min)';
          }).join(', ');
          copyMinBtn.setAttribute('data-copied-minutes', txt);
          copyTextWithFallback(txt, function () {
            copyMinBtn.textContent = 'Copied ' + needMinStudents.length + ' codename' + (needMinStudents.length === 1 ? '' : 's');
          }, function () {
            copyMinBtn.textContent = 'List ready (' + needMinStudents.length + ')';
          });
        });
        mActs.appendChild(copyMinBtn);
        pMin.appendChild(mActs);
      } else {
        pMin.appendChild(el('p', 'hint', 'Every learner in view is on track or has met this week’s minutes goal.'));
      }
      pillars.appendChild(pMin);

      // Pillar 3: Celebrate Milestones
      var pCel = el('div', 'dc-action-pillar');
      pCel.setAttribute('data-action-pillar', 'celebrate');
      pCel.appendChild(el('h3', '', '3. Celebrate Milestones'));
      pCel.appendChild(el('p', 'dc-action-pillar-metric', readyCertStudents.length
        ? (readyCertStudents.length + (readyCertStudents.length === 1 ? ' certificate' : ' certificates') + ' ready to print')
        : 'No new step certificates yet this cycle'));
      if (readyCertStudents.length) {
        var cUl = el('ul', 'dc-action-pillar-list');
        readyCertStudents.slice(0, 4).forEach(function (st) {
          var stDom = st.domain || clsDash.domain || 'reading';
          var domLbl = stDom === 'math' ? 'Math ' : (stDom === 'combined' ? 'Reading + Math ' : 'Reading ');
          cUl.appendChild(el('li', '', (st.displayAlias || st.code) + ' — ' + domLbl + 'Step ' + st.currentStep + ' (+' + deriveStepsGained(st) + ')'));
        });
        pCel.appendChild(cUl);
        var cActs = el('div', 'dc-actions dc-no-print');
        var allCertBtn = el('button', 'dc-btn dc-btn-primary', 'Download All Ready Certificates (.html)');
        allCertBtn.type = 'button';
        allCertBtn.id = 'dc-action-all-certs';
        allCertBtn.addEventListener('click', function () {
          var lang = normalizeNoteLang($('dc-note-lang') && $('dc-note-lang').value);
          var html = buildMilestoneCertificatesDocument(readyCertStudents, {
            lang: lang,
            domain: dMode !== 'all' ? dMode : (clsDash.domain || 'reading'),
            className: clsName,
          });
          downloadBlob('milestone-certificates-' + String((clsDash.classInfo && clsDash.classInfo.id) || state.activeClassId || 'class').replace(/[^a-z0-9_-]/gi, '-') + '-' + lang + '.html', html, 'text/html;charset=utf-8');
        });
        cActs.appendChild(allCertBtn);
        pCel.appendChild(cActs);
      } else {
        pCel.appendChild(el('p', 'hint', 'When learners advance a step, printable milestone certificates appear here in one click.'));
      }
      pillars.appendChild(pCel);

      host.appendChild(pillars);
    }

    function renderKpis() {
      var host = $('dc-kpi-row');
      if (!host) return;
      clear(host);
      var dMode = state.domainFilter || 'all';
      var rawStudents = (clsDash && Array.isArray(clsDash.students)) ? clsDash.students : [];
      var rawGroups = (clsDash && Array.isArray(clsDash.skillGroups)) ? clsDash.skillGroups : [];
      var scopedStudents = dMode === 'all' ? rawStudents : rawStudents.filter(function (st) {
        if (dMode === 'typing') return Boolean(st.hasTyping || st.typingSummary || st.domain === 'typing');
        var stDom = st.domain || (clsDash && clsDash.domain) || 'reading';
        return stDom === 'combined' || stDom === dMode;
      });
      var scopedGroups = dMode === 'all' ? rawGroups : (dMode === 'typing' ? [] : rawGroups.filter(function (g) {
        var gDom = isMathSkillGroup(g, clsDash) ? 'math' : 'reading';
        return gDom === dMode;
      }));
      var grpCount = scopedGroups.length;
      var clsMet = dMode === 'all' && clsDash && clsDash.usageSummary
        ? clsDash.usageSummary.met
        : scopedStudents.filter(function (s) { return s.usageStatus === 'met'; }).length;
      var clsTotal = dMode === 'all' && clsDash ? (clsDash.studentCount || scopedStudents.length) : scopedStudents.length;
      var clsMetPct = clsTotal ? Math.round((clsMet / clsTotal) * 100) : 0;
      var domainTag = dMode === 'typing' ? ' · Typing' : (dMode === 'math' ? ' · Math' : (dMode === 'reading' ? ' · Reading' : ''));
      var kpis = [
        ['District Learners', String((distBoard && distBoard.studentCount) || clsTotal)],
        ['Class Goal Met' + domainTag + ' (' + clsMet + '/' + clsTotal + ')', String(clsMetPct) + '%'],
        ['Skill-Grouped 5-Min DI' + domainTag, grpCount === 1 ? '1 group' : (String(grpCount) + ' groups')],
        ['Schools Connected', String((distBoard && distBoard.schoolCount) || 1)],
      ];
      kpis.forEach(function (pair) {
        var box = el('div', 'dc-kpi');
        box.appendChild(el('div', 'dc-kpi-label', pair[0]));
        box.appendChild(el('div', 'dc-kpi-val', pair[1]));
        host.appendChild(box);
      });
    }

    function renderClassPanel(clsDash) {
      var grpHost = $('dc-skill-groups');
      var tbody = $('dc-student-tbody');
      if (!grpHost || !tbody) return;
      clear(grpHost);
      clear(tbody);
      state.lastFilteredStudents = [];
      if (!clsDash) return;

      var dModeTop = state.domainFilter || 'all';
      var effClassDom = (dModeTop === 'reading' || dModeTop === 'math' || dModeTop === 'typing') ? dModeTop : (clsDash.domain || 'reading');
      var diHintEl = $('dc-di-queue-hint');
      if (diHintEl) {
        diHintEl.textContent = effClassDom === 'typing'
          ? 'Accessible keyboarding tracks WPM, accuracy, mastery tier (1–7), trouble keys, and IDEA/motor accommodations without ads or racing.'
          : (effClassDom === 'math'
            ? 'Students flagged by the Guided Math Pathway anti-frustration rule (2 missed CRA scaffold cycles) are automatically grouped by shared skill for targeted 5-minute small-group instruction.'
            : (effClassDom === 'combined'
              ? 'Students flagged by the Guided Reading or Guided Math Pathway anti-frustration rule are automatically grouped by shared skill for targeted 5-minute small-group instruction.'
              : 'Students flagged by the Guided Reading Pathway anti-frustration rule (2 missed mini-lesson cycles) are automatically grouped by shared skill for targeted 5-minute small-group instruction.'));
      }
      var rosterHintEl = $('dc-roster-hint');
      if (rosterHintEl) {
        rosterHintEl.textContent = effClassDom === 'typing'
          ? 'Accessible Typing Practice: latest & best WPM, accuracy %, mastery tier (1–7), active minutes, trouble keys, and accommodations used.'
          : (effClassDom === 'math'
            ? 'Weekly active minutes (idle-paused), current K–12 CRA step (Steps 1–10 Core, Steps 11–13 Bridge & Steps 14–17 Secondary), first-try rate, RTI check-ins, and teacher overrides.'
            : (effClassDom === 'combined'
              ? 'Weekly active minutes (idle-paused), Reading (Steps 1–16) & Math (Steps 1–17) milestones, first-try rate, oral WCPM / RTI check-ins, and teacher overrides.'
              : 'Weekly active minutes (idle-paused), current K–12 step (Steps 1–10 Core & Steps 11–16 PowerUp), first-try rate, oral WCPM, and teacher overrides.'));
      }
      var oralHdrEl = $('dc-col-oral-header');
      if (oralHdrEl) {
        oralHdrEl.textContent = effClassDom === 'typing'
          ? 'Typing WPM · Acc · Supports'
          : (effClassDom === 'math'
            ? 'RTI Check-Ins'
            : (effClassDom === 'combined' ? 'WCPM / Check-Ins' : 'Oral WCPM'));
      }
      var allGroups = Array.isArray(clsDash.skillGroups) ? clsDash.skillGroups : [];
      var typingGroups = buildTypingSkillGroups(clsDash);
      var groups = dModeTop === 'typing'
        ? typingGroups
        : (dModeTop === 'all'
          ? allGroups.concat(typingGroups)
          : allGroups.filter(function (g) {
              var gDom = isMathSkillGroup(g, clsDash) ? 'math' : 'reading';
              return gDom === dModeTop;
            }));
      if (!groups.length) {
        grpHost.appendChild(el('p', 'hint', dModeTop === 'all'
          ? 'No active 5-minute teacher check-in flags in this class right now.'
          : ('No active 5-minute ' + dModeTop + ' check-in flags in this class right now.')));
      } else {
        var sheetBar = el('div', 'dc-actions dc-no-print');
        var sheetBtn = el('button', 'dc-btn', 'Download 1-Page Small-Group Reteach Sheet (.html)');
        sheetBtn.type = 'button';
        sheetBtn.id = 'dc-print-reteach-sheet';
        sheetBtn.addEventListener('click', function () {
          var html = buildSmallGroupReteachHtml(clsDash, groups);
          if (html) {
            downloadBlob('small-group-reteach-' + String(clsDash.id || 'class').replace(/[^a-z0-9_-]/gi, '-') + '.html', html, 'text/html;charset=utf-8');
          }
        });
        sheetBar.appendChild(sheetBtn);
        var copyBtn = el('button', 'dc-btn', 'Copy 5-Min DI Summary');
        copyBtn.type = 'button';
        copyBtn.id = 'dc-copy-di-summary';
        copyBtn.addEventListener('click', function () {
          var lines = ['5-Min Small-Group DI Queue — ' + (clsDash.name || 'Class')];
          groups.forEach(function (g) {
            var who = g.students.map(function (x) { return x.displayAlias || x.code; }).join(', ');
            var wPart = (g.words && g.words.length) ? (' · Words: ' + g.words.join(', ')) : '';
            lines.push('- Step ' + g.step + ' — ' + g.skillName + ': ' + who + wPart);
          });
          var txt = lines.join('\n');
          if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
            Promise.resolve(navigator.clipboard.writeText(txt)).then(function () {
              copyBtn.textContent = 'Copied ' + groups.length + (groups.length === 1 ? ' group!' : ' groups!');
              setInlineActionStatus(copyBtn, 'Copied ' + groups.length + (groups.length === 1 ? ' DI group.' : ' DI groups.'));
            }).catch(function () {
              copyBtn.textContent = 'Clipboard unavailable';
              setInlineActionStatus(copyBtn, 'Clipboard unavailable.');
            });
          } else {
            copyBtn.setAttribute('data-copied-summary', txt);
            copyBtn.textContent = 'Summary ready (' + groups.length + ')';
            setInlineActionStatus(copyBtn, 'DI summary ready (' + groups.length + ').');
          }
        });
        sheetBar.appendChild(copyBtn);
        grpHost.appendChild(sheetBar);
        groups.forEach(function (g) {
          var card = el('div', 'dc-group-card');
          card.setAttribute('data-skill-group', g.id);
          var names = g.students.map(function (x) { return x.displayAlias || x.code; }).join(', ');
          var isTypingGrp = g.domain === 'typing';
          card.appendChild(el('strong', '', (isTypingGrp ? ('Typing · ' + g.skillName) : ('Step ' + g.step + ' — ' + g.skillName)) + ' (' + g.students.length + ' ' + (g.students.length === 1 ? 'learner' : 'learners') + ')'));
          var isMathGrp = !isTypingGrp && isMathSkillGroup(g, clsDash);
          var focusLbl = isTypingGrp ? ' · Slow keys: ' : (isMathGrp ? ' · Focus problems: ' : ' · Focus words: ');
          card.appendChild(el('p', '', 'Learners: ' + names + (g.words && g.words.length ? (focusLbl + g.words.join(', ')) : '')));
          if (isTypingGrp) {
            var tpRow = el('div', 'dc-actions');
            var tpAssignA = el('a', 'dc-btn dc-btn-primary', g.diStudioLabel || 'Assign Focused Typing Practice');
            tpAssignA.href = g.diStudioHref || 'packets-typing.html#zen=1';
            tpRow.appendChild(tpAssignA);
            card.appendChild(tpRow);
            grpHost.appendChild(card);
            return;
          }
          if (Array.isArray(g.evidenceItems) && g.evidenceItems.length) {
            var ev0 = g.evidenceItems[0];
            var evBits = [];
            if (ev0.misconceptionLabel) evBits.push(ev0.misconceptionLabel);
            if (ev0.firstResponse && ev0.expectedResponse) {
              evBits.push(ev0.code + ': answered "' + ev0.firstResponse + '" for "' + ev0.expectedResponse + '"');
            } else if (ev0.misconceptionNote) {
              evBits.push(ev0.misconceptionNote);
            }
            if (evBits.length) {
              card.appendChild(el('p', 'dc-evidence-pill', 'Observed contrast: ' + evBits.join(' — ')));
            }
          }
          if (Array.isArray(g.l1Notes) && g.l1Notes.length) {
            card.appendChild(el('p', 'dc-l1-pill', 'L1 Phonological Transfer Note: ' + g.l1Notes[0] + ' (try 3-min contrastive listening first)'));
          }
          var row = el('div', 'dc-actions');
          var stepNumInt = Number(g.step) || 1;
          var groupFocusProblems = (Array.isArray(g.problems) && g.problems.length) ? g.problems : (isMathGrp ? (g.words || []) : []);
          var diA = el('a', 'dc-btn dc-btn-primary', g.diStudioLabel || 'Launch 5-min Small-Group DI');
          diA.href = appendDiHandoffHash(
            g.diStudioHref || (isMathGrp ? mathDiStudioForStep(stepNumInt).href : diLinkForStep(stepNumInt, g.words, g.students).href),
            {
              learners: g.students,
              words: g.words,
              problems: groupFocusProblems,
              isMath: isMathGrp,
              step: stepNumInt,
              from: 'console',
            }
          );
          row.appendChild(diA);
          var lbA = el('a', 'dc-btn', 'Run 5-Min Timed Lesson Block');
          lbA.href = buildLessonBlockHref('Step ' + g.step + ' — ' + (g.skillName || 'Skill'), [g], clsDash);
          row.appendChild(lbA);
          var sbA = el('a', 'dc-btn', 'Print 1-Page Skill Builder');
          sbA.href = g.skillBuilderHref || ((isMathGrp ? 'packets-math-pathway.html#step=' : 'packets-pathway.html#step=') + g.step + '&builder=1');
          row.appendChild(sbA);
          var wpA = el('a', 'dc-btn', 'Send to Weekly Rotation Planner');
          wpA.href = g.weekPlannerHref || 'packets-week-planner.html';
          row.appendChild(wpA);
          var isSecondaryMathStep = isMathGrp && stepNumInt >= 14 && stepNumInt <= 17;
          var secondaryStrand = (stepNumInt === 14 || stepNumInt === 15) ? 'algebra' : 'geometry';
          var stepManipAct = (function (stNum) {
            var n = Number(stNum) || 1;
            if (n === 2 || n === 4) return 'manip_base_ten';
            if (n === 5 || n === 6 || n === 12) return 'manip_area_model';
            if (n === 7 || n === 8) return 'manip_fraction_bars';
            if (n === 9) return 'manip_clock';
            if (n === 10 || n === 13) return 'manip_balance_scale';
            return 'manip_number_line';
          })(g.step);
          var checkBtnA = el('a', 'dc-btn', isSecondaryMathStep ? 'Open Secondary Math Studio' : (isMathGrp ? 'Open Math Manipulatives' : '1-Min Oral Reading Check'));
          checkBtnA.href = isSecondaryMathStep
            ? appendDiHandoffHash('packets-math-secondary.html#strand=' + secondaryStrand, {
                learners: g.students,
                problems: groupFocusProblems,
                isMath: true,
                step: stepNumInt,
                from: 'console',
              })
            : (isMathGrp ? ('packets-manipulatives.html#activity=' + stepManipAct) : (g.oralCheckHref || 'packets-literacy-cbm.html'));
          row.appendChild(checkBtnA);
          var clearToggleBtn = el('button', 'dc-btn', 'Mark Retaught & Clear');
          clearToggleBtn.type = 'button';
          clearToggleBtn.setAttribute('data-checkin-toggle', g.id);
          clearToggleBtn.setAttribute('aria-expanded', 'false');
          var groupCheckIn = buildInlineCheckInStrip({
            groupId: g.id,
            clearGroupAttr: g.id,
            step: g.step,
            skillName: g.skillName || g.skillCode || ('Step ' + g.step),
            domain: isMathGrp ? 'math' : 'reading',
            onSave: function (chkRec) {
              applyGroupMarkRetaught(g, chkRec);
            },
            onCancel: function () {
              clearToggleBtn.setAttribute('aria-expanded', 'false');
            },
          });
          clearToggleBtn.addEventListener('click', function () {
            var nextOpen = groupCheckIn.strip.hidden;
            groupCheckIn.strip.hidden = !nextOpen;
            clearToggleBtn.setAttribute('aria-expanded', nextOpen ? 'true' : 'false');
            if (nextOpen) groupCheckIn.focusFirst();
          });
          row.appendChild(clearToggleBtn);
          card.appendChild(row);
          card.appendChild(groupCheckIn.strip);
          grpHost.appendChild(card);
        });
      }

      var allStudents = clsDash.students || [];
      var qStr = String(state.rosterQuery || '').trim().toLowerCase();
      var fMode = state.rosterFilter || 'all';
      var dMode = state.domainFilter || 'all';
      var filteredStudents = allStudents.filter(function (st) {
        if (dMode !== 'all') {
          if (dMode === 'typing') {
            if (!st.hasTyping && !st.typingSummary && st.domain !== 'typing') return false;
          } else {
            var stDom = st.domain || (clsDash.domain || 'reading');
            if (stDom !== 'combined' && stDom !== dMode) return false;
          }
        }
        if (qStr) {
          var hay = (String(st.code || '') + ' ' + String(st.displayAlias || '')).toLowerCase();
          if (hay.indexOf(qStr) < 0) return false;
        }
        if (fMode === 'di') return Array.isArray(st.needsTeacherAlerts) && st.needsTeacherAlerts.length > 0;
        if (fMode === 'overdue_rechecks') return isStudentOverdueRecheck(st);
        if (fMode === 'plateau') return isStudentPlateauing(st);
        if (fMode === 'ontrack') return isStudentOnTrack(st);
        if (fMode === 'minutes') return st.usageStatus === 'needs_minutes';
        if (fMode === 'met') return st.usageStatus === 'met';
        return true;
      });
      var sortMode = state.rosterSort || 'code';
      filteredStudents = filteredStudents.slice().sort(function (a, b) {
        if (sortMode === 'di_first') {
          var aD = (a.needsTeacherAlerts || []).length;
          var bD = (b.needsTeacherAlerts || []).length;
          if (bD !== aD) return bD - aD;
        } else if (sortMode === 'minutes_asc') {
          var aM = Number(a.weeklyMinutes || 0);
          var bM = Number(b.weeklyMinutes || 0);
          if (aM !== bM) return aM - bM;
        } else if (sortMode === 'step_asc') {
          var aS = Number(a.currentStep || 1);
          var bS = Number(b.currentStep || 1);
          if (aS !== bS) return aS - bS;
        }
        return String(a.displayAlias || a.code || '').localeCompare(String(b.displayAlias || b.code || ''));
      });
      var countEl = $('dc-roster-count');
      if (countEl) {
        countEl.textContent = filteredStudents.length
          ? ('Showing ' + filteredStudents.length + ' of ' + allStudents.length + ' learners')
          : ('Showing 0 of ' + allStudents.length + ' learners (no matches)');
      }
      var clearSearchBtn = $('dc-student-search-clear');
      if (clearSearchBtn) clearSearchBtn.hidden = !qStr;
      state.lastFilteredStudents = filteredStudents;

      filteredStudents.forEach(function (st) {
        var tr = el('tr');
        tr.setAttribute('data-student-row', st.code);
        var stDom = st.domain || clsDash.domain || 'reading';
        var codeTd = el('td');
        codeTd.appendChild(document.createTextNode(st.displayAlias || st.code));
        if (clsDash.domain === 'combined' || stDom === 'math' || stDom === 'combined' || stDom === 'typing' || st.typingSummary) {
          codeTd.appendChild(document.createTextNode(' '));
          var domLbl = stDom === 'typing' ? 'Typing' : (stDom === 'combined' ? 'Reading + Math' : (stDom === 'math' ? 'Math' : 'Reading'));
          var domPill = el('span', 'dc-badge ' + (stDom === 'reading' ? 'dc-badge-met' : 'dc-badge-track'), domLbl);
          domPill.setAttribute('data-row-domain', stDom);
          codeTd.appendChild(domPill);
          if (st.typingSummary && stDom !== 'typing') {
            codeTd.appendChild(document.createTextNode(' '));
            codeTd.appendChild(el('span', 'dc-badge dc-badge-track', 'Typing ' + st.typingSummary.latestWpm + ' WPM'));
          }
        }
        tr.appendChild(codeTd);
        var rStepLabel = (st.readingStep === 'place' || st.readingStep == null) ? 'Quick Placement' : ('Step ' + st.readingStep);
        var mStepLabel = (st.mathStep === 'place' || st.mathStep == null) ? 'Quick Placement' : ('Step ' + st.mathStep);
        var stepText = (effClassDom === 'typing' || stDom === 'typing') && st.typingSummary
          ? ('Typing Tier ' + (st.typingSummary.masteryLevel || 1) + ' (' + st.typingSummary.sessionsCount + ' drills)')
          : (st.unplaced === true
            ? 'Quick Placement (Day 1)'
            : ((stDom === 'combined' && (st.readingStep != null || st.mathStep != null))
              ? ('R ' + rStepLabel + ' · M ' + mStepLabel)
              : ('Step ' + (st.currentStep || 1) + (st.secondaryTrack ? (' (' + st.secondaryTrack + ')') : ''))));
        tr.appendChild(el('td', '', stepText));
        var minTd = el('td');
        var minPct = st.weeklyGoalMin > 0 ? Math.max(0, Math.min(100, Math.round((Number(st.weeklyMinutes || 0) / Number(st.weeklyGoalMin)) * 100))) : 0;
        var minColor = st.usageStatus === 'met' ? '#15803d' : (st.usageStatus === 'on_track' || st.usageStatus === 'day1_ready' ? '#2563eb' : '#d97706');
        var svgNs = 'http://www.w3.org/2000/svg';
        var gSvg = document.createElementNS(svgNs, 'svg');
        gSvg.setAttribute('viewBox', '0 0 52 8');
        gSvg.setAttribute('width', '52');
        gSvg.setAttribute('height', '8');
        gSvg.setAttribute('role', 'img');
        gSvg.setAttribute('aria-label', minPct + '% of weekly active minutes goal');
        gSvg.setAttribute('data-minutes-gauge', '1');
        gSvg.setAttribute('class', 'dc-minutes-gauge');
        var track = document.createElementNS(svgNs, 'rect');
        track.setAttribute('x', '0'); track.setAttribute('y', '0'); track.setAttribute('width', '52'); track.setAttribute('height', '8'); track.setAttribute('rx', '4'); track.setAttribute('fill', '#e2e8f0');
        var fill = document.createElementNS(svgNs, 'rect');
        fill.setAttribute('x', '0'); fill.setAttribute('y', '0'); fill.setAttribute('width', String(Math.round((minPct / 100) * 52))); fill.setAttribute('height', '8'); fill.setAttribute('rx', '4'); fill.setAttribute('fill', minColor);
        gSvg.appendChild(track);
        gSvg.appendChild(fill);
        minTd.appendChild(document.createTextNode(st.weeklyMinutes + ' / ' + st.weeklyGoalMin + ' min'));
        minTd.appendChild(gSvg);
        tr.appendChild(minTd);
        var badgeTd = el('td');
        var bCls = st.usageStatus === 'met' ? 'dc-badge dc-badge-met' : ((st.usageStatus === 'on_track' || st.usageStatus === 'day1_ready') ? 'dc-badge dc-badge-track' : 'dc-badge dc-badge-need');
        var bLbl = st.usageStatus === 'met' ? 'Goal met' : (st.usageStatus === 'day1_ready' ? 'Day-1 Ready' : (st.usageStatus === 'on_track' ? 'On track' : 'Needs minutes'));
        badgeTd.appendChild(el('span', bCls, bLbl));
        tr.appendChild(badgeTd);
        tr.appendChild(el('td', '', st.firstTryPct != null ? (st.firstTryPct + '%') : '—'));
        var oralDisp = formatFluencyAndCbmSummary(st, false);
        var checksArr = Array.isArray(st.teacherChecks) ? st.teacherChecks : [];
        var checksDisp = checksArr.length
          ? (checksArr.length + ' · ' + formatCheckObservation(checksArr[0].observation))
          : '';
        var sixthColText = '—';
        if ((effClassDom === 'typing' || stDom === 'typing') && st.typingSummary) {
          var tsObj = st.typingSummary;
          var tParts = [tsObj.latestWpm + ' WPM'];
          if (tsObj.avgAccuracyPct != null) tParts.push(tsObj.avgAccuracyPct + '% acc');
          if (Array.isArray(tsObj.accommodationsUsed) && tsObj.accommodationsUsed.length) {
            tParts.push(tsObj.accommodationsUsed.slice(0, 2).join(', '));
          }
          sixthColText = tParts.join(' · ');
        } else if (effClassDom === 'math' || (stDom === 'math' && effClassDom !== 'reading')) {
          sixthColText = checksDisp || '—';
        } else if (effClassDom === 'combined') {
          if (oralDisp && checksDisp) sixthColText = oralDisp + ' · ' + checksDisp;
          else sixthColText = oralDisp || checksDisp || '—';
        } else {
          sixthColText = oralDisp || '—';
        }
        tr.appendChild(el('td', '', sixthColText));
        tr.appendChild(el('td', '', st.needsTeacherAlerts && st.needsTeacherAlerts.length ? st.needsTeacherAlerts.map(function (a) { return 'Step ' + a.step + ' — ' + (a.skillName || ''); }).join('; ') : 'None'));

        var actTd = el('td', 'dc-no-print');
        var actWrap = el('div', 'dc-row-actions');
        var inspBtn = el('button', 'dc-btn', 'Details');
        inspBtn.type = 'button';
        inspBtn.setAttribute('data-inspect-student', st.code);
        inspBtn.setAttribute('aria-label', 'Details for ' + name.textContent);
        inspBtn.setAttribute('aria-controls', 'dc-student-drawer');
        inspBtn.addEventListener('click', function () { openStudentDrawer(st); });
        actWrap.appendChild(inspBtn);
        var openA = el('a', 'dc-btn', st.domain === 'math' ? 'Math Pathway' : 'Pathway');
        var openStepSeg = (st.unplaced === true || (st.domain === 'math' ? st.mathStep : st.readingStep) === 'place')
          ? 'step=place&placement=1'
          : ('step=' + (st.currentStep || 1));
        openA.href = (st.domain === 'math' ? 'packets-math-pathway.html' : 'packets-pathway.html') + '#' + openStepSeg + '&student=' + encodeURIComponent(st.code) + '&zen=0';
        actWrap.appendChild(openA);
        actTd.appendChild(actWrap);
        tr.appendChild(actTd);
        appendProgressRow(tbody, tr);
      });
    }

    function buildSchoolStepGrid(targetHost, dist, maxSteps, isMathGrid) {
      for (var s = 1; s <= maxSteps; s += 1) {
        var cell = el('div', 'dc-step-cell');
        var stepTag = s >= 14 && isMathGrid ? ('Step ' + s + ' Sec') : (s >= 11 ? ('Step ' + s + (isMathGrid ? ' Br' : ' PU')) : ('Step ' + s));
        cell.appendChild(el('span', 'hint', stepTag));
        cell.appendChild(el('strong', '', String((dist && dist[s]) || 0)));
        targetHost.appendChild(cell);
      }
    }

    function computeSchoolDomainRollup(schBoard, domKey) {
      var ds = state.dataset;
      var dashboards = (ds && ds.classDashboards) || {};
      var rawClasses = Array.isArray(schBoard && schBoard.classes) ? schBoard.classes : [];
      var maxSteps = domKey === 'math' ? 17 : 16;
      var dist = {};
      for (var i = 1; i <= maxSteps; i += 1) dist[i] = 0;
      var filteredClasses = [];
      var seenStudents = Object.create(null);
      var anyHydrated = false;

      var sourceClassIds = rawClasses.length
        ? rawClasses.map(function (c) { return c && c.id; }).filter(Boolean)
        : Object.keys(dashboards);

      sourceClassIds.forEach(function (cid, cIdx) {
        var cDash = dashboards[cid];
        var metaRow = rawClasses.find(function (c) { return c && c.id === cid; }) || {
          id: cid,
          name: (cDash && ((cDash.classInfo && cDash.classInfo.name) || cDash.name)) || cid,
          gradeBand: (cDash && cDash.classInfo && cDash.classInfo.grade_band) || '',
        };
        if (!cDash || !Array.isArray(cDash.students)) {
          if (domKey === 'all') filteredClasses.push(metaRow);
          return;
        }
        anyHydrated = true;
        var matched = cDash.students.filter(function (st) {
          var stDom = st.domain || cDash.domain || 'reading';
          if (domKey === 'all') return true;
          return stDom === 'combined' || stDom === domKey;
        });
        if (!matched.length && domKey !== 'all') return;
        var metCount = 0;
        var alertCount = 0;
        matched.forEach(function (st) {
          if (st.usageStatus === 'met') metCount += 1;
          var alerts = Array.isArray(st.needsTeacherAlerts) ? st.needsTeacherAlerts : [];
          if (domKey === 'all') {
            alertCount += alerts.length;
          } else {
            alertCount += alerts.filter(function (a) {
              var aDom = (a && (a.domain === 'math' || /^(?:math_|di-math-s)/i.test(String(a.id || '')))) ? 'math' : (st.domain === 'math' ? 'math' : 'reading');
              return aDom === domKey;
            }).length;
          }
          var sKey = String(st.code || '') + ':' + domKey;
          if (!seenStudents[sKey]) {
            seenStudents[sKey] = true;
            var rawStp = domKey === 'math'
              ? (st.mathStep != null ? st.mathStep : (st.domain === 'math' ? st.currentStep : null))
              : (st.readingStep != null ? st.readingStep : (st.domain !== 'math' ? st.currentStep : null));
            if (st.unplaced !== true && rawStp != null && rawStp !== 'place' && isFinite(Number(rawStp))) {
              var clamped = Math.max(1, Math.min(maxSteps, Math.round(Number(rawStp))));
              dist[clamped] = (dist[clamped] || 0) + 1;
            }
          }
        });
        filteredClasses.push({
          id: cid,
          name: metaRow.name || cid,
          gradeBand: metaRow.gradeBand || '',
          studentCount: matched.length,
          usageMetPct: matched.length ? Math.round((metCount / matched.length) * 100) : 0,
          activeAlerts: alertCount,
        });
      });

      return { dist: dist, classes: anyHydrated ? filteredClasses : rawClasses, hydrated: anyHydrated };
    }

    function renderSchoolPanel(schBoard) {
      var chartHost = $('dc-step-chart');
      var distHost = $('dc-step-dist');
      var tbody = $('dc-school-tbody');
      if (!distHost || !tbody) return;
      if (chartHost) clear(chartHost);
      clear(distHost);
      clear(tbody);
      if (!schBoard) return;

      var domFilter = state.domainFilter || 'all';
      var activeDom = domFilter !== 'all' ? domFilter : (schBoard.domain || (state.dataset && state.dataset.domain) || 'reading');
      var isMathSch = activeDom === 'math';
      var isCombSch = domFilter === 'all' && activeDom === 'combined';
      var schHeading = $('dc-school-dist-heading');

      var classRowsToShow = schBoard.classes || [];
      if (isCombSch) {
        if (schHeading) {
          schHeading.textContent = 'Building-Wide Reading (Steps 1–16) & Math (Steps 1–17) Milestone Distributions';
        }
        var readRoll = computeSchoolDomainRollup(schBoard, 'reading');
        var mathRoll = computeSchoolDomainRollup(schBoard, 'math');
        var readBlock = el('div', 'dc-school-dist-block');
        readBlock.setAttribute('data-school-dist-domain', 'reading');
        readBlock.appendChild(el('h3', 'dc-school-dist-title', 'Reading Pathway — Steps 1–10 Core & Steps 11–16 PowerUp'));
        var readChartHost = el('div', 'dc-chart-host');
        renderStepBarChart(readChartHost, readRoll.dist, 16);
        readBlock.appendChild(readChartHost);
        var readGrid = el('div', 'dc-step-dist');
        buildSchoolStepGrid(readGrid, readRoll.dist, 16, false);
        readBlock.appendChild(readGrid);

        var mathBlock = el('div', 'dc-school-dist-block');
        mathBlock.setAttribute('data-school-dist-domain', 'math');
        mathBlock.appendChild(el('h3', 'dc-school-dist-title', 'Math Pathway — Steps 1–10 Core CRA, Steps 11–13 Bridge & Steps 14–17 Secondary'));
        var mathChartHost = el('div', 'dc-chart-host');
        renderStepBarChart(mathChartHost, mathRoll.dist, 17);
        mathBlock.appendChild(mathChartHost);
        var mathGrid = el('div', 'dc-step-dist');
        buildSchoolStepGrid(mathGrid, mathRoll.dist, 17, true);
        mathBlock.appendChild(mathGrid);

        if (chartHost) {
          chartHost.appendChild(readBlock);
          chartHost.appendChild(mathBlock);
        } else {
          distHost.appendChild(readBlock);
          distHost.appendChild(mathBlock);
        }
      } else {
        var maxSteps = isMathSch ? 17 : 16;
        var distData = schBoard.stepDistribution;
        if (domFilter !== 'all') {
          var filteredRoll = computeSchoolDomainRollup(schBoard, domFilter);
          if (filteredRoll.hydrated) {
            distData = filteredRoll.dist;
            classRowsToShow = filteredRoll.classes;
          }
        }
        if (schHeading) {
          schHeading.textContent = isMathSch
            ? 'Building-Wide K-12 Math Milestone Distribution (Steps 1–10 Core CRA, Steps 11–13 Bridge & Steps 14–17 Secondary)'
            : 'Building-Wide K-12 Milestone Distribution (Steps 1–10 Core & Steps 11–16 PowerUp)';
        }
        renderStepBarChart(chartHost, distData, maxSteps);
        buildSchoolStepGrid(distHost, distData, maxSteps, isMathSch);
      }

      classRowsToShow.forEach(function (c) {
        var tr = el('tr');
        var cTh = el('th', '', c.name);
        cTh.scope = 'row';
        tr.appendChild(cTh);
        tr.appendChild(el('td', '', c.gradeBand || ''));
        tr.appendChild(el('td', '', String(c.studentCount || 0)));
        tr.appendChild(el('td', '', String(c.usageMetPct || 0) + '%'));
        tr.appendChild(el('td', '', String(c.activeAlerts || 0)));
        tbody.appendChild(tr);
      });
    }

    function renderDistrictPanel(distBoard) {
      var tbody = $('dc-district-tbody');
      if (!tbody) return;
      clear(tbody);
      if (!distBoard) return;
      (distBoard.schools || []).forEach(function (sc) {
        var tr = el('tr');
        var scTh = el('th', '', sc.name);
        scTh.scope = 'row';
        tr.appendChild(scTh);
        tr.appendChild(el('td', '', String(sc.classCount || 0)));
        tr.appendChild(el('td', '', String(sc.studentCount || 0)));
        tr.appendChild(el('td', '', String(sc.usageMetPct || 0) + '%'));
        tr.appendChild(el('td', '', String(sc.activeAlerts || 0)));
        tbody.appendChild(tr);
      });
    }

    function collectUniqueStudents(ds, domFilter) {
      var seen = Object.create(null);
      var out = [];
      var dMode = domFilter || 'all';
      Object.keys((ds && ds.classDashboards) || {}).forEach(function (cid) {
        var dash = ds.classDashboards[cid];
        ((dash && dash.students) || []).forEach(function (st) {
          var stDom = st.domain || (dash && dash.domain) || 'reading';
          if (dMode !== 'all' && stDom !== 'combined' && stDom !== dMode) return;
          var key = String(st.code || '') + ':' + stDom;
          if (seen[key]) return;
          seen[key] = true;
          out.push(st);
        });
      });
      return out;
    }

    function renderGrowthPanel(ds) {
      var host = $('dc-growth-summary');
      if (!host || !ds) return;
      clear(host);
      var allStudents = collectUniqueStudents(ds, state.domainFilter || 'all');
      var counts = { on_pace: 0, boost_minutes: 0, targeted_5min_di: 0, specialist_checkin: 0 };
      allStudents.forEach(function (st) {
        var alCount = (st.needsTeacherAlerts || []).length;
        var grp = st.supportGroup || (alCount >= 2 ? 'specialist_checkin' : (alCount === 1 ? 'targeted_5min_di' : (st.usageStatus === 'needs_minutes' ? 'boost_minutes' : 'on_pace')));
        counts[grp] = (counts[grp] || 0) + 1;
      });
      var cards = [
        ['On Pace', String(counts.on_pace)],
        ['Boost Weekly Minutes', String(counts.boost_minutes)],
        ['Targeted 5-Min DI', String(counts.targeted_5min_di)],
        ['Specialist Check-In', String(counts.specialist_checkin)],
      ];
      cards.forEach(function (pair) {
        var box = el('div', 'dc-kpi');
        box.appendChild(el('div', 'dc-kpi-label', pair[0]));
        box.appendChild(el('div', 'dc-kpi-val', pair[1]));
        host.appendChild(box);
      });
    }

    function renderPulseBar(clsDash, livePulse) {
      var bar = $('dc-pulse-bar');
      if (!bar) return;
      clear(bar);
      if (!clsDash) {
        bar.hidden = true;
        return;
      }
      bar.hidden = state.activeTab && state.activeTab !== 'class';
      var students = clsDash.students || [];
      var isMathPulse = clsDash.domain === 'math' || (state.domainFilter === 'math') || (students.length > 0 && students.every(function (s) { return s.domain === 'math'; }));
      var activeNow = livePulse ? livePulse.activeNowCount : students.filter(function (s) { return s.usageStatus !== 'needs_minutes'; }).length;
      var certsReady = livePulse ? livePulse.certificatesReadyCount : students.filter(function (s) { return deriveStepsGained(s) > 0; }).length;
      var oralDone = livePulse ? livePulse.oralChecksCount : students.filter(function (s) { return s.latestWcpm != null; }).length;
      var firstTryVals = students.map(function (s) { return s.firstTryPct; }).filter(function (v) { return v != null && Number.isFinite(Number(v)); });
      var avgCra = firstTryVals.length ? Math.round(firstTryVals.reduce(function (a, b) { return a + Number(b); }, 0) / firstTryVals.length) : null;
      var alertsN = (clsDash.skillGroups || []).length;
      bar.appendChild(el('strong', '', 'Classroom Pulse:'));
      bar.appendChild(el('span', 'dc-pulse-chip', 'Active: ' + activeNow));
      bar.appendChild(el('span', 'dc-pulse-chip', '5-Min DI Waiting: ' + alertsN));
      bar.appendChild(el('span', 'dc-pulse-chip', 'Certificates Ready: ' + certsReady));
      if (certsReady > 0) {
        var readyStudents = (livePulse && Array.isArray(livePulse.certificatesToPrint) && livePulse.certificatesToPrint.length)
          ? livePulse.certificatesToPrint.map(function (c) {
              var found = students.find(function (s) { return s.code === c.code; });
              return found || { code: c.code, displayAlias: c.displayAlias || c.code, currentStep: c.step || 1, stepsGained: c.stepsGained || 1, domain: clsDash.domain || 'reading' };
            })
          : students.filter(function (s) { return deriveStepsGained(s) > 0; });
        var certReadyBtn = el('button', 'dc-btn', 'Print Ready Certificates (.html)');
        certReadyBtn.type = 'button';
        certReadyBtn.id = 'dc-print-ready-certs';
        certReadyBtn.addEventListener('click', function () {
          var lang = normalizeNoteLang($('dc-note-lang') && $('dc-note-lang').value);
          var targets = readyStudents.length ? readyStudents : students;
          if (!targets.length) return;
          var html = buildMilestoneCertificatesDocument(targets, {
            lang: lang,
            domain: state.domainFilter !== 'all' ? state.domainFilter : (clsDash.domain || 'reading'),
            className: (clsDash.classInfo && clsDash.classInfo.name) || clsDash.name || '',
          });
          var certPrefix = isMathPulse ? 'math-certificates-' : 'milestone-certificates-';
          downloadBlob(certPrefix + String((clsDash.classInfo && clsDash.classInfo.id) || state.activeClassId || 'class').replace(/[^a-z0-9_-]/gi, '-') + '-' + lang + '.html', html, 'text/html;charset=utf-8');
        });
        bar.appendChild(certReadyBtn);
      }
      bar.appendChild(el('span', 'dc-pulse-chip', isMathPulse ? ('Avg First-Try CRA: ' + (avgCra != null ? (avgCra + '%') : '—')) : ('Oral WCPM Logged: ' + oralDone)));
      var pulseBtn = el('button', 'dc-btn dc-pulse-toggle', state.pulseTimer ? 'Live Pulse: On (15s)' : 'Live Pulse: Off');
      pulseBtn.type = 'button';
      pulseBtn.id = 'dc-toggle-live-pulse';
      pulseBtn.setAttribute('aria-pressed', state.pulseTimer ? 'true' : 'false');
      pulseBtn.addEventListener('click', toggleLivePulse);
      bar.appendChild(pulseBtn);
    }

    function mergeOralClipsIntoState(incomingClips) {
      if (!Array.isArray(incomingClips) || !incomingClips.length) return 0;
      var byId = Object.create(null);
      state.oralClips.forEach(function (c) {
        if (c && c.id) byId[c.id] = c;
      });
      var added = 0;
      incomingClips.forEach(function (raw) {
        var clip = sanitizeOralClip(raw, raw && raw.learner);
        if (!clip) return;
        if (byId[clip.id]) {
          var prev = byId[clip.id];
          if (!prev.blobUrl && clip.blobUrl) prev.blobUrl = clip.blobUrl;
          if (!prev.dataUrl && clip.dataUrl) prev.dataUrl = clip.dataUrl;
          if ((!prev.words || !prev.words.length) && clip.words && clip.words.length) {
            prev.words = clip.words.slice();
            prev.text = clip.text;
          }
          return;
        }
        byId[clip.id] = clip;
        state.oralClips.push(clip);
        added += 1;
      });
      if (state.oralClips.length > 60) state.oralClips = state.oralClips.slice(-60);
      return added;
    }

    function syncOralClipsFromDataset(ds) {
      if (!ds) return;
      var found = [];
      if (Array.isArray(ds.oralReviewQueue)) found = found.concat(ds.oralReviewQueue);
      Object.keys(ds.classDashboards || {}).forEach(function (cid) {
        var dash = ds.classDashboards[cid];
        ((dash && dash.students) || []).forEach(function (st) {
          if (Array.isArray(st && st.oralClips) && st.oralClips.length) {
            st.oralClips.forEach(function (c) {
              found.push(Object.assign({ learner: st.code }, c));
            });
          }
        });
      });
      if (found.length) mergeOralClipsIntoState(found);
    }

    function getActiveOralClip() {
      if (!state.activeOralClipId) return null;
      for (var i = 0; i < state.oralClips.length; i += 1) {
        if (state.oralClips[i] && state.oralClips[i].id === state.activeOralClipId) return state.oralClips[i];
      }
      return null;
    }

    function setOralSpeed(rate) {
      var r = (rate === 1.25 || rate === 1.5) ? rate : 1;
      var audioEl = $('dc-oral-audio');
      if (audioEl) {
        try { audioEl.playbackRate = r; } catch (_) {}
      }
      document.querySelectorAll('[data-oral-speed]').forEach(function (btn) {
        btn.setAttribute('aria-pressed', Number(btn.getAttribute('data-oral-speed')) === r ? 'true' : 'false');
      });
    }

    function setOralTapMode(mode) {
      var m = (mode === 'miscue' || mode === 'sc' || mode === 'last') ? mode : 'cycle';
      state.oralTapMode = m;
      document.querySelectorAll('[data-oral-tap-mode]').forEach(function (btn) {
        btn.setAttribute('aria-pressed', btn.getAttribute('data-oral-tap-mode') === m ? 'true' : 'false');
      });
    }

    function renderOralClipMetrics() {
      var host = $('dc-oral-metrics');
      var powerBar = $('dc-oral-powerups');
      var reteachLink = $('dc-oral-launch-reteach');
      var clip = getActiveOralClip();
      if (!host) return;
      clear(host);
      if (!clip) {
        if (powerBar) powerBar.hidden = true;
        return;
      }
      var marks = state.oralMarks[clip.id] || Object.create(null);
      var lastIdx = (state.oralLastWordIdx[clip.id] != null) ? state.oralLastWordIdx[clip.id] : (clip.words.length - 1);
      var durInp = $('dc-oral-duration-sec');
      var durSec = durInp && Number(durInp.value) > 0 ? Number(durInp.value) : (clip.durationSec || 60);
      var m = computeOralClipMetrics(clip.words, marks, lastIdx, durSec);
      if (!clip.words.length) {
        host.appendChild(el('span', 'hint', 'Paste the passage text above to calculate deterministic WCPM & Accuracy %.'));
        if (powerBar) powerBar.hidden = true;
        return;
      }
      host.appendChild(el('span', 'dc-badge dc-badge-met', m.wcpm + ' WCPM'));
      host.appendChild(el('span', 'dc-badge dc-badge-track', m.accuracyPct + '% accuracy'));
      host.appendChild(el('span', 'hint', m.wordsCorrect + '/' + m.wordsAttempted + ' correct · ' + m.miscues + ' miscue' + (m.miscues === 1 ? '' : 's') + ' · ' + m.selfCorrections + ' SC · ' + m.durationSec + 's'));
      if (powerBar) powerBar.hidden = false;
      if (reteachLink) {
        var needsReteach = m.wordsAttempted > 0 && m.accuracyPct < 90;
        reteachLink.hidden = !needsReteach;
        if (needsReteach) {
          var missed = extractOralMissedWords(clip.words, marks, lastIdx);
          reteachLink.href = buildOralReteachHref(clip, missed, m);
          reteachLink.textContent = missed.length
            ? ('Launch Reteach with ' + missed.length + ' Missed Word' + (missed.length === 1 ? '' : 's'))
            : 'Launch Reteach Studio';
        }
      }
    }

    function renderOralClipTokens() {
      var wordsHost = $('dc-oral-words');
      var fallbackBox = $('dc-oral-text-fallback');
      var clip = getActiveOralClip();
      if (!wordsHost) return;
      clear(wordsHost);
      if (!clip) return;
      var hasWords = Array.isArray(clip.words) && clip.words.length > 0;
      if (fallbackBox) fallbackBox.hidden = hasWords;
      if (!hasWords) {
        renderOralClipMetrics();
        return;
      }
      if (!state.oralMarks[clip.id]) state.oralMarks[clip.id] = Object.create(null);
      if (state.oralLastWordIdx[clip.id] == null || state.oralLastWordIdx[clip.id] >= clip.words.length) {
        state.oralLastWordIdx[clip.id] = clip.words.length - 1;
      }
      var marks = state.oralMarks[clip.id];
      var lastIdx = state.oralLastWordIdx[clip.id];
      clip.words.forEach(function (word, idx) {
        var tokState = marks[idx] || 'clean';
        var btn = el('button', 'dc-oral-word', word);
        btn.type = 'button';
        btn.setAttribute('data-oral-word-idx', String(idx));
        btn.setAttribute('data-token-state', tokState);
        btn.setAttribute('data-last-word', idx === lastIdx ? '1' : '0');
        if (idx > lastIdx) btn.classList.add('is-after-last');
        btn.setAttribute('aria-pressed', tokState !== 'clean' ? 'true' : 'false');
        var stateLabel = tokState === 'miscue' ? 'Miscue' : (tokState === 'sc' ? 'Self-correction' : 'Clean');
        btn.setAttribute('aria-label', 'Word ' + (idx + 1) + ': ' + word + ' (' + stateLabel + (idx === lastIdx ? ', last word read' : '') + ')');
        btn.addEventListener('click', function (ev) {
          var mode = (ev && ev.shiftKey) ? 'last' : state.oralTapMode;
          if (mode === 'last') {
            state.oralLastWordIdx[clip.id] = idx;
          } else if (mode === 'miscue') {
            if (marks[idx] === 'miscue') delete marks[idx];
            else marks[idx] = 'miscue';
          } else if (mode === 'sc') {
            if (marks[idx] === 'sc') delete marks[idx];
            else marks[idx] = 'sc';
          } else {
            if (!marks[idx]) marks[idx] = 'miscue';
            else if (marks[idx] === 'miscue') marks[idx] = 'sc';
            else delete marks[idx];
          }
          renderOralClipTokens();
        });
        btn.addEventListener('contextmenu', function (ev) {
          if (ev) ev.preventDefault();
          state.oralLastWordIdx[clip.id] = idx;
          renderOralClipTokens();
        });
        wordsHost.appendChild(btn);
      });
      renderOralClipMetrics();
    }

    function selectOralClip(clipId) {
      state.activeOralClipId = String(clipId || '');
      var clip = getActiveOralClip();
      var stage = $('dc-oral-review-stage');
      if (!stage) return;
      if (!clip) {
        stage.hidden = true;
        return;
      }
      stage.hidden = false;
      if ($('dc-oral-clip-title')) $('dc-oral-clip-title').textContent = clip.learner + ' — Step ' + clip.step + ' (' + clip.title + ')';
      if ($('dc-oral-clip-meta')) {
        var metaBits = [clip.source === 'minibook' ? 'Decodable Mini-Book' : (clip.source === 'webm_file' ? 'Standalone .webm clip' : 'Oral Check')];
        if (clip.recordedAt) metaBits.push(String(clip.recordedAt).slice(0, 10));
        if (clip.words.length) metaBits.push(clip.words.length + ' words');
        $('dc-oral-clip-meta').textContent = metaBits.join(' · ');
      }
      var durInp = $('dc-oral-duration-sec');
      if (durInp) durInp.value = String(clip.durationSec > 0 ? clip.durationSec : 60);
      if ($('dc-oral-note')) $('dc-oral-note').value = '';
      if ($('dc-oral-save-status')) {
        $('dc-oral-save-status').textContent = clip.reviewed && clip.savedScore
          ? ('Saved earlier: ' + clip.savedScore.wcpm + ' WCPM (' + clip.savedScore.accuracyPct + '% accuracy). Edit marks and save again to update.')
          : '';
      }
      var audioEl = $('dc-oral-audio');
      if (audioEl) {
        var srcUrl = clip.blobUrl || clip.dataUrl || '';
        if (audioEl.getAttribute('data-clip-id') !== clip.id) {
          audioEl.setAttribute('data-clip-id', clip.id);
          audioEl.src = srcUrl;
          try { if (typeof audioEl.load === 'function') audioEl.load(); } catch (_) {}
        }
        setOralSpeed(1);
      }
      renderOralClipTokens();
      renderOralReviewQueue(true);
    }

    function renderOralReviewQueue(skipAutoSelect) {
      var listEl = $('dc-oral-queue-list');
      var badgeEl = $('dc-oral-queue-badge');
      var stage = $('dc-oral-review-stage');
      if (!listEl) return;
      clear(listEl);
      var clips = state.oralClips || [];
      var pendingCount = clips.filter(function (c) { return c && !c.reviewed; }).length;
      if (badgeEl) {
        badgeEl.textContent = pendingCount ? (pendingCount + ' pending') : (clips.length ? ('All ' + clips.length + ' reviewed') : '0 pending');
        badgeEl.className = 'dc-badge ' + (pendingCount ? 'dc-badge-need' : (clips.length ? 'dc-badge-met' : 'dc-badge-track'));
      }
      if (!clips.length) {
        listEl.appendChild(el('p', 'hint', 'No oral reading audio clips queued yet. Drop Pathway Turn-In JSON files with oralClips or standalone .webm recordings above (or open your Class Folder).'));
        if (stage) stage.hidden = true;
        return;
      }
      clips.forEach(function (clip) {
        var row = el('button', 'dc-oral-queue-item' + (clip.id === state.activeOralClipId ? ' is-active' : '') + (clip.reviewed ? ' is-reviewed' : ''));
        row.type = 'button';
        row.setAttribute('data-oral-clip-id', clip.id);
        row.setAttribute('aria-pressed', clip.id === state.activeOralClipId ? 'true' : 'false');
        var top = el('span', 'dc-oral-queue-title', clip.learner + ' · Step ' + clip.step + ' — ' + clip.title);
        var subText = clip.reviewed && clip.savedScore
          ? ('Saved: ' + clip.savedScore.wcpm + ' WCPM · ' + clip.savedScore.accuracyPct + '% acc')
          : ((clip.durationSec ? (clip.durationSec + 's · ') : '') + (clip.words.length ? (clip.words.length + ' words · ') : '') + 'Pending review');
        var pill = el('span', 'dc-badge ' + (clip.reviewed ? 'dc-badge-met' : 'dc-badge-need'), subText);
        row.appendChild(top);
        row.appendChild(pill);
        row.addEventListener('click', function () { selectOralClip(clip.id); });
        listEl.appendChild(row);
      });
      if (!skipAutoSelect && (!state.activeOralClipId || !getActiveOralClip())) {
        var firstPending = clips.find(function (c) { return c && !c.reviewed; }) || clips[0];
        if (firstPending) selectOralClip(firstPending.id);
      }
    }

    function ensureLocalDatasetForOralClips(clipsList) {
      if (state.dataset && state.dataset.classDashboards && state.activeClassId && state.dataset.classDashboards[state.activeClassId]) {
        return state.dataset;
      }
      var seenLearners = Object.create(null);
      var stubSessions = [];
      (clipsList || []).forEach(function (c) {
        if (!c || !c.learner) return;
        var k = c.learner.toLowerCase();
        if (seenLearners[k]) return;
        seenLearners[k] = true;
        stubSessions.push({
          learnerCode: c.learner,
          domain: 'reading',
          currentStep: c.step || 1,
          weeklyMinutes: 5,
          oralClips: [c],
          sourceFile: 'oral-clip',
        });
      });
      if (!stubSessions.length) return state.dataset;
      var ds = buildLocalBoardFromSessions(stubSessions, { defaultClassName: 'Oral Reading Review Class' });
      state.liveMode = false;
      state.sourceKind = 'local';
      state.activeClassId = (ds.classes && ds.classes[0] && ds.classes[0].id) || 'local_drop';
      return ds;
    }

    function saveActiveOralClipAsFluencyCheck() {
      var clip = getActiveOralClip();
      var statusEl = $('dc-oral-save-status');
      if (!clip) return;
      if (!clip.words || !clip.words.length) {
        if (statusEl) statusEl.textContent = 'Paste the passage text above and press Load Passage Words before saving WCPM.';
        return;
      }
      var marks = state.oralMarks[clip.id] || Object.create(null);
      var lastIdx = (state.oralLastWordIdx[clip.id] != null) ? state.oralLastWordIdx[clip.id] : (clip.words.length - 1);
      var durInp = $('dc-oral-duration-sec');
      var durSec = durInp && Number(durInp.value) > 0 ? Number(durInp.value) : (clip.durationSec || 60);
      var m = computeOralClipMetrics(clip.words, marks, lastIdx, durSec);
      clip.durationSec = m.durationSec;

      if (!state.dataset) {
        state.dataset = ensureLocalDatasetForOralClips([clip]);
      }
      var activeCls = state.dataset && state.dataset.classDashboards && state.dataset.classDashboards[state.activeClassId];
      if (!activeCls) {
        var firstCid = state.dataset && state.dataset.classes && state.dataset.classes[0] ? state.dataset.classes[0].id : '';
        if (firstCid) {
          state.activeClassId = firstCid;
          activeCls = state.dataset.classDashboards[firstCid];
        }
      }
      if (!activeCls) return;

      var targetKey = clip.learner.toLowerCase();
      var st = (activeCls.students || []).find(function (x) {
        return x && String(x.code || '').toLowerCase() === targetKey;
      });
      if (!st) {
        st = {
          code: clip.learner,
          displayAlias: clip.learner,
          classId: activeCls.id,
          domain: 'reading',
          currentStep: clip.step || 1,
          readingStep: clip.step || 1,
          initialStep: clip.step || 1,
          stepsGained: 0,
          weeklyMinutes: 5,
          weeklyGoalMin: 45,
          usagePct: 11,
          usageStatus: 'needs_minutes',
          firstTryPct: m.accuracyPct,
          latestWcpm: null,
          latestOralAccuracy: null,
          latestOralSc: null,
          latestOralUntimed: false,
          wcpmDelta: null,
          oralHistory: [],
          cbmMetrics: { maze: null, nwf: null, lnf: null, ran: null },
          writingSamples: [],
          oralClips: [clip],
          sixWeekMinutes: [null, null, null, null, null, 5],
          sixWeekSteps: [null, null, null, null, clip.step || 1, clip.step || 1],
          sixWeekWcpm: [null, null, null, null, null, null],
          sixWeekMasteryPct: [null, null, null, null, null, m.accuracyPct],
          needsTeacherAlerts: [],
          teacherChecks: [],
          supportGroup: 'on_pace',
        };
        activeCls.students.push(st);
      }

      var prevWcpm = (st.latestWcpm != null && isFinite(Number(st.latestWcpm))) ? Number(st.latestWcpm) : null;
      var nowMs = Date.now();
      var todayStr = new Date(nowMs).toISOString().slice(0, 10);
      st.oralHistory = mergeOralHistoryList(st.oralHistory, [{
        ts: nowMs,
        wcpm: m.wcpm,
        accuracyPct: m.accuracyPct,
        selfCorrections: m.selfCorrections,
        untimed: false,
      }]);
      if (prevWcpm != null) st.wcpmDelta = Math.round(m.wcpm - prevWcpm);
      st.latestWcpm = m.wcpm;
      st.latestOralAccuracy = m.accuracyPct;
      st.latestOralSc = m.selfCorrections;
      st.latestOralUntimed = false;
      if (Array.isArray(st.sixWeekWcpm) && st.sixWeekWcpm.length === 6) {
        st.sixWeekWcpm[5] = m.wcpm;
      } else {
        st.sixWeekWcpm = [null, null, null, null, null, m.wcpm];
      }
      var teacherNote = cleanSingleLine($('dc-oral-note') ? $('dc-oral-note').value : '', 160);
      var noteSummary = m.wcpm + ' WCPM · ' + m.accuracyPct + '% acc · ' + m.miscues + ' miscue' + (m.miscues === 1 ? '' : 's') + ', ' + m.selfCorrections + ' SC (' + m.durationSec + 's)' + (teacherNote ? (' — ' + teacherNote) : '');
      var fluencyObs = m.accuracyPct >= 95 ? 'independent' : (m.accuracyPct >= 90 ? 'with_support' : 'revisit');
      st.teacherChecks = mergeTeacherChecks([{
        id: 'oral_chk_' + clip.id + '_' + nowMs,
        key: 'oral_fluency:' + clip.id,
        step: clip.step || st.currentStep || 1,
        domain: 'reading',
        strand: 'Fluency',
        skillName: 'Teacher Fluency Check — ' + clip.title,
        observation: fluencyObs,
        note: noteSummary,
        taughtAt: nowMs,
        date: todayStr,
      }], st.teacherChecks, 'reading');

      clip.reviewed = true;
      clip.savedScore = m;
      recomputeDatasetAggregates(state.dataset);
      renderDataset(state.dataset);
      var drawer = $('dc-student-drawer');
      if (drawer && !drawer.hidden && String(drawer.getAttribute('data-drawer-student') || '').toLowerCase() === targetKey) {
        openStudentDrawer(st);
      }
      if (statusEl) {
        statusEl.textContent = 'Saved Teacher Fluency Check for ' + st.code + ': ' + m.wcpm + ' WCPM (' + m.accuracyPct + '% accuracy, ' + m.selfCorrections + ' SC).';
      }
    }

    function renderMondayActionQueue(activeCls) {
      var bar = $('dc-monday-queue');
      if (!bar) return;
      if (!activeCls) {
        bar.hidden = true;
        return;
      }
      bar.hidden = false;
      var students = Array.isArray(activeCls.students) ? activeCls.students : [];
      var groups = Array.isArray(activeCls.skillGroups) ? activeCls.skillGroups : [];
      var teacherCheckCount = students.filter(function (st) {
        return Array.isArray(st && st.needsTeacherAlerts) && st.needsTeacherAlerts.length > 0;
      }).length;
      var oralClipsCount = (state.oralClips || []).filter(function (c) { return c && !c.reviewed; }).length;
      var waveAlertsCount = groups.length;
      var overdueCount = students.filter(function (st) { return isStudentOverdueRecheck(st); }).length;
      if ($('dc-mq-teacher-count')) $('dc-mq-teacher-count').textContent = String(teacherCheckCount);
      if ($('dc-mq-oral-count')) $('dc-mq-oral-count').textContent = String(oralClipsCount);
      if ($('dc-mq-wave-count')) $('dc-mq-wave-count').textContent = String(waveAlertsCount);
      if ($('dc-mq-teacher-check')) $('dc-mq-teacher-check').classList.toggle('has-items', teacherCheckCount > 0);
      if ($('dc-mq-oral-clips')) $('dc-mq-oral-clips').classList.toggle('has-items', oralClipsCount > 0);
      if ($('dc-mq-wave-alerts')) $('dc-mq-wave-alerts').classList.toggle('has-items', waveAlertsCount > 0);
      var overdueBtn = $('dc-mq-overdue-rechecks');
      if (!overdueBtn) {
        overdueBtn = el('button', 'dc-pill dc-monday-pill', '');
        overdueBtn.type = 'button';
        overdueBtn.id = 'dc-mq-overdue-rechecks';
        overdueBtn.setAttribute('data-monday-pill', 'overdue_rechecks');
        overdueBtn.appendChild(document.createTextNode('Overdue Rechecks ('));
        var ovSpan = el('span', '', String(overdueCount));
        ovSpan.id = 'dc-mq-overdue-count';
        overdueBtn.appendChild(ovSpan);
        overdueBtn.appendChild(document.createTextNode(')'));
        overdueBtn.addEventListener('click', function () {
          setTab('class');
          setRosterFilter('overdue_rechecks');
          var tbl = $('dc-student-table');
          if (tbl && typeof tbl.scrollIntoView === 'function') { try { tbl.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch (_) {} }
        });
        bar.appendChild(overdueBtn);
      } else if ($('dc-mq-overdue-count')) {
        $('dc-mq-overdue-count').textContent = String(overdueCount);
      }
      overdueBtn.classList.toggle('has-items', overdueCount > 0);
    }

    function renderDataset(ds) {
      state.dataset = ds;
      var dashSec = $('dc-dashboard');
      if (dashSec) dashSec.hidden = !ds;
      if ($('dc-exec-tabs')) $('dc-exec-tabs').hidden = !ds;
      if (!ds) return;
      syncOralClipsFromDataset(ds);

      var sel = $('dc-class-select');
      if (sel) {
        clear(sel);
        (ds.classes || []).forEach(function (c) {
          var opt = el('option', '', c.name || c.id);
          opt.value = c.id;
          sel.appendChild(opt);
        });
        if (!state.activeClassId || !ds.classDashboards[state.activeClassId]) {
          state.activeClassId = ds.classes && ds.classes[0] ? ds.classes[0].id : '';
        }
        sel.value = state.activeClassId;
      }

      var activeCls = ds.classDashboards[state.activeClassId] || null;
      renderPulseBar(activeCls, state.livePulse || null);
      renderMondayActionQueue(activeCls);
      renderTodaysActionPlan(activeCls);
      renderKpis(activeCls, ds.schoolBoard, ds.districtBoard);
      renderOralReviewQueue(false);
      renderClassPanel(activeCls);
      renderSchoolPanel(ds.schoolBoard);
      renderDistrictPanel(ds.districtBoard);
      renderGrowthPanel(ds);
      syncKioskButtons(activeCls);
      if ($('dc-handoff-to-results')) $('dc-handoff-to-results').hidden = !activeCls;
      if ($('dc-handoff-to-rti')) $('dc-handoff-to-rti').hidden = !activeCls;
    }

    function syncKioskButtons(activeCls) {
      var readBtn = $('dc-open-kiosk');
      var mathBtn = $('dc-open-math-kiosk');
      if (!readBtn || !mathBtn) return;
      var students = (activeCls && Array.isArray(activeCls.students)) ? activeCls.students : [];
      var hasRead = students.some(function (s) {
        var d = s.domain || (activeCls && activeCls.domain) || 'reading';
        return d === 'reading' || d === 'combined';
      });
      var hasMath = students.some(function (s) {
        var d = s.domain || (activeCls && activeCls.domain) || 'reading';
        return d === 'math' || d === 'combined';
      });
      var dualMixed = Boolean(hasRead && hasMath && (state.domainFilter === 'all' || !state.domainFilter));
      mathBtn.hidden = !dualMixed;
      readBtn.textContent = dualMixed ? 'Launch Reading Kiosk' : 'Chromebook Class Picker';
    }

    function extractLiteTurnInToken(raw) {
      var s = String(raw || '').trim();
      if (!s) return '';
      var m = /(?:^|[#&])lite-turnin=([A-Za-z0-9_-]{20,2048})/i.exec(s);
      if (m) return m[1];
      if (/^[A-Za-z0-9_-]{40,2048}$/.test(s)) return s;
      return '';
    }

    function setKioskStatus(msg) {
      var box = $('dc-kiosk-status');
      if (!box) return;
      var txt = String(msg || '').trim();
      box.textContent = txt;
      box.hidden = !txt;
    }

    function isStudentUnplacedForDomain(st, useMath) {
      if (!st) return false;
      var domRaw = useMath ? st.mathStep : st.readingStep;
      if (domRaw === 'place') return true;
      if (st.unplaced === true) {
        if (typeof domRaw === 'number' && domRaw >= 1) return false;
        return true;
      }
      return false;
    }

    function buildStudentLaunchUrl(st, syncInfo, liteToken, preferMath) {
      var useTyping = Boolean((state && state.domainFilter === 'typing') || (st && st.domain === 'typing'));
      if (useTyping) {
        var tRel = 'packets-typing.html#student=' + encodeURIComponent(st ? st.code : '') + '&zen=1';
        if (st && st.untimedMode) {
          tRel += '&untimed=1';
        }
        if (st && st.homeLanguage && String(st.homeLanguage).trim().toLowerCase() !== 'en') {
          tRel += '&lang=' + encodeURIComponent(String(st.homeLanguage).trim().toLowerCase());
        }
        if (syncInfo && syncInfo.hub && syncInfo.token) {
          tRel += '&hub=' + encodeURIComponent(syncInfo.hub) + '&syncToken=' + encodeURIComponent(syncInfo.token);
          if (syncInfo.mode === 'apps_script' && !/^https:\/\/script\.google(?:usercontent)?\.com\//i.test(syncInfo.hub)) {
            tRel += '&hubMode=apps_script';
          }
        }
        if (typeof window !== 'undefined' && window.location && /^https?:/.test(window.location.protocol)) {
          var tDir = window.location.href.replace(/[^/]*([?#].*)?$/, '');
          return tDir + tRel;
        }
        return tRel;
      }
      var useMath = (st && st.domain === 'math') || (st && st.domain === 'combined' && preferMath);
      var page = useMath ? 'packets-math-pathway.html' : 'packets-pathway.html';
      var unplaced = isStudentUnplacedForDomain(st, useMath);
      var rel;
      if (unplaced) {
        rel = page + '#step=place&placement=1&student=' + encodeURIComponent(st.code) + '&zen=1';
      } else {
        var chosenStep = useMath ? (st.mathStep || st.currentStep || 1) : (st.readingStep || st.currentStep || 1);
        rel = page + '#step=' + Number(chosenStep) + '&student=' + encodeURIComponent(st.code) + '&zen=1';
      }
      if (st && st.untimedMode) {
        rel += '&untimed=1';
      }
      if (st && st.homeLanguage && String(st.homeLanguage).trim().toLowerCase() !== 'en') {
        rel += '&lang=' + encodeURIComponent(String(st.homeLanguage).trim().toLowerCase());
      }
      if (st && st.weeklyGoalMin && isFinite(Number(st.weeklyGoalMin)) && Math.round(Number(st.weeklyGoalMin)) !== 45) {
        var clampedGoal = Math.max(15, Math.min(120, Math.round(Number(st.weeklyGoalMin))));
        rel += '&goal=' + encodeURIComponent(String(clampedGoal));
      }
      if (st && Array.isArray(st.clearedAlertIds) && st.clearedAlertIds.length) {
        var domAlerts = st.clearedAlertIds.filter(function (aid) {
          var sId = String(aid || '');
          if (!sId) return false;
          var isMathAl = /^(?:math_|di-math-s)/i.test(sId);
          if (st.domain === 'combined') return useMath ? isMathAl : !isMathAl;
          return useMath ? (isMathAl || !/^step\d+:/i.test(sId)) : !isMathAl;
        });
        if (domAlerts.length) {
          rel += '&clearAlert=' + encodeURIComponent(domAlerts.join(','));
        }
      }
      if (syncInfo && syncInfo.hub && syncInfo.token) {
        rel += '&hub=' + encodeURIComponent(syncInfo.hub) + '&syncToken=' + encodeURIComponent(syncInfo.token);
        if (syncInfo.mode === 'apps_script' && !/^https:\/\/script\.google(?:usercontent)?\.com\//i.test(syncInfo.hub)) {
          rel += '&hubMode=apps_script';
        }
      }
      if (liteToken) {
        rel += '&lite-turnin=' + encodeURIComponent(liteToken);
      }
      if (typeof window !== 'undefined' && window.location && /^https?:/.test(window.location.protocol)) {
        return new URL(rel, window.location.href).href;
      }
      return rel;
    }

    async function downloadParentQrTakeHomeSheet() {
      if (!state.dataset) return;
      var activeCls = state.dataset.classDashboards[state.activeClassId];
      if (!activeCls) return;
      var studentsList = (state.domainFilter && state.domainFilter !== 'all' && Array.isArray(state.lastFilteredStudents) && state.lastFilteredStudents.length)
        ? state.lastFilteredStudents
        : (activeCls.students || []);
      if (!studentsList.length) return;
      var lang = ($('dc-note-lang') && $('dc-note-lang').value) ? String($('dc-note-lang').value).trim().toLowerCase() : 'en';
      var isMathClass = state.domainFilter === 'math' || activeCls.domain === 'math' || (studentsList.length > 0 && studentsList.every(function (st) { return st.domain === 'math'; }));
      var includeSync = Boolean($('dc-qr-include-sync') && $('dc-qr-include-sync').checked && state.liveMode && syncClient && syncClient.isConfigured());
      var liteToken = extractLiteTurnInToken($('dc-qr-mailbox-link') ? $('dc-qr-mailbox-link').value : '');
      var cfg = includeSync && typeof syncClient.getConfig === 'function' ? syncClient.getConfig() : null;

      var entries = [];
      for (var i = 0; i < studentsList.length; i += 1) {
        var st = studentsList[i];
        var syncInfo = null;
        // Write-only per-student sync token ONLY — never use educator cfg.token!
        if (includeSync && cfg && (cfg.mode === 'self_hosted' || cfg.mode === 'apps_script') && cfg.endpointUrl && typeof syncClient.issueStudentSyncToken === 'function') {
          try {
            var tokJson = await syncClient.issueStudentSyncToken(st.code, 7);
            if (tokJson && tokJson.token) {
              syncInfo = { hub: cfg.endpointUrl, token: tokJson.token, mode: cfg.mode };
            }
          } catch (_) {}
        }
        var isDual = Boolean(st && st.domain === 'combined' && (!state.domainFilter || state.domainFilter === 'all'));
        var useMath = !isDual && ((st && st.domain === 'math') || (st && st.domain === 'combined' && isMathClass));
        var syncLabel = syncInfo ? 'Hub Sync' : (liteToken ? 'Mailbox Lite' : '');
        if (isDual) {
          var rUnp = isStudentUnplacedForDomain(st, false);
          var mUnp = isStudentUnplacedForDomain(st, true);
          entries.push({
            code: st.code,
            readingUrl: buildStudentLaunchUrl(st, syncInfo, liteToken, false),
            readingStep: rUnp ? 'place' : Math.max(1, Math.min(16, Math.round(Number(st.readingStep || st.currentStep) || 1))),
            mathUrl: buildStudentLaunchUrl(st, syncInfo, liteToken, true),
            mathStep: mUnp ? 'place' : Math.max(1, Math.min(17, Math.round(Number(st.mathStep || st.currentStep) || 1))),
            syncNote: syncLabel,
          });
        } else if (useMath) {
          var mUnpSingle = isStudentUnplacedForDomain(st, true);
          entries.push({
            code: st.code,
            mathUrl: buildStudentLaunchUrl(st, syncInfo, liteToken, true),
            mathStep: mUnpSingle ? 'place' : Math.max(1, Math.min(17, Math.round(Number(st.mathStep || st.currentStep) || 1))),
            syncNote: syncLabel,
          });
        } else {
          var rUnpSingle = isStudentUnplacedForDomain(st, false);
          entries.push({
            code: st.code,
            readingUrl: buildStudentLaunchUrl(st, syncInfo, liteToken, false),
            readingStep: rUnpSingle ? 'place' : Math.max(1, Math.min(16, Math.round(Number(st.readingStep || st.currentStep) || 1))),
            syncNote: syncLabel,
          });
        }
      }
      var html = buildParentQrTakeHomeDocument(entries, {
        lang: lang,
        className: (activeCls.classInfo && activeCls.classInfo.name) || activeCls.name || '',
      });
      var clsSlug = String((activeCls.classInfo && activeCls.classInfo.id) || state.activeClassId || 'class').replace(/[^a-z0-9_-]/gi, '-');
      var fileName = 'parent-take-home-qr-sheet-' + clsSlug + '-' + lang + '.html';
      downloadBlob(fileName, html, 'text/html;charset=utf-8');
      setKioskStatus('Downloaded ' + fileName + ' (' + entries.length + ' family QR card' + (entries.length === 1 ? '' : 's') + ', language: ' + lang.toUpperCase() + ', code names only, zero scripts).');
    }

    async function renderCodeCards() {
      var host = $('dc-badges-sheet');
      if (!host || !state.dataset) return;
      var activeCls = state.dataset.classDashboards[state.activeClassId];
      if (!activeCls) return;
      clear(host);
      host.hidden = false;
      var studentsList = (state.domainFilter && state.domainFilter !== 'all' && Array.isArray(state.lastFilteredStudents) && state.lastFilteredStudents.length)
        ? state.lastFilteredStudents
        : (activeCls.students || []);
      var isMathClass = state.domainFilter === 'math' || activeCls.domain === 'math' || (studentsList.length > 0 && studentsList.every(function (st) { return st.domain === 'math'; }));
      var isCombinedQr = studentsList.some(function (st) { return st.domain === 'math'; }) && studentsList.some(function (st) { return st.domain !== 'math'; });
      host.appendChild(el('h2', '', 'Printable QR Student Launch Cards — ' + (activeCls.classInfo ? activeCls.classInfo.name : 'Class')));
      var includeSync = Boolean($('dc-qr-include-sync') && $('dc-qr-include-sync').checked && state.liveMode && syncClient && syncClient.isConfigured());
      var liteToken = extractLiteTurnInToken($('dc-qr-mailbox-link') ? $('dc-qr-mailbox-link').value : '');
      var cfg = includeSync ? syncClient.getConfig() : null;
      var pathwayName = isCombinedQr ? 'Guided Reading & Math Pathway' : (isMathClass ? 'Guided Math Pathway' : 'Guided Reading Pathway');
      host.appendChild(el('p', 'hint', includeSync
        ? ('Cut out cards so learners scan their QR badge to open their ' + pathwayName + ' step with a 7-day student Hub sync token (scoped to this learner, revocable in Learner Deep-Dive).')
        : (liteToken
          ? ('Cut out cards so learners scan their QR badge on any Chromebook or tablet to open their exact ' + pathwayName + ' step with zero-server encrypted Google Mailbox Lite turn-in pre-connected.')
          : ('Cut out cards so learners scan their QR badge on any Chromebook or tablet to open their exact ' + pathwayName + ' step without passwords.'))));
      var icons = ['🦊', '🦉', '🐦', '🐻', '🐢', '🐬', '🦋', '🦌', '🐝', '🐋', '🐧', '🦝'];
      var grid = el('div', 'dc-badges-grid');
      for (var idx = 0; idx < studentsList.length; idx += 1) {
        var st = studentsList[idx];
        var syncInfo = null;
        if (includeSync && cfg && (cfg.mode === 'self_hosted' || cfg.mode === 'apps_script') && cfg.endpointUrl && typeof syncClient.issueStudentSyncToken === 'function') {
          try {
            var tokJson = await syncClient.issueStudentSyncToken(st.code, 7);
            if (tokJson && tokJson.token) {
              syncInfo = { hub: cfg.endpointUrl, token: tokJson.token, mode: cfg.mode };
            }
          } catch (_) {}
        }
        var card = el('div', 'dc-code-card');
        card.setAttribute('data-qr-card', st.code);
        card.appendChild(el('strong', '', icons[idx % icons.length] + ' ' + (st.displayAlias || st.code)));
        var isDualCard = Boolean(st && st.domain === 'combined' && (!state.domainFilter || state.domainFilter === 'all'));
        if (isDualCard) {
          card.classList.add('dc-code-card-dual');
          var rUnpCard = isStudentUnplacedForDomain(st, false);
          var mUnpCard = isStudentUnplacedForDomain(st, true);
          var rStep = Math.max(1, Math.min(16, Math.round(Number(st.readingStep || st.currentStep) || 1)));
          var mStep = Math.max(1, Math.min(17, Math.round(Number(st.mathStep || st.currentStep) || 1)));
          var rUrl = buildStudentLaunchUrl(st, syncInfo, liteToken, false);
          var mUrl = buildStudentLaunchUrl(st, syncInfo, liteToken, true);
          card.setAttribute('data-qr-launch-url', rUrl);
          card.setAttribute('data-qr-math-url', mUrl);
          card.setAttribute('data-qr-dual', 'true');
          var dualWrap = el('div', 'dc-dual-qr-pair');
          var rSlot = el('div', 'dc-dual-qr-slot');
          rSlot.appendChild(el('span', 'dc-dual-qr-label', rUnpCard ? 'Reading · Quick Placement' : ('Reading · Step ' + rStep)));
          var rSvg = buildQrSvg(rUrl);
          rSlot.appendChild(rSvg || el('div', 'dc-qr-fallback', 'QR unavailable — type code on launcher'));
          dualWrap.appendChild(rSlot);
          var mSlot = el('div', 'dc-dual-qr-slot');
          mSlot.appendChild(el('span', 'dc-dual-qr-label', mUnpCard ? 'Math · Quick Placement' : ('Math · Step ' + mStep)));
          var mSvg = buildQrSvg(mUrl);
          mSlot.appendChild(mSvg || el('div', 'dc-qr-fallback', 'QR unavailable — type code on launcher'));
          dualWrap.appendChild(mSlot);
          card.appendChild(dualWrap);
          card.appendChild(el('p', '', 'Code: ' + st.code));
          card.appendChild(el('p', 'hint', 'Dual QR: ' + (rUnpCard ? 'Reading Quick Placement' : ('Reading Step ' + rStep)) + ' & ' + (mUnpCard ? 'Math Quick Placement' : ('Math Step ' + mStep)) + (syncInfo ? ' · Hub sync' : '') + (liteToken ? ' · Mailbox Lite' : '')));
        } else {
          var useMathCard = (st && st.domain === 'math') || (st && st.domain === 'combined' && isMathClass);
          var isCardUnplaced = isStudentUnplacedForDomain(st, useMathCard);
          var cardStep = Math.max(1, Math.min(useMathCard ? 17 : 16, Math.round(Number(useMathCard ? (st.mathStep || st.currentStep) : (st.readingStep || st.currentStep)) || 1)));
          var launchUrl = buildStudentLaunchUrl(st, syncInfo, liteToken, isMathClass);
          card.setAttribute('data-qr-launch-url', launchUrl);
          var qrSvg = buildQrSvg(launchUrl);
          card.appendChild(qrSvg || el('div', 'dc-qr-fallback', 'QR unavailable — type code on launcher'));
          card.appendChild(el('p', '', 'Code: ' + st.code));
          var stBridge = cardStep >= 14 && useMathCard ? ' (Secondary)' : (cardStep >= 11 ? (useMathCard ? ' (Bridge)' : ' (PowerUp)') : '');
          var domLbl = (isCombinedQr || st.domain === 'combined') ? (useMathCard ? ' · Math' : ' · Reading') : '';
          var startLine = isCardUnplaced
            ? ('Start: Quick Placement (Day 1)' + domLbl + (syncInfo ? ' · Hub sync' : '') + (liteToken ? ' · Mailbox Lite' : ''))
            : ('Start: Step ' + cardStep + stBridge + domLbl + (syncInfo ? ' · Hub sync' : '') + (liteToken ? ' · Mailbox Lite' : ''));
          card.appendChild(el('p', 'hint', startLine));
        }
        grid.appendChild(card);
      }
      host.appendChild(grid);
      var row = el('div', 'dc-actions dc-no-print');
      var pr = el('button', 'dc-btn dc-btn-primary', 'Print QR Student Cards');
      pr.type = 'button';
      pr.addEventListener('click', printSheetOnly);
      var parentBtn = el('button', 'dc-btn', 'Download Parent/Caregiver Take-Home QR Sheet (.html)');
      parentBtn.type = 'button';
      parentBtn.id = 'dc-cards-download-parent-qr';
      parentBtn.addEventListener('click', downloadParentQrTakeHomeSheet);
      var hd = el('button', 'dc-btn', 'Hide Code Cards');
      hd.type = 'button';
      hd.addEventListener('click', function () { host.hidden = true; });
      row.appendChild(pr);
      row.appendChild(parentBtn);
      row.appendChild(hd);
      host.appendChild(row);
    }

    function syncQrOptionAvailability() {
      var cb = $('dc-qr-include-sync');
      if (!cb) return;
      var cfg = (syncClient && typeof syncClient.getConfig === 'function') ? syncClient.getConfig() : null;
      var supportedMode = Boolean(cfg && (cfg.mode === 'self_hosted' || cfg.mode === 'apps_script'));
      var liveReady = Boolean(state.liveMode && syncClient && syncClient.isConfigured() && supportedMode && state.sourceKind !== 'class_mailbox');
      cb.disabled = !liveReady;
      if (!liveReady) cb.checked = false;
      cb.title = liveReady
        ? 'Embed a 7-day student Hub sync token in each student QR card fragment (self-hosted Docker or Google Workspace Apps Script Hub).'
        : 'Connect to a live District Hub (self-hosted Docker or Google Workspace Apps Script) to issue student QR sync tokens.';
    }

    function openChromebookKiosk(domainOverride) {
      if (!state.dataset) return;
      var activeCls = state.dataset.classDashboards[state.activeClassId];
      if (!activeCls || !Array.isArray(activeCls.students) || !activeCls.students.length) return;
      var rawList = (state.domainFilter && state.domainFilter !== 'all' && Array.isArray(state.lastFilteredStudents) && state.lastFilteredStudents.length)
        ? state.lastFilteredStudents
        : activeCls.students;
      var explicitDom = (domainOverride === 'math' || domainOverride === 'reading') ? domainOverride : '';
      var isMathClass = explicitDom
        ? explicitDom === 'math'
        : (state.domainFilter === 'math' || activeCls.domain === 'math' || rawList.every(function (st) { return (st.domain || activeCls.domain || 'reading') === 'math'; }));
      var targetDom = isMathClass ? 'math' : 'reading';
      var list = rawList.filter(function (st) {
        var sd = st.domain || activeCls.domain || 'reading';
        return sd === 'combined' || sd === targetDom;
      });
      if (!list.length) list = rawList;
      var maxStep = isMathClass ? 17 : 16;
      var rosterParam = list.map(function (st) {
        var rawStep = isMathClass
          ? (st.mathStep != null ? st.mathStep : st.currentStep)
          : (st.readingStep != null ? st.readingStep : st.currentStep);
        var chosenStep = Number(rawStep) || 0;
        var isUnplaced = Boolean(
          st.unplaced === true
          || rawStep === 'place'
          || (st.sessionCount === 0 && chosenStep <= 1)
          || (st.sessionCount == null && Number(st.weeklyMinutes || 0) === 0 && st.firstTryPct == null && !(st.needsTeacherAlerts && st.needsTeacherAlerts.length) && chosenStep <= 1)
        );
        return encodeURIComponent(st.code) + ':' + (isUnplaced ? 'place' : Math.max(1, Math.min(maxStep, Math.round(chosenStep))));
      }).join(',');
      var liteToken = extractLiteTurnInToken($('dc-qr-mailbox-link') ? $('dc-qr-mailbox-link').value : '');
      var url = (isMathClass ? 'packets-math-pathway.html#zen=1&kiosk=' : 'packets-pathway.html#zen=1&roster=') + rosterParam;
      // SECURITY INVARIANT: Educator Hub tokens (cfg.token) are NEVER added to shared student Kiosk URLs.
      var includeSyncChecked = Boolean($('dc-qr-include-sync') && $('dc-qr-include-sync').checked);
      if (includeSyncChecked) {
        var secMsg = 'Educator Hub tokens are never added to shared Kiosk URLs. Use per-student QR cards (write-only student tokens) or Mailbox Lite for shared Chromebooks.';
        setKioskStatus(secMsg);
        if ($('dc-connect-status') && state.liveMode) $('dc-connect-status').textContent = secMsg;
      } else {
        setKioskStatus('');
      }
      if (liteToken) {
        url += '&lite-turnin=' + encodeURIComponent(liteToken);
      }
      window.open(url, '_blank', 'noopener');
    }

    function exportConsolidatedCsv() {
      if (!state.dataset) return;
      var activeCls = state.dataset.classDashboards[state.activeClassId];
      if (!activeCls) return;
      var header = [
        'learner_code', 'domain', 'class_id', 'current_step', 'secondary_track', 'weekly_minutes', 'weekly_goal_min',
        'usage_status', 'first_try_pct', 'needs_teacher_count',
        'oral_accuracy_pct', 'oral_sc', 'oral_wcpm_delta', 'teacher_checks_count', 'latest_check_observation',
      ];
      var lines = [header.join(',')];
      (activeCls.students || []).forEach(function (st) {
        var dom = st.domain || activeCls.domain || 'reading';
        var checks = Array.isArray(st.teacherChecks) ? st.teacherChecks : [];
        var latestObs = checks.length ? formatCheckObservation(checks[0].observation) : '';
        lines.push([
          st.code,
          dom,
          st.classId,
          st.currentStep != null ? st.currentStep : '',
          st.secondaryTrack || '',
          st.weeklyMinutes,
          st.weeklyGoalMin,
          st.usageStatus,
          st.firstTryPct == null ? '' : st.firstTryPct,
          (st.needsTeacherAlerts || []).length,
          st.latestOralAccuracy != null ? st.latestOralAccuracy : '',
          (st.latestOralSc != null ? st.latestOralSc : (st.latestSelfCorrections != null ? st.latestSelfCorrections : '')),
          st.wcpmDelta != null ? st.wcpmDelta : '',
          checks.length,
          latestObs,
        ].map(csvCell).join(','));
      });
      downloadBlob('district-console-' + (state.activeClassId || 'class') + '.csv', lines.join('\n') + '\n', 'text/csv;charset=utf-8');
    }

    function exportFilteredCsv() {
      if (!state.dataset) return;
      var activeCls = state.dataset.classDashboards[state.activeClassId];
      if (!activeCls) return;
      var rowsList = Array.isArray(state.lastFilteredStudents) ? state.lastFilteredStudents : (activeCls.students || []);
      var csvText = buildFilteredRosterCsv(rowsList, activeCls.domain || 'reading');
      var suffix = String(state.rosterFilter || 'all') + (String(state.rosterQuery || '').trim() ? '-search' : '');
      downloadBlob('filtered-roster-' + suffix.replace(/[^a-z0-9_-]/gi, '-') + '.csv', csvText, 'text/csv;charset=utf-8');
    }


    function syncModeUi() {
      var mode = $('dc-hub-mode') ? $('dc-hub-mode').value : 'self_hosted';
      var urlLbl = $('dc-hub-url-label');
      var urlInp = $('dc-hub-url');
      var tokLbl = $('dc-hub-token-label');
      var tokInp = $('dc-hub-token');
      var btn = $('dc-connect-btn');
      var hint = $('dc-hub-mode-hint');
      if (mode === 'class_mailbox') {
        if (urlLbl) urlLbl.textContent = 'Full Class Mailbox Web App URL (/exec)';
        if (urlInp) urlInp.placeholder = 'https://script.google.com/macros/s/.../exec';
        if (tokLbl) tokLbl.textContent = 'Full Class Mailbox private admin token (never saved)';
        if (tokInp) tokInp.placeholder = 'Admin token from your Full Class Mailbox';
        if (btn) btn.textContent = 'Pull Class Mailbox Submissions';
        if (hint) hint.textContent = 'Reads saved Google Drive submissions directly from your existing Full Class Mailbox Web App (POST text/plain; zero extra Apps Script needed).';
      } else if (mode === 'apps_script') {
        if (urlLbl) urlLbl.textContent = 'Google Workspace District Hub URL (/exec)';
        if (urlInp) urlInp.placeholder = 'https://script.google.com/macros/s/.../exec';
        if (tokLbl) tokLbl.textContent = 'District RBAC token (teacher, principal, or admin)';
        if (tokInp) tokInp.placeholder = 'Token from District Hub Script Properties';
        if (btn) btn.textContent = 'Connect & Load Live Hub';
        if (hint) hint.textContent = 'Connects to your district Google Sheets District Hub Web App for multi-school RBAC, backpacks, and overrides.';
      } else {
        if (urlLbl) urlLbl.textContent = 'District Hub URL';
        if (urlInp) urlInp.placeholder = 'https://reading.mydistrict.org or http://localhost:8787';
        if (tokLbl) tokLbl.textContent = 'District RBAC token (teacher, principal, or admin)';
        if (tokInp) tokInp.placeholder = 'Issued by your district IT admin';
        if (btn) btn.textContent = 'Connect & Load Live Hub';
        if (hint) hint.textContent = 'Point to your self-hosted Docker Hub (district-hub/), Google Workspace District Hub, or existing Full Class Mailbox Web App URL.';
      }
    }

    function syncSnapshotButton() {
      var btn = $('dc-save-snapshot-btn');
      if (!btn) return;
      btn.hidden = !(Array.isArray(state.loadedSessions) && state.loadedSessions.length > 0);
    }

    function saveLocalSnapshot() {
      if (!state.dataset) return;
      var paceW = $('dc-pace-weeks') ? Math.max(1, Math.min(8, Math.round(Number($('dc-pace-weeks').value) || 3))) : 3;
      var snap = buildOfflineSnapshot(state.dataset, {
        source: state.sourceKind || 'class_mailbox',
        activeClassId: state.activeClassId,
        paceWeeks: paceW,
        mergedSessionIds: state.dataset.mergedSessionIds || [],
        rawSessions: Array.isArray(state.loadedSessions) && state.loadedSessions.length ? state.loadedSessions : null,
      });
      if (!snap) return;
      var dateTag = new Date().toISOString().slice(0, 10);
      var fname = state.sourceKind === 'class_mailbox'
        ? ('class-mailbox-snapshot-' + dateTag + '.json')
        : ('alloflow-class-snapshot-' + dateTag + '.json');
      downloadBlob(fname, JSON.stringify(snap, null, 2), 'application/json;charset=utf-8');
      if ($('dc-local-status')) $('dc-local-status').textContent = 'Saved portable offline snapshot (' + fname + ', code names only). Drop it back here anytime to resume.';
    }

    async function postMailboxJson(endpointUrl, payload) {
      var fetchFn = (root && typeof root.fetch === 'function') ? root.fetch : (typeof fetch === 'function' ? fetch : null);
      if (!fetchFn) throw new Error('Network fetch is unavailable in this browser.');
      var resp = await fetchFn(endpointUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        redirect: 'follow',
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
        body: JSON.stringify(payload),
      });
      if (!resp || !resp.ok) {
        throw new Error('Class Mailbox returned HTTP ' + (resp ? resp.status : 'error') + '.');
      }
      var raw = typeof resp.text === 'function' ? await resp.text() : JSON.stringify(await resp.json());
      var parsed = safeJsonParse(raw);
      if (!parsed || typeof parsed !== 'object') {
        throw new Error('Class Mailbox returned an unreadable response.');
      }
      return parsed;
    }

    var mailboxPage = null;
    var mailboxGeneration = 0;
    function clearMailboxPage() {
      mailboxGeneration++;
      mailboxPage = null;
      if ($('dc-mailbox-more')) $('dc-mailbox-more').hidden = true;
    }
    async function pullClassMailbox(rawUrl, rawToken, append) {
      var status = $('dc-connect-status');
      var urlCheck = validateClassMailboxUrl(rawUrl);
      if (!urlCheck.ok) {
        if (status) status.textContent = urlCheck.error;
        return;
      }
      var token = String(rawToken || '').trim();
      if (!token) {
        if (status) status.textContent = 'Enter your Full Class Mailbox private admin token.';
        return;
      }
      if (token.indexOf('lite1_') === 0) {
        if (status) status.textContent = MAILBOX_LITE_HONEST_MSG;
        return;
      }
      var previous = append && mailboxPage;
      if (append && (!previous || previous.url !== urlCheck.url || previous.dataset !== state.loadedSessions)) {
        clearMailboxPage();
        if (status) status.textContent = 'The data source changed. Pull the mailbox again to start a fresh check.';
        return;
      }
      if (!append) clearMailboxPage();
      var generation = mailboxGeneration, dataset = state.loadedSessions;
      if ($('dc-connect-btn')) $('dc-connect-btn').disabled = true;
      if ($('dc-mailbox-more')) $('dc-mailbox-more').disabled = true;
      if (status) status.textContent = 'Checking Full Class Mailbox...';
      try {
        var hello = await postMailboxJson(urlCheck.url, { a: 'hello' });
        if (hello && hello.lite === true) {
          if (status) status.textContent = MAILBOX_LITE_HONEST_MSG;
          return;
        }
        if (!hello || hello.ok !== true) {
          throw new Error('This endpoint did not answer as a Full Class Mailbox.');
        }
        if (!(Number(hello.v) >= 29)) {
          throw new Error('Your Full Class Mailbox is v' + hello.v + '. Redeploy v29 or newer to pull Drive submissions.');
        }

        if (status) status.textContent = 'Listing Google Drive submissions from Full Class Mailbox...';
        if (generation !== mailboxGeneration) return;
        var request = { a: 'listsubmissions', admin: token, all: true };
        if (previous) request.before = previous.next;
        var listResp = await postMailboxJson(urlCheck.url, request);
        if (!listResp || listResp.ok !== true) {
          var reason = listResp && listResp.e;
          if (reason === 'not-admin') throw new Error('Admin token was rejected by this Full Class Mailbox.');
          if (reason === 'live-only') {
            if (status) status.textContent = MAILBOX_LITE_HONEST_MSG;
            return;
          }
          if (reason === 'rate-limited') throw new Error('Class Mailbox is busy. Try again in a minute.');
          throw new Error('Could not list Drive submissions (' + String(reason || 'error') + ').');
        }

        var items = Array.isArray(listResp.items)
          ? listResp.items
          : (Array.isArray(listResp.submissions) ? listResp.submissions : []);
        if (!Array.isArray(listResp.items) && !Array.isArray(listResp.submissions)) throw new Error('Invalid Drive submission list.');
        var incomplete = listResp.complete === false || !!(previous && previous.incomplete);
        var more = Math.max(0, Number(listResp.more) || 0) + Math.max(0, items.length - 300);
        if (!items.length) {
          if (status) status.textContent = incomplete || more ? 'The Drive list is incomplete. Check again before reporting results.'
            : 'Connected to Full Class Mailbox — 0 Drive submissions found yet (admin token not saved).';
          return;
        }

        var sessions = previous ? previous.sessions.slice() : [];
        var pulledFiles = previous ? previous.pulled : 0;
        var skipped = previous ? previous.skipped : 0;
        var maxItems = Math.min(items.length, 300);
        for (var i = 0; i < maxItems; i += 1) {
          if (generation !== mailboxGeneration || dataset !== state.loadedSessions) return;
          if (status) status.textContent = 'Reading Drive submission ' + (i + 1) + ' of ' + maxItems + '…';
          var item = items[i];
          if (!item || typeof item !== 'object') { skipped++; continue; }
          var subName = typeof item.n === 'string' && item.n ? item.n : '';
          var subId = typeof item.id === 'string' && item.id ? item.id : '';
          var fileKey = subName || subId;
          if (!fileKey) { skipped++; continue; }

          var assembled = '';
          var totalParts = 1;
          var fetchedOk = false;
          for (var part = 1; part <= totalParts && part <= 60; part += 1) {
            var reqBody = subName
              ? { a: 'getsubmission', admin: token, n: subName, part: part }
              : { a: 'getsubmission', admin: token, id: subId, n: subId, part: part };
            var subResp = await postMailboxJson(urlCheck.url, reqBody);
            if (!subResp || subResp.ok !== true) {
              fetchedOk = false;
              break;
            }
            var chunk = '';
            if (typeof subResp.data === 'string') chunk = subResp.data;
            else if (typeof subResp.content === 'string') chunk = subResp.content;
            else if (subResp.submission && typeof subResp.submission === 'object') chunk = JSON.stringify(subResp.submission);
            else if (subResp.payload && typeof subResp.payload === 'object') chunk = JSON.stringify(subResp.payload);
            assembled += chunk;
            if (assembled.length > 8 * 1024 * 1024) {
              fetchedOk = false;
              break;
            }
            var parts = subResp.of == null ? 1 : Number(subResp.of);
            if (!Number.isInteger(parts) || parts < 1 || parts > 60 || (part > 1 && totalParts !== parts)
                || (subResp.part != null && subResp.part !== part) || (subResp.n && subResp.n !== fileKey)
                || (part === parts && subResp.chars != null && subResp.chars !== assembled.length)) {
              fetchedOk = false;
              break;
            }
            totalParts = parts;
            fetchedOk = true;
          }
          if (!fetchedOk || !assembled) { skipped++; continue; }
          var parsedList = await extractSessionsFromText(assembled, fileKey, reader, item);
          if (parsedList.length) { sessions = sessions.concat(parsedList); pulledFiles++; }
          else skipped++;
        }

        if (generation !== mailboxGeneration || dataset !== state.loadedSessions) return;
        var canPage = more > 0 && hello.submissionPages === 1 && typeof listResp.next === 'string'
          && /^submission-[A-Za-z0-9_-]{1,120}\.json$/.test(listResp.next) && listResp.next !== request.before;
        // Re-read the teacher credential from the input on each click.
        mailboxPage = canPage ? { url: urlCheck.url, next: listResp.next, sessions: sessions,
          dataset: dataset, pulled: pulledFiles, skipped: skipped, incomplete: incomplete } : null;
        if ($('dc-mailbox-more')) $('dc-mailbox-more').hidden = !canPage;
        var notice = (more ? ' ' + more + ' older submission(s) remain. ' + (canPage ? 'Choose Load older mailbox submissions.' : 'Update the mailbox script for paging.') : '')
          + (incomplete ? ' The mailbox index is incomplete. Check Drive for other work.' : '')
          + (skipped ? ' ' + skipped + ' file(s) could not be read as Packets results.' : '');
        if (!sessions.length) {
          if (status) status.textContent = 'No readable Packets reading results on these pages.' + notice;
          return;
        }

        var board = buildLocalBoardFromSessions(sessions, {
          source: 'class_mailbox',
          groupByClass: true,
          defaultClassId: 'class_mailbox',
          defaultClassName: 'Class Mailbox (Google Drive)',
          schoolName: 'Full Class Mailbox (Google Drive)',
          gradeBand: 'Class Mailbox',
        });
        state.liveMode = false;
        state.sourceKind = 'class_mailbox';
        state.loadedSessions = sessions;
        if (mailboxPage) mailboxPage.dataset = sessions;
        state.activeClassId = board.classes && board.classes[0] ? board.classes[0].id : 'class_mailbox';
        syncQrOptionAvailability();
        syncSnapshotButton();
        renderDataset(board);
        if ($('dc-source-fold')) $('dc-source-fold').open = !!notice;
        var stCount = board.schoolBoard ? board.schoolBoard.studentCount : 0;
        var clsCount = board.classes ? board.classes.length : 1;
        var subWord = pulledFiles === 1 ? '1 Drive submission' : (pulledFiles + ' Drive submissions');
        var stWord = stCount === 1 ? '1 student' : (stCount + ' students');
        var clsWord = clsCount === 1 ? '1 class' : (clsCount + ' classes');
        if ($('dc-source-summary')) {
          $('dc-source-summary').textContent = (notice ? 'Partial results · ' : '') + 'Full Class Mailbox loaded (' + subWord + ', ' + stWord + ' across ' + clsWord + ') — click to change or save snapshot';
        }
        if (status) {
          status.textContent = 'Pulled ' + subWord + ' from Full Class Mailbox (' + stWord + ' across ' + clsWord + '). The token stays in this tab.' + (notice || ' Click Save Local Snapshot (.json) to keep an offline copy.');
        }
      } catch (err) {
        if (status) status.textContent = 'Could not pull Class Mailbox submissions: ' + ((err && err.message) || 'check /exec URL and admin token.');
      } finally {
        if ($('dc-connect-btn')) $('dc-connect-btn').disabled = false;
        if ($('dc-mailbox-more')) $('dc-mailbox-more').disabled = false;
      }
    }

    function syncModeUi() {
      var mode = $('dc-hub-mode') ? $('dc-hub-mode').value : 'self_hosted';
      var urlLbl = $('dc-hub-url-label');
      var urlInp = $('dc-hub-url');
      var tokLbl = $('dc-hub-token-label');
      var tokInp = $('dc-hub-token');
      var btn = $('dc-connect-btn');
      var hint = $('dc-hub-mode-hint');
      function setHintWithSetupLink(text) {
        if (!hint) return;
        clear(hint);
        hint.appendChild(document.createTextNode(text + ' Setting up a hub for your team? '));
        var setupA = el('a', '', 'Open the district setup guide');
        setupA.href = 'packets-district-setup.html';
        hint.appendChild(setupA);
        hint.appendChild(document.createTextNode('.'));
      }
      if (mode === 'class_mailbox') {
        if (urlLbl) urlLbl.textContent = 'Full Class Mailbox Web App URL (/exec)';
        if (urlInp) urlInp.placeholder = 'https://script.google.com/macros/s/.../exec';
        if (tokLbl) tokLbl.textContent = 'Full Class Mailbox private admin token (never saved)';
        if (tokInp) tokInp.placeholder = 'Admin token from your Full Class Mailbox';
        if (btn) btn.textContent = 'Pull Class Mailbox Submissions';
        setHintWithSetupLink('Reads saved Google Drive submissions directly from your existing Full Class Mailbox Web App (POST text/plain; zero extra Apps Script needed).');
      } else if (mode === 'apps_script') {
        if (urlLbl) urlLbl.textContent = 'Google Workspace District Hub URL (/exec)';
        if (urlInp) urlInp.placeholder = 'https://script.google.com/macros/s/.../exec';
        if (tokLbl) tokLbl.textContent = 'District RBAC token (teacher, principal, or admin)';
        if (tokInp) tokInp.placeholder = 'Token from District Hub Script Properties';
        if (btn) btn.textContent = 'Connect & Load Live Hub';
        setHintWithSetupLink('Connects to your district Google Sheets District Hub Web App for multi-school RBAC, backpacks, and overrides.');
      } else {
        if (urlLbl) urlLbl.textContent = 'District Hub URL';
        if (urlInp) urlInp.placeholder = 'https://reading.mydistrict.org or http://localhost:8787';
        if (tokLbl) tokLbl.textContent = 'District RBAC token (teacher, principal, or admin)';
        if (tokInp) tokInp.placeholder = 'Issued by your district IT admin';
        if (btn) btn.textContent = 'Connect & Load Live Hub';
        setHintWithSetupLink('Use the address and token from your school to switch between the classes you have access to.');
      }
    }

    function syncSnapshotButton() {
      var btn = $('dc-save-snapshot-btn');
      if (!btn) return;
      btn.hidden = !(Array.isArray(state.loadedSessions) && state.loadedSessions.length > 0);
    }

    function saveLocalSnapshot() {
      if (!Array.isArray(state.loadedSessions) || !state.loadedSessions.length) return;
      var snap = {
        kind: 'alloflow-packet-results-bundle',
        schemaVersion: 1,
        source: state.sourceKind || 'class_mailbox',
        exportedAt: new Date().toISOString(),
        sessions: state.loadedSessions,
      };
      var dateTag = new Date().toISOString().slice(0, 10);
      downloadBlob('class-mailbox-snapshot-' + dateTag + '.json', JSON.stringify(snap, null, 2), 'application/json;charset=utf-8');
    }

    async function postMailboxJson(endpointUrl, payload) {
      var fetchFn = (root && typeof root.fetch === 'function') ? root.fetch : (typeof fetch === 'function' ? fetch : null);
      if (!fetchFn) throw new Error('Network fetch is unavailable in this browser.');
      var resp = await fetchFn(endpointUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        redirect: 'follow',
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
        body: JSON.stringify(payload),
      });
      if (!resp || !resp.ok) {
        throw new Error('Class Mailbox returned HTTP ' + (resp ? resp.status : 'error') + '.');
      }
      var raw = typeof resp.text === 'function' ? await resp.text() : JSON.stringify(await resp.json());
      var parsed = safeJsonParse(raw);
      if (!parsed || typeof parsed !== 'object') {
        throw new Error('Class Mailbox returned an unreadable response.');
      }
      return parsed;
    }

    var mailboxPage = null;
    var mailboxGeneration = 0;
    function clearMailboxPage() {
      mailboxGeneration++;
      mailboxPage = null;
      if ($('dc-mailbox-more')) $('dc-mailbox-more').hidden = true;
    }
    async function pullClassMailbox(rawUrl, rawToken, append) {
      var status = $('dc-connect-status');
      var urlCheck = validateClassMailboxUrl(rawUrl);
      if (!urlCheck.ok) {
        if (status) status.textContent = urlCheck.error;
        return;
      }
      var token = String(rawToken || '').trim();
      if (!token) {
        if (status) status.textContent = 'Enter your Full Class Mailbox private admin token.';
        return;
      }
      if (token.indexOf('lite1_') === 0) {
        if (status) status.textContent = MAILBOX_LITE_HONEST_MSG;
        return;
      }
      var previous = append && mailboxPage;
      if (append && (!previous || previous.url !== urlCheck.url || previous.dataset !== state.loadedSessions)) {
        clearMailboxPage();
        if (status) status.textContent = 'The data source changed. Pull the mailbox again to start a fresh check.';
        return;
      }
      if (!append) clearMailboxPage();
      var generation = mailboxGeneration, dataset = state.loadedSessions;
      if ($('dc-connect-btn')) $('dc-connect-btn').disabled = true;
      if ($('dc-mailbox-more')) $('dc-mailbox-more').disabled = true;
      if (status) status.textContent = 'Checking Full Class Mailbox...';
      try {
        var hello = await postMailboxJson(urlCheck.url, { a: 'hello' });
        if (hello && hello.lite === true) {
          if (status) status.textContent = MAILBOX_LITE_HONEST_MSG;
          return;
        }
        if (!hello || hello.ok !== true) {
          throw new Error('This endpoint did not answer as a Full Class Mailbox.');
        }
        if (!(Number(hello.v) >= 29)) {
          throw new Error('Your Full Class Mailbox is v' + hello.v + '. Redeploy v29 or newer to pull Drive submissions.');
        }

        if (status) status.textContent = 'Listing Google Drive submissions from Full Class Mailbox...';
        if (generation !== mailboxGeneration) return;
        var request = { a: 'listsubmissions', admin: token, all: true };
        if (previous) request.before = previous.next;
        var listResp = await postMailboxJson(urlCheck.url, request);
        if (!listResp || listResp.ok !== true) {
          var reason = listResp && listResp.e;
          if (reason === 'not-admin') throw new Error('Admin token was rejected by this Full Class Mailbox.');
          if (reason === 'live-only') {
            if (status) status.textContent = MAILBOX_LITE_HONEST_MSG;
            return;
          }
          if (reason === 'rate-limited') throw new Error('Class Mailbox is busy. Try again in a minute.');
          throw new Error('Could not list Drive submissions (' + String(reason || 'error') + ').');
        }

        var items = Array.isArray(listResp.items)
          ? listResp.items
          : (Array.isArray(listResp.submissions) ? listResp.submissions : []);
        if (!Array.isArray(listResp.items) && !Array.isArray(listResp.submissions)) throw new Error('Invalid Drive submission list.');
        var incomplete = listResp.complete === false || !!(previous && previous.incomplete);
        var more = Math.max(0, Number(listResp.more) || 0) + Math.max(0, items.length - 300);
        if (!items.length) {
          if (status) status.textContent = incomplete || more ? 'The Drive list is incomplete. Check again before reporting results.'
            : 'Connected to Full Class Mailbox — 0 Drive submissions found yet (admin token not saved).';
          return;
        }

        var sessions = previous ? previous.sessions.slice() : [];
        var pulledFiles = previous ? previous.pulled : 0;
        var skipped = previous ? previous.skipped : 0;
        var maxItems = Math.min(items.length, 300);
        for (var i = 0; i < maxItems; i += 1) {
          if (generation !== mailboxGeneration || dataset !== state.loadedSessions) return;
          if (status) status.textContent = 'Reading Drive submission ' + (i + 1) + ' of ' + maxItems + '…';
          var item = items[i];
          if (!item || typeof item !== 'object') { skipped++; continue; }
          var subName = typeof item.n === 'string' && item.n ? item.n : '';
          var subId = typeof item.id === 'string' && item.id ? item.id : '';
          var fileKey = subName || subId;
          if (!fileKey) { skipped++; continue; }

          var assembled = '';
          var totalParts = 1;
          var fetchedOk = false;
          for (var part = 1; part <= totalParts && part <= 60; part += 1) {
            var reqBody = subName
              ? { a: 'getsubmission', admin: token, n: subName, part: part }
              : { a: 'getsubmission', admin: token, id: subId, n: subId, part: part };
            var subResp = await postMailboxJson(urlCheck.url, reqBody);
            if (!subResp || subResp.ok !== true) {
              fetchedOk = false;
              break;
            }
            var chunk = '';
            if (typeof subResp.data === 'string') chunk = subResp.data;
            else if (typeof subResp.content === 'string') chunk = subResp.content;
            else if (subResp.submission && typeof subResp.submission === 'object') chunk = JSON.stringify(subResp.submission);
            else if (subResp.payload && typeof subResp.payload === 'object') chunk = JSON.stringify(subResp.payload);
            assembled += chunk;
            if (assembled.length > 8 * 1024 * 1024) {
              fetchedOk = false;
              break;
            }
            var parts = subResp.of == null ? 1 : Number(subResp.of);
            if (!Number.isInteger(parts) || parts < 1 || parts > 60 || (part > 1 && totalParts !== parts)
                || (subResp.part != null && subResp.part !== part) || (subResp.n && subResp.n !== fileKey)
                || (part === parts && subResp.chars != null && subResp.chars !== assembled.length)) {
              fetchedOk = false;
              break;
            }
            totalParts = parts;
            fetchedOk = true;
          }
          if (!fetchedOk || !assembled) { skipped++; continue; }
          var parsedList = await extractSessionsFromText(assembled, fileKey, reader, item);
          if (parsedList.length) { sessions = sessions.concat(parsedList); pulledFiles++; }
          else skipped++;
        }

        if (generation !== mailboxGeneration || dataset !== state.loadedSessions) return;
        var canPage = more > 0 && hello.submissionPages === 1 && typeof listResp.next === 'string'
          && /^submission-[A-Za-z0-9_-]{1,120}\.json$/.test(listResp.next) && listResp.next !== request.before;
        // Re-read the teacher credential from the input on each click.
        mailboxPage = canPage ? { url: urlCheck.url, next: listResp.next, sessions: sessions,
          dataset: dataset, pulled: pulledFiles, skipped: skipped, incomplete: incomplete } : null;
        if ($('dc-mailbox-more')) $('dc-mailbox-more').hidden = !canPage;
        var notice = (more ? ' ' + more + ' older submission(s) remain. ' + (canPage ? 'Choose Load older mailbox submissions.' : 'Update the mailbox script for paging.') : '')
          + (incomplete ? ' The mailbox index is incomplete. Check Drive for other work.' : '')
          + (skipped ? ' ' + skipped + ' file(s) could not be read as Packets results.' : '');
        if (!sessions.length) {
          if (status) status.textContent = 'No readable Packets reading results on these pages.' + notice;
          return;
        }

        var board = buildLocalBoardFromSessions(sessions, {
          source: 'class_mailbox',
          groupByClass: true,
          defaultClassId: 'class_mailbox',
          defaultClassName: 'Class Mailbox (Google Drive)',
          schoolName: 'Full Class Mailbox (Google Drive)',
          gradeBand: 'Class Mailbox',
        });
        state.liveMode = false;
        state.sourceKind = 'class_mailbox';
        state.loadedSessions = sessions;
        if (mailboxPage) mailboxPage.dataset = sessions;
        state.activeClassId = board.classes && board.classes[0] ? board.classes[0].id : 'class_mailbox';
        syncQrOptionAvailability();
        syncSnapshotButton();
        renderDataset(board);
        if ($('dc-source-fold')) $('dc-source-fold').open = !!notice;
        var stCount = board.schoolBoard ? board.schoolBoard.studentCount : 0;
        var clsCount = board.classes ? board.classes.length : 1;
        var subWord = pulledFiles === 1 ? '1 Drive submission' : (pulledFiles + ' Drive submissions');
        var stWord = stCount === 1 ? '1 student' : (stCount + ' students');
        var clsWord = clsCount === 1 ? '1 class' : (clsCount + ' classes');
        if ($('dc-source-summary')) {
          $('dc-source-summary').textContent = (notice ? 'Partial results · ' : '') + 'Full Class Mailbox loaded (' + subWord + ', ' + stWord + ' across ' + clsWord + ') — click to change or save snapshot';
        }
        if (status) {
          status.textContent = 'Pulled ' + subWord + ' from Full Class Mailbox (' + stWord + ' across ' + clsWord + '). The token stays in this tab.' + (notice || ' Click Save Local Snapshot (.json) to keep an offline copy.');
        }
      } catch (err) {
        if (status) status.textContent = 'Could not pull Class Mailbox submissions: ' + ((err && err.message) || 'check /exec URL and admin token.');
      } finally {
        if ($('dc-connect-btn')) $('dc-connect-btn').disabled = false;
        if ($('dc-mailbox-more')) $('dc-mailbox-more').disabled = false;
      }
    }


    async function connectLiveHub() {
      var status = $('dc-connect-status');
      var mode = $('dc-hub-mode') ? $('dc-hub-mode').value : 'self_hosted';
      var url = $('dc-hub-url') ? $('dc-hub-url').value.trim() : '';
      var token = $('dc-hub-token') ? $('dc-hub-token').value.trim() : '';
      if (mode === 'class_mailbox') {
        await pullClassMailbox(url, token);
        return;
      }
      if (!syncClient) return;
      var cfgRes = syncClient.configure({ mode: mode, endpointUrl: url, token: token, persist: false });
      if (!cfgRes.ok) {
        if (status) status.textContent = cfgRes.error;
        return;
      }
      if (status) status.textContent = 'Connecting to district hub...';
      try {
        var health = await syncClient.getHealth();
        var clsResp = await syncClient.listClasses();
        var classes = (clsResp && clsResp.classes) || [];
        var classDashboards = {};
        for (var i = 0; i < classes.length; i += 1) {
          var d = await syncClient.getClassDashboard(classes[i].id);
          if (d && d.dashboard) classDashboards[classes[i].id] = d.dashboard;
        }
        var distBoard = null;
        try {
          var distResp = await syncClient.getDistrictDashboard();
          if (distResp && distResp.dashboard) distBoard = distResp.dashboard;
        } catch (_) {}
        var schBoard = null;
        var firstSchoolId = classes[0] ? classes[0].school_id : '';
        if (firstSchoolId) {
          try {
            var schResp = await syncClient.getSchoolDashboard(firstSchoolId);
            if (schResp && schResp.dashboard) schBoard = schResp.dashboard;
          } catch (_) {}
        }
        state.liveMode = true;
        state.sourceKind = mode;
        state.loadedSessions = [];
        syncQrOptionAvailability();
        syncSnapshotButton();
        renderDataset({ source: 'live', classes: classes, classDashboards: classDashboards, schoolBoard: schBoard, districtBoard: distBoard });
        if ($('dc-source-fold')) $('dc-source-fold').open = false;
        var clsWord = classes.length === 1 ? '1 class' : (classes.length + ' classes');
        var roleLabel = (clsResp && clsResp.actorRole) || (health && health.authenticatedRole) || '';
        var rolePart = roleLabel ? (' · Role: ' + roleLabel.replace(/_/g, ' ')) : '';
        var tierPart = mode === 'apps_script' ? ' · Google Workspace Hub ($0/yr)' : '';
        if ($('dc-source-summary')) $('dc-source-summary').textContent = 'Connected to ' + (health.districtName || 'District Hub') + ' (' + clsWord + rolePart + ') — click to change connection';
        if (status) status.textContent = 'Connected to ' + (health.districtName || 'District Hub') + ' (' + clsWord + ' loaded' + rolePart + tierPart + ').';
      } catch (err) {
        if (status) status.textContent = 'Could not connect: ' + ((err && err.message) || 'check URL and district token');
      }
    }

    async function readDroppedFileBytes(file) {
      if (!file) return null;
      if (typeof file.arrayBuffer === 'function') {
        return new Uint8Array(await file.arrayBuffer());
      }
      if (file instanceof Uint8Array) return file;
      if (typeof FileReader === 'function' && typeof Blob === 'function' && file instanceof Blob) {
        return await new Promise(function (resolve, reject) {
          var fr = new FileReader();
          fr.onload = function () { resolve(new Uint8Array(fr.result || new ArrayBuffer(0))); };
          fr.onerror = function () { reject(new Error('Could not read ZIP file.')); };
          fr.readAsArrayBuffer(file);
        });
      }
      return null;
    }

    function decodeUtf8Bytes(arr) {
      if (typeof TextDecoder === 'function') return new TextDecoder('utf-8').decode(arr);
      var s = '';
      for (var k = 0; k < arr.length; k += 1) s += String.fromCharCode(arr[k]);
      try { return decodeURIComponent(escape(s)); } catch (_) { return s; }
    }

    async function unpackDroppedZipEntries(file) {
      var bytes = null;
      try { bytes = await readDroppedFileBytes(file); } catch (_) { return []; }
      if (!bytes || !bytes.length) return [];
      if (reader && typeof reader.unpackZip === 'function') {
        try {
          var uz = await reader.unpackZip(bytes);
          if (uz && uz.ok && Array.isArray(uz.entries) && uz.entries.length) {
            return uz.entries.map(function (e) { return { name: e.name || 'entry', text: e.text || '' }; });
          }
        } catch (_) {}
      }
      var zipLib = (root && root.AlloPacketZip) || (typeof window !== 'undefined' && window.AlloPacketZip) || null;
      if (zipLib && typeof zipLib.readZip === 'function') {
        try {
          var stored = zipLib.readZip(bytes);
          if (Array.isArray(stored) && stored.length) {
            var decoded = [];
            stored.forEach(function (entry) {
              if (!entry || !entry.name || !entry.bytes) return;
              var nm = String(entry.name);
              if (/(?:^|\/)(?:__MACOSX|\._|desktop\.ini|thumbs\.db)/i.test(nm)) return;
              if (!/\.(csv|json)$/i.test(nm)) return;
              decoded.push({ name: nm, text: decodeUtf8Bytes(entry.bytes) });
            });
            if (decoded.length) return decoded;
          }
        } catch (_) {}
      }
      return [];
    }

    function startDay1RosterFromEntries(entries, opts) {
      var o = opts && typeof opts === 'object' ? opts : {};
      var dom = (o.domain === 'math' || o.domain === 'combined') ? o.domain : 'reading';
      var domName = dom === 'math' ? 'Math Pathway' : (dom === 'combined' ? 'Reading + Math' : 'Reading Pathway');
      var shouldAppend = Boolean(o.appendClass && !state.liveMode && state.dataset && state.dataset.classDashboards);

      if (shouldAppend) {
        var existingDs = state.dataset;
        var baseSlug = cleanSingleLine(o.className || '', 48).toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 32);
        var nextNum = (Array.isArray(existingDs.classes) ? existingDs.classes.length : 0) + 1;
        var newClsId = baseSlug ? ('cls_' + baseSlug) : ('cls_day1_p' + nextNum);
        while (existingDs.classDashboards[newClsId]) {
          nextNum += 1;
          newClsId = (baseSlug ? ('cls_' + baseSlug + '_') : 'cls_day1_p') + nextNum;
        }
        var periodTitle = cleanSingleLine(o.className || ('Period ' + nextNum + ' — ' + domName), 80);
        var periodDs = buildDay1RosterDataset(entries, {
          domain: dom,
          classId: newClsId,
          className: periodTitle,
        });
        var newMeta = periodDs.classes[0];
        var newDash = periodDs.classDashboards[newClsId];
        var schoolIdExisting = (existingDs.schoolBoard && existingDs.schoolBoard.school && existingDs.schoolBoard.school.id) || (existingDs.classes && existingDs.classes[0] && existingDs.classes[0].school_id) || 'day1_school';
        if (newMeta) newMeta.school_id = schoolIdExisting;
        if (newDash && newDash.classInfo) newDash.classInfo.school_id = schoolIdExisting;
        if (!Array.isArray(existingDs.classes)) existingDs.classes = [];
        existingDs.classes.push(newMeta);
        existingDs.classDashboards[newClsId] = newDash;
        if (existingDs.schoolBoard) {
          if (!Array.isArray(existingDs.schoolBoard.classes)) existingDs.schoolBoard.classes = [];
          existingDs.schoolBoard.classes.push({
            id: newClsId,
            name: periodTitle,
            gradeBand: 'Day-1 Setup',
            studentCount: newDash ? newDash.students.length : 0,
            usageMetPct: 0,
            activeAlerts: 0,
          });
        }
        recomputeDatasetAggregates(existingDs);
        state.activeClassId = newClsId;
        state.domainFilter = 'all';
        state.rosterQuery = '';
        state.rosterFilter = 'all';
        document.querySelectorAll('[data-dc-domain-pill]').forEach(function (btn) {
          btn.setAttribute('aria-pressed', btn.getAttribute('data-dc-domain-pill') === 'all' ? 'true' : 'false');
        });
        document.querySelectorAll('[data-dc-status-pill]').forEach(function (btn) {
          btn.setAttribute('aria-pressed', btn.getAttribute('data-dc-status-pill') === 'all' ? 'true' : 'false');
        });
        if ($('dc-roster-filter')) $('dc-roster-filter').value = 'all';
        if ($('dc-student-search')) $('dc-student-search').value = '';
        if ($('dc-student-search-clear')) $('dc-student-search-clear').hidden = true;
        syncQrOptionAvailability();
        syncSnapshotButton();
        setKioskStatus('');
        renderDataset(existingDs);
        var addedCount = (newDash && newDash.students.length) || 0;
        var totalClasses = existingDs.classes.length;
        var appendExtra = o.extraNote ? (' ' + o.extraNote) : '';
        var appendMsg = 'Added class period "' + periodTitle + '" (' + addedCount + ' learner' + (addedCount === 1 ? '' : 's') + ' · ' + domName + '; ' + totalClasses + ' classes in workspace).' + appendExtra;
        if ($('dc-source-fold')) $('dc-source-fold').open = false;
        if ($('dc-source-summary')) $('dc-source-summary').textContent = 'Multi-period workspace ready (' + totalClasses + ' classes) — click to add another period, drop files, or connect a hub';
        if ($('dc-local-status')) $('dc-local-status').textContent = appendMsg;
        if ($('dc-roster-status')) $('dc-roster-status').textContent = appendMsg;
        return existingDs;
      }

      var day1Ds = buildDay1RosterDataset(entries, {
        domain: dom,
        className: o.className || '',
      });
      state.liveMode = false;
      state.sourceKind = 'day1_roster';
      state.loadedSessions = [];
      state.activeClassId = (day1Ds.classes[0] && day1Ds.classes[0].id) || 'cls_day1';
      state.domainFilter = 'all';
      state.rosterQuery = '';
      state.rosterFilter = 'all';
      document.querySelectorAll('[data-dc-domain-pill]').forEach(function (btn) {
        btn.setAttribute('aria-pressed', btn.getAttribute('data-dc-domain-pill') === 'all' ? 'true' : 'false');
      });
      document.querySelectorAll('[data-dc-status-pill]').forEach(function (btn) {
        btn.setAttribute('aria-pressed', btn.getAttribute('data-dc-status-pill') === 'all' ? 'true' : 'false');
      });
      if ($('dc-roster-filter')) $('dc-roster-filter').value = 'all';
      if ($('dc-student-search')) $('dc-student-search').value = '';
      if ($('dc-student-search-clear')) $('dc-student-search-clear').hidden = true;
      syncQrOptionAvailability();
      syncSnapshotButton();
      setKioskStatus('');
      renderDataset(day1Ds);
      var count = (day1Ds.classDashboards[state.activeClassId] && day1Ds.classDashboards[state.activeClassId].students.length) || 0;
      var extraNote = o.extraNote ? (' ' + o.extraNote) : '';
      var msg = 'Started Day-1 ' + domName + ' class with ' + count + ' learner' + (count === 1 ? '' : 's') + ' ready for Quick Placement (QR Cards, Take-Home Parent QR Sheet, and :place Kiosk unlocked).' + extraNote;
      if ($('dc-source-fold')) $('dc-source-fold').open = false;
      if ($('dc-source-summary')) $('dc-source-summary').textContent = 'Day-1 class ready (' + count + ' learner' + (count === 1 ? '' : 's') + ' · ' + domName + ') — click to edit roster, drop files, or connect a hub';
      if ($('dc-local-status')) $('dc-local-status').textContent = msg;
      if ($('dc-roster-status')) $('dc-roster-status').textContent = msg;
      return day1Ds;
    }

    function mergeSixWeekSeries(a, b, mode) {
      var hasA = Array.isArray(a) && a.length === 6;
      var hasB = Array.isArray(b) && b.length === 6;
      if (!hasA && !hasB) return null;
      if (!hasA) return b.slice();
      if (!hasB) return a.slice();
      var out = [];
      for (var i = 0; i < 6; i += 1) {
        var va = a[i] != null && isFinite(Number(a[i])) ? Number(a[i]) : null;
        var vb = b[i] != null && isFinite(Number(b[i])) ? Number(b[i]) : null;
        if (va == null && vb == null) out.push(null);
        else if (va == null) out.push(vb);
        else if (vb == null) out.push(va);
        else out.push(mode === 'latest' ? vb : Math.max(va, vb));
      }
      return out;
    }

    function mergeOralHistoryList(listA, listB) {
      var seen = Object.create(null);
      var out = [];
      []
        .concat(Array.isArray(listA) ? listA : [])
        .concat(Array.isArray(listB) ? listB : [])
        .forEach(function (h) {
          if (!h || typeof h !== 'object') return;
          var entry = {
            ts: Number(h.ts || 0),
            wcpm: h.wcpm != null && isFinite(Number(h.wcpm)) ? Math.round(Number(h.wcpm)) : null,
            accuracyPct: h.accuracyPct != null && isFinite(Number(h.accuracyPct)) ? Math.round(Number(h.accuracyPct)) : null,
            selfCorrections: h.selfCorrections != null && isFinite(Number(h.selfCorrections)) ? Math.round(Number(h.selfCorrections)) : null,
            untimed: Boolean(h.untimed),
          };
          var key = [entry.ts, entry.wcpm, entry.accuracyPct, entry.selfCorrections, entry.untimed ? 1 : 0].join('|');
          if (seen[key]) return;
          seen[key] = true;
          out.push(entry);
        });
      return out.sort(function (a, b) { return a.ts - b.ts; }).slice(-12);
    }

    function mergeRecentOverridesList(listA, listB) {
      var seen = Object.create(null);
      var out = [];
      []
        .concat(Array.isArray(listA) ? listA : [])
        .concat(Array.isArray(listB) ? listB : [])
        .forEach(function (ov) {
          if (!ov || typeof ov !== 'object') return;
          var key = [ov.action || '', ov.createdAt || '', JSON.stringify(ov.payload || {})].join('|');
          if (seen[key]) return;
          seen[key] = true;
          out.push(Object.assign({}, ov));
        });
      return out.sort(function (a, b) {
        return String(b.createdAt || '').localeCompare(String(a.createdAt || ''));
      }).slice(0, 15);
    }

    function mergeIncomingIntoActiveClass(existingDs, activeCid, incomingBoard) {
      if (!existingDs || !existingDs.classDashboards || !incomingBoard || !incomingBoard.classDashboards) return incomingBoard;
      var targetCls = existingDs.classDashboards[activeCid] || existingDs.classDashboards[Object.keys(existingDs.classDashboards)[0]];
      if (!targetCls) return incomingBoard;
      var targetCid = targetCls.id || activeCid || Object.keys(existingDs.classDashboards)[0];

      var existingIdSet = Object.create(null);
      (Array.isArray(existingDs.mergedSessionIds) ? existingDs.mergedSessionIds : []).forEach(function (id) {
        if (id) existingIdSet[id] = true;
      });
      var snapTag = incomingBoard.exportedAt ? ('snap:' + String(incomingBoard.exportedAt)) : '';
      var isDupSnapshot = Boolean(snapTag && existingIdSet[snapTag]);
      var incBoardIds = Array.isArray(incomingBoard.mergedSessionIds) ? incomingBoard.mergedSessionIds : [];
      var allBoardSessionsDup = isDupSnapshot || (incBoardIds.length > 0 && incBoardIds.every(function (id) { return !!existingIdSet[id]; }));

      var students = Array.isArray(targetCls.students) ? targetCls.students.slice() : [];
      var byCode = Object.create(null);
      students.forEach(function (st) {
        if (st && st.code) {
          byCode[String(st.code).toLowerCase()] = st;
          (Array.isArray(st.sessionIds) ? st.sessionIds : []).forEach(function (sid) {
            if (sid) existingIdSet[sid] = true;
          });
        }
      });
      var incStudents = [];
      var incGroups = [];
      Object.keys(incomingBoard.classDashboards).forEach(function (icid) {
        var ic = incomingBoard.classDashboards[icid];
        if (!ic) return;
        incStudents = incStudents.concat(ic.students || []);
        incGroups = incGroups.concat(ic.skillGroups || []);
      });
      incStudents.forEach(function (inc) {
        if (!inc || !inc.code) return;
        var key = String(inc.code).toLowerCase();
        var cur = byCode[key];
        if (!cur) {
          var added = cloneSnapshotStudent(inc);
          added.classId = targetCid;
          if (Array.isArray(added.clearedAlertIds) && added.clearedAlertIds.length) {
            var cSetNew = Object.create(null);
            added.clearedAlertIds.forEach(function (aid) { if (aid) cSetNew[aid] = true; });
            added.needsTeacherAlerts = (added.needsTeacherAlerts || []).filter(function (al) { return al && al.id && !cSetNew[al.id]; });
          }
          byCode[key] = added;
          students.push(added);
          return;
        }
        var curDom = cur.domain || targetCls.domain || 'reading';
        var incDom = inc.domain || incomingBoard.domain || 'reading';
        if (curDom === 'combined' || incDom === 'combined' || curDom !== incDom) {
          cur.domain = 'combined';
        }
        var curInferred = Boolean(cur.stepInferred);
        var incInferred = Boolean(inc.stepInferred);
        if (inc.readingStep != null && inc.readingStep !== 'place') {
          if (cur.readingStep == null || cur.readingStep === 'place') {
            cur.readingStep = Number(inc.readingStep);
          } else if (curInferred && !incInferred) {
            cur.readingStep = Number(inc.readingStep);
          } else if (!curInferred && incInferred) {
            // Keep existing real Guided Reading Pathway step untouched
          } else if (curInferred && incInferred) {
            cur.readingStep = Math.min(Number(cur.readingStep), Number(inc.readingStep));
          } else {
            cur.readingStep = Math.max(Number(cur.readingStep), Number(inc.readingStep));
          }
        }
        if (inc.mathStep != null && inc.mathStep !== 'place') {
          if (cur.mathStep == null || cur.mathStep === 'place') {
            cur.mathStep = Number(inc.mathStep);
          } else if (curInferred && !incInferred) {
            cur.mathStep = Number(inc.mathStep);
          } else if (!curInferred && incInferred) {
            // Keep existing real Guided Math Pathway step untouched
          } else if (curInferred && incInferred) {
            cur.mathStep = Math.min(Number(cur.mathStep), Number(inc.mathStep));
          } else {
            cur.mathStep = Math.max(Number(cur.mathStep), Number(inc.mathStep));
          }
        }
        if (inc.unplaced !== true && inc.currentStep != null) {
          cur.unplaced = false;
          if (curInferred && !incInferred) {
            cur.stepInferred = false;
            cur.currentStep = Number(inc.currentStep);
            cur.initialStep = inc.initialStep != null ? Number(inc.initialStep) : Number(inc.currentStep);
            cur.stepsGained = deriveStepsGained(inc);
          } else if (!curInferred && incInferred) {
            // Preserve existing real Pathway step and growth
          } else if (curInferred && incInferred) {
            cur.stepInferred = true;
            cur.currentStep = cur.currentStep != null ? Math.min(Number(cur.currentStep), Number(inc.currentStep)) : Number(inc.currentStep);
            cur.initialStep = cur.currentStep;
            cur.stepsGained = 0;
          } else {
            cur.currentStep = cur.currentStep != null ? Math.max(Number(cur.currentStep), Number(inc.currentStep)) : Number(inc.currentStep);
            if (cur.initialStep == null) cur.initialStep = inc.initialStep != null ? inc.initialStep : inc.currentStep;
            cur.stepsGained = Math.max(deriveStepsGained(cur), deriveStepsGained(inc));
          }
        }
        if (cur.readingStep != null && cur.readingStep !== 'place' && (cur.domain !== 'math' || (cur.literacyStrands && cur.literacyStrands.length))) {
          cur.literacyZone = zoneForReadingStep(cur.readingStep, cur.literacyZone || inc.literacyZone || '');
        }

        var incStuIds = Array.isArray(inc.sessionIds) ? inc.sessionIds : [];
        var isDupStudentSession = allBoardSessionsDup || (incStuIds.length > 0 && incStuIds.every(function (sid) { return !!existingIdSet[sid]; }));
        if (!isDupStudentSession) {
          cur.weeklyMinutes = Math.round(Number(cur.weeklyMinutes || 0) + Number(inc.weeklyMinutes || 0));
          if (inc.readingMinutes != null) cur.readingMinutes = Math.round(Number(cur.readingMinutes || 0) + Number(inc.readingMinutes || 0));
          if (inc.mathMinutes != null) cur.mathMinutes = Math.round(Number(cur.mathMinutes || 0) + Number(inc.mathMinutes || 0));
        }
        if (incStuIds.length) {
          var sIdSet = Object.create(null);
          var sIdMerged = [];
          (cur.sessionIds || []).concat(incStuIds).forEach(function (sid) {
            if (sid && !sIdSet[sid]) { sIdSet[sid] = true; sIdMerged.push(sid); }
          });
          cur.sessionIds = sIdMerged;
        }

        var curGoalNum = Number(cur.weeklyGoalMin || 0);
        var incGoalNum = Number(inc.weeklyGoalMin || 0);
        var goal = (curGoalNum && curGoalNum !== 45)
          ? curGoalNum
          : ((incGoalNum && incGoalNum !== 45) ? incGoalNum : (curGoalNum || incGoalNum || 45));
        cur.weeklyGoalMin = goal;
        cur.usagePct = Math.min(100, Math.round((cur.weeklyMinutes / goal) * 100));
        cur.usageStatus = cur.unplaced ? 'day1_ready' : (cur.usagePct >= 100 ? 'met' : (cur.usagePct >= 50 ? 'on_track' : 'needs_minutes'));
        if (inc.firstTryPct != null && !isDupStudentSession) {
          cur.firstTryPct = cur.firstTryPct != null ? Math.round((Number(cur.firstTryPct) + Number(inc.firstTryPct)) / 2) : inc.firstTryPct;
        } else if (cur.firstTryPct == null && inc.firstTryPct != null) {
          cur.firstTryPct = inc.firstTryPct;
        }

        if (inc.untimedMode) cur.untimedMode = true;
        if (inc.homeLanguage) {
          var incLang = String(inc.homeLanguage).trim().toLowerCase();
          if (incLang && (!cur.homeLanguage || (cur.homeLanguage === 'en' && incLang !== 'en'))) {
            cur.homeLanguage = incLang;
          }
        }

        var mergedOral = mergeOralHistoryList(cur.oralHistory, inc.oralHistory);
        if (mergedOral.length) {
          cur.oralHistory = mergedOral;
          var latestOralRec = mergedOral[mergedOral.length - 1];
          var timedOralMerged = mergedOral.filter(function (h) { return !h.untimed && h.wcpm != null && h.wcpm > 0; });
          if (timedOralMerged.length) {
            cur.latestWcpm = timedOralMerged[timedOralMerged.length - 1].wcpm;
            cur.latestOralUntimed = false;
            if (timedOralMerged.length >= 2) {
              cur.wcpmDelta = Math.round(timedOralMerged[timedOralMerged.length - 1].wcpm - timedOralMerged[timedOralMerged.length - 2].wcpm);
            }
          } else if (latestOralRec && latestOralRec.untimed) {
            cur.latestOralUntimed = true;
          }
          if (latestOralRec && latestOralRec.accuracyPct != null) cur.latestOralAccuracy = latestOralRec.accuracyPct;
          if (latestOralRec && latestOralRec.selfCorrections != null) cur.latestOralSc = latestOralRec.selfCorrections;
        } else if (inc.latestWcpm != null) {
          if (cur.latestWcpm != null && cur.latestWcpm !== inc.latestWcpm) {
            cur.wcpmDelta = Math.round(Number(inc.latestWcpm) - Number(cur.latestWcpm));
          } else if (inc.wcpmDelta != null) {
            cur.wcpmDelta = inc.wcpmDelta;
          }
          cur.latestWcpm = inc.latestWcpm;
          cur.latestOralUntimed = false;
        } else if (inc.latestOralUntimed && cur.latestWcpm == null) {
          cur.latestOralUntimed = true;
        }
        if (inc.latestOralAccuracy != null && cur.latestOralAccuracy == null) cur.latestOralAccuracy = inc.latestOralAccuracy;
        if (inc.latestOralSc != null && cur.latestOralSc == null) cur.latestOralSc = inc.latestOralSc;

        if (inc.cbmMetrics && typeof inc.cbmMetrics === 'object') {
          if (!cur.cbmMetrics || typeof cur.cbmMetrics !== 'object') {
            cur.cbmMetrics = { maze: null, nwf: null, lnf: null, ran: null };
          }
          ['maze', 'nwf', 'lnf', 'ran'].forEach(function (kCbm) {
            var incVal = inc.cbmMetrics[kCbm];
            if (!incVal) return;
            var curVal = cur.cbmMetrics[kCbm];
            if (!curVal || Number(incVal.ts || 0) >= Number(curVal.ts || 0)) {
              cur.cbmMetrics[kCbm] = Object.assign({}, incVal);
            }
          });
        }
        if (Array.isArray(inc.writingSamples) && inc.writingSamples.length) {
          var wSeenM = Object.create(null);
          var wMerged = [];
          (cur.writingSamples || []).concat(inc.writingSamples).forEach(function (ws) {
            if (!ws || !ws.text) return;
            var wk = [ws.activity || '', ws.date || '', ws.text.slice(0, 80)].join('|');
            if (wSeenM[wk] || wMerged.length >= 10) return;
            wSeenM[wk] = true;
            wMerged.push(Object.assign({}, ws));
          });
          cur.writingSamples = wMerged;
        }
        if (Array.isArray(inc.oralClips) && inc.oralClips.length) {
          var cSeenM = Object.create(null);
          var cMerged = [];
          (cur.oralClips || []).concat(inc.oralClips).forEach(function (cl) {
            if (!cl || !cl.id || cSeenM[cl.id] || cMerged.length >= 12) return;
            cSeenM[cl.id] = true;
            cMerged.push(Object.assign({}, cl));
          });
          cur.oralClips = cMerged;
        }
        if (Array.isArray(inc.literacyStrands) && inc.literacyStrands.length) {
          var lsMerged = Array.isArray(cur.literacyStrands) ? cur.literacyStrands.slice() : [];
          inc.literacyStrands.forEach(function (sn) { if (sn && lsMerged.indexOf(sn) < 0) lsMerged.push(sn); });
          cur.literacyStrands = lsMerged;
        }
        if (inc.literacyZone && !cur.literacyZone) cur.literacyZone = inc.literacyZone;

        var mMin = mergeSixWeekSeries(cur.sixWeekMinutes, inc.sixWeekMinutes, 'max');
        if (mMin) cur.sixWeekMinutes = mMin;
        var mStp = mergeSixWeekSeries(cur.sixWeekSteps, inc.sixWeekSteps, 'max');
        if (mStp) cur.sixWeekSteps = mStp;
        var mWc = mergeSixWeekSeries(cur.sixWeekWcpm, inc.sixWeekWcpm, 'latest');
        if (mWc) cur.sixWeekWcpm = mWc;
        var mMas = mergeSixWeekSeries(cur.sixWeekMasteryPct, inc.sixWeekMasteryPct, 'latest');
        if (mMas) cur.sixWeekMasteryPct = mMas;

        var clearedSet = Object.create(null);
        var clearedList = [];
        (cur.clearedAlertIds || []).concat(inc.clearedAlertIds || []).forEach(function (aid) {
          var s = String(aid || '').trim();
          if (s && !clearedSet[s]) { clearedSet[s] = true; clearedList.push(s); }
        });
        if (clearedList.length) cur.clearedAlertIds = clearedList;

        var alertMap = Object.create(null);
        (cur.needsTeacherAlerts || []).concat(inc.needsTeacherAlerts || []).forEach(function (al) {
          if (!al || !al.id || clearedSet[al.id]) return;
          var prevAl = alertMap[al.id];
          if (!prevAl) {
            alertMap[al.id] = Object.assign({}, al);
            return;
          }
          alertMap[al.id] = Object.assign({}, prevAl, {
            skillName: pickRicherSkillName(prevAl.skillName, al.skillName, prevAl.skillCode || al.skillCode, prevAl.step || al.step),
            word: prevAl.word || al.word || '',
            l1Note: prevAl.l1Note || al.l1Note || '',
            studioHref: prevAl.studioHref || al.studioHref || '',
            studioLabel: prevAl.studioLabel || al.studioLabel || '',
            misconceptionCode: prevAl.misconceptionCode || al.misconceptionCode || '',
            misconceptionLabel: prevAl.misconceptionLabel || al.misconceptionLabel || '',
            misconceptionNote: prevAl.misconceptionNote || al.misconceptionNote || '',
            firstResponse: prevAl.firstResponse || al.firstResponse || '',
            expectedResponse: prevAl.expectedResponse || al.expectedResponse || '',
          });
        });
        cur.needsTeacherAlerts = Object.keys(alertMap).map(function (k) { return alertMap[k]; });
        cur.teacherChecks = mergeTeacherChecks(inc.teacherChecks, cur.teacherChecks, cur.domain === 'math' ? 'math' : 'reading');
        var mergedOv = mergeRecentOverridesList(cur.recentOverrides, inc.recentOverrides);
        if (mergedOv.length) cur.recentOverrides = mergedOv;
      });

      var clearedByStudent = Object.create(null);
      students.forEach(function (st) {
        if (!st || !st.code || !Array.isArray(st.clearedAlertIds) || !st.clearedAlertIds.length) return;
        var cMap = Object.create(null);
        st.clearedAlertIds.forEach(function (aid) { if (aid) cMap[aid] = true; });
        clearedByStudent[String(st.code).toLowerCase()] = cMap;
      });

      var groupMap = Object.create(null);
      (targetCls.skillGroups || []).concat(incGroups).forEach(function (g) {
        if (!g || !g.id) return;
        var filteredStu = (g.students || []).filter(function (stObj) {
          if (!stObj || !stObj.code) return false;
          var cMap = clearedByStudent[String(stObj.code).toLowerCase()];
          return !(cMap && cMap[g.id]);
        });
        if (!filteredStu.length) return;
        var evKeyOf = function (ev) {
          if (!ev || typeof ev !== 'object') return '';
          return ev._key || [ev.code || '', ev.misconceptionLabel || '', ev.firstResponse || '', ev.expectedResponse || ''].join('|');
        };
        if (!groupMap[g.id]) {
          var initEvSeen = Object.create(null);
          var initEv = [];
          (g.evidenceItems || []).forEach(function (ev) {
            var ek = evKeyOf(ev);
            if (ek && !initEvSeen[ek] && initEv.length < 10) {
              initEvSeen[ek] = true;
              initEv.push(Object.assign({}, ev, { _key: ek }));
            }
          });
          groupMap[g.id] = Object.assign({}, g, {
            students: filteredStu.slice(),
            studentCount: filteredStu.length,
            words: (g.words || []).slice(),
            l1Notes: (g.l1Notes || []).slice(),
            evidenceItems: initEv,
          });
          return;
        }
        var dst = groupMap[g.id];
        filteredStu.forEach(function (stObj) {
          if (stObj && stObj.code && !dst.students.some(function (x) { return x.code === stObj.code; })) {
            dst.students.push(stObj);
          }
        });
        (g.words || []).forEach(function (w) { if (w && dst.words.indexOf(w) < 0) dst.words.push(w); });
        (g.l1Notes || []).forEach(function (ln) { if (ln && dst.l1Notes.indexOf(ln) < 0) dst.l1Notes.push(ln); });
        var dstEvSeen = Object.create(null);
        (dst.evidenceItems || []).forEach(function (ev) {
          var ek = evKeyOf(ev);
          if (ek) dstEvSeen[ek] = true;
        });
        (g.evidenceItems || []).forEach(function (ev) {
          var ek = evKeyOf(ev);
          if (ek && !dstEvSeen[ek] && dst.evidenceItems.length < 10) {
            dstEvSeen[ek] = true;
            dst.evidenceItems.push(Object.assign({}, ev, { _key: ek }));
          }
        });
        dst.studentCount = dst.students.length;
      });

      var mergedIdsOut = [];
      var mergedIdSeen = Object.create(null);
      []
        .concat(Array.isArray(existingDs.mergedSessionIds) ? existingDs.mergedSessionIds : [])
        .concat(incBoardIds)
        .concat(snapTag ? [snapTag] : [])
        .forEach(function (id) {
          if (id && !mergedIdSeen[id]) { mergedIdSeen[id] = true; mergedIdsOut.push(id); }
        });
      existingDs.mergedSessionIds = mergedIdsOut;
      if (Array.isArray(incomingBoard.oralReviewQueue) && incomingBoard.oralReviewQueue.length) {
        var qSeen = Object.create(null);
        var qMerged = [];
        (existingDs.oralReviewQueue || []).concat(incomingBoard.oralReviewQueue).forEach(function (cl) {
          if (!cl || !cl.id || qSeen[cl.id]) return;
          qSeen[cl.id] = true;
          qMerged.push(Object.assign({}, cl));
        });
        existingDs.oralReviewQueue = qMerged;
      }

      targetCls.students = students;
      targetCls.day1Unplaced = students.some(function (st) { return st.unplaced === true; });
      targetCls.skillGroups = Object.keys(groupMap).map(function (k) { return groupMap[k]; });
      var allMathM = students.length > 0 && students.every(function (s) { return s.domain === 'math'; });
      var anyMathM = students.some(function (s) { return s.domain === 'math' || s.domain === 'combined'; });
      var anyReadM = students.some(function (s) { return s.domain === 'reading' || s.domain === 'combined'; });
      targetCls.domain = allMathM ? 'math' : (anyMathM && anyReadM ? 'combined' : 'reading');
      recomputeDatasetAggregates(existingDs);
      return existingDs;
    }

    async function handleDroppedFiles(fileList, dropOpts) {
      var dOpts = dropOpts && typeof dropOpts === 'object' ? dropOpts : {};
      var status = $('dc-local-status');
      var shouldMerge = Boolean((dOpts.forceMerge || ($('dc-merge-files-toggle') && $('dc-merge-files-toggle').checked)) && !state.liveMode && state.dataset);
      var sessions = [];
      var droppedAudioClips = [];
      var restoredSnapshot = null;
      var restoredSnapshotName = '';
      var day1Entries = [];
      var day1Seen = Object.create(null);
      var day1DomainHint = '';
      var day1ClassName = '';
      var day1SkippedPii = [];
      var piiRejectError = '';
      var day1SourceName = '';

      async function ingestTextEntry(txt, entryName, fromZip) {
        var snapDs = parseOfflineSnapshot(txt);
        if (snapDs) {
          restoredSnapshot = snapDs;
          restoredSnapshotName = entryName || 'snapshot.json';
          return;
        }
        var clsRoster = parsePacketsClassRosterJson(txt);
        if (clsRoster && clsRoster.ok && clsRoster.entries.length) {
          clsRoster.entries.forEach(function (item) {
            var k = item.code.toLowerCase();
            if (!day1Seen[k]) {
              day1Seen[k] = true;
              day1Entries.push(item);
            }
          });
          if (clsRoster.inferredDomain) day1DomainHint = clsRoster.inferredDomain;
          if (clsRoster.className && !day1ClassName) day1ClassName = clsRoster.className;
          if (!day1SourceName) day1SourceName = entryName || 'class-roster.json';
          return;
        }
        var direct = parsePathwayDroppedFile(txt, entryName);
        if (direct) {
          if (Array.isArray(direct)) sessions = sessions.concat(direct);
          else sessions.push(direct);
          return;
        }
        var extracted = await extractSessionsFromText(txt, entryName, reader, null);
        if (extracted.length) {
          extracted.forEach(function (ex) {
            if (ex && !ex.sourceFile && entryName) ex.sourceFile = entryName;
          });
          sessions = sessions.concat(extracted);
          return;
        }
        if (!fromZip && /\.(csv|txt)$/i.test(String(entryName || ''))) {
          var rosterParsed = parseDay1RosterText(txt, entryName);
          if (rosterParsed && rosterParsed.ok && rosterParsed.entries.length) {
            rosterParsed.entries.forEach(function (item) {
              var k = item.code.toLowerCase();
              if (!day1Seen[k]) {
                day1Seen[k] = true;
                day1Entries.push(item);
              }
            });
            if (rosterParsed.skippedPiiCols && rosterParsed.skippedPiiCols.length) {
              day1SkippedPii = day1SkippedPii.concat(rosterParsed.skippedPiiCols);
            }
            if (!day1SourceName) day1SourceName = entryName || 'roster.csv';
          } else if (rosterParsed && rosterParsed.piiRejected && !piiRejectError) {
            piiRejectError = rosterParsed.error;
          }
        }
      }

      for (var i = 0; i < fileList.length; i += 1) {
        var f = fileList[i];
        if (!f) continue;
        var fName = String(f.name || '');
        var fType = String(f.type || '').toLowerCase();
        var isAudioClip = /\.(?:webm|ogg|wav)$/i.test(fName) || /^audio\//i.test(fType);
        if (isAudioClip) {
          var clipMeta = parseOralClipFilename(fName);
          var blobUrl = '';
          try {
            if (typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
              blobUrl = URL.createObjectURL(f);
              state.oralBlobUrls.push(blobUrl);
            }
          } catch (_) { blobUrl = ''; }
          var audioClip = sanitizeOralClip({
            id: 'webm_' + clipMeta.learner.toLowerCase().replace(/[^a-z0-9]+/g, '_') + '_s' + clipMeta.step + '_' + Number(f.size || 0) + '_' + Number(f.lastModified || i),
            learner: clipMeta.learner,
            step: clipMeta.step,
            title: clipMeta.title,
            source: 'webm_file',
            mime: fType || 'audio/webm',
            blobUrl: blobUrl,
            byteLength: Number(f.size || 0),
            recordedAt: clipMeta.recordedAt,
          }, clipMeta.learner);
          if (audioClip) droppedAudioClips.push(audioClip);
          continue;
        }
        var isZip = /\.zip$/i.test(fName) || fType === 'application/zip' || fType === 'application/x-zip-compressed';
        if (isZip) {
          var zipEntries = await unpackDroppedZipEntries(f);
          for (var z = 0; z < zipEntries.length; z += 1) {
            await ingestTextEntry(zipEntries[z].text, zipEntries[z].name, true);
          }
          continue;
        }
        var txt = await f.text();
        await ingestTextEntry(txt, fName, false);
        if (restoredSnapshot && !sessions.length && !day1Entries.length && !droppedAudioClips.length && fileList.length === 1) break;
      }
      if (droppedAudioClips.length) {
        mergeOralClipsIntoState(droppedAudioClips);
        if (!sessions.length && !restoredSnapshot && !day1Entries.length) {
          var dsForAudio = state.dataset || ensureLocalDatasetForOralClips(droppedAudioClips);
          if (dsForAudio) {
            renderDataset(dsForAudio);
            selectOralClip(droppedAudioClips[0].id);
          } else {
            renderOralReviewQueue(false);
          }
          if ($('dc-source-fold')) $('dc-source-fold').open = false;
          if (status) {
            status.textContent = 'Loaded ' + droppedAudioClips.length + ' oral reading audio clip' + (droppedAudioClips.length === 1 ? '' : 's') + ' into the Async Oral Reading Review Queue (offline, zero AI).';
          }
          return;
        }
      }
      if (restoredSnapshot && !sessions.length) {
        state.liveMode = false;
        state.sourceKind = 'local';
        if (shouldMerge) {
          var mergedSnap = mergeIncomingIntoActiveClass(state.dataset, state.activeClassId, restoredSnapshot);
          renderDataset(mergedSnap);
          if ($('dc-source-fold')) $('dc-source-fold').open = false;
          if (status) status.textContent = 'Merged snapshot ' + restoredSnapshotName + ' into current class (100% offline).';
          return;
        }
        state.loadedSessions = Array.isArray(restoredSnapshot.rawSessions) ? restoredSnapshot.rawSessions.slice() : [];
        syncQrOptionAvailability();
        syncSnapshotButton();
        if (restoredSnapshot.paceWeeks && $('dc-pace-weeks')) {
          $('dc-pace-weeks').value = String(restoredSnapshot.paceWeeks);
          try { $('dc-pace-weeks').dispatchEvent(new Event('change')); } catch (_) {}
        }
        var targetSnapCls = (restoredSnapshot.activeClassId && restoredSnapshot.classDashboards[restoredSnapshot.activeClassId])
          ? restoredSnapshot.activeClassId
          : ((restoredSnapshot.classes[0] && restoredSnapshot.classes[0].id) || 'local_drop');
        state.activeClassId = targetSnapCls;
        recomputeDatasetAggregates(restoredSnapshot);
        renderDataset(restoredSnapshot);
        if ($('dc-source-fold')) $('dc-source-fold').open = false;
        if ($('dc-source-summary')) $('dc-source-summary').textContent = 'Offline class snapshot loaded (' + restoredSnapshot.classes.length + ' class(es)) — click to add files or connect a hub';
        if (status) status.textContent = 'Restored offline class snapshot (' + restoredSnapshot.classes.length + ' class(es)) from ' + restoredSnapshotName + '.';
        return;
      }
      if (!sessions.length && day1Entries.length) {
        var chosenDom = day1DomainHint || (($('dc-roster-domain') && $('dc-roster-domain').value) || 'reading');
        if (shouldMerge) {
          var day1Board = buildDay1RosterDataset(day1Entries, { domain: chosenDom, className: day1ClassName });
          var mergedRosterDs = mergeIncomingIntoActiveClass(state.dataset, state.activeClassId, day1Board);
          renderDataset(mergedRosterDs);
          var totAfter = (mergedRosterDs.classDashboards[state.activeClassId] && mergedRosterDs.classDashboards[state.activeClassId].students.length) || 0;
          if ($('dc-source-fold')) $('dc-source-fold').open = false;
          if (status) status.textContent = 'Merged ' + day1Entries.length + ' roster code(s) into current class (' + totAfter + ' learner(s) total).';
          return;
        }
        var piiNote = day1SkippedPii.length
          ? ('Ignored non-code columns (' + day1SkippedPii.slice(0, 3).join(', ') + ') to keep code names only.')
          : ('Loaded from ' + day1SourceName + '.');
        startDay1RosterFromEntries(day1Entries, { domain: chosenDom, className: day1ClassName, extraNote: piiNote });
        return;
      }
      if (!sessions.length) {
        if (status) {
          status.textContent = piiRejectError || 'No valid Packets CSV, JSON, ZIP, roster file, or Pathway Backpack sessions found in those files.';
        }
        return;
      }
      clearMailboxPage();
      state.liveMode = false;
      state.sourceKind = 'local';
      if (shouldMerge) {
        var existingFpSet = Object.create(null);
        (Array.isArray(state.dataset && state.dataset.mergedSessionIds) ? state.dataset.mergedSessionIds : []).forEach(function (id) {
          if (id) existingFpSet[id] = true;
        });
        (state.loadedSessions || []).forEach(function (prev) {
          if (!prev) return;
          if (prev.sessionId) existingFpSet['sid:' + cleanSingleLine(prev.sessionId, 120)] = true;
        });
        var freshSessions = [];
        var skippedDupCount = 0;
        var seenDropFp = Object.create(null);
        sessions.forEach(function (sess) {
          if (!sess) return;
          var sAct = String(sess.activity || '').toLowerCase();
          var isMathS = String(sess.domain || sess.pathwayDomain || '').toLowerCase() === 'math' || sAct === 'guided_math_pathway' || /^manip_|^math_/.test(sAct);
          var sMs = Math.max(60000, Number(sess.activeMs || (sess.activeS ? Number(sess.activeS) * 1000 : 0) || sess.durationMs || (sess.durationS ? Number(sess.durationS) * 1000 : 0) || (Number(sess.weeklyMinutes || 0) * 60000) || 0));
          var sStp = Number(sess.currentStep || sess.pathwayStep || 1) || 1;
          var fp = computeSessionFingerprint(sess, isMathS, sMs, sStp);
          if (fp && (existingFpSet[fp] || seenDropFp[fp])) {
            skippedDupCount += 1;
            return;
          }
          if (fp) seenDropFp[fp] = true;
          freshSessions.push(sess);
        });
        if (!freshSessions.length) {
          if ($('dc-source-fold')) $('dc-source-fold').open = false;
          if (status) status.textContent = 'Skipped ' + skippedDupCount + ' duplicate session(s) already in this class (no minutes double-counted).';
          return;
        }
        state.loadedSessions = (state.loadedSessions || []).concat(freshSessions);
        syncQrOptionAvailability();
        syncSnapshotButton();
        var incBoard = buildLocalBoardFromSessions(freshSessions);
        var mergedDs = mergeIncomingIntoActiveClass(state.dataset, state.activeClassId, incBoard);
        renderDataset(mergedDs);
        var mergedStuCount = (mergedDs.classDashboards[state.activeClassId] && mergedDs.classDashboards[state.activeClassId].students.length) || 0;
        var dupNote = skippedDupCount ? (' Skipped ' + skippedDupCount + ' duplicate session(s).') : '';
        if ($('dc-source-fold')) $('dc-source-fold').open = false;
        if ($('dc-source-summary')) $('dc-source-summary').textContent = 'Local offline files merged (' + mergedStuCount + ' learner(s)) — click to drop more files or connect a hub';
        if (status) status.textContent = 'Added ' + freshSessions.length + ' session(s) into current class (' + mergedStuCount + ' learner(s) total, 100% offline).' + dupNote;
        return;
      }
      state.loadedSessions = sessions;
      syncQrOptionAvailability();
      syncSnapshotButton();
      state.activeClassId = 'local_drop';
      renderDataset(buildLocalBoardFromSessions(sessions));
      if ($('dc-source-fold')) $('dc-source-fold').open = false;
      if ($('dc-source-summary')) $('dc-source-summary').textContent = 'Local offline files loaded (' + sessions.length + ' session(s)) — click to drop more files or connect a hub';
      if (status) status.textContent = 'Loaded ' + sessions.length + ' local student session(s) completely offline.';
    }

    async function handleExportRtiCsv() {
      if (state.liveMode && syncClient && syncClient.isConfigured()) {
        try {
          var liveCsv = await syncClient.exportRtiCsv();
          downloadBlob('district-rti-export.csv', liveCsv, 'text/csv;charset=utf-8');
          return;
        } catch (_) {}
      }
      if (!state.dataset) return;
      var paceW = $('dc-pace-weeks') ? Math.max(1, Math.min(8, Math.round(Number($('dc-pace-weeks').value) || 3))) : 3;
      var csvText = buildOfflineRtiCsv(state.dataset, { paceWeeks: paceW, domainFilter: state.domainFilter || 'all' });
      downloadBlob('offline-rti-progress-export.csv', csvText, 'text/csv;charset=utf-8');
    }

    async function handleOneRosterImport() {
      var status = $('dc-or-status');
      if (!state.liveMode || !syncClient || !syncClient.isConfigured()) {
        if (status) status.textContent = 'Connect to your live District Hub with an admin or principal token first to import OneRoster CSV files.';
        return;
      }
      async function readFileInput(id) {
        var inp = $(id);
        return (inp && inp.files && inp.files[0]) ? inp.files[0].text() : '';
      }
      try {
        var payload = {
          orgsCsv: await readFileInput('dc-or-orgs'),
          classesCsv: await readFileInput('dc-or-classes'),
          usersCsv: await readFileInput('dc-or-users'),
          enrollmentsCsv: await readFileInput('dc-or-enr'),
        };
        if (!payload.usersCsv && !payload.classesCsv) {
          if (status) status.textContent = 'Select at least users.csv or classes.csv to import.';
          return;
        }
        var res = await syncClient.importOneRosterCsv(payload);
        if (res && res.binderLookupCsv) {
          downloadBlob('teacher-binder-lookup.csv', res.binderLookupCsv, 'text/csv;charset=utf-8');
        }
        if (status) status.textContent = 'Imported ' + (res.imported.students || 0) + ' students across ' + (res.imported.classes || 0) + ' classes. Downloaded offline Teacher Binder Lookup CSV.';
        await connectLiveHub();
      } catch (err) {
        if (status) status.textContent = 'Import failed: ' + ((err && err.message) || 'check CSV headers and admin token.');
      }
    }

    var tabOrder = ['class', 'school', 'district', 'growth'];
    tabOrder.forEach(function (t, idx) {
      var btn = $('dc-tab-' + t);
      if (!btn) return;
      btn.addEventListener('click', function () { setTab(t); });
      btn.addEventListener('keydown', function (ev) {
        if (!ev) return;
        var nextIdx = -1;
        if (ev.key === 'ArrowRight') nextIdx = (idx + 1) % tabOrder.length;
        else if (ev.key === 'ArrowLeft') nextIdx = (idx - 1 + tabOrder.length) % tabOrder.length;
        else if (ev.key === 'Home') nextIdx = 0;
        else if (ev.key === 'End') nextIdx = tabOrder.length - 1;
        if (nextIdx >= 0) {
          ev.preventDefault();
          var nextTab = tabOrder[nextIdx];
          setTab(nextTab);
          var nextBtn = $('dc-tab-' + nextTab);
          if (nextBtn && typeof nextBtn.focus === 'function') nextBtn.focus();
        }
      });
    });
    if ($('dc-class-select')) {
      $('dc-class-select').addEventListener('change', function (e) {
        state.activeClassId = e.target.value;
        if (state.dataset) renderDataset(state.dataset);
      });
    }
    if ($('dc-hub-mode')) {
      $('dc-hub-mode').addEventListener('change', syncModeUi);
      $('dc-hub-mode').addEventListener('change', clearMailboxPage);
      syncModeUi();
    }
    if ($('dc-hub-url')) $('dc-hub-url').addEventListener('input', clearMailboxPage);
    if ($('dc-mailbox-more')) $('dc-mailbox-more').addEventListener('click', function () {
      pullClassMailbox($('dc-hub-url').value, $('dc-hub-token').value, true);
    });
    if ($('dc-connect-btn')) $('dc-connect-btn').addEventListener('click', connectLiveHub);
    if ($('dc-save-snapshot-btn')) $('dc-save-snapshot-btn').addEventListener('click', saveLocalSnapshot);
    if ($('dc-disconnect-btn')) {
      $('dc-disconnect-btn').addEventListener('click', function () {
        clearMailboxPage();
        if (syncClient) syncClient.configure(null);
        state.liveMode = false;
        state.sourceKind = '';
        state.loadedSessions = [];
        if ($('dc-hub-token')) $('dc-hub-token').value = '';
        syncQrOptionAvailability();
        syncSnapshotButton();
        if ($('dc-connect-status')) $('dc-connect-status').textContent = 'Disconnected and cleared token from this tab.';
      });
    }
    if ($('dc-load-demo')) {
      $('dc-load-demo').addEventListener('click', function () {
        state.liveMode = false;
        state.sourceKind = 'demo';
        state.loadedSessions = [];
        syncQrOptionAvailability();
        syncSnapshotButton();
        state.activeClassId = 'cls_rm104';
        setDomainFilter('all');
        renderDataset(buildSampleSchoolDataset());
        if ($('dc-source-fold')) $('dc-source-fold').open = false;
        if ($('dc-source-summary')) $('dc-source-summary').textContent = 'Sample School Demo loaded locally (zero network) — click to connect a live hub';
        if ($('dc-local-status')) $('dc-local-status').textContent = 'Loaded sample school demo locally (12 students across 2 schools, zero network calls).';
      });
    }
    if ($('dc-import-files-btn') && $('dc-drop-files')) {
      $('dc-import-files-btn').addEventListener('click', function () {
        $('dc-drop-files').click();
      });
    }
    if ($('dc-add-files')) {
      $('dc-add-files').addEventListener('change', function (e) {
        if (e.target.files && e.target.files.length) handleDroppedFiles(Array.from(e.target.files), null, true);
        e.target.value = '';
      });
    }
    if ($('dc-drop-files')) {
      $('dc-drop-files').disabled = false;
      $('dc-drop-files').addEventListener('change', function (e) {
        if (e.target.files && e.target.files.length) handleDroppedFiles(e.target.files);
        e.target.value = '';
      });
    }
    if ($('dc-oral-drop-files')) {
      $('dc-oral-drop-files').addEventListener('change', function (e) {
        if (e.target.files && e.target.files.length) handleDroppedFiles(e.target.files, { forceMerge: true });
        e.target.value = '';
      });
    }

    // Oral Reading Review Queue interactive wiring (zero AI, zero network)
    document.querySelectorAll('[data-oral-speed]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        setOralSpeed(Number(btn.getAttribute('data-oral-speed')) || 1);
      });
    });
    document.querySelectorAll('[data-oral-tap-mode]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        setOralTapMode(btn.getAttribute('data-oral-tap-mode') || 'cycle');
      });
    });
    if ($('dc-oral-play-toggle')) {
      $('dc-oral-play-toggle').addEventListener('click', function () {
        var a = $('dc-oral-audio');
        if (!a) return;
        if (a.paused) { try { a.play(); } catch (_) {} } else { try { a.pause(); } catch (_) {} }
      });
    }
    if ($('dc-oral-back3')) {
      $('dc-oral-back3').addEventListener('click', function () {
        var a = $('dc-oral-audio');
        if (a) a.currentTime = Math.max(0, Number(a.currentTime || 0) - 3);
      });
    }
    if ($('dc-oral-fwd3')) {
      $('dc-oral-fwd3').addEventListener('click', function () {
        var a = $('dc-oral-audio');
        if (a) a.currentTime = Math.min(isFinite(a.duration) ? a.duration : 600, Number(a.currentTime || 0) + 3);
      });
    }
    if ($('dc-oral-audio')) {
      $('dc-oral-audio').addEventListener('loadedmetadata', function () {
        var a = $('dc-oral-audio');
        var clip = getActiveOralClip();
        if (a && isFinite(a.duration) && a.duration > 0) {
          var sec = Math.max(1, Math.min(600, Math.round(a.duration)));
          if (clip && (!clip.durationSec || clip.durationSec <= 0)) {
            clip.durationSec = sec;
            if ($('dc-oral-duration-sec')) $('dc-oral-duration-sec').value = String(sec);
            renderOralClipMetrics();
          }
        }
      });
    }
    if ($('dc-oral-duration-sec')) {
      $('dc-oral-duration-sec').addEventListener('input', renderOralClipMetrics);
    }
    if ($('dc-oral-reset-marks')) {
      $('dc-oral-reset-marks').addEventListener('click', function () {
        var clip = getActiveOralClip();
        if (!clip) return;
        state.oralMarks[clip.id] = Object.create(null);
        state.oralLastWordIdx[clip.id] = clip.words.length ? (clip.words.length - 1) : 0;
        renderOralClipTokens();
      });
    }
    if ($('dc-oral-apply-text')) {
      $('dc-oral-apply-text').addEventListener('click', function () {
        var clip = getActiveOralClip();
        var inp = $('dc-oral-custom-text');
        if (!clip || !inp) return;
        var raw = cleanSingleLine(inp.value || '', 2400);
        if (!raw) return;
        clip.text = raw;
        clip.words = raw.split(/\s+/).filter(Boolean).slice(0, 350);
        state.oralMarks[clip.id] = Object.create(null);
        state.oralLastWordIdx[clip.id] = clip.words.length - 1;
        inp.value = '';
        renderOralClipTokens();
      });
    }
    if ($('dc-oral-save-check')) {
      $('dc-oral-save-check').addEventListener('click', saveActiveOralClipAsFluencyCheck);
    }
    if ($('dc-oral-print-slip')) {
      $('dc-oral-print-slip').addEventListener('click', function () {
        var clip = getActiveOralClip();
        if (!clip || !clip.words || !clip.words.length) return;
        var marks = state.oralMarks[clip.id] || Object.create(null);
        var lastIdx = (state.oralLastWordIdx[clip.id] != null) ? state.oralLastWordIdx[clip.id] : (clip.words.length - 1);
        var durInp = $('dc-oral-duration-sec');
        var durSec = durInp && Number(durInp.value) > 0 ? Number(durInp.value) : (clip.durationSec || 60);
        var m = computeOralClipMetrics(clip.words, marks, lastIdx, durSec);
        var note = $('dc-oral-note') ? $('dc-oral-note').value : '';
        var html = buildOralRunningRecordHtml(clip, marks, lastIdx, m, note);
        var slug = String(clip.learner || 'reader').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'reader';
        downloadBlob('running-record-' + slug + '-step' + (clip.step || 1) + '.html', html, 'text/html;charset=utf-8');
        if ($('dc-oral-save-status')) $('dc-oral-save-status').textContent = 'Downloaded printable Running-Record Slip (.html) for ' + clip.learner + '.';
      });
    }
    if ($('dc-oral-export-csv')) {
      $('dc-oral-export-csv').addEventListener('click', function () {
        var clip = getActiveOralClip();
        if (!clip || !clip.words || !clip.words.length) return;
        var marks = state.oralMarks[clip.id] || Object.create(null);
        var lastIdx = (state.oralLastWordIdx[clip.id] != null) ? state.oralLastWordIdx[clip.id] : (clip.words.length - 1);
        var durInp = $('dc-oral-duration-sec');
        var durSec = durInp && Number(durInp.value) > 0 ? Number(durInp.value) : (clip.durationSec || 60);
        var m = computeOralClipMetrics(clip.words, marks, lastIdx, durSec);
        var note = $('dc-oral-note') ? $('dc-oral-note').value : '';
        var csv = buildOralRunningRecordCsv(clip, marks, lastIdx, m, note);
        var slug = String(clip.learner || 'reader').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'reader';
        downloadBlob('running-record-' + slug + '-step' + (clip.step || 1) + '.csv', csv, 'text/csv;charset=utf-8');
        if ($('dc-oral-save-status')) $('dc-oral-save-status').textContent = 'Downloaded Running-Record CSV row for ' + clip.learner + '.';
      });
    }
    function writeConsoleWorkspaceHandoff(targetPage) {
      if (!state.dataset) return;
      var paceW = $('dc-pace-weeks') ? Math.max(1, Math.min(8, Math.round(Number($('dc-pace-weeks').value) || 3))) : 3;
      var snap = buildOfflineSnapshot(state.dataset, {
        activeClassId: state.activeClassId,
        paceWeeks: paceW,
        mergedSessionIds: state.dataset.mergedSessionIds || [],
        rawSessions: Array.isArray(state.loadedSessions) && state.loadedSessions.length ? state.loadedSessions : null,
      });
      var activeCls = state.dataset.classDashboards && state.dataset.classDashboards[state.activeClassId];
      var payload = {
        kind: 'alloflow-educator-handoff/1',
        from: 'console',
        createdAt: new Date().toISOString(),
        classId: state.activeClassId || '',
        className: (activeCls && ((activeCls.classInfo && activeCls.classInfo.name) || activeCls.name)) || 'Active Class',
        snapshot: snap,
        rawSessions: Array.isArray(state.loadedSessions) && state.loadedSessions.length ? state.loadedSessions : null,
      };
      try {
        if (window.sessionStorage) window.sessionStorage.setItem(EDUCATOR_HANDOFF_KEY, JSON.stringify(payload));
      } catch (_) {}
      try { window.location.href = targetPage + '#from-workspace=1'; } catch (_) {}
    }
    if ($('dc-handoff-to-results')) {
      $('dc-handoff-to-results').addEventListener('click', function () { writeConsoleWorkspaceHandoff('packets-results.html'); });
    }
    if ($('dc-handoff-to-rti')) {
      $('dc-handoff-to-rti').addEventListener('click', function () { writeConsoleWorkspaceHandoff('packets-rti.html'); });
    }
    if ($('dc-mq-teacher-check')) {
      $('dc-mq-teacher-check').addEventListener('click', function () {
        setTab('class');
        setRosterFilter('di');
        var tbl = $('dc-student-table');
        if (tbl && typeof tbl.scrollIntoView === 'function') { try { tbl.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch (_) {} }
      });
    }
    if ($('dc-mq-oral-clips')) {
      $('dc-mq-oral-clips').addEventListener('click', function () {
        setTab('class');
        var card = $('dc-oral-queue-card');
        if (card && typeof card.scrollIntoView === 'function') { try { card.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch (_) {} }
      });
    }
    if ($('dc-mq-wave-alerts')) {
      $('dc-mq-wave-alerts').addEventListener('click', function () {
        setTab('class');
        var grp = $('dc-skill-groups');
        if (grp && typeof grp.scrollIntoView === 'function') { try { grp.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch (_) {} }
      });
    }
    if ($('dc-oral-review-stage')) {
      $('dc-oral-review-stage').addEventListener('keydown', function (ev) {
        if (!ev || ev.ctrlKey || ev.metaKey) return;
        var t = ev.target;
        var tag = t && t.tagName ? String(t.tagName).toUpperCase() : '';
        var isEditable = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || Boolean(t && t.isContentEditable);
        if (isEditable) return;
        var isInteractive = tag === 'BUTTON' || tag === 'A' || tag === 'SUMMARY' || tag === 'AUDIO';
        var k = String(ev.key || '');
        var low = k.toLowerCase();
        var a = $('dc-oral-audio');
        if (!ev.altKey && k === ' ') {
          if (isInteractive) return;
          ev.preventDefault();
          if (a) { if (a.paused) { try { a.play(); } catch (_) {} } else { try { a.pause(); } catch (_) {} } }
          return;
        }
        if (!ev.altKey) return;
        if (k === ' ' || low === 'k') {
          ev.preventDefault();
          if (a) { if (a.paused) { try { a.play(); } catch (_) {} } else { try { a.pause(); } catch (_) {} } }
        } else if (k === '1') { ev.preventDefault(); setOralSpeed(1); }
        else if (k === '2') { ev.preventDefault(); setOralSpeed(1.25); }
        else if (k === '3') { ev.preventDefault(); setOralSpeed(1.5); }
        else if (k === 'ArrowLeft') { ev.preventDefault(); if (a) a.currentTime = Math.max(0, Number(a.currentTime || 0) - 3); }
        else if (k === 'ArrowRight') { ev.preventDefault(); if (a) a.currentTime = Math.min(isFinite(a.duration) ? a.duration : 600, Number(a.currentTime || 0) + 3); }
        else if (low === 'm') { ev.preventDefault(); setOralTapMode('miscue'); }
        else if (low === 's') { ev.preventDefault(); setOralTapMode('sc'); }
        else if (low === 'l') { ev.preventDefault(); setOralTapMode('last'); }
      });
    }

    // Class Folder Live Watch (File System Access API with graceful fallback)
    function setFolderWatchStatus(msg) {
      var elStat = $('dc-folder-watch-status');
      if (!elStat) return;
      elStat.textContent = msg || '';
      elStat.hidden = !msg;
    }
    function stopConsoleFolderAutoRescan() {
      if (state.watchedTimerId) {
        clearInterval(state.watchedTimerId);
        state.watchedTimerId = 0;
      }
      if ($('dc-auto-rescan-folder')) $('dc-auto-rescan-folder').checked = false;
    }
    async function collectConsoleFolderFiles(dirHandle) {
      var found = [];
      var maxFiles = 500;
      var walk = async function (handle, depth, prefix) {
        if (!handle || depth > 4 || found.length >= maxFiles) return;
        var iter = typeof handle.values === 'function' ? handle.values() : (typeof handle.entries === 'function' ? handle.entries() : null);
        if (!iter) return;
        for await (var entry of iter) {
          if (found.length >= maxFiles) break;
          var item = Array.isArray(entry) ? entry[1] : entry;
          if (!item || !item.name || item.name.charAt(0) === '.') continue;
          var relPath = prefix ? (prefix + '/' + item.name) : item.name;
          if (item.kind === 'file' && /\.(?:csv|json|zip|txt|webm|ogg|wav)$/i.test(item.name)) {
            try {
              var f = await item.getFile();
              found.push({ file: f, key: relPath + '|' + Number(f.size || 0) + '|' + Number(f.lastModified || 0) });
            } catch (_) {}
          } else if (item.kind === 'directory' && depth < 4) {
            try { await walk(item, depth + 1, relPath); } catch (_) {}
          }
        }
      };
      await walk(dirHandle, 0, '');
      return found;
    }
    async function rescanConsoleFolder(isAuto) {
      if (!state.watchedClassDir) return;
      var entries = [];
      try {
        entries = await collectConsoleFolderFiles(state.watchedClassDir);
      } catch (_) {
        if (!isAuto) setFolderWatchStatus('Could not rescan the Class Folder. Press Open my Class Folder again.');
        return;
      }
      var fresh = [];
      entries.forEach(function (ent) {
        if (!state.watchedFileKeys[ent.key]) {
          state.watchedFileKeys[ent.key] = true;
          fresh.push(ent.file);
        }
      });
      var folderName = String(state.watchedClassDir.name || 'Class Folder');
      if (fresh.length) {
        await handleDroppedFiles(fresh, { forceMerge: true });
        setFolderWatchStatus('Class Folder "' + folderName + '": loaded ' + fresh.length + ' new file' + (fresh.length === 1 ? '' : 's') + ' (' + entries.length + ' total).');
      } else if (!isAuto) {
        setFolderWatchStatus('Class Folder "' + folderName + '" is up to date (' + entries.length + ' file' + (entries.length === 1 ? '' : 's') + ').');
      }
    }
    if ($('dc-open-class-folder')) {
      if (typeof window === 'undefined' || typeof window.showDirectoryPicker !== 'function') {
        $('dc-open-class-folder').disabled = true;
        $('dc-open-class-folder').title = 'Live Class Folder watch works in Chrome or Edge. Use Drop saved files or a ZIP in this browser.';
        setFolderWatchStatus('Tip: Live Class Folder watch requires Chrome or Edge. Drop CSV, JSON, ZIP, or .webm files here in any browser.');
      } else {
        $('dc-open-class-folder').addEventListener('click', async function () {
          var dir;
          try {
            dir = await window.showDirectoryPicker({ mode: 'read' });
          } catch (err) {
            if (err && err.name === 'AbortError') return;
            setFolderWatchStatus('Could not open that folder. Use Drop saved CSV / JSON / ZIP / .webm files instead.');
            return;
          }
          state.watchedClassDir = dir;
          state.watchedFileKeys = Object.create(null);
          if ($('dc-rescan-class-folder')) $('dc-rescan-class-folder').hidden = false;
          if ($('dc-auto-rescan-wrap')) $('dc-auto-rescan-wrap').hidden = false;
          var entries = await collectConsoleFolderFiles(dir);
          var folderName = String(dir.name || 'Class Folder');
          if (!entries.length) {
            setFolderWatchStatus('Watching Class Folder "' + folderName + '" — no CSV, JSON, ZIP, or .webm files yet. Press Rescan Folder as work arrives.');
            return;
          }
          entries.forEach(function (ent) { state.watchedFileKeys[ent.key] = true; });
          await handleDroppedFiles(entries.map(function (ent) { return ent.file; }));
          setFolderWatchStatus('Watching Class Folder "' + folderName + '" (' + entries.length + ' file' + (entries.length === 1 ? '' : 's') + ' loaded). Press Rescan Folder or turn on Auto-rescan (30s).');
        });
      }
    }
    if ($('dc-rescan-class-folder')) {
      $('dc-rescan-class-folder').addEventListener('click', function () { rescanConsoleFolder(false); });
    }
    if ($('dc-auto-rescan-folder')) {
      $('dc-auto-rescan-folder').addEventListener('change', function () {
        if ($('dc-auto-rescan-folder').checked && state.watchedClassDir) {
          if (state.watchedTimerId) clearInterval(state.watchedTimerId);
          state.watchedTimerId = setInterval(function () { rescanConsoleFolder(true); }, 30000);
          setFolderWatchStatus('Auto-rescan active (every 30s) on "' + String(state.watchedClassDir.name || 'Class Folder') + '".');
        } else {
          stopConsoleFolderAutoRescan();
          if (state.watchedClassDir) setFolderWatchStatus('Auto-rescan paused for "' + String(state.watchedClassDir.name || 'Class Folder') + '".');
        }
      });
    }
    function toggleLivePulse() {
      if (state.pulseTimer) {
        clearInterval(state.pulseTimer);
        state.pulseTimer = null;
      } else {
        var tickPulse = function () {
          if (!state.liveMode || !syncClient || !syncClient.isConfigured() || !state.activeClassId) return;
          syncClient.getClassPulse(state.activeClassId).then(function (resp) {
            if (resp && resp.pulse) {
              state.livePulse = resp.pulse;
              var activeCls = state.dataset && state.dataset.classDashboards[state.activeClassId];
              renderPulseBar(activeCls, resp.pulse);
            }
          }).catch(function () {});
        };
        tickPulse();
        state.pulseTimer = setInterval(tickPulse, 15000);
      }
      var activeClsNow = state.dataset && state.dataset.classDashboards[state.activeClassId];
      renderPulseBar(activeClsNow, state.livePulse || null);
    }

    async function renderMtssPacket() {
      var host = $('dc-badges-sheet');
      if (!host || !state.dataset) return;
      var activeDom = state.domainFilter && state.domainFilter !== 'all' ? state.domainFilter : (state.dataset.domain || 'reading');
      var allSt = collectUniqueStudents(state.dataset, state.domainFilter || 'all');
      var pkt = null;
      if (state.liveMode && syncClient && syncClient.isConfigured()) {
        try {
          var schId = state.dataset.schoolBoard && state.dataset.schoolBoard.school ? state.dataset.schoolBoard.school.id : '';
          var resp = await syncClient.getMtssPacket(schId);
          if (resp && resp.packet) pkt = resp.packet;
        } catch (_) {}
      }
      var craValsAll = allSt.map(function (s) { return s.firstTryPct; }).filter(function (v) { return v != null && isFinite(Number(v)); });
      var computedAvgCra = craValsAll.length ? Math.round(craValsAll.reduce(function (a, b) { return a + Number(b); }, 0) / craValsAll.length) : null;
      var computedCore = allSt.filter(function (s) { return !isStudentDay1Unplaced(s, activeDom) && Number(s.currentStep || 1) <= 10; }).length;
      var computedBridge = allSt.filter(function (s) { return !isStudentDay1Unplaced(s, activeDom) && Number(s.currentStep || 0) >= 11 && Number(s.currentStep || 0) <= 13; }).length;
      var computedSecondary = allSt.filter(function (s) { return !isStudentDay1Unplaced(s, activeDom) && Number(s.currentStep || 0) >= 14; }).length;
      var computedPowerUp = allSt.filter(function (s) { return !isStudentDay1Unplaced(s, activeDom) && Number(s.currentStep || 0) >= 11; }).length;
      var buildLocalClassSummaries = function () {
        var rawClsRows = (state.dataset.schoolBoard && Array.isArray(state.dataset.schoolBoard.classes) && state.dataset.schoolBoard.classes.length)
          ? state.dataset.schoolBoard.classes
          : Object.keys(state.dataset.classDashboards || {}).map(function (cid) {
              var d = state.dataset.classDashboards[cid];
              var stuList = (d && Array.isArray(d.students)) ? d.students : [];
              var metC = stuList.filter(function (s) { return s.usageStatus === 'met'; }).length;
              var alC = stuList.reduce(function (acc, s) { return acc + ((s.needsTeacherAlerts && s.needsTeacherAlerts.length) || 0); }, 0);
              return {
                id: cid,
                name: (d && ((d.classInfo && d.classInfo.name) || d.name)) || cid,
                studentCount: stuList.length,
                usageMetPct: stuList.length ? Math.round((metC / stuList.length) * 100) : 0,
                activeAlerts: alC,
              };
            });
        return rawClsRows.map(function (c) {
          var cnt = Math.max(0, Math.round(Number(c.studentCount) || 0));
          var pct = Math.max(0, Math.min(100, Math.round(Number(c.usageMetPct) || 0)));
          var alN = Math.max(0, Math.round(Number(c.activeAlerts) || 0));
          return {
            id: c.id || '',
            name: c.name || c.id || 'Class',
            studentCount: cnt,
            usageMetPct: pct,
            activeAlerts: alN,
            pushInPriority: alN >= 3 || (cnt > 0 && pct < 50) ? 'Priority Push-In' : (alN >= 1 || (cnt > 0 && pct < 75) ? 'Targeted Check-In' : 'Maintain'),
          };
        });
      };
      if (!pkt) {
        var sc = { on_pace: 0, boost_minutes: 0, targeted_5min_di: 0, specialist_checkin: 0 };
        allSt.forEach(function (s) {
          var alN = (s.needsTeacherAlerts || []).length;
          var g = s.supportGroup || (alN >= 2 ? 'specialist_checkin' : (alN === 1 ? 'targeted_5min_di' : (s.usageStatus === 'needs_minutes' ? 'boost_minutes' : 'on_pace')));
          sc[g] = (sc[g] || 0) + 1;
        });
        var oralLogged = allSt.filter(function (s) { return s.latestWcpm != null; });
        var avgWcpm = oralLogged.length ? Math.round(oralLogged.reduce(function (a, b) { return a + Number(b.latestWcpm || 0); }, 0) / oralLogged.length) : null;
        var crossGroups = (state.dataset.schoolBoard && Array.isArray(state.dataset.schoolBoard.topSkillGroups) && state.dataset.schoolBoard.topSkillGroups.length)
          ? state.dataset.schoolBoard.topSkillGroups
          : (function () {
              var gMap = Object.create(null);
              Object.keys(state.dataset.classDashboards || {}).forEach(function (cid) {
                var dash = state.dataset.classDashboards[cid];
                ((dash && dash.skillGroups) || []).forEach(function (g) {
                  var key = g.id || ('step' + g.step + ':' + (g.skillCode || g.skillName || 'skill'));
                  if (!gMap[key]) {
                    gMap[key] = { id: key, step: g.step, skillName: g.skillName || g.skillCode || 'Skill', students: [] };
                  }
                  (g.students || []).forEach(function (stObj) {
                    var c = String((stObj && stObj.code) || '').trim();
                    if (c && !gMap[key].students.some(function (x) { return x.code === c; })) {
                      gMap[key].students.push({ code: c, displayAlias: c });
                    }
                  });
                });
              });
              return Object.keys(gMap).map(function (k) {
                gMap[k].studentCount = gMap[k].students.length;
                return gMap[k];
              }).sort(function (a, b) { return b.studentCount - a.studentCount || a.step - b.step; });
            })();
        pkt = {
          domain: activeDom,
          schoolName: (state.dataset.schoolBoard && state.dataset.schoolBoard.school && state.dataset.schoolBoard.school.name) || 'Building Summary',
          studentCount: allSt.length,
          coreCount: computedCore,
          bridgeCount: computedBridge,
          secondaryCount: computedSecondary,
          powerUpCount: computedPowerUp,
          avgCraPct: computedAvgCra,
          classSummaries: buildLocalClassSummaries(),
          usageMetPct: (state.dataset.schoolBoard && state.dataset.schoolBoard.usageMetPct) || 0,
          supportCounts: sc,
          crossClassDiGroups: crossGroups,
          oralFluencySummary: { loggedCount: oralLogged.length, avgWcpm: avgWcpm },
          l1EquityNote: activeDom === 'math'
            ? 'Review multilingual learners\' home-language math vocabulary and visual CRA models before changing intervention tier.'
            : 'Review multilingual learners\' home-language transfer notes (3-min contrastive listening) before changing intervention tier.',
          disclaimer: 'Criterion-referenced MTSS data-team brief — informal instructional monitoring, not a standardized norm or formal diagnosis.',
        };
      } else {
        if (pkt.avgCraPct == null && computedAvgCra != null) pkt.avgCraPct = computedAvgCra;
        if (pkt.bridgeCount == null) pkt.bridgeCount = computedBridge;
        if (pkt.secondaryCount == null) pkt.secondaryCount = computedSecondary;
        if (!Array.isArray(pkt.classSummaries) || !pkt.classSummaries.length) pkt.classSummaries = buildLocalClassSummaries();
      }
      clear(host);
      host.hidden = false;
      host.setAttribute('data-mtss-packet', '1');
      var isMathPkt = pkt.domain === 'math';
      var isCombPkt = pkt.domain === 'combined';
      var pktTitle = isMathPkt
        ? ('MTSS Math Data-Team Brief — ' + pkt.schoolName)
        : (isCombPkt ? ('MTSS Reading & Math Data-Team Brief — ' + pkt.schoolName) : ('MTSS Literacy Data-Team Brief — ' + pkt.schoolName));
      host.appendChild(el('h2', '', pktTitle));
      var genDate = String(pkt.generatedAt || new Date().toISOString()).slice(0, 10);
      var paceW = $('dc-pace-weeks') ? Math.max(1, Math.min(8, Math.round(Number($('dc-pace-weeks').value) || 3))) : 3;
      host.appendChild(el('p', 'hint dc-mtss-meta', 'Generated ' + genDate + ' · Building Scope: ' + pkt.schoolName + ' · Local Seasonal Pace Target: 1 step every ' + paceW + ' weeks · ' + pkt.disclaimer));

      var mGrid = el('div', 'dc-mtss-grid');
      var monitoredText = isMathPkt
        ? (pkt.studentCount + ' learners (' + pkt.coreCount + ' Core · ' + (pkt.bridgeCount || 0) + ' Bridge · ' + (pkt.secondaryCount || 0) + ' Secondary)')
        : (isCombPkt
          ? (pkt.studentCount + ' learners (' + pkt.coreCount + ' Core · ' + (pkt.bridgeCount || 0) + ' Bridge/PU · ' + (pkt.secondaryCount || 0) + ' Upper 14–17)')
          : (pkt.studentCount + ' learners (' + pkt.coreCount + ' Core · ' + pkt.powerUpCount + ' PowerUp)'));
      var craKpiVal = pkt.avgCraPct != null
        ? ('Avg ' + pkt.avgCraPct + '% across ' + craValsAll.length + ' learner' + (craValsAll.length === 1 ? '' : 's'))
        : 'No sessions logged';
      var oralKpiVal = pkt.oralFluencySummary.loggedCount + ' logged' + (pkt.oralFluencySummary.avgWcpm != null ? (' · Avg ' + pkt.oralFluencySummary.avgWcpm + ' WCPM') : '');
      var mtssCards = [
        ['Total Monitored', monitoredText],
        ['Weekly Goal Met', pkt.usageMetPct + '% of building'],
        ['Support Grouping', 'On Pace: ' + pkt.supportCounts.on_pace + ' · Boost Weekly Minutes: ' + pkt.supportCounts.boost_minutes + ' · 5-Min DI: ' + pkt.supportCounts.targeted_5min_di + ' · Specialist: ' + pkt.supportCounts.specialist_checkin],
      ];
      if (isMathPkt) {
        mtssCards.push(['First-Try CRA Mastery', craKpiVal]);
      } else if (isCombPkt) {
        mtssCards.push(['Oral Fluency (WCPM)', oralKpiVal]);
        mtssCards.push(['First-Try CRA Mastery', craKpiVal]);
      } else {
        mtssCards.push(['Oral Fluency (WCPM)', oralKpiVal]);
      }
      mtssCards.forEach(function (pair) {
        var box = el('div', 'dc-kpi');
        box.appendChild(el('div', 'dc-kpi-label', pair[0]));
        box.appendChild(el('p', '', pair[1]));
        mGrid.appendChild(box);
      });
      host.appendChild(mGrid);
      host.appendChild(el('p', 'dc-equity-callout', 'Multilingual Equity Check: ' + pkt.l1EquityNote));
      if (pkt.crossClassDiGroups && pkt.crossClassDiGroups.length) {
        host.appendChild(el('h3', '', 'Cross-Classroom 5-Minute DI Priority Groups'));
        var ul = el('ul');
        pkt.crossClassDiGroups.forEach(function (g) {
          ul.appendChild(el('li', '', 'Step ' + g.step + ' (' + g.skillName + ') — ' + g.studentCount + ' learners: ' + (g.students || []).map(function (x) { return x.code || ''; }).filter(Boolean).join(', ')));
        });
        host.appendChild(ul);
      }
      var row = el('div', 'dc-actions dc-no-print');
      var pr = el('button', 'dc-btn dc-btn-primary', 'Print MTSS Data-Team Packet');
      pr.type = 'button';
      pr.addEventListener('click', printSheetOnly);
      var dlBriefBtn = el('button', 'dc-btn', 'Download MTSS Executive Brief (.html)');
      dlBriefBtn.type = 'button';
      dlBriefBtn.id = 'dc-download-mtss-html';
      dlBriefBtn.addEventListener('click', function () {
        var stepDist = (state.dataset && state.dataset.schoolBoard && state.dataset.schoolBoard.stepDistribution) || {};
        var html = buildMtssExecutiveBriefHtml(pkt, stepDist, paceW);
        var slug = String(pkt.schoolName || 'building').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'building';
        downloadBlob('mtss-executive-brief-' + slug + '.html', html, 'text/html;charset=utf-8');
      });
      var copyBriefBtn = el('button', 'dc-btn', 'Copy MTSS Data-Team Brief');
      copyBriefBtn.type = 'button';
      copyBriefBtn.id = 'dc-copy-mtss-brief';
      copyBriefBtn.setAttribute('data-dc-copy-brief', 'true');
      var copyBriefStatus = el('span', 'hint', '');
      copyBriefStatus.id = 'dc-copy-mtss-status';
      copyBriefStatus.setAttribute('role', 'status');
      copyBriefStatus.setAttribute('aria-live', 'polite');
      var copyResetTimer = 0;
      copyBriefBtn.addEventListener('click', function () {
        var curPaceW = $('dc-pace-weeks') ? Math.max(1, Math.min(8, Math.round(Number($('dc-pace-weeks').value) || 3))) : paceW;
        var briefText = buildMtssBriefText(pkt, curPaceW, genDate, allSt);
        copyBriefBtn.setAttribute('data-copied-summary', briefText);
        copyTextWithFallback(briefText, function () {
          copyBriefBtn.textContent = 'Copied MTSS Brief';
          copyBriefStatus.textContent = 'Copied MTSS Data-Team Brief to clipboard (pseudonymous codes only).';
          if (copyResetTimer) clearTimeout(copyResetTimer);
          copyResetTimer = setTimeout(function () { copyBriefBtn.textContent = 'Copy MTSS Data-Team Brief'; }, 2200);
        }, function () {
          copyBriefStatus.textContent = 'Clipboard unavailable on this browser. Use Print MTSS Data-Team Packet instead.';
        });
      });
      var hd = el('button', 'dc-btn', 'Hide Packet');
      hd.type = 'button';
      hd.addEventListener('click', function () { host.hidden = true; });
      row.appendChild(pr);
      row.appendChild(dlBriefBtn);
      row.appendChild(copyBriefBtn);
      row.appendChild(hd);
      row.appendChild(copyBriefStatus);
      host.appendChild(row);
      if (typeof host.scrollIntoView === 'function') {
        try { host.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch (_) {}
      }
    }

    function setRosterFilter(mode) {
      var nextMode = String(mode || 'all');
      state.rosterFilter = nextMode;
      if ($('dc-roster-filter') && $('dc-roster-filter').value !== nextMode) {
        $('dc-roster-filter').value = nextMode;
      }
      document.querySelectorAll('[data-dc-status-pill]').forEach(function (btn) {
        btn.setAttribute('aria-pressed', btn.getAttribute('data-dc-status-pill') === nextMode ? 'true' : 'false');
      });
      if (state.dataset && state.dataset.classDashboards[state.activeClassId]) {
        var activeClsNow = state.dataset.classDashboards[state.activeClassId];
        renderKpis(activeClsNow, state.dataset.schoolBoard, state.dataset.districtBoard);
        renderClassPanel(activeClsNow);
        renderPulseBar(activeClsNow, state.livePulse || null);
        renderGrowthPanel(state.dataset);
      }
    }

    function setRosterQuery(val) {
      state.rosterQuery = String(val || '');
      var inp = $('dc-student-search');
      if (inp && inp.value !== state.rosterQuery) inp.value = state.rosterQuery;
      var clr = $('dc-student-search-clear');
      if (clr) clr.hidden = !state.rosterQuery.trim();
      if (state.dataset && state.dataset.classDashboards[state.activeClassId]) {
        var activeClsNow = state.dataset.classDashboards[state.activeClassId];
        renderKpis(activeClsNow, state.dataset.schoolBoard, state.dataset.districtBoard);
        renderClassPanel(activeClsNow);
        renderPulseBar(activeClsNow, state.livePulse || null);
        renderGrowthPanel(state.dataset);
      }
    }

    if ($('dc-export-csv')) $('dc-export-csv').addEventListener('click', exportFilteredCsv);
    if ($('dc-save-snapshot')) {
      $('dc-save-snapshot').addEventListener('click', function () {
        if (!state.dataset) return;
        var paceW = $('dc-pace-weeks') ? Math.max(1, Math.min(8, Math.round(Number($('dc-pace-weeks').value) || 3))) : 3;
        var snapObj = buildOfflineSnapshot(state.dataset, {
          activeClassId: state.activeClassId,
          paceWeeks: paceW,
          mergedSessionIds: state.dataset.mergedSessionIds || [],
          rawSessions: Array.isArray(state.loadedSessions) && state.loadedSessions.length ? state.loadedSessions : null,
        });
        if (!snapObj) return;
        var fname = 'alloflow-class-snapshot-' + new Date().toISOString().slice(0, 10) + '.json';
        downloadBlob(fname, JSON.stringify(snapObj, null, 2), 'application/json;charset=utf-8');
        if ($('dc-local-status')) $('dc-local-status').textContent = 'Saved portable offline snapshot (' + fname + ', code names only). Drop it back here anytime to resume.';
      });
    }
    if ($('dc-note-lang') && typeof window !== 'undefined' && window.AlloPacketStationBilingual && Array.isArray(window.AlloPacketStationBilingual.LANGUAGES)) {
      var nlSel = $('dc-note-lang');
      var existingLangs = Object.create(null);
      Array.prototype.slice.call(nlSel.options || []).forEach(function (o) { existingLangs[String(o.value || '').toLowerCase()] = true; });
      window.AlloPacketStationBilingual.LANGUAGES.forEach(function (langMeta) {
        var c = langMeta && langMeta.code ? String(langMeta.code).toLowerCase() : '';
        if (!c || existingLangs[c]) return;
        existingLangs[c] = true;
        var opt = el('option', '', 'Notes: ' + (langMeta.nativeName || langMeta.name || c) + (langMeta.name && langMeta.nativeName && langMeta.name !== langMeta.nativeName ? (' (' + langMeta.name + ')') : ''));
        opt.value = c;
        nlSel.appendChild(opt);
      });
    }
    if ($('dc-export-rti')) $('dc-export-rti').addEventListener('click', handleExportRtiCsv);
    if ($('dc-print-mtss')) $('dc-print-mtss').addEventListener('click', renderMtssPacket);
    if ($('dc-pace-weeks')) {
      try {
        var savedPace = window.sessionStorage && window.sessionStorage.getItem('alloflow-dc-pace-weeks');
        if (savedPace && Number(savedPace) >= 1 && Number(savedPace) <= 8) $('dc-pace-weeks').value = String(Math.round(Number(savedPace)));
      } catch (_) {}
      var syncPaceLabel = function () {
        var n = Math.max(1, Math.min(8, Math.round(Number($('dc-pace-weeks').value) || 3)));
        $('dc-pace-weeks').value = String(n);
        if ($('dc-pace-label')) $('dc-pace-label').textContent = 'Current local target: 1 step every ' + n + ' week' + (n === 1 ? '' : 's') + ' (criterion-referenced)';
        try { if (window.sessionStorage) window.sessionStorage.setItem('alloflow-dc-pace-weeks', String(n)); } catch (_) {}
      };
      syncPaceLabel();
      $('dc-pace-weeks').addEventListener('change', syncPaceLabel);
    }
    if ($('dc-or-import-btn')) $('dc-or-import-btn').addEventListener('click', handleOneRosterImport);
    if ($('dc-open-kiosk')) $('dc-open-kiosk').addEventListener('click', function () { openChromebookKiosk(); });
    if ($('dc-open-math-kiosk')) $('dc-open-math-kiosk').addEventListener('click', function () { openChromebookKiosk('math'); });
    if ($('dc-print-badges')) $('dc-print-badges').addEventListener('click', renderCodeCards);
    if ($('dc-download-parent-qr-sheet')) $('dc-download-parent-qr-sheet').addEventListener('click', downloadParentQrTakeHomeSheet);
    var rosterFold = $('dc-roster-start-fold');
    var rosterCodesDraft = '';
    function syncRosterCodesInput() {
      var host = $('dc-roster-codes-host');
      if (!host) return;
      var existing = $('dc-roster-codes');
      if (rosterFold && rosterFold.open) {
        if (!existing) {
          var ta = document.createElement('textarea');
          ta.id = 'dc-roster-codes';
          ta.rows = 4;
          ta.spellcheck = false;
          ta.autocomplete = 'off';
          ta.placeholder = 'OWL-14, FOX-07, BEAR-22';
          ta.value = rosterCodesDraft;
          ta.addEventListener('input', function () { rosterCodesDraft = ta.value; });
          host.appendChild(ta);
        }
      } else if (existing) {
        rosterCodesDraft = existing.value;
        existing.remove();
      }
    }
    if (rosterFold) {
      rosterFold.addEventListener('toggle', syncRosterCodesInput);
      syncRosterCodesInput();
    }
    if ($('dc-roster-start-btn')) {
      $('dc-roster-start-btn').addEventListener('click', function () {
        var raw = $('dc-roster-codes') ? $('dc-roster-codes').value : rosterCodesDraft;
        var parsed = parseDay1RosterText(raw, 'roster.txt');
        if (!parsed || !parsed.ok || !parsed.entries || !parsed.entries.length) {
          var errMsg = (parsed && parsed.error) || 'Enter 1 student code per line or comma-separated codes (code names only — never legal student names).';
          if ($('dc-roster-status')) $('dc-roster-status').textContent = errMsg;
          return;
        }
        var dom = ($('dc-roster-domain') && $('dc-roster-domain').value) || parsed.inferredDomain || 'reading';
        var clsNameInput = $('dc-roster-class-name') ? $('dc-roster-class-name').value.trim() : '';
        var appendFlag = Boolean($('dc-roster-append-class') && $('dc-roster-append-class').checked);
        var extra = (parsed.skippedPiiCols && parsed.skippedPiiCols.length)
          ? ('Ignored non-code columns (' + parsed.skippedPiiCols.slice(0, 3).join(', ') + ') to keep code names only.')
          : (parsed.skippedInvalidCount ? ('Skipped ' + parsed.skippedInvalidCount + ' invalid or email-like entry.') : '');
        startDay1RosterFromEntries(parsed.entries, {
          domain: dom,
          className: clsNameInput || parsed.className || '',
          appendClass: appendFlag,
          extraNote: extra,
        });
      });
    }
    if ($('dc-student-search')) {
      $('dc-student-search').addEventListener('input', function (e) {
        setRosterQuery(e.target.value);
      });
      $('dc-student-search').addEventListener('keydown', function (e) {
        if (!e || e.key !== 'Escape') return;
        if (state.rosterQuery) {
          e.preventDefault();
          e.stopPropagation();
          setRosterQuery('');
        }
      });
    }
    if ($('dc-student-search-clear')) {
      $('dc-student-search-clear').addEventListener('click', function () {
        setRosterQuery('');
        if ($('dc-student-search') && typeof $('dc-student-search').focus === 'function') {
          try { $('dc-student-search').focus(); } catch (_) {}
        }
      });
    }
    function setDomainFilter(dom) {
      var nextDom = (dom === 'reading' || dom === 'math') ? dom : 'all';
      state.domainFilter = nextDom;
      document.querySelectorAll('[data-dc-domain-pill]').forEach(function (btn) {
        btn.setAttribute('aria-pressed', btn.getAttribute('data-dc-domain-pill') === nextDom ? 'true' : 'false');
      });
      if (state.dataset && state.dataset.classDashboards[state.activeClassId]) {
        var activeClsNow = state.dataset.classDashboards[state.activeClassId];
        renderTodaysActionPlan(activeClsNow);
        renderKpis(activeClsNow, state.dataset.schoolBoard, state.dataset.districtBoard);
        renderClassPanel(activeClsNow);
        renderPulseBar(activeClsNow, state.livePulse || null);
        renderSchoolPanel(state.dataset.schoolBoard);
        renderGrowthPanel(state.dataset);
        syncKioskButtons(activeClsNow);
      }
    }

    document.querySelectorAll('[data-dc-domain-pill]').forEach(function (domBtn) {
      domBtn.addEventListener('click', function () {
        setDomainFilter(domBtn.getAttribute('data-dc-domain-pill') || 'all');
      });
    });

    if ($('dc-load-math-demo')) {
      $('dc-load-math-demo').addEventListener('click', function () {
        state.liveMode = false;
        state.sourceKind = 'demo';
        state.activeClassId = '';
        if ($('dc-local-status')) $('dc-local-status').textContent = 'Loaded Sample Math CRA School Demo (6 learners, 100% local, zero network).';
        setDomainFilter('all');
        renderDataset(buildSampleMathSchoolDataset());
        if ($('dc-source-fold')) $('dc-source-fold').open = false;
        if ($('dc-source-summary')) $('dc-source-summary').textContent = 'Sample Math CRA School Demo loaded locally (zero network) — click to connect a hub';
      });
    }
    if ($('dc-load-combined-demo')) {
      $('dc-load-combined-demo').addEventListener('click', function () {
        state.liveMode = false;
        state.sourceKind = 'demo';
        state.activeClassId = 'cls_combined_east';
        if ($('dc-local-status')) $('dc-local-status').textContent = 'Loaded Combined Reading + Math School Demo (100% local, zero network).';
        setDomainFilter('all');
        renderDataset(buildSampleCombinedSchoolDataset());
        if ($('dc-source-fold')) $('dc-source-fold').open = false;
        if ($('dc-source-summary')) $('dc-source-summary').textContent = 'Combined Reading + Math School Demo loaded locally (zero network) — click to connect a hub';
      });
    }

    document.querySelectorAll('[data-dc-status-pill]').forEach(function (pillBtn) {
      pillBtn.addEventListener('click', function () {
        setRosterFilter(pillBtn.getAttribute('data-dc-status-pill') || 'all');
      });
    });
    if ($('dc-roster-filter')) {
      $('dc-roster-filter').addEventListener('change', function (e) {
        setRosterFilter(e.target.value);
      });
    }
    if ($('dc-roster-sort')) {
      $('dc-roster-sort').addEventListener('change', function (e) {
        state.rosterSort = String(e.target.value || 'code');
        if (state.dataset && state.dataset.classDashboards[state.activeClassId]) {
          renderClassPanel(state.dataset.classDashboards[state.activeClassId]);
        }
      });
    }
    function filteredRosterCsv(rowsList) {
      var head = ['learner_code', 'current_step', 'weekly_minutes', 'weekly_goal_min', 'usage_status', 'first_try_pct', 'oral_wcpm', 'needs_5min_di', 'untimed_accuracy_pct'];
      var lines = [head.join(',')];
      rowsList.forEach(function (st) {
        var alertsStr = (st.needsTeacherAlerts || []).map(function (a) { return 'Step ' + a.step + ' ' + (a.skillName || ''); }).join('; ');
        lines.push([
          st.displayAlias || st.code,
          st.currentStep,
          st.weeklyMinutes,
          st.weeklyGoalMin,
          st.usageStatus,
          st.firstTryPct != null ? st.firstTryPct : '',
          st.oralObservations && st.latestWcpm != null ? st.latestWcpm : '',
          alertsStr,
          st.latestUntimedAccuracy != null ? st.latestUntimedAccuracy : '',
        ].map(csvCell).join(','));
      });
      return lines.join('\n') + '\n';
    }

    if ($('dc-export-filtered-csv')) {
      $('dc-export-filtered-csv').addEventListener('click', exportFilteredCsv);
    }

    if ($('dc-export-class-notes')) {
      $('dc-export-class-notes').addEventListener('click', function () {
        var rowsList = Array.isArray(state.lastFilteredStudents) ? state.lastFilteredStudents : [];
        if (!rowsList.length) return;
        var lang = ($('dc-note-lang') && $('dc-note-lang').value) ? String($('dc-note-lang').value).trim().toLowerCase() : 'en';
        var html = buildCaregiverNotesDocument(rowsList, { lang: lang });
        downloadBlob('class-caregiver-notes-' + String(state.rosterFilter || 'all') + '-' + lang + '.html', html, 'text/html;charset=utf-8');
      });
    }
    if ($('dc-export-conference-zip')) {
      $('dc-export-conference-zip').addEventListener('click', function () {
        var rowsList = Array.isArray(state.lastFilteredStudents) ? state.lastFilteredStudents : [];
        if (!rowsList.length || !window.AlloPacketZip || typeof window.AlloPacketZip.create !== 'function') return;
        var rawLang = ($('dc-note-lang') && $('dc-note-lang').value) ? String($('dc-note-lang').value).trim().toLowerCase() : 'en';
        var lang = rawLang || 'en';
        var nativeNoteLang = normalizeNoteLang(lang);
        var i18nZip = CAREGIVER_I18N[nativeNoteLang];
        var zip = window.AlloPacketZip.create();
        var enc = typeof window.TextEncoder === 'function' ? new window.TextEncoder() : null;
        var toBytes = function (str) {
          if (enc) return enc.encode(String(str || ''));
          var out = new Uint8Array(str.length);
          for (var i = 0; i < str.length; i += 1) out[i] = str.charCodeAt(i) & 255;
          return out;
        };
        var activeCls = state.dataset && state.dataset.classDashboards ? state.dataset.classDashboards[state.activeClassId] : null;
        var activeClsDom = (activeCls && activeCls.domain) || 'reading';
        var activeClsName = (activeCls && activeCls.classInfo && activeCls.classInfo.name) || (activeCls && activeCls.name) || '';
        zip.add('00_Filtered_Roster_Summary.csv', toBytes(buildFilteredRosterCsv(rowsList, activeClsDom)));

        var allClsGroups = (activeCls && Array.isArray(activeCls.skillGroups)) ? activeCls.skillGroups : [];
        var scopedZipGroups = (!state.domainFilter || state.domainFilter === 'all') ? allClsGroups : allClsGroups.filter(function (g) {
          return (isMathSkillGroup(g, activeCls) ? 'math' : 'reading') === state.domainFilter;
        });
        var reteachHtml = buildSmallGroupReteachHtml(activeCls, scopedZipGroups);
        if (reteachHtml) zip.add('01_5Min_Small_Group_Reteach.html', toBytes(reteachHtml));

        var liteTokenZip = extractLiteTurnInToken($('dc-qr-mailbox-link') ? $('dc-qr-mailbox-link').value : '');
        var isMathZipCls = state.domainFilter === 'math' || activeClsDom === 'math' || rowsList.every(function (s) { return (s.domain || activeClsDom) === 'math'; });
        var qrEntriesZip = rowsList.map(function (st) {
          var stDom = st.domain || activeClsDom || 'reading';
          var isDual = Boolean(stDom === 'combined' && (!state.domainFilter || state.domainFilter === 'all'));
          var useMath = !isDual && (stDom === 'math' || (stDom === 'combined' && isMathZipCls));
          var syncLbl = liteTokenZip ? 'Mailbox Lite' : '';
          if (isDual) {
            var rUnp = isStudentUnplacedForDomain(st, false);
            var mUnp = isStudentUnplacedForDomain(st, true);
            return {
              code: st.code,
              domain: 'combined',
              unplaced: Boolean(rUnp && mUnp),
              readingUrl: buildStudentLaunchUrl(st, null, liteTokenZip, false),
              readingStep: rUnp ? 'place' : Math.max(1, Math.min(16, Math.round(Number(st.readingStep || st.currentStep) || 1))),
              mathUrl: buildStudentLaunchUrl(st, null, liteTokenZip, true),
              mathStep: mUnp ? 'place' : Math.max(1, Math.min(17, Math.round(Number(st.mathStep || st.currentStep) || 1))),
              syncNote: syncLbl,
            };
          }
          if (useMath) {
            var mUnpS = isStudentUnplacedForDomain(st, true);
            return {
              code: st.code,
              domain: 'math',
              unplaced: mUnpS,
              mathUrl: buildStudentLaunchUrl(st, null, liteTokenZip, true),
              mathStep: mUnpS ? 'place' : Math.max(1, Math.min(17, Math.round(Number(st.mathStep || st.currentStep) || 1))),
              syncNote: syncLbl,
            };
          }
          var rUnpS = isStudentUnplacedForDomain(st, false);
          return {
            code: st.code,
            domain: 'reading',
            unplaced: rUnpS,
            readingUrl: buildStudentLaunchUrl(st, null, liteTokenZip, false),
            readingStep: rUnpS ? 'place' : Math.max(1, Math.min(16, Math.round(Number(st.readingStep || st.currentStep) || 1))),
            syncNote: syncLbl,
          };
        });
        var parentQrFileName = '02_Parent_Take_Home_QR_Cards_' + lang + '.html';
        var parentQrHtml = buildParentQrTakeHomeDocument(qrEntriesZip, {
          lang: lang,
          domain: activeClsDom,
          className: activeClsName,
        });
        zip.add(parentQrFileName, toBytes(parentQrHtml));

        var certStudents = rowsList.filter(function (st) { return !isStudentDay1Unplaced(st, activeClsDom) && deriveStepsGained(st) > 0; });
        var certsFileName = '';
        if (certStudents.length) {
          var effectiveCertDom = state.domainFilter !== 'all'
            ? state.domainFilter
            : ((activeCls && activeCls.domain)
              || (certStudents.every(function (s) { return s.domain === 'math'; }) ? 'math' : (certStudents.some(function (s) { return s.domain === 'math' || s.domain === 'combined'; }) ? 'combined' : 'reading')));
          var certDomTag = effectiveCertDom === 'math' ? 'Math' : (effectiveCertDom === 'combined' ? 'Milestone' : 'Reading');
          certsFileName = '03_' + certDomTag + '_Certificates_' + lang + '.html';
          zip.add(certsFileName, toBytes(buildMilestoneCertificatesDocument(certStudents, {
            lang: lang,
            domain: effectiveCertDom,
            className: activeClsName,
          })));
        }
        var zipPaceWeeks = $('dc-pace-weeks') ? Math.max(1, Math.min(8, Math.round(Number($('dc-pace-weeks').value) || 3))) : 3;
        var isDay1ZipClass = Boolean((activeCls && activeCls.day1Unplaced) || rowsList.every(function (s) { return isStudentDay1Unplaced(s, activeClsDom); }));
        rowsList.forEach(function (st, idx) {
          var num = String(idx + 1).padStart(2, '0');
          var slug = String(st.displayAlias || st.code || 'learner').replace(/[^a-z0-9_-]/gi, '-').replace(/-+/g, '-').replace(/^-+|-+$/g, '') || ('learner-' + (idx + 1));
          var effStDom = st.domain || activeClsDom || 'reading';
          var stIsUnplaced = isStudentDay1Unplaced(st, effStDom);
          var safeCur = (!stIsUnplaced && !isUnplacedStepValue(st.currentStep)) ? Number(st.currentStep) : null;
          var safeInit = (!stIsUnplaced && !isUnplacedStepValue(st.initialStep)) ? Number(st.initialStep) : safeCur;
          var minSeries = (Array.isArray(st.sixWeekMinutes) && st.sixWeekMinutes.length === 6)
            ? st.sixWeekMinutes
            : (stIsUnplaced ? [0, 0, 0, 0, 0, 0] : [null, null, null, null, null, Number(st.weeklyMinutes || 0)]);
          var stepSeries = (Array.isArray(st.sixWeekSteps) && st.sixWeekSteps.length === 6)
            ? st.sixWeekSteps
            : (stIsUnplaced ? [null, null, null, null, null, null] : [null, null, null, null, safeInit, safeCur]);
          var wcpmSeries = (Array.isArray(st.sixWeekWcpm) && st.sixWeekWcpm.length === 6)
            ? st.sixWeekWcpm
            : [null, null, null, null, null, st.latestWcpm != null ? st.latestWcpm : null];
          var masterySeries = (Array.isArray(st.sixWeekMasteryPct) && st.sixWeekMasteryPct.length === 6)
            ? st.sixWeekMasteryPct
            : [null, null, null, null, null, st.firstTryPct != null ? st.firstTryPct : null];
          var stepStats = computeTrendSlope(stepSeries);
          var wcpmStats = computeTrendSlope(wcpmSeries);
          var mathMasteryStats = computeTrendSlope(masterySeries);

          var trendByCode = Object.create(null);
          if (stIsUnplaced) {
            trendByCode[st.code] = i18nZip.day1Trend || CAREGIVER_I18N.en.day1Trend;
          } else if (stepStats.ready) {
            var signedSlope = (stepStats.slopePerWeek >= 0 ? '+' : '') + stepStats.slopePerWeek;
            var trendFn = effStDom === 'combined'
              ? (i18nZip.combinedTrendReady || i18nZip.trendReady)
              : (effStDom === 'math' ? (i18nZip.mathTrendReady || i18nZip.trendReady) : i18nZip.trendReady);
            trendByCode[st.code] = trendFn(signedSlope, stepStats.label);
          } else {
            trendByCode[st.code] = i18nZip.trendBuilding;
          }

          var noteHtml = buildCaregiverNotesDocument([st], {
            lang: lang,
            domain: effStDom,
            trendByCode: trendByCode,
          });
          zip.add('caregiver_notes/' + num + '_' + slug + '_caregiver_note_' + lang + '.html', toBytes(noteHtml));
          var iepHtml = buildStudentIepBriefHtml(st, {
            domain: effStDom,
            className: activeClsName,
            skillGroups: (activeCls && activeCls.skillGroups) || [],
            teacherChecks: st.teacherChecks || [],
            paceWeeks: zipPaceWeeks,
            stepStats: stepStats,
            wcpmStats: wcpmStats,
            mathMasteryStats: mathMasteryStats,
            sixWeekMinutes: minSeries,
            sixWeekSteps: stepSeries,
            sixWeekWcpm: wcpmSeries,
            sixWeekMasteryPct: masterySeries,
          });
          zip.add('iep_briefs/' + num + '_' + slug + '_iep_mtss_brief.html', toBytes(iepHtml));
        });
        var zipBi = (typeof window !== 'undefined' && window.AlloPacketStationBilingual) || null;
        var zipBiPack = (zipBi && typeof zipBi.getLanguagePack === 'function') ? zipBi.getLanguagePack(lang) : null;
        var isZipRtl = /^(?:ar|ur|fa|ps|he)$/i.test(lang) || Boolean(zipBiPack && (zipBiPack.dir === 'rtl' || zipBiPack.rtl));
        var readmeLines = [
          'AlloFlow District Console — Offline Class Conference Pack (' + new Date().toISOString().slice(0, 10) + ')',
        ];
        if (isDay1ZipClass) {
          readmeLines.push('Pack Type: Day-1 Welcome & Placement Pack (Quick Placement pending — print Take-Home QR Cards & welcome notes first).');
        }
        readmeLines.push(
          'Caregiver note language: ' + lang.toUpperCase() + (isZipRtl ? ' (RTL)' : ''),
          'Included: 00_Filtered_Roster_Summary.csv, ' + (reteachHtml ? '01_5Min_Small_Group_Reteach.html, ' : '') + parentQrFileName + ', ' + (certsFileName ? (certsFileName + ' (' + certStudents.length + ' milestone award' + (certStudents.length === 1 ? '' : 's') + '), ') : '') + rowsList.length + ' individual caregiver note(s) in caregiver_notes/, and ' + rowsList.length + ' individual IEP/MTSS progress brief(s) in iep_briefs/.',
          'Every HTML file opens offline with zero scripts and zero network connections (connect-src none).'
        );
        zip.add('README-conference-pack.txt', toBytes(readmeLines.join('\r\n') + '\r\n'));
        var parts = zip.finish();
        var blob = new Blob(parts, { type: 'application/zip' });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = 'class-conference-pack-' + String(state.activeClassId || 'class').replace(/[^a-z0-9_-]/gi, '-') + '-' + lang + '.zip';
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, 2500);
      });
    }
    document.addEventListener('keydown', function (e) {
      if (!e || e.key !== 'Escape') return;
      var drawer = $('dc-student-drawer');
      if (drawer && !drawer.hidden) {
        var code = drawer.getAttribute('data-drawer-student') || '';
        drawer.hidden = true;
        var trigger = code ? document.querySelector('[data-inspect-student="' + code.replace(/"/g, '\\"') + '"]') : null;
        if (trigger && typeof trigger.focus === 'function') {
          try { trigger.focus(); } catch (_) {}
        }
      }
    });
    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
      window.addEventListener('pagehide', function () {
        if (state.pulseTimer) {
          clearInterval(state.pulseTimer);
          state.pulseTimer = null;
        }
        stopConsoleFolderAutoRescan();
        if (Array.isArray(state.oralBlobUrls) && state.oralBlobUrls.length) {
          state.oralBlobUrls.forEach(function (u) { try { URL.revokeObjectURL(u); } catch (_) {} });
          state.oralBlobUrls = [];
        }
      });
    }
    syncQrOptionAvailability();

    // 1-click Educator Workspace sessionStorage handoff (#from-workspace=1 from Results or RTI)
    if (typeof window !== 'undefined' && window.location && window.location.hash === '#from-workspace=1') {
      try { window.history.replaceState(null, '', window.location.pathname + window.location.search); } catch (_) {}
      try {
        var rawWs = window.sessionStorage ? window.sessionStorage.getItem(EDUCATOR_HANDOFF_KEY) : '';
        if (rawWs && window.sessionStorage) window.sessionStorage.removeItem(EDUCATOR_HANDOFF_KEY);
        if (rawWs) {
          var wsObj = safeJsonParse(rawWs);
          if (wsObj && wsObj.kind === 'alloflow-educator-handoff/1') {
            if (wsObj.bundle && typeof wsObj.bundle === 'object') {
              var bTxt = JSON.stringify(wsObj.bundle);
              handleDroppedFiles([{ name: 'workspace-results-bundle.json', type: 'application/json', size: bTxt.length, text: function () { return Promise.resolve(bTxt); } }]);
            } else if (wsObj.snapshot && typeof wsObj.snapshot === 'object') {
              var sTxt = JSON.stringify(wsObj.snapshot);
              handleDroppedFiles([{ name: 'workspace-class-snapshot.json', type: 'application/json', size: sTxt.length, text: function () { return Promise.resolve(sTxt); } }]);
            }
          }
        }
      } catch (_) {}
    }

    // 1-click AlloPacketHandoff intake (#import-results from Class Mailbox Lite, Kiosk Station, or Add up results)
    var handoff = (typeof window !== 'undefined' && window.AlloPacketHandoff) || null;
    var resultsHash = (handoff && handoff.RESULTS_HASH) || '#import-results';
    if (handoff && typeof handoff.take === 'function' && typeof window !== 'undefined' && window.location && window.location.hash === resultsHash) {
      try { window.history.replaceState(null, '', window.location.pathname + window.location.search); } catch (_) {}
      Promise.resolve(handoff.take()).then(function (handed) {
        if (!handed || !handed.bytes) {
          if ($('dc-local-status')) $('dc-local-status').textContent = 'The handed-off results file was no longer waiting. Drop your CSV, JSON, or ZIP files below.';
          return;
        }
        var rawBytes = handed.bytes instanceof Uint8Array ? handed.bytes : new Uint8Array(handed.bytes);
        var fName = String(handed.name || 'results.zip');
        var wrapped = {
          name: fName,
          type: /\.zip$/i.test(fName) ? 'application/zip' : (/\.json$/i.test(fName) ? 'application/json' : 'text/csv'),
          size: rawBytes.byteLength,
          arrayBuffer: function () { return Promise.resolve(rawBytes.buffer.slice(rawBytes.byteOffset, rawBytes.byteOffset + rawBytes.byteLength)); },
          text: function () { return Promise.resolve(decodeUtf8Bytes(rawBytes)); },
        };
        return handleDroppedFiles([wrapped]);
      }).catch(function () {
        if ($('dc-local-status')) $('dc-local-status').textContent = 'Could not read the handed-off results file. Drop your CSV, JSON, or ZIP files below.';
      });
    }
  }

  var api = {
    parseDay1RosterText: parseDay1RosterText,
    parsePacketsClassRosterJson: parsePacketsClassRosterJson,
    buildSampleSchoolDataset: buildSampleSchoolDataset,
    buildSampleMathSchoolDataset: buildSampleMathSchoolDataset,
    buildSampleCombinedSchoolDataset: buildSampleCombinedSchoolDataset,
    buildLocalBoardFromSessions: buildLocalBoardFromSessions,
    parsePathwayDroppedFile: parsePathwayDroppedFile,
    parsePacketsClassRosterJson: parsePacketsClassRosterJson,
    parseDay1RosterText: parseDay1RosterText,
    buildDay1RosterDataset: buildDay1RosterDataset,
    mathDiStudioForStep: mathDiStudioForStep,
    studioKeyForGroup: studioKeyForGroup,
    appendDiHandoffHash: appendDiHandoffHash,
    recomputeDatasetAggregates: recomputeDatasetAggregates,
    computeTrendSlope: computeTrendSlope,
    buildSparklineSvg: buildSparklineSvg,
    buildFilteredRosterCsv: buildFilteredRosterCsv,
    buildOfflineRtiCsv: buildOfflineRtiCsv,
    buildTypingSkillGroups: buildTypingSkillGroups,
    getStudentNextRecheckDate: getStudentNextRecheckDate,
    isStudentOverdueRecheck: isStudentOverdueRecheck,
    csvCell: csvCell,
    deriveStepsGained: deriveStepsGained,
    buildMtssBriefText: buildMtssBriefText,
    buildLearnerMtssBriefHtml: buildLearnerMtssBriefHtml,
    buildOfflineSnapshot: buildOfflineSnapshot,
    parseOfflineSnapshot: parseOfflineSnapshot,
    buildCaregiverNotesDocument: buildCaregiverNotesDocument,
    buildParentQrTakeHomeDocument: buildParentQrTakeHomeDocument,
    buildMilestoneCertificatesDocument: buildMilestoneCertificatesDocument,
    buildStudentIepBriefHtml: buildStudentIepBriefHtml,
    buildMtssExecutiveBriefHtml: buildMtssExecutiveBriefHtml,
    buildSmallGroupReteachHtml: buildSmallGroupReteachHtml,
    buildAllGroupsWeekPlannerHref: buildAllGroupsWeekPlannerHref,
    buildLessonBlockHref: buildLessonBlockHref,
    formatPrincipalHuddleSummary: formatPrincipalHuddleSummary,
    inferMathStepFromMetadata: inferMathStepFromMetadata,
    inferLiteracyWaveMeta: inferLiteracyWaveMeta,
    sanitizeOralClip: sanitizeOralClip,
    parseOralClipFilename: parseOralClipFilename,
    computeOralClipMetrics: computeOralClipMetrics,
    extractOralMissedWords: extractOralMissedWords,
    buildOralReteachHref: buildOralReteachHref,
    buildOralRunningRecordHtml: buildOralRunningRecordHtml,
    buildOralRunningRecordCsv: buildOralRunningRecordCsv,
    EDUCATOR_HANDOFF_KEY: EDUCATOR_HANDOFF_KEY,
    formatCbmChipsList: formatCbmChipsList,
    formatFluencyAndCbmSummary: formatFluencyAndCbmSummary,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.AlloDistrictConsole = api;

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
  }
}(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this)));
