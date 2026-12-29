// Shared descriptions, keyboard exploration, audio and analysis for five STEM tools.
// Keep the API available across the early tool registry's upgrade to the full hub.
(function () {
  'use strict';
  var lab = window.StemLab || {};
  function ensureGraphAccessA11yCss() {
    if (typeof document === 'undefined' || !document.head || typeof document.getElementById !== 'function' || document.getElementById('allo-stem-graph-access-w24-a11y-css')) return;
    var st = document.createElement('style');
    st.id = 'allo-stem-graph-access-w24-a11y-css';
    var roots = '[data-graph-access],[data-hint-ladder],[data-rate-panel],[data-features-panel],[data-worked-panel]';
    st.textContent = [
      ':is(' + roots + ') :is(button,input,select,textarea,summary,a[href],[tabindex]:not([tabindex="-1"])):focus-visible, [data-graph-access-explore]:focus-visible { outline: 3px solid #2563eb; outline-offset: 2px; }',
      '@media (prefers-reduced-motion: reduce) {',
      '  :is(' + roots + '), :is(' + roots + ') *, :is(' + roots + ') *::before, :is(' + roots + ') *::after {',
      '    animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important;',
      '  }',
      '}',
      '@media (forced-colors: active) {',
      '  :is(' + roots + '), [data-graph-access-explore] { forced-color-adjust: auto; background: Canvas !important; color: CanvasText !important; border-color: CanvasText !important; }',
      '  :is(' + roots + ') :is(button,summary) { forced-color-adjust: auto; border: 1px solid ButtonText !important; background: ButtonFace !important; color: ButtonText !important; box-shadow: none !important; }',
      '  :is(' + roots + ') :is(input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),textarea,select) { forced-color-adjust: auto; border: 1px solid ButtonText !important; background: Field !important; color: FieldText !important; }',
      '  :is(' + roots + ') :is(input[type="checkbox"],input[type="radio"],input[type="range"]) { forced-color-adjust: auto; accent-color: Highlight; }',
      '  :is(' + roots + ') :is(button[aria-pressed="true"],button[aria-expanded="true"]) { forced-color-adjust: none !important; background: Highlight !important; color: HighlightText !important; border: 2px solid Highlight !important; }',
      '  :is(' + roots + ') :is(table,th,td,fieldset) { forced-color-adjust: auto; border-color: CanvasText !important; }',
      '  :is(' + roots + ') :focus-visible, [data-graph-access-explore]:focus-visible { outline: 3px solid Highlight !important; outline-offset: 2px !important; box-shadow: none !important; }',
      '}'
    ].join('\n');
    document.head.appendChild(st);
  }
  ensureGraphAccessA11yCss();
  (function () {
    if (lab._graphAccess && lab._graphAccess.version >= 2) return;
    var FMIN = 220, FMAX = 880, PANMAX = 0.8, CLICKHZ = 1600, SECONDS = 4;
    function fin(v) { return typeof v === 'number' && isFinite(v); }
    function tOf(t) {
      return function (key, fb) { var v = null; try { v = typeof t === 'function' ? t(key, fb) : null; } catch (e) { v = null; } return (v == null || v === key) ? fb : v; };
    }
    function __alloOneWord(s) { if (String(s).indexOf('1 ') < 0) return s; var irr = { inches: 'inch', boxes: 'box', copies: 'copy', batches: 'batch', categories: 'category', entries: 'entry', halves: 'half', shelves: 'shelf', tries: 'try', classes: 'class', guesses: 'guess', quizzes: 'quiz', feet: 'foot', people: 'person', children: 'child', volcanoes: 'volcano' }; return String(s).replace(/(^|[^\d.,\-−\/:])([Tt]here are )?1 ((?:square|cubic|unit|equal|full|whole|live|alive|dying|new|more|fewer|extra|small|real|complete|separate|shaded|missed|remaining|plotted|turning|significant|decimal|wrong|required|sample|spaceship|part|path|trail|walking|cool|factor|zero|loose|trading|question|bottom|planned|residual|imperial|different|two-way|best-fit) )?((?:dot|row|column|square|tile|unit|piece|part|group|hop|jump|step|cup|stack|point|value|cell|face|block|marker|answer|question|problem|cube|counter|item|round|badge|generation|meter|metre|kilometer|kilometre|centimeter|centimetre|millimeter|millimetre|liter|litre|gram|kilogram|gallon|yard|mile|hectare|acre|teaspoon|tablespoon|ounce|pound|cent|dollar|coin|degree|space|place|side|second|minute|hour|day|week|month|year|apple|sticker|pencil|chair|student|bag|muffin|trial|rule|sector|shot|hundredth|tenth|thousandth|third|fourth|fifth|sixth|eighth|twelfth|quarter|whole|table|plant|marble|card|seat|ball|book|sample|ticket|tick|check|number|crayon|pack|grape|attempt|page|seed|bead|cookie|ribbon|caterpillar|feather|tray|egg|edge|mission|serving|member|dig|field|angle|birth|death|tone|parcel|prime|player|bucket|beat|pet|line|bar|slice|bin|record|response|pair|outlier|orange|crate|disk|mark|length|car|desk|tree|chocolate|challenge|section|hit|spot|landmark|pool|bee|carrot|textbook|elephant|bottle|tub|sneeze|screen|room|pin|ray|diagonal|corner|polygon|survivor|neighbour|neighbor|neighbourhood|observation|pattern|period|change|edit|stop|plan|home|wedge|figure|estimate|layer|wave|word|image|note|lesson|star|color|colour|photo|airport|event|earthquake|quake|eruption|droplet|stage|input|design|topic|case|cycle|pole|location|objective|character|credit|plate|pick|result|sound)s|inches|boxes|copies|batches|categories|entries|halves|shelves|tries|classes|guesses|quizzes|feet|people|children|volcanoes)\b( are| were| have| make| fit| remain| get| meet| need)?/g, function (m, pre, there, mod, noun, verb, at, all) { if (/(?:\b(?:Grade|Row|Column|Group|Team|Player|Level|Round|Step|Set|Part|Page|Table|Type|Day|Week|Stage|Trial|Test|Sample|Question|Problem|Card|Box|Line|Side|Figure|Item|Number|Chapter|Section|Area|Zone|Class|Tier|Unit|Lesson|Module|Generation)|[×÷+*]) $/i.test(all.slice(0, at + pre.length))) return m; if (/^(?:square|cube|round|point|change|group)s$/.test(noun) && /^ (?:to|up|down|into)\b/.test(all.slice(at + m.length))) return m; return pre + (there ? there.replace('are', 'is') : '') + '1 ' + (mod || '') + (irr[noun] || noun.slice(0, -1)) + (verb === ' are' ? ' is' : verb === ' were' ? ' was' : verb === ' have' ? ' has' : verb ? verb + 's' : ''); }).replace(/\b1 (row|group) of (\d+) make\b/g, '1 $1 of $2 makes'); }
    function fill(s, map) { return __alloOneWord(String(s).replace(/\{(\w+)\}/g, function (m, k) { return map && map[k] != null ? String(map[k]) : m; })); }
    // Two decimals, a true minus sign (read as "minus"), no "-0".
    function num(v) {
      if (!fin(v)) return '?';
      var r = Math.round(v * 100) / 100;
      if (r === 0) r = 0;
      var s = String(r);
      return s.charAt(0) === '-' ? '−' + s.slice(1) : s;
    }
    function listOf(items, __alloT) {
      if (items.length < 2) return items.join('');
      return items.slice(0, -1).join(', ') + ' ' + __alloT('stem.graph_access.and', 'and') + ' ' + items[items.length - 1];
    }
    function evalAt(ev, x) { var v; try { v = ev(x); } catch (e) { v = NaN; } return fin(v) ? v : null; }
    function sample(evaluate, xmin, xmax, n) {
      var out = [];
      if (typeof evaluate !== 'function' || !fin(xmin) || !fin(xmax) || !(xmax > xmin)) return out;
      n = fin(n) && n >= 2 ? Math.floor(n) : 201;
      for (var i = 0; i < n; i++) {
        var x = i === n - 1 ? xmax : xmin + (xmax - xmin) * i / (n - 1);
        if (Math.abs(x) < (xmax - xmin) * 1e-12) x = 0;
        out.push({ x: x, y: evalAt(evaluate, x) });
      }
      return out;
    }
    // A jump between two finite samples: a pole or a step, not a steep stretch.
    function jumpAt(ev, x0, y0, x1, y1, span) {
      if (!(Math.abs(y1 - y0) > span)) return null;
      if (!ev) return (y0 > 0) !== (y1 > 0) ? (x0 + x1) / 2 : null;
      var a = x0, b = x1, ya = y0, yb = y1;
      for (var k = 0; k < 30; k++) {
        var m = (a + b) / 2, ym = evalAt(ev, m);
        if (ym === null) return m;
        if (Math.abs(ym - ya) >= Math.abs(yb - ym)) { b = m; yb = ym; } else { a = m; ya = ym; }
      }
      return Math.abs(yb - ya) > span * 1e-3 ? (a + b) / 2 : null;
    }
    // Where the curve stops being defined, between an undefined x and a defined x.
    function edgeAt(ev, xu, xd) {
      if (!ev) return xd;
      for (var k = 0; k < 40; k++) { var m = (xu + xd) / 2; if (evalAt(ev, m) !== null) xd = m; else xu = m; }
      return xd;
    }
    function refineZero(ev, a, ya, b, yb) {
      if (!ev) return a - ya * (b - a) / (yb - ya);
      for (var k = 0; k < 60; k++) {
        var m = (a + b) / 2, ym = evalAt(ev, m);
        if (ym === null) break;
        if (ym === 0) return m;
        if ((ym < 0) === (ya < 0)) { a = m; ya = ym; } else { b = m; yb = ym; }
      }
      return Math.abs(ya) <= Math.abs(yb) ? a : b;
    }
    function refineTurn(ev, a, b, isMax, fallback) {
      if (!ev) return fallback;
      var r = (Math.sqrt(5) - 1) / 2, c = b - r * (b - a), d = a + r * (b - a);
      function f(x) { var v = evalAt(ev, x); return v === null ? Infinity : (isMax ? -v : v); }
      var fc = f(c), fd = f(d);
      for (var k = 0; k < 60; k++) {
        if (fc < fd) { b = d; d = c; fd = fc; c = b - r * (b - a); fc = f(c); }
        else { a = c; c = d; fc = fd; d = a + r * (b - a); fd = f(d); }
      }
      var x = (a + b) / 2, y = evalAt(ev, x);
      if (y === null) return fallback;
      return (isMax ? y >= fallback.y : y <= fallback.y) ? { x: x, y: y } : fallback;
    }
    // Key features of one sampled curve. opts: evaluate, ymin, ymax, zeros (x list from a
    // better root finder; it replaces the sample scan).
    function analyse(samples, opts) {
      opts = opts || {};
      var ev = typeof opts.evaluate === 'function' ? opts.evaluate : null;
      var pts = (Array.isArray(samples) ? samples : []).filter(function (s) { return s && fin(s.x); }).map(function (s) { return { x: s.x, y: fin(s.y) ? s.y : null }; });
      var n = pts.length;
      var out = { defined: false, runs: [], gaps: [], zeros: [], extrema: [], intervals: [], yIntercept: null, ends: { left: null, right: null }, xmin: n ? pts[0].x : 0, xmax: n ? pts[n - 1].x : 0, ymin: opts.ymin, ymax: opts.ymax };
      if (n < 2) return out;
      var xmin = pts[0].x, xmax = pts[n - 1].x, step = (xmax - xmin) / (n - 1);
      var ys = []; pts.forEach(function (p) { if (p.y !== null) ys.push(p.y); });
      if (!ys.length) return out;
      out.defined = true;
      var dataLo = Math.min.apply(null, ys), dataHi = Math.max.apply(null, ys);
      var lo = fin(opts.ymin) ? opts.ymin : dataLo, hi = fin(opts.ymax) ? opts.ymax : dataHi;
      var span = hi > lo ? hi - lo : Math.max(1, Math.abs(hi));
      var flat = span * 1e-9, zeroTol = span * 1e-12;
      function clean(x) { var r = Math.round(x); if (Math.abs(x - r) < Math.max(1e-9, step * 1e-6)) x = r; return x === 0 ? 0 : x; }
      function cleanY(y) { return Math.abs(y) < zeroTol ? 0 : y; }
      var runs = [], cur = null, i, k;
      for (i = 0; i < n; i++) {
        var p = pts[i];
        if (p.y === null) { cur = null; continue; }
        if (cur && jumpAt(ev, pts[i - 1].x, pts[i - 1].y, p.x, p.y, span) !== null) cur = null;
        if (!cur) { cur = []; runs.push(cur); }
        p.i = i; cur.push(p);
      }
      out.runs = runs;
      var first = runs[0][0], lastRun = runs[runs.length - 1], last = lastRun[lastRun.length - 1];
      if (first.i > 0) out.gaps.push({ kind: 'left', x: clean(edgeAt(ev, pts[first.i - 1].x, first.x)) });
      for (k = 1; k < runs.length; k++) {
        var A = runs[k - 1][runs[k - 1].length - 1], B = runs[k][0];
        if (B.i - A.i <= 2) {
          var bx = B.i - A.i === 1 ? jumpAt(ev, A.x, A.y, B.x, B.y, span) : (A.x + B.x) / 2;
          out.gaps.push({ kind: 'break', x: clean(bx === null ? (A.x + B.x) / 2 : bx) });
        } else out.gaps.push({ kind: 'missing', from: clean(edgeAt(ev, pts[A.i + 1].x, A.x)), to: clean(edgeAt(ev, pts[B.i - 1].x, B.x)) });
      }
      if (last.i < n - 1) out.gaps.push({ kind: 'right', x: clean(edgeAt(ev, pts[last.i + 1].x, last.x)) });
      var zeros = out.zeros;
      // Zeros handed in by the root engine are kept as found (two close roots stay two).
      function addZero(x, kind) {
        x = clean(x);
        var near = given && !out.alongAxis ? Math.max(1e-10, step * 1e-6) : step * 0.5;
        for (var z = 0; z < zeros.length; z++) if (Math.abs(zeros[z].x - x) <= near) return;
        zeros.push({ x: x, y: 0, kind: kind });
      }
      out.alongAxis = ys.every(function (y) { return Math.abs(y) <= zeroTol; });
      var given = Array.isArray(opts.zeros);
      if (out.alongAxis) given = true;
      else if (given) opts.zeros.forEach(function (z) { var zx = fin(z) ? z : (z && fin(z.x) ? z.x : null); if (zx !== null && zx >= xmin - 1e-9 && zx <= xmax + 1e-9) addZero(zx, 'cross'); });
      else runs.forEach(function (run) {
        for (var j = 0; j < run.length; j++) {
          var s = run[j];
          if (Math.abs(s.y) <= zeroTol) { addZero(s.x, 'cross'); continue; }
          var t2 = run[j + 1];
          if (t2 && Math.abs(t2.y) > zeroTol && (s.y < 0) !== (t2.y < 0)) addZero(refineZero(ev, s.x, s.y, t2.x, t2.y), 'cross');
        }
      });
      runs.forEach(function (run) {
        var dir = 0;
        for (var j = 1; j < run.length; j++) {
          var dy = run[j].y - run[j - 1].y, d = Math.abs(dy) <= flat ? 0 : (dy > 0 ? 1 : -1);
          if (d === 0) continue;
          if (dir !== 0 && d !== dir) {
            var isMax = dir > 0, at = run[j - 1];
            var e = refineTurn(ev, run[Math.max(0, j - 2)].x, run[j].x, isMax, { x: at.x, y: at.y });
            out.extrema.push({ x: clean(e.x), y: cleanY(e.y), kind: isMax ? 'max' : 'min' });
          }
          dir = d;
        }
      });
      out.extrema.forEach(function (e) { if (!given && Math.abs(e.y) <= Math.max(zeroTol, 1e-9)) addZero(e.x, 'touch'); });
      zeros.sort(function (a, b) { return a.x - b.x; });
      zeros.forEach(function (z, zi) {
        var gap = Infinity;
        if (zi > 0) gap = z.x - zeros[zi - 1].x;
        if (zi < zeros.length - 1) gap = Math.min(gap, zeros[zi + 1].x - z.x);
        var d = Math.max(Math.min(step * 0.5, gap / 2), 1e-6), l = ev ? evalAt(ev, z.x - d) : null, r = ev ? evalAt(ev, z.x + d) : null;
        if (l !== null && r !== null && Math.abs(l) > zeroTol && Math.abs(r) > zeroTol && (l > 0) === (r > 0)) z.kind = 'touch';
      });
      runs.forEach(function (run) {
        var a = run[0], b = run[run.length - 1];
        var cuts = [{ x: a.x, y: a.y }].concat(out.extrema.filter(function (e) { return e.x > a.x && e.x < b.x; })).concat([{ x: b.x, y: b.y }]);
        var level = run.every(function (s) { return Math.abs(s.y - a.y) <= flat * 10; });
        for (var c = 1; c < cuts.length; c++) {
          if (cuts[c].x - cuts[c - 1].x < step * 0.5) continue;
          var dy = cuts[c].y - cuts[c - 1].y;
          out.intervals.push({ from: clean(cuts[c - 1].x), to: clean(cuts[c].x), dir: level || Math.abs(dy) <= flat ? 'constant' : (dy > 0 ? 'increasing' : 'decreasing') });
        }
      });
      if (xmin <= 0 && xmax >= 0) {
        var y0 = null;
        if (ev) y0 = evalAt(ev, 0);
        else pts.forEach(function (p) { if (p.x === 0) y0 = p.y; });
        out.yIntercept = { x: 0, y: y0 === null ? null : cleanY(y0) };
      }
      var reach = Math.max(2, Math.round((n - 1) * 0.04));
      function trend(run, left) {
        if (run.length < 2) return null;
        var s0 = left ? run[0] : run[run.length - 1], s1 = left ? run[Math.min(run.length - 1, reach)] : run[Math.max(0, run.length - 1 - reach)];
        var dy = s0.y - s1.y;
        if (Math.abs(dy) <= span * 0.002) return { trend: 'levels', y: cleanY(s0.y) };
        if (dy > 0) return { trend: fin(opts.ymax) && s0.y > opts.ymax ? 'past_top' : 'increases' };
        return { trend: fin(opts.ymin) && s0.y < opts.ymin ? 'past_bottom' : 'decreases' };
      }
      out.ends = { left: trend(runs[0], true), right: trend(lastRun, false) };
      return out;
    }
    // Plain-language summary. opts: t, name, evaluate, zeros, ymin, ymax, hide {zeros, yIntercept}.
    function describeGraph(samples, opts) {
      opts = opts || {};
      var __alloT = tOf(opts.t), f = analyse(samples, opts), hide = opts.hide || {};
      var lead = opts.name ? fill(__alloT('stem.graph_access.graph_of', 'Graph of {name}.'), { name: opts.name }) : '';
      if (!f.defined) {
        var none = __alloT('stem.graph_access.empty', 'No part of this graph is in the current window.');
        return { text: (lead + ' ' + none).trim(), short: (lead + ' ' + none).trim(), features: f, points: [] };
      }
      var zeros = hide.zeros ? [] : f.zeros.filter(function (z) { return !(hide.yIntercept && z.x === 0); });
      var turns = f.extrema.filter(function (e) { return !(hide.yIntercept && e.x === 0) && !(hide.zeros && e.y === 0); });
      var yint = f.yIntercept && !hide.yIntercept && !(hide.zeros && f.yIntercept.y === 0) ? f.yIntercept : null;
      var parts = [], shortParts = [];
      var gapText = f.gaps.map(function (g) {
        if (g.kind === 'left') return fill(__alloT('stem.graph_access.gap_left', 'There is no graph left of x = {x}.'), { x: num(g.x) });
        if (g.kind === 'right') return fill(__alloT('stem.graph_access.gap_right', 'There is no graph right of x = {x}.'), { x: num(g.x) });
        if (g.kind === 'break') return fill(__alloT('stem.graph_access.gap_break', 'The graph breaks at x = {x}.'), { x: num(g.x) });
        return fill(__alloT('stem.graph_access.gap_missing', 'There is no graph from x = {from} to x = {to}.'), { from: num(g.from), to: num(g.to) });
      });
      parts.push(gapText.length ? gapText.join(' ') : fill(__alloT('stem.graph_access.domain_all', 'It is drawn across the whole window, from x = {from} to x = {to}.'), { from: num(f.xmin), to: num(f.xmax) }));
      var zeroText = hide.zeros ? __alloT('stem.graph_access.zeros_hidden', 'Explore with keys to find where it meets the x-axis.')
        : f.alongAxis ? __alloT('stem.graph_access.zeros_along', 'It lies along the x-axis across this window.')
        : !zeros.length ? __alloT('stem.graph_access.zeros_none', 'It does not meet the x-axis in this window.')
        : fill(__alloT('stem.graph_access.zeros_list', 'It meets the x-axis at {list}.'), { list: listOf(zeros.slice(0, 6).map(function (z) { return 'x = ' + num(z.x) + (z.kind === 'touch' ? ' ' + __alloT('stem.graph_access.zero_touches', '(touching, not crossing)') : ''); }), __alloT) + (zeros.length > 6 ? ' ' + fill(__alloT('stem.graph_access.and_more', 'and {n} more'), { n: zeros.length - 6 }) : '') });
      parts.push(zeroText); shortParts.push(zeroText);
      if (yint) {
        var yText = yint.y === null ? __alloT('stem.graph_access.yint_undefined', 'It is undefined at x = 0, so there is no y-intercept.') : fill(__alloT('stem.graph_access.yint', 'It crosses the y-axis at y = {y}.'), { y: num(yint.y) });
        parts.push(yText); shortParts.push(yText);
      }
      function turnText(e) { return fill(e.kind === 'max' ? __alloT('stem.graph_access.turn_max', 'a local maximum at ({x}, {y})') : __alloT('stem.graph_access.turn_min', 'a local minimum at ({x}, {y})'), { x: num(e.x), y: num(e.y) }); }
      var oscillates = turns.length >= 4;
      if (oscillates) {
        var osc = fill(__alloT('stem.graph_access.oscillates', 'It rises and falls repeatedly, with {n} turning points in this window, including {list}.'), { n: turns.length, list: listOf(turns.slice(0, 2).map(turnText), __alloT) });
        parts.push(osc); shortParts.push(osc);
      } else if (turns.length) {
        var tt = fill(__alloT('stem.graph_access.turning_points', 'It has {list}.'), { list: listOf(turns.map(turnText), __alloT) });
        parts.push(tt); shortParts.push(tt);
      } else parts.push(__alloT('stem.graph_access.no_turns', 'It has no turning points in this window.'));
      if (!oscillates && f.intervals.length) {
        parts.push(fill(__alloT('stem.graph_access.intervals', 'Reading left to right, it is {list}.'), { list: listOf(f.intervals.map(function (iv) {
          var word = iv.dir === 'increasing' ? __alloT('stem.graph_access.increasing', 'increasing') : iv.dir === 'decreasing' ? __alloT('stem.graph_access.decreasing', 'decreasing') : __alloT('stem.graph_access.constant', 'constant');
          return fill(__alloT('stem.graph_access.interval', '{dir} from x = {from} to x = {to}'), { dir: word, from: num(iv.from), to: num(iv.to) });
        }), __alloT) }));
      }
      function trendText(e) { return trendWords(e, __alloT); }
      if (!oscillates && f.ends.left) parts.push(fill(__alloT('stem.graph_access.end_left', 'As x moves left, y {trend}.'), { trend: trendText(f.ends.left) }));
      if (!oscillates && f.ends.right) parts.push(fill(__alloT('stem.graph_access.end_right', 'As x moves right, y {trend}.'), { trend: trendText(f.ends.right) }));
      if (fin(opts.ymin) && fin(opts.ymax)) parts.push(fill(__alloT('stem.graph_access.window', 'Window: x from {x0} to {x1}, y from {y0} to {y1}.'), { x0: num(f.xmin), x1: num(f.xmax), y0: num(opts.ymin), y1: num(opts.ymax) }));
      var points = [];
      zeros.forEach(function (z) { points.push({ x: z.x, y: 0, kind: z.kind === 'touch' ? 'touch' : 'zero' }); });
      if (yint) points.push({ x: 0, y: yint.y, kind: 'yint' });
      turns.forEach(function (e) { points.push({ x: e.x, y: e.y, kind: e.kind }); });
      f.gaps.forEach(function (g) {
        if (g.kind === 'break') points.push({ x: g.x, y: null, kind: 'break' });
        else if (g.kind === 'left') points.push({ x: g.x, y: opts.evaluate ? evalAt(opts.evaluate, g.x) : null, kind: 'start' });
        else if (g.kind === 'right') points.push({ x: g.x, y: opts.evaluate ? evalAt(opts.evaluate, g.x) : null, kind: 'end' });
        else { points.push({ x: g.from, y: opts.evaluate ? evalAt(opts.evaluate, g.from) : null, kind: 'end' }); points.push({ x: g.to, y: opts.evaluate ? evalAt(opts.evaluate, g.to) : null, kind: 'start' }); }
      });
      points.sort(function (a, b) { return a.x - b.x; });
      return { text: [lead].concat(parts).join(' ').trim(), short: [lead].concat(shortParts).join(' ').trim(), features: f, points: points };
    }
    function trendWords(e, __alloT) {
      if (!e) return '';
      if (e.trend === 'levels') return fill(__alloT('stem.graph_access.trend_levels', 'levels off near y = {y}'), { y: num(e.y) });
      if (e.trend === 'past_top') return __alloT('stem.graph_access.trend_past_top', 'increases past the top of the window');
      if (e.trend === 'past_bottom') return __alloT('stem.graph_access.trend_past_bottom', 'decreases past the bottom of the window');
      return e.trend === 'increases' ? __alloT('stem.graph_access.trend_increases', 'increases') : __alloT('stem.graph_access.trend_decreases', 'decreases');
    }
    function featureLabel(kind, __alloT) {
      if (kind === 'zero') return __alloT('stem.graph_access.feature_zero', 'meets the x-axis');
      if (kind === 'touch') return __alloT('stem.graph_access.feature_touch', 'touches the x-axis');
      if (kind === 'yint') return __alloT('stem.graph_access.feature_yint', 'y-intercept');
      if (kind === 'max') return __alloT('stem.graph_access.feature_max', 'local maximum');
      if (kind === 'min') return __alloT('stem.graph_access.feature_min', 'local minimum');
      if (kind === 'break') return __alloT('stem.graph_access.feature_break', 'break in the graph');
      if (kind === 'start') return __alloT('stem.graph_access.feature_start', 'the graph starts here');
      if (kind === 'end') return __alloT('stem.graph_access.feature_end', 'the graph ends here');
      return '';
    }
    // Samples with the key features merged in, in x order, for keyboard stepping.
    function explorePoints(samples, desc, t) {
      var __alloT = tOf(t), out = (Array.isArray(samples) ? samples : []).filter(function (s) { return s && fin(s.x); }).map(function (s) { return { x: s.x, y: fin(s.y) ? s.y : null, kind: '', feature: '' }; });
      var tol = out.length > 1 ? (out[out.length - 1].x - out[0].x) / (out.length - 1) * 1e-6 : 1e-9;
      ((desc && desc.points) || []).forEach(function (p) {
        var item = { x: p.x, y: fin(p.y) ? p.y : null, kind: p.kind, feature: featureLabel(p.kind, __alloT) }, j = 0;
        while (j < out.length && out[j].x < p.x - tol) j++;
        if (j < out.length && Math.abs(out[j].x - p.x) <= tol) {
          if (out[j].feature) item.feature = out[j].feature + ', ' + item.feature;
          out[j] = item;
        } else out.splice(j, 0, item);
      });
      return out;
    }
    function pointText(p, t) {
      var __alloT = tOf(t);
      if (!p) return '';
      var s = p.y === null ? fill(__alloT('stem.graph_access.point_undefined', 'x = {x}, y is undefined'), { x: num(p.x) }) : fill(__alloT('stem.graph_access.point', 'x = {x}, y = {y}'), { x: num(p.x), y: num(p.y) });
      return p.feature ? s + ': ' + p.feature : s;
    }
    function stepIndex(points, index, key) {
      var n = Array.isArray(points) ? points.length : 0;
      if (!n) return { index: -1, handled: false };
      var i = fin(index) && index >= 0 && index < n ? index : -1;
      if (key === 'ArrowRight') return { index: Math.min(n - 1, i + 1), handled: true, edge: i === n - 1 };
      if (key === 'ArrowLeft') return { index: i < 0 ? 0 : Math.max(0, i - 1), handled: true, edge: i === 0 };
      if (key === 'Home') return { index: 0, handled: true };
      if (key === 'End') return { index: n - 1, handled: true };
      if (key === 'PageDown' || key === 'PageUp') {
        var dir = key === 'PageDown' ? 1 : -1;
        for (var j = (i < 0 && dir < 0 ? n : i) + dir; j >= 0 && j < n; j += dir) if (points[j].feature) return { index: j, handled: true };
        return { index: i < 0 ? 0 : i, handled: true, none: true };
      }
      return { index: i, handled: false };
    }
    // Spoken updates, throttled: the first is immediate, a burst collapses to its last.
    var speech = { last: 0, timer: null, pending: null };
    function liveRegion(text) {
      var el = document.getElementById('allo-live-graph-access');
      if (!el) {
        el = document.createElement('div'); el.id = 'allo-live-graph-access';
        el.setAttribute('aria-live', 'polite'); el.setAttribute('aria-atomic', 'true'); el.setAttribute('role', 'status'); el.className = 'sr-only';
        el.style.cssText = 'position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);border:0';
        document.body.appendChild(el);
      }
      el.textContent = ''; el.textContent = text;
    }
    function say(text, announce) {
      if (!text) return;
      var fn = typeof announce === 'function' ? announce : liveRegion, now = Date.now();
      if (!speech.timer && now - speech.last >= 150) { speech.last = now; try { fn(text); } catch (e) {} return; }
      speech.pending = { text: text, fn: fn };
      if (!speech.timer) speech.timer = setTimeout(function () {
        var p = speech.pending; speech.timer = null; speech.pending = null;
        if (p) { speech.last = Date.now(); try { p.fn(p.text); } catch (e) {} }
      }, 150);
    }
    // A button press is its own event: announce now and drop any queued step update.
    function sayNow(text, announce) {
      if (!text) return;
      if (speech.timer) { clearTimeout(speech.timer); speech.timer = null; speech.pending = null; }
      speech.last = Date.now();
      try { (typeof announce === 'function' ? announce : liveRegion)(text); } catch (e) {}
    }
    function stepperKeyDown(e, cfg) {
      cfg = cfg || {};
      var r = stepIndex(cfg.points, cfg.index, e && e.key);
      if (!r.handled) return false;
      if (e.preventDefault) e.preventDefault();
      var __alloT = tOf(cfg.t), text = pointText(cfg.points[r.index], cfg.t);
      if (r.none) text = __alloT('stem.graph_access.no_more_features', 'No more key features this way.') + ' ' + text;
      else if (r.edge) text = __alloT('stem.graph_access.at_edge', 'Edge of the window.') + ' ' + text;
      if (typeof cfg.onMove === 'function' && r.index !== cfg.index) cfg.onMove(r.index);
      say(text, cfg.announce);
      return true;
    }
    // Pitch follows y (log scale between ymin and ymax), pan follows x, a click marks each
    // x-axis crossing, and an undefined stretch or a jump is silence between segments.
    function sonifyPlan(samples, opts) {
      opts = opts || {};
      var pts = (Array.isArray(samples) ? samples : []).filter(function (s) { return s && fin(s.x); });
      if (pts.length < 2) return null;
      var x0 = pts[0].x, x1 = pts[pts.length - 1].x;
      if (!(x1 > x0)) return null;
      for (var i = 1; i < pts.length; i++) if (!(pts[i].x > pts[i - 1].x)) return null;
      var ys = pts.filter(function (p) { return fin(p.y); }).map(function (p) { return p.y; });
      if (!ys.length) return null;
      var lo = fin(opts.ymin) ? opts.ymin : Math.min.apply(null, ys), hi = fin(opts.ymax) ? opts.ymax : Math.max.apply(null, ys);
      if (!(hi > lo)) { lo -= 1; hi += 1; }
      var duration = fin(opts.seconds) && opts.seconds > 0 ? Math.min(20, opts.seconds) : SECONDS;
      var ratio = FMAX / FMIN, ev = typeof opts.evaluate === 'function' ? opts.evaluate : null;
      function frac(x) { return (x - x0) / (x1 - x0); }
      function freq(y) { return FMIN * Math.pow(ratio, Math.min(1, Math.max(0, (y - lo) / (hi - lo)))); }
      var segments = [], cur = null, prev = null;
      pts.forEach(function (p) {
        if (!fin(p.y)) { cur = null; prev = null; return; }
        if (cur && prev && jumpAt(ev, prev.x, prev.y, p.x, p.y, hi - lo) !== null) cur = null;
        if (!cur) { cur = []; segments.push(cur); }
        cur.push(Object.freeze({ t: frac(p.x) * duration, freq: freq(p.y), pan: PANMAX * (2 * frac(p.x) - 1), x: p.x, y: p.y }));
        prev = p;
      });
      var zx = Array.isArray(opts.zeros) ? opts.zeros.map(function (z) { return fin(z) ? z : (z && fin(z.x) ? z.x : null); }).filter(function (z) { return z !== null && z >= x0 && z <= x1; })
        : analyse(pts, { evaluate: ev, ymin: lo, ymax: hi }).zeros.map(function (z) { return z.x; });
      var cues = zx.sort(function (a, b) { return a - b; }).map(function (z) { return Object.freeze({ t: frac(z) * duration, kind: 'zero', x: z, freq: CLICKHZ }); });
      var sounding = 0;
      segments.forEach(function (s) { sounding += s[s.length - 1].t - s[0].t; });
      return Object.freeze({ duration: duration, segments: Object.freeze(segments.map(function (s) { return Object.freeze(s); })), cues: Object.freeze(cues), x0: x0, x1: x1, ymin: lo, ymax: hi, silentFraction: Math.max(0, 1 - sounding / duration) });
    }
    var audio = { ctx: null, handle: null };
    function audioCtx() {
      var SL = window.StemLab;
      try { if (SL && typeof SL.audioContext === 'function') return SL.audioContext(); } catch (e) {}
      if (audio.ctx && audio.ctx.state !== 'closed') { if (audio.ctx.state === 'suspended' && audio.ctx.resume) { try { audio.ctx.resume(); } catch (e) {} } return audio.ctx; }
      var Ctor = window.AudioContext || window.webkitAudioContext;
      if (!Ctor) return null;
      try { audio.ctx = new Ctor(); } catch (e) { audio.ctx = null; }
      return audio.ctx;
    }
    function isMuted() { try { if (typeof window.__alloIsGlobalMuted === 'function' && window.__alloIsGlobalMuted()) return true; } catch (e) {} return !!window._alloGlobalMute; }
    function isPlaying(key) { return !!audio.handle && (key == null || audio.handle.key === key); }
    function stop() { var hd = audio.handle; audio.handle = null; if (hd) hd.stop(); }
    // Call only from a click or key press. Returns { key, duration, stop } or null.
    function playPlan(plan, opts) {
      opts = opts || {};
      stop();
      if (!plan || !plan.segments || opts.muted || isMuted()) return null;
      var ac = audioCtx();
      if (!ac || typeof ac.createOscillator !== 'function' || typeof ac.createGain !== 'function') return null;
      var nodes = [], ended = false, timer = null;
      var handle = { key: opts.key == null ? null : opts.key, duration: plan.duration, stop: function () {} };
      function finish() {
        if (ended) return;
        ended = true; if (timer) clearTimeout(timer);
        if (audio.handle === handle) audio.handle = null;
        if (typeof opts.onEnd === 'function') { try { opts.onEnd(); } catch (e) {} }
      }
      function voice(type, f, at, until, peak) {
        var o = ac.createOscillator(), g = ac.createGain();
        o.type = type; o.frequency.setValueAtTime(f, at);
        g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(peak, at + 0.02);
        g.gain.setValueAtTime(peak, Math.max(at + 0.025, until - 0.03)); g.gain.exponentialRampToValueAtTime(0.0001, until + 0.02);
        o.connect(g);
        nodes.push({ osc: o, gain: g });
        return { o: o, g: g };
      }
      try {
        var t0 = ac.currentTime + 0.06;
        plan.segments.forEach(function (seg) {
          var start = t0 + seg[0].t, end = Math.max(start + 0.05, t0 + seg[seg.length - 1].t);
          var v = voice('sine', seg[0].freq, start, end, 0.09), pan = typeof ac.createStereoPanner === 'function' ? ac.createStereoPanner() : null;
          if (pan) pan.pan.setValueAtTime(seg[0].pan, start);
          for (var j = 1; j < seg.length; j++) {
            v.o.frequency.exponentialRampToValueAtTime(seg[j].freq, t0 + seg[j].t);
            if (pan) pan.pan.linearRampToValueAtTime(seg[j].pan, t0 + seg[j].t);
          }
          if (pan) { v.g.connect(pan); pan.connect(ac.destination); } else v.g.connect(ac.destination);
          v.o.start(start); v.o.stop(end + 0.06);
        });
        plan.cues.forEach(function (c) {
          var at = t0 + c.t, v = voice('triangle', c.freq, at, at + 0.04, 0.08);
          v.g.connect(ac.destination); v.o.start(at); v.o.stop(at + 0.1);
        });
        timer = setTimeout(finish, (plan.duration + 0.35) * 1000);
      } catch (e) {
        nodes.forEach(function (nd) { try { nd.osc.stop(); } catch (er) {} try { nd.osc.disconnect(); } catch (er) {} });
        finish(); return null;
      }
      handle.stop = function () {
        if (ended) return;
        nodes.forEach(function (nd) { try { nd.gain.gain.cancelScheduledValues(0); nd.gain.gain.setValueAtTime(0.0001, ac.currentTime); } catch (e) {} try { nd.osc.stop(); } catch (e) {} try { nd.osc.disconnect(); } catch (e) {} });
        finish();
      };
      audio.handle = handle;
      return handle;
    }
    function speak(text, callTTS) {
      if (!text || isMuted()) return false;
      if (typeof callTTS === 'function') {
        try { var r = callTTS(text, undefined, undefined, { force: true }); if (r && typeof r.catch === 'function') r.catch(function () {}); return true; } catch (e) {}
      }
      try {
        if (window.speechSynthesis && typeof window.SpeechSynthesisUtterance === 'function') {
          var u = new window.SpeechSynthesisUtterance(text); u.rate = 0.95;
          window.speechSynthesis.cancel(); window.speechSynthesis.speak(u); return true;
        }
      } catch (e) {}
      return false;
    }
    // First differences and ratios between consecutive rows, for linear-vs-exponential reasoning.
    function differencesTable(rows) {
      var out = [], dxs = [];
      function r12(v) { var r = Number(v.toPrecision(12)); return r === 0 ? 0 : r; }
      (Array.isArray(rows) ? rows : []).forEach(function (row, i) {
        var x = row && fin(row.x) ? row.x : null, y = row && fin(row.y) ? row.y : null, prev = i > 0 ? out[i - 1] : null;
        var item = { x: x, y: y, dy: null, ratio: null, d2: null };
        if (prev && prev.y !== null && y !== null) { item.dy = r12(y - prev.y); if (prev.y !== 0) item.ratio = r12(y / prev.y); }
        if (prev && prev.dy !== null && item.dy !== null) item.d2 = r12(item.dy - prev.dy);
        if (prev && prev.x !== null && x !== null) dxs.push(x - prev.x);
        out.push(item);
      });
      function same(list) {
        if (list.length < 2 || list.some(function (v) { return v === null; })) return false;
        return list.every(function (v) { return Math.abs(v - list[0]) <= 1e-9 * Math.max(1, Math.abs(list[0])); });
      }
      var diffs = out.slice(1).map(function (r) { return r.dy; }), ratios = out.slice(1).map(function (r) { return r.ratio; }), d2s = out.slice(2).map(function (r) { return r.d2; });
      var equalSteps = dxs.length === out.length - 1 && dxs.length > 0 && same(dxs.length > 1 ? dxs : dxs.concat(dxs));
      var pattern = out.length < 3 ? 'short' : !equalSteps ? 'unequal' : same(diffs) && diffs[0] === 0 ? 'constant' : same(diffs) ? 'linear' : same(ratios) ? 'exponential' : same(d2s) ? 'quadratic' : 'neither';
      return { rows: out, equalSteps: equalSteps, pattern: pattern, difference: same(diffs) ? diffs[0] : null, ratio: same(ratios) ? ratios[0] : null, secondDifference: same(d2s) ? d2s[0] : null };
    }
    function differencesSummary(table, t) {
      var __alloT = tOf(t), p = table && table.pattern;
      if (p === 'short') return __alloT('stem.graph_access.diff_short', 'Add more rows to compare differences.');
      if (p === 'unequal') return __alloT('stem.graph_access.diff_unequal', 'The x steps are not equal, so the differences cannot be compared.');
      if (p === 'constant') return __alloT('stem.graph_access.diff_constant', 'Every difference is 0: y stays the same.');
      if (p === 'linear') return fill(__alloT('stem.graph_access.diff_linear', 'Each equal step in x adds the same amount ({d}) to y: a linear pattern.'), { d: num(table.difference) });
      if (p === 'exponential') return fill(__alloT('stem.graph_access.diff_exponential', 'Each equal step in x multiplies y by the same factor ({r}): an exponential pattern.'), { r: num(table.ratio) });
      if (p === 'quadratic') return fill(__alloT('stem.graph_access.diff_quadratic', 'The differences change by the same amount ({d}) each step: a quadratic pattern.'), { d: num(table.secondDifference) });
      return __alloT('stem.graph_access.diff_neither', 'Neither the differences nor the ratios are constant.');
    }
    // Function Grapher's nine families, so another tool can hand a curve over exactly.
    function familyValue(type, a, b, c, x) {
      if (type === 'linear') return a * x + b;
      if (type === 'quadratic') return a * x * x + b * x + c;
      if (type === 'trig') return a * Math.sin(b * x + c);
      if (type === 'cubic') return a * x * x * x + b * x + c;
      if (type === 'exponential') return a * Math.exp(b * x) + c;
      if (type === 'absolute') return a * Math.abs(x + b) + c;
      if (type === 'sqrt') return a * Math.sqrt(x + b) + c;
      if (type === 'log') return a * Math.log(x + b) + c;
      if (type === 'rational') return a / (x + b) + c;
      return NaN;
    }
    var MATCH_XS = [-3.7, -2.6, -1.45, -0.55, 0.35, 1.2, 2.15, 3.05, 3.9, 4.65];
    function solveLinear(M, v) {
      var n = v.length, A = M.map(function (row, i) { return row.concat([v[i]]); });
      for (var c = 0; c < n; c++) {
        var p = c;
        for (var r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
        if (Math.abs(A[p][c]) < 1e-12) return null;
        var tmp = A[c]; A[c] = A[p]; A[p] = tmp;
        for (var r2 = 0; r2 < n; r2++) if (r2 !== c) { var f = A[r2][c] / A[c][c]; for (var k = c; k <= n; k++) A[r2][k] -= f * A[c][k]; }
      }
      return A.map(function (row, i) { return row[n] / row[i]; });
    }
    // The family and slider values (a, b, c on 0.1 steps within [-5, 5]) that reproduce the
    // curve exactly at ten probe points, or null.
    function matchFamily(evaluate) {
      if (typeof evaluate !== 'function') return null;
      var ys = MATCH_XS.map(function (x) { return evalAt(evaluate, x); });
      if (ys.filter(function (y) { return y !== null; }).length < 4) return null;
      var scale = 1;
      ys.forEach(function (y) { if (y !== null) scale = Math.max(scale, Math.abs(y)); });
      function r1(v) { var r = Math.round(v * 10) / 10; return r === 0 ? 0 : r; }
      function verify(type, a, b, c) {
        if (![a, b, c].every(function (v) { return fin(v) && Math.abs(v) <= 5 + 1e-9; })) return false;
        var used = 0;
        for (var i = 0; i < MATCH_XS.length; i++) {
          var f = familyValue(type, a, b, c, MATCH_XS[i]), ok = fin(f);
          if (ok !== (ys[i] !== null)) return false;
          if (!ok) continue;
          used++;
          if (Math.abs(f - ys[i]) > 1e-6 * scale) return false;
        }
        return used >= 4;
      }
      function tryFit(type, basis, map) {
        var rows = [], vals = [];
        for (var i = 0; i < MATCH_XS.length; i++) {
          var r = basis(MATCH_XS[i]), ok = r.every(fin);
          if (ok !== (ys[i] !== null)) return null;
          if (ok) { rows.push(r); vals.push(ys[i]); }
        }
        if (rows.length < 4) return null;
        var m = rows[0].length, M = [], v = [];
        for (var p = 0; p < m; p++) { M.push([]); v.push(0); for (var q = 0; q < m; q++) M[p].push(0); }
        rows.forEach(function (row, k) { for (var p2 = 0; p2 < m; p2++) { v[p2] += row[p2] * vals[k]; for (var q2 = 0; q2 < m; q2++) M[p2][q2] += row[p2] * row[q2]; } });
        var sol = solveLinear(M, v);
        if (!sol) return null;
        var cands = map(sol) || [];
        for (var j = 0; j < cands.length; j++) {
          var a = r1(cands[j][0]), b = r1(cands[j][1]), c = r1(cands[j][2]);
          if (verify(type, a, b, c)) return { type: type, a: a, b: b, c: c };
        }
        return null;
      }
      var hit = tryFit('linear', function (x) { return [x, 1]; }, function (p) { return [[p[0], p[1], 0]]; })
        || tryFit('quadratic', function (x) { return [x * x, x, 1]; }, function (p) { return Math.abs(p[0]) < 1e-9 ? [] : [p]; })
        || tryFit('cubic', function (x) { return [x * x * x, x, 1]; }, function (p) { return Math.abs(p[0]) < 1e-9 ? [] : [p]; });
      if (hit) return hit;
      var families = ['exponential', 'absolute', 'sqrt', 'log', 'rational', 'trig'];
      function basisFor(type, b) {
        if (type === 'exponential') return function (x) { return [Math.exp(b * x), 1]; };
        if (type === 'absolute') return function (x) { return [Math.abs(x + b), 1]; };
        if (type === 'sqrt') return function (x) { return [Math.sqrt(x + b), 1]; };
        if (type === 'log') return function (x) { return [Math.log(x + b), 1]; };
        if (type === 'rational') return function (x) { return [1 / (x + b), 1]; };
        return function (x) { return [Math.sin(b * x), Math.cos(b * x)]; };
      }
      function mapFor(type, b) {
        if (type === 'trig') return function (p) {
          var amp = Math.sqrt(p[0] * p[0] + p[1] * p[1]), ph = Math.atan2(p[1], p[0]);
          if (amp < 1e-9) return [];
          var alt = ph > 0 ? ph - Math.PI : ph + Math.PI;
          return [[amp, b, ph], [-amp, b, alt]];
        };
        return function (p) { return Math.abs(p[0]) < 1e-9 ? [] : [[p[0], b, p[1]]]; };
      }
      // Positive b first, so sin(x) comes back as a = 1, b = 1 rather than a = -1, b = -1.
      for (var fi = 0; fi < families.length; fi++) {
        for (var bi = 0; bi <= 100; bi++) {
          var b = bi <= 50 ? bi / 10 : (50 - bi) / 10;
          if (b === 0 && (families[fi] === 'exponential' || families[fi] === 'trig')) continue;
          hit = tryFit(families[fi], basisFor(families[fi], b), mapFor(families[fi], b));
          if (hit) return hit;
        }
      }
      return null;
    }
    // Canvas and SVG colours per app theme, each curve with its own dash so colour is
    // never the only cue. Canvas cannot read CSS var(), so these are literal.
    var PALETTES = {
      light: { bg: '#ffffff', grid: '#c3cedb', axis: '#334155', label: '#1e293b', muted: '#475569', curves: ['#1d4ed8', '#be185d', '#047857', '#b45309', '#6d28d9', '#c2410c'] },
      dark: { bg: '#0f172a', grid: '#3a4a61', axis: '#94a3b8', label: '#e2e8f0', muted: '#cbd5e1', curves: ['#38bdf8', '#f472b6', '#34d399', '#fbbf24', '#a78bfa', '#fb923c'] },
      contrast: { bg: '#000000', grid: '#6b7280', axis: '#ffffff', label: '#ffffff', muted: '#ffffff', curves: ['#ffff00', '#00ffff', '#ffffff', '#ff80ff', '#80ff80', '#ffb366'] }
    };
    var DASHES = [[], [10, 5], [2, 5], [12, 4, 2, 4], [6, 6], [16, 6]];
    function palette(theme) {
      var p = PALETTES[theme] || PALETTES.light;
      return { theme: PALETTES[theme] ? theme : 'light', bg: p.bg, grid: p.grid, axis: p.axis, label: p.label, muted: p.muted,
        curve: function (i) { var k = ((i % 6) + 6) % 6; return { color: p.curves[k], dash: DASHES[k].slice() }; } };
    }
    // A 1-2-5 tick step that keeps labels at least minPx apart.
    function niceStep(range, pixels, minPx) {
      if (!(range > 0) || !(pixels > 0)) return 1;
      var raw = range * (minPx || 40) / pixels, p = Math.pow(10, Math.floor(Math.log(raw) / Math.LN10)), m = raw / p;
      return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * p;
    }
    // Describe / Hear / explore-with-keys controls. cfg: id, t, desc, points, index,
    // samples, sonify, open, onToggle, onIndex, onChange, announce, callTTS, styles.
    function panel(React, cfg) {
      ensureGraphAccessA11yCss();
      cfg = cfg || {};
      var h = React.createElement, __alloT = tOf(cfg.t), id = String(cfg.id || 'graph-access'), st = cfg.styles || {};
      var desc = cfg.desc || { text: '', points: [] }, points = cfg.points || [];
      var idx = fin(cfg.index) && cfg.index >= 0 && cfg.index < points.length ? cfg.index : -1;
      var playing = isPlaying(id);
      function changed() { if (typeof cfg.onChange === 'function') cfg.onChange(); }
      function hear() {
        if (isPlaying(id)) { stop(); sayNow(__alloT('stem.graph_access.sound_stopped', 'Sound stopped.'), cfg.announce); changed(); return; }
        if (isMuted()) { sayNow(__alloT('stem.graph_access.sound_muted', 'Sound is muted. Turn sound on to hear the graph.'), cfg.announce); return; }
        var plan = sonifyPlan(cfg.samples || [], cfg.sonify || {});
        var hd = plan ? playPlan(plan, { key: id, onEnd: changed }) : null;
        if (!hd) { sayNow(__alloT('stem.graph_access.sound_unavailable', 'Sound is not available here.'), cfg.announce); return; }
        sayNow(fill(__alloT('stem.graph_access.sound_playing', 'Playing the graph from left to right in {s} seconds. Higher pitch means a greater y-value, a click marks each x-axis crossing, and silence marks a gap.'), { s: num(plan.duration) }), cfg.announce);
        changed();
      }
      function read() {
        if (isMuted()) { sayNow(__alloT('stem.graph_access.sound_muted', 'Sound is muted. Turn sound on to hear the graph.'), cfg.announce); return; }
        if (!speak(desc.text, cfg.callTTS)) sayNow(desc.text, cfg.announce);
      }
      var row = { display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' };
      return h('div', { 'data-graph-access': id, style: st.wrap },
        h('div', { style: row },
          h('button', { type: 'button', 'data-graph-access-describe': true, 'aria-expanded': !!cfg.open, 'aria-controls': id + '-text', onClick: cfg.onToggle, style: st.button }, __alloT('stem.graph_access.describe', 'Describe this graph')),
          h('button', { type: 'button', 'data-graph-access-hear': playing ? 'playing' : 'idle', onClick: hear, style: st.button }, playing ? __alloT('stem.graph_access.stop', 'Stop') : __alloT('stem.graph_access.hear', 'Hear this graph')),
          cfg.open ? h('button', { type: 'button', 'data-graph-access-read': true, onClick: read, style: st.button }, __alloT('stem.graph_access.read_aloud', 'Read aloud')) : null,
          cfg.extra || null),
        h('p', { id: id + '-text', 'data-graph-access-text': true, hidden: !cfg.open, style: Object.assign({ margin: '8px 0 0', lineHeight: 1.5 }, st.text, cfg.open ? null : { display: 'none' }) }, cfg.open ? desc.text : ''),
        h('div', { role: 'application', tabIndex: 0, 'data-graph-access-explore': true, 'aria-label': __alloT('stem.graph_access.explore_label', 'Explore the graph with keys'), 'aria-describedby': id + '-help',
          onKeyDown: function (e) { stepperKeyDown(e, { points: points, index: idx, t: cfg.t, announce: cfg.announce, onMove: cfg.onIndex }); }, style: Object.assign({ marginTop: 8 }, st.region) },
          h('span', { 'data-graph-access-point': true }, idx >= 0 ? pointText(points[idx], cfg.t) : __alloT('stem.graph_access.explore_start', 'Select this box, then press the Right arrow or Page Down to start.'))),
        h('p', { id: id + '-help', style: Object.assign({ margin: '4px 0 0' }, st.help) }, __alloT('stem.graph_access.explore_help', 'Left and Right arrows step along the curve. Page Down and Page Up jump to the next or previous key feature. Home and End go to the edges.')));
    }
    // ── v2 ── Root x-values from the shared scanner, snapped and kept apart the way analyse()
    // does, so chips, descriptions and sound list the same roots. xs is undefined when the
    // curve is zero at every sample (analyse then says it lies along the axis).
    function zerosOf(evaluate, xmin, xmax) {
      var scan = gcScanRoots(evaluate, xmin, xmax);
      if (scan.error) return { xs: [], scan: scan };
      if (scan.zeroThroughoutSamples) return { xs: undefined, scan: scan };
      var step = (xmax - xmin) / 200, tol = Math.max(1e-9, step * 1e-6), xs = [];
      scan.candidates.forEach(function (c) {
        var x = c.x, r = Math.round(x);
        if (Math.abs(x - r) < tol) x = r;
        if (x === 0) x = 0;
        if (!xs.some(function (o) { return Math.abs(o - x) <= Math.max(1e-10, step * 1e-6); })) xs.push(x);
      });
      return { xs: xs, scan: scan };
    }
    // Average rate of change between two points of one curve.
    function rateOfChange(evaluate, x1, x2) {
      if (typeof evaluate !== 'function' || !fin(x1) || !fin(x2) || x1 === x2) return null;
      var y1 = evalAt(evaluate, x1), y2 = evalAt(evaluate, x2), dy = y1 === null || y2 === null ? null : y2 - y1;
      return { x1: x1, y1: y1, x2: x2, y2: y2, dx: x2 - x1, dy: dy, rate: dy === null ? null : dy / (x2 - x1) };
    }
    // From x1 to x2 in n equal steps, with first differences and ratios.
    function rateSteps(evaluate, x1, x2, n) {
      var rows = [];
      n = fin(n) && n >= 2 ? Math.floor(n) : 4;
      if (typeof evaluate === 'function' && fin(x1) && fin(x2) && x1 !== x2) {
        for (var i = 0; i <= n; i++) { var x = i === n ? x2 : x1 + (x2 - x1) * i / n; rows.push({ x: Number(x.toPrecision(12)), y: evalAt(evaluate, x) }); }
      }
      return differencesTable(rows);
    }
    function sig(v) { if (!fin(v)) return '—'; var r = Number(v.toPrecision(4)); if (r === 0) r = 0; var s = String(r); return s.charAt(0) === '-' ? '−' + s.slice(1) : s; }
    function paren(v) { return fin(v) && v < 0 ? '(' + num(v) + ')' : num(v); }
    // Intervals: { lo, hi, loC, hiC }; an infinite end is always open.
    function iv(lo, hi, loC, hiC) { return { lo: lo, hi: hi, loC: !!loC && fin(lo), hiC: !!hiC && fin(hi) }; }
    function intervalText(list) {
      if (!Array.isArray(list) || !list.length) return '∅';
      return list.map(function (r) {
        if (r.lo === r.hi) return '{' + num(r.lo) + '}';
        return (r.lo === -Infinity ? '(−∞' : (r.loC ? '[' : '(') + num(r.lo)) + ', ' + (r.hi === Infinity ? '∞)' : num(r.hi) + (r.hiC ? ']' : ')'));
      }).join(' ∪ ');
    }
    var FAMILIES = ['linear', 'quadratic', 'cubic', 'trig', 'exponential', 'absolute', 'sqrt', 'log', 'rational'];
    // Exact features of Function Grapher's families, worked out from the rule (not from samples).
    function familyFeatures(type, a, b, c) {
      if (FAMILIES.indexOf(type) < 0 || ![a, b, c].every(fin)) return null;
      function f(x) { return familyValue(type, a, b, c, x); }
      function inf(s) { return s > 0 ? Infinity : -Infinity; }
      var ALL = [iv(-Infinity, Infinity)];
      var o = { exact: true, domain: ALL, range: ALL, inc: [], dec: [], flat: [], extrema: [], ends: [], vAsym: [], hAsym: [], levels: [], breaks: [], period: null };
      function constant(k, dom) {
        o.domain = dom || ALL; o.range = [iv(k, k, true, true)]; o.flat = o.domain;
        if (o.domain[0].lo === -Infinity) o.ends.push({ at: -Infinity, to: k });
        if (o.domain[o.domain.length - 1].hi === Infinity) o.ends.push({ at: Infinity, to: k });
        return o;
      }
      function line(m, q) {
        if (m === 0) return constant(q);
        (m > 0 ? o.inc : o.dec).push(iv(-Infinity, Infinity));
        o.ends.push({ at: -Infinity, to: inf(-m) }, { at: Infinity, to: inf(m) });
        return o;
      }
      if (type === 'linear') return line(a, b);
      if (type === 'quadratic' || type === 'cubic') {
        if (a === 0) return line(b, c);
        if (type === 'quadratic') {
          var xv = -b / (2 * a), yv = f(xv);
          o.range = [a > 0 ? iv(yv, Infinity, true) : iv(-Infinity, yv, false, true)];
          o.dec.push(a > 0 ? iv(-Infinity, xv) : iv(xv, Infinity));
          o.inc.push(a > 0 ? iv(xv, Infinity) : iv(-Infinity, xv));
          o.extrema.push({ x: xv, y: yv, kind: a > 0 ? 'min' : 'max', scope: 'absolute' });
          o.ends.push({ at: -Infinity, to: inf(a) }, { at: Infinity, to: inf(a) });
          return o;
        }
        o.ends.push({ at: -Infinity, to: inf(-a) }, { at: Infinity, to: inf(a) });
        if (b / a >= 0) { (a > 0 ? o.inc : o.dec).push(iv(-Infinity, Infinity)); return o; }
        var r = Math.sqrt(-b / (3 * a)), up = a > 0 ? o.inc : o.dec, down = a > 0 ? o.dec : o.inc;
        up.push(iv(-Infinity, -r), iv(r, Infinity)); down.push(iv(-r, r));
        o.extrema.push({ x: -r, y: f(-r), kind: a > 0 ? 'max' : 'min', scope: 'local' }, { x: r, y: f(r), kind: a > 0 ? 'min' : 'max', scope: 'local' });
        return o;
      }
      if (type === 'trig') {
        if (a === 0 || b === 0) return constant(f(0));
        var P = 2 * Math.PI / Math.abs(b), A = Math.abs(a);
        var rep = function (x) { x = ((x % P) + P) % P; return x > P / 2 + 1e-12 ? x - P : x; };
        var xMax = rep(((a > 0 ? 1 : -1) * Math.PI / 2 - c) / b), xMin = rep(xMax + P / 2);
        o.range = [iv(-A, A, true, true)];
        o.inc.push(iv(xMin, xMin + P / 2)); o.dec.push(iv(xMax, xMax + P / 2));
        o.extrema.push({ x: xMax, y: A, kind: 'max', scope: 'periodic' }, { x: xMin, y: -A, kind: 'min', scope: 'periodic' });
        o.period = { p: P, amp: A, mid: 0 };
        o.ends.push({ at: -Infinity, to: 'osc' }, { at: Infinity, to: 'osc' });
        return o;
      }
      if (type === 'exponential') {
        if (a === 0 || b === 0) return constant(f(0));
        o.range = [a > 0 ? iv(c, Infinity) : iv(-Infinity, c)];
        (a * b > 0 ? o.inc : o.dec).push(iv(-Infinity, Infinity));
        o.hAsym.push(c);
        if (b > 0) o.ends.push({ at: -Infinity, to: c }, { at: Infinity, to: inf(a) });
        else o.ends.push({ at: -Infinity, to: inf(a) }, { at: Infinity, to: c });
        return o;
      }
      if (type === 'absolute') {
        if (a === 0) return constant(c);
        o.range = [a > 0 ? iv(c, Infinity, true) : iv(-Infinity, c, false, true)];
        (a > 0 ? o.dec : o.inc).push(iv(-Infinity, -b)); (a > 0 ? o.inc : o.dec).push(iv(-b, Infinity));
        o.extrema.push({ x: -b, y: c, kind: a > 0 ? 'min' : 'max', scope: 'absolute' });
        o.ends.push({ at: -Infinity, to: inf(a) }, { at: Infinity, to: inf(a) });
        return o;
      }
      if (type === 'sqrt') {
        var sdom = [iv(-b, Infinity, true)];
        if (a === 0) return constant(c, sdom);
        o.domain = sdom; o.range = [a > 0 ? iv(c, Infinity, true) : iv(-Infinity, c, false, true)];
        (a > 0 ? o.inc : o.dec).push(iv(-b, Infinity));
        o.extrema.push({ x: -b, y: c, kind: a > 0 ? 'min' : 'max', scope: 'endpoint' });
        o.ends.push({ at: Infinity, to: inf(a) });
        return o;
      }
      if (type === 'log') {
        var ldom = [iv(-b, Infinity)];
        if (a === 0) return constant(c, ldom);
        o.domain = ldom; (a > 0 ? o.inc : o.dec).push(iv(-b, Infinity)); o.vAsym.push(-b);
        o.ends.push({ at: -b, side: 'right', to: inf(-a) }, { at: Infinity, to: inf(a) });
        return o;
      }
      var rdom = [iv(-Infinity, -b), iv(-b, Infinity)];
      if (a === 0) return constant(c, rdom);
      o.domain = rdom; o.range = [iv(-Infinity, c), iv(c, Infinity)];
      (a > 0 ? o.dec : o.inc).push(iv(-Infinity, -b), iv(-b, Infinity));
      o.vAsym.push(-b); o.hAsym.push(c);
      o.ends.push({ at: -Infinity, to: c }, { at: -b, side: 'left', to: inf(-a) }, { at: -b, side: 'right', to: inf(a) }, { at: Infinity, to: c });
      return o;
    }
    // Features read from one window's samples, for a rule with no family model.
    function windowFeatures(f, evaluate) {
      var o = { exact: false, domain: [], range: [], inc: [], dec: [], flat: [], extrema: [], ends: [], vAsym: [], hAsym: [], levels: [], breaks: [], period: null, window: f ? [f.xmin, f.xmax] : [0, 0] };
      if (!f || !f.defined) return o;
      var ev = typeof evaluate === 'function' ? evaluate : null, span = fin(f.ymax) && fin(f.ymin) && f.ymax > f.ymin ? f.ymax - f.ymin : 1;
      // A value too large to plot at a break is a pole, not a point of the graph.
      function at(x) { if (!ev) return true; var v = evalAt(ev, x); return v !== null && Math.abs(v) < span * 1e6; }
      var lo = f.xmin, loC = true;
      f.gaps.forEach(function (g) {
        if (lo === null) return;
        if (g.kind === 'left') { lo = g.x; loC = at(g.x); }
        else if (g.kind === 'break') { o.breaks.push(g.x); if (at(g.x)) return; o.domain.push(iv(lo, g.x, loC, false)); lo = g.x; loC = false; }
        else if (g.kind === 'missing') { o.domain.push(iv(lo, g.from, loC, at(g.from))); lo = g.to; loC = at(g.to); }
        else { o.domain.push(iv(lo, g.x, loC, at(g.x))); lo = null; }
      });
      if (lo !== null) o.domain.push(iv(lo, f.xmax, loC, true));
      f.runs.map(function (run) {
        var ys = run.map(function (p) { return p.y; });
        f.extrema.forEach(function (e) { if (e.x >= run[0].x && e.x <= run[run.length - 1].x) ys.push(e.y); });
        return [Math.min.apply(null, ys), Math.max.apply(null, ys)];
      }).sort(function (p, q) { return p[0] - q[0]; }).forEach(function (s) {
        var last = o.range[o.range.length - 1];
        if (last && s[0] <= last.hi) last.hi = Math.max(last.hi, s[1]); else o.range.push(iv(s[0], s[1], true, true));
      });
      f.intervals.forEach(function (r) { (r.dir === 'increasing' ? o.inc : r.dir === 'decreasing' ? o.dec : o.flat).push(iv(r.from, r.to)); });
      o.extrema = f.extrema.map(function (e) { return { x: e.x, y: e.y, kind: e.kind, scope: 'local' }; });
      if (f.ends.left) o.ends.push({ at: 'left', trend: f.ends.left });
      if (f.ends.right) o.ends.push({ at: 'right', trend: f.ends.right });
      [f.ends.left, f.ends.right].forEach(function (e) { if (e && e.trend === 'levels' && o.levels.indexOf(e.y) < 0) o.levels.push(e.y); });
      return o;
    }
    // Plain-language rows for the features panel (interval notation for sets).
    function featureRows(o, t) {
      var __alloT = tOf(t);
      if (!o) return [];
      var none = __alloT('stem.graph_access.kf_none', 'none'), nowhere = __alloT('stem.graph_access.kf_nowhere', 'nowhere');
      var every = o.period ? ' ' + fill(__alloT('stem.graph_access.kf_every', '(and again every {p} units along x)'), { p: num(o.period.p) }) : '';
      function ext(e) {
        var s = e.scope === 'absolute' ? (e.kind === 'max' ? __alloT('stem.graph_access.kf_abs_max', 'an absolute maximum at ({x}, {y})') : __alloT('stem.graph_access.kf_abs_min', 'an absolute minimum at ({x}, {y})'))
          : e.scope === 'endpoint' ? (e.kind === 'max' ? __alloT('stem.graph_access.kf_end_max', 'a maximum at the endpoint ({x}, {y})') : __alloT('stem.graph_access.kf_end_min', 'a minimum at the endpoint ({x}, {y})'))
          : e.scope === 'periodic' ? (e.kind === 'max' ? __alloT('stem.graph_access.kf_wave_max', 'maximum value {y} at x = {x}') : __alloT('stem.graph_access.kf_wave_min', 'minimum value {y} at x = {x}'))
          : (e.kind === 'max' ? __alloT('stem.graph_access.turn_max', 'a local maximum at ({x}, {y})') : __alloT('stem.graph_access.turn_min', 'a local minimum at ({x}, {y})'));
        return fill(s, { x: num(e.x), y: num(e.y) });
      }
      function inft(v) { return v === Infinity ? '∞' : v === -Infinity ? '−∞' : num(v); }
      function endText(e) {
        if (e.at === 'left' || e.at === 'right') return fill(e.at === 'left' ? __alloT('stem.graph_access.end_left', 'As x moves left, y {trend}.') : __alloT('stem.graph_access.end_right', 'As x moves right, y {trend}.'), { trend: trendWords(e.trend, __alloT) });
        if (e.to === 'osc') return fill(__alloT('stem.graph_access.kf_end_osc', 'As x → {at}, y keeps rising and falling between {lo} and {hi}.'), { at: inft(e.at), lo: num(o.range[0].lo), hi: num(o.range[0].hi) });
        return fill(__alloT('stem.graph_access.kf_end_to', 'As x → {at}, y → {to}.'), { at: inft(e.at) + (e.side === 'left' ? '⁻' : e.side === 'right' ? '⁺' : ''), to: inft(e.to) });
      }
      var asym = [];
      if (o.vAsym.length) asym.push(fill(__alloT('stem.graph_access.kf_vasym', 'vertical: x = {list}'), { list: o.vAsym.map(num).join(', ') }));
      if (o.hAsym.length) asym.push(fill(__alloT('stem.graph_access.kf_hasym', 'horizontal: y = {list}'), { list: o.hAsym.map(num).join(', ') }));
      if (o.breaks.length) asym.push(fill(__alloT('stem.graph_access.kf_breaks', 'the graph breaks at x = {list}: check for a vertical asymptote or a jump'), { list: o.breaks.map(num).join(', ') }));
      if (o.levels.length) asym.push(fill(__alloT('stem.graph_access.kf_levels', 'it levels off near y = {list} at a window edge'), { list: o.levels.map(num).join(', ') }));
      var rows = [
        { id: 'domain', label: __alloT('stem.graph_access.kf_domain', 'Domain'), value: intervalText(o.domain) },
        { id: 'range', label: __alloT('stem.graph_access.kf_range', 'Range'), value: intervalText(o.range) },
        { id: 'inc', label: __alloT('stem.graph_access.kf_increasing', 'Increasing on'), value: o.inc.length ? intervalText(o.inc) + every : nowhere },
        { id: 'dec', label: __alloT('stem.graph_access.kf_decreasing', 'Decreasing on'), value: o.dec.length ? intervalText(o.dec) + every : nowhere }
      ];
      if (o.flat.length) rows.push({ id: 'flat', label: __alloT('stem.graph_access.kf_constant', 'Constant on'), value: intervalText(o.flat) });
      return rows.concat([
        { id: 'ext', label: __alloT('stem.graph_access.kf_extrema', 'Turning points and extreme values'), value: o.extrema.length ? listOf(o.extrema.map(ext), __alloT) + every : none },
        { id: 'ends', label: __alloT('stem.graph_access.kf_ends', 'End behaviour'), value: o.ends.length ? o.ends.map(endText).join(' ') : none },
        { id: 'asym', label: __alloT('stem.graph_access.kf_asymptotes', 'Asymptotes and breaks'), value: asym.length ? asym.join('; ') : none }
      ]);
    }
    function polyText(terms) {
      var s = '';
      terms.forEach(function (tm) {
        var v = tm[0], body = tm[1];
        if (!v) return;
        var part = body ? (Math.abs(v) === 1 ? body : num(Math.abs(v)) + body) : num(Math.abs(v));
        s += s ? (v < 0 ? ' − ' : ' + ') + part : (v < 0 ? '−' : '') + part;
      });
      return s || '0';
    }
    function factorText(r) { return r === 0 ? 'x' : '(x ' + (r > 0 ? '− ' : '+ ') + num(Math.abs(r)) + ')'; }
    // Three examples per skill; every number in a step comes from evaluating the example.
    function workedSet(kind, t) {
      var __alloT = tOf(t);
      if (kind === 'yint') {
        return [
          { f: function (x) { return 2 * x * x - 3 * x + 5; }, eq: polyText([[2, 'x²'], [-3, 'x'], [5, '']]), sub: '2(0)² − 3(0) + 5', work: '0 − 0 + 5' },
          { f: function (x) { return -x * x * x + 4 * x - 1; }, eq: polyText([[-1, 'x³'], [4, 'x'], [-1, '']]), sub: '−(0)³ + 4(0) − 1', work: '0 + 0 − 1' },
          { f: function (x) { return 3 * Math.pow(2, x) + 1; }, eq: '3·2^x + 1', sub: '3·2^0 + 1', work: '3·1 + 1' }
        ].map(function (ex) {
          var y = evalAt(ex.f, 0);
          return { problem: fill(__alloT('stem.graph_access.we_y_problem', 'Find the y-intercept of f(x) = {eq}.'), { eq: ex.eq }), answer: '(0, ' + num(y) + ')', steps: [
            __alloT('stem.graph_access.we_y_where', 'The y-intercept is where the graph crosses the y-axis, where x = 0.'),
            fill(__alloT('stem.graph_access.we_y_sub', 'Substitute x = 0: f(0) = {expr}.'), { expr: ex.sub }),
            fill(__alloT('stem.graph_access.we_y_work', 'Work it out: {work} = {y}.'), { work: ex.work, y: num(y) }),
            fill(__alloT('stem.graph_access.we_y_point', 'So the graph crosses the y-axis at (0, {y}).'), { y: num(y) })] };
        });
      }
      if (kind === 'transform') {
        return [{ a: 1, h: 2, k: -1 }, { a: -2, h: -1, k: 3 }, { a: 0.5, h: 3, k: 2 }].map(function (p) {
          var f = function (x) { return p.a * (x - p.h) * (x - p.h) + p.k; };
          var eq = 'y = ' + (p.a === 1 ? '' : p.a === -1 ? '−' : num(p.a)) + factorText(p.h) + '²' + (p.k ? (p.k > 0 ? ' + ' : ' − ') + num(Math.abs(p.k)) : '');
          var fx = [];
          if (p.a < 0) fx.push(__alloT('stem.graph_access.we_a_flip', 'flipped over the x-axis'));
          if (Math.abs(p.a) > 1) fx.push(__alloT('stem.graph_access.we_a_stretch', 'stretched vertically (narrower)'));
          if (Math.abs(p.a) < 1) fx.push(__alloT('stem.graph_access.we_a_compress', 'compressed vertically (wider)'));
          var effect = fx.length ? listOf(fx, __alloT) : __alloT('stem.graph_access.we_a_same', 'the same shape as y = x²');
          return { problem: fill(__alloT('stem.graph_access.we_t_problem', 'How is {eq} moved from the parent y = x²?'), { eq: eq }), answer: '(' + num(p.h) + ', ' + num(p.k) + ')', steps: [
            fill(__alloT('stem.graph_access.we_t_form', 'Match it to y = a(x − h)² + k: {eq} has a = {a}, h = {h}, k = {k}.'), { eq: eq, a: num(p.a), h: num(p.h), k: num(p.k) }),
            fill(__alloT('stem.graph_access.we_t_h', 'Inside the square, h = {h}: the graph moves {dir} {n} units.'), { h: num(p.h), n: num(Math.abs(p.h)), dir: p.h > 0 ? __alloT('stem.graph_access.we_right', 'right') : __alloT('stem.graph_access.we_left', 'left') }),
            fill(__alloT('stem.graph_access.we_t_k', 'Outside, k = {k}: the graph moves {dir} {n} units.'), { k: num(p.k), n: num(Math.abs(p.k)), dir: p.k > 0 ? __alloT('stem.graph_access.we_up', 'up') : __alloT('stem.graph_access.we_down', 'down') }),
            fill(__alloT('stem.graph_access.we_t_a', 'The factor a = {a}: the parabola is {effect}.'), { a: num(p.a), effect: effect }),
            fill(__alloT('stem.graph_access.we_t_vertex', 'The vertex moves from (0, 0) to ({h}, {k}). Check: f({h}) = {y}.'), { h: num(p.h), k: num(p.k), y: num(evalAt(f, p.h)) })] };
        });
      }
      if (kind === 'rate') {
        return [
          { f: function (x) { return x * x; }, eq: 'x²', x1: 1, x2: 3 },
          { f: function (x) { return 3 * x - 1; }, eq: '3x − 1', x1: -1, x2: 2 },
          { f: function (x) { return Math.pow(2, x); }, eq: '2^x', x1: 0, x2: 3 }
        ].map(function (ex) {
          var r = rateOfChange(ex.f, ex.x1, ex.x2);
          return { problem: fill(__alloT('stem.graph_access.we_r_problem', 'Find the average rate of change of f(x) = {eq} from x = {x1} to x = {x2}.'), { eq: ex.eq, x1: num(ex.x1), x2: num(ex.x2) }), answer: num(r.rate), steps: [
            fill(__alloT('stem.graph_access.we_r_def', 'Average rate of change = (f({x2}) − f({x1})) ÷ ({x2} − {x1}).'), { x1: paren(ex.x1), x2: num(ex.x2) }),
            fill(__alloT('stem.graph_access.we_r_values', 'Evaluate: f({x1}) = {y1} and f({x2}) = {y2}.'), { x1: num(r.x1), y1: num(r.y1), x2: num(r.x2), y2: num(r.y2) }),
            fill(__alloT('stem.graph_access.we_r_diff', 'Δy = {y2} − {y1} = {dy} and Δx = {x2} − {x1} = {dx}.'), { y2: num(r.y2), y1: paren(r.y1), dy: num(r.dy), x2: num(r.x2), x1: paren(r.x1), dx: num(r.dx) }),
            fill(__alloT('stem.graph_access.we_r_rate', 'Rate = {dy} ÷ {dx} = {rate}: on average, y changes by {rate} for each 1 added to x.'), { dy: num(r.dy), dx: num(r.dx), rate: num(r.rate) })] };
        });
      }
      return [[-2, 3], [-4, 2], [1, 5]].map(function (pr) {
        var B = -(pr[0] + pr[1]), C = pr[0] * pr[1], f = function (x) { return x * x + B * x + C; };
        var eq = polyText([[1, 'x²'], [B, 'x'], [C, '']]), xs = zerosOf(f, -10, 10).xs || [];
        return { problem: fill(__alloT('stem.graph_access.we_z_problem', 'Find the zeros of f(x) = {eq}.'), { eq: eq }), answer: xs.map(num).join(', '), steps: [
          fill(__alloT('stem.graph_access.we_z_set', 'Set f(x) = 0: {eq} = 0.'), { eq: eq }),
          fill(__alloT('stem.graph_access.we_z_pair', 'Find two numbers that multiply to {c} and add to {b}: {p} and {q}.'), { c: num(C), b: num(B), p: num(-pr[0]), q: num(-pr[1]) }),
          fill(__alloT('stem.graph_access.we_z_factor', 'Factor: {factored} = 0.'), { factored: factorText(pr[0]) + factorText(pr[1]) }),
          fill(__alloT('stem.graph_access.we_z_solve', 'A product is 0 only when a factor is 0, so x = {r1} or x = {r2}.'), { r1: num(pr[0]), r2: num(pr[1]) }),
          fill(__alloT('stem.graph_access.we_z_check', 'Check on the graph: it meets the x-axis at x = {list}.'), { list: listOf(xs.map(num), __alloT) })] };
      });
    }
    // Teacher exports: CSV rows, a file download, and printing through a new window that holds
    // the content (window.print() on the tool's own page is ignored in Gemini Canvas).
    function csvText(rows) {
      return rows.map(function (r) { return r.map(function (v) { var s = String(v == null ? '' : v); if (typeof v !== 'number' && /^(?:[\t\r\n\v\f\u00A0\uFEFF ]*[=+\-@|]|[\t\r\n])/.test(s) && !Number.isFinite(Number(s))) s = "'" + s; return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }).join(','); }).join('\n');
    }
    function downloadText(name, text, mime) {
      var url = '', a = null;
      try {
        url = URL.createObjectURL(new Blob([text], { type: (mime || 'text/plain') + ';charset=utf-8' }));
        a = document.createElement('a');
        a.href = url; a.download = name; document.body.appendChild(a); a.click();
        return true;
      } catch (e) { return false; }
      finally {
        if (a && a.parentNode) a.parentNode.removeChild(a);
        if (url) setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, 1000);
      }
    }
    function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
    function sanitizeHtml(rawDocHtml) {
      if (typeof window !== 'undefined' && window.StemLab && typeof window.StemLab.sanitizePrintHtml === 'function') {
        return window.StemLab.sanitizePrintHtml(rawDocHtml, { allowStaticSvg: false });
      }
      var raw = String(rawDocHtml == null ? '' : rawDocHtml);
      var failClosed = function () {
        return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; base-uri \'none\'; form-action \'none\'; object-src \'none\';"><title>Report</title></head><body><pre>' + esc(raw) + '</pre></body></html>';
      };
      if (typeof DOMParser !== 'function') return failClosed();
      try {
        var doc = new DOMParser().parseFromString(raw, 'text/html');
        if (!doc || !doc.documentElement) return failClosed();
        var FORBIDDEN = /^(?:script|iframe|frame|frameset|object|embed|applet|base|link|noscript|template|svg|math|foreignobject|animate|animatemotion|animatetransform|set|discard|use|portal|marquee)$/;
        var cleanCss = function (css) {
          var s = String(css || '');
          for (var pass = 0; pass < 6; pass++) {
            var prev = s;
            s = s.replace(/\/\*[\s\S]*?\*\//g, '')
              .replace(/\\([0-9a-f]{1,6})\s?/gi, function (_, hx) { var cp = parseInt(hx, 16); return (cp > 0 && cp < 0x110000) ? String.fromCodePoint(cp) : ''; })
              .replace(/\\([^\r\n\f0-9a-f])/gi, '$1')
              .replace(/@import\b[^;]*(?:;|$)/gi, '')
              .replace(/expression\s*\([^()]*\)/gi, '').replace(/expression\s*\([^)]*$/gi, '')
              .replace(/-moz-binding\s*:[^;]*(?:;|$)/gi, '').replace(/(^|[;{\s])behavior\s*:[^;]*(?:;|$)/gi, '$1')
              .replace(/(?:-[a-z]+-)?image-set\s*\([^()]*\)/gi, 'none').replace(/(?:-[a-z]+-)?image-set\s*\([^)]*$/gi, 'none')
              .replace(/url\s*\([^()]*\)/gi, 'none').replace(/url\s*\([^)]*$/gi, 'none')
              .replace(/(?:javascript|vbscript)\s*:|data\s*:\s*(?:text\/html|image\/svg)/gi, '');
            if (s === prev) break;
          }
          if (/@import|expression\s*\(|-moz-binding|(?:^|[;{\s])behavior\s*:|(?:javascript|vbscript)\s*:|data\s*:\s*(?:text\/html|image\/svg)|(?:-[a-z]+-)?image-set\s*\(/i.test(s)) return '';
          return s.replace(/</g, '\\3c ');
        };
        var nodes = Array.prototype.slice.call(doc.querySelectorAll('*'));
        for (var i = 0; i < nodes.length; i++) {
          var el = nodes[i];
          if (!el || !el.parentNode) continue;
          var kids = Array.prototype.slice.call(el.childNodes || []);
          for (var ki = 0; ki < kids.length; ki++) {
            var ch = kids[ki];
            if (ch.nodeType === 4) el.replaceChild(doc.createTextNode(ch.nodeValue || ''), ch);
            else if (ch.nodeType === 8 || ch.nodeType === 7) el.removeChild(ch);
          }
          var tag = String(el.tagName || '').toLowerCase();
          if (FORBIDDEN.test(tag)) { el.parentNode.removeChild(el); continue; }
          if (tag === 'style') {
            if (doc.body && doc.body.contains(el)) { el.parentNode.removeChild(el); continue; }
            el.textContent = cleanCss(el.textContent || '');
          } else if (tag === 'meta') {
            var heq = String(el.getAttribute('http-equiv') || '').trim().toLowerCase();
            var mn = String(el.getAttribute('name') || '').trim().toLowerCase();
            if (heq === 'content-security-policy' || (!el.hasAttribute('charset') && mn !== 'viewport' && mn !== 'referrer')) {
              el.parentNode.removeChild(el); continue;
            }
          }
          var attrs = Array.prototype.slice.call(el.attributes || []);
          for (var j = 0; j < attrs.length; j++) {
            var an = String(attrs[j].name || '').trim().toLowerCase();
            var av = String(attrs[j].value || '');
            var compact = av.replace(/[\u0000-\u0020\u007f-\u00a0]+/g, '').toLowerCase();
            if (/^on/.test(an) || an === 'srcdoc' || an === 'formaction' || an === 'xlink:href' || an === 'xmlns:xlink' || an === 'ping' || an === 'background') {
              el.removeAttribute(attrs[j].name); continue;
            }
            if (an === 'style') {
              var st = cleanCss(av);
              if (!st || /@import|expression\s*\(|-moz-binding|(?:^|[;{\s])behavior\s*:|(?:javascript|vbscript)\s*:|data\s*:|(?:-[a-z]+-)?image-set\s*\(/i.test(st)) el.removeAttribute(attrs[j].name);
              else if (st !== av) el.setAttribute(attrs[j].name, st);
              continue;
            }
            if (/^(?:href|src|action|data|poster|cite|longdesc|srcset)$/.test(an)) {
              if (tag === 'a' && an === 'href' && /^(?:https?:\/\/|mailto:|#)/i.test(compact)) el.setAttribute('rel', 'noopener noreferrer');
              else el.removeAttribute(attrs[j].name);
            }
          }
        }
        if (doc.head) {
          var cspMeta = doc.createElement('meta');
          cspMeta.setAttribute('http-equiv', 'Content-Security-Policy');
          cspMeta.setAttribute('content', "default-src 'none'; style-src 'unsafe-inline'; img-src data:; font-src data:; base-uri 'none'; form-action 'none'; object-src 'none';");
          doc.head.insertBefore(cspMeta, doc.head.firstChild);
        }
        return '<!doctype html>' + doc.documentElement.outerHTML;
      } catch (_) { return failClosed(); }
    }
    function printReport(title, rows, extra) {
      var rawLang = String((typeof document !== 'undefined' && document.documentElement && document.documentElement.lang) || 'en').replace(/[^\w-]/g, '') || 'en';
      var isRtl = (typeof document !== 'undefined' && document.documentElement && document.documentElement.dir === 'rtl') || /^(?:ar|he|iw|fa|ur|ps|sd|yi|ckb|dv)(?:-|$)/i.test(rawLang);
      var html = '<!doctype html><html lang="' + esc(rawLang) + '"' + (isRtl ? ' dir="rtl"' : '') + '><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; img-src data:; font-src data:; script-src \'none\'; connect-src \'none\'; base-uri \'none\'; form-action \'none\'; object-src \'none\'"><meta name="referrer" content="no-referrer"><title>' + esc(title) + '</title><style>:root{color-scheme:light;print-color-adjust:exact;-webkit-print-color-adjust:exact}@page{margin:14mm}body{font-family:system-ui,sans-serif;margin:24px;color:#0f172a;background:#fff}table{border-collapse:collapse}th,td{border:1px solid #64748b;padding:4px 8px;text-align:left}pre{white-space:pre-wrap}:focus-visible{outline:3px solid #2563eb;outline-offset:2px}@media (prefers-reduced-motion: reduce){*,*::before,*::after{animation-duration:0.01ms!important;animation-iteration-count:1!important;transition-duration:0.01ms!important;scroll-behavior:auto!important;}}@media (forced-colors: active){body,table,th,td,pre{background:Canvas!important;color:CanvasText!important;border-color:CanvasText!important}:focus-visible{outline:3px solid Highlight!important}}@media print{body{margin:0}}</style></head><body><main><h1>' + esc(title) + '</h1><table><tbody>' +
        rows.map(function (r) { return '<tr><th scope="row">' + esc(r[0]) + '</th><td>' + esc(r[1]) + '</td></tr>'; }).join('') + '</tbody></table>' + (extra ? '<pre>' + esc(extra) + '</pre>' : '') + '</main></body></html>';
      if (typeof window !== 'undefined' && window.StemLab && typeof window.StemLab.openSafePopup === 'function') {
        var slug = String(title || 'report').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'report';
        var res = window.StemLab.openSafePopup(html, slug + '.html', { autoPrint: true, printDelayMs: 250 });
        return !!(res && (res.opened || res.downloaded));
      }
      var w = null;
      try { w = window.open('', '_blank'); } catch (e) { w = null; }
      try { if (w) w.opener = null; } catch (_) {}
      if (!w || !w.document) return false;
      w.document.open();
      w.document.write(sanitizeHtml(html));
      w.document.close();
      setTimeout(function () { try { w.focus(); w.print(); } catch (_) {} }, 250);
      return true;
    }
    // Nudge, strategy, worked step, answer: one more each press.
    function hintLadder(React, cfg) {
      ensureGraphAccessA11yCss();
      cfg = cfg || {};
      var h = React.createElement, __alloT = tOf(cfg.t), st = cfg.styles || {}, steps = Array.isArray(cfg.steps) ? cfg.steps : [], id = String(cfg.id || 'hints');
      if (!steps.length) return null;
      var lv = fin(cfg.level) ? Math.max(0, Math.min(steps.length, Math.floor(cfg.level))) : 0;
      var names = [__alloT('stem.graph_access.hint_nudge', 'Nudge'), __alloT('stem.graph_access.hint_strategy', 'Strategy'), __alloT('stem.graph_access.hint_worked', 'Worked step'), __alloT('stem.graph_access.hint_answer', 'Answer')];
      function more() {
        var next = Math.min(steps.length, lv + 1);
        if (typeof cfg.onLevel === 'function') cfg.onLevel(next);
        sayNow((names[next - 1] || '') + ': ' + steps[next - 1], cfg.announce);
      }
      return h('div', { 'data-hint-ladder': id, 'data-hint-level': lv, style: Object.assign({ marginTop: 8 }, st.card) },
        h('p', { style: Object.assign({ margin: 0, fontWeight: 700 }, st.text) }, __alloT('stem.graph_access.hint_title', 'Hints')),
        lv ? h('ol', { style: Object.assign({ margin: '6px 0', paddingLeft: 22 }, st.text) }, steps.slice(0, lv).map(function (s, i) { return h('li', { key: i, 'data-hint-step': i + 1, style: { marginTop: 4 } }, h('strong', null, (names[i] || '') + ': '), s); })) : null,
        lv < steps.length ? h('button', { type: 'button', 'data-hint-next': lv + 1, onClick: more, style: Object.assign({ marginTop: 6 }, st.button) },
          lv === steps.length - 1 ? __alloT('stem.graph_access.hint_show_answer', 'Show the answer') : lv ? fill(__alloT('stem.graph_access.hint_more', 'Next hint ({n} of {m})'), { n: lv + 1, m: steps.length }) : __alloT('stem.graph_access.hint_next', 'Show a hint')) : null,
        cfg.noXpNote && lv >= steps.length - 1 ? h('p', { style: Object.assign({ margin: '6px 0 0' }, st.help) }, __alloT('stem.graph_access.hint_answer_note', 'Once the answer is shown, this question earns no XP.')) : null);
    }
    // Two points on the curve, a predict-then-check on the direction, a calculation the
    // student can check, a hint ladder, and equal steps that contrast Δy with ratios.
    // cfg: id, t, evaluate, name, key, x1, x2, min, max, step, state, onSet, onCorrect, announce, styles.
    function ratePanel(React, cfg) {
      ensureGraphAccessA11yCss();
      cfg = cfg || {};
      var h = React.createElement, __alloT = tOf(cfg.t), st = cfg.styles || {}, id = String(cfg.id || 'rate'), s = cfg.state || {}, key = String(cfg.key || '');
      function set(patch) { if (typeof cfg.onSet === 'function') cfg.onSet(patch); }
      var r = rateOfChange(cfg.evaluate, cfg.x1, cfg.x2);
      var pred = s.pred && s.pred.key === key ? s.pred.choice : '', shown = s.shown === key, hint = s.hint && s.hint.key === key && fin(s.hint.level) ? s.hint.level : 0;
      var check = s.check && s.check.key === key ? s.check : null, guess = s.guess && s.guess.key === key && typeof s.guess.text === 'string' ? s.guess.text : '';
      var dir = !r || r.dy === null ? '' : Math.abs(r.dy) <= 1e-12 * Math.max(1, Math.abs(r.y1)) ? 'flat' : r.dy > 0 ? 'up' : 'down';
      var line = Object.assign({ margin: '6px 0 0' }, st.text);
      var dirSay = { up: __alloT('stem.graph_access.roc_dir_up', 'Δy is positive, so y goes up from A to B'), down: __alloT('stem.graph_access.roc_dir_down', 'Δy is negative, so y goes down from A to B'), flat: __alloT('stem.graph_access.roc_dir_flat', 'Δy is 0, so y stays the same from A to B') };
      function verdict(choice) {
        if (!dir) return '';
        if (choice === 'unsure') return fill(__alloT('stem.graph_access.roc_look', 'Now look: {dir}.'), { dir: dirSay[dir] });
        return fill(choice === dir ? __alloT('stem.graph_access.roc_match', 'Your prediction matched: {dir}.') : __alloT('stem.graph_access.roc_miss', 'Not what you predicted: {dir}.'), { dir: dirSay[dir] });
      }
      function slider(which, label) {
        var x = which === 'x1' ? cfg.x1 : cfg.x2, vt = pointText({ x: x, y: evalAt(cfg.evaluate, x) }, cfg.t);
        return h('label', { style: Object.assign({ display: 'block', marginTop: 8, fontWeight: 700 }, st.text) }, label + ': ' + vt,
          h('input', { type: 'range', 'data-rate-slider': which, min: cfg.min, max: cfg.max, step: cfg.step, value: x, 'aria-valuetext': vt,
            onChange: function (e) { var v = Number(e.target.value), p = {}; if (fin(v)) { p[which] = v; set(p); } }, style: { display: 'block', width: '100%', minHeight: 28, margin: '4px 0 0' } }));
      }
      function parseGuess(text) {
        var m = /^\s*([−-])?\s*(\d+(?:\.\d*)?|\.\d+)\s*(?:\/\s*(\d+(?:\.\d*)?))?\s*$/.exec(String(text));
        if (!m) return NaN;
        var v = Number(m[2]) / (m[3] ? Number(m[3]) : 1);
        return m[1] ? -v : v;
      }
      function doCheck() {
        if (!r || r.rate === null) return;
        var g = parseGuess(guess), ok = fin(g) && Math.abs(g - r.rate) <= 0.01 + 1e-9 * Math.abs(r.rate);
        set({ check: { key: key, ok: ok } });
        sayNow(ok ? fill(__alloT('stem.graph_access.roc_correct', 'Correct: the average rate of change is {rate}.'), { rate: num(r.rate) }) : __alloT('stem.graph_access.roc_wrong', 'Not yet. Find Δy and Δx, then divide Δy by Δx.'), cfg.announce);
        if (ok && !shown && hint < 4 && typeof cfg.onCorrect === 'function') cfg.onCorrect(key);
      }
      var steps = r && r.dy !== null ? [
        __alloT('stem.graph_access.hint_rate_nudge', 'Average rate of change compares how much y changes with how much x changes.'),
        __alloT('stem.graph_access.hint_rate_strategy', 'Subtract the y-values to get Δy, subtract the x-values in the same order to get Δx, then divide Δy by Δx.'),
        fill(__alloT('stem.graph_access.we_r_diff', 'Δy = {y2} − {y1} = {dy} and Δx = {x2} − {x1} = {dx}.'), { y2: num(r.y2), y1: paren(r.y1), dy: num(r.dy), x2: num(r.x2), x1: paren(r.x1), dx: num(r.dx) }),
        fill(__alloT('stem.graph_access.hint_rate_answer', 'Δy ÷ Δx = {dy} ÷ {dx} = {rate}.'), { dy: num(r.dy), dx: paren(r.dx), rate: num(r.rate) })
      ] : [];
      var table = s.stepsOpen ? rateSteps(cfg.evaluate, cfg.x1, cfg.x2, 4) : null, cell = { padding: '2px 8px', textAlign: 'right' };
      var note = !table ? '' : table.pattern === 'linear' ? __alloT('stem.graph_access.roc_linear_note', 'Equal steps add the same Δy, so the average rate is the same between any two points: a linear function.')
        : table.pattern === 'exponential' ? __alloT('stem.graph_access.roc_exp_note', 'Equal steps multiply y by the same ratio, so Δy keeps changing and the average rate depends on where you look: an exponential function.')
        : table.pattern === 'constant' || table.pattern === 'short' || table.pattern === 'unequal' ? '' : __alloT('stem.graph_access.roc_other_note', 'The Δy values change from step to step, so the average rate depends on which two points you choose.');
      return h('section', { 'data-rate-panel': id, 'aria-labelledby': id + '-title', style: st.wrap },
        h('h3', { id: id + '-title', style: Object.assign({ margin: 0, fontSize: 16, fontWeight: 800 }, st.text) }, __alloT('stem.graph_access.roc_title', 'Average rate of change')),
        h('p', { style: line }, fill(__alloT('stem.graph_access.roc_intro', 'Choose two points on {name}: drag A and B on the graph, or use these sliders.'), { name: cfg.name || 'f(x)' })),
        slider('x1', __alloT('stem.graph_access.roc_point_a', 'Point A')),
        slider('x2', __alloT('stem.graph_access.roc_point_b', 'Point B')),
        !r ? h('p', { role: 'status', style: line }, __alloT('stem.graph_access.roc_same', 'Choose two different x-values.'))
        : r.dy === null ? h('p', { role: 'status', style: line }, __alloT('stem.graph_access.roc_undefined', 'The curve is undefined at A or at B. Move that point onto the curve.'))
        : h('div', null,
          h('fieldset', { 'data-rate-predict': true, style: Object.assign({ borderRadius: 8, padding: '6px 8px', margin: '8px 0 0', minWidth: 0 }, st.card) },
            h('legend', { style: Object.assign({ fontWeight: 700, padding: '0 4px' }, st.text) }, __alloT('stem.graph_access.roc_predict_q', 'Predict first: from A to B, does y go up, go down, or stay the same?')),
            [['up', __alloT('stem.graph_access.roc_up', 'Goes up')], ['down', __alloT('stem.graph_access.roc_down', 'Goes down')], ['flat', __alloT('stem.graph_access.roc_flat', 'Stays the same')], ['unsure', __alloT('stem.graph_access.roc_unsure', 'Not sure yet')]].map(function (o) {
              return h('label', { key: o[0], style: Object.assign({ display: 'flex', alignItems: 'center', gap: 6, minHeight: 32 }, st.text) },
                h('input', { type: 'radio', name: id + '-pred', value: o[0], checked: pred === o[0], onChange: function () { set({ pred: { key: key, choice: o[0] } }); sayNow(verdict(o[0]), cfg.announce); }, style: { width: 18, height: 18, margin: 0, flexShrink: 0 } }), o[1]);
            })),
          pred ? h('p', { 'data-rate-pred-result': pred === 'unsure' ? 'unsure' : pred === dir ? 'match' : 'miss', style: line }, verdict(pred)) : null,
          pred ? h('div', null,
            h('label', { style: Object.assign({ display: 'block', marginTop: 8, fontWeight: 700 }, st.text) }, __alloT('stem.graph_access.roc_try', 'Calculate the average rate of change from A to B'),
              h('input', { type: 'text', inputMode: 'decimal', 'data-rate-guess': true, value: guess, onChange: function (e) { set({ guess: { key: key, text: e.target.value.slice(0, 40) } }); }, onKeyDown: function (e) { if (e.key === 'Enter') { e.preventDefault(); doCheck(); } }, style: Object.assign({ display: 'block', width: '100%', maxWidth: 220, minHeight: 36, marginTop: 4 }, st.input) })),
            h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 6 } },
              h('button', { type: 'button', 'data-rate-check': true, onClick: doCheck, style: st.button }, __alloT('stem.graph_access.roc_check', 'Check my rate')),
              h('button', { type: 'button', 'data-rate-show': true, 'aria-expanded': shown, onClick: function () { set({ shown: shown ? '' : key }); }, style: st.button }, shown ? __alloT('stem.graph_access.roc_hide', 'Hide the calculation') : __alloT('stem.graph_access.roc_show', 'Show the calculation'))),
            check ? h('p', { role: 'status', 'data-rate-check-result': check.ok ? 'correct' : 'wrong', style: line }, check.ok ? fill(__alloT('stem.graph_access.roc_correct', 'Correct: the average rate of change is {rate}.'), { rate: num(r.rate) }) : __alloT('stem.graph_access.roc_wrong', 'Not yet. Find Δy and Δx, then divide Δy by Δx.')) : null,
            shown ? h('p', { 'data-rate-result': true, style: line }, fill(__alloT('stem.graph_access.roc_result', 'Δy = {dy} and Δx = {dx}, so the average rate of change is Δy ÷ Δx = {rate}.'), { dy: num(r.dy), dx: num(r.dx), rate: num(r.rate) })) : null,
            hintLadder(React, { id: id + '-hints', t: cfg.t, steps: steps, level: hint, onLevel: function (n) { set({ hint: { key: key, level: n } }); }, announce: cfg.announce, styles: st, noXpNote: true })) : null,
          h('button', { type: 'button', 'data-rate-steps': true, 'aria-expanded': !!s.stepsOpen, onClick: function () { set({ stepsOpen: !s.stepsOpen }); }, style: Object.assign({ marginTop: 8 }, st.button) }, __alloT('stem.graph_access.roc_steps', 'Compare equal steps from A to B')),
          table ? h('div', { tabIndex: 0, role: 'region', 'aria-label': __alloT('stem.graph_access.roc_steps_caption', 'A to B in four equal steps'), style: { overflowX: 'auto', marginTop: 6 } },
            h('table', { 'data-rate-steps-table': true, style: Object.assign({ borderCollapse: 'collapse', fontFamily: 'monospace' }, st.text) },
              h('caption', { style: { textAlign: 'left', fontWeight: 700 } }, __alloT('stem.graph_access.roc_steps_caption', 'A to B in four equal steps')),
              h('thead', null, h('tr', null, ['x', 'y', 'Δy', __alloT('stem.graph_access.roc_ratio', 'ratio')].map(function (c) { return h('th', { key: c, scope: 'col', style: cell }, c); }))),
              h('tbody', null, table.rows.map(function (row, i) { return h('tr', { key: i }, [row.x, row.y, row.dy, row.ratio].map(function (v, j) { return h('td', { key: j, style: cell }, sig(v)); })); })))) : null,
          table ? h('p', { 'data-rate-steps-summary': table.pattern, style: line }, differencesSummary(table, cfg.t) + (note ? ' ' + note : '')) : null));
    }
    // Domain, range and key features, each predicted first and then revealed.
    // cfg: id, t, info (familyFeatures or windowFeatures), key, state, onSet, announce, styles.
    function featuresPanel(React, cfg) {
      ensureGraphAccessA11yCss();
      cfg = cfg || {};
      var h = React.createElement, __alloT = tOf(cfg.t), st = cfg.styles || {}, id = String(cfg.id || 'features'), s = cfg.state || {}, key = String(cfg.key || ''), info = cfg.info;
      var rows = featureRows(info, cfg.t), same = s.key === key;
      var shown = same && s.revealed && typeof s.revealed === 'object' ? s.revealed : {}, preds = same && s.preds && typeof s.preds === 'object' ? s.preds : {};
      function save(revealed, p) { if (typeof cfg.onSet === 'function') cfg.onSet({ key: key, revealed: revealed, preds: p }); }
      var line = Object.assign({ margin: '6px 0 0' }, st.text);
      var note = !info ? '' : info.exact ? __alloT('stem.graph_access.kf_exact', 'Exact: worked out from the rule of the function, not read off the picture.')
        : fill(__alloT('stem.graph_access.kf_window', 'Estimated from samples between x = {x0} and x = {x1}: only what this window shows, not the whole function.'), { x0: num(info.window[0]), x1: num(info.window[1]) });
      return h('section', { 'data-features-panel': id, 'aria-labelledby': id + '-title', style: st.wrap },
        h('h3', { id: id + '-title', style: Object.assign({ margin: 0, fontSize: 16, fontWeight: 800 }, st.text) }, __alloT('stem.graph_access.kf_title', 'Domain, range and key features')),
        h('p', { style: line }, __alloT('stem.graph_access.kf_intro', 'Predict each feature, then reveal it and compare. Interval notation: [ ] includes an endpoint, ( ) leaves it out, ∪ joins pieces.')),
        note ? h('p', { 'data-features-source': info.exact ? 'exact' : 'window', style: line }, note) : null,
        !rows.length ? h('p', { style: line }, __alloT('stem.graph_access.kf_empty', 'Enter a function to see its features.')) : null,
        rows.map(function (row) {
          var open = !!shown[row.id], pid = id + '-pred-' + row.id, mine = typeof preds[row.id] === 'string' ? preds[row.id] : '';
          return h('div', { key: row.id, 'data-features-row': row.id, style: Object.assign({ marginTop: 8, padding: 8, borderRadius: 8 }, st.card) },
            h('label', { htmlFor: pid, style: Object.assign({ display: 'block', fontWeight: 700 }, st.text) }, row.label),
            h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center', marginTop: 4 } },
              h('input', { id: pid, type: 'text', value: mine, 'aria-describedby': open ? id + '-ans-' + row.id : undefined, onChange: function (e) { var p = Object.assign({}, preds); p[row.id] = e.target.value.slice(0, 200); save(shown, p); }, style: Object.assign({ flex: '1 1 140px', minWidth: 0, minHeight: 36 }, st.input) }),
              h('button', { type: 'button', 'data-features-reveal': row.id, 'aria-expanded': open, 'aria-controls': id + '-ans-' + row.id, onClick: function () { var r = Object.assign({}, shown); r[row.id] = !open; save(r, preds); if (!open) sayNow(row.label + ': ' + row.value, cfg.announce); }, style: st.button },
                open ? __alloT('stem.graph_access.kf_hide', 'Hide') : __alloT('stem.graph_access.kf_reveal', 'Reveal'))),
            h('p', { id: id + '-ans-' + row.id, 'data-features-answer': row.id, hidden: !open, style: Object.assign({}, line, open ? null : { display: 'none' }) },
              open ? row.value + (mine.trim() ? ' ' + fill(__alloT('stem.graph_access.kf_yours', '(You predicted: {v})'), { v: mine.trim() }) : '') : ''));
        }),
        rows.length ? h('button', { type: 'button', 'data-features-reveal-all': true, onClick: function () { var r = {}; rows.forEach(function (row) { r[row.id] = true; }); save(r, preds); }, style: Object.assign({ marginTop: 8 }, st.button) }, __alloT('stem.graph_access.kf_reveal_all', 'Reveal all')) : null);
    }
    // A worked example that fades: example 1 is fully worked, each later one leaves one more
    // final step for the student. cfg: id, t, state, onSet, announce, styles.
    function workedPanel(React, cfg) {
      ensureGraphAccessA11yCss();
      cfg = cfg || {};
      var h = React.createElement, __alloT = tOf(cfg.t), st = cfg.styles || {}, id = String(cfg.id || 'worked'), s = cfg.state || {};
      var kinds = [['zeros', __alloT('stem.graph_access.we_kind_zeros', 'Finding zeros')], ['yint', __alloT('stem.graph_access.we_kind_yint', 'Finding the y-intercept')], ['transform', __alloT('stem.graph_access.we_kind_transform', 'Transformations')], ['rate', __alloT('stem.graph_access.we_kind_rate', 'Rate of change')]];
      var kind = kinds.some(function (k) { return k[0] === s.kind; }) ? s.kind : 'zeros', list = workedSet(kind, cfg.t);
      var idx = fin(s.index) ? Math.max(0, Math.min(list.length - 1, Math.floor(s.index))) : 0, ex = list[idx], n = ex.steps.length, fadeFrom = n - idx;
      var count = fin(s.shown) ? Math.max(1, Math.min(n, Math.floor(s.shown))) : 1;
      var opened = s.opened && typeof s.opened === 'object' ? s.opened : {}, yours = s.yours && typeof s.yours === 'object' ? s.yours : {};
      function set(patch) { if (typeof cfg.onSet === 'function') cfg.onSet(Object.assign({ kind: kind, index: idx, shown: count, opened: opened, yours: yours }, patch)); }
      function go(i) { set({ index: i, shown: 1, opened: {}, yours: {} }); }
      var line = Object.assign({ margin: '6px 0 0' }, st.text);
      return h('section', { 'data-worked-panel': id, 'aria-labelledby': id + '-title', style: st.wrap },
        h('h3', { id: id + '-title', style: Object.assign({ margin: 0, fontSize: 16, fontWeight: 800 }, st.text) }, __alloT('stem.graph_access.we_title', 'Worked examples')),
        h('p', { style: line }, __alloT('stem.graph_access.we_fade_note', 'Study example 1 step by step. Each later example leaves more of the last steps for you to write.')),
        h('div', { role: 'group', 'aria-label': __alloT('stem.graph_access.we_pick', 'Choose a skill'), style: { display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 6 } },
          kinds.map(function (k) { return h('button', { key: k[0], type: 'button', 'data-worked-kind': k[0], 'aria-pressed': k[0] === kind, onClick: function () { set({ kind: k[0], index: 0, shown: 1, opened: {}, yours: {} }); }, style: Object.assign({}, st.button, k[0] === kind ? { fontWeight: 800, borderWidth: 3 } : null) }, k[1]); })),
        h('p', { 'data-worked-problem': true, style: Object.assign({}, line, { fontWeight: 700 }) }, fill(__alloT('stem.graph_access.we_example', 'Example {n} of {m}'), { n: idx + 1, m: list.length }) + ': ' + ex.problem),
        h('ol', { style: Object.assign({ margin: '6px 0 0', paddingLeft: 22 }, st.text) }, ex.steps.slice(0, count).map(function (text, i) {
          if (i < fadeFrom) return h('li', { key: i, 'data-worked-step': i + 1, style: { marginTop: 4 } }, text);
          var tid = id + '-yours-' + i;
          return h('li', { key: i, 'data-worked-step': i + 1, 'data-worked-yours': opened[i] ? 'shown' : 'open', style: { marginTop: 4 } },
            h('label', { htmlFor: tid, style: { display: 'block', fontWeight: 700 } }, __alloT('stem.graph_access.we_your_turn', 'Your turn: write this step, then show it to check.')),
            h('textarea', { id: tid, rows: 2, value: typeof yours[i] === 'string' ? yours[i] : '', onChange: function (e) { var y = Object.assign({}, yours); y[i] = e.target.value.slice(0, 500); set({ yours: y }); }, style: Object.assign({ display: 'block', width: '100%', marginTop: 4 }, st.input) }),
            opened[i] ? h('p', { 'data-worked-check': i + 1, style: line }, fill(__alloT('stem.graph_access.we_compare', 'Compare with: {step}'), { step: text }))
              : h('button', { type: 'button', 'data-worked-show': i + 1, onClick: function () { var o = Object.assign({}, opened); o[i] = true; set({ opened: o }); sayNow(text, cfg.announce); }, style: Object.assign({ marginTop: 4 }, st.button) }, __alloT('stem.graph_access.we_show_step', 'Show this step')));
        })),
        h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 } },
          count < n ? h('button', { type: 'button', 'data-worked-next': true, onClick: function () { set({ shown: count + 1 }); sayNow(count < fadeFrom ? ex.steps[count] : __alloT('stem.graph_access.we_your_turn', 'Your turn: write this step, then show it to check.'), cfg.announce); }, style: st.button }, __alloT('stem.graph_access.we_next_step', 'Show the next step')) : null,
          idx > 0 ? h('button', { type: 'button', 'data-worked-prev': true, onClick: function () { go(idx - 1); }, style: st.button }, __alloT('stem.graph_access.we_prev', 'Previous example')) : null,
          idx < list.length - 1 ? h('button', { type: 'button', 'data-worked-next-example': true, onClick: function () { go(idx + 1); }, style: st.button }, __alloT('stem.graph_access.we_next_example', 'Next example: more steps for you')) : null));
    }
    lab._graphAccess = Object.freeze({
      version: 2, sample: sample, analyse: analyse, describeGraph: describeGraph, explorePoints: explorePoints, pointText: pointText,
      stepIndex: stepIndex, stepperKeyDown: stepperKeyDown, announce: say, announceNow: sayNow, sonifyPlan: sonifyPlan, playPlan: playPlan, stop: stop,
      isPlaying: isPlaying, isMuted: isMuted, speak: speak, differencesTable: differencesTable, differencesSummary: differencesSummary,
      familyValue: familyValue, matchFamily: matchFamily, palette: palette, niceStep: niceStep, formatNumber: num, fill: fill, panel: panel,
      scanRoots: gcScanRoots, zerosOf: zerosOf, rateOfChange: rateOfChange, rateSteps: rateSteps, intervalText: intervalText, familyFeatures: familyFeatures,
      windowFeatures: windowFeatures, featureRows: featureRows, workedSet: workedSet, hintLadder: hintLadder, ratePanel: ratePanel, featuresPanel: featuresPanel, workedPanel: workedPanel,
      csvText: csvText, downloadText: downloadText, printReport: printReport
    });
  })();
  // The one root engine (calculator Analyze, chips, descriptions and sound in both tools).
  // Numerical candidates, with a substitution residual and the search interval attached.
  function gcScanRoots(evaluate, min, max) {
    var count=500,tolerance=1e-8,results=[],invalid=0;
    if(!Number.isFinite(min)||!Number.isFinite(max)||max<=min||!Number.isFinite(max-min))return {candidates:[],error:'Choose a finite increasing x interval.',errorCode:'interval'};
    var step=(max-min)/count,xTolerance=Math.max(1e-10,step*1e-6),samples=[];
    function value(x){try{var y=evaluate(x);if(typeof y==='number'&&Number.isFinite(y))return y;}catch(e){}invalid++;return NaN;}
    function add(x,y,method,lo,hi){
      if(!Number.isFinite(y)||Math.abs(y)>tolerance)return;
      if(results.some(function(r){return Math.abs(r.x-x)<=xTolerance;}))return;
      results.push({x:x,residual:Math.abs(y),method:method,bracket:[lo,hi]});
    }
    for(var i=0;i<=count;i++){var x=min+(max-min)*(i/count),y=value(x);samples.push({x:x,y:y});if(y===0)add(x,y,'sample zero',x,x);}
    if(samples.every(function(sample){return sample.y===0;}))return {candidates:[],zeroThroughoutSamples:true,interval:[min,max],samples:count+1,step:step,tolerance:tolerance,invalidEvaluations:invalid};
    for(var j=1;j<samples.length;j++){
      var a=samples[j-1],b=samples[j];
      if(!Number.isFinite(a.y)||!Number.isFinite(b.y)||a.y===0||b.y===0||Math.sign(a.y)===Math.sign(b.y))continue;
      var lo=a.x,hi=b.x,yl=a.y,best=Math.abs(a.y)<Math.abs(b.y)?a:b;
      for(var k=0;k<64;k++){
        var mid=lo+(hi-lo)/2;if(mid===lo||mid===hi)break;
        var ym=value(mid);if(!Number.isFinite(ym)){best=null;break;}
        if(!best||Math.abs(ym)<Math.abs(best.y))best={x:mid,y:ym};
        if(ym===0){lo=hi=mid;break;}
        if(Math.sign(yl)!==Math.sign(ym))hi=mid;else{lo=mid;yl=ym;}
      }
      // A jump can change sign without approaching zero. Require substantial residual reduction.
      if(best&&Math.abs(best.y)<=Math.max(Math.abs(a.y),Math.abs(b.y))*1e-4)add(best.x,best.y,'sign change',lo,hi);
    }
    // A local minimum of |f| can reveal a touching root that a sign-change scan misses.
    for(var m=1;m<samples.length-1;m++){
      var left=samples[m-1],center=samples[m],right=samples[m+1];
      if(!Number.isFinite(left.y)||!Number.isFinite(center.y)||!Number.isFinite(right.y)||center.y===0||!(Math.abs(center.y)<Math.abs(left.y)&&Math.abs(center.y)<Math.abs(right.y)))continue;
      var l=left.x,r=right.x,ratio=(Math.sqrt(5)-1)/2,c=r-ratio*(r-l),e=l+ratio*(r-l),fc=value(c),fe=value(e);
      for(var n=0;n<48&&Number.isFinite(fc)&&Number.isFinite(fe);n++){
        if(Math.abs(fc)<Math.abs(fe)){r=e;e=c;fe=fc;c=r-ratio*(r-l);fc=value(c);}
        else{l=c;c=e;fc=fe;e=l+ratio*(r-l);fe=value(e);}
      }
      var cx=Math.abs(fc)<Math.abs(fe)?c:e,cy=Math.abs(fc)<Math.abs(fe)?fc:fe;
      if(Math.abs(cy)<=Math.max(Math.abs(left.y),Math.abs(right.y))*1e-4)add(cx,cy,'touching-root candidate',l,r);
    }
    // A root on a window edge (sin x at ±2π) has no sign change inside the window; the
    // edge value must also be far below its neighbour's, so a decaying tail is not one.
    [[samples[0],samples[1]],[samples[count],samples[count-1]]].forEach(function(p){
      var s=p[0],nb=p[1];
      if(Number.isFinite(s.y)&&s.y!==0&&Number.isFinite(nb.y)&&Math.abs(s.y)<=tolerance&&Math.abs(s.y)<=Math.abs(nb.y)*1e-4)add(s.x,s.y,'window edge',s.x,s.x);
    });
    results.sort(function(a,b){return a.x-b.x;});
    return {candidates:results,interval:[min,max],samples:count+1,step:step,tolerance:tolerance,invalidEvaluations:invalid};
  }
  window.__alloGraphAccess = lab._graphAccess;
})();
