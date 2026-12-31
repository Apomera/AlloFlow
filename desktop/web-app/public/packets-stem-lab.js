// Educator maker controller for packets-stem-lab.html (Simple Circuit Lab, Data & Graph Explorer, Geometry Lab).
// Everything runs in this browser tab. Zero network, zero cookies, zero markup strings.
(function () {
  'use strict';

  var STORE_KEY = 'alloflow-packets-stem-lab/1';
  var TRY_PAGE = 'packets-try.html';
  var MAX_STUDENTS = 40;
  var MAX_REOPEN_BYTES = 60 * 1024 * 1024;

  var $ = function (id) { return document.getElementById(id); };
  var stem = null;
  var loader = null;
  var bilingualMod = null;
  var verifyCore = null;
  var explorationSheets = null;
  var activeLibraryTab = 'sheets';
  var step = 1;
  var built = null;
  var builtLearner = '';
  var previewSession = null;
  var previewUrl = '';
  var activeFilter = 'all';
  var state = null;

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function setText(id, text) {
    var node = $(id);
    if (node) node.textContent = text == null ? '' : String(text);
  }

  function ensureSrStatus() {
    var node = $('stem-lab-sr-status');
    if (!node && typeof document !== 'undefined' && document.body) {
      node = document.createElement('div');
      node.id = 'stem-lab-sr-status';
      node.className = 'sr-only';
      node.setAttribute('role', 'status');
      node.setAttribute('aria-live', 'polite');
      node.setAttribute('aria-atomic', 'true');
      document.body.appendChild(node);
    }
    return node;
  }

  function announce(msg) {
    var text = msg == null ? '' : String(msg);
    var sr = ensureSrStatus();
    if (sr) sr.textContent = text;
    setText('live-status', '');
    setTimeout(function () { setText('live-status', text); }, 25);
  }

  function prefersReducedMotion() {
    try {
      return !!(typeof window !== 'undefined' && typeof window.matchMedia === 'function'
        && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (_) {
      return false;
    }
  }

  function scrollIntoViewRespectingMotion(node, opts) {
    if (!node || typeof node.scrollIntoView !== 'function') return;
    var behavior = prefersReducedMotion() ? 'auto' : ((opts && opts.behavior) || 'smooth');
    var block = (opts && opts.block) || 'nearest';
    try {
      node.scrollIntoView({ behavior: behavior, block: block });
    } catch (_) {
      try { node.scrollIntoView(); } catch (__) {}
    }
  }

  function isEditableTarget(target) {
    if (!target) return false;
    var tag = target.tagName;
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || !!target.isContentEditable;
  }

  var STEM_ACTIVITY_CUES = {
    stem_circuit: '[Circuit]',
    stem_data_explorer: '[Data]',
    stem_geometry_grid: '[Geometry]',
    stem_forces_lever: '[Forces]',
  };

  function applyCvdPalette(on) {
    var active = !!on;
    if (document && document.documentElement) {
      if (active) document.documentElement.setAttribute('data-cvd-palette', 'okabe-ito');
      else document.documentElement.removeAttribute('data-cvd-palette');
    }
    var btn = $('stem-cvd-toggle');
    if (btn) {
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      btn.textContent = active ? 'Colorblind palette: On' : 'Colorblind palette';
      btn.setAttribute('data-cvd-cue', active ? 'cvd-on' : 'cvd-off');
    }
  }

  function toggleCvdPalette() {
    if (!state) return;
    state.cvdPalette = !state.cvdPalette;
    applyCvdPalette(state.cvdPalette);
    remember();
    announce(state.cvdPalette ? 'Okabe-Ito colorblind palette turned on.' : 'Okabe-Ito colorblind palette turned off.');
  }

  function mountCvdPaletteToggle() {
    if ($('stem-cvd-toggle') || !document) return $('stem-cvd-toggle');
    var assignBtn = $('stem-assign-qr-btn');
    var host = (assignBtn && assignBtn.parentNode) || $('lab-filters') || $('step-1');
    if (!host) return null;
    var active = !!(state && state.cvdPalette);
    var btn = el('button', 'btn btn-small no-print', active ? 'Colorblind palette: On' : 'Colorblind palette');
    btn.type = 'button';
    btn.id = 'stem-cvd-toggle';
    btn.setAttribute('data-cvd-toggle', '1');
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    btn.setAttribute('data-cvd-cue', active ? 'cvd-on' : 'cvd-off');
    btn.addEventListener('click', toggleCvdPalette);
    if (assignBtn && assignBtn.parentNode === host) host.insertBefore(btn, assignBtn);
    else host.appendChild(btn);
    applyCvdPalette(active);
    return btn;
  }

  function bindRovingNav(container, selector) {
    if (!container || container.getAttribute('data-roving-bound') === '1') return;
    container.setAttribute('data-roving-bound', '1');
    container.addEventListener('keydown', function (ev) {
      if (!ev || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      if (ev.key !== 'ArrowRight' && ev.key !== 'ArrowLeft' && ev.key !== 'Home' && ev.key !== 'End') return;
      var items = Array.prototype.filter.call(container.querySelectorAll(selector), function (n) {
        return !n.hidden && !n.disabled;
      });
      if (items.length < 2) return;
      var idx = items.indexOf(document.activeElement);
      if (idx < 0) return;
      ev.preventDefault();
      var nextIdx = ev.key === 'Home' ? 0 : ev.key === 'End' ? items.length - 1
        : (idx + (ev.key === 'ArrowRight' ? 1 : -1) + items.length) % items.length;
      if (items[nextIdx] && typeof items[nextIdx].focus === 'function') items[nextIdx].focus();
    });
  }

  function fileSize(bytes) {
    if (!(bytes > 0)) return '0 KB';
    return bytes >= 1048576 ? (bytes / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(bytes / 1024)) + ' KB';
  }

  function splitLines(text) {
    return String(text || '').replace(/\r\n?/g, '\n').split('\n').map(function (s) { return s.trim(); }).filter(Boolean);
  }

  function parseGlossaryText(text) {
    var out = {};
    splitLines(text).slice(0, 40).forEach(function (line) {
      var parts = line.split('|').map(function (p) { return p.trim(); });
      var en = parts[0] || '';
      if (!en || en === '__proto__' || en === 'constructor' || en === 'prototype') return;
      var translations = {};
      parts.slice(1).forEach(function (pair) {
        var idx = pair.indexOf(':');
        if (idx > 0) {
          var code = pair.slice(0, idx).trim().toLowerCase();
          var val = pair.slice(idx + 1).trim();
          if (/^[a-z]{2,8}$/.test(code) && code !== '__proto__' && code !== 'constructor' && code !== 'prototype' && val) translations[code] = val;
        }
      });
      if (Object.keys(translations).length) out[en] = translations;
    });
    return out;
  }

  function formatGlossaryText(map) {
    if (!map || typeof map !== 'object') return '';
    return Object.keys(map).map(function (word) {
      var t = map[word] && typeof map[word] === 'object' ? map[word] : {};
      var pairs = Object.keys(t).map(function (code) { return code + ':' + t[code]; });
      return [word].concat(pairs).join(' | ');
    }).join('\n');
  }

  function cleanHintSeg(val) {
    return String(val == null ? '' : val).replace(/\|/g, '/').replace(/\s+/g, ' ').trim();
  }

  function extractStemHint(parts) {
    var rest = [];
    var hint = '';
    var workedExample = '';
    (Array.isArray(parts) ? parts : []).forEach(function (seg) {
      var hm = /^hint\s*=\s*(.+)$/i.exec(seg || '');
      var em = !hm ? /^example\s*=\s*(.+)$/i.exec(seg || '') : null;
      if (hm && hm[1].trim()) hint = hm[1].trim();
      else if (em && em[1].trim()) workedExample = em[1].trim();
      else rest.push(seg);
    });
    return { parts: rest, hint: hint, workedExample: workedExample };
  }

  function formatCircuitQuestions(items) {
    return (Array.isArray(items) ? items : []).map(function (it) {
      var cols = [it.prompt || '', it.questionKind === 'mc' ? 'mc' : 'numeric', it.answer || ''];
      if (it.questionKind === 'mc' && Array.isArray(it.choices) && it.choices.length) cols.push(it.choices.join('; '));
      else if (it.unit) { cols.push(''); cols.push(it.unit); }
      var h = cleanHintSeg(it.hint);
      if (h) cols.push('hint=' + h);
      var ex = cleanHintSeg(it.workedExample);
      if (ex) cols.push('example=' + ex);
      return cols.join(' | ');
    }).join('\n');
  }

  function parseCircuitQuestions(text, topo, volts, r1, r2) {
    var switches = topo === 'parallel'
      ? [
        { id: 'swm', label: 'Main Switch', closed: false, branch: -1 },
        { id: 'sw1', label: 'Branch 1 Switch', closed: false, branch: 0 },
        { id: 'sw2', label: 'Branch 2 Switch', closed: false, branch: 1 },
      ]
      : [
        { id: 'sw1', label: 'Switch A', closed: false, branch: 0 },
        { id: 'sw2', label: 'Switch B', closed: false, branch: 0 },
      ];
    var bulbs = [
      { id: 'b1', label: 'Bulb 1', resistance: Math.max(1, Number(r1) || 3), branch: 0 },
      { id: 'b2', label: 'Bulb 2', resistance: Math.max(1, Number(r2) || 3), branch: topo === 'parallel' ? 1 : 0 },
    ];
    return splitLines(text).slice(0, 12).map(function (line, i) {
      var ext = extractStemHint(line.split('|').map(function (s) { return s.trim(); }));
      var p = ext.parts;
      var prompt = p[0] || '';
      var kind = String(p[1] || 'numeric').toLowerCase() === 'mc' ? 'mc' : 'numeric';
      var ans = p[2] || '';
      var choices = p[3] ? p[3].split(';').map(function (c) { return c.trim(); }).filter(Boolean) : [];
      var unit = p[4] || '';
      if (!prompt || !ans || ans === '?') return null;
      if (kind === 'mc' && choices.length < 2) return null;
      var out = {
        id: 'cir-' + (i + 1),
        word: 'Circuit Item ' + (i + 1),
        prompt: prompt,
        topology: topo,
        voltage: Math.max(1, Math.min(24, Number(volts) || 6)),
        switches: switches,
        bulbs: bulbs,
        questionKind: kind,
        choices: choices,
        unit: unit,
        answer: ans,
        tolerance: 0.05,
      };
      if (ext.hint) out.hint = ext.hint;
      if (ext.workedExample) out.workedExample = ext.workedExample;
      return out;
    }).filter(Boolean);
  }

  function formatDataQuestions(items) {
    return (Array.isArray(items) ? items : []).map(function (it) {
      var cols = [it.prompt || '', it.questionKind === 'mc' ? 'mc' : 'numeric', it.answer || ''];
      if (it.questionKind === 'mc' && Array.isArray(it.choices) && it.choices.length) cols.push(it.choices.join('; '));
      var h = cleanHintSeg(it.hint);
      if (h) cols.push('hint=' + h);
      var ex = cleanHintSeg(it.workedExample);
      if (ex) cols.push('example=' + ex);
      return cols.join(' | ');
    }).join('\n');
  }

  function parseDataQuestions(text, unit) {
    return splitLines(text).slice(0, 12).map(function (line, i) {
      var ext = extractStemHint(line.split('|').map(function (s) { return s.trim(); }));
      var p = ext.parts;
      var prompt = p[0] || '';
      var kind = String(p[1] || 'numeric').toLowerCase() === 'mc' ? 'mc' : 'numeric';
      var ans = p[2] || '';
      var choices = p[3] ? p[3].split(';').map(function (c) { return c.trim(); }).filter(Boolean) : [];
      if (!prompt || !ans || ans === '?') return null;
      if (kind === 'mc' && choices.length < 2) return null;
      var out = {
        id: 'dat-' + (i + 1),
        word: 'Data Item ' + (i + 1),
        prompt: prompt,
        questionKind: kind,
        choices: choices,
        unit: unit || '',
        answer: ans,
        tolerance: 0.1,
      };
      if (ext.hint) out.hint = ext.hint;
      if (ext.workedExample) out.workedExample = ext.workedExample;
      return out;
    }).filter(Boolean);
  }

  function formatGeometryTasks(items) {
    return (Array.isArray(items) ? items : []).map(function (it) {
      var mode = it.geoMode || 'tiles';
      var spec = '';
      var areaVal = it.targetArea != null ? it.targetArea : '?';
      var perimVal = it.targetPerimeter != null ? it.targetPerimeter : '?';
      var degVal = it.targetDeg != null ? it.targetDeg : '?';
      if (mode === 'tiles') {
        if (it.targetType === 'area_and_perimeter') spec = 'area=' + areaVal + ',perim=' + perimVal;
        else if (it.targetType === 'perimeter') spec = 'perim=' + perimVal;
        else spec = 'area=' + areaVal;
      } else if (mode === 'dims') {
        if (it.targetType === 'area_and_perimeter') spec = (it.shape || 'rectangle') + ',area=' + areaVal + ',perim=' + perimVal;
        else if (it.targetType === 'perimeter') spec = (it.shape || 'rectangle') + ',perim=' + perimVal;
        else spec = (it.shape || 'rectangle') + ',area=' + areaVal;
      } else if (it.targetType === 'build_angle') {
        spec = 'build=' + degVal;
      } else {
        spec = 'classify=' + (it.angleDeg || 90);
      }
      var cols = [mode, it.prompt || '', spec];
      var h = cleanHintSeg(it.hint);
      if (h) cols.push('hint=' + h);
      var ex = cleanHintSeg(it.workedExample);
      if (ex) cols.push('example=' + ex);
      return cols.join(' | ');
    }).join('\n');
  }

  function parseGeometryTasks(text) {
    return splitLines(text).slice(0, 12).map(function (line, i) {
      var ext = extractStemHint(line.split('|').map(function (s) { return s.trim(); }));
      var p = ext.parts;
      var mode = String(p[0] || '').toLowerCase();
      var prompt = p[1] || '';
      var spec = String(p[2] || '').toLowerCase();
      if (!prompt || !spec) return null;
      var out = null;
      if (mode === 'tiles') {
        var aM = /area\s*=\s*(\d+)/.exec(spec);
        var pM = /perim\s*=\s*(\d+)/.exec(spec);
        if (!aM && !pM) return null;
        out = {
          id: 'geo-' + (i + 1),
          word: 'Grid Task ' + (i + 1),
          prompt: prompt,
          geoMode: 'tiles',
          rows: 5,
          cols: 6,
          targetType: aM && pM ? 'area_and_perimeter' : pM ? 'perimeter' : 'area',
          targetArea: aM ? Number(aM[1]) : undefined,
          targetPerimeter: pM ? Number(pM[1]) : undefined,
        };
      } else if (mode === 'dims') {
        var shape = spec.indexOf('triangle') >= 0 ? 'triangle' : 'rectangle';
        var daM = /area\s*=\s*([0-9.]+)/.exec(spec);
        var dpM = /perim\s*=\s*([0-9.]+)/.exec(spec);
        if (!daM && !dpM) return null;
        out = {
          id: 'geo-' + (i + 1),
          word: 'Dimensions Task ' + (i + 1),
          prompt: prompt,
          geoMode: 'dims',
          shape: shape,
          startBase: 4,
          startHeight: 4,
          maxDim: 10,
          targetType: daM && dpM ? 'area_and_perimeter' : dpM ? 'perimeter' : 'area',
          targetArea: daM ? Number(daM[1]) : undefined,
          targetPerimeter: dpM ? Number(dpM[1]) : undefined,
        };
      } else if (mode === 'angle') {
        var bM = /build\s*=\s*(\d+)/.exec(spec);
        var cM = /classify\s*=\s*(\d+)/.exec(spec);
        if (bM) {
          out = {
            id: 'geo-' + (i + 1),
            word: 'Angle Builder ' + (i + 1),
            prompt: prompt,
            geoMode: 'angle',
            targetType: 'build_angle',
            startDeg: 30,
            targetDeg: Number(bM[1]),
          };
        } else if (cM) {
          var deg = Number(cM[1]);
          out = {
            id: 'geo-' + (i + 1),
            word: 'Angle Classifier ' + (i + 1),
            prompt: prompt,
            geoMode: 'angle',
            targetType: 'classify_angle',
            angleDeg: deg,
            answer: stem.classifyAngleDeg(deg),
          };
        }
      }
      if (out && ext.hint) out.hint = ext.hint;
      if (out && ext.workedExample) out.workedExample = ext.workedExample;
      return out;
    }).filter(Boolean);
  }

  function formatForcesTasks(items) {
    return (Array.isArray(items) ? items : []).map(function (it) {
      var mode = it.machineMode === 'ramp' ? 'ramp' : 'lever';
      var cols;
      if (mode === 'lever') {
        var lm = it.leftMass != null ? it.leftMass : 6;
        var ld = it.leftDist != null ? it.leftDist : 2;
        var rm = it.rightMass != null ? it.rightMass : 2;
        var rd = it.rightDist != null ? it.rightDist : 2;
        var tgt = it.targetType ? it.targetType : '?';
        var flags = ['L=' + lm + 'x' + ld, 'R=' + rm + 'x' + rd, 'target=' + tgt];
        if (it.leftLocked === false) flags.push('freeL');
        if (it.rightLocked === true) flags.push('lockR');
        if (it.rightMassLocked === true) flags.push('lockRM');
        if (it.rightDistLocked === true) flags.push('lockRD');
        cols = ['lever', it.prompt || '', flags.join(',')];
      } else {
        var kind = it.questionKind === 'mc' ? 'mc' : 'numeric';
        var ans = it.answer != null && it.answer !== '' ? String(it.answer) : '?';
        var spec = 'len=' + (it.startLength != null ? it.startLength : 4)
          + ',ht=' + (it.startHeight != null ? it.startHeight : 2)
          + ',load=' + (it.loadForce != null ? it.loadForce : 24);
        cols = ['ramp', it.prompt || '', kind, ans];
        if (kind === 'mc' && Array.isArray(it.choices) && it.choices.length) {
          cols.push(it.choices.join('; '));
          cols.push(spec);
        } else {
          cols.push(spec);
          if (it.unit) cols.push('unit=' + it.unit);
        }
      }
      var h = cleanHintSeg(it.hint);
      if (h) cols.push('hint=' + h);
      var ex = cleanHintSeg(it.workedExample);
      if (ex) cols.push('example=' + ex);
      return cols.join(' | ');
    }).join('\n');
  }

  function parseForcesTasks(text) {
    return splitLines(text).slice(0, 12).map(function (line, i) {
      var ext = extractStemHint(line.split('|').map(function (s) { return s.trim(); }));
      var p = ext.parts;
      var mode = String(p[0] || '').toLowerCase();
      var prompt = p[1] || '';
      if (!prompt) return null;
      var out = null;
      if (mode === 'lever') {
        var spec = String(p[2] || '');
        var lM = /l\s*=\s*(\d+)\s*x\s*(\d+)/i.exec(spec);
        var rM = /r\s*=\s*(\d+)\s*x\s*(\d+)/i.exec(spec);
        var tM = /target\s*=\s*([a-z_?]+)/i.exec(spec);
        var target = tM ? tM[1].toLowerCase() : 'balance';
        if (target === '?') return null;
        if (target !== 'left_heavy' && target !== 'right_heavy') target = 'balance';
        out = {
          id: 'frc-' + (i + 1),
          word: 'Lever Task ' + (i + 1),
          prompt: prompt,
          machineMode: 'lever',
          leftMass: lM ? Math.max(1, Math.min(10, Number(lM[1]))) : 6,
          leftDist: lM ? Math.max(1, Math.min(4, Number(lM[2]))) : 2,
          leftLocked: !/\bfreeL\b/i.test(spec),
          rightMass: rM ? Math.max(1, Math.min(10, Number(rM[1]))) : 2,
          rightDist: rM ? Math.max(1, Math.min(4, Number(rM[2]))) : 2,
          rightLocked: /\blockR\b/i.test(spec),
          rightMassLocked: /\blockRM\b/i.test(spec),
          rightDistLocked: /\blockRD\b/i.test(spec),
          targetType: target,
        };
      } else if (mode === 'ramp') {
        var kind = String(p[2] || 'numeric').toLowerCase() === 'mc' ? 'mc' : 'numeric';
        var ans = p[3] || '';
        if (!ans || ans === '?') return null;
        var choices = [];
        var specStr = '';
        var unit = '';
        for (var j = 4; j < p.length; j++) {
          var seg = p[j] || '';
          if (/^unit\s*=/i.test(seg)) unit = seg.replace(/^unit\s*=\s*/i, '').trim();
          else if (/\blen\s*=|\bht\s*=|\bload\s*=/i.test(seg)) specStr = seg;
          else if (kind === 'mc' && seg.indexOf(';') >= 0) choices = seg.split(';').map(function (c) { return c.trim(); }).filter(Boolean);
        }
        if (kind === 'mc' && choices.length < 2) return null;
        var lenM = /len\s*=\s*(\d+)/i.exec(specStr);
        var htM = /ht\s*=\s*(\d+)/i.exec(specStr);
        var loadM = /load\s*=\s*(\d+)/i.exec(specStr);
        out = {
          id: 'frc-' + (i + 1),
          word: 'Ramp Task ' + (i + 1),
          prompt: prompt,
          machineMode: 'ramp',
          startLength: lenM ? Math.max(2, Math.min(12, Number(lenM[1]))) : 4,
          startHeight: htM ? Math.max(1, Math.min(6, Number(htM[1]))) : 2,
          loadForce: loadM ? Math.max(4, Math.min(120, Number(loadM[1]))) : 24,
          questionKind: kind,
          choices: choices,
          unit: unit,
          answer: ans,
          tolerance: 0.1,
        };
      }
      if (out && ext.hint) out.hint = ext.hint;
      if (out && ext.workedExample) out.workedExample = ext.workedExample;
      return out;
    }).filter(Boolean);
  }

  function defaultStarterTitles() {
    var map = Object.create(null);
    stem.starters().forEach(function (s) { map[s.title] = true; });
    return map;
  }

  function defaultState() {
    var cir = stem.starterById('circuit_series_basics');
    var dat = stem.starterById('data_plant_growth');
    var geo = stem.starterById('geom_area_perimeter');
    var frc = stem.starterById('forces_simple_machines');
    return {
      starterId: cir.id,
      activity: cir.activity,
      mode: 'practice',
      adaptiveScaffold: false,
      form: 'Form A',
      timeMin: '',
      // 2026-11-29: on unless the teacher turns it off, so a check measures the skill and not reading.
      allowReadAloudInCheck: true,
      title: cir.title,
      homeLanguages: [],
      glossaryText: '',
      stationMode: false,
      qrPublicKey: '',
      wsForm: 'A',
      wsEasier: false,
      wsFont: 'arial',
      wsPageSize: 'letter',
      wsReflection: false,
      cvdPalette: false,
      circuit: {
        topology: cir.items[0].topology,
        voltage: cir.items[0].voltage,
        r1: cir.items[0].bulbs[0].resistance,
        r2: cir.items[0].bulbs[1].resistance,
        qsText: formatCircuitQuestions(cir.items),
        stretchItems: cir.stretchItems || [],
      },
      data: {
        datasetTitle: dat.title,
        unit: dat.unit || '',
        csvText: dat.datasetCsv || '',
        qsText: formatDataQuestions(dat.items),
        stretchItems: dat.stretchItems || [],
      },
      geometry: {
        qsText: formatGeometryTasks(geo.items),
        stretchItems: geo.stretchItems || [],
      },
      forces: {
        qsText: frc ? formatForcesTasks(frc.items) : '',
        stretchItems: (frc && frc.stretchItems) || [],
      },
    };
  }

  function applyStarter(starter) {
    if (!starter) return;
    state.starterId = starter.id;
    state.activity = starter.activity;
    state.title = starter.title;
    if (starter.activity === 'stem_circuit') {
      var f = starter.items[0];
      state.circuit = {
        topology: f.topology || 'series',
        voltage: f.voltage || 6,
        r1: (f.bulbs && f.bulbs[0] && f.bulbs[0].resistance) || 3,
        r2: (f.bulbs && f.bulbs[1] && f.bulbs[1].resistance) || 3,
        qsText: formatCircuitQuestions(starter.items),
        stretchItems: starter.stretchItems || [],
      };
    } else if (starter.activity === 'stem_data_explorer') {
      state.data = {
        datasetTitle: starter.title,
        unit: starter.unit || '',
        csvText: starter.datasetCsv || '',
        qsText: formatDataQuestions(starter.items),
        stretchItems: Array.isArray(starter.stretchItems) ? starter.stretchItems.slice() : [],
      };
    } else if (starter.activity === 'stem_geometry_grid') {
      state.geometry = {
        qsText: formatGeometryTasks(starter.items),
        stretchItems: Array.isArray(starter.stretchItems) ? starter.stretchItems.slice() : [],
      };
    } else if (starter.activity === 'stem_forces_lever') {
      state.forces = {
        qsText: formatForcesTasks(starter.items),
        stretchItems: starter.stretchItems || [],
      };
    }
    remember();
  }

  // Saved choices carry READ_ALOUD_RULE. Choices saved before 2026-11-29 do not, and their Read aloud value was
  // only the old default (off), so it is not taken as the teacher's choice: those teachers get the new default once.
  var READ_ALOUD_RULE = 2;
  var READ_ALOUD_ON_SAID = 'On. Students can press Read aloud. Results show when it was used.';
  // What the builder is given: false = no Read aloud in the check; undefined = Read aloud is there. It is never
  // true, because true labels the file as a read-aloud accommodation, and a button every student has is not one.
  function readAloudForBuild() {
    return state.allowReadAloudInCheck === false ? false : undefined;
  }

  var drafts = null;
  function remember() {
    if (drafts) return drafts.saveLocal();
    try { localStorage.setItem(STORE_KEY, JSON.stringify(Object.assign({}, state, { readAloudRule: READ_ALOUD_RULE }))); } catch (_) {}
  }

  var SHARED_UDL_KEY = 'alloflow-packets-packs-udl/1';
  function readSharedUdlDefaults() {
    var empty = { fontFamily: '', pageSize: '', form: '', bilingualLang: '' };
    try {
      var ls = typeof window !== 'undefined' ? window.localStorage : (typeof localStorage !== 'undefined' ? localStorage : null);
      if (!ls || typeof ls.getItem !== 'function') return empty;
      var _h = typeof window !== 'undefined' && window.AlloPacketStudioHelpers;
      var raw = _h && typeof _h.readStorageItem === 'function' ? _h.readStorageItem(window, SHARED_UDL_KEY, null) : ls.getItem(SHARED_UDL_KEY);
      if (!raw) return empty;
      var parsed = _h && typeof _h.safeJsonParse === 'function'
        ? _h.safeJsonParse(raw, { fallback: null })
        : JSON.parse(raw, function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return empty;
      var f = typeof parsed.fontFamily === 'string' ? parsed.fontFamily.trim().toLowerCase() : '';
      var p = typeof parsed.pageSize === 'string' ? parsed.pageSize.trim().toLowerCase() : '';
      var frmRaw = typeof parsed.form === 'string' ? parsed.form.trim().toLowerCase() : '';
      var frm = frmRaw === 'a' ? 'A' : (frmRaw === 'b' ? 'B' : (frmRaw === 'c' ? 'C' : (frmRaw === 'mix' ? 'mix' : '')));
      var bi = typeof parsed.bilingualLang === 'string' ? parsed.bilingualLang.trim().toLowerCase() : '';
      return {
        fontFamily: (f === 'arial' || f === 'lexend' || f === 'atkinson' || f === 'opendyslexic' || f === 'andika') ? f : '',
        pageSize: (p === 'letter' || p === 'a4') ? p : '',
        form: frm,
        bilingualLang: /^(es|fr|zh|ar|vi|pt|so|ht|sw|fa|ln|rw|rn|ps|uk|ru|hi|bn|ur|ne|ko|tl)$/.test(bi) ? bi : '',
      };
    } catch (_) {
      return empty;
    }
  }
  function applySharedUdlDefaults(base) {
    var udl = readSharedUdlDefaults();
    if (udl.fontFamily) base.wsFont = wsNormalizeFontFamily(udl.fontFamily);
    if (udl.pageSize) base.wsPageSize = wsNormalizePageSize(udl.pageSize);
    if (udl.form) base.wsForm = wsNormalizeForm(udl.form);
    if (udl.bilingualLang) base.homeLanguages = [udl.bilingualLang];
    return base;
  }

  function recall() {
    var base = defaultState();
    try {
      var _h = typeof window !== 'undefined' && window.AlloPacketStudioHelpers;
      var raw = _h && typeof _h.readStorageItem === 'function' ? _h.readStorageItem(window, STORE_KEY, null) : localStorage.getItem(STORE_KEY);
      if (!raw) return applySharedUdlDefaults(base);
      var parsed = _h && typeof _h.safeJsonParse === 'function'
        ? _h.safeJsonParse(raw, { fallback: null })
        : JSON.parse(raw, function (k, v) { return k === '__proto__' || k === 'constructor' || k === 'prototype' ? undefined : v; });
      if (!parsed || typeof parsed !== 'object') return base;
      return Object.assign(base, parsed, {
        allowReadAloudInCheck: parsed.readAloudRule === READ_ALOUD_RULE ? parsed.allowReadAloudInCheck !== false : true,
        wsForm: wsNormalizeForm(parsed.wsForm),
        wsEasier: !!parsed.wsEasier,
        wsFont: wsNormalizeFontFamily(parsed.wsFont),
        wsPageSize: wsNormalizePageSize(parsed.wsPageSize),
        wsReflection: !!parsed.wsReflection,
        circuit: Object.assign(base.circuit, parsed.circuit || {}),
        data: Object.assign(base.data, parsed.data || {}),
        geometry: Object.assign(base.geometry, parsed.geometry || {}),
        forces: Object.assign(base.forces, parsed.forces || {}),
        homeLanguages: Array.isArray(parsed.homeLanguages) ? parsed.homeLanguages : [],
      });
    } catch (_) {
      return base;
    }
  }

  function buildLabConfig() {
    var act = state.activity;
    var items = [];
    var extra = {};
    if (act === 'stem_circuit') {
      items = parseCircuitQuestions(state.circuit.qsText, state.circuit.topology, state.circuit.voltage, state.circuit.r1, state.circuit.r2);
      if (state.circuit.stretchItems && state.circuit.stretchItems.length) extra.stretchItems = state.circuit.stretchItems;
    } else if (act === 'stem_data_explorer') {
      items = parseDataQuestions(state.data.qsText, state.data.unit);
      extra.datasetCsv = state.data.csvText;
      extra.datasetTitle = state.data.datasetTitle || state.title;
      extra.unit = state.data.unit;
      if (state.data.stretchItems && state.data.stretchItems.length) extra.stretchItems = state.data.stretchItems;
    } else if (act === 'stem_forces_lever') {
      items = parseForcesTasks(state.forces.qsText);
      if (state.forces.stretchItems && state.forces.stretchItems.length) extra.stretchItems = state.forces.stretchItems;
    } else {
      items = parseGeometryTasks(state.geometry.qsText);
      if (state.geometry.stretchItems && state.geometry.stretchItems.length) extra.stretchItems = state.geometry.stretchItems;
    }
    var mins = Number(state.timeMin);
    var gloss = parseGlossaryText(state.glossaryText);
    var teacherCode = String(($('f-teacher-code') && $('f-teacher-code').value) || '').trim();
    return Object.assign({
      title: state.title || 'Mini-STEM Lab',
      activity: act,
      mode: state.mode === 'probe' ? 'probe' : 'practice',
      adaptiveScaffold: state.mode !== 'probe' && !!state.adaptiveScaffold,
      form: state.form || 'Form A',
      timeLimitS: state.mode === 'probe' && mins > 0 ? Math.round(mins * 60) : null,
      teacherCode: state.mode === 'probe' && teacherCode ? teacherCode : undefined,
      allowReadAloudInCheck: readAloudForBuild(),
      items: items,
      homeLanguages: state.homeLanguages.length ? state.homeLanguages.slice() : undefined,
      bilingualGlossary: state.mode !== 'probe' && Object.keys(gloss).length ? gloss : undefined,
      stationMode: !!state.stationMode,
      qrPublicKey: String(state.qrPublicKey || '').trim() || undefined,
    }, extra);
  }

  function validateStep1() {
    var tc = String(($('f-teacher-code') && $('f-teacher-code').value) || '').trim();
    if (state.mode === 'probe' && tc && (tc.length < 4 || tc.length > 64)) {
      return 'The teacher code must be 4 to 64 characters (or leave it empty).';
    }
    return '';
  }

  function validateStemMcLines(activity, text) {
    var lines = splitLines(text).slice(0, 12);
    for (var i = 0; i < lines.length; i++) {
      var lineNum = i + 1;
      var ext = extractStemHint(lines[i].split('|').map(function (s) { return s.trim(); }));
      var p = ext.parts;
      var kind = '', ans = '', choicesRaw = '';
      if (activity === 'stem_circuit' || activity === 'stem_data_explorer') {
        kind = String(p[1] || 'numeric').toLowerCase();
        ans = String(p[2] || '').trim();
        choicesRaw = p[3] || '';
      } else if (activity === 'stem_forces_lever') {
        if (String(p[0] || '').toLowerCase() !== 'ramp') continue;
        kind = String(p[2] || 'numeric').toLowerCase();
        ans = String(p[3] || '').trim();
        choicesRaw = p[4] || '';
      } else {
        continue;
      }
      if (kind !== 'mc') continue;
      var choices = String(choicesRaw).split(';').map(function (c) { return c.trim(); }).filter(Boolean);
      if (choices.length < 2) {
        return 'Line ' + lineNum + ': a multiple-choice question needs at least 2 choices separated by ;.';
      }
      var seen = Object.create(null);
      for (var j = 0; j < choices.length; j++) {
        var low = choices[j].toLowerCase();
        if (seen[low]) return 'Line ' + lineNum + ': remove duplicate choice "' + choices[j] + '".';
        seen[low] = true;
      }
      if (!ans || ans === '?') {
        return 'Line ' + lineNum + ': enter the correct answer so it matches one of the choices.';
      }
      if (!seen[ans.toLowerCase()]) {
        return 'Line ' + lineNum + ': the answer "' + ans + '" must match one of the choices.';
      }
    }
    return '';
  }

  function validateStep2() {
    var p1 = validateStep1();
    if (p1) return p1;
    var mcErr = '';
    if (state.activity === 'stem_circuit') mcErr = validateStemMcLines('stem_circuit', state.circuit.qsText);
    else if (state.activity === 'stem_data_explorer') mcErr = validateStemMcLines('stem_data_explorer', state.data.qsText);
    else if (state.activity === 'stem_forces_lever') mcErr = validateStemMcLines('stem_forces_lever', state.forces.qsText);
    if (mcErr) return mcErr;
    var cfg = buildLabConfig();
    if (state.activity === 'stem_data_explorer') {
      var parsed = stem.parseCsvDataset(state.data.csvText);
      if (!parsed.rows.length) return 'Enter a CSV header plus at least 1 numeric data row.';
    }
    if (!cfg.items.length) return 'Enter at least 1 valid lab question or task.';
    var qrKey = String(state.qrPublicKey || '').trim();
    if (qrKey && window.AlloPacketQrCrypto && !window.AlloPacketQrCrypto.parsePublicKey(qrKey)) {
      return 'That Sealed QR key is not valid. Leave it blank, or turn on Show QR code at end in the last step and pick a QR password.';
    }
    return '';
  }

  function drawStarters() {
    var host = $('starter-list');
    if (!host) return;
    host.textContent = '';
    stem.starters().filter(function (s) { return activeFilter === 'all' || s.activity === activeFilter; }).forEach(function (st) {
      var btn = el('button', 'template-card');
      btn.type = 'button';
      btn.setAttribute('data-starter-id', st.id);
      btn.setAttribute('data-cvd-cue', st.activity || 'stem');
      btn.setAttribute('aria-pressed', state.starterId === st.id ? 'true' : 'false');
      var meta = el('span', 'template-meta');
      var actCueTag = el('span', 'template-tag', (STEM_ACTIVITY_CUES[st.activity] || '[STEM]') + ' ' + st.subject);
      actCueTag.setAttribute('data-cvd-cue', st.activity || 'stem');
      meta.appendChild(actCueTag);
      meta.appendChild(el('span', 'template-tag', st.gradeBand));
      var gCount = st.suggestedGlossary && typeof st.suggestedGlossary === 'object' ? Object.keys(st.suggestedGlossary).length : 0;
      if (gCount > 0) {
        var gTag = el('span', 'template-tag', gCount + '-term glossary');
        gTag.setAttribute('data-st-glossary-cue', String(gCount));
        meta.appendChild(gTag);
      }
      btn.appendChild(meta);
      btn.appendChild(el('span', 'template-name', st.name));
      btn.appendChild(el('span', 'template-summary', st.summary));
      btn.addEventListener('click', function () {
        applyStarter(st);
        drawStep1();
        announce('Loaded starter lab ' + st.name + '.');
      });
      host.appendChild(btn);
    });
  }

  function drawStep1() {
    drawStarters();
    var actRadios = document.querySelectorAll('input[name="activity"]');
    for (var i = 0; i < actRadios.length; i++) actRadios[i].checked = actRadios[i].value === state.activity;
    var modeRadios = document.querySelectorAll('input[name="mode"]');
    for (var j = 0; j < modeRadios.length; j++) modeRadios[j].checked = modeRadios[j].value === state.mode;
    $('practice-opts').hidden = state.mode === 'probe';
    $('check-opts').hidden = state.mode !== 'probe';
    $('f-adaptive').checked = !!state.adaptiveScaffold;
    $('f-form').value = state.form || 'Form A';
    $('f-time-min').value = state.timeMin === '' ? '' : String(state.timeMin);
    if ($('f-check-read-aloud')) $('f-check-read-aloud').checked = !!state.allowReadAloudInCheck;
  }

  function updateLiveCalculations() {
    if (state.activity === 'stem_circuit') {
      var topo = state.circuit.topology === 'parallel' ? 'parallel' : 'series';
      var v = Math.max(1, Number(state.circuit.voltage) || 6);
      var r1 = Math.max(1, Number(state.circuit.r1) || 3);
      var r2 = Math.max(1, Number(state.circuit.r2) || 3);
      var solved = stem.solveCircuit({
        topology: topo,
        voltage: v,
        switches: [],
        bulbs: [{ id: 'b1', resistance: r1, branch: 0 }, { id: 'b2', resistance: r2, branch: topo === 'parallel' ? 1 : 0 }],
      });
      var qs = parseCircuitQuestions(state.circuit.qsText, topo, v, r1, r2);
      setText('cir-live-calc', 'All switches closed -> Total R: ' + solved.totalResistance + ' ohms, Total I: ' + solved.totalCurrent + ' A | ' + qs.length + ' questions ready.');
    } else if (state.activity === 'stem_data_explorer') {
      var parsed = stem.parseCsvDataset(state.data.csvText);
      var st = stem.computeDatasetStats(parsed.rows, 'ALL');
      var dqs = parseDataQuestions(state.data.qsText, state.data.unit);
      setText('dat-live-calc', parsed.rows.length + ' rows parsed (Mean: ' + (st.mean != null ? st.mean : '-') + ', Median: ' + (st.median != null ? st.median : '-') + ', Range: ' + (st.range != null ? st.range : '-') + ') | ' + dqs.length + ' questions ready.');
    } else if (state.activity === 'stem_forces_lever') {
      var fqs = parseForcesTasks(state.forces.qsText);
      var leverCount = fqs.filter(function (x) { return x.machineMode === 'lever'; }).length;
      var rampCount = fqs.filter(function (x) { return x.machineMode === 'ramp'; }).length;
      setText('frc-live-calc', fqs.length + ' forces & machines tasks ready (' + leverCount + ' lever, ' + rampCount + ' ramp).');
    } else {
      var gqs = parseGeometryTasks(state.geometry.qsText);
      setText('geo-live-calc', gqs.length + ' geometry tasks ready.');
    }
    var langs = Array.isArray(state.homeLanguages) ? state.homeLanguages : [];
    var parts = [langs.length ? (langs.length + ' home language' + (langs.length === 1 ? '' : 's')) : 'English only'];
    var glossCount = Object.keys(parseGlossaryText(state.glossaryText)).length;
    if (glossCount) parts.push(glossCount + (glossCount === 1 ? ' glossary term' : ' glossary terms'));
    if (state.stationMode) parts.push('Station Mode on');
    if (String(state.qrPublicKey || '').trim()) parts.push('Sealed QR on');
    setText('supports-now', parts.join(' | '));
  }

  function drawBilingualPills() {
    var host = $('bilingual-langs');
    if (!host || !bilingualMod || !bilingualMod.LANGUAGES) return;
    var codes = Array.isArray(bilingualMod.ALL_LANGUAGES) ? bilingualMod.ALL_LANGUAGES : (Array.isArray(bilingualMod.SUPPORTED_LANGUAGES) ? bilingualMod.SUPPORTED_LANGUAGES : Object.keys(bilingualMod.LANGUAGES));
    host.textContent = '';
    codes.forEach(function (code) {
      var lang = (typeof bilingualMod.getLanguagePack === 'function' ? bilingualMod.getLanguagePack(code) : null) || bilingualMod.LANGUAGES[code];
      if (!lang) return;
      var on = state.homeLanguages.indexOf(lang.code) >= 0;
      var lbl = el('label', 'pill' + (on ? ' is-on' : ''));
      var cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.value = lang.code;
      cb.checked = on;
      cb.setAttribute('data-lang-code', lang.code);
      cb.addEventListener('change', function () {
        var idx = state.homeLanguages.indexOf(lang.code);
        if (cb.checked && idx < 0) state.homeLanguages.push(lang.code);
        else if (!cb.checked && idx >= 0) state.homeLanguages.splice(idx, 1);
        lbl.className = 'pill' + (cb.checked ? ' is-on' : '');
        remember();
        updateLiveCalculations();
        announce((cb.checked ? 'Added home language ' : 'Removed home language ') + lang.name + '.');
        if (typeof bilingualMod.renderBilingualPreview === 'function') bilingualMod.renderBilingualPreview(document, host, state.homeLanguages, { allLanguages: true });
      });
      lbl.appendChild(cb);
      lbl.appendChild(el('span', 'pill-name', lang.nativeName));
      lbl.appendChild(el('span', 'pill-ex', lang.name + (lang.dir === 'rtl' ? ' (RTL)' : '')));
      host.appendChild(lbl);
    });
    if (typeof bilingualMod.renderBilingualPreview === 'function') bilingualMod.renderBilingualPreview(document, host, state.homeLanguages, { allLanguages: true });
  }

  function drawStep2() {
    $('ed-circuit').hidden = state.activity !== 'stem_circuit';
    $('ed-data').hidden = state.activity !== 'stem_data_explorer';
    $('ed-geometry').hidden = state.activity !== 'stem_geometry_grid';
    if ($('ed-forces')) $('ed-forces').hidden = state.activity !== 'stem_forces_lever';

    $('f-cir-topo').value = state.circuit.topology || 'series';
    $('f-cir-volts').value = String(state.circuit.voltage || 6);
    $('f-cir-r1').value = String(state.circuit.r1 || 3);
    $('f-cir-r2').value = String(state.circuit.r2 || 3);
    $('f-cir-qs').value = state.circuit.qsText || '';

    $('f-dat-title').value = state.data.datasetTitle || '';
    $('f-dat-unit').value = state.data.unit || '';
    $('f-dat-csv').value = state.data.csvText || '';
    $('f-dat-qs').value = state.data.qsText || '';

    $('f-geo-qs').value = state.geometry.qsText || '';
    if ($('f-frc-qs')) $('f-frc-qs').value = (state.forces && state.forces.qsText) || '';

    if (window.AlloPacketHandoff && typeof window.AlloPacketHandoff.mountPipeRowEditor === 'function') {
      var stemQCols = [
        { label: 'Question prompt', placeholder: 'What should the student find?' },
        { label: 'Type (numeric or mc)', placeholder: 'numeric' },
        { label: 'Correct answer', placeholder: 'Answer' },
        { label: 'Choices (;) or unit', placeholder: 'Optional choices separated by ;' },
      ];
      window.AlloPacketHandoff.mountPipeRowEditor($('f-cir-qs'), {
        itemLabel: 'Question',
        maxRows: 12,
        columns: stemQCols,
        defaultRow: 'What is the total current when both switches are closed? | numeric | 1 |  | A',
      });
      window.AlloPacketHandoff.mountPipeRowEditor($('f-dat-qs'), {
        itemLabel: 'Question',
        maxRows: 12,
        columns: stemQCols,
        defaultRow: 'Which group had the highest median value? | mc | Group A | Group A; Group B',
      });
      window.AlloPacketHandoff.mountPipeRowEditor($('f-geo-qs'), {
        itemLabel: 'Task',
        maxRows: 12,
        columns: [
          { label: 'Mode (tiles/dims/angle)' },
          { label: 'Task prompt' },
          { label: 'Target spec (e.g. area=12)' },
        ],
        defaultRow: 'tiles | Build a rectangle with area 12 square units. | area=12',
      });
      if ($('f-frc-qs')) {
        window.AlloPacketHandoff.mountPipeRowEditor($('f-frc-qs'), {
          itemLabel: 'Task',
          maxRows: 12,
          columns: [
            { label: 'Mode (lever or ramp)' },
            { label: 'Task prompt' },
            { label: 'Setup or answer type' },
          ],
          defaultRow: 'lever | Balance the seesaw lever on both sides. | L=6x2,R=2x2,target=balance',
        });
      }
    }

    $('f-glossary').value = state.glossaryText || '';
    if (window.AlloPacketHandoff && typeof window.AlloPacketHandoff.mountGlossaryEditor === 'function') window.AlloPacketHandoff.mountGlossaryEditor($('f-glossary'));
    if (window.AlloPacketHandoff && typeof window.AlloPacketHandoff.mountStarterGlossaryButton === 'function') {
      window.AlloPacketHandoff.mountStarterGlossaryButton($('f-glossary'), {
        buttonId: 'st-load-starter-glossary',
        getGlossary: function () {
          var st = stem.starterById(state.starterId) || stem.starters()[0];
          return st && st.suggestedGlossary ? st.suggestedGlossary : null;
        },
        getSelectedLanguages: function () {
          return Array.isArray(state.homeLanguages) ? state.homeLanguages.slice() : [];
        },
        onLoad: function (_picked, loadedCodes, formatted, termCount) {
          loadedCodes.forEach(function (c) {
            if (state.homeLanguages.indexOf(c) < 0) state.homeLanguages.push(c);
          });
          state.glossaryText = formatted;
          drawBilingualPills();
          remember();
          updateLiveCalculations();
          announce('Loaded ' + termCount + ' unit glossary terms.');
        },
      });
    }
    $('f-station-mode').checked = !!state.stationMode;
    $('f-qr-key').value = state.qrPublicKey || '';
    if (window.AlloPacketHandoff && typeof window.AlloPacketHandoff.mountQrKeyHelper === 'function') window.AlloPacketHandoff.mountQrKeyHelper($('f-qr-key'), { qrCrypto: window.AlloPacketQrCrypto });
    drawBilingualPills();
    updateLiveCalculations();
  }

  function resetPreview() {
    if (previewUrl) { try { URL.revokeObjectURL(previewUrl); } catch (_) {} previewUrl = ''; }
    if (previewSession && typeof previewSession.stop === 'function') {
      try { previewSession.stop(); } catch (_) {}
    }
    previewSession = null;
  }

  function batchList() {
    var seen = Object.create(null);
    var out = { names: [], twice: [], over: 0 };
    var raw = String(($('f-batch-names') && $('f-batch-names').value) || '').replace(/^\uFEFF/, '');
    raw.split(/\r?\n/).forEach(function (line) {
      var trimmed = line.trim();
      if (!trimmed) return;
      var name = stem.codeName(trimmed);
      if (!name) return;
      var key = name.toLowerCase();
      if (seen[key]) { if (out.twice.indexOf(name) < 0) out.twice.push(name); return; }
      seen[key] = true;
      if (out.names.length >= MAX_STUDENTS) { out.over++; return; }
      out.names.push(name);
    });
    return out;
  }

  function drawBatch() {
    var list = batchList();
    var n = list.names.length;
    var btn = $('batch-make');
    var parts = [];
    if (n === 0) {
      parts.push('Leave empty so each student types a code name at the start.');
      if (btn) btn.hidden = true;
    } else if (n === 1) {
      parts.push('Using ' + list.names[0] + ' in the file above. Add another line to save a .zip.');
      if (btn) btn.hidden = true;
    } else {
      parts.push(n + ' files ready' + (built ? ', about ' + fileSize(n * built.bytes) + ' total.' : '.'));
      if (btn) { btn.hidden = false; btn.textContent = 'Save .zip for ' + n + ' students'; }
    }
    if (list.over) parts.push('Not used: ' + list.over + ' extra names (max ' + MAX_STUDENTS + ').');
    if (list.twice.length) parts.push('Listed more than once, used once: ' + list.twice.join(', ') + '.');
    setText('batch-said', parts.join(' '));
  }

  var builtCfg = null;

  var WS_CSP = "default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; form-action 'none'; base-uri 'none'; object-src 'none'";
  var WS_PRINT_FONTS = {
    arial: { id: 'arial', label: 'Arial (Default)', css: 'Arial, Helvetica, sans-serif', docx: 'Arial' },
    lexend: { id: 'lexend', label: 'Lexend', css: 'Lexend, "Atkinson Hyperlegible", Verdana, sans-serif', docx: 'Lexend' },
    atkinson: { id: 'atkinson', label: 'Atkinson Hyperlegible', css: '"Atkinson Hyperlegible", Verdana, sans-serif', docx: 'Atkinson Hyperlegible' },
    opendyslexic: { id: 'opendyslexic', label: 'OpenDyslexic', css: 'OpenDyslexic, "Comic Sans MS", Arial, sans-serif', docx: 'OpenDyslexic' },
    andika: { id: 'andika', label: 'Andika (SIL)', css: 'Andika, Verdana, sans-serif', docx: 'Andika' }
  };
  var WS_BILINGUAL_CODES = ['es', 'fr', 'zh', 'ar', 'vi', 'pt', 'so', 'ht', 'sw', 'fa', 'ln', 'rw', 'rn', 'ps', 'uk', 'ru', 'hi', 'bn', 'ur', 'ne', 'ko', 'tl'];
  var WS_BILINGUAL_FALLBACK = {
    es: { code: 'es', name: 'Spanish', nativeName: 'Espa\u00f1ol', dir: 'ltr', directionsHeading: 'Instrucciones (Espa\u00f1ol)', directionsText: 'Lee con atenci\u00f3n los datos del laboratorio y responde cada pregunta. Puedes tomar tu tiempo y revisar tu trabajo.', familyNoteHeading: 'Nota para la familia', familyNote: 'Practiquen juntos en casa revisando cada paso del laboratorio.' },
    fr: { code: 'fr', name: 'French', nativeName: 'Fran\u00e7ais', dir: 'ltr', directionsHeading: 'Consignes (Fran\u00e7ais)', directionsText: 'Lis attentivement les donn\u00e9es du laboratoire et r\u00e9ponds \u00e0 chaque question. Tu peux prendre ton temps et v\u00e9rifier ton travail.', familyNoteHeading: 'Note pour la famille', familyNote: 'Pratiquez ensemble \u00e0 la maison en revoyant chaque \u00e9tape.' },
    zh: { code: 'zh', name: 'Simplified Chinese', nativeName: '\u7b80\u4f53\u4e2d\u6587', dir: 'ltr', directionsHeading: '\u7ec3\u4e60\u8bf4\u660e\uff08\u7b80\u4f53\u4e2d\u6587\uff09', directionsText: '\u8bf7\u4ed4\u7ec6\u9605\u8bfb\u5b9e\u9a8c\u6570\u636e\u5e76\u56de\u7b54\u6bcf\u4e00\u9898\u3002\u4f60\u53ef\u4ee5\u6162\u6162\u6765\uff0c\u4e5f\u53ef\u4ee5\u68c0\u67e5\u7b54\u6848\u3002', familyNoteHeading: '\u5bb6\u957f\u8bf4\u660e', familyNote: '\u8bf7\u5728\u5bb6\u4e0e\u5b69\u5b50\u4e00\u8d77\u590d\u4e60\u5b9e\u9a8c\u6b65\u9aa4\u3002' },
    ar: { code: 'ar', name: 'Arabic', nativeName: '\u0627\u0644\u0639\u0631\u0628\u064a\u0629', dir: 'rtl', directionsHeading: '\u0627\u0644\u062a\u0639\u0644\u064a\u0645\u0627\u062a (\u0627\u0644\u0639\u0631\u0628\u064a\u0629)', directionsText: '\u0627\u0642\u0631\u0623 \u0628\u064a\u0627\u0646\u0627\u062a \u0627\u0644\u0645\u062e\u062a\u0628\u0631 \u0628\u0639\u0646\u0627\u064a\u0629 \u062b\u0645 \u0623\u062c\u0628 \u0639\u0646 \u0643\u0644 \u0633\u0624\u0627\u0644. \u064a\u0645\u0643\u0646\u0643 \u0623\u062e\u0630 \u0648\u0642\u062a\u0643 \u0648\u0645\u0631\u0627\u062c\u0639\u0629 \u0639\u0645\u0644\u0643.', familyNoteHeading: '\u0645\u0644\u0627\u062d\u0638\u0629 \u0644\u0644\u0623\u0633\u0631\u0629', familyNote: '\u062a\u062f\u0631\u0628\u0648\u0627 \u0645\u0639\u064b\u0627 \u0641\u064a \u0627\u0644\u0645\u0646\u0632\u0644 \u0639\u0644\u0649 \u062e\u0637\u0648\u0627\u062a \u0627\u0644\u0645\u062e\u062a\u0628\u0631.' },
    vi: { code: 'vi', name: 'Vietnamese', nativeName: 'Ti\u1ebfng Vi\u1ec7t', dir: 'ltr', directionsHeading: 'H\u01b0\u1edbng d\u1eabn (Ti\u1ebfng Vi\u1ec7t)', directionsText: 'H\u00e3y \u0111\u1ecdc k\u1ef9 d\u1eef li\u1ec7u th\u00ed nghi\u1ec7m v\u00e0 tr\u1ea3 l\u1eddi t\u1eebng c\u00e2u h\u1ecfi. Em c\u00f3 th\u1ec3 l\u00e0m t\u1eeb t\u1eeb v\u00e0 ki\u1ec3m tra l\u1ea1i b\u00e0i.', familyNoteHeading: 'Ghi ch\u00fa cho gia \u0111\u00ecnh', familyNote: 'H\u00e3y c\u00f9ng con \u00f4n l\u1ea1i t\u1eebng b\u01b0\u1edbc th\u00ed nghi\u1ec7m \u1edf nh\u00e0.' },
    pt: { code: 'pt', name: 'Portuguese', nativeName: 'Portugu\u00eas', dir: 'ltr', directionsHeading: 'Instru\u00e7\u00f5es (Portugu\u00eas)', directionsText: 'Leia com aten\u00e7\u00e3o os dados do laborat\u00f3rio e responda a cada pergunta. Voc\u00ea pode levar o tempo que precisar e revisar seu trabalho.', familyNoteHeading: 'Nota para a fam\u00edlia', familyNote: 'Pratiquem juntos em casa revisando cada etapa do laborat\u00f3rio.' },
    so: { code: 'so', name: 'Somali', nativeName: 'Soomaali', dir: 'ltr', directionsHeading: 'Tilmaamaha (Soomaali)', directionsText: 'Si taxaddar leh u akhri xogta shaybaarka oo ka jawaab su\u2019aal kasta. Waqti qaado oo dib u eeg shaqadaada.', familyNoteHeading: 'Qoraal loogu talagalay qoyska', familyNote: 'Guriga ku wada eega tallaabo kasta oo shaybaarka ah.' },
    ht: { code: 'ht', name: 'Haitian Creole', nativeName: 'Krey\u00f2l Ayisyen', dir: 'ltr', directionsHeading: 'Enstriksyon (Krey\u00f2l Ayisyen)', directionsText: 'Li done laboratwa yo ak atansyon epi reponn chak kesyon. Ou ka pran tan ou epi verifye travay ou.', familyNoteHeading: 'N\u00f2t pou fanmi an', familyNote: 'Revize chak etap laboratwa a ansanm lakay ou.' },
    sw: { code: 'sw', name: 'Swahili', nativeName: 'Kiswahili', dir: 'ltr', directionsHeading: 'Maelekezo (Kiswahili)', directionsText: 'Soma data za maabara kwa makini kisha ujibu kila swali. Unaweza kuchukua muda wako na kukagua kazi yako.', familyNoteHeading: 'Ujumbe kwa familia', familyNote: 'Pitia kila hatua ya maabara pamoja nyumbani.' },
    fa: { code: 'fa', name: 'Farsi / Dari', nativeName: '\u0641\u0627\u0631\u0633\u06cc / \u062f\u0631\u06cc', dir: 'rtl', directionsHeading: '\u0631\u0627\u0647\u0646\u0645\u0627 (\u0641\u0627\u0631\u0633\u06cc / \u062f\u0631\u06cc)', directionsText: '\u062f\u0627\u062f\u0647\u200c\u0647\u0627\u06cc \u0622\u0632\u0645\u0627\u06cc\u0634\u06af\u0627\u0647 \u0631\u0627 \u0628\u0627 \u062f\u0642\u062a \u0628\u062e\u0648\u0627\u0646\u06cc\u062f \u0648 \u0628\u0647 \u0647\u0631 \u0633\u0648\u0627\u0644 \u067e\u0627\u0633\u062e \u062f\u0647\u06cc\u062f. \u0645\u06cc\u200c\u062a\u0648\u0627\u0646\u06cc\u062f \u0628\u0627 \u0622\u0631\u0627\u0645\u0634 \u06a9\u0627\u0631 \u06a9\u0646\u06cc\u062f \u0648 \u06a9\u0627\u0631 \u062e\u0648\u062f \u0631\u0627 \u0628\u0631\u0631\u0633\u06cc \u06a9\u0646\u06cc\u062f.', familyNoteHeading: '\u06cc\u0627\u062f\u062f\u0627\u0634\u062a \u0628\u0631\u0627\u06cc \u062e\u0627\u0646\u0648\u0627\u062f\u0647', familyNote: '\u062f\u0631 \u062e\u0627\u0646\u0647 \u0645\u0631\u0627\u062d\u0644 \u0622\u0632\u0645\u0627\u06cc\u0634 \u0631\u0627 \u0628\u0627 \u0647\u0645 \u0645\u0631\u0648\u0631 \u06a9\u0646\u06cc\u062f.' },
    ln: { code: 'ln', name: 'Lingala', nativeName: 'Ling\u00e1la', dir: 'ltr', directionsHeading: 'Malako (Ling\u00e1la)', directionsText: 'T\u00e1ng\u00e1 mal\u00e1mu mit\u00e1ngo mpe makambo ya laboratware, mpe yanol\u00e1 motuna mokomoko. Okoki kozwa nt\u00e1ngo na yo mpe kotala mosala na yo lisusu.', familyNoteHeading: 'Maloba mpo na libota', familyNote: 'B\u00f3mesana elongo na nd\u00e1ko na kotalaka lisusu eteni mokomoko ya laboratware.' },
    rw: { code: 'rw', name: 'Kinyarwanda', nativeName: 'Ikinyarwanda', dir: 'ltr', directionsHeading: 'Amabwiriza (Ikinyarwanda)', directionsText: 'Soma witonze amakuru yavuye muri laboratwari, maze usubize buri kibazo. Ushobora gufata umwanya wawe no gusubiramo umukoro wawe.', familyNoteHeading: 'Ubutumwa bugenewe umuryango', familyNote: 'Mwitoze hamwe mu rugo musubiramo buri ntambwe ya laboratwari.' },
    rn: { code: 'rn', name: 'Kirundi', nativeName: 'Ikirundi', dir: 'ltr', directionsHeading: 'Amabwirizwa (Ikirundi)', directionsText: 'Soma witonze amakuru avuye muri laboratware, maze wishure ikibazo cose. Urashobora gufata umwanya wawe no gusubiramwo igikorwa cawe.', familyNoteHeading: 'Ubutumwa bwagenewe umuryango', familyNote: 'Mwimenyereze hamwe muhira musubiramwo intambwe yose ya laboratware.' },
    ps: { code: 'ps', name: 'Pashto', nativeName: '\u067e\u069a\u062a\u0648', dir: 'rtl', directionsHeading: '\u0644\u0627\u0631\u069a\u0648\u0648\u0646\u06d0 (\u067e\u069a\u062a\u0648)', directionsText: '\u062f \u0644\u0627\u0628\u0631\u0627\u062a\u0648\u0627\u0631 \u0645\u0639\u0644\u0648\u0645\u0627\u062a \u067e\u0647 \u067e\u0627\u0645 \u0633\u0631\u0647 \u0648\u0644\u0648\u0644\u0626 \u0627\u0648 \u0647\u0631\u06d0 \u067e\u0648\u069a\u062a\u0646\u06d0 \u062a\u0647 \u0681\u0648\u0627\u0628 \u0648\u0631\u06a9\u0693\u0626. \u062a\u0627\u0633\u0648 \u06a9\u0648\u0644\u06cc \u0634\u0626 \u062e\u067e\u0644 \u0648\u062e\u062a \u0648\u0627\u062e\u0644\u0626 \u0627\u0648 \u062e\u067e\u0644 \u06a9\u0627\u0631 \u0628\u06cc\u0627 \u0648\u06ab\u0648\u0631\u0626.', familyNoteHeading: '\u06a9\u0648\u0631\u0646\u06cd \u062a\u0647 \u06cc\u0627\u062f\u069a\u062a', familyNote: '\u067e\u0647 \u06a9\u0648\u0631 \u06a9\u06d0 \u06cc\u0648\u0681\u0627\u06cc \u062a\u0645\u0631\u06cc\u0646 \u0648\u06a9\u0693\u0626 \u0627\u0648 \u062f \u0644\u0627\u0628\u0631\u0627\u062a\u0648\u0627\u0631 \u0647\u0631 \u06ab\u0627\u0645 \u0628\u06cc\u0627 \u0648\u06ab\u0648\u0631\u0626.' },
    uk: { code: 'uk', name: "Ukrainian", nativeName: "Українська", dir: 'ltr', directionsHeading: "Вказівки (Українська)", directionsText: "Уважно прочитай лабораторні дані й відповідай на кожне запитання. Можеш не поспішати й перевірити роботу.", familyNoteHeading: "Примітка для родини", familyNote: "Тренуйтеся разом удома, крок за кроком перевіряючи лабораторну роботу." },
    ru: { code: 'ru', name: "Russian", nativeName: "Русский", dir: 'ltr', directionsHeading: "Инструкции (Русский)", directionsText: "Внимательно прочитай лабораторные данные и ответь на каждый вопрос. Можно не спешить и проверить работу.", familyNoteHeading: "Заметка для семьи", familyNote: "Занимайтесь вместе дома, шаг за шагом проверяя лабораторную работу." },
    hi: { code: 'hi', name: "Hindi", nativeName: "हिन्दी", dir: 'ltr', directionsHeading: "निर्देश (हिन्दी)", directionsText: "प्रयोगशाला के आँकड़ों को ध्यान से पढ़ो और हर सवाल का जवाब दो। तुम अपना समय ले सकते हो और काम जाँच सकते हो।", familyNoteHeading: "परिवार के लिए नोट", familyNote: "घर पर प्रयोग के हर चरण को साथ मिलकर दोहराएँ।" },
    bn: { code: 'bn', name: "Bengali", nativeName: "বাংলা", dir: 'ltr', directionsHeading: "নির্দেশনা (বাংলা)", directionsText: "পরীক্ষাগারের তথ্য মন দিয়ে পড়ো এবং প্রতিটি প্রশ্নের উত্তর দাও। তুমি সময় নিয়ে কাজ যাচাই করতে পারো।", familyNoteHeading: "পরিবারের জন্য বার্তা", familyNote: "বাড়িতে পরীক্ষার প্রতিটি ধাপ একসঙ্গে পর্যালোচনা করুন।" },
    ur: { code: 'ur', name: "Urdu", nativeName: "اردو", dir: 'rtl', directionsHeading: "ہدایات (اردو)", directionsText: "تجربہ گاہ کا ڈیٹا غور سے پڑھو اور ہر سوال کا جواب دو۔ تم اپنا وقت لے سکتے ہو اور کام جانچ سکتے ہو۔", familyNoteHeading: "خاندان کے لیے نوٹ", familyNote: "گھر پر تجربے کے ہر مرحلے کو ساتھ مل کر دہرائیں۔" },
    ne: { code: 'ne', name: "Nepali", nativeName: "नेपाली", dir: 'ltr', directionsHeading: "निर्देशन (नेपाली)", directionsText: "प्रयोगशालाका तथ्याङ्क ध्यान दिएर पढ अनि हरेक प्रश्नको उत्तर देऊ। तिमी आफ्नै समय लिएर काम जाँच्न सक्छौ।", familyNoteHeading: "परिवारका लागि सन्देश", familyNote: "घरमा प्रयोगका हरेक चरण सँगै मिलेर दोहोर्याउनुहोस्।" },
    ko: { code: 'ko', name: "Korean", nativeName: "한국어", dir: 'ltr', directionsHeading: "안내 (한국어)", directionsText: "실험 자료를 주의 깊게 읽고 각 질문에 답해 보세요. 천천히 풀고 답을 확인해도 됩니다.", familyNoteHeading: "가족 안내", familyNote: "가정에서 실험 단계를 함께 살펴보며 연습해 보세요." },
    tl: { code: 'tl', name: "Tagalog", nativeName: "Tagalog", dir: 'ltr', directionsHeading: "Mga tagubilin (Tagalog)", directionsText: "Basahin nang mabuti ang datos ng laboratoryo at sagutin ang bawat tanong. Maaari kang maglaan ng oras at suriin ang gawa mo.", familyNoteHeading: "Paalala para sa pamilya", familyNote: "Magsanay nang magkasama sa bahay sa pagrepaso ng bawat hakbang ng laboratoryo." }
  };
  var ANGLE_CLASS_CHOICES = ['Acute (< 90 deg)', 'Right (90 deg)', 'Obtuse (91-179 deg)', 'Straight (180 deg)'];

  function wsEsc(val) {
    return String(val == null ? '' : val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
  function wsNormalizeForm(value) {
    var s = String(value == null ? '' : value).trim().toLowerCase();
    if (s === 'b' || s === 'form b') return 'B';
    if (s === 'c' || s === 'form c') return 'C';
    if (s === 'mix' || s === 'mixed' || s === 'form mix') return 'mix';
    return 'A';
  }
  function wsFormBadgeLabel(form) {
    var f = wsNormalizeForm(form);
    if (f === 'B') return 'Form B';
    if (f === 'C') return 'Form C';
    if (f === 'mix') return 'Mix';
    return '';
  }
  function wsNormalizeFontFamily(value) {
    var s = String(value == null ? '' : value).trim().toLowerCase().replace(/[\s_-]+/g, '');
    if (s === 'lexend') return 'lexend';
    if (s === 'atkinson' || s === 'atkinsonhyperlegible') return 'atkinson';
    if (s === 'opendyslexic') return 'opendyslexic';
    if (s === 'andika' || s === 'andikasil') return 'andika';
    return 'arial';
  }
  function wsFontEntry(value) {
    return WS_PRINT_FONTS[wsNormalizeFontFamily(value)] || WS_PRINT_FONTS.arial;
  }
  function wsNormalizePageSize(value) {
    return String(value == null ? '' : value).trim().toLowerCase() === 'a4' ? 'a4' : 'letter';
  }
  function wsNormalizeBilingualLang(value) {
    var s = String(value == null ? '' : value).trim().toLowerCase().slice(0, 8);
    if (s.indexOf('-') > 0) s = s.split('-')[0];
    return WS_BILINGUAL_CODES.indexOf(s) >= 0 ? s : '';
  }
  function wsBilingualPack(langCode, isCheckArg) {
    var code = wsNormalizeBilingualLang(langCode);
    if (!code) return null;
    var fb = WS_BILINGUAL_FALLBACK[code];
    var mod = bilingualMod || (window && (window.AlloPacketStationBilingual || window.AlloStationBilingual));
    var src = mod && ((typeof mod.getLanguagePack === 'function' && mod.getLanguagePack(code)) || (mod.LANGUAGES && mod.LANGUAGES[code])) || null;
    var str = src && src.strings ? src.strings : null;
    var isCheck = typeof isCheckArg === 'boolean' ? isCheckArg : !!(state && (state.mode === 'probe' || state.mode === 'check'));
    var checkIntro = (str && str.intro_check) || (mod && mod.CHECK_INTROS && mod.CHECK_INTROS[code]) || '';
    return {
      code: code,
      name: (src && src.name) || (fb && fb.name) || code,
      nativeName: (src && src.nativeName) || (fb && fb.nativeName) || code,
      dir: (src && src.dir === 'rtl') || (fb && fb.dir === 'rtl') ? 'rtl' : 'ltr',
      directionsHeading: (str && str.directions_heading) || (fb && fb.directionsHeading) || 'Directions',
      directionsText: isCheck
        ? (checkIntro || (fb && fb.directionsText) || '')
        : ((str && str.intro) || (fb && fb.directionsText) || ''),
      familyNoteHeading: (str && str.family_note_heading) || (fb && fb.familyNoteHeading) || 'Family note',
      familyNote: (str && str.family_note) || (fb && fb.familyNote) || ''
    };
  }
  function fnv1a32(text) {
    var h = 2166136261 >>> 0;
    var s = String(text || '');
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul ? Math.imul(h, 16777619) : ((h * 16777619) >>> 0);
    }
    return (h >>> 0) || 1;
  }
  function makeSeededPrng(seedStr) {
    var st = fnv1a32(seedStr);
    return function () {
      st = (st + 0x6D2B79F5) >>> 0;
      var t = st;
      t = Math.imul ? Math.imul(t ^ (t >>> 15), t | 1) : (((t ^ (t >>> 15)) * (t | 1)) >>> 0);
      t ^= t + (Math.imul ? Math.imul(t ^ (t >>> 7), t | 61) : (((t ^ (t >>> 7)) * (t | 61)) >>> 0));
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function seededShuffle(arr, seedStr) {
    var out = Array.isArray(arr) ? arr.slice() : [];
    if (out.length < 2) return out;
    var rng = makeSeededPrng(seedStr);
    for (var i = out.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var tmp = out[i]; out[i] = out[j]; out[j] = tmp;
    }
    return out;
  }
  function sameArrOrder(a, b) {
    if (a.length !== b.length) return false;
    for (var i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
    return true;
  }
  function shuffleForForm(list, form, seedBase) {
    var src = Array.isArray(list) ? list.slice() : [];
    var f = wsNormalizeForm(form);
    if (f === 'A' || src.length < 2) return src;
    var base = String(seedBase || 'stem');
    var formB = seededShuffle(src, base + '|form:B');
    if (sameArrOrder(formB, src)) formB = src.slice(1).concat(src.slice(0, 1));
    if (f === 'B') return formB;
    if (f === 'C') {
      var formC = seededShuffle(src, base + '|form:C');
      if (sameArrOrder(formC, src) || sameArrOrder(formC, formB)) {
        formC = src.slice().reverse();
        if (sameArrOrder(formC, src) || sameArrOrder(formC, formB)) {
          formC = formB.slice(1).concat(formB.slice(0, 1));
        }
      }
      return formC;
    }
    var formMix = seededShuffle(src, base + '|form:mix');
    if (sameArrOrder(formMix, src)) formMix = src.slice(1).concat(src.slice(0, 1));
    return formMix;
  }
  function trimChoicesEasier(arr, isRightFn, seedStr) {
    if (!Array.isArray(arr) || arr.length <= 2) return Array.isArray(arr) ? arr.slice() : [];
    var rightItem = null;
    var wrongs = [];
    for (var i = 0; i < arr.length; i++) {
      if (isRightFn(arr[i])) {
        if (rightItem === null) rightItem = arr[i];
      } else {
        wrongs.push(arr[i]);
      }
    }
    if (rightItem === null || !wrongs.length) return arr.slice();
    var pickIdx = fnv1a32(seedStr || 'easier') % wrongs.length;
    var wrongItem = wrongs[pickIdx];
    return arr.filter(function (c) { return c === rightItem || c === wrongItem; });
  }
  function getStemPrintOpts(cfg, overrides) {
    var o = overrides && typeof overrides === 'object' ? overrides : {};
    var formSel = $('f-ws-form');
    var easierBox = $('f-ws-easier');
    var fontSel = $('f-ws-font');
    var pageSel = $('f-ws-page-size');
    var keyBox = $('f-paper-stem-key');
    var reflectBox = $('f-ws-reflection');
    var form = wsNormalizeForm(o.form !== undefined ? o.form : (formSel ? formSel.value : (state && state.wsForm)));
    var easier = o.easier !== undefined ? !!o.easier : (easierBox ? !!easierBox.checked : !!(state && state.wsEasier));
    var fontId = wsNormalizeFontFamily(o.fontFamily !== undefined ? o.fontFamily : (o.font !== undefined ? o.font : (fontSel ? fontSel.value : (state && state.wsFont))));
    var pageSize = wsNormalizePageSize(o.pageSize !== undefined ? o.pageSize : (pageSel ? pageSel.value : (state && state.wsPageSize)));
    var answerKey = o.answerKey !== undefined ? !!o.answerKey : (o.answerKeyOn !== undefined ? !!o.answerKeyOn : (!keyBox || !!keyBox.checked));
    var selfReflection = o.selfReflection !== undefined ? !!o.selfReflection : (reflectBox ? !!reflectBox.checked : !!(state && state.wsReflection));
    var rawLangs = [];
    if (Array.isArray(o.homeLanguages)) rawLangs = o.homeLanguages.slice();
    else if (o.bilingualLang) rawLangs = [o.bilingualLang];
    else if (cfg && Array.isArray(cfg.homeLanguages)) rawLangs = cfg.homeLanguages.slice();
    else if (state && Array.isArray(state.homeLanguages)) rawLangs = state.homeLanguages.slice();
    var bilingualLangs = [];
    rawLangs.forEach(function (c) {
      var norm = wsNormalizeBilingualLang(c);
      if (norm && bilingualLangs.indexOf(norm) < 0) bilingualLangs.push(norm);
    });
    var resolvedMode = o.mode !== undefined ? o.mode : ((cfg && cfg.mode) || (state && state.mode) || 'practice');
    var isCheckMode = resolvedMode === 'probe' || resolvedMode === 'check';
    var bilingualPacks = bilingualLangs.map(function (c) { return wsBilingualPack(c, isCheckMode); }).filter(Boolean);
    var formSeed = o.formSeed != null && String(o.formSeed).trim() !== '' ? String(o.formSeed).trim() : (cfg && cfg.title ? cfg.title : 'stem');
    return {
      form: form,
      formBadge: wsFormBadgeLabel(form),
      formSeed: formSeed,
      isCheck: isCheckMode,
      easier: isCheckMode ? false : easier,
      fontId: fontId,
      font: wsFontEntry(fontId),
      pageSize: pageSize,
      answerKey: answerKey,
      selfReflection: isCheckMode ? false : selfReflection,
      cvdPalette: o.cvdPalette !== undefined ? !!o.cvdPalette : !!(state && state.cvdPalette),
      bilingualLangs: bilingualLangs,
      bilingualPacks: bilingualPacks,
      bilingualLang: bilingualPacks.length ? bilingualPacks[0].code : '',
      bilingual: bilingualPacks.length ? bilingualPacks[0] : null
    };
  }

  function prepareStemPrintData(cfg, opts) {
    if (!cfg) return null;
    var rawItems = Array.isArray(cfg.items) ? cfg.items.slice() : [];
    var seedBase = opts.formSeed + '|' + (cfg.activity || 'stem');
    var ordered = opts.form !== 'A' ? shuffleForForm(rawItems, opts.form, seedBase + ':items') : rawItems;
    var items = ordered.map(function (it, idx) {
      var next = Object.assign({}, it);
      if (next.questionKind === 'mc' && Array.isArray(next.choices) && next.choices.length) {
        var ch = next.choices.slice();
        if (opts.form !== 'A' && ch.length > 1) {
          ch = shuffleForForm(ch, opts.form, seedBase + ':ch:' + idx + ':' + (next.prompt || ''));
        }
        if (opts.easier && ch.length > 2) {
          var want = String(next.answer || '').trim().toLowerCase();
          ch = trimChoicesEasier(ch, function (c) {
            return String(c || '').trim().toLowerCase() === want;
          }, seedBase + ':easy:' + (next.prompt || '') + ':' + idx);
        }
        next.choices = ch;
      } else if (next.geoMode === 'angle' && next.targetType === 'classify_angle') {
        var aCh = ANGLE_CLASS_CHOICES.slice();
        if (opts.form !== 'A') {
          aCh = shuffleForForm(aCh, opts.form, seedBase + ':ach:' + idx + ':' + (next.prompt || ''));
        }
        if (opts.easier && aCh.length > 2) {
          var wantAngle = String(next.answer || (stem && stem.classifyAngleDeg ? stem.classifyAngleDeg(next.angleDeg) : '')).trim().toLowerCase();
          aCh = trimChoicesEasier(aCh, function (c) {
            return String(c || '').trim().toLowerCase().indexOf(wantAngle) === 0;
          }, seedBase + ':aeasy:' + (next.prompt || '') + ':' + idx);
        }
        next.printChoices = aCh;
      }
      return next;
    });
    return {
      activity: cfg.activity,
      title: cfg.title || 'STEM Lab Recording Sheet',
      items: items,
      rawFirst: rawItems[0] || {},
      datasetCsv: cfg.datasetCsv || cfg.csvText || (state && state.data ? state.data.csvText : '') || '',
      datasetTitle: cfg.datasetTitle || cfg.title || 'Lab Data',
      unit: cfg.unit || (state && state.data ? state.data.unit : '') || ''
    };
  }

  function appendPaperChoices(parent, choices) {
    var ul = el('ul', 'paper-stem-choices');
    (Array.isArray(choices) ? choices : []).forEach(function (ch) {
      var li = el('li');
      var bx = el('span', 'paper-stem-box');
      bx.setAttribute('aria-hidden', 'true');
      li.appendChild(bx);
      li.appendChild(el('span', '', ch));
      ul.appendChild(li);
    });
    parent.appendChild(ul);
  }

  function drawPaperSheet(cfg, res) {
    var sheet = $('paper-stem-sheet');
    var fold = $('paper-stem-fold');
    var docxBtn = $('download-docx');
    var wsBtn = $('download-worksheet');
    var cerBtn = $('download-cer');
    var cerDocxBtn = $('download-cer-docx');
    var viewDiBtn = $('view-di-script');
    var diBtn = $('download-di-script');
    var stemMathLive = $('stem-teach-math-live');
    var bundleBtn = $('download-bundle');
    if (!sheet) return;
    sheet.textContent = '';
    if (!cfg || !res) {
      sheet.setAttribute('data-ready', '0');
      sheet.hidden = true;
      if (docxBtn) docxBtn.hidden = true;
      if (wsBtn) wsBtn.hidden = true;
      if (cerBtn) cerBtn.hidden = true;
      if (cerDocxBtn) cerDocxBtn.hidden = true;
      if (viewDiBtn) viewDiBtn.hidden = true;
      if (diBtn) diBtn.hidden = true;
      if (stemMathLive) stemMathLive.hidden = true;
      if ($('stem-lesson-block-link')) $('stem-lesson-block-link').hidden = true;
      if ($('stem-offline-quiz-link')) $('stem-offline-quiz-link').hidden = true;
      if (bundleBtn) bundleBtn.hidden = true;
      return;
    }

    var opts = getStemPrintOpts(cfg);
    var prep = prepareStemPrintData(cfg, opts);
    if (!prep) return;

    sheet.setAttribute('data-form', opts.form);
    sheet.setAttribute('data-easier', opts.easier ? '1' : '0');
    sheet.setAttribute('data-font', opts.fontId);
    sheet.setAttribute('data-page-size', opts.pageSize);
    if (opts.bilingualLang) sheet.setAttribute('data-bilingual-lang', opts.bilingualLang);
    else sheet.removeAttribute('data-bilingual-lang');

    var header = el('div', 'paper-stem-header');
    header.appendChild(el('h4', 'paper-stem-title', prep.title));
    if (opts.formBadge) header.appendChild(el('span', 'ws-form-badge', opts.formBadge));
    header.appendChild(el('p', 'paper-stem-fields', 'Name: ________________________   Date: ______________'));
    sheet.appendChild(header);

    opts.bilingualPacks.forEach(function (pack) {
      var biBox = el('div', 'ws-bilingual-box');
      biBox.setAttribute('lang', pack.code);
      biBox.setAttribute('dir', pack.dir);
      biBox.setAttribute('data-bilingual-lang', pack.code);
      biBox.appendChild(el('p', 'paper-stem-sub', pack.directionsHeading));
      biBox.appendChild(el('p', '', pack.directionsText));
      sheet.appendChild(biBox);
    });
    var stemMode = (cfg && cfg.mode) || (state && state.mode) || 'practice';
    var stemIsCheck = stemMode === 'probe' || stemMode === 'check';
    var stemPaperGloss = stemIsCheck ? null : ((cfg && cfg.bilingualGlossary) || parseGlossaryText(state && state.glossaryText));
    if (!stemIsCheck && window.AlloPacketHandoff && typeof window.AlloPacketHandoff.renderPaperGlossaryCard === 'function') {
      var stemGlossCard = window.AlloPacketHandoff.renderPaperGlossaryCard(document, stemPaperGloss, { homeLanguages: cfg && cfg.homeLanguages, bilingualLang: opts.bilingualLang });
      if (stemGlossCard) sheet.appendChild(stemGlossCard);
    }
    if (!stemIsCheck && window.AlloPacketHandoff && typeof window.AlloPacketHandoff.renderPaperWorkedExamplesCard === 'function') {
      var stemExCard = window.AlloPacketHandoff.renderPaperWorkedExamplesCard(document, (prep.items || []).map(function (it, i) {
        return { label: it.word || ('Item ' + (i + 1)), text: it.workedExample };
      }), { mode: stemMode, max: 3 });
      if (stemExCard) sheet.appendChild(stemExCard);
    }

    var items = prep.items;
    var keyEntries = [];

    if (prep.activity === 'stem_circuit') {
      var first = prep.rawFirst || items[0] || {};
      var topo = first.topology === 'parallel' ? 'Parallel' : 'Series';
      var volts = Number(first.voltage) || Number(state.circuit.voltage) || 6;
      var bulbs = Array.isArray(first.bulbs) ? first.bulbs : [];
      var r1 = bulbs[0] ? bulbs[0].resistance : (Number(state.circuit.r1) || 3);
      var r2 = bulbs[1] ? bulbs[1].resistance : (Number(state.circuit.r2) || 3);
      var solved = stem.solveCircuit({
        topology: topo.toLowerCase(),
        voltage: volts,
        switches: [],
        bulbs: [{ id: 'b1', resistance: r1, branch: 0 }, { id: 'b2', resistance: r2, branch: topo === 'Parallel' ? 1 : 0 }],
      });

      sheet.appendChild(el('div', 'paper-stem-spec',
        'Circuit Setup: ' + topo + ' circuit | Battery: ' + volts + ' V | Bulb 1: ' + r1 + ' ohms | Bulb 2: ' + r2 + ' ohms.'
        + (stemIsCheck ? '' : ' Reference: I = V / R; Series R = R1 + R2; Parallel 1/R = 1/R1 + 1/R2.')));

      sheet.appendChild(el('p', 'paper-stem-sub', 'Circuit Trial Observation Log'));
      var cTbl = el('table', 'paper-stem-table');
      cTbl.setAttribute('aria-label', 'Circuit trial observation log');
      var cHead = el('thead');
      var chr = el('tr');
      ['Trial', 'Switches Closed', 'Bulbs Lit', 'Total R (ohms)', 'Current I (A)'].forEach(function (h) { var th = el('th', '', h); th.scope = 'col'; chr.appendChild(th); });
      cHead.appendChild(chr);
      cTbl.appendChild(cHead);
      var cBody = el('tbody');
      ['1. All open', '2. One closed', '3. All closed'].forEach(function (lbl) {
        var tr = el('tr');
        tr.appendChild(el('td', '', lbl));
        for (var k = 0; k < 4; k++) tr.appendChild(el('td', '', '\u00a0'));
        cBody.appendChild(tr);
      });
      cTbl.appendChild(cBody);
      sheet.appendChild(cTbl);
      keyEntries.push('All switches closed reference: Total R = ' + solved.totalResistance + ' ohms, Total I = ' + solved.totalCurrent + ' A.');

      var qList = el('ol', 'paper-stem-qs');
      items.forEach(function (it, idx) {
        var li = el('li', 'paper-stem-q');
        li.appendChild(el('span', '', it.prompt || ''));
        if (it.questionKind === 'mc' && Array.isArray(it.choices) && it.choices.length) {
          appendPaperChoices(li, it.choices);
        } else {
          li.appendChild(el('p', 'paper-stem-ans', 'Answer: ____________________' + (it.unit ? ' ' + it.unit : '')));
        }
        qList.appendChild(li);
        keyEntries.push('Item ' + (idx + 1) + ': ' + it.answer + (it.unit ? ' ' + it.unit : ''));
      });
      sheet.appendChild(qList);
    } else if (prep.activity === 'stem_data_explorer') {
      var parsed = stem.parseCsvDataset(prep.datasetCsv);
      var stats = stem.computeDatasetStats(parsed.rows, 'ALL');
      var unit = prep.unit;

      sheet.appendChild(el('p', 'paper-stem-sub', 'Dataset: ' + prep.datasetTitle + (unit ? ' (' + unit + ')' : '')));
      if (parsed.rows.length) {
        var dTbl = el('table', 'paper-stem-table');
        dTbl.setAttribute('aria-label', 'Dataset table: ' + (prep.datasetTitle || 'STEM observations'));
        var dHead = el('thead');
        var dhr = el('tr');
        ['Label', 'Group', 'Value' + (unit ? ' (' + unit + ')' : '')].forEach(function (h) { var th = el('th', '', h); th.scope = 'col'; dhr.appendChild(th); });
        dHead.appendChild(dhr);
        dTbl.appendChild(dHead);
        var dBody = el('tbody');
        parsed.rows.slice(0, 24).forEach(function (r) {
          var tr = el('tr');
          tr.appendChild(el('td', '', String(r.label || '')));
          tr.appendChild(el('td', '', String(r.group || '')));
          tr.appendChild(el('td', '', String(r.value)));
          dBody.appendChild(tr);
        });
        dTbl.appendChild(dBody);
        sheet.appendChild(dTbl);
      }

      sheet.appendChild(el('p', 'paper-stem-sub', 'Summary Statistics Workspace'));
      var sGrid = el('div', 'paper-stem-stats');
      ['Count: ______', 'Min: ______', 'Max: ______', 'Range: ______', 'Median: ______', 'Mean: ______'].forEach(function (lbl) {
        sGrid.appendChild(el('div', 'paper-stem-stat', lbl));
      });
      sheet.appendChild(sGrid);
      keyEntries.push('Dataset stats (all rows): Count ' + stats.count + ', Min ' + stats.min + ', Max ' + stats.max + ', Range ' + stats.range + ', Median ' + stats.median + ', Mean ' + stats.mean + '.');

      var dqList = el('ol', 'paper-stem-qs');
      items.forEach(function (it, idx) {
        var li = el('li', 'paper-stem-q');
        li.appendChild(el('span', '', it.prompt || ''));
        if (it.questionKind === 'mc' && Array.isArray(it.choices) && it.choices.length) {
          appendPaperChoices(li, it.choices);
        } else {
          li.appendChild(el('p', 'paper-stem-ans', 'Answer: ____________________' + (it.unit ? ' ' + it.unit : '')));
        }
        dqList.appendChild(li);
        keyEntries.push('Item ' + (idx + 1) + ': ' + it.answer + (it.unit ? ' ' + it.unit : ''));
      });
      sheet.appendChild(dqList);
    } else if (prep.activity === 'stem_forces_lever') {
      if (!stemIsCheck) {
        sheet.appendChild(el('div', 'paper-stem-spec',
          'Simple Machines Reference: Lever Balance => Left Force x Left Distance = Right Force x Right Distance | Inclined Plane IMA = Ramp Length / Ramp Height | Effort Force = Load / IMA.'));
      }
      sheet.appendChild(el('p', 'paper-stem-sub', 'Forces & Simple Machines Trial Log'));
      var fTbl = el('table', 'paper-stem-table');
      fTbl.setAttribute('aria-label', 'Forces and simple machines trial log');
      var fHead = el('thead');
      var fhr = el('tr');
      ['Task', 'Left (Force x Dist) or Ramp L/H', 'Right (Force x Dist) or IMA', 'Balanced / Effort Force'].forEach(function (h) { var th = el('th', '', h); th.scope = 'col'; fhr.appendChild(th); });
      fHead.appendChild(fhr);
      fTbl.appendChild(fHead);
      var fBody = el('tbody');
      items.forEach(function (it, idx) {
        var tr = el('tr');
        tr.appendChild(el('td', '', String(idx + 1) + '. ' + (it.machineMode === 'ramp' ? 'Inclined Plane' : 'Lever')));
        tr.appendChild(el('td', '', it.machineMode === 'ramp' ? ('Load: ' + (it.loadForce || 24) + ' N') : ('L: ' + (it.leftMass || 6) + ' x ' + (it.leftDist || 2))));
        tr.appendChild(el('td', '', '\u00a0'));
        tr.appendChild(el('td', '', '\u00a0'));
        fBody.appendChild(tr);
      });
      fTbl.appendChild(fBody);
      sheet.appendChild(fTbl);

      var fqList = el('ol', 'paper-stem-qs');
      items.forEach(function (it, idx) {
        var li = el('li', 'paper-stem-q');
        li.appendChild(el('span', '', it.prompt || ''));
        if (it.machineMode === 'ramp' && it.questionKind === 'mc' && Array.isArray(it.choices) && it.choices.length) {
          appendPaperChoices(li, it.choices);
          keyEntries.push('Task ' + (idx + 1) + ': ' + it.answer);
        } else if (it.machineMode === 'ramp') {
          li.appendChild(el('p', 'paper-stem-ans', 'Answer: ____________________' + (it.unit ? ' ' + it.unit : '')));
          keyEntries.push('Task ' + (idx + 1) + ': ' + it.answer + (it.unit ? ' ' + it.unit : ''));
        } else {
          var lt = (Number(it.leftMass) || 6) * (Number(it.leftDist) || 2);
          li.appendChild(el('p', 'paper-stem-ans', 'Right Weight: ______   Right Notch: ______   Torque (L = R): ______'));
          keyEntries.push('Task ' + (idx + 1) + ' (Lever): Match torque ' + lt + ' (Left ' + (it.leftMass || 6) + ' x ' + (it.leftDist || 2) + ' = ' + lt + ')');
        }
        fqList.appendChild(li);
      });
      sheet.appendChild(fqList);
    } else {
      var hasTiles = items.some(function (it) { return it.geoMode === 'tiles'; });
      var hasAngle = items.some(function (it) { return it.geoMode === 'angle'; });

      if (hasAngle && !stemIsCheck) {
        sheet.appendChild(el('div', 'paper-stem-spec',
          'Angle Reference: Acute (< 90 deg) | Right (= 90 deg) | Obtuse (91 to 179 deg) | Straight (= 180 deg).'));
      }
      if (hasTiles) {
        var gWrap = el('div', 'paper-stem-grid-wrap');
        gWrap.appendChild(el('p', 'paper-stem-sub', 'Unit-Square Workspace Grid (6 by 5; each square = 1 sq unit)'));
        var grid = el('div', 'paper-stem-grid');
        grid.setAttribute('aria-hidden', 'true');
        for (var ci = 0; ci < 30; ci++) grid.appendChild(el('div', 'paper-stem-cell'));
        gWrap.appendChild(grid);
        sheet.appendChild(gWrap);
      }

      function buildPaperAngleSvg(degRaw) {
        var d = Math.max(5, Math.min(180, Math.round(Number(degRaw) || 45)));
        var rad = (d * Math.PI) / 180;
        var vx = 90, vy = 92, len = 66, rArc = 22;
        var rx = (vx + len * Math.cos(rad)).toFixed(1);
        var ry = (vy - len * Math.sin(rad)).toFixed(1);
        var ax = (vx + rArc * Math.cos(rad)).toFixed(1);
        var ay = (vy - rArc * Math.sin(rad)).toFixed(1);
        var svgNs = ['http:', '', 'www.w3' + '.org', '2000', 'svg'].join('/');
        var svg = document.createElementNS(svgNs, 'svg');
        svg.setAttribute('viewBox', '0 0 180 110');
        svg.setAttribute('width', '160');
        svg.setAttribute('height', '98');
        svg.setAttribute('class', 'paper-stem-angle-svg');
        svg.setAttribute('role', 'img');
        svg.setAttribute('focusable', 'false');
        svg.setAttribute('aria-label', 'Angle diagram with horizontal base ray and dashed vertical 90-degree reference corner.');
        var addNode = function (tag, attrs) {
          var n = document.createElementNS(svgNs, tag);
          Object.keys(attrs).forEach(function (k) { n.setAttribute(k, String(attrs[k])); });
          svg.appendChild(n);
        };
        addNode('rect', { x: 1, y: 1, width: 178, height: 108, rx: 6, fill: '#ffffff', stroke: '#808080', 'stroke-width': 1 });
        addNode('line', { x1: vx, y1: vy, x2: vx, y2: 20, stroke: '#808080', 'stroke-width': 1.5, 'stroke-dasharray': '4 3' });
        addNode('rect', { x: vx, y: vy - 10, width: 10, height: 10, fill: 'none', stroke: '#808080', 'stroke-width': 1 });
        addNode('line', { x1: vx, y1: vy, x2: vx + len, y2: vy, stroke: '#000000', 'stroke-width': 2.5, 'stroke-linecap': 'round' });
        addNode('line', { x1: vx, y1: vy, x2: rx, y2: ry, stroke: '#000000', 'stroke-width': 2.5, 'stroke-linecap': 'round' });
        addNode('path', { d: 'M ' + (vx + rArc) + ' ' + vy + ' A ' + rArc + ' ' + rArc + ' 0 0 0 ' + ax + ' ' + ay, fill: 'none', stroke: '#000000', 'stroke-width': 1.5 });
        addNode('circle', { cx: vx, cy: vy, r: 3.5, fill: '#000000' });
        return svg;
      }

      var gqList = el('ol', 'paper-stem-qs');
      items.forEach(function (it, idx) {
        var li = el('li', 'paper-stem-q');
        li.appendChild(el('span', '', it.prompt || ''));
        if (it.geoMode === 'angle' && it.targetType === 'classify_angle') {
          var diaWrap = el('div', 'paper-stem-angle');
          diaWrap.appendChild(buildPaperAngleSvg(it.angleDeg));
          li.appendChild(diaWrap);
          appendPaperChoices(li, it.printChoices || ANGLE_CLASS_CHOICES);
          keyEntries.push('Task ' + (idx + 1) + ': ' + (it.answer || stem.classifyAngleDeg(it.angleDeg)) + ' (' + it.angleDeg + ' deg)');
        } else if (it.geoMode === 'angle') {
          li.appendChild(el('p', 'paper-stem-ans', 'Sketch angle & label measure: ________ degrees'));
          keyEntries.push('Task ' + (idx + 1) + ': Build ' + it.targetDeg + ' degrees (' + stem.classifyAngleDeg(it.targetDeg) + ')');
        } else {
          li.appendChild(el('p', 'paper-stem-ans', 'Dimensions / Sketch notes: ________________   Area: ______ sq units   Perimeter: ______ units'));
          var parts = [];
          if (it.targetArea != null) parts.push('Area = ' + it.targetArea + ' sq units');
          if (it.targetPerimeter != null) parts.push('Perimeter = ' + it.targetPerimeter + ' units');
          keyEntries.push('Task ' + (idx + 1) + ' (' + (it.shape || 'grid') + '): ' + parts.join(', '));
        }
        gqList.appendChild(li);
      });
      sheet.appendChild(gqList);
    }

    if (opts.selfReflection) {
      var refBox = el('aside', 'ws-self-reflect');
      refBox.setAttribute('data-self-reflection', 'true');
      refBox.setAttribute('aria-label', 'Student self-reflection');
      refBox.appendChild(el('p', 'paper-stem-sub', 'How did this feel?'));
      refBox.appendChild(el('p', '', '\u2610 Felt confident   \u2610 Needed a little help   \u2610 Want more practice'));
      refBox.appendChild(el('p', '', 'One thing I noticed or want to ask: ________________________________________'));
      sheet.appendChild(refBox);
    }

    if (keyEntries.length && opts.answerKey) {
      var keySec = el('div', 'paper-stem-key');
      keySec.appendChild(el('h4', '', 'Teacher Answer Key \u2014 ' + prep.title + (opts.formBadge ? ' (' + opts.formBadge + ')' : '')));
      var kul = el('ul', 'paper-stem-key-list');
      keyEntries.forEach(function (line) { kul.appendChild(el('li', '', line)); });
      keySec.appendChild(kul);
      sheet.appendChild(keySec);
    }

    sheet.setAttribute('data-ready', '1');
    sheet.hidden = !(fold && fold.open);
    if (docxBtn) docxBtn.hidden = false;
    if (wsBtn) wsBtn.hidden = false;
    if (cerBtn) cerBtn.hidden = false;
    if (cerDocxBtn) cerDocxBtn.hidden = false;
    var hideStemDi = stemIsCheck || !(window.AlloPacketHandoff && typeof window.AlloPacketHandoff.buildStemMathDiScriptHtml === 'function');
    if (viewDiBtn) viewDiBtn.hidden = hideStemDi;
    if (diBtn) diBtn.hidden = hideStemDi;
    if (stemMathLive) {
      stemMathLive.hidden = hideStemDi;
      if (!hideStemDi) {
        var sAct = (cfg && cfg.activity) || '';
        if (sAct === 'stem_geometry_grid') {
          stemMathLive.href = 'packets-math-teach.html#family=mul-6';
          stemMathLive.textContent = 'Teach multiplication facts live';
        } else {
          stemMathLive.href = 'packets-word-problem-teach.html';
          stemMathLive.textContent = 'Teach word-problem schemas live';
        }
      }
      var sLbLink = $('stem-lesson-block-link');
      if (!sLbLink && !hideStemDi && stemMathLive.parentNode) {
        sLbLink = document.createElement('a');
        sLbLink.id = 'stem-lesson-block-link';
        sLbLink.className = 'btn';
        sLbLink.target = '_blank';
        sLbLink.rel = 'noopener';
        sLbLink.setAttribute('data-stem-lesson-block', '1');
        sLbLink.textContent = 'Launch STEM Math Lesson Block';
        stemMathLive.parentNode.insertBefore(sLbLink, stemMathLive.nextSibling);
      }
      if (sLbLink) {
        sLbLink.hidden = hideStemDi;
        if (!hideStemDi) {
          var sLbKey = ((cfg && cfg.activity) === 'stem_geometry_grid') ? 'area_model' : 'word_problem';
          var sLbTitle = String((cfg && cfg.title) || 'STEM Applied Math Block').replace(/\|/g, '-').slice(0, 90);
          var sLbSteps = [
            '8 | Applied Math Modeling | ' + sLbKey + ' | Model core STEM relationships visually',
            '4 | Supporting Math Facts | math | Warm up key arithmetic facts',
            '3 | 1-Minute Math Quick Check | math_check | Quick fluency check'
          ];
          sLbLink.href = 'packets-lesson-block.html#title=' + encodeURIComponent(sLbTitle) + '&steps=' + encodeURIComponent(sLbSteps.join('\n'));
        }
      }
      var sOqLink = $('stem-offline-quiz-link');
      if (!sOqLink && !hideStemDi && stemMathLive.parentNode) {
        sOqLink = document.createElement('a');
        sOqLink.id = 'stem-offline-quiz-link';
        sOqLink.className = 'btn';
        sOqLink.target = '_blank';
        sOqLink.rel = 'noopener';
        sOqLink.setAttribute('data-stem-offline-quiz', '1');
        sOqLink.textContent = 'Offline / paper exit ticket';
        var sOqAfter = sLbLink || stemMathLive;
        sOqAfter.parentNode.insertBefore(sOqLink, sOqAfter.nextSibling);
      }
      if (sOqLink) {
        sOqLink.hidden = hideStemDi;
        if (!hideStemDi) {
          var stemQuizMap = {
            stem_circuit: [
              'What happens to electric current when a series circuit has an open switch? | *Current stops flowing | Current doubles | Only the last bulb lights',
              'Which claim best describes a complete circuit? | *Electricity travels in a closed loop from source to load and back | One wire touching one battery end is enough | Plastic wires conduct fastest',
              'Write one Claim-Evidence-Reasoning sentence explaining what changed when you tested the circuit.'
            ],
            stem_data_explorer: [
              'Before making a claim from a graph or table, what should you check first? | *Axis labels, units, and exact data values | Only the title color | Guess the highest bar without reading numbers',
              'If a group has values 4, 6, and 8, what is the mean (average)? | *6 | 4 | 9 | 18',
              'Cite one exact data point from today’s lab to support your conclusion.'
            ],
            stem_geometry_grid: [
              'A rectangle on a grid is 4 units wide and 6 units long. What is its area? | *24 square units | 20 square units | 10 square units | 12 square units',
              'What is the perimeter of a 4-by-6 rectangle? | *20 units | 24 units | 10 units | 16 units',
              'Explain the difference between area (inside squares) and perimeter (distance around the outside).'
            ],
            stem_forces_lever: [
              'On a balanced lever, moving the fulcrum closer to the heavy load makes lifting the load require: | *Less effort force | More effort force | No fulcrum at all',
              'Which quantity measures the turning effect on a lever? | *Force times distance from the fulcrum | Weight only | Distance only',
              'Describe one change you tested in the Forces & Lever lab and what the evidence showed.'
            ],
          };
          var sOqTitle = String((cfg && cfg.title) || 'STEM Lab Exit Ticket').replace(/\|/g, '-').slice(0, 90);
          var sOqLines = stemQuizMap[cfg && cfg.activity] || stemQuizMap.stem_data_explorer;
          sOqLink.href = 'packets-quiz-export.html#form-title=' + encodeURIComponent(sOqTitle) + '&form-lines=' + encodeURIComponent(sOqLines.join('\n'));
        }
      }
    }
    if (bundleBtn) bundleBtn.hidden = !(window.AlloPacketZip && typeof window.AlloPacketZip.create === 'function');
  }

  function buildPrintableStemHtml(cfg, overrides) {
    var activeCfg = cfg || builtCfg || (state ? buildLabConfig() : null);
    var opts = getStemPrintOpts(activeCfg, overrides);
    var prep = prepareStemPrintData(activeCfg, opts);
    if (!prep) return '';
    var pageRule = '@page { size: ' + (opts.pageSize === 'a4' ? 'A4' : 'letter') + '; margin: 12mm; }';
    var extraSpacing = opts.fontId === 'opendyslexic'
      ? 'letter-spacing: 0.03em; word-spacing: 0.1em; line-height: 1.55;'
      : 'line-height: 1.45;';
    var css = [
      pageRule,
      ':root { color-scheme: light; print-color-adjust: exact; -webkit-print-color-adjust: exact; }',
      '* { box-sizing: border-box; }',
      'body { margin: 0; padding: 12mm; font-family: ' + opts.font.css + '; font-size: 14px; ' + extraSpacing + ' color: #000000; background: #ffffff; }',
      '.ws-head { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: baseline; gap: 6px 14px; border-bottom: 2px solid #000000; padding-bottom: 8px; margin-bottom: 12px; }',
      '.ws-title-row { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }',
      '.ws-title { margin: 0; font-size: 1.4em; font-weight: 700; color: #000000; }',
      '.ws-form-badge { display: inline-block; padding: 2px 8px; border: 1.5px solid #000000; font-weight: 700; font-size: 0.9em; background: #ffffff; color: #000000; }',
      '.ws-fields { margin: 0; font-size: 0.92em; font-weight: 600; color: #000000; }',
      '.ws-bilingual-box { margin: 8px 0 10px; padding: 8px 10px; border: 1.5px solid #000000; border-left: 4px solid #000000; background: #ffffff; color: #000000; break-inside: avoid; }',
      '.ws-bilingual-box[dir="rtl"] { direction: rtl; text-align: right; border-left: 1.5px solid #000000; border-right: 4px solid #000000; }',
      '.ws-bilingual-head { margin: 0 0 3px; font-weight: 700; font-size: 0.92em; color: #000000; }',
      '.ws-bilingual-text { margin: 0; font-size: 0.92em; color: #000000; }',
      '.paper-glossary, .paper-examples { margin: 8px 0 10px; padding: 8px 10px; border: 1.5px solid #000000; background: #ffffff; color: #000000; break-inside: avoid; }',
      '.paper-glossary-head, .paper-examples-head { margin: 0 0 4px; font-weight: 700; font-size: 0.92em; color: #000000; }',
      '.paper-glossary-grid { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 4px 14px; font-size: 0.88em; }',
      '.paper-examples-list { margin: 0; padding-left: 18px; display: grid; gap: 4px; font-size: 0.88em; }',
      '.ws-spec { margin: 8px 0; padding: 8px 10px; border: 1.5px solid #000000; background: #ffffff; break-inside: avoid; }',
      '.ws-sub { margin: 10px 0 4px; font-weight: 700; font-size: 0.96em; color: #000000; }',
      '.ws-table { width: 100%; border-collapse: collapse; margin: 6px 0 10px; font-size: 0.92em; }',
      '.ws-table th, .ws-table td { padding: 5px 8px; border: 1px solid #000000; text-align: left; background: #ffffff; color: #000000; }',
      '.ws-table th { font-weight: 700; border-bottom: 2px solid #000000; }',
      '.ws-stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; margin: 8px 0 10px; }',
      '.ws-stat { padding: 6px 8px; border: 1px solid #000000; font-weight: 700; }',
      '.ws-grid { display: grid; grid-template-columns: repeat(6, 28px); border-top: 1.5px solid #000000; border-left: 1.5px solid #000000; width: fit-content; margin: 6px 0 10px; }',
      '.ws-cell { width: 28px; height: 28px; border-right: 1.5px solid #000000; border-bottom: 1.5px solid #000000; }',
      '.ws-qs { margin: 8px 0 0; padding-left: 20px; display: grid; gap: 10px; }',
      '.ws-q { break-inside: avoid; }',
      '.ws-choices { margin: 5px 0 0; padding: 0; list-style: none; display: grid; gap: 4px; }',
      '.ws-choices li { display: flex; align-items: flex-start; gap: 6px; }',
      '.ws-box { display: inline-block; width: 13px; height: 13px; margin-top: 2px; border: 1.5px solid #000000; background: #ffffff; flex: none; }',
      '.ws-ans { margin: 6px 0 0; font-weight: 600; }',
      '.ws-key { break-before: page; page-break-before: always; padding-top: 4px; }',
      '.ws-key h2 { margin: 0 0 6px; font-size: 1.2em; border-bottom: 2px solid #000000; padding-bottom: 4px; color: #000000; }',
      '.ws-key-note { margin: 0 0 8px; font-size: 0.86em; color: #000000; }',
      '.ws-key-list { margin: 0; padding-left: 20px; display: grid; gap: 4px; }',
      '.ws-self-reflect { margin: 14px 0 10px; padding: 10px 12px; border: 1.5px solid #000000; border-radius: 6px; background: #ffffff; color: #000000; break-inside: avoid; page-break-inside: avoid; }',
      '.ws-self-reflect-head { margin: 0 0 6px; font-size: 0.96em; font-weight: 700; color: #000000; }',
      '.ws-self-reflect-checks { display: flex; flex-wrap: wrap; gap: 8px 18px; font-size: 0.92em; color: #000000; margin-bottom: 8px; }',
      '.ws-check-item { display: inline-flex; align-items: center; gap: 6px; }',
      '.ws-checkbox { display: inline-block; width: 14px; height: 14px; border: 1.5px solid #000000; background: #ffffff; }',
      '.ws-self-reflect-prompt { margin: 0 0 4px; font-size: 0.9em; font-weight: 700; color: #000000; }',
      '.ws-self-reflect-line { height: 24px; border-bottom: 1.5px solid #000000; }',
      ':focus-visible { outline: 3px solid #000000; outline-offset: 2px; }',
      '@media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important; } }',
      '@media (forced-colors: active) { body, .ws-bilingual-box, .ws-self-reflect, .ws-card, .ws-bank, .paper-glossary, .paper-examples { background: Canvas; color: CanvasText; border-color: CanvasText; } .ws-head, .ws-key h2, .ws-line, .ws-box, .ws-checkbox, .ws-self-reflect-line { border-color: CanvasText; } }',
      '@media print { body { padding: 0; } }'
    ].concat(opts.cvdPalette ? [
      ':root[data-cvd-palette="okabe-ito"] { --cvd-blue: #0072B2; --cvd-vermillion: #D55E00; --cvd-green: #009E73; --cvd-orange: #E69F00; --cvd-purple: #CC79A7; --cvd-sky: #56B4E9; }',
      ':root[data-cvd-palette="okabe-ito"] .ws-head, :root[data-cvd-palette="okabe-ito"] .ws-key h2 { border-bottom-color: var(--cvd-blue); }',
      ':root[data-cvd-palette="okabe-ito"] .ws-form-badge, :root[data-cvd-palette="okabe-ito"] .ws-spec { border-color: var(--cvd-green); }',
      ':root[data-cvd-palette="okabe-ito"] .ws-bilingual-box { border-left-color: var(--cvd-vermillion); }',
    ] : []).join('\n');

    var choicesHtml = function (list) {
      var out = ['<ul class="ws-choices">'];
      (Array.isArray(list) ? list : []).forEach(function (ch) {
        out.push('<li class="ws-choice-item"><span class="ws-box" aria-hidden="true"></span><span>' + wsEsc(ch) + '</span></li>');
      });
      out.push('</ul>');
      return out.join('');
    };

    var body = [];
    var keyEntries = [];
    body.push('<main class="ws-sheet" data-form="' + wsEsc(opts.form) + '" data-easier="' + (opts.easier ? '1' : '0') + '" data-font="' + wsEsc(opts.fontId) + '" data-page-size="' + wsEsc(opts.pageSize) + '"' + (opts.bilingualLang ? ' data-bilingual-lang="' + wsEsc(opts.bilingualLang) + '"' : '') + '>');
    body.push('<header class="ws-head"><div class="ws-title-row"><h1 class="ws-title">' + wsEsc(prep.title) + '</h1>');
    if (opts.formBadge) body.push('<span class="ws-form-badge">' + wsEsc(opts.formBadge) + '</span>');
    body.push('</div><p class="ws-fields">Name: ________________________ &nbsp; Date: ______________</p></header>');

    opts.bilingualPacks.forEach(function (pack) {
      body.push('<div class="ws-bilingual-box" lang="' + wsEsc(pack.code) + '" dir="' + wsEsc(pack.dir) + '" data-bilingual-lang="' + wsEsc(pack.code) + '">');
      body.push('<p class="ws-bilingual-head">' + wsEsc(pack.directionsHeading) + '</p>');
      body.push('<p class="ws-bilingual-text">' + wsEsc(pack.directionsText) + '</p>');
      body.push('</div>');
    });
    var stemWsMode = (activeCfg && activeCfg.mode) || (state && state.mode) || 'practice';
    var stemWsIsCheck = stemWsMode === 'probe' || stemWsMode === 'check';
    var stemWsGloss = stemWsIsCheck ? null : ((activeCfg && activeCfg.bilingualGlossary) || parseGlossaryText(state && state.glossaryText));
    if (!stemWsIsCheck && window.AlloPacketHandoff && typeof window.AlloPacketHandoff.renderPaperGlossaryHtml === 'function') {
      var stemWsGlossHtml = window.AlloPacketHandoff.renderPaperGlossaryHtml(stemWsGloss, { homeLanguages: activeCfg && activeCfg.homeLanguages, bilingualLang: opts.bilingualLang });
      if (stemWsGlossHtml) body.push(stemWsGlossHtml);
    }
    if (!stemWsIsCheck && window.AlloPacketHandoff && typeof window.AlloPacketHandoff.renderPaperWorkedExamplesHtml === 'function') {
      var stemWsExHtml = window.AlloPacketHandoff.renderPaperWorkedExamplesHtml((prep.items || []).map(function (it, i) {
        return { label: it.word || ('Item ' + (i + 1)), text: it.workedExample };
      }), { mode: stemWsMode, max: 3 });
      if (stemWsExHtml) body.push(stemWsExHtml);
    }

    var items = prep.items;
    if (prep.activity === 'stem_circuit') {
      var first = prep.rawFirst || items[0] || {};
      var topo = first.topology === 'parallel' ? 'Parallel' : 'Series';
      var volts = Number(first.voltage) || (state && state.circuit ? Number(state.circuit.voltage) : 6) || 6;
      var bulbs = Array.isArray(first.bulbs) ? first.bulbs : [];
      var r1 = bulbs[0] ? bulbs[0].resistance : ((state && state.circuit ? Number(state.circuit.r1) : 3) || 3);
      var r2 = bulbs[1] ? bulbs[1].resistance : ((state && state.circuit ? Number(state.circuit.r2) : 3) || 3);
      var solved = stem.solveCircuit({
        topology: topo.toLowerCase(),
        voltage: volts,
        switches: [],
        bulbs: [{ id: 'b1', resistance: r1, branch: 0 }, { id: 'b2', resistance: r2, branch: topo === 'Parallel' ? 1 : 0 }],
      });
      body.push('<div class="ws-spec">' + wsEsc('Circuit Setup: ' + topo + ' circuit | Battery: ' + volts + ' V | Bulb 1: ' + r1 + ' ohms | Bulb 2: ' + r2 + ' ohms.' + (opts.isCheck ? '' : ' Reference: I = V / R; Series R = R1 + R2; Parallel 1/R = 1/R1 + 1/R2.')) + '</div>');
      body.push('<p class="ws-sub">Circuit Trial Observation Log</p>');
      body.push('<table class="ws-table" aria-label="Circuit trial observation log"><thead><tr><th scope="col">Trial</th><th scope="col">Switches Closed</th><th scope="col">Bulbs Lit</th><th scope="col">Total R (ohms)</th><th scope="col">Current I (A)</th></tr></thead><tbody>');
      ['1. All open', '2. One closed', '3. All closed'].forEach(function (lbl) {
        body.push('<tr><td>' + wsEsc(lbl) + '</td><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td></tr>');
      });
      body.push('</tbody></table>');
      keyEntries.push('All switches closed reference: Total R = ' + solved.totalResistance + ' ohms, Total I = ' + solved.totalCurrent + ' A.');
      body.push('<ol class="ws-qs">');
      items.forEach(function (it, idx) {
        body.push('<li class="ws-q"><span class="ws-q-prompt">' + wsEsc(it.prompt || '') + '</span>');
        if (it.questionKind === 'mc' && Array.isArray(it.choices) && it.choices.length) {
          body.push(choicesHtml(it.choices));
        } else {
          body.push('<p class="ws-ans">Answer: ____________________' + (it.unit ? ' ' + wsEsc(it.unit) : '') + '</p>');
        }
        body.push('</li>');
        keyEntries.push('Item ' + (idx + 1) + ': ' + it.answer + (it.unit ? ' ' + it.unit : ''));
      });
      body.push('</ol>');
    } else if (prep.activity === 'stem_data_explorer') {
      var parsed = stem.parseCsvDataset(prep.datasetCsv);
      var stats = stem.computeDatasetStats(parsed.rows, 'ALL');
      var unit = prep.unit;
      body.push('<p class="ws-sub">' + wsEsc('Dataset: ' + prep.datasetTitle + (unit ? ' (' + unit + ')' : '')) + '</p>');
      if (parsed.rows.length) {
        body.push('<table class="ws-table" aria-label="Dataset values table"><thead><tr><th scope="col">Label</th><th scope="col">Group</th><th scope="col">' + wsEsc('Value' + (unit ? ' (' + unit + ')' : '')) + '</th></tr></thead><tbody>');
        parsed.rows.slice(0, 24).forEach(function (r) {
          body.push('<tr><td>' + wsEsc(r.label || '') + '</td><td>' + wsEsc(r.group || '') + '</td><td>' + wsEsc(r.value) + '</td></tr>');
        });
        body.push('</tbody></table>');
      }
      body.push('<p class="ws-sub">Summary Statistics Workspace</p><div class="ws-stats">');
      ['Count: ______', 'Min: ______', 'Max: ______', 'Range: ______', 'Median: ______', 'Mean: ______'].forEach(function (lbl) {
        body.push('<div class="ws-stat">' + wsEsc(lbl) + '</div>');
      });
      body.push('</div>');
      keyEntries.push('Dataset stats (all rows): Count ' + stats.count + ', Min ' + stats.min + ', Max ' + stats.max + ', Range ' + stats.range + ', Median ' + stats.median + ', Mean ' + stats.mean + '.');
      body.push('<ol class="ws-qs">');
      items.forEach(function (it, idx) {
        body.push('<li class="ws-q"><span class="ws-q-prompt">' + wsEsc(it.prompt || '') + '</span>');
        if (it.questionKind === 'mc' && Array.isArray(it.choices) && it.choices.length) {
          body.push(choicesHtml(it.choices));
        } else {
          body.push('<p class="ws-ans">Answer: ____________________' + (it.unit ? ' ' + wsEsc(it.unit) : '') + '</p>');
        }
        body.push('</li>');
        keyEntries.push('Item ' + (idx + 1) + ': ' + it.answer + (it.unit ? ' ' + it.unit : ''));
      });
      body.push('</ol>');
    } else if (prep.activity === 'stem_forces_lever') {
      if (!opts.isCheck) {
        body.push('<div class="ws-spec">Simple Machines Reference: Lever Balance =&gt; Left Force x Left Distance = Right Force x Right Distance | Inclined Plane IMA = Ramp Length / Ramp Height | Effort Force = Load / IMA.</div>');
      }
      body.push('<p class="ws-sub">Forces &amp; Simple Machines Trial Log</p>');
      body.push('<table class="ws-table" aria-label="Forces and simple machines trial log"><thead><tr><th scope="col">Task</th><th scope="col">Setup</th><th scope="col">Torque or IMA</th><th scope="col">Balanced / Effort</th></tr></thead><tbody>');
      items.forEach(function (it, idx) {
        var setup = it.machineMode === 'ramp'
          ? ('Ramp (Load: ' + (it.loadForce || 24) + ' N)')
          : ('Lever (Left: ' + (it.leftMass || 6) + ' at notch ' + (it.leftDist || 2) + ')');
        body.push('<tr><td>' + wsEsc((idx + 1) + '.') + '</td><td>' + wsEsc(setup) + '</td><td>&nbsp;</td><td>&nbsp;</td></tr>');
      });
      body.push('</tbody></table>');
      body.push('<ol class="ws-qs">');
      items.forEach(function (it, idx) {
        body.push('<li class="ws-q"><span class="ws-q-prompt">' + wsEsc(it.prompt || '') + '</span>');
        if (it.machineMode === 'ramp' && it.questionKind === 'mc' && Array.isArray(it.choices) && it.choices.length) {
          body.push(choicesHtml(it.choices));
          keyEntries.push('Task ' + (idx + 1) + ': ' + it.answer);
        } else if (it.machineMode === 'ramp') {
          body.push('<p class="ws-ans">Answer: ____________________' + (it.unit ? ' ' + wsEsc(it.unit) : '') + '</p>');
          keyEntries.push('Task ' + (idx + 1) + ': ' + it.answer + (it.unit ? ' ' + it.unit : ''));
        } else {
          var lt = (Number(it.leftMass) || 6) * (Number(it.leftDist) || 2);
          body.push('<p class="ws-ans">Right Weight: ________ &nbsp; Right Notch: ________ &nbsp; Balanced Torque: ________</p>');
          keyEntries.push('Task ' + (idx + 1) + ' (Lever): Match torque ' + lt + ' (Left ' + (it.leftMass || 6) + ' x ' + (it.leftDist || 2) + ' = ' + lt + ')');
        }
        body.push('</li>');
      });
      body.push('</ol>');
    } else {
      var hasTiles = items.some(function (it) { return it.geoMode === 'tiles'; });
      var hasAngle = items.some(function (it) { return it.geoMode === 'angle'; });
      if (hasAngle && !opts.isCheck) {
        body.push('<div class="ws-spec">Angle Reference: Acute (&lt; 90 deg) | Right (= 90 deg) | Obtuse (91 to 179 deg) | Straight (= 180 deg).</div>');
      }
      if (hasTiles) {
        body.push('<p class="ws-sub">Unit-Square Workspace Grid (6 by 5; each square = 1 sq unit)</p><div class="ws-grid" aria-hidden="true">');
        for (var ci = 0; ci < 30; ci++) body.push('<div class="ws-cell"></div>');
        body.push('</div>');
      }
      function buildAngleSvgString(degRaw) {
        var d = Math.max(5, Math.min(180, Math.round(Number(degRaw) || 45)));
        var rad = (d * Math.PI) / 180;
        var vx = 90, vy = 92, len = 66, rArc = 22;
        var rx = (vx + len * Math.cos(rad)).toFixed(1);
        var ry = (vy - len * Math.sin(rad)).toFixed(1);
        var ax = (vx + rArc * Math.cos(rad)).toFixed(1);
        var ay = (vy - rArc * Math.sin(rad)).toFixed(1);
        var svgNs = ['http:', '', 'www.w3' + '.org', '2000', 'svg'].join('/');
        return '<svg xmlns="' + svgNs + '" viewBox="0 0 180 110" width="160" height="98" class="ws-angle-svg" role="img" focusable="false" aria-label="Angle diagram with horizontal base ray and dashed vertical 90-degree reference corner.">'
          + '<rect x="1" y="1" width="178" height="108" rx="6" fill="#ffffff" stroke="#808080" stroke-width="1"/>'
          + '<line x1="' + vx + '" y1="' + vy + '" x2="' + vx + '" y2="20" stroke="#808080" stroke-width="1.5" stroke-dasharray="4 3"/>'
          + '<rect x="' + vx + '" y="' + (vy - 10) + '" width="10" height="10" fill="none" stroke="#808080" stroke-width="1"/>'
          + '<line x1="' + vx + '" y1="' + vy + '" x2="' + (vx + len) + '" y2="' + vy + '" stroke="#000000" stroke-width="2.5" stroke-linecap="round"/>'
          + '<line x1="' + vx + '" y1="' + vy + '" x2="' + rx + '" y2="' + ry + '" stroke="#000000" stroke-width="2.5" stroke-linecap="round"/>'
          + '<path d="M ' + (vx + rArc) + ' ' + vy + ' A ' + rArc + ' ' + rArc + ' 0 0 0 ' + ax + ' ' + ay + '" fill="none" stroke="#000000" stroke-width="1.5"/>'
          + '<circle cx="' + vx + '" cy="' + vy + '" r="3.5" fill="#000000"/>'
          + '</svg>';
      }
      body.push('<ol class="ws-qs">');
      items.forEach(function (it, idx) {
        body.push('<li class="ws-q"><span class="ws-q-prompt">' + wsEsc(it.prompt || '') + '</span>');
        if (it.geoMode === 'angle' && it.targetType === 'classify_angle') {
          body.push('<div class="ws-angle-diagram">' + buildAngleSvgString(it.angleDeg) + '</div>');
          body.push(choicesHtml(it.printChoices || ANGLE_CLASS_CHOICES));
          keyEntries.push('Task ' + (idx + 1) + ': ' + (it.answer || stem.classifyAngleDeg(it.angleDeg)) + ' (' + it.angleDeg + ' deg)');
        } else if (it.geoMode === 'angle') {
          body.push('<p class="ws-ans">Sketch angle &amp; label measure: ________ degrees</p>');
          keyEntries.push('Task ' + (idx + 1) + ': Build ' + it.targetDeg + ' degrees (' + stem.classifyAngleDeg(it.targetDeg) + ')');
        } else {
          body.push('<p class="ws-ans">Dimensions / Sketch notes: ________________ &nbsp; Area: ______ sq units &nbsp; Perimeter: ______ units</p>');
          var parts = [];
          if (it.targetArea != null) parts.push('Area = ' + it.targetArea + ' sq units');
          if (it.targetPerimeter != null) parts.push('Perimeter = ' + it.targetPerimeter + ' units');
          keyEntries.push('Task ' + (idx + 1) + ' (' + (it.shape || 'grid') + '): ' + parts.join(', '));
        }
        body.push('</li>');
      });
      body.push('</ol>');
    }

    if (opts.selfReflection) {
      body.push('<aside class="ws-self-reflect" data-self-reflection="true" aria-label="Student self-reflection">'
        + '<p class="ws-self-reflect-head">How did this feel?</p>'
        + '<div class="ws-self-reflect-checks">'
        + '<span class="ws-check-item"><span class="ws-checkbox" aria-hidden="true"></span> Felt confident</span>'
        + '<span class="ws-check-item"><span class="ws-checkbox" aria-hidden="true"></span> Needed a little help</span>'
        + '<span class="ws-check-item"><span class="ws-checkbox" aria-hidden="true"></span> Want more practice</span>'
        + '</div>'
        + '<p class="ws-self-reflect-prompt">One thing I noticed or want to ask:</p>'
        + '<div class="ws-self-reflect-line" aria-label="writing line"></div>'
        + '</aside>');
    }
    if (opts.answerKey && keyEntries.length) {
      body.push('<section class="ws-key"><h2>Teacher Answer Key \u2014 ' + wsEsc(prep.title) + (opts.formBadge ? ' (' + wsEsc(opts.formBadge) + ')' : '') + '</h2>');
      body.push('<p class="ws-key-note">For the teacher \u2014 keep apart from the student copy.</p><ul class="ws-key-list">');
      keyEntries.forEach(function (line) { body.push('<li>' + wsEsc(line) + '</li>'); });
      body.push('</ul></section>');
    }
    body.push('</main>');

    return '<!doctype html>\n<html lang="en"' + (opts.cvdPalette ? ' data-cvd-palette="okabe-ito"' : '') + '>\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n'
      + '<meta http-equiv="Content-Security-Policy" content="' + WS_CSP + '">\n'
      + '<meta name="referrer" content="no-referrer">\n'
      + '<title>' + wsEsc(prep.title) + (opts.formBadge ? ' (' + wsEsc(opts.formBadge) + ')' : '') + '</title>\n'
      + '<style>\n' + css + '\n</style>\n</head>\n<body>\n' + body.join('\n') + '\n</body>\n</html>\n';
  }

  var lazyScriptPromises = Object.create(null);
  function loadLocalScript(file, attr, isReady) {
    if (isReady()) return Promise.resolve(true);
    if (lazyScriptPromises[file]) return lazyScriptPromises[file];
    if (!document || typeof document.createElement !== 'function') return Promise.resolve(false);
    lazyScriptPromises[file] = new Promise(function (resolve) {
      var settled = false;
      var sc = null;
      var timer = 0;
      var finish = function () {
        if (settled) return;
        settled = true;
        if (timer && typeof window.clearTimeout === 'function') { window.clearTimeout(timer); timer = 0; }
        var ok = !!isReady();
        if (!ok) {
          delete lazyScriptPromises[file];
          try { if (sc && sc.parentNode) sc.parentNode.removeChild(sc); } catch (_) {}
        }
        resolve(ok);
      };
      try {
        var existing = document.querySelector && document.querySelector('script[' + attr + '="1"]');
        if (existing) {
          sc = existing;
          existing.addEventListener('load', finish);
          existing.addEventListener('error', finish);
          if (typeof window.setTimeout === 'function') timer = window.setTimeout(finish, 4000);
          return;
        }
        sc = document.createElement('script');
        sc.setAttribute('src', file);
        sc.async = true;
        sc.setAttribute(attr, '1');
        sc.onload = finish;
        sc.onerror = finish;
        (document.head || document.documentElement || document.body).appendChild(sc);
        if (typeof window.setTimeout === 'function') timer = window.setTimeout(finish, 12000);
      } catch (_) {
        if (timer && typeof window.clearTimeout === 'function') { window.clearTimeout(timer); timer = 0; }
        delete lazyScriptPromises[file];
        resolve(false);
      }
    });
    return lazyScriptPromises[file];
  }

  var readAloudLoadTried = false;
  function ensureReadAloudClips() {
    var hasClips = function () {
      return !!(window.AlloPacketReadAloudClips && window.AlloPacketReadAloudClips.stem_lab);
    };
    if (hasClips()) return Promise.resolve(true);
    if (typeof navigator !== 'undefined' && /jsdom/i.test(String(navigator.userAgent || ''))) {
      return Promise.resolve(false);
    }
    return loadLocalScript('packets_read_aloud_stem_lab.js', 'data-allo-ra-stem', hasClips);
  }

  function ensureDocxTools() {
    var hasZip = function () {
      return !!(window.AlloPacketZip && typeof window.AlloPacketZip.create === 'function');
    };
    var hasDocx = function () {
      return !!(window.AlloPacketDocx
        && (typeof window.AlloPacketDocx.buildGeneralHandoutDocx === 'function'
          || typeof window.AlloPacketDocx.buildCerLabReportDocx === 'function')
        && typeof window.AlloPacketDocx.downloadDocx === 'function');
    };
    return loadLocalScript('packets_zip.js', 'data-allo-zip', hasZip).then(function (zipOk) {
      if (!zipOk) return null;
      return loadLocalScript('packets_docx.js', 'data-allo-docx', hasDocx).then(function (docxOk) {
        return docxOk ? window.AlloPacketDocx : null;
      });
    });
  }

  function buildStemDocxOptions(cfg, overrides) {
    var opts = getStemPrintOpts(cfg, overrides);
    var mode = (cfg && cfg.mode) || (state && state.mode) || 'practice';
    var isCheck = mode === 'probe' || mode === 'check';
    var gloss = isCheck ? null : ((cfg && cfg.bilingualGlossary) || parseGlossaryText(state && state.glossaryText));
    return {
      zip: window.AlloPacketZip,
      mode: mode,
      fontFamily: opts.font.docx,
      pageSize: opts.pageSize,
      bilingualLang: opts.bilingualLang,
      bilingual: opts.bilingual,
      bilingualGlossary: gloss && Object.keys(gloss).length ? gloss : undefined,
      selfReflection: opts.selfReflection
    };
  }

  function buildStemDocxPayload(cfg, overrides) {
    var activeCfg = cfg || builtCfg || (state ? buildLabConfig() : null);
    if (!activeCfg) return null;
    var opts = getStemPrintOpts(activeCfg, overrides);
    var prep = prepareStemPrintData(activeCfg, opts);
    if (!prep) return null;
    var items = prep.items;
    var sections = [];
    var keyEntries = [];

    if (opts.bilingualPacks.length) {
      sections.push({
        heading: 'Home-Language Directions',
        type: 'boxes',
        columns: 1,
        items: opts.bilingualPacks.map(function (p) {
          return { title: p.directionsHeading, detail: p.directionsText };
        }),
      });
    }
    var stemDocxMode = (activeCfg && activeCfg.mode) || (state && state.mode) || 'practice';
    var stemIsCheckDocx = stemDocxMode === 'probe' || stemDocxMode === 'check';
    var stemExRows = (!stemIsCheckDocx && window.AlloPacketHandoff && typeof window.AlloPacketHandoff.normalizePaperWorkedExamples === 'function')
      ? window.AlloPacketHandoff.normalizePaperWorkedExamples((items || []).map(function (it, i) {
        return { label: it.word || ('Item ' + (i + 1)), text: it.workedExample };
      }), { mode: stemDocxMode, max: 3 })
      : [];

    if (prep.activity === 'stem_circuit') {
      var first = prep.rawFirst || items[0] || {};
      var topo = first.topology === 'parallel' ? 'Parallel' : 'Series';
      var volts = Number(first.voltage) || Number(state.circuit.voltage) || 6;
      var bulbs = Array.isArray(first.bulbs) ? first.bulbs : [];
      var r1 = bulbs[0] ? bulbs[0].resistance : (Number(state.circuit.r1) || 3);
      var r2 = bulbs[1] ? bulbs[1].resistance : (Number(state.circuit.r2) || 3);
      var solved = stem.solveCircuit({
        topology: topo.toLowerCase(),
        voltage: volts,
        switches: [],
        bulbs: [{ id: 'b1', resistance: r1, branch: 0 }, { id: 'b2', resistance: r2, branch: topo === 'Parallel' ? 1 : 0 }],
      });

      sections.push({
        heading: stemIsCheckDocx ? 'Circuit Setup' : 'Circuit Setup & Formulas',
        type: 'boxes',
        columns: 1,
        items: [{
          title: topo + ' Circuit (' + volts + ' V Battery)',
          detail: 'Bulb 1: ' + r1 + ' ohms | Bulb 2: ' + r2 + ' ohms' + (stemIsCheckDocx ? '.' : ' | Formulas: I = V / R; Series R = R1 + R2; Parallel 1/R = 1/R1 + 1/R2.'),
        }],
      });
      sections.push({
        heading: 'Circuit Trial Observation Log',
        directions: 'Predict, test each switch configuration, and record your observations.',
        type: 'table',
        columns: ['Trial', 'Switches Closed', 'Bulbs Lit', 'Total R (ohms)', 'Current I (A)'],
        rows: [
          ['1. All open', '', '', '', ''],
          ['2. One closed', '', '', '', ''],
          ['3. All closed', '', '', '', ''],
        ],
      });
      keyEntries.push('All switches closed reference: Total R = ' + solved.totalResistance + ' ohms, Total I = ' + solved.totalCurrent + ' A.');

      if (items.length) {
        sections.push({
          heading: 'Observation Questions',
          type: 'questions',
          items: items.map(function (it, idx) {
            keyEntries.push('Item ' + (idx + 1) + ': ' + it.answer + (it.unit ? ' ' + it.unit : ''));
            return {
              prompt: (it.prompt || '') + (it.questionKind !== 'mc' && it.unit ? ' (unit: ' + it.unit + ')' : ''),
              choices: it.questionKind === 'mc' && Array.isArray(it.choices) && it.choices.length ? it.choices.slice() : undefined,
              writeLines: 2,
            };
          }),
        });
      }
    } else if (prep.activity === 'stem_data_explorer') {
      var parsed = stem.parseCsvDataset(prep.datasetCsv);
      var stats = stem.computeDatasetStats(parsed.rows, 'ALL');
      var unit = prep.unit;

      if (parsed.rows.length) {
        sections.push({
          heading: 'Dataset: ' + prep.datasetTitle + (unit ? ' (' + unit + ')' : ''),
          type: 'table',
          columns: ['Label', 'Group', 'Value' + (unit ? ' (' + unit + ')' : '')],
          rows: parsed.rows.slice(0, 24).map(function (r) {
            return [String(r.label || ''), String(r.group || ''), String(r.value)];
          }),
        });
      }
      sections.push({
        heading: 'Summary Statistics Workspace',
        directions: 'Compute each statistic from the dataset above.',
        type: 'table',
        columns: ['Count', 'Min', 'Max', 'Range', 'Median', 'Mean'],
        rows: [['', '', '', '', '', '']],
      });
      keyEntries.push('Dataset stats (all rows): Count ' + stats.count + ', Min ' + stats.min + ', Max ' + stats.max + ', Range ' + stats.range + ', Median ' + stats.median + ', Mean ' + stats.mean + '.');

      if (items.length) {
        sections.push({
          heading: 'Evidence Questions',
          type: 'questions',
          items: items.map(function (it, idx) {
            keyEntries.push('Item ' + (idx + 1) + ': ' + it.answer + (it.unit ? ' ' + it.unit : ''));
            return {
              prompt: (it.prompt || '') + (it.questionKind !== 'mc' && it.unit ? ' (unit: ' + it.unit + ')' : ''),
              choices: it.questionKind === 'mc' && Array.isArray(it.choices) && it.choices.length ? it.choices.slice() : undefined,
              writeLines: 2,
            };
          }),
        });
      }
    } else if (prep.activity === 'stem_forces_lever') {
      if (!stemIsCheckDocx) {
        sections.push({
          heading: 'Simple Machines Formulas',
          type: 'boxes',
          columns: 1,
          items: [{
            title: 'Balanced Forces & Mechanical Advantage',
            detail: 'Lever Torque = Force x Distance (Balanced when Left Torque = Right Torque) | Inclined Plane IMA = Ramp Length / Ramp Height | Effort Force = Load / IMA.',
          }],
        });
      }
      sections.push({
        heading: 'Forces & Machines Trial Log',
        type: 'table',
        columns: ['Task', 'Setup', 'Torque or IMA', 'Balanced / Effort'],
        rows: items.map(function (it, idx) {
          return [
            String(idx + 1) + '.',
            it.machineMode === 'ramp' ? ('Ramp (Load: ' + (it.loadForce || 24) + ' N)') : ('Lever (Left: ' + (it.leftMass || 6) + ' at notch ' + (it.leftDist || 2) + ')'),
            '',
            '',
          ];
        }),
      });
      if (items.length) {
        sections.push({
          heading: 'Forces & Simple Machines Tasks',
          type: 'questions',
          items: items.map(function (it, idx) {
            if (it.machineMode === 'ramp' && it.questionKind === 'mc' && Array.isArray(it.choices) && it.choices.length) {
              keyEntries.push('Task ' + (idx + 1) + ': ' + it.answer);
              return { prompt: it.prompt || '', choices: it.choices.slice(), writeLines: 1 };
            }
            if (it.machineMode === 'ramp') {
              keyEntries.push('Task ' + (idx + 1) + ': ' + it.answer + (it.unit ? ' ' + it.unit : ''));
              return { prompt: (it.prompt || '') + (it.unit ? ' (unit: ' + it.unit + ')' : ''), writeLines: 2 };
            }
            var lt = (Number(it.leftMass) || 6) * (Number(it.leftDist) || 2);
            keyEntries.push('Task ' + (idx + 1) + ' (Lever): Match torque ' + lt + ' (Left ' + (it.leftMass || 6) + ' x ' + (it.leftDist || 2) + ' = ' + lt + ')');
            return { prompt: (it.prompt || '') + ' (Record Right Weight, Right Notch, and Torque)', writeLines: 2 };
          }),
        });
      }
    } else {
      var hasTiles = items.some(function (it) { return it.geoMode === 'tiles'; });
      var hasAngle = items.some(function (it) { return it.geoMode === 'angle'; });

      if (hasAngle && !stemIsCheckDocx) {
        sections.push({
          heading: 'Angle Reference',
          type: 'boxes',
          columns: 1,
          items: [{ title: 'Angle Types', detail: 'Acute (< 90 deg) | Right (= 90 deg) | Obtuse (91 to 179 deg) | Straight (= 180 deg).' }],
        });
      }
      if (hasTiles) {
        sections.push({
          heading: 'Unit-Square Workspace Grid (6 by 5; each square = 1 sq unit)',
          type: 'table',
          columns: ['1', '2', '3', '4', '5', '6'],
          rows: [
            ['', '', '', '', '', ''],
            ['', '', '', '', '', ''],
            ['', '', '', '', '', ''],
            ['', '', '', '', '', ''],
            ['', '', '', '', '', ''],
          ],
        });
      }
      if (items.length) {
        sections.push({
          heading: 'Geometry Tasks',
          type: 'questions',
          items: items.map(function (it, idx) {
            if (it.geoMode === 'angle' && it.targetType === 'classify_angle') {
              var ad = Math.max(5, Math.min(180, Math.round(Number(it.angleDeg) || 45)));
              var arad = (ad * Math.PI) / 180;
              var avx = 90, avy = 92, alen = 66, arArc = 22;
              var arx = (avx + alen * Math.cos(arad)).toFixed(1);
              var ary = (avy - alen * Math.sin(arad)).toFixed(1);
              var aax = (avx + arArc * Math.cos(arad)).toFixed(1);
              var aay = (avy - arArc * Math.sin(arad)).toFixed(1);
              var svgNs = ['http:', '', 'www.w3' + '.org', '2000', 'svg'].join('/');
              var angDesc = ad === 180
                ? 'Base ray points toward 3 o\u2019clock; upper ray points toward 9 o\u2019clock in a flat line opposite the base ray.'
                : ad === 90
                  ? 'Base ray points toward 3 o\u2019clock; upper ray points directly upward (12 o\u2019clock) aligned with the dashed 90-degree reference corner.'
                  : ad < 90
                    ? 'Base ray points toward 3 o\u2019clock; upper ray tilts upward toward 1\u20132 o\u2019clock, narrower than the dashed vertical 90-degree reference corner.'
                    : 'Base ray points toward 3 o\u2019clock; upper ray tilts upward toward 10\u201311 o\u2019clock, wider than the dashed vertical 90-degree reference corner.';
              var angSvg = '<svg xmlns="' + svgNs + '" viewBox="0 0 180 110" width="180" height="110" role="img" focusable="false" aria-label="' + escHtml(angDesc) + '">'
                + '<rect x="1" y="1" width="178" height="108" rx="6" fill="#ffffff" stroke="#808080" stroke-width="1"/>'
                + '<line x1="' + avx + '" y1="' + avy + '" x2="' + avx + '" y2="20" stroke="#808080" stroke-width="1.5" stroke-dasharray="4 3"/>'
                + '<rect x="' + avx + '" y="' + (avy - 10) + '" width="10" height="10" fill="none" stroke="#808080" stroke-width="1"/>'
                + '<line x1="' + avx + '" y1="' + avy + '" x2="' + (avx + alen) + '" y2="' + avy + '" stroke="#000000" stroke-width="2.5" stroke-linecap="round"/>'
                + '<line x1="' + avx + '" y1="' + avy + '" x2="' + arx + '" y2="' + ary + '" stroke="#000000" stroke-width="2.5" stroke-linecap="round"/>'
                + '<path d="M ' + (avx + arArc) + ' ' + avy + ' A ' + arArc + ' ' + arArc + ' 0 0 0 ' + aax + ' ' + aay + '" fill="none" stroke="#000000" stroke-width="1.5"/>'
                + '<circle cx="' + avx + '" cy="' + avy + '" r="3.5" fill="#000000"/>'
                + '</svg>';
              keyEntries.push('Task ' + (idx + 1) + ': ' + (it.answer || stem.classifyAngleDeg(it.angleDeg)) + ' (' + it.angleDeg + ' deg)');
              return {
                prompt: (it.prompt || '') + ' [' + angDesc + ']',
                imgUri: 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(angSvg),
                choices: (it.printChoices || ANGLE_CLASS_CHOICES).slice(),
              };
            }
            if (it.geoMode === 'angle') {
              keyEntries.push('Task ' + (idx + 1) + ': Build ' + it.targetDeg + ' degrees (' + stem.classifyAngleDeg(it.targetDeg) + ')');
              return { prompt: (it.prompt || '') + ' (Sketch angle & label measure in degrees)', writeLines: 2 };
            }
            var parts = [];
            if (it.targetArea != null) parts.push('Area = ' + it.targetArea + ' sq units');
            if (it.targetPerimeter != null) parts.push('Perimeter = ' + it.targetPerimeter + ' units');
            keyEntries.push('Task ' + (idx + 1) + ' (' + (it.shape || 'grid') + '): ' + parts.join(', '));
            return { prompt: (it.prompt || '') + ' (Record dimensions, Area, and Perimeter)', writeLines: 2 };
          }),
        });
      }
    }

    if (!sections.length) return null;
    var stDocxMode = stemDocxMode;
    var stDocxLangs = (cfg && Array.isArray(cfg.homeLanguages) && cfg.homeLanguages.length)
      ? cfg.homeLanguages.slice()
      : (Array.isArray(state && state.homeLanguages) ? state.homeLanguages.slice() : []);
    var stDocxGloss = stemIsCheckDocx ? {} : ((cfg && cfg.bilingualGlossary && typeof cfg.bilingualGlossary === 'object') ? cfg.bilingualGlossary : parseGlossaryText(state && state.glossaryText));
    var subBase = stem.ADAPTERS[prep.activity] ? stem.ADAPTERS[prep.activity].title : 'STEM Lab';
    return {
      title: prep.title,
      subtitle: opts.formBadge ? (subBase + ' \u2014 ' + opts.formBadge) : subBase,
      kind: prep.activity || 'stem-lab',
      mode: stDocxMode,
      fontFamily: opts.font.docx,
      pageSize: opts.pageSize,
      bilingualLang: opts.bilingualLang,
      homeLanguages: stDocxLangs,
      bilingualGlossary: Object.keys(stDocxGloss).length ? stDocxGloss : undefined,
      workedExamples: stemExRows.length ? stemExRows : undefined,
      bilingual: opts.bilingual,
      sections: sections,
      answerKey: keyEntries.length ? [{ heading: 'Lab Answers' + (opts.formBadge ? ' (' + opts.formBadge + ')' : ''), lines: keyEntries }] : [],
      answerKeyOn: opts.answerKey,
      selfReflection: opts.selfReflection,
    };
  }

  function downloadStemWorksheetHtml() {
    if (!built || !builtCfg) buildNow();
    if (!builtCfg) {
      announce('Build a STEM lab first to download a printable worksheet.');
      return false;
    }
    var html = buildPrintableStemHtml(builtCfg);
    if (!html) return false;
    var slugBase = (built && built.plain ? built.plain.replace(/\.html$/i, '') : 'stem-lab');
    var fname = slugBase + '-worksheet.html';
    downloadBlob(new Blob([html], { type: 'text/html;charset=utf-8' }), fname);
    announce('Downloaded ' + fname + '.');
    return true;
  }

  function downloadStemDocx() {
    if (!built || !builtCfg) buildNow();
    var payload = buildStemDocxPayload(builtCfg);
    if (!payload) {
      announce('Build a STEM lab first to download a Word handout.');
      return Promise.resolve(false);
    }
    var btn = $('download-docx');
    if (btn) btn.disabled = true;
    announce('Preparing Word lab handout (.docx)...');
    return ensureDocxTools().then(function (docxLib) {
      if (!docxLib || !window.AlloPacketZip) {
        announce('Could not load the Word lab handout builder. Load the page again.');
        return false;
      }
      var prepP = typeof docxLib.prepareImagesAsync === 'function' ? docxLib.prepareImagesAsync(payload) : Promise.resolve(payload);
      return prepP.then(function (readyPayload) {
        var res = docxLib.buildGeneralHandoutDocx(readyPayload || payload, buildStemDocxOptions(builtCfg));
        if (docxLib.downloadDocx(res, window, document)) {
          announce('Downloaded ' + res.filename + '.');
          return true;
        }
        announce('This browser could not save the Word file.');
        return false;
      });
    }).catch(function () {
      announce('Could not create the Word lab handout.');
      return false;
    }).then(function (ok) {
      if (btn) btn.disabled = false;
      return ok;
    });
  }

  function downloadStemDiScript() {
    if (!built || !builtCfg) buildNow();
    if (!builtCfg) return false;
    var mode = (builtCfg && builtCfg.mode) || (state && state.mode) || 'practice';
    if (mode === 'probe' || mode === 'check') {
      announce('Teacher DI scripts are available in Practice mode only.');
      return false;
    }
    if (!window.AlloPacketHandoff || typeof window.AlloPacketHandoff.buildStemMathDiScriptHtml !== 'function') {
      announce('Teacher DI script builder did not load.');
      return false;
    }
    var html = window.AlloPacketHandoff.buildStemMathDiScriptHtml(builtCfg);
    if (!html) return false;
    var slugBase = (built && built.plain ? built.plain.replace(/\.html$/i, '') : 'stem-lab');
    var fname = slugBase + '-teacher-di-script.html';
    downloadBlob(new Blob([html], { type: 'text/html;charset=utf-8' }), fname);
    announce('Downloaded ' + fname + '.');
    return true;
  }

  function downloadStemClassroomBundle() {
    if (!built || !builtCfg || builtCfg.allowReadAloudInCheck !== readAloudForBuild()) buildNow();
    if (!built || !built.html || !builtCfg) {
      announce('Build a STEM lab first to download a classroom bundle.');
      return Promise.resolve(false);
    }
    if (!window.AlloPacketZip || typeof window.AlloPacketZip.create !== 'function') {
      announce('The zip helper did not load. Load the page again.');
      return Promise.resolve(false);
    }
    var btn = $('download-bundle');
    if (btn) btn.disabled = true;
    announce('Preparing classroom bundle (.zip)...');
    var finishBundle = function (docxEntry, cerDocxEntry) {
      try {
        var zip = window.AlloPacketZip.create();
        var enc = new TextEncoder();
        var studentHtml = buildPrintableStemHtml(builtCfg, { answerKey: false });
        var teacherHtml = buildPrintableStemHtml(builtCfg, { answerKey: true });
        var cerHtml = buildStemCerReportHtml(builtCfg);
        var sOpts = getStemPrintOpts(builtCfg);
        var bundleFiles = [
          { name: '01-Interactive-Packet.html', role: 'Student digital', note: 'Offline interactive STEM Lab packet (open in any browser)' },
          { name: '02-Worksheet-Student.html', role: 'Student paper', note: 'Printable lab recording sheet (no answer key)' },
          { name: '03-Worksheet-With-Key.html', role: 'Teacher only', note: 'Printable lab sheet with Teacher Answer Key' },
        ];
        zip.add('01-Interactive-Packet.html', enc.encode(built.html));
        zip.add('02-Worksheet-Student.html', enc.encode(studentHtml));
        zip.add('03-Worksheet-With-Key.html', enc.encode(teacherHtml));
        if (docxEntry && docxEntry.bytes) {
          zip.add(docxEntry.name, docxEntry.bytes);
          bundleFiles.push({ name: docxEntry.name, role: 'Editable Word', note: 'Editable Word lab recording sheet (.docx)' });
        }
        if (cerHtml) {
          zip.add('05-CER-Lab-Report.html', enc.encode(cerHtml));
          bundleFiles.push({ name: '05-CER-Lab-Report.html', role: 'Student paper', note: 'Printable Claim-Evidence-Reasoning (CER) Lab Report' });
        }
        if (cerDocxEntry && cerDocxEntry.bytes) {
          zip.add(cerDocxEntry.name, cerDocxEntry.bytes);
          bundleFiles.push({ name: cerDocxEntry.name, role: 'Editable Word', note: 'Editable Word CER Lab Report (.docx)' });
        }
        var stemModeNow = (builtCfg && builtCfg.mode) || (state && state.mode) || 'practice';
        if (stemModeNow !== 'probe' && stemModeNow !== 'check' && window.AlloPacketHandoff && typeof window.AlloPacketHandoff.buildStemMathDiScriptHtml === 'function') {
          var stemDiHtml = window.AlloPacketHandoff.buildStemMathDiScriptHtml(builtCfg);
          if (stemDiHtml) {
            zip.add('07-Teacher-DI-Script.html', enc.encode(stemDiHtml));
            bundleFiles.push({ name: '07-Teacher-DI-Script.html', role: 'Teacher script', note: 'Printable Teacher Direct Instruction script (Practice mode)' });
          }
        }
        if (window.AlloPacketHandoff && typeof window.AlloPacketHandoff.buildBundleReadme === 'function') {
          zip.add('00-README.txt', enc.encode(window.AlloPacketHandoff.buildBundleReadme({
            title: (builtCfg && builtCfg.title) || (state && state.title) || 'Mini-STEM Lab',
            maker: 'Mini-STEM Interactive Labs Maker',
            mode: (builtCfg && builtCfg.mode) || (state && state.mode) || 'practice',
            fontFamily: sOpts && sOpts.font ? sOpts.font.docx : '',
            pageSize: sOpts ? sOpts.pageSize : 'letter',
            homeLanguages: (builtCfg && builtCfg.homeLanguages) || (state && state.homeLanguages),
            selfReflection: !!(sOpts && sOpts.selfReflection),
            stationMode: !!(state && state.stationMode),
            files: bundleFiles,
          })));
        }
        var parts = zip.finish();
        var slugBase = (built.plain ? built.plain.replace(/\.html$/i, '') : 'stem-lab');
        var zname = slugBase + '-classroom-bundle.zip';
        downloadBlob(new Blob(parts, { type: 'application/zip' }), zname);
        announce('Downloaded ' + zname + '.');
        return true;
      } catch (_) {
        announce('Could not create the classroom bundle.');
        return false;
      }
    };
    return ensureDocxTools().then(function (docxLib) {
      if (!docxLib) return finishBundle(null, null);
      var payload = buildStemDocxPayload(builtCfg);
      var docxOpts = Object.assign(buildStemDocxOptions(builtCfg), { filename: '04-Worksheet-Editable.docx' });
      var prepP = (payload && typeof docxLib.prepareImagesAsync === 'function')
        ? docxLib.prepareImagesAsync(payload)
        : Promise.resolve(payload);
      return prepP.then(function (readyPayload) {
        var docxRes = readyPayload ? docxLib.buildGeneralHandoutDocx(readyPayload, docxOpts) : null;
        var cerDocxRes = null;
        if (typeof docxLib.buildCerLabReportDocx === 'function') {
          var cerArgs = buildStemCerDocxArgs(builtCfg);
          if (cerArgs) {
            cerDocxRes = docxLib.buildCerLabReportDocx(cerArgs, {
              zip: window.AlloPacketZip,
              filename: '06-CER-Lab-Report.docx',
              fontFamily: cerArgs.fontFamily,
              pageSize: cerArgs.pageSize,
              bilingualLang: cerArgs.bilingualLang,
              selfReflection: cerArgs.selfReflection,
            });
          }
        }
        return finishBundle(
          docxRes ? { name: '04-Worksheet-Editable.docx', bytes: docxRes.bytes } : null,
          cerDocxRes && cerDocxRes.bytes ? { name: '06-CER-Lab-Report.docx', bytes: cerDocxRes.bytes } : null
        );
      });
    }).catch(function () {
      return finishBundle(null, null);
    }).then(function (ok) {
      if (btn) btn.disabled = false;
      return ok;
    });
  }

  function buildStemCerPayload(cfgOrOpts, overrides) {
    var hasDirectScenario = !!(cfgOrOpts && typeof cfgOrOpts === 'object'
      && (typeof cfgOrOpts.scenario === 'string' || (!Array.isArray(cfgOrOpts.items) && !cfgOrOpts.datasetCsv && (cfgOrOpts.title || cfgOrOpts.activity)))
      && overrides === undefined);
    var cfg = hasDirectScenario ? (builtCfg || (state ? buildLabConfig() : null)) : (cfgOrOpts || builtCfg || (state ? buildLabConfig() : null));
    var extra = hasDirectScenario ? cfgOrOpts : (overrides && typeof overrides === 'object' ? overrides : {});
    var opts = getStemPrintOpts(cfg, extra);
    var prep = cfg ? prepareStemPrintData(cfg, opts) : null;

    var activity = String(extra.activity || (prep && prep.activity) || (cfg && cfg.activity) || (state && state.activity) || 'stem_circuit');
    var activityLabel = (stem && stem.ADAPTERS && stem.ADAPTERS[activity] && stem.ADAPTERS[activity].title)
      ? stem.ADAPTERS[activity].title
      : (activity === 'stem_data_explorer' ? 'Data & Graph Explorer'
        : activity === 'stem_geometry_grid' ? 'Geometry Area, Perimeter & Angle Lab'
        : activity === 'stem_forces_lever' ? 'Forces & Simple Machines Lab'
        : 'Simple Circuit Lab');
    var title = String(extra.title != null ? extra.title : ((prep && prep.title) || (cfg && cfg.title) || (state && state.title) || activityLabel)).replace(/\s+/g, ' ').trim() || activityLabel;

    var scenario = typeof extra.scenario === 'string' && extra.scenario.trim() ? extra.scenario.trim() : '';
    var investigationQuestion = typeof extra.investigationQuestion === 'string' && extra.investigationQuestion.trim() ? extra.investigationQuestion.trim() : '';
    var dataColumns = [];
    var dataRows = [];
    var items = prep && Array.isArray(prep.items) ? prep.items : [];

    if (activity === 'stem_circuit') {
      var first = (prep && prep.rawFirst) || items[0] || {};
      var topo = first.topology === 'parallel' ? 'Parallel' : 'Series';
      var volts = Number(first.voltage) || (state && state.circuit ? Number(state.circuit.voltage) : 6) || 6;
      var bulbs = Array.isArray(first.bulbs) ? first.bulbs : [];
      var r1 = bulbs[0] ? bulbs[0].resistance : ((state && state.circuit ? Number(state.circuit.r1) : 3) || 3);
      var r2 = bulbs[1] ? bulbs[1].resistance : ((state && state.circuit ? Number(state.circuit.r2) : 3) || 3);
      if (!scenario) {
        scenario = topo + ' circuit (' + volts + ' V battery, Bulb 1: ' + r1 + ' ohms, Bulb 2: ' + r2 + ' ohms). Test switch positions and record resistance and current (I = V / R).';
      }
      if (!investigationQuestion) {
        investigationQuestion = (items[0] && items[0].prompt) || 'How do switch positions and circuit layout affect bulb brightness, total resistance, and current?';
      }
      dataColumns = ['Trial', 'Switches Closed', 'Bulbs Lit', 'Total R (ohms)', 'Current I (A)'];
      dataRows = [
        ['1. All open', '', '', '', ''],
        ['2. One closed', '', '', '', ''],
        ['3. All closed', '', '', '', ''],
        ['4. Extra trial', '', '', '', ''],
      ];
    } else if (activity === 'stem_data_explorer') {
      var csvRaw = (prep && prep.datasetCsv) || (state && state.data ? state.data.csvText : '') || '';
      var parsed = stem && typeof stem.parseCsvDataset === 'function' ? stem.parseCsvDataset(csvRaw) : { rows: [] };
      var unit = (prep && prep.unit) || (state && state.data ? state.data.unit : '') || '';
      var dsTitle = (prep && prep.datasetTitle) || title;
      if (!scenario) {
        scenario = 'Dataset: ' + dsTitle + (unit ? ' (' + unit + ')' : '') + (parsed.rows.length ? ' — ' + parsed.rows.length + ' observations' : '') + '. Compare groups, calculate summary statistics (min, max, range, median, mean), and cite data evidence.';
      }
      if (!investigationQuestion) {
        investigationQuestion = (items[0] && items[0].prompt) || 'What pattern or difference do the measurements show across groups in this dataset?';
      }
      dataColumns = ['Group / Condition', 'Count', 'Min / Max' + (unit ? ' (' + unit + ')' : ''), 'Median / Mean', 'Observation'];
      var seenGroups = Object.create(null);
      var groupNames = [];
      (parsed.rows || []).forEach(function (r) {
        var g = String((r && r.group) || '').trim();
        if (g && !seenGroups[g] && groupNames.length < 4) { seenGroups[g] = true; groupNames.push(g); }
      });
      if (groupNames.length) {
        groupNames.forEach(function (g) { dataRows.push([g, '', '', '', '']); });
      }
      while (dataRows.length < 4) dataRows.push(['', '', '', '', '']);
    } else if (activity === 'stem_forces_lever') {
      if (!scenario) {
        scenario = 'Balanced Forces & Simple Machines Lab \u2014 test lever torque (Force x Distance) around a center fulcrum and inclined plane ideal mechanical advantage (IMA = Length / Height, Effort = Load / IMA).';
      }
      if (!investigationQuestion) {
        investigationQuestion = (items[0] && items[0].prompt) || 'How do distance from a fulcrum and ramp length affect the effort force needed to move or balance a load?';
      }
      dataColumns = ['Trial / Machine', 'Setup (Mass/Notch or L/H)', 'Torque or IMA', 'Balance / Effort (N)', 'Observation'];
      dataRows = [
        ['1. Lever', '', '', '', ''],
        ['2. Lever', '', '', '', ''],
        ['3. Ramp', '', '', '', ''],
        ['4. Ramp', '', '', '', ''],
      ];
    } else {
      if (!scenario) {
        scenario = activityLabel + ' — explore unit-square area, orthogonal perimeter, shape dimensions, and angle measures to test geometric relationships.';
      }
      if (!investigationQuestion) {
        investigationQuestion = (items[0] && items[0].prompt) || 'How do dimensions, side lengths, or angle measures change area, perimeter, or angle classification?';
      }
      dataColumns = ['Task / Shape', 'Dimensions or Angle', 'Area (sq units)', 'Perimeter (units)', 'Observation'];
      dataRows = [
        ['1.', '', '', '', ''],
        ['2.', '', '', '', ''],
        ['3.', '', '', '', ''],
        ['4.', '', '', '', ''],
      ];
    }

    var cerMode = String(extra.mode || (cfg && cfg.mode) || (state && state.mode) || 'practice');
    var cerIsCheck = cerMode === 'probe' || cerMode === 'check';
    var cerLangs = (Array.isArray(extra.homeLanguages) && extra.homeLanguages.length)
      ? extra.homeLanguages.slice()
      : ((cfg && Array.isArray(cfg.homeLanguages) && cfg.homeLanguages.length)
        ? cfg.homeLanguages.slice()
        : (Array.isArray(state && state.homeLanguages) ? state.homeLanguages.slice() : []));
    var cerGloss = cerIsCheck
      ? {}
      : ((extra.bilingualGlossary && typeof extra.bilingualGlossary === 'object' && !Array.isArray(extra.bilingualGlossary))
        ? extra.bilingualGlossary
        : ((cfg && cfg.bilingualGlossary) || parseGlossaryText(state && state.glossaryText)));
    var cerExamples = [];
    if (!cerIsCheck) {
      if (Array.isArray(extra.workedExamples) && extra.workedExamples.length) {
        extra.workedExamples.slice(0, 2).forEach(function (ex) {
          if (ex && typeof ex === 'object' && typeof ex.text === 'string' && ex.text.trim()) {
            cerExamples.push({ label: ex.label || 'CER Model Example', text: ex.text.trim() });
          } else if (typeof ex === 'string' && ex.trim()) {
            cerExamples.push({ label: 'CER Model Example', text: ex.trim() });
          }
        });
      }
      if (!cerExamples.length) {
        var rawCerItems = (cfg && Array.isArray(cfg.items)) ? cfg.items : items;
        (rawCerItems || []).forEach(function (it, idx) {
          if (it && typeof it.workedExample === 'string' && it.workedExample.trim() && cerExamples.length < 2) {
            cerExamples.push({ label: it.word || ('Lab Step ' + (idx + 1)), text: it.workedExample.trim() });
          }
        });
      }
      if (!cerExamples.length) {
        var fallbackCerText = activity === 'stem_data_explorer'
          ? 'Claim: Plants in sunny spots grew taller. Evidence: Sunny plants averaged 14 cm compared with 8 cm in shade (a 6 cm difference). Reasoning: Sunlight provides energy for photosynthesis, supporting faster growth.'
          : activity === 'stem_forces_lever'
            ? 'Claim: Moving a weight farther from the fulcrum increases torque. Evidence: 4 units at notch 3 balanced 6 units at notch 2 (both equal 12). Reasoning: Lever torque equals Force x Distance.'
            : activity === 'stem_geometry_grid'
              ? 'Claim: Two rectangles with the same area can have different perimeters. Evidence: A 3 x 4 rectangle has area 12 and perimeter 14, while a 2 x 6 rectangle has area 12 and perimeter 16. Reasoning: Perimeter sums outer edges, which changes with shape proportions.'
              : 'Claim: Adding a second bulb in series lowers current. Evidence: Current dropped from 2.0 A to 1.0 A. Reasoning: Total resistance doubled (R1 + R2), so I = V / R was cut in half.';
        cerExamples.push({ label: 'CER Model Example', text: fallbackCerText });
      }
    }

    return {
      title: title,
      activity: activity,
      activityLabel: activityLabel,
      mode: cerMode,
      isCheck: cerIsCheck,
      scenario: scenario,
      investigationQuestion: investigationQuestion,
      dataColumns: dataColumns,
      dataRows: dataRows,
      fontFamily: opts.font.docx,
      fontId: opts.fontId,
      fontCss: opts.font.css,
      pageSize: opts.pageSize,
      bilingualLang: opts.bilingualLang,
      homeLanguages: cerLangs,
      bilingual: opts.bilingual,
      bilingualPacks: opts.bilingualPacks,
      bilingualGlossary: cerGloss && Object.keys(cerGloss).length ? cerGloss : undefined,
      workedExamples: cerExamples.length ? cerExamples : undefined,
      selfReflection: cerIsCheck ? false : (extra.selfReflection !== undefined ? !!extra.selfReflection : !!opts.selfReflection),
      cvdPalette: extra.cvdPalette !== undefined ? !!extra.cvdPalette : !!opts.cvdPalette,
    };
  }

  function buildStemCerDocxArgs(cfgOrOpts, overrides) {
    var cerPayload = buildStemCerPayload(cfgOrOpts, overrides);
    if (!cerPayload) return null;
    return {
      title: cerPayload.title,
      activity: cerPayload.activity,
      mode: cerPayload.mode,
      scenario: cerPayload.scenario,
      fontFamily: cerPayload.fontFamily,
      pageSize: cerPayload.pageSize,
      bilingualLang: cerPayload.bilingualLang,
      homeLanguages: cerPayload.homeLanguages,
      bilingualGlossary: cerPayload.bilingualGlossary,
      workedExamples: cerPayload.workedExamples,
      selfReflection: cerPayload.selfReflection,
    };
  }

  function buildStemCerReportHtml(cfgOrOpts, overrides) {
    var p = buildStemCerPayload(cfgOrOpts, overrides);
    if (!p) return '';
    var pageRule = '@page { size: ' + (p.pageSize === 'a4' ? 'A4' : 'letter') + '; margin: 12mm; }';
    var extraSpacing = p.fontId === 'opendyslexic'
      ? 'letter-spacing: 0.03em; word-spacing: 0.1em; line-height: 1.55;'
      : 'line-height: 1.48;';

    var css = [
      pageRule,
      ':root { color-scheme: light; print-color-adjust: exact; -webkit-print-color-adjust: exact; }',
      '* { box-sizing: border-box; }',
      'body { margin: 0 auto; max-width: 780px; padding: 14px 18px; font-family: ' + p.fontCss + '; font-size: 14px; ' + extraSpacing + ' color: #000000; background: #ffffff; }',
      '.cer-head { border-bottom: 2px solid #000000; padding-bottom: 10px; margin-bottom: 12px; }',
      '.cer-kicker { margin: 0 0 2px; font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #000000; }',
      '.cer-title { margin: 0 0 8px; font-size: 20px; font-weight: 700; color: #000000; }',
      '.cer-meta { display: flex; flex-wrap: wrap; gap: 8px 24px; font-size: 13px; font-weight: 700; }',
      '.cer-meta-field { display: inline-flex; align-items: baseline; gap: 8px; flex: 1 1 200px; }',
      '.cer-meta-line { flex: 1 1 auto; border-bottom: 1.5px solid #000000; min-width: 100px; height: 15px; }',
      '.ws-bilingual-box { margin: 8px 0 12px; padding: 8px 10px; border: 1.5px solid #000000; border-left: 4px solid #000000; background: #ffffff; color: #000000; break-inside: avoid; }',
      '.ws-bilingual-box[dir="rtl"] { direction: rtl; text-align: right; border-left: 1.5px solid #000000; border-right: 4px solid #000000; }',
      '.ws-bilingual-head { margin: 0 0 3px; font-weight: 700; font-size: 13px; color: #000000; }',
      '.ws-bilingual-text { margin: 0; font-size: 13px; color: #000000; }',
      '.paper-glossary, .paper-examples { margin: 8px 0 12px; padding: 8px 10px; border: 1.5px solid #000000; background: #ffffff; color: #000000; break-inside: avoid; }',
      '.paper-glossary-head, .paper-examples-head { margin: 0 0 4px; font-weight: 700; font-size: 13px; color: #000000; }',
      '.paper-glossary-grid { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 4px 14px; font-size: 12.5px; }',
      '.paper-examples-list { margin: 0; padding-left: 18px; display: grid; gap: 4px; font-size: 12.5px; }',
      '.cer-scenario { margin: 8px 0 12px; padding: 8px 10px; border: 1.5px solid #000000; background: #ffffff; color: #000000; font-size: 13px; break-inside: avoid; }',
      '.cer-section { margin: 12px 0; padding: 10px 12px; border: 1.5px solid #000000; background: #ffffff; break-inside: avoid; }',
      '.cer-section-title { margin: 0 0 4px; font-size: 15px; font-weight: 700; color: #000000; }',
      '.cer-hint { margin: 0 0 6px; font-size: 12px; color: #000000; }',
      '.cer-starter { margin: 0 0 6px; font-size: 13px; font-style: italic; color: #000000; }',
      '.cer-question { margin: 0 0 8px; font-size: 13px; font-weight: 700; color: #000000; }',
      '.cer-line { height: 26px; border-bottom: 1.5px solid #000000; margin-bottom: 6px; }',
      '.cer-table { width: 100%; border-collapse: collapse; margin-top: 6px; font-size: 13px; }',
      '.cer-table th, .cer-table td { border: 1px solid #000000; padding: 6px 8px; text-align: left; background: #ffffff; color: #000000; height: 28px; }',
      '.cer-table th { font-weight: 700; border-bottom: 2px solid #000000; }',
      '.cer-check-list { list-style: none; margin: 6px 0 0; padding: 0; display: grid; gap: 6px; font-size: 13px; }',
      '.cer-check-item { display: flex; align-items: flex-start; gap: 8px; }',
      '.cer-box { display: inline-block; width: 13px; height: 13px; margin-top: 2px; border: 1.5px solid #000000; background: #ffffff; flex: none; }',
      '.cer-reflect { margin-top: 10px; border-top: 1px solid #808080; padding-top: 8px; }',
      '.cer-reflect-row { display: flex; flex-wrap: wrap; gap: 14px; margin: 6px 0; font-size: 13px; }',
      '.cer-reflect-item { display: inline-flex; align-items: center; gap: 6px; }',
      ':focus-visible { outline: 3px solid #000000; outline-offset: 2px; }',
      '@media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important; } }',
      '@media (forced-colors: active) { body, .cer-section, .cer-scenario, .ws-bilingual-box, .paper-glossary, .paper-examples { background: Canvas; color: CanvasText; border-color: CanvasText; } .cer-head, .cer-line, .cer-meta-line, .cer-box { border-color: CanvasText; } }',
      '@media print { body { margin: 0; max-width: none; padding: 0; } }',
    ].concat(p.cvdPalette ? [
      ':root[data-cvd-palette="okabe-ito"] { --cvd-blue: #0072B2; --cvd-vermillion: #D55E00; --cvd-green: #009E73; --cvd-orange: #E69F00; --cvd-purple: #CC79A7; --cvd-sky: #56B4E9; }',
      ':root[data-cvd-palette="okabe-ito"] .cer-head { border-bottom-color: var(--cvd-blue); }',
      ':root[data-cvd-palette="okabe-ito"] .cer-section { border-left: 4px solid var(--cvd-green); }',
      ':root[data-cvd-palette="okabe-ito"] .cer-scenario { border-left: 4px solid var(--cvd-vermillion); }',
    ] : []).join('\n');

    var body = [];
    body.push('<main class="cer-sheet" data-activity="' + wsEsc(p.activity) + '" data-font="' + wsEsc(p.fontId) + '" data-page-size="' + wsEsc(p.pageSize) + '"' + (p.bilingualLang ? ' data-bilingual-lang="' + wsEsc(p.bilingualLang) + '"' : '') + '>');
    body.push('<header class="cer-head">'
      + '<p class="cer-kicker">CER Lab Report \u2014 ' + wsEsc(p.activityLabel) + '</p>'
      + '<h1 class="cer-title">' + wsEsc(p.title) + '</h1>'
      + '<div class="cer-meta">'
      + '<span class="cer-meta-field"><span>Name:</span><span class="cer-meta-line"></span></span>'
      + '<span class="cer-meta-field"><span>Date:</span><span class="cer-meta-line"></span></span>'
      + '</div></header>');

    (p.bilingualPacks || []).forEach(function (pack) {
      body.push('<div class="ws-bilingual-box" lang="' + wsEsc(pack.code) + '" dir="' + wsEsc(pack.dir) + '" data-bilingual-lang="' + wsEsc(pack.code) + '">');
      body.push('<p class="ws-bilingual-head">' + wsEsc(pack.directionsHeading) + '</p>');
      body.push('<p class="ws-bilingual-text">' + wsEsc(pack.directionsText) + '</p>');
      body.push('</div>');
    });

    if (!p.isCheck && p.bilingualGlossary && window.AlloPacketHandoff && typeof window.AlloPacketHandoff.renderPaperGlossaryHtml === 'function') {
      var cerGlossHtml = window.AlloPacketHandoff.renderPaperGlossaryHtml(p.bilingualGlossary, {
        homeLanguages: p.homeLanguages,
        bilingualLang: p.bilingualLang,
      });
      if (cerGlossHtml) body.push(cerGlossHtml);
    }
    if (!p.isCheck && p.workedExamples && window.AlloPacketHandoff && typeof window.AlloPacketHandoff.renderPaperWorkedExamplesHtml === 'function') {
      var cerExHtml = window.AlloPacketHandoff.renderPaperWorkedExamplesHtml(p.workedExamples, {
        mode: p.mode,
        max: 2,
      });
      if (cerExHtml) body.push(cerExHtml);
    }

    body.push('<div class="cer-scenario" data-cer-part="scenario"><strong>Lab Context:</strong> ' + wsEsc(p.scenario) + '</div>');

    body.push('<section class="cer-section" data-cer-part="question">'
      + '<h2 class="cer-section-title">1. Investigation Question &amp; Prediction</h2>'
      + '<p class="cer-question">' + wsEsc(p.investigationQuestion) + '</p>'
      + (!p.isCheck ? '<p class="cer-starter">Prediction starter: "I predict that __________________ will happen because __________________."</p>' : '')
      + '<div class="cer-line"></div><div class="cer-line"></div>'
      + '</section>');

    var thHtml = p.dataColumns.map(function (col) { return '<th scope="col">' + wsEsc(col) + '</th>'; }).join('');
    var trHtml = p.dataRows.map(function (row) {
      return '<tr>' + row.map(function (cell) { return '<td>' + (cell ? wsEsc(cell) : '&nbsp;') + '</td>'; }).join('') + '</tr>';
    }).join('');
    body.push('<section class="cer-section" data-cer-part="data">'
      + '<h2 class="cer-section-title">2. Data &amp; Observations</h2>'
      + '<p class="cer-hint">Record what you measure, count, or observe. Include exact numbers and units.</p>'
      + '<table class="cer-table" aria-label="CER data and observations"><thead><tr>' + thHtml + '</tr></thead><tbody>' + trHtml + '</tbody></table>'
      + '</section>');

    body.push('<section class="cer-section" data-cer-part="claim">'
      + '<h2 class="cer-section-title">3. Claim</h2>'
      + '<p class="cer-hint">Write one clear sentence answering the investigation question.</p>'
      + (!p.isCheck ? '<p class="cer-starter">Sentence starter: "Based on our investigation, I claim that..."</p>' : '')
      + '<div class="cer-line"></div><div class="cer-line"></div>'
      + '</section>');

    body.push('<section class="cer-section" data-cer-part="evidence">'
      + '<h2 class="cer-section-title">4. Evidence</h2>'
      + '<p class="cer-hint">Cite specific numbers, measurements, units, or observations from your data table.</p>'
      + (!p.isCheck ? '<p class="cer-starter">Sentence starter: "My data shows that..."</p>' : '')
      + '<div class="cer-line"></div><div class="cer-line"></div><div class="cer-line"></div>'
      + '</section>');

    body.push('<section class="cer-section" data-cer-part="reasoning">'
      + '<h2 class="cer-section-title">5. Reasoning</h2>'
      + '<p class="cer-hint">Explain the science or math rule that connects your evidence to your claim.</p>'
      + (!p.isCheck ? '<p class="cer-starter">Sentence starter: "This evidence supports my claim because..."</p>' : '')
      + '<div class="cer-line"></div><div class="cer-line"></div><div class="cer-line"></div>'
      + '</section>');

    var selfCheckItems = [
      'My claim directly answers the investigation question.',
      'My evidence includes specific numbers, units, or observations from the lab.',
      'My reasoning explains why the evidence supports my claim.',
      'I checked my units, labels, and calculations.',
    ];
    var reflectBlock = '';
    if (p.selfReflection) {
      reflectBlock = '<div class="cer-reflect" data-self-reflection="true">'
        + '<p class="cer-question">How did this feel?</p>'
        + '<div class="cer-reflect-row">'
        + '<span class="cer-reflect-item"><span class="cer-box" aria-hidden="true"></span><span>Felt confident</span></span>'
        + '<span class="cer-reflect-item"><span class="cer-box" aria-hidden="true"></span><span>Needed a little help</span></span>'
        + '<span class="cer-reflect-item"><span class="cer-box" aria-hidden="true"></span><span>Want more practice</span></span>'
        + '</div>'
        + '<p class="cer-starter">One thing I noticed or want to ask:</p><div class="cer-line"></div>'
        + '</div>';
    }
    body.push('<section class="cer-section" data-cer-part="self-check">'
      + '<h2 class="cer-section-title">Self-Check</h2>'
      + '<ul class="cer-check-list">'
      + selfCheckItems.map(function (item) {
        return '<li class="cer-check-item"><span class="cer-box" aria-hidden="true"></span><span>' + wsEsc(item) + '</span></li>';
      }).join('')
      + '</ul>'
      + reflectBlock
      + '</section>');

    body.push('</main>');

    return '<!doctype html>\n<html lang="en"' + (p.cvdPalette ? ' data-cvd-palette="okabe-ito"' : '') + '>\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n'
      + '<meta http-equiv="Content-Security-Policy" content="' + WS_CSP + '">\n'
      + '<meta name="referrer" content="no-referrer">\n'
      + '<title>' + wsEsc(p.title) + ' \u2014 CER Lab Report</title>\n'
      + '<style>\n' + css + '\n</style>\n</head>\n<body>\n' + body.join('\n') + '\n</body>\n</html>\n';
  }

  function downloadStemCerHtml(overrides) {
    if (!built || !builtCfg) buildNow();
    if (!builtCfg) {
      announce('Build a STEM lab first to download a CER Lab Report.');
      return false;
    }
    var html = buildStemCerReportHtml(builtCfg, overrides);
    if (!html) return false;
    var slugBase = (built && built.plain ? built.plain.replace(/\.html$/i, '') : 'stem-lab');
    var fname = slugBase + '-cer-lab-report.html';
    downloadBlob(new Blob([html], { type: 'text/html;charset=utf-8' }), fname);
    announce('Downloaded ' + fname + '.');
    return true;
  }

  function downloadStemCerDocx(overrides) {
    if (!built || !builtCfg) buildNow();
    if (!builtCfg) {
      announce('Build a STEM lab first to download a CER Lab Report Word file.');
      return Promise.resolve(false);
    }
    var docxArgs = buildStemCerDocxArgs(builtCfg, overrides);
    if (!docxArgs) return Promise.resolve(false);
    var btn = $('download-cer-docx');
    if (btn) btn.disabled = true;
    announce('Preparing CER Lab Report (.docx)...');
    return ensureDocxTools().then(function (docxLib) {
      if (!docxLib || typeof docxLib.buildCerLabReportDocx !== 'function' || !window.AlloPacketZip) {
        announce('Could not load the CER Lab Report Word builder. Load the page again.');
        return false;
      }
      var slugBase = (built && built.plain ? built.plain.replace(/\.html$/i, '') : 'stem-lab');
      var res = docxLib.buildCerLabReportDocx(docxArgs, {
        zip: window.AlloPacketZip,
        filename: slugBase + '-cer-lab-report.docx',
        fontFamily: docxArgs.fontFamily,
        pageSize: docxArgs.pageSize,
        bilingualLang: docxArgs.bilingualLang,
        selfReflection: docxArgs.selfReflection,
      });
      if (res && typeof docxLib.downloadDocx === 'function' && docxLib.downloadDocx(res, window, document)) {
        announce('Downloaded ' + res.filename + '.');
        return true;
      }
      if (res && res.bytes) {
        downloadBlob(new Blob([res.bytes], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }), res.filename || (slugBase + '-cer-lab-report.docx'));
        announce('Downloaded ' + (res.filename || (slugBase + '-cer-lab-report.docx')) + '.');
        return true;
      }
      announce('This browser could not save the Word file.');
      return false;
    }).catch(function () {
      announce('Could not create the CER Lab Report Word file.');
      return false;
    }).then(function (ok) {
      if (btn) btn.disabled = false;
      return ok;
    });
  }

  window.AlloStemLabPrint = {
    getPrintOpts: getStemPrintOpts,
    prepareData: prepareStemPrintData,
    buildPrintableHtml: buildPrintableStemHtml,
    buildDocxPayload: buildStemDocxPayload,
    buildDocxOptions: buildStemDocxOptions,
    buildStemCerPayload: buildStemCerPayload,
    buildStemCerReportHtml: buildStemCerReportHtml,
    downloadWorksheetHtml: downloadStemWorksheetHtml,
    downloadStemCerHtml: downloadStemCerHtml,
    downloadStemCerDocx: downloadStemCerDocx,
    downloadClassroomBundle: downloadStemClassroomBundle
  };

  function formatStemSummary(res, cfg) {
    if (!res || !cfg) return '';
    var actTitle = stem && stem.ADAPTERS && stem.ADAPTERS[res.activity]
      ? stem.ADAPTERS[res.activity].title
      : res.activity;
    var modeLabel = res.mode === 'probe' ? 'Check mode (one try)' : 'Practice mode (feedback and retry)';
    var countText = res.itemCount + (res.itemCount === 1 ? ' item' : ' items');
    var lines = [];
    lines.push('AlloFlow Interactive STEM Lab \u2014 ' + (cfg.title || (res.lesson && res.lesson.title) || actTitle || 'STEM Lab'));
    lines.push('Lab workbench: ' + actTitle + ' (' + countText + ') \u00b7 ' + modeLabel);
    if (res.mode === 'probe') {
      lines.push('Read aloud (Check): ' + (cfg.allowReadAloudInCheck === false ? 'Off' : READ_ALOUD_ON_SAID));
      lines.push('Check integrity: hints, worked examples, and bilingual glossary omitted in Check mode.');
    } else {
      lines.push('Adaptive scaffolding: ' + (cfg.adaptiveScaffold ? 'On (hint card, reinforcement, Stretch Challenge)' : 'Off'));
      lines.push('Practice scaffolds: optional worked-example toggle and step-by-step hints available.');
    }
    lines.push('File: ' + (res.name || 'stem-lab-packet.html') + ' (' + fileSize(res.bytes) + ')');
    var langs = Array.isArray(cfg.homeLanguages) && cfg.homeLanguages.length ? cfg.homeLanguages.join(', ').toUpperCase() : 'English only';
    var glossN = res.mode !== 'probe' && cfg && cfg.bilingualGlossary ? Object.keys(cfg.bilingualGlossary).length : 0;
    lines.push('Home languages: ' + langs + (glossN ? (' \u00b7 Glossary: ' + glossN + (glossN === 1 ? ' term' : ' terms')) : '') + ' \u00b7 Station Mode: ' + (cfg.stationMode ? 'On' : 'Off') + ' \u00b7 Sealed QR: ' + (cfg.qrPublicKey ? 'Enabled' : 'Off'));
    lines.push('Runs offline with zero AI and zero network connections.');
    return lines.join('\n');
  }

  function mountStemSummaryCopy() {
    var rows = $('summary-rows');
    if (!rows || !rows.parentNode) return;
    var existing = $('st-copy-summary-said');
    if (existing) existing.textContent = '';
    if ($('st-copy-summary')) return;
    var wrap = el('p', 'row');
    wrap.id = 'st-copy-summary-row';
    var btn = el('button', 'btn btn-text btn-small', 'Copy activity summary');
    btn.type = 'button';
    btn.id = 'st-copy-summary';
    btn.setAttribute('data-copy-activity-summary', '1');
    var said = el('span', 'hint', '');
    said.id = 'st-copy-summary-said';
    said.setAttribute('role', 'status');
    btn.addEventListener('click', function () {
      var text = formatStemSummary(built, builtCfg);
      if (!text) return;
      var onCopied = function () {
        btn.textContent = 'Copied';
        window.setTimeout(function () { btn.textContent = 'Copy activity summary'; }, 2000);
        said.textContent = 'Copied activity summary to clipboard.';
        announce('Copied activity summary to clipboard.');
      };
      var execFallback = function () {
        var prevFocus = document && document.activeElement;
        var ta = null;
        var ok = false;
        try {
          if (document.body && typeof document.execCommand === 'function') {
            ta = document.createElement('textarea');
            ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.top = '0'; ta.style.left = '-9999px'; ta.style.opacity = '0';
            document.body.appendChild(ta); ta.focus(); ta.select();
            ok = document.execCommand('copy');
          }
        } catch (_) {
        } finally {
          if (ta && ta.parentNode) ta.parentNode.removeChild(ta);
          try { if (prevFocus && prevFocus !== document.body && typeof prevFocus.focus === 'function') prevFocus.focus(); } catch (_) {}
        }
        if (ok) { onCopied(); return; }
        said.textContent = 'Could not copy activity summary on this browser.';
      };
      var _h = window.AlloPacketStudioHelpers;
      if (_h && typeof _h.copyTextSafe === 'function') {
        _h.copyTextSafe(text, document, window, { onOk: onCopied, onFail: function () { said.textContent = 'Could not copy activity summary on this browser.'; } });
        return;
      }
      try {
        if (window.navigator && window.navigator.clipboard && typeof window.navigator.clipboard.writeText === 'function') {
          window.navigator.clipboard.writeText(text).then(onCopied, execFallback);
        } else {
          execFallback();
        }
      } catch (_) { execFallback(); }
    });
    wrap.appendChild(btn);
    wrap.appendChild(said);
    rows.parentNode.insertBefore(wrap, rows.nextSibling);
  }

  function buildNow() {
    if ((state.mode !== 'probe' || readAloudForBuild() !== false) && !(window.AlloPacketReadAloudClips && window.AlloPacketReadAloudClips.stem_lab) && !readAloudLoadTried) {
      readAloudLoadTried = true;
      if (!(typeof navigator !== 'undefined' && /jsdom/i.test(String(navigator.userAgent || '')))) {
        $('making').hidden = false;
        setText('making-line', 'Loading read-aloud recordings...');
        ensureReadAloudClips().then(function () { buildNow(); });
        return;
      }
    }
    resetPreview();
    built = null;
    builtCfg = null;
    builtLearner = '';
    $('build-problem').hidden = true;
    $('summary').hidden = true;
    $('save').hidden = true;
    $('try').hidden = true;
    $('after-save').hidden = true;
    $('making').hidden = false;
    drawPaperSheet(null, null);
    setText('making-line', 'Building the STEM lab file in this browser tab...');

    try {
      var cfg = buildLabConfig();
      var list = batchList();
      var singleCode = list.names.length === 1 ? list.names[0] : '';
      var res = stem.buildStemLabPacket(Object.assign({}, cfg, {
        learner: singleCode,
        loader: loader,
        stationBilingual: bilingualMod,
        qrCrypto: window.AlloPacketQrCrypto,
      }));
      built = res;
      builtCfg = cfg;
      builtLearner = singleCode;
      $('making').hidden = true;
      $('summary').hidden = false;
      $('save').hidden = false;
      $('try').hidden = false;
      var actionsRow = $('save') && $('save').parentNode;
      if (actionsRow && window.AlloPacketHandoff && typeof window.AlloPacketHandoff.mountAddToPlaylistButton === 'function') {
        var plBtn = window.AlloPacketHandoff.mountAddToPlaylistButton(actionsRow, function () {
          return built && built.html ? { name: built.name || 'stem-lab-packet.html', bytes: built.html } : null;
        });
        if (plBtn) plBtn.hidden = false;
      }
      if (actionsRow && window.AlloPacketHandoff && typeof window.AlloPacketHandoff.renderReadinessBar === 'function') {
        var readyMode = res.mode === 'probe' ? 'Check' : (cfg.adaptiveScaffold ? 'Practice \u00b7 Adaptive hints' : 'Practice');
        window.AlloPacketHandoff.renderReadinessBar(actionsRow, {
          bytes: res.bytes,
          homeLanguages: cfg.homeLanguages,
          stationMode: !!cfg.stationMode,
          qrSealed: !!cfg.qrPublicKey,
          extra: res.itemCount + (res.itemCount === 1 ? ' item' : ' items') + ' \u00b7 ' + readyMode,
        });
      }

      var actTitle = stem.ADAPTERS[res.activity] ? stem.ADAPTERS[res.activity].title : res.activity;
      var modeLabel = res.mode === 'probe' ? 'Check mode (one try)' : 'Practice mode (feedback and retry)';
      setText('summary-facts', res.name + ' (' + fileSize(res.bytes) + ') — ' + actTitle + ', ' + res.itemCount + ' items, ' + modeLabel + '.');
      sizeWarning(res.bytes);
      setText('making-said', 'The file is ready: ' + res.name);
      announce('Built ' + actTitle + ' packet: ' + res.name + '.');

      var rows = $('summary-rows');
      rows.textContent = '';
      var addRow = function (k, v) {
        rows.appendChild(el('dt', '', k));
        rows.appendChild(el('dd', '', v));
      };
      addRow('Lab workbench', actTitle);
      addRow('Mode', modeLabel);
      if (res.mode === 'probe') addRow('Read aloud (Check)', cfg.allowReadAloudInCheck === false ? 'Off' : READ_ALOUD_ON_SAID);
      addRow('Items', String(res.itemCount));
      addRow('File size', fileSize(res.bytes));
      addRow('Home languages', cfg.homeLanguages && cfg.homeLanguages.length ? cfg.homeLanguages.join(', ') : 'English only');
      addRow('Station Mode', cfg.stationMode ? 'On (shared-device kiosk reset)' : 'Off');
      addRow('Sealed QR', cfg.qrPublicKey ? 'Enabled' : 'Off');
      addRow('Network access', 'None (connect-src none)');
      if (res.goDeeper && res.goDeeper.url) {
        rows.appendChild(el('dt', '', 'Go deeper (full app)'));
        var ddLink = el('dd', '', '');
        var aLab = el('a', '', res.goDeeper.label || 'Open full lab in AlloFlow');
        aLab.href = res.goDeeper.url;
        aLab.target = '_blank';
        aLab.rel = 'noopener noreferrer';
        ddLink.appendChild(aLab);
        rows.appendChild(ddLink);
      }
      mountStemSummaryCopy();

      if (typeof Blob === 'function' && typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
        previewUrl = URL.createObjectURL(new Blob([res.html], { type: 'text/html;charset=utf-8' }));
        $('try').setAttribute('href', TRY_PAGE + '#' + previewUrl);
        if (window.AlloPacketHandoff && typeof window.AlloPacketHandoff.hostPreview === 'function') {
          previewSession = window.AlloPacketHandoff.hostPreview({ url: previewUrl, html: res.html });
        }
      } else {
        $('try').setAttribute('href', TRY_PAGE);
      }
      drawPaperSheet(cfg, res);
      drawBatch();
    } catch (err) {
      $('making').hidden = true;
      buildProblem(err);
      announce('Could not build the STEM lab file.');
    }
  }

  // Step 3 helpers shared with the other newer makers (packets_handoff.js): a plain message when the file cannot be
  // made or saved, the same large-file warning the older makers show, and the "Show QR code at end" switch. The
  // switch fills the Sealed QR box in step 2 and the box is what goes into the file, so the two cannot disagree.
  var CANNOT_SAVE_SAID = 'This browser cannot save files from a page. Open this page in Chrome, Edge, Firefox or Safari.';
  function buildProblem(err, said) {
    var ho = window.AlloPacketHandoff;
    if (ho && typeof ho.showBuildProblem === 'function') { ho.showBuildProblem(document, err, said); return; }
    if ($('build-problem')) $('build-problem').hidden = false;
    if ($('build-problem-text')) $('build-problem-text').textContent = said || 'The file could not be made. Press Try again.';
  }
  function sizeWarning(bytes) {
    var ho = window.AlloPacketHandoff;
    if (ho && typeof ho.showSizeWarning === 'function') ho.showSizeWarning(document, bytes);
  }
  function syncQrSwitch() {
    var ho = window.AlloPacketHandoff;
    if (!ho || ho.QR_SWITCH_LINKS_BOX !== true || typeof ho.mountStep3AutoQrToggle !== 'function' || !$('batch') || !$('f-qr-key')) return;
    var sw = ho.mountStep3AutoQrToggle($('batch'), {
      qrCrypto: window.AlloPacketQrCrypto,
      input: $('f-qr-key'),
      onChange: function () { if (step === 3) buildNow(); },
    });
    if (sw && typeof sw.sync === 'function') sw.sync(String((state && state.qrPublicKey) || ''));
  }

  function downloadBlob(blob, filename) {
    var ho = window.AlloPacketHandoff;
    if (ho && typeof ho.startDownload === 'function') {
      if (!ho.startDownload(document, blob, filename)) throw new Error(CANNOT_SAVE_SAID);
      return;
    }
    var _h = window.AlloPacketStudioHelpers;
    if (_h && typeof _h.downloadBlob === 'function') {
      _h.downloadBlob(document, window, filename, blob, '', { revokeMs: 60000 });
      return;
    }
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    var ok = false;
    try {
      document.body.appendChild(a);
      a.click();
      ok = true;
    } finally {
      if (a.parentNode) a.parentNode.removeChild(a);
      setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, ok ? 60000 : 0);
    }
  }

  function saveFile() {
    if (!built) return;
    try {
      downloadBlob(new Blob([built.html], { type: 'text/html;charset=utf-8' }), built.name);
    } catch (_) {
      $('after-save').hidden = true;
      buildProblem(null, CANNOT_SAVE_SAID);
      announce(CANNOT_SAVE_SAID);
      return;
    }
    $('after-save').hidden = false;
    $('after-save').focus();
    announce('Saved ' + built.name + '.');
  }

  function saveBatchZip() {
    setText('batch-problem', '');
    var list = batchList();
    if (list.names.length < 2) { setText('batch-problem', 'Enter at least 2 code names to save a .zip.'); return; }
    if (!built || !built.baseHtml) { setText('batch-problem', 'Build the file first.'); return; }
    if (!window.AlloPacketZip || typeof window.AlloPacketZip.create !== 'function') {
      setText('batch-problem', 'The zip helper did not load. Load the page again.');
      return;
    }
    try {
      var zip = window.AlloPacketZip.create();
      var enc = new TextEncoder();
      list.names.forEach(function (who) {
        var html = stem.withCodeName(built.baseHtml, who);
        var fname = stem.fileName(built.lesson.title, built.mode, who);
        zip.add(fname, enc.encode(html));
      });
      var parts = zip.finish();
      var zname = built.plain.replace(/\.html$/, '') + '__' + list.names.length + '-students.zip';
      downloadBlob(new Blob(parts, { type: 'application/zip' }), zname);
      setText('batch-said', 'Saved ' + zname + ' (' + fileSize(zip.bytes) + ').');
      announce('Saved batch zip ' + zname + ' for ' + list.names.length + ' students.');
    } catch (err) {
      setText('batch-problem', (err && err.message) || 'Could not create the .zip file.');
    }
  }

  function gotoStep(next, focusHeading) {
    if (next >= 2) {
      var p1 = validateStep1();
      setText('step-1-problem', p1);
      if (p1) return;
    }
    if (next === 3) {
      var p2 = validateStep2();
      setText('step-2-problem', p2);
      if (p2) return;
    }
    step = next;
    syncQrSwitch();
    [1, 2, 3].forEach(function (n) {
      var sec = $('step-' + n);
      if (sec) sec.hidden = n !== step;
      var tab = document.querySelector('.step-tab[data-go="' + n + '"]');
      if (tab) {
        if (n === step) tab.setAttribute('aria-current', 'step');
        else tab.removeAttribute('aria-current');
      }
    });
    if (step === 1) drawStep1();
    if (step === 2) drawStep2();
    if (step === 3) {
      $('f-title').value = state.title || '';
      if ($('f-ws-form')) $('f-ws-form').value = wsNormalizeForm(state.wsForm);
      if ($('f-ws-easier')) $('f-ws-easier').checked = !!state.wsEasier;
      if ($('f-ws-font')) $('f-ws-font').value = wsNormalizeFontFamily(state.wsFont);
      if ($('f-ws-page-size')) $('f-ws-page-size').value = wsNormalizePageSize(state.wsPageSize);
      if ($('f-ws-reflection')) $('f-ws-reflection').checked = !!state.wsReflection;
      buildNow();
    }
    if (focusHeading) {
      var h = $('step-' + step + '-title');
      if (h) {
        scrollIntoViewRespectingMotion(h, { block: 'start' });
        if (typeof h.focus === 'function') h.focus();
      }
    }
  }

  function showReopenNote(line, notes, page) {
    setText('reopen-line', line);
    var ul = $('reopen-list');
    ul.textContent = '';
    (notes || []).forEach(function (n) { ul.appendChild(el('li', '', n)); });
    var link = $('reopen-page');
    if (page && page.href) {
      link.href = page.href;
      link.textContent = 'Open ' + (page.name || 'that page');
      link.hidden = false;
    } else {
      link.hidden = true;
    }
    $('reopen-note').hidden = false;
    scrollIntoViewRespectingMotion($('reopen-note'), { block: 'nearest' });
    $('reopen-note').focus();
  }

  var reopenPending = null;

  function handleReopenBytes(bytes, fileName) {
    var u8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
    var res = stem.readStemLabPacket(u8, verifyCore);
    if (!res.ok) {
      var handoff = window.AlloPacketHandoff;
      var owner = handoff && typeof handoff.ownerPage === 'function' ? handoff.ownerPage(u8, verifyCore) : null;
      var targetPage = (owner && owner.href !== 'packets-stem-lab.html') ? owner : res.page;
      if (targetPage && targetPage.href && targetPage.href !== 'packets.html' && targetPage.href !== 'packets-stem-lab.html') {
        reopenPending = {
          file: { name: String(fileName || 'packet.html').slice(0, 120), bytes: u8.buffer.slice(u8.byteOffset, u8.byteOffset + u8.byteLength) },
          href: targetPage.href,
          hash: targetPage.hash || (targetPage.href === 'packets-results.html' ? ((handoff && handoff.RESULTS_HASH) || '#import-results') : ((handoff && handoff.HASH) || '#open-file')),
        };
      } else {
        reopenPending = null;
      }
      showReopenNote(res.why || 'Could not read that file.', res.notes, targetPage);
      return;
    }
    reopenPending = null;
    state.starterId = '';
    state.activity = res.activity;
    state.mode = res.mode || 'practice';
    state.title = res.title || state.title;
    state.form = res.form || 'Form A';
    state.timeMin = res.timeLimitS ? Math.round(res.timeLimitS / 60) : '';
    state.adaptiveScaffold = !!res.adaptiveScaffold;
    // The file wins over the default: a check that was made with Read aloud off opens with it off.
    if (res.mode === 'probe') {
      if (res.allowReadAloudInCheck !== undefined) {
        state.allowReadAloudInCheck = res.allowReadAloudInCheck !== false;
      } else if (verifyCore && typeof verifyCore.readParts === 'function') {
        try {
          var rParts = verifyCore.readParts(u8);
          var rLesson = rParts && rParts.lesson;
          state.allowReadAloudInCheck = !(rLesson && rLesson.mode === 'probe' && rLesson.readAloud === false);
        } catch (_) { state.allowReadAloudInCheck = true; }
      } else {
        state.allowReadAloudInCheck = true;
      }
    }
    state.homeLanguages = Array.isArray(res.homeLanguages) ? res.homeLanguages.slice() : [];
    state.glossaryText = formatGlossaryText(res.bilingualGlossary || {});
    state.stationMode = !!res.stationMode;
    state.qrPublicKey = typeof res.qrPublicKey === 'string' ? res.qrPublicKey : '';
    var reopenedStretch = Array.isArray(res.stretchItems) ? res.stretchItems.slice() : [];
    if (res.activity === 'stem_circuit' && res.items.length) {
      var f = res.items[0];
      state.circuit = {
        topology: f.topology || 'series',
        voltage: f.voltage || 6,
        r1: (f.bulbs && f.bulbs[0] && f.bulbs[0].resistance) || 3,
        r2: (f.bulbs && f.bulbs[1] && f.bulbs[1].resistance) || 3,
        qsText: formatCircuitQuestions(res.items),
        stretchItems: reopenedStretch,
      };
    } else if (res.activity === 'stem_data_explorer') {
      state.data = {
        datasetTitle: (res.items[0] && res.items[0].datasetTitle) || res.title,
        unit: (res.items[0] && res.items[0].unit) || '',
        csvText: res.datasetCsv || state.data.csvText,
        qsText: formatDataQuestions(res.items),
        stretchItems: reopenedStretch,
      };
    } else if (res.activity === 'stem_geometry_grid') {
      state.geometry = { qsText: formatGeometryTasks(res.items), stretchItems: reopenedStretch };
    } else if (res.activity === 'stem_forces_lever') {
      state.forces = { qsText: formatForcesTasks(res.items), stretchItems: reopenedStretch };
    }
    if ($('f-batch-names')) $('f-batch-names').value = res.learner || '';
    if ($('f-teacher-code')) $('f-teacher-code').value = '';
    remember();
    gotoStep(2, false);
    showReopenNote('Loaded "' + res.title + '" into the STEM lab editor.', res.notes, null);
  }

  function handleReopenFile(file) {
    if (!file) return;
    var _h = typeof window !== 'undefined' && window.AlloPacketStudioHelpers;
    if (_h && typeof _h.isFileWithinLimit === 'function' ? !_h.isFileWithinLimit(file, MAX_REOPEN_BYTES) : file.size > MAX_REOPEN_BYTES) {
      reopenPending = null;
      showReopenNote('That file is larger than 60 MB.', [], null);
      return;
    }
    var reader = new FileReader();
    reader.onload = function () { handleReopenBytes(new Uint8Array(reader.result), file.name); };
    reader.onerror = function () { reopenPending = null; showReopenNote('This browser could not read that file.', [], null); };
    reader.readAsArrayBuffer(file);
  }

  function applyFollowupDraft(draft) {
    if (!draft || typeof draft !== 'object' || draft.kind !== 'stem_lab') return false;
    var act = String(draft.activity || '').trim();
    var allSt = stem.starters();
    var st = (draft.starterId && stem.starterById(draft.starterId))
      || (act && allSt.filter(function (s) { return s.activity === act; })[0])
      || allSt[0];
    if (st) applyStarter(st);
    state.mode = 'practice';
    if (typeof draft.title === 'string' && draft.title.trim()) state.title = draft.title.replace(/\s+/g, ' ').trim().slice(0, 80);
    var handoff = window.AlloPacketHandoff;
    var codes = (handoff && typeof handoff.cleanStudentCodes === 'function') ? handoff.cleanStudentCodes(draft.studentCodes) : [];
    if (codes.length && $('f-batch-names')) {
      $('f-batch-names').value = codes.join('\n');
      drawBatch();
    }
    var notes = [];
    if (codes.length) notes.push('Students (' + codes.length + ' pre-filled in batch list): ' + codes.join(', ') + '.');
    if (Array.isArray(draft.missedItems) && draft.missedItems.length) notes.push('Items to revisit: ' + draft.missedItems.slice(0, 8).join(', ') + '.');
    remember();
    gotoStep(2, false);
    showReopenNote('Follow-up STEM practice ready: ' + (state.title || 'STEM Quick Checks') + '.', notes, null);
    return true;
  }

  var activeReteachStd = '';
  var activeReteachFallback = false;

  function sanitizeStdCode(raw) {
    return String(raw || '').replace(/[^A-Za-z0-9.\-_ ]+/g, '').replace(/\s+/g, ' ').trim().slice(0, 48);
  }

  function normalizeStemStdQuery(raw) {
    return sanitizeStdCode(raw)
      .toUpperCase()
      .replace(/^(?:NGSS|CCSS)(?:\.MATH\.CONTENT|\.| )+/i, '')
      .replace(/^STD:/i, '')
      .trim();
  }

  function stemCodeMatches(itemStdCode, queryNorm) {
    if (!queryNorm) return true;
    var code = String(itemStdCode || '').toUpperCase().trim();
    if (!code) return false;
    if (code === queryNorm || code.indexOf(queryNorm) === 0) return true;
    var dashCode = code.replace(/\./g, '-');
    var dashQuery = queryNorm.replace(/\./g, '-');
    return dashCode === dashQuery || dashCode.indexOf(dashQuery) === 0;
  }

  function parseNgssBandAndDomain(queryNorm) {
    var m = /^(K|[1-5]|MS|HS)[-.](PS|LS|ESS|ETS)/i.exec(queryNorm);
    if (!m) return null;
    var g = m[1].toUpperCase();
    var disc = m[2].toUpperCase();
    var gradeBand = g === 'HS' ? '9-12' : (g === 'MS' ? '6-8' : '3-5');
    var domain = disc === 'PS' ? 'Physical Science'
      : (disc === 'LS' ? 'Life Science'
        : (disc === 'ESS' ? 'Earth & Space Science' : 'Engineering Design'));
    return { gradeBand: gradeBand, domain: domain };
  }

  function filterStemItemsByStandard(items, rawCode) {
    var queryNorm = normalizeStemStdQuery(rawCode);
    if (!queryNorm) return { list: items.slice(), usedFallback: false };
    var direct = items.filter(function (item) {
      return stemCodeMatches(item.standardCode || item.ngss || item.ccss || '', queryNorm);
    });
    if (direct.length) return { list: direct, usedFallback: false };
    var parsed = parseNgssBandAndDomain(queryNorm);
    if (parsed) {
      var byBandDomain = items.filter(function (item) {
        return item.gradeBand === parsed.gradeBand && item.domain === parsed.domain;
      });
      if (byBandDomain.length) return { list: byBandDomain, usedFallback: true };
      var byDomain = items.filter(function (item) { return item.domain === parsed.domain; });
      if (byDomain.length) return { list: byDomain, usedFallback: true };
    }
    return { list: [], usedFallback: false };
  }

  function updateStemReteachBanner(sheetCount, caseCount) {
    var banner = $('stem-reteach-banner');
    if (!banner) return;
    if (!activeReteachStd) {
      banner.hidden = true;
      banner.removeAttribute('data-reteach-std');
      return;
    }
    banner.hidden = false;
    banner.setAttribute('data-reteach-std', activeReteachStd);
    banner.setAttribute('data-cvd-cue', 'reteach');
    setText('stem-reteach-title', 'Reteach Mode: ' + activeReteachStd);
    var detail = 'Showing ' + sheetCount + (sheetCount === 1 ? ' matching Exploration Sheet' : ' matching Exploration Sheets')
      + ' and ' + caseCount + (caseCount === 1 ? ' matching Maine STEM Case' : ' matching Maine STEM Cases') + '.';
    if (activeReteachFallback) {
      detail += ' Matched closest grade-band and science discipline sheets for ' + activeReteachStd + '.';
    }
    setText('stem-reteach-detail', detail);
  }

  function clearStemReteachFilter() {
    activeReteachStd = '';
    activeReteachFallback = false;
    updateStemReteachBanner(0, 0);
    renderExplorationSheetList();
    renderStemCaseList();
    announce('Reteach standard filter cleared. Showing all Exploration Sheets and Maine STEM Cases.');
  }

  function applyStemStandard(rawCode) {
    var clean = sanitizeStdCode(rawCode);
    if (!clean) return false;
    activeReteachStd = clean;
    if ($('ex-grade-filter')) $('ex-grade-filter').value = 'all';
    if ($('ex-domain-filter')) $('ex-domain-filter').value = 'all';
    if ($('ngss-exploration-fold')) $('ngss-exploration-fold').open = true;
    gotoStep(1, false);
    var sheetCount = renderExplorationSheetList();
    var caseCount = renderStemCaseList();
    if (sheetCount === 0 && caseCount > 0) setLibraryTab('cases', false);
    else setLibraryTab('sheets', false);
    updateStemReteachBanner(sheetCount, caseCount);
    announce('Reteach Mode active for ' + clean + ': ' + sheetCount + ' sheets and ' + caseCount + ' cases matched.');
    return true;
  }

  // ==================== PURE-JS OFFLINE VECTOR SVG QR GENERATOR (ISO 18004, EC LEVEL L) ====================
  var STEM_QR_EC_L = [
    null,
    [7, 1, 19, 0, 0], [10, 1, 34, 0, 0], [15, 1, 55, 0, 0], [20, 1, 80, 0, 0], [26, 1, 108, 0, 0],
    [18, 2, 68, 0, 0], [20, 2, 78, 0, 0], [24, 2, 97, 0, 0], [30, 2, 116, 0, 0], [18, 2, 68, 2, 69],
    [20, 4, 81, 0, 0], [24, 2, 92, 2, 93], [26, 4, 107, 0, 0], [30, 3, 115, 1, 116], [22, 5, 87, 1, 88],
    [24, 5, 98, 1, 99], [28, 1, 107, 5, 108], [30, 5, 120, 1, 121], [28, 3, 113, 4, 114], [28, 3, 107, 5, 108],
  ];
  var STEM_QR_ALIGN = [
    null, [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34],
    [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50], [6, 30, 54], [6, 32, 58], [6, 34, 62],
    [6, 26, 46, 66], [6, 26, 48, 70], [6, 26, 50, 74], [6, 30, 54, 78], [6, 30, 56, 82], [6, 30, 58, 86], [6, 34, 62, 90],
  ];
  var STEM_GF_EXP = new Uint8Array(512);
  var STEM_GF_LOG = new Uint8Array(256);
  (function () {
    var x = 1;
    for (var i = 0; i < 255; i++) { STEM_GF_EXP[i] = x; STEM_GF_LOG[x] = i; x <<= 1; if (x & 0x100) x ^= 0x11d; }
    for (var j = 255; j < 512; j++) STEM_GF_EXP[j] = STEM_GF_EXP[j - 255];
  })();
  function stemGfMul(a, b) { return a && b ? STEM_GF_EXP[STEM_GF_LOG[a] + STEM_GF_LOG[b]] : 0; }
  function stemRsEncode(data, ecLen) {
    var poly = new Uint8Array(ecLen + 1);
    poly[0] = 1;
    for (var i = 0; i < ecLen; i++) {
      var r = STEM_GF_EXP[i];
      for (var j = i + 1; j > 0; j--) poly[j] = poly[j] ^ stemGfMul(poly[j - 1], r);
    }
    var rem = new Uint8Array(ecLen);
    for (var d = 0; d < data.length; d++) {
      var f = data[d] ^ rem[0];
      for (var k = 0; k < ecLen - 1; k++) rem[k] = rem[k + 1] ^ stemGfMul(poly[k + 1], f);
      rem[ecLen - 1] = stemGfMul(poly[ecLen], f);
    }
    return rem;
  }
  function stemBchFormat(mask) {
    var data = (1 << 3) | mask, rem = data;
    for (var i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >> 9) * 0x537);
    return ((data << 10) | rem) ^ 0x5412;
  }
  function stemBchVersion(ver) {
    var rem = ver;
    for (var i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >> 11) * 0x1f25);
    return (ver << 12) | rem;
  }
  function stemUtf8Bytes(str) {
    var s = String(str == null ? '' : str);
    if (typeof TextEncoder === 'function') return new TextEncoder().encode(s);
    var out = [];
    for (var i = 0; i < s.length; i++) {
      var c = s.charCodeAt(i);
      if (c < 0x80) out.push(c);
      else if (c < 0x800) out.push(0xc0 | (c >> 6), 0x80 | (c & 63));
      else out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
    }
    return new Uint8Array(out);
  }
  function stemEncodeQrMatrix(text) {
    if (window.AlloPacketQrCrypto && typeof window.AlloPacketQrCrypto.qrMatrix === 'function') {
      try { return window.AlloPacketQrCrypto.qrMatrix(text); } catch (_) {}
    }
    var rawBytes = stemUtf8Bytes(text);
    var ver = 0, dataCap = 0;
    for (var v = 1; v <= 20; v++) {
      var info = STEM_QR_EC_L[v];
      var capBytes = info[1] * info[2] + info[3] * info[4];
      var ccBits = v < 10 ? 8 : 16;
      if (4 + ccBits + rawBytes.length * 8 <= capBytes * 8) { ver = v; dataCap = capBytes; break; }
    }
    if (!ver) { ver = 20; dataCap = STEM_QR_EC_L[20][1] * STEM_QR_EC_L[20][2] + STEM_QR_EC_L[20][3] * STEM_QR_EC_L[20][4]; rawBytes = rawBytes.subarray(0, dataCap - 4); }
    var bits = [];
    var pushBits = function (val, len) { for (var b = len - 1; b >= 0; b--) bits.push((val >>> b) & 1); };
    pushBits(4, 4);
    pushBits(rawBytes.length, ver < 10 ? 8 : 16);
    for (var bi = 0; bi < rawBytes.length; bi++) pushBits(rawBytes[bi], 8);
    var capBits = dataCap * 8;
    pushBits(0, Math.min(4, capBits - bits.length));
    while (bits.length % 8) bits.push(0);
    var pad = [0xec, 0x11], pi = 0;
    while (bits.length < capBits) { pushBits(pad[pi & 1], 8); pi++; }
    var dataCw = new Uint8Array(dataCap);
    for (var ci = 0; ci < dataCap; ci++) {
      var by = 0;
      for (var bit = 0; bit < 8; bit++) by = (by << 1) | bits[ci * 8 + bit];
      dataCw[ci] = by;
    }
    var ecInfo = STEM_QR_EC_L[ver], ecLen = ecInfo[0], blocks = [], ecs = [], off = 0;
    for (var g = 0; g < 2; g++) {
      var bCnt = g === 0 ? ecInfo[1] : ecInfo[3], bLen = g === 0 ? ecInfo[2] : ecInfo[4];
      for (var b = 0; b < bCnt; b++) {
        var blk = dataCw.subarray(off, off + bLen); off += bLen;
        blocks.push(blk); ecs.push(stemRsEncode(blk, ecLen));
      }
    }
    var interleaved = [], maxBlk = Math.max(ecInfo[2], ecInfo[4]);
    for (var r = 0; r < maxBlk; r++) for (var b2 = 0; b2 < blocks.length; b2++) if (r < blocks[b2].length) interleaved.push(blocks[b2][r]);
    for (var e = 0; e < ecLen; e++) for (var b3 = 0; b3 < ecs.length; b3++) interleaved.push(ecs[b3][e]);
    var size = ver * 4 + 17;
    var func = new Uint8Array(size * size), base = new Uint8Array(size * size);
    var setFn = function (x, y, dark) { if (x >= 0 && y >= 0 && x < size && y < size) { func[y * size + x] = 1; base[y * size + x] = dark ? 1 : 0; } };
    var finder = function (cx, cy) {
      for (var dy = -4; dy <= 4; dy++) for (var dx = -4; dx <= 4; dx++) {
        var d = Math.max(Math.abs(dx), Math.abs(dy));
        setFn(cx + dx, cy + dy, d !== 2 && d !== 4);
      }
    };
    finder(3, 3); finder(size - 4, 3); finder(3, size - 4);
    var aligns = STEM_QR_ALIGN[ver];
    for (var ay = 0; ay < aligns.length; ay++) for (var ax = 0; ax < aligns.length; ax++) {
      if ((ax === 0 && ay === 0) || (ax === 0 && ay === aligns.length - 1) || (ax === aligns.length - 1 && ay === 0)) continue;
      for (var dy2 = -2; dy2 <= 2; dy2++) for (var dx2 = -2; dx2 <= 2; dx2++) setFn(aligns[ax] + dx2, aligns[ay] + dy2, Math.max(Math.abs(dx2), Math.abs(dy2)) !== 1);
    }
    for (var ti = 8; ti < size - 8; ti++) { setFn(ti, 6, (ti & 1) === 0); setFn(6, ti, (ti & 1) === 0); }
    for (var fi = 0; fi <= 8; fi++) { if (fi !== 6) { setFn(8, fi, false); setFn(fi, 8, false); } }
    for (var fi2 = 0; fi2 < 8; fi2++) { setFn(size - 1 - fi2, 8, false); setFn(8, size - 1 - fi2, false); }
    setFn(8, size - 8, true);
    if (ver >= 7) {
      var vBits = stemBchVersion(ver);
      for (var vi = 0; vi < 18; vi++) {
        var darkV = !!((vBits >>> vi) & 1), a2 = size - 11 + (vi % 3), b4 = Math.floor(vi / 3);
        setFn(a2, b4, darkV); setFn(b4, a2, darkV);
      }
    }
    var bitIdx = 0, totalBits = interleaved.length * 8;
    for (var right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (var vert = 0; vert < size; vert++) {
        var y = (((right + 1) & 2) === 0) ? (size - 1 - vert) : vert;
        for (var j2 = 0; j2 < 2; j2++) {
          var x = right - j2;
          if (!func[y * size + x] && bitIdx < totalBits) {
            base[y * size + x] = (interleaved[bitIdx >> 3] >>> (7 - (bitIdx & 7))) & 1;
            bitIdx++;
          }
        }
      }
    }
    var bestMask = 0, bestPen = 1e9, bestMod = null;
    for (var m = 0; m < 8; m++) {
      var mod = new Uint8Array(base);
      for (var my = 0; my < size; my++) for (var mx = 0; mx < size; mx++) {
        if (func[my * size + mx]) continue;
        var inv = m === 0 ? ((mx + my) % 2 === 0) : m === 1 ? (my % 2 === 0) : m === 2 ? (mx % 3 === 0) : m === 3 ? ((mx + my) % 3 === 0)
          : m === 4 ? ((Math.floor(my / 2) + Math.floor(mx / 3)) % 2 === 0) : m === 5 ? (((mx * my) % 2) + ((mx * my) % 3) === 0)
          : m === 6 ? ((((mx * my) % 2) + ((mx * my) % 3)) % 2 === 0) : ((((mx + my) % 2) + ((mx * my) % 3)) % 2 === 0);
        if (inv) mod[my * size + mx] ^= 1;
      }
      var fBits = stemBchFormat(m);
      for (var k2 = 0; k2 < 6; k2++) mod[k2 * size + 8] = (fBits >>> k2) & 1;
      mod[7 * size + 8] = (fBits >>> 6) & 1; mod[8 * size + 8] = (fBits >>> 7) & 1; mod[8 * size + 7] = (fBits >>> 8) & 1;
      for (var k3 = 9; k3 < 15; k3++) mod[8 * size + (14 - k3)] = (fBits >>> k3) & 1;
      for (var k4 = 0; k4 < 8; k4++) mod[8 * size + (size - 1 - k4)] = (fBits >>> k4) & 1;
      for (var k5 = 8; k5 < 15; k5++) mod[(size - 15 + k5) * size + 8] = (fBits >>> k5) & 1;
      var pen = 0, darkCnt = 0;
      for (var py = 0; py < size; py++) {
        var rRun = 1, cRun = 1;
        for (var px = 0; px < size; px++) {
          var vRow = mod[py * size + px]; if (vRow) darkCnt++;
          if (px > 0) { if (vRow === mod[py * size + px - 1]) { rRun++; if (rRun === 5) pen += 3; else if (rRun > 5) pen++; } else rRun = 1; }
          if (px > 0) { if (mod[px * size + py] === mod[(px - 1) * size + py]) { cRun++; if (cRun === 5) pen += 3; else if (cRun > 5) pen++; } else cRun = 1; }
          if (px > 0 && py > 0 && vRow === mod[py * size + px - 1] && vRow === mod[(py - 1) * size + px] && vRow === mod[(py - 1) * size + px - 1]) pen += 3;
        }
      }
      var ratio = Math.abs(Math.round(darkCnt * 100 / (size * size)) - 50);
      pen += Math.floor(ratio / 5) * 10;
      if (pen < bestPen) { bestPen = pen; bestMask = m; bestMod = mod; }
    }
    return { version: ver, size: size, mask: bestMask, modules: bestMod };
  }
  function buildStemQrSvg(text, ariaLabel) {
    var NS = 'http://www.w3.org/2000/svg';
    var qr = stemEncodeQrMatrix(text);
    var qz = 4;
    var total = qr.size + qz * 2;
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 ' + total + ' ' + total);
    svg.setAttribute('role', 'img');
    svg.setAttribute('focusable', 'false');
    svg.setAttribute('aria-label', ariaLabel || 'Offline vector QR code for STEM assignment link');
    svg.setAttribute('shape-rendering', 'crispEdges');
    svg.setAttribute('class', 'stem-assign-qr-svg');
    svg.setAttribute('data-qr-version', String(qr.version));
    svg.setAttribute('data-qr-size', String(qr.size));
    var bg = document.createElementNS(NS, 'rect');
    bg.setAttribute('x', '0');
    bg.setAttribute('y', '0');
    bg.setAttribute('width', String(total));
    bg.setAttribute('height', String(total));
    bg.setAttribute('fill', '#ffffff');
    svg.appendChild(bg);
    var parts = [];
    for (var y = 0; y < qr.size; y++) {
      var x = 0;
      while (x < qr.size) {
        if (!qr.modules[y * qr.size + x]) { x++; continue; }
        var run = 1;
        while (x + run < qr.size && qr.modules[y * qr.size + x + run]) run++;
        parts.push('M' + (x + qz) + ' ' + (y + qz) + 'h' + run + 'v1h-' + run + 'z');
        x += run;
      }
    }
    var pathNode = document.createElementNS(NS, 'path');
    pathNode.setAttribute('d', parts.join(''));
    pathNode.setAttribute('fill', '#000000');
    svg.appendChild(pathNode);
    return svg;
  }

  function buildStemAssignInfo() {
    var baseUrl = (typeof window !== 'undefined' && window.location && /^https?:/.test(window.location.protocol))
      ? (window.location.origin + window.location.pathname)
      : 'packets-stem-lab.html';
    var stdCode = activeReteachStd;
    var titleLabel = (state && state.title) ? state.title : 'STEM Quick Checks';
    if (!stdCode && explorationSheets) {
      if (activeLibraryTab === 'cases' && $('case-select') && typeof explorationSheets.getCaseById === 'function') {
        var sc = explorationSheets.getCaseById($('case-select').value);
        if (sc) {
          stdCode = sc.standardCode || sc.ngss || '';
          titleLabel = sc.title + ' (' + (sc.standardLabel || stdCode) + ')';
        }
      } else if ($('ex-sheet-select') && typeof explorationSheets.getSheetById === 'function') {
        var sh = explorationSheets.getSheetById($('ex-sheet-select').value);
        if (sh) {
          stdCode = sh.standardCode || sh.ngss || sh.ccss || '';
          titleLabel = sh.title + ' (' + (sh.standardLabel || stdCode) + ')';
        }
      }
    }
    var frag = stdCode
      ? ('#std=' + encodeURIComponent(stdCode))
      : ('#activity=' + encodeURIComponent((state && state.activity) || 'stem_circuit') + (state && state.starterId ? ('&starter=' + encodeURIComponent(state.starterId)) : ''));
    var url = baseUrl + frag;
    var blurb = [
      'STEM Inquiry Practice — ' + titleLabel,
      '1. Open this link (or scan the board QR code): ' + url,
      '2. Complete the guided investigation, data table, and check questions in your browser.',
      '3. Save or export your results file when finished (no account required).',
    ].join('\n');
    return { url: url, titleLabel: titleLabel, blurb: blurb };
  }

  function setStemAssignFullscreen(on) {
    var modal = $('stem-assign-modal');
    var btn = $('stem-assign-fullscreen-qr');
    if (!modal) return;
    var next = !!on;
    modal.classList.toggle('is-qr-fullscreen', next);
    modal.setAttribute('data-fullscreen', next ? 'true' : 'false');
    if (btn) {
      btn.setAttribute('aria-pressed', next ? 'true' : 'false');
      btn.textContent = next ? 'Exit Fullscreen QR' : 'Fullscreen Board QR Code';
    }
    if (next && typeof modal.requestFullscreen === 'function') {
      try { modal.requestFullscreen().catch(function () {}); } catch (_) {}
    } else if (!next && document.fullscreenElement === modal && typeof document.exitFullscreen === 'function') {
      try { document.exitFullscreen().catch(function () {}); } catch (_) {}
    }
  }

  function openStemAssignModal() {
    var modal = $('stem-assign-modal');
    if (!modal) return;
    var info = buildStemAssignInfo();
    var host = $('stem-assign-qr-host');
    if (host) {
      host.replaceChildren();
      host.appendChild(buildStemQrSvg(info.url, 'QR code for ' + info.titleLabel));
    }
    setText('stem-assign-qr-caption', info.titleLabel);
    if ($('stem-assign-url-preview')) $('stem-assign-url-preview').value = info.url;
    if ($('stem-assign-blurb-preview')) $('stem-assign-blurb-preview').value = info.blurb;
    setText('stem-assign-status', '');
    setStemAssignFullscreen(false);
    modal.hidden = false;
    if ($('stem-assign-close') && typeof $('stem-assign-close').focus === 'function') {
      try { $('stem-assign-close').focus(); } catch (_) {}
    }
  }

  function closeStemAssignModal() {
    var modal = $('stem-assign-modal');
    if (!modal || modal.hidden) return;
    setStemAssignFullscreen(false);
    modal.hidden = true;
    if ($('stem-assign-qr-btn') && typeof $('stem-assign-qr-btn').focus === 'function') {
      try { $('stem-assign-qr-btn').focus(); } catch (_) {}
    }
  }

  function copyStemAssignText(text, okMsg) {
    if (navigator && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(text).then(function () {
        setText('stem-assign-status', okMsg);
        announce(okMsg);
      }, function () {
        setText('stem-assign-status', 'Ready to copy from the box above.');
      });
    } else {
      setText('stem-assign-status', okMsg + ' (Select and copy from the box above if clipboard is unavailable.)');
    }
  }

  function applyHashRoute() {
    var h = window.location ? String(window.location.hash || '') : '';
    if (!h || h.charAt(0) !== '#' || h.indexOf('=') < 0) return false;
    var params = Object.create(null);
    h.slice(1).split('&').forEach(function (pair) {
      var at = pair.indexOf('=');
      if (at < 1) return;
      var k = pair.slice(0, at).trim().toLowerCase();
      var v = pair.slice(at + 1).trim();
      try { v = decodeURIComponent(v); } catch (_) {}
      if (k) params[k] = v;
    });
    if (params.std) {
      applyStemStandard(params.std);
      return true;
    }
    var wantScriptOnly = (params.script === '1' || params.script === 'true') && !params.activity && !params.starter;
    if (!params.activity && !params.starter && !wantScriptOnly) return false;
    var allSt = stem.starters();
    var chosen = (params.starter && stem.starterById(params.starter))
      || (params.activity && allSt.filter(function (s) { return s.activity === params.activity; })[0])
      || (wantScriptOnly && allSt.length ? allSt[0] : null)
      || null;
    if (!chosen) return false;
    applyStarter(chosen);
    state.mode = 'practice';
    remember();
    try { window.history.replaceState(null, '', window.location.href.split('#')[0]); } catch (_) {}
    if (params.script === '1') {
      gotoStep(3, false);
      if ($('paper-stem-fold')) $('paper-stem-fold').open = true;
      showReopenNote('Loaded "' + (state.title || chosen.title) + '" in Practice mode. Your Teacher DI script is ready under Print lab recording sheet.', [], null);
    } else {
      gotoStep(2, false);
      showReopenNote('Loaded "' + (state.title || chosen.title) + '" in Practice mode.', [], null);
    }
    return true;
  }

  function checkHandoff() {
    var handoff = window.AlloPacketHandoff;
    if (!handoff) { applyHashRoute(); return; }
    var h = window.location ? window.location.hash : '';
    if (h === (handoff.DRAFT_HASH || '#import-draft') && typeof handoff.takeDraft === 'function') {
      try { window.history.replaceState(null, '', window.location.href.split('#')[0]); } catch (_) {}
      handoff.takeDraft().then(function (draft) {
        if (!applyFollowupDraft(draft)) showReopenNote('The follow-up draft is not here any more. Choose a STEM lab below.', [], null);
      }, function () {});
      return;
    }
    if (typeof handoff.take !== 'function' || h !== (handoff.HASH || '#open-file')) {
      applyHashRoute();
      return;
    }
    try { window.history.replaceState(null, '', window.location.href.split('#')[0]); } catch (_) {}
    handoff.take().then(function (file) {
      if (file && file.bytes) handleReopenBytes(file.bytes, file.name);
    }, function () {});
  }

  function bindInput(id, onValue) {
    var node = $(id);
    if (!node) return;
    var fn = function () { onValue(node.value); remember(); updateLiveCalculations(); };
    node.addEventListener('input', fn);
    node.addEventListener('change', fn);
  }

  function setLibraryTab(tabName, moveFocus) {
    activeLibraryTab = tabName === 'cases' ? 'cases' : 'sheets';
    var sheetsTab = $('ex-tab-sheets');
    var casesTab = $('ex-tab-cases');
    var sheetsPanel = $('ex-panel-sheets');
    var casesPanel = $('ex-panel-cases');
    var isCases = activeLibraryTab === 'cases';
    if (sheetsTab) {
      sheetsTab.setAttribute('aria-selected', isCases ? 'false' : 'true');
      sheetsTab.setAttribute('tabindex', isCases ? '-1' : '0');
      sheetsTab.className = 'btn btn-small' + (isCases ? '' : ' btn-primary');
    }
    if (casesTab) {
      casesTab.setAttribute('aria-selected', isCases ? 'true' : 'false');
      casesTab.setAttribute('tabindex', isCases ? '0' : '-1');
      casesTab.className = 'btn btn-small' + (isCases ? ' btn-primary' : '');
    }
    if (sheetsPanel) sheetsPanel.hidden = isCases;
    if (casesPanel) casesPanel.hidden = !isCases;
    announce(isCases ? 'Showing STEM Investigation Cases.' : 'Showing Exploration Sheets.');
    if (moveFocus) {
      var target = isCases ? casesTab : sheetsTab;
      if (target && typeof target.focus === 'function') target.focus();
    }
  }

  function renderExplorationSheetMeta() {
    var metaBox = $('ex-sheet-meta');
    var sel = $('ex-sheet-select');
    var grid = $('ex-sheet-card-grid');
    if (!metaBox || !sel || !explorationSheets) return;
    if (grid) {
      var cards = grid.querySelectorAll('button[data-ex-sheet-id]');
      for (var i = 0; i < cards.length; i++) {
        cards[i].setAttribute('aria-pressed', cards[i].getAttribute('data-ex-sheet-id') === sel.value ? 'true' : 'false');
      }
    }
    var sheet = explorationSheets.getSheetById(sel.value);
    if (!sheet) {
      metaBox.hidden = true;
      metaBox.replaceChildren();
      return;
    }
    metaBox.hidden = false;
    metaBox.replaceChildren();
    var stdLabel = sheet.standardLabel || (sheet.ngss ? ('NGSS ' + sheet.ngss) : ('CCSS ' + sheet.ccss));
    var pHead = el('p', 'reopen-line', stdLabel + ' · Grades ' + sheet.gradeBand + ' · ' + sheet.domain + ' · Lab: ' + sheet.simName);
    var pSub = el('p', 'hint', (sheet.standardTitle || sheet.ngssTitle) + ' — Vocabulary Sheet (' + sheet.vocabulary.length + ' terms): ' + sheet.vocabulary.join(', ') + '. Includes Prior Knowledge, Warm-Up, ' + sheet.activityA.title + ', ' + sheet.activityB.title + ', CER prompt, and 5 auto-graded items.');
    metaBox.appendChild(pHead);
    metaBox.appendChild(pSub);
  }

  function renderExplorationSheetList() {
    var sel = $('ex-sheet-select');
    var grid = $('ex-sheet-card-grid');
    if (!sel || !explorationSheets) return 0;
    var grade = $('ex-grade-filter') ? $('ex-grade-filter').value : 'all';
    var domain = $('ex-domain-filter') ? $('ex-domain-filter').value : 'all';
    var list = explorationSheets.listSheets({ gradeBand: grade, domain: domain });
    activeReteachFallback = false;
    if (activeReteachStd) {
      var filteredSheets = filterStemItemsByStandard(list, activeReteachStd);
      list = filteredSheets.list;
      activeReteachFallback = filteredSheets.usedFallback;
    }
    var allCases = typeof explorationSheets.listCases === 'function' ? explorationSheets.listCases() : [];
    var casesCount = activeReteachStd
      ? filterStemItemsByStandard(allCases, activeReteachStd).list.length
      : allCases.length;
    var prev = sel.value;
    sel.replaceChildren();
    if (grid) grid.replaceChildren();
    list.forEach(function (s) {
      var opt = document.createElement('option');
      opt.value = s.id;
      opt.textContent = '[' + (s.standardCode || s.ngss) + '] ' + s.title + ' (Grades ' + s.gradeBand + ')';
      sel.appendChild(opt);
      if (grid) {
        var btn = el('button', 'template-card');
        btn.type = 'button';
        btn.setAttribute('data-ex-sheet-id', s.id);
        btn.setAttribute('data-cvd-cue', s.domain || 'stem-sheet');
        var meta = el('span', 'template-meta');
        var stdTag = el('span', 'template-tag', s.standardLabel || (s.ngss ? ('NGSS ' + s.ngss) : ('CCSS ' + s.ccss)));
        stdTag.setAttribute('data-cvd-cue', s.domain || 'stem-sheet');
        meta.appendChild(stdTag);
        meta.appendChild(el('span', 'template-tag', 'Grades ' + s.gradeBand));
        meta.appendChild(el('span', 'template-tag', s.domain));
        btn.appendChild(meta);
        btn.appendChild(el('span', 'template-name', s.title));
        btn.appendChild(el('span', 'template-summary', 'Lab: ' + s.simName));
        btn.addEventListener('click', function () {
          sel.value = s.id;
          renderExplorationSheetMeta();
          announce('Selected exploration sheet: ' + s.title + '.');
        });
        grid.appendChild(btn);
      }
    });
    if (prev && list.some(function (s) { return s.id === prev; })) sel.value = prev;
    setText('ex-count-now', list.length + (list.length === 1 ? ' sheet' : ' sheets') + ' · ' + casesCount + (casesCount === 1 ? ' case' : ' cases'));
    if ($('ex-tab-sheets')) $('ex-tab-sheets').textContent = 'Exploration Sheets (' + list.length + ')';
    var hasAny = list.length > 0;
    if ($('ex-download-interactive')) $('ex-download-interactive').disabled = !hasAny;
    if ($('ex-download-paper')) $('ex-download-paper').disabled = !hasAny;
    renderExplorationSheetMeta();
    return list.length;
  }

  function downloadExplorationSheet(kind) {
    var sel = $('ex-sheet-select');
    if (!sel || !explorationSheets) return;
    var sheet = explorationSheets.getSheetById(sel.value);
    if (!sheet) return;
    try {
      var html = kind === 'paper'
        ? explorationSheets.buildPrintableExplorationSheetHtml(sheet.id, { includeKey: true, pageSize: state ? state.wsPageSize : 'letter' })
        : explorationSheets.buildInteractiveExplorationSheetHtml(sheet.id, { verifyCore: verifyCore });
      var suffix = kind === 'paper' ? '-printable-key.html' : '-interactive.html';
      var fname = 'exploration-' + sheet.id + suffix;
      downloadBlob(new Blob([html], { type: 'text/html;charset=utf-8' }), fname);
      var msg = kind === 'paper'
        ? 'Saved printable Exploration Sheet + Teacher Key (' + fname + ').'
        : 'Saved offline interactive Exploration Sheet (' + fname + ').';
      setText('ex-status', msg);
      announce(msg);
    } catch (err) {
      var failMsg = 'Could not build exploration sheet: ' + (err && err.message ? err.message : 'unknown error');
      setText('ex-status', failMsg);
      announce(failMsg);
    }
  }

  function renderStemCaseMeta() {
    var metaBox = $('case-meta');
    var sel = $('case-select');
    var grid = $('case-card-grid');
    if (!metaBox || !sel || !explorationSheets || typeof explorationSheets.getCaseById !== 'function') return;
    var sc = explorationSheets.getCaseById(sel.value);
    if (grid) {
      var cards = grid.querySelectorAll('button[data-case-id]');
      for (var i = 0; i < cards.length; i++) {
        cards[i].setAttribute('aria-pressed', cards[i].getAttribute('data-case-id') === sel.value ? 'true' : 'false');
      }
    }
    if (!sc) {
      metaBox.hidden = true;
      metaBox.replaceChildren();
      return;
    }
    metaBox.hidden = false;
    metaBox.replaceChildren();
    var pHead = el('p', 'reopen-line', 'Role: ' + sc.role + ' · ' + sc.standardLabel + ' · Grades ' + sc.gradeBand + ' · Paired Lab: ' + sc.simName);
    var pSite = el('p', 'hint', 'Site: ' + sc.location + ' — ' + sc.briefing.headline + '. Includes Mission Briefing, Evidence Log, ' + sc.hypotheses.length + ' competing hypotheses, Guided CER Report, and 5 auto-graded Case Mastery items.');
    metaBox.appendChild(pHead);
    metaBox.appendChild(pSite);
  }

  function renderStemCaseList() {
    var sel = $('case-select');
    var grid = $('case-card-grid');
    if (!sel || !explorationSheets || typeof explorationSheets.listCases !== 'function') return 0;
    var list = explorationSheets.listCases();
    if (activeReteachStd) {
      list = filterStemItemsByStandard(list, activeReteachStd).list;
    }
    var prev = sel.value;
    sel.replaceChildren();
    if (grid) grid.replaceChildren();
    list.forEach(function (sc) {
      var opt = document.createElement('option');
      opt.value = sc.id;
      opt.textContent = sc.title + ' — ' + sc.role + ' (' + sc.standardLabel + ')';
      sel.appendChild(opt);
      if (grid) {
        var btn = el('button', 'template-card');
        btn.type = 'button';
        btn.setAttribute('data-case-id', sc.id);
        btn.setAttribute('data-cvd-cue', 'stem-case');
        var meta = el('span', 'template-meta');
        var roleTag = el('span', 'template-tag', '[Case] ' + sc.role);
        roleTag.setAttribute('data-cvd-cue', 'stem-case');
        meta.appendChild(roleTag);
        meta.appendChild(el('span', 'template-tag', sc.standardLabel));
        meta.appendChild(el('span', 'template-tag', 'Grades ' + sc.gradeBand));
        btn.appendChild(meta);
        btn.appendChild(el('span', 'template-name', sc.title));
        btn.appendChild(el('span', 'template-summary', sc.location + ' · Lab: ' + sc.simName));
        btn.addEventListener('click', function () {
          sel.value = sc.id;
          renderStemCaseMeta();
          announce('Selected STEM Investigation Case: ' + sc.title + '.');
        });
        grid.appendChild(btn);
      }
    });
    if (prev && list.some(function (sc) { return sc.id === prev; })) sel.value = prev;
    if ($('ex-tab-cases')) $('ex-tab-cases').textContent = 'STEM Investigation Cases (' + list.length + ')';
    var hasAny = list.length > 0;
    if ($('case-download-interactive')) $('case-download-interactive').disabled = !hasAny;
    if ($('case-download-paper')) $('case-download-paper').disabled = !hasAny;
    renderStemCaseMeta();
    return list.length;
  }

  function downloadStemCase(kind) {
    var sel = $('case-select');
    if (!sel || !explorationSheets || typeof explorationSheets.getCaseById !== 'function') return;
    var sc = explorationSheets.getCaseById(sel.value);
    if (!sc) return;
    try {
      var html = kind === 'paper'
        ? explorationSheets.buildPrintableStemCaseHtml(sc.id, { includeKey: true, pageSize: state ? state.wsPageSize : 'letter' })
        : explorationSheets.buildInteractiveStemCaseHtml(sc.id, { verifyCore: verifyCore });
      var suffix = kind === 'paper' ? '-printable-rubric.html' : '-interactive.html';
      var fname = 'stem-case-' + sc.id + suffix;
      downloadBlob(new Blob([html], { type: 'text/html;charset=utf-8' }), fname);
      var msg = kind === 'paper'
        ? 'Saved printable STEM Investigation Case + Teacher Rubric (' + fname + ').'
        : 'Saved offline interactive STEM Investigation Case (' + fname + ').';
      setText('case-status', msg);
      announce(msg);
    } catch (err) {
      var failMsg = 'Could not build STEM Investigation Case: ' + (err && err.message ? err.message : 'unknown error');
      setText('case-status', failMsg);
      announce(failMsg);
    }
  }

  function wireEvents() {
    var filters = document.querySelectorAll('#lab-filters button[data-lab-filter]');
    for (var fi = 0; fi < filters.length; fi++) {
      (function (btn) {
        btn.addEventListener('click', function () {
          activeFilter = btn.getAttribute('data-lab-filter') || 'all';
          for (var j = 0; j < filters.length; j++) filters[j].setAttribute('aria-pressed', filters[j] === btn ? 'true' : 'false');
          drawStarters();
          announce('Filtered starter labs: ' + (btn.textContent || activeFilter).trim() + '.');
        });
      })(filters[fi]);
    }

    var starterTitleMap = defaultStarterTitles();
    var actRadios = document.querySelectorAll('input[name="activity"]');
    for (var ai = 0; ai < actRadios.length; ai++) {
      actRadios[ai].addEventListener('change', function (e) {
        var nextAct = e.target.value;
        state.activity = nextAct;
        state.starterId = '';
        var defForAct = stem.starters().filter(function (s) { return s.activity === nextAct; })[0];
        if (defForAct && (!state.title || starterTitleMap[state.title])) {
          state.title = defForAct.title;
        }
        remember();
        drawStep1();
        var actLabel = stem.ADAPTERS[nextAct] ? stem.ADAPTERS[nextAct].title : nextAct;
        announce('Selected lab workbench: ' + actLabel + '.');
      });
    }

    var modeRadios = document.querySelectorAll('input[name="mode"]');
    for (var mi = 0; mi < modeRadios.length; mi++) {
      modeRadios[mi].addEventListener('change', function (e) {
        state.mode = e.target.value === 'probe' ? 'probe' : 'practice';
        remember();
        drawStep1();
        announce(state.mode === 'probe' ? 'Switched to Check mode.' : 'Switched to Practice mode.');
      });
    }

    $('f-adaptive').addEventListener('change', function (e) {
      state.adaptiveScaffold = !!e.target.checked;
      remember();
      announce(state.adaptiveScaffold ? 'Adaptive scaffolding turned on.' : 'Adaptive scaffolding turned off.');
    });
    bindInput('f-form', function (v) { state.form = v; });
    bindInput('f-time-min', function (v) { state.timeMin = v; });
    if ($('f-check-read-aloud')) {
      $('f-check-read-aloud').addEventListener('change', function (e) {
        state.allowReadAloudInCheck = !!e.target.checked;
        remember();
        announce(state.allowReadAloudInCheck ? 'Read aloud in Check mode turned on.' : 'Read aloud in Check mode turned off.');
      });
    }

    bindInput('f-cir-topo', function (v) {
      state.circuit.topology = v;
      announce('Circuit topology set to ' + (v === 'parallel' ? 'parallel' : 'series') + '.');
    });
    bindInput('f-cir-volts', function (v) { state.circuit.voltage = Number(v) || 6; });
    bindInput('f-cir-r1', function (v) { state.circuit.r1 = Number(v) || 3; });
    bindInput('f-cir-r2', function (v) { state.circuit.r2 = Number(v) || 3; });
    bindInput('f-cir-qs', function (v) { state.circuit.qsText = v; });

    bindInput('f-dat-title', function (v) { state.data.datasetTitle = v; });
    bindInput('f-dat-unit', function (v) { state.data.unit = v; });
    bindInput('f-dat-csv', function (v) { state.data.csvText = v; });
    bindInput('f-dat-qs', function (v) { state.data.qsText = v; });

    bindInput('f-geo-qs', function (v) { state.geometry.qsText = v; });
    bindInput('f-frc-qs', function (v) { state.forces.qsText = v; });

    bindInput('f-glossary', function (v) { state.glossaryText = v; });
    bindInput('f-qr-key', function (v) { state.qrPublicKey = v; });
    $('f-station-mode').addEventListener('change', function (e) {
      state.stationMode = !!e.target.checked;
      remember();
      updateLiveCalculations();
      announce(state.stationMode ? 'Station Mode turned on.' : 'Station Mode turned off.');
    });

    var titleTimer = 0;
    $('f-title').addEventListener('input', function (e) {
      state.title = e.target.value;
      remember();
      clearTimeout(titleTimer);
      titleTimer = setTimeout(function () { if (step === 3) buildNow(); }, 180);
    });

    $('f-batch-names').addEventListener('input', function () {
      var list = batchList();
      var nextSingle = list.names.length === 1 ? list.names[0] : '';
      drawBatch();
      if (step === 3 && nextSingle !== builtLearner) buildNow();
    });
    if (window.AlloPacketHandoff && typeof window.AlloPacketHandoff.mountBatchListHelper === 'function') {
      window.AlloPacketHandoff.mountBatchListHelper($('f-batch-names'), { maxNames: MAX_STUDENTS, announce: announce });
    }

    var tabs = document.querySelectorAll('.step-tab[data-go]');
    for (var ti = 0; ti < tabs.length; ti++) {
      (function (tab) {
        tab.addEventListener('click', function () { gotoStep(Number(tab.getAttribute('data-go')) || 1, true); });
      })(tabs[ti]);
    }
    $('next-1').addEventListener('click', function () { gotoStep(2, true); });
    $('back-2').addEventListener('click', function () { gotoStep(1, true); });
    $('next-2').addEventListener('click', function () { gotoStep(3, true); });
    $('back-3').addEventListener('click', function () { gotoStep(2, true); });
    $('retry').addEventListener('click', buildNow);
    $('fix-choices').addEventListener('click', function () { gotoStep(2, true); });
    $('save').addEventListener('click', saveFile);
    $('batch-make').addEventListener('click', saveBatchZip);

    var paperFold = $('paper-stem-fold');
    if (paperFold) {
      paperFold.addEventListener('toggle', function () {
        var sheet = $('paper-stem-sheet');
        if (sheet) sheet.hidden = !(paperFold.open && sheet.getAttribute('data-ready') === '1');
      });
    }
    var paperKey = $('f-paper-stem-key');
    if (paperKey) {
      paperKey.addEventListener('change', function () {
        if (built && builtCfg) drawPaperSheet(builtCfg, built);
      });
    }
    var refreshPrintOpts = function () {
      if ($('f-ws-form')) state.wsForm = wsNormalizeForm($('f-ws-form').value);
      if ($('f-ws-easier')) state.wsEasier = !!$('f-ws-easier').checked;
      if ($('f-ws-font')) state.wsFont = wsNormalizeFontFamily($('f-ws-font').value);
      if ($('f-ws-page-size')) state.wsPageSize = wsNormalizePageSize($('f-ws-page-size').value);
      if ($('f-ws-reflection')) state.wsReflection = !!$('f-ws-reflection').checked;
      remember();
      if (built && builtCfg) drawPaperSheet(builtCfg, built);
      announce('Updated printable lab sheet options.');
    };
    ['f-ws-form', 'f-ws-easier', 'f-ws-font', 'f-ws-page-size', 'f-ws-reflection'].forEach(function (id) {
      var ctrl = $(id);
      if (ctrl) ctrl.addEventListener('change', refreshPrintOpts);
    });
    var paperBtn = $('print-paper-stem');
    if (paperBtn) {
      paperBtn.addEventListener('click', function () {
        if (!built) buildNow();
        var sheet = $('paper-stem-sheet');
        if (!sheet || sheet.getAttribute('data-ready') !== '1') return;
        if (paperFold) paperFold.open = true;
        sheet.hidden = false;
        announce('Opening print dialog for the STEM lab recording sheet.');
        try { window.print(); } catch (_) {}
      });
    }
    var wsBtn = $('download-worksheet');
    if (wsBtn) {
      wsBtn.addEventListener('click', function () { downloadStemWorksheetHtml(); });
    }
    var docxBtn = $('download-docx');
    if (docxBtn) {
      docxBtn.addEventListener('click', function () { downloadStemDocx(); });
    }
    var cerBtn = $('download-cer');
    if (cerBtn) {
      cerBtn.addEventListener('click', function () { downloadStemCerHtml(); });
    }
    var cerDocxBtn = $('download-cer-docx');
    if (cerDocxBtn) {
      cerDocxBtn.addEventListener('click', function () { downloadStemCerDocx(); });
    }
    var viewDiBtn = $('view-di-script');
    if (viewDiBtn) {
      viewDiBtn.addEventListener('click', function () {
        if (!built) buildNow();
        var cfg = builtCfg || buildLessonConfig();
        if (!cfg || cfg.mode === 'probe' || cfg.mode === 'check') return;
        var st = {
          activity: cfg.activity,
          title: cfg.title,
          mode: cfg.mode,
          items: cfg.items,
          stretchItems: cfg.stretchItems,
          homeLanguages: Array.isArray(cfg.homeLanguages) ? cfg.homeLanguages.slice() : (Array.isArray(state && state.homeLanguages) ? state.homeLanguages.slice() : []),
        };
        if (window.AlloPacketPrintCards && typeof window.AlloPacketPrintCards.openStemDiScript === 'function') {
          window.AlloPacketPrintCards.openStemDiScript(st);
          return;
        }
        if (window.AlloPacketHandoff && typeof window.AlloPacketHandoff.ensurePrintCards === 'function') {
          window.AlloPacketHandoff.ensurePrintCards(document, window).then(function (pc) {
            if (pc && typeof pc.openStemDiScript === 'function') pc.openStemDiScript(st);
            else downloadStemDiScript();
          }).catch(function () { downloadStemDiScript(); });
        } else {
          downloadStemDiScript();
        }
      });
    }
    var diBtn = $('download-di-script');
    if (diBtn) {
      diBtn.addEventListener('click', function () { downloadStemDiScript(); });
    }
    var bundleBtn = $('download-bundle');
    if (bundleBtn) {
      bundleBtn.addEventListener('click', function () { downloadStemClassroomBundle(); });
    }

    $('reopen-choose').addEventListener('click', function () { $('reopen-file').click(); });
    $('reopen-file').addEventListener('change', function (e) {
      if (e.target.files && e.target.files[0]) handleReopenFile(e.target.files[0]);
      e.target.value = '';
    });
    $('reopen-close').addEventListener('click', function () { reopenPending = null; $('reopen-note').hidden = true; });
    if ($('reopen-page')) {
      $('reopen-page').addEventListener('click', function (event) {
        var handoff = window.AlloPacketHandoff;
        if (!reopenPending || !handoff || typeof handoff.redirect !== 'function') return;
        event.preventDefault();
        var target = reopenPending;
        reopenPending = null;
        handoff.redirect(target.file, target.href, target.hash).catch(function () { window.location.href = target.href; });
      });
    }
    var reopenBox = $('reopen');
    reopenBox.addEventListener('dragover', function (e) { e.preventDefault(); reopenBox.classList.add('is-dropping'); });
    reopenBox.addEventListener('dragleave', function () { reopenBox.classList.remove('is-dropping'); });
    reopenBox.addEventListener('drop', function (e) {
      e.preventDefault();
      reopenBox.classList.remove('is-dropping');
      if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) handleReopenFile(e.dataTransfer.files[0]);
    });

    if ($('ex-tab-sheets')) $('ex-tab-sheets').addEventListener('click', function () { setLibraryTab('sheets', false); });
    if ($('ex-tab-cases')) $('ex-tab-cases').addEventListener('click', function () { setLibraryTab('cases', false); });
    if ($('ex-library-tabs')) {
      $('ex-library-tabs').addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault();
          setLibraryTab(activeLibraryTab === 'sheets' ? 'cases' : 'sheets', true);
        } else if (e.key === 'Home') {
          e.preventDefault();
          setLibraryTab('sheets', true);
        } else if (e.key === 'End') {
          e.preventDefault();
          setLibraryTab('cases', true);
        }
      });
    }
    if ($('ex-grade-filter')) $('ex-grade-filter').addEventListener('change', renderExplorationSheetList);
    if ($('ex-domain-filter')) $('ex-domain-filter').addEventListener('change', renderExplorationSheetList);
    if ($('ex-sheet-select')) $('ex-sheet-select').addEventListener('change', renderExplorationSheetMeta);
    if ($('ex-download-interactive')) $('ex-download-interactive').addEventListener('click', function () { downloadExplorationSheet('interactive'); });
    if ($('ex-download-paper')) $('ex-download-paper').addEventListener('click', function () { downloadExplorationSheet('paper'); });
    if ($('case-select')) $('case-select').addEventListener('change', renderStemCaseMeta);
    if ($('case-download-interactive')) $('case-download-interactive').addEventListener('click', function () { downloadStemCase('interactive'); });
    if ($('case-download-paper')) $('case-download-paper').addEventListener('click', function () { downloadStemCase('paper'); });
    if ($('stem-open-batch-step')) {
      $('stem-open-batch-step').addEventListener('click', function () {
        gotoStep(3, true);
        if ($('paper-stem-fold')) $('paper-stem-fold').open = true;
        if ($('batch')) $('batch').open = true;
      });
    }
    if ($('stem-reteach-dismiss')) {
      $('stem-reteach-dismiss').addEventListener('click', clearStemReteachFilter);
    }
    if ($('stem-assign-qr-btn')) {
      $('stem-assign-qr-btn').addEventListener('click', openStemAssignModal);
    }
    if ($('stem-assign-close')) {
      $('stem-assign-close').addEventListener('click', closeStemAssignModal);
    }
    if ($('stem-assign-modal')) {
      $('stem-assign-modal').addEventListener('click', function (ev) {
        if (ev.target === $('stem-assign-modal')) closeStemAssignModal();
      });
    }
    if ($('stem-assign-copy-link')) {
      $('stem-assign-copy-link').addEventListener('click', function () {
        var info = buildStemAssignInfo();
        copyStemAssignText(info.url, 'Copied STEM student assignment link.');
      });
    }
    if ($('stem-assign-fullscreen-qr')) {
      $('stem-assign-fullscreen-qr').addEventListener('click', function () {
        var modal = $('stem-assign-modal');
        var isFull = !!(modal && modal.classList.contains('is-qr-fullscreen'));
        setStemAssignFullscreen(!isFull);
      });
    }
    if ($('stem-assign-copy-classroom')) {
      $('stem-assign-copy-classroom').addEventListener('click', function () {
        var info = buildStemAssignInfo();
        copyStemAssignText(info.blurb, 'Copied Google Classroom assignment blurb.');
      });
    }
    document.addEventListener('keydown', function (ev) {
      if (!ev || ev.repeat || ev.isComposing || ev.keyCode === 229 || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      if (ev.key === 'Escape') {
        var modal = $('stem-assign-modal');
        if (modal && !modal.hidden) {
          ev.preventDefault();
          if (modal.classList.contains('is-qr-fullscreen')) {
            setStemAssignFullscreen(false);
            announce('Exited fullscreen QR view.');
          } else {
            closeStemAssignModal();
            announce('Closed assignment QR dialog.');
          }
          return;
        }
        var rNote = $('reopen-note');
        if (rNote && !rNote.hidden) {
          ev.preventDefault();
          reopenPending = null;
          rNote.hidden = true;
          if ($('reopen-choose') && typeof $('reopen-choose').focus === 'function') $('reopen-choose').focus();
          announce('Closed file notice.');
          return;
        }
        var reteach = $('stem-reteach-banner');
        if (reteach && !reteach.hidden) {
          ev.preventDefault();
          clearStemReteachFilter();
        }
        return;
      }
      if ((ev.key === 'c' || ev.key === 'C') && !isEditableTarget(ev.target)) {
        ev.preventDefault();
        toggleCvdPalette();
      }
    });
    bindRovingNav(document.querySelector('ol.steps'), '.step-tab[data-go]');
    bindRovingNav($('lab-filters'), 'button[data-lab-filter]');
    window.addEventListener('hashchange', function () { applyHashRoute(); });

    $('forget').addEventListener('click', function () {
      try { localStorage.removeItem(STORE_KEY); } catch (_) {}
      if (window.AlloPacketHandoff && typeof window.AlloPacketHandoff.clearSavedQrPublicKey === 'function') window.AlloPacketHandoff.clearSavedQrPublicKey();
      state = defaultState();
      if ($('f-teacher-code')) $('f-teacher-code').value = '';
      if ($('f-qr-key') && $('f-qr-key')._alloQrHelper) $('f-qr-key')._alloQrHelper.sync('');
      setText('forget-said', 'Choices removed on this device.');
      announce('Choices removed on this device.');
      gotoStep(1, false);
    });
  }

  var started = false;
  function start() {
    if (started) return;
    started = true;
    stem = window.AlloPacketStemLab || null;
    loader = window.AlloWordSoundsTakeHome || null;
    bilingualMod = window.AlloPacketStationBilingual || null;
    verifyCore = window.AlloPacketVerify || null;
    explorationSheets = window.AlloStemExplorationSheets || null;

    $('loading').hidden = true;
    if (!stem || !loader) {
      $('load-problem').hidden = false;
      return;
    }
    $('reopen').hidden = false;
    state = recall();
    var helper = window.AlloPacketTeacherDrafts;
    if (helper) drafts = helper.stateEditor({
      editor: 'stem-lab', initial: defaultState(), get: function () { return state; },
      fields: 'f-paper-stem-key',
      capture: function (s) { s.timeMin = String(s.timeMin); },
      validate: function (s) { return /^(stem_circuit|stem_data_explorer|stem_geometry_grid|stem_forces_lever)$/.test(s.activity); },
      apply: function (next, startup) {
        state = next;
        if (startup) return;
        resetPreview();
        built = null;
        drawBilingualPills();
        gotoStep(1, true);
      }
    });
    if (drafts) drafts.loadLocal();
    if ($('f-ws-form')) $('f-ws-form').value = wsNormalizeForm(state.wsForm);
    if ($('f-ws-font')) $('f-ws-font').value = wsNormalizeFontFamily(state.wsFont);
    if ($('f-ws-page-size')) $('f-ws-page-size').value = wsNormalizePageSize(state.wsPageSize);
    if ($('f-ws-reflection')) $('f-ws-reflection').checked = !!state.wsReflection;
    drawBilingualPills();
    renderExplorationSheetList();
    renderStemCaseList();
    ensureSrStatus();
    mountCvdPaletteToggle();
    applyCvdPalette(!!(state && state.cvdPalette));
    wireEvents();
    window.addEventListener('pagehide', resetPreview);
    gotoStep(1, false);
    checkHandoff();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
