// Concrete models for the short math lessons. The same factory is embedded
// in the self-contained student files. No DOM, responses or session data.
(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) module.exports = factory;
  else root.AlloPacketMathModels = factory;
})(typeof window === 'object' ? window : globalThis, function mathModels() {
  'use strict';
  var ink = '#183b42', teal = '#07665b', blue = '#1d498b';
  function rect(x, y, w, h, fill, weight) {
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h +
      '" fill="' + (fill || 'none') + '" stroke="' + ink + '" stroke-width="' + (weight || 1.5) + '"/>';
  }
  function line(x, y, a, b, weight) {
    return '<line x1="' + x + '" y1="' + y + '" x2="' + a + '" y2="' + b + '" stroke="' + ink +
      '" stroke-width="' + (weight || 2) + '"/>';
  }
  function dot(x, y, r, fill) {
    return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" stroke="' + ink + '" fill="' + fill + '"/>';
  }
  function text(x, y, label, size) {
    return '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-family="system-ui,sans-serif" font-size="' +
      (size || 17) + '" font-weight="600" fill="' + ink + '">' + label + '</text>';
  }
  // All shapes use fixed labels and numeric positions. A visible text readout
  // accompanies each changing graphic and is announced by the host.
  function picture(w, h, shapes) {
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" aria-hidden="true" focusable="false">' + shapes + '</svg>';
  }
  function ruler(paper, low, high, benchmark) {
    if (paper && (low == null || high == null)) { low = 0; high = 20; }
    var span = Math.max(1, high - low);
    var tickStep = span <= 24 ? 1 : span <= 60 ? 5 : 10;
    var firstTick = Math.ceil(low / tickStep) * tickStep;
    var pxPerUnit = span <= 24 ? 22 : (440 / span);
    var width = Math.round(20 + pxPerUnit * span);
    var shapes = line(20, 70, width, 70);
    var markAt = benchmark != null ? benchmark : (low <= 10 && high >= 10 ? 10 : (low <= 0 && high >= 0 ? 0 : null));
    for (var i = firstTick, idx = 0; i <= high; i += tickStep, idx++) {
      var x = Math.round((20 + pxPerUnit * (i - low)) * 10) / 10;
      var heavy = (markAt != null && i === markAt) || i === 0 || (tickStep === 1 && i % 10 === 0);
      shapes += line(x, 62, x, 78, heavy ? 4 : 2);
      var lbl = i < 0 ? '−' + Math.abs(i) : String(i);
      var stagger = !paper && span <= 24 && (Math.abs(idx) % 2 === 1);
      shapes += text(x, paper ? 100 : stagger ? 117 : 97, lbl, paper ? 15 : span > 24 ? 14 : 20);
    }
    if (markAt != null && (markAt - firstTick) % tickStep !== 0 && markAt >= low && markAt <= high) {
      var mx = Math.round((20 + pxPerUnit * (markAt - low)) * 10) / 10;
      shapes += line(mx, 60, mx, 80, 4);
      shapes += text(mx, 97, markAt < 0 ? '−' + Math.abs(markAt) : String(markAt), 15);
    }
    return { shapes: shapes, pxPerUnit: pxPerUnit, width: width + 20 };
  }
  function lineBenchmark(spec) {
    if (spec.ones) return null;
    if (spec.benchmark != null && isFinite(Number(spec.benchmark))) return Number(spec.benchmark);
    var end = spec.start + spec.distance;
    if (spec.start >= 0 && spec.start <= 20 && end >= 0 && end <= 20 &&
        ((spec.start < 10 && end > 10) || (spec.start > 10 && end < 10) || spec.start === 10 || end === 10)) {
      return 10;
    }
    if ((spec.start < 0 && end > 0) || (spec.start > 0 && end < 0)) return 0;
    if (spec.distance > 0) {
      var up10 = Math.ceil(spec.start / 10) * 10;
      return up10 === spec.start ? spec.start + 10 : up10;
    }
    if (spec.distance < 0) {
      var down10 = Math.floor(spec.start / 10) * 10;
      return down10 === spec.start ? spec.start - 10 : down10;
    }
    return 10;
  }
  function lineBounds(spec) {
    var end = spec.start + spec.distance;
    var bm = lineBenchmark(spec);
    var classic = spec.min == null && spec.max == null && spec.benchmark == null &&
      spec.start >= 0 && spec.start <= 20 && end >= 0 && end <= 20;
    if (classic) return { min: 0, max: 20, classic: true, benchmark: spec.ones ? null : 10 };
    var loVal = Math.min(spec.start, end, bm != null ? bm : spec.start);
    var hiVal = Math.max(spec.start, end, bm != null ? bm : spec.start);
    var span = Math.max(4, hiVal - loVal);
    var pad = span > 30 ? 10 : 4;
    return {
      min: spec.min != null ? Number(spec.min) : loVal - pad,
      max: spec.max != null ? Number(spec.max) : hiVal + pad,
      classic: false,
      benchmark: bm
    };
  }
  function numberLine(spec, first, second, marked) {
    // Give each tick more room on a phone. Keep a stable span for the
    // strategy and extend it if the student explores beyond that range.
    var bounds = lineBounds(spec);
    var middle = spec.start + first;
    var low, high;
    if (bounds.classic) {
      low = Math.min(middle, middle + second, spec.ones ? Math.max(0, spec.start - 3) : 3);
      high = Math.max(middle, middle + second, spec.ones ? Math.min(20, spec.start + 6) : 17);
    } else {
      low = Math.min(bounds.min, middle, middle + second);
      high = Math.max(bounds.max, middle, middle + second);
    }
    var r = ruler(false, low, high, bounds.benchmark);
    var shapes = r.shapes;
    var px = r.pxPerUnit;
    var x = 20 + px * (spec.start - low);
    shapes += dot(x, 70, 7, 'white');
    function jump(n, color) {
      if (!n) return;
      var end = x + n * px, side = n > 0 ? 1 : -1;
      var top = Math.abs(n) === 1 ? 21 : 0;
      shapes += '<path d="M' + x + ' 59 Q' + ((x + end) / 2) + ' ' + top + ' ' + end + ' 56' +
        ' l' + (-9 * side) + ' -6 m' + (9 * side) + ' 6 l' + (3 * side) + ' -11" stroke="' + color +
        '" stroke-width="3" fill="none"/>';
      x = end;
    }
    if (spec.ones) {
      for (var i = 0; i < Math.abs(first); i++) jump(Math.sign(first), teal);
    } else {
      jump(first, teal);
      if (marked) shapes += rect(x - 6, 64, 12, 12, 'white', 3);
      jump(second, blue);
    }
    if (first || second) shapes += dot(x, 70, 5, ink);
    return picture(r.width, 123, shapes);
  }
  function doubleNumberLine(spec, groups) {
    var maxG = Math.max(spec.maxScale || 8, (spec.scale || 1) + 1, groups || 1);
    var w = 480, left = 64, right = 452, spanW = right - left;
    var shapes = '';
    var unitA = spec.unitA || 'Part A', unitB = spec.unitB || 'Part B';
    var targetScale = spec.scale || 1;
    var findB = spec.find !== 'a';
    shapes += text(32, 34, unitA.slice(0, 8), 12) + text(32, 92, unitB.slice(0, 8), 12);
    shapes += line(left, 30, right, 30, 2.5) + line(left, 88, right, 88, 2.5);
    for (var i = 0; i <= maxG; i++) {
      var x = Math.round((left + (spanW * i / maxG)) * 10) / 10;
      var active = i <= groups;
      shapes += line(x, 22, x, 38, i === groups ? 3.5 : 2);
      shapes += line(x, 80, x, 96, i === groups ? 3.5 : 2);
      if (i > 0 && active) {
        var prevX = Math.round((left + (spanW * (i - 1) / maxG)) * 10) / 10;
        shapes += '<path d="M' + prevX + ' 22 Q' + ((prevX + x) / 2) + ' 4 ' + x + ' 22" stroke="' + teal + '" stroke-width="2" fill="none"/>';
        shapes += '<path d="M' + prevX + ' 96 Q' + ((prevX + x) / 2) + ' 114 ' + x + ' 96" stroke="' + blue + '" stroke-width="2" fill="none"/>';
      }
      var topVal = i === 0 ? '0' : (!findB && i === targetScale && groups === targetScale ? '?' : String(i * spec.a));
      var botVal = i === 0 ? '0' : (findB && i === targetScale && groups === targetScale ? '?' : String(i * spec.b));
      if (i === 0 || i === 1 || i === groups) {
        shapes += text(x, 54, topVal, i === groups ? 16 : 13);
        shapes += text(x, 75, botVal, i === groups ? 16 : 13);
      }
      if (i === groups && i > 0) {
        shapes += dot(x, 30, 6, teal) + dot(x, 88, 6, blue);
      }
    }
    return picture(w, 124, shapes);
  }
  function balanceScaleSvg(spec, step1Ok, step2Ok) {
    var vName = spec.variable || 'x';
    var a = Math.max(1, Number(spec.a) || 1);
    var b = Number(spec.b) || 0;
    var c = Number(spec.c) || 0;
    var leftLabel = step2Ok ? vName
      : step1Ok ? (a === 1 ? vName : a + vName)
      : (a === 1 ? vName : a + vName) + (b > 0 ? ' + ' + b : b < 0 ? ' − ' + Math.abs(b) : '');
    var rightNum = step1Ok ? (c - b) : c;
    var rightLabel = step2Ok ? '?' : (rightNum < 0 ? '−' + Math.abs(rightNum) : String(rightNum));
    var shapes = '';
    shapes += '<polygon points="240,126 218,154 262,154" fill="#e2f5ee" stroke="' + ink + '" stroke-width="2"/>';
    shapes += line(70, 122, 410, 122, 4);
    shapes += rect(46, 52, 168, 66, '#f8fafc', 2) + rect(266, 52, 168, 66, '#f8fafc', 2);
    var showBoxes = step2Ok ? 1 : a;
    if (showBoxes <= 4) {
      var bw = 28, gap = 6;
      var totalW = showBoxes * bw + (showBoxes - 1) * gap;
      var sx = 130 - totalW / 2 - (!step1Ok && b !== 0 ? 22 : 0);
      for (var i = 0; i < showBoxes; i++) {
        shapes += rect(sx + i * (bw + gap), 62, bw, 28, '#95dfcb', 2);
        shapes += text(sx + i * (bw + gap) + bw / 2, 81, vName, 14);
      }
      if (!step1Ok && b !== 0) {
        var bx = sx + totalW + 10;
        shapes += rect(bx, 62, 38, 28, b > 0 ? '#bed9ff' : '#fde2e2', 2);
        shapes += text(bx + 19, 81, (b > 0 ? '+' : '−') + Math.abs(b), 13);
      }
    }
    shapes += text(130, 108, leftLabel, 15);
    shapes += rect(312, 62, 76, 28, step2Ok ? '#eef0fb' : '#bed9ff', 2);
    shapes += text(350, 81, rightLabel, 16);
    shapes += text(350, 108, 'Right side', 12);
    shapes += text(240, 32, 'Keep both sides equal', 15);
    return picture(480, 162, shapes);
  }
  function pairs(top, bottom) {
    var shapes = '';
    for (var i = 0; i < 13; i++) {
      var x = 24 + 36 * i;
      if (i < Math.min(top, bottom)) shapes += rect(x - 16, 5, 32, 82, '#e2f5ee');
      shapes += dot(x, 26, 12, i < top ? teal : 'white') + dot(x, 66, 12, i < bottom ? blue : 'white');
    }
    return picture(480, 92, shapes);
  }
  function strip(y, parts, filled, height, color) {
    var w = 456 / parts, shapes = '';
    for (var i = 0; i < parts; i++) shapes += rect(12 + w * i, y, w, height, i < filled ? color : 'white', 2);
    return shapes;
  }
  function bars(spec, state) {
    var shapes = '', y = 8;
    spec.bars.forEach(function (bar, i) {
      var color = i ? '#bed9ff' : '#95dfcb';
      shapes += strip(y, bar[1], bar[0], 24, color) + strip(y + 31, spec.parts, state[i] || 0, 35, i ? blue : teal);
      y += 86;
    });
    return picture(480, y - 12, shapes);
  }
  function joinBars(spec, state) {
    var w = 456 / spec.parts, shapes = strip(5, spec.parts, state[0], 37, teal);
    for (var i = 0; i < state[1]; i++) {
      var x = 12 + w * (spec.subtract ? state[0] - 1 - i : state[0] + i);
      shapes += rect(x, 5, w, 37, spec.subtract ? 'white' : '#bed9ff', 2);
      if (spec.subtract) shapes += line(x + 4, 9, x + w - 4, 38, 3) + line(x + 4, 38, x + w - 4, 9, 3);
      else shapes += dot(x + w / 2, 23, 4, ink);
    }
    return picture(480, 48, shapes);
  }
  function grid(groups, count) {
    // Use 5×5 quarters, 5×1 twentieths or complete rows. The area
    // in each region must be a whole number of individual squares.
    var area = groups ? 100 / groups : 1;
    var width = area === 25 ? 5 : Math.min(area, 10), height = area / width;
    var shapes = '', outlines = '';
    for (var i = 0; i < 100 / area; i++) {
      var x = 5 + (i * width % 10) * 20;
      var y = 5 + Math.floor(i * width / 10) * height * 20;
      for (var n = 0; n < area; n++) {
        shapes += rect(x + (n % width) * 20, y + Math.floor(n / width) * 20, 20, 20, i < count ? '#69c7ae' : 'white', 1);
        if (i < count) shapes += dot(x + (n % width) * 20 + 10, y + Math.floor(n / width) * 20 + 10, 3, ink);
      }
      if (groups) outlines += rect(x, y, 20 * width, 20 * height, 'none', 3.5);
    }
    return picture(210, 210, shapes + outlines);
  }

  // A move contains a new array of numbers. Keeping the old one intact
  // makes undo work for a single dot, an entire deal or a choice of sign.
  function task(spec, state) {
    var rows = [], guide, readout, cue = '', talk, drawing, joined, equation;
    var a = state[0] || 0, b = state[1] || 0;
    function row(label, moves, dots) {
      rows.push({ label: label, moves: moves, dots: dots });
    }
    function move(title, next, selected) {
      return { title: title, next: next, selected: selected };
    }
    function set(index, value) {
      var next = state.slice();
      while (next.length <= index) next.push(0);
      next[index] = value;
      return next;
    }
    function adjust(index, amount, max, title) {
      var n = (state[index] || 0) + amount;
      return move(title || (amount < 0 ? '−' : '+') + Math.abs(amount), n >= 0 && n <= max ? set(index, n) : null);
    }
    function choose(label, index, options) {
      row(label, options.map(function (title, i) {
        var active = state[index] === i + 1;
        return move(title, set(index, active ? 0 : i + 1), active);
      }));
    }
    function signed(n) { return n < 0 ? '− ' + Math.abs(n) : '+ ' + n; }
    function sum(values) { return values.reduce(function (n, count) { return n + count; }, 0); }

    if (spec.kind === 'frame') {
      var ten = spec.pattern.length === 10, divider = ten ? 5 : 2;
      guide = 'Look at the pattern. Cover it and choose spaces to put the dots back. Choose again to clear a space.';
      for (var start = 0; start < spec.pattern.length; start += 5) {
        var spaces = [];
        for (var i = start; i < start + 5; i++) {
          spaces.push(move('Space ' + (i - start + 1), set(i, state[i] ? 0 : 1), !!state[i]));
          if (!cue && !!state[i] !== (spec.pattern[i] === '1')) {
            var where = ten ? (i < 5 ? 'top row' : 'bottom row') : (i < 2 ? 'left side' : 'right side');
            cue = 'Look again at the ' + where + '. Check which spaces have a dot and which are empty.';
          }
        }
        row(ten ? (start ? 'Bottom' : 'Top') : 'Your frame', spaces);
      }
      readout = (ten ? 'Top ' : 'Left ') + sum(state.slice(0, divider)) +
        (ten ? ' · Bottom ' : ' · Right ') + sum(state.slice(divider));
      talk = 'Point to each part. How can you tell the total without counting every dot again?';
      equation = sum(state.slice(0, divider)) + ' + ' + sum(state.slice(divider)) + ' = ?';
    } else if (spec.kind === 'pairs') {
      guide = 'Build a row of ' + spec.top + ' and a row of ' + spec.bottom + '. You can add a pair at a time.';
      row('Both rows', [move('Add a pair', Math.max(a, b) < 13 ? [a + 1, b + 1] : null)]);
      row('Top', [adjust(0, -1, 13), adjust(0, 1, 13)]);
      row('Bottom', [adjust(1, -1, 13), adjust(1, 1, 13)]);
      drawing = pairs(a, b);
      readout = 'Top ' + a + ' · Bottom ' + b + ' · Pairs ' + Math.min(a, b) + ' · Unpaired ' + Math.abs(a - b);
      if (!(a === spec.top && b === spec.bottom || a === spec.bottom && b === spec.top)) {
        cue = a === b && spec.top !== spec.bottom ? 'You made a double. Which row needs to be longer?' :
          'Match one number in the problem to each row. Check the filled dots in each row separately.';
      }
      talk = a === b ? 'How many dots does each pair have? Count by twos.' : 'Count the pairs by twos. What still needs a partner?';
      var pair = Math.min(a, b);
      equation = pair + ' + ' + pair + (a === b ? '' : ' + 1') + ' = ?';
    } else if (spec.kind === 'line') {
      var bounds = lineBounds(spec);
      var bm = bounds.benchmark;
      var bmLabel = bm != null ? (bm < 0 ? '−' + Math.abs(bm) : String(bm)) : '10';
      var startLabel = spec.start < 0 ? '−' + Math.abs(spec.start) : String(spec.start);
      var marked = state.length > 1, at = spec.start + a + b, goal = spec.distance;
      var atLabel = at < 0 ? '−' + Math.abs(at) : String(at);
      var midVal = spec.start + a;
      var midLabel = midVal < 0 ? '−' + Math.abs(midVal) : String(midVal);
      guide = 'Start at ' + startLabel + '. ' + (spec.ones ? 'Count on one space at a time.' :
        'Move ' + Math.abs(goal) + ' spaces in all. Mark a stop at ' + bmLabel + ', then move the rest.');
      var change = marked ? b : a;
      var jumps = [move('Left 1', at > bounds.min ? set(+marked, change - 1) : null),
        move('Right 1', at < bounds.max ? set(+marked, change + 1) : null)];
      if (!spec.ones) jumps.push(marked ? move('Move the stop', [a]) : move('Mark my stop', a ? [a, 0] : null));
      if (!bounds.classic && (Math.abs(goal) >= 10 || spec.allowTens)) {
        jumps.push(move('Left 10', at - 10 >= bounds.min ? set(+marked, change - 10) : null));
        jumps.push(move('Right 10', at + 10 <= bounds.max ? set(+marked, change + 10) : null));
      }
      row('Change the jump', jumps);
      drawing = numberLine(spec, a, b, marked);
      readout = 'Start ' + startLabel + ' → ' + signed(a) + (marked ? ' to ' + midLabel + ' → ' + signed(b) : '') + '. Now on ' + atLabel + '.';
      equation = startLabel + ' ' + signed(a) + (spec.ones ? '' : ' = ' + bmLabel + '.  ' + bmLabel + ' ' + signed(b)) + ' = ?';
      if (!spec.ones && (!marked || spec.start + a !== bm)) cue = marked ?
        'Move the stop. Count only the gaps from the start to ' + bmLabel + '.' : 'Move to ' + bmLabel + ' and mark your stop before you finish.';
      else if (a + b !== goal) {
        cue = change * goal < 0 ? (goal < 0 ? 'Taking away moves left.' : 'Adding moves right.') :
          spec.ones ? 'Start at zero jumps. Count one for each gap you cross.' :
          'The first jump used part of the distance. How much is left after that jump?';
      }
      talk = spec.ones ? 'Why is the starting point jump zero? Say the landing numbers.' :
        'Show the two distances. Why do they make the whole distance in the problem?';
    } else if (spec.kind === 'groups') {
      var share = spec.mode === 'share', fit = spec.mode === 'fit', size = spec.size;
      var groups = share && !state.length ? Array(size).fill(0) : state;
      var left = spec.total - sum(groups);
      guide = share ? 'Deal all ' + spec.total + ' counters to ' + size + ' groups. Make the shares equal.' :
        fit ? 'Fit all ' + spec.total + ' counters into as few groups as possible. Each holds up to ' + size + '.' :
        'Build as many groups of ' + size + ' as you can. Leave any extras in the pile.';
      guide += ' Use −1 to put a counter back.';
      row('Pile · ' + left, share ? [
        move('Deal one to each', left >= size ? groups.map(function (n) { return n + 1; }) : null)
      ] : [
        move('New group of 1', left ? groups.concat(1) : null),
        move('New group of ' + size, left >= size ? groups.concat(size) : null)
      ], left);
      groups.forEach(function (count, i) {
        function changeGroup(n) {
          var next = groups.slice();
          if (!share && !n) next.splice(i, 1);
          else next[i] = n;
          return next;
        }
        row('Group ' + (i + 1) + ' · ' + count, [
          move('−1', count ? changeGroup(count - 1) : null),
          move('+1', left && (share || count < size) ? changeGroup(count + 1) : null)
        ], count);
      });
      readout = left + ' in the pile. ' + (groups.length ? 'Group sizes in order · ' + groups.join(', ') + '.' : 'No groups yet.');
      if (share) {
        if (Math.max.apply(null, groups) - Math.min.apply(null, groups) > (left ? 1 : 0)) {
          cue = 'Compare the largest and smallest shares. Return a counter from a larger share and give it to a smaller one.';
        } else if (left) cue = 'Keep sharing the pile. Every counter needs a group.';
        talk = 'Point to just one share. How can you check that all the shares together make the original pile?';
        equation = size + ' × ? = ' + spec.total;
      } else if (fit) {
        if (groups.some(function (n) { return n > size; })) cue = 'Check each group against its limit of ' + size + '.';
        else if (left) cue = 'Every counter needs space. Look for an open spot or start one more group.';
        else if (groups.length > Math.ceil(spec.total / size)) cue = 'Could the smallest group fit into the open spots in other groups?';
        talk = 'If you took away one group, would everyone or everything still fit? How can you tell?';
        var empty = groups.length * size - spec.total;
        equation = '? × ' + size + (empty ? ' − ' + empty : '') + ' = ' + spec.total;
        if (empty) talk += ' Count the empty spots too.';
      } else {
        if (groups.some(function (n) { return n !== size; })) cue = 'Check each group against ' + size +
          '. Complete a short group or return its counters to the pile.';
        else if (left >= size) cue = 'Compare the pile with the size of one group. Can you make another full group?';
        talk = 'What does one group stand for? Why can you stop here?';
        equation = '? × ' + size + (left ? ' + ' + left : '') + ' = ' + spec.total;
      }
    } else if (spec.kind === 'bars') {
      var unit = spec.parts;
      guide = 'Match the length of each light bar on the strip below it. Each lower strip has ' + unit + ' equal pieces.';
      var lengths = [];
      spec.bars.forEach(function (bar, index) {
        var n = state[index] || 0, fraction = bar.join('/');
        row('Match ' + fraction, [adjust(index, -1, unit), adjust(index, 1, unit)]);
        lengths.push(fraction + ' → ' + n + '/' + unit);
        if (!cue && n * bar[1] !== unit * bar[0]) cue = 'Compare the right ends of the shaded lengths for ' + fraction +
          '. Your strip is ' + (n * bar[1] < unit * bar[0] ? 'too short.' : 'too long.') + ' The whole must stay the same size.';
      });
      readout = lengths.join(' · ');
      drawing = bars(spec, state);
      equation = (spec.bars.length === 1 ? spec.bars[0].join('/') :
        a + '/' + unit + (spec.subtract ? ' − ' : ' + ') + b + '/' + unit) + ' = ?/' + unit;
      if (spec.bars.length === 1) talk = 'How did the piece count change while the shaded length stayed the same?';
      else {
        if (!cue) joined = joinBars(spec, state);
        talk = (spec.subtract ? 'The crosses show the pieces taken away. Count what remains.' :
          'The dotted pieces join the first amount. Count both parts.') + ' Why does the piece size stay the same?';
      }
    } else if (spec.kind === 'grid') {
      var g = spec.groups, limit = g || 100;
      guide = 'Show ' + spec.given + ' on a grid of 100. ' + (g ? 'Each outlined group is one of ' + g + ' equal parts.' :
        'Each row holds ten squares. Each square is one hundredth.');
      row(g ? 'Groups' : 'Squares', g ? [adjust(0, -1, g), adjust(0, 1, g)] :
        [adjust(0, -10, limit), adjust(0, -1, limit), adjust(0, 1, limit), adjust(0, 10, limit)]);
      drawing = grid(g, a);
      readout = g ? a + ' of ' + g + ' groups shaded.' :
        'Full rows ' + Math.floor(a / 10) + ' · Extra squares ' + a % 10 + ' · Shaded ' + a + ' of 100.';
      if (a * 100 !== limit * spec.amount) cue = g ? 'Use the top number of the fraction to decide how many outlined groups to shade.' :
        spec.mode === 'percent' ? 'Percent tells how many out of 100. Count ten for each full row, then count the single squares.' :
        'The first digit after the point counts rows of ten. The second counts single squares. An empty place means zero.';
      talk = g ? 'How many squares are in one group? Use the shaded groups to find the number out of 100.' :
        spec.mode === 'percent' ? 'Point to the full rows and extra squares. How do those counts name the tenths and hundredths?' :
        'What does one square mean as a percent? Count the shaded squares.';
      equation = spec.given + ' = ' + (g ? '(' + a + ' × ' + (100 / g) + ')' : a) + '/100 = ' +
        (spec.mode === 'percent' ? '? as a decimal' : '?%');
    } else if (spec.kind === 'story') {
      var signs = ['+', '−', '×', '÷'];
      var signToCode = { '+': 1, '−': 2, '-': 2, '×': 3, '*': 3, '÷': 4, '/': 4 };
      var schema = spec.schema || (spec.share ? 'combine_share' : 'groups_take');
      var schemaOps = {
        combine_share: [1, 4],
        groups_take: [3, 2],
        groups_add: [3, 1],
        diff_share: [2, 4],
        add_compare: [1, 1],
        mult_compare: [3, 1]
      };
      var expectedOps = Array.isArray(spec.ops) && spec.ops.length === 2
        ? spec.ops.map(function (op) { return typeof op === 'number' ? op : (signToCode[op] || 1); })
        : (schemaOps[schema] || [3, 2]);
      var op1 = expectedOps[0], op2 = expectedOps[1];
      var op1Sym = signs[op1 - 1], op2Sym = signs[op2 - 1];
      var clues = Array.isArray(spec.clues) && spec.clues.length ? spec.clues
        : (Array.isArray(spec.values) ? spec.values.map(function (v, idx) {
          return String(v) + (spec.units && spec.units[idx] ? ' ' + spec.units[idx] : '');
        }) : []);
      var lastIdx = spec.last != null ? spec.last : Math.max(0, clues.length - 1);
      var hasSkip = spec.skip != null && spec.skip >= 0;
      guide = (hasSkip ? 'Set aside one detail. ' : '') + 'Pick the quantity for the last step. Choose a sign for each step.';
      if (hasSkip) choose('Set aside', 0, clues);
      choose('Use last', hasSkip ? 1 : 0, clues);
      var namedSigns = ['+ Add', '− Subtract', '× Multiply', '÷ Divide'];
      choose('First sign', hasSkip ? 2 : 1, namedSigns);
      choose('Last sign', hasSkip ? 3 : 2, namedSigns);
      var pickSkip = hasSkip ? (state[0] || 0) : 0;
      var pickLast = hasSkip ? (state[1] || 0) : (state[0] || 0);
      var pickOp1 = hasSkip ? (state[2] || 0) : (state[1] || 0);
      var pickOp2 = hasSkip ? (state[3] || 0) : (state[2] || 0);
      var parts = clues.filter(function (_, i) { return (!hasSkip || i + 1 !== pickSkip) && i + 1 !== pickLast; });
      var firstSign = signs[pickOp1 - 1] || '?', lastSign = signs[pickOp2 - 1] || '?';
      var validPicks = pickLast && (!hasSkip || (pickSkip && pickSkip !== pickLast));
      readout = validPicks ? 'First · ' + parts[0] + ' ' + firstSign + ' ' + parts[1] +
        '. Then · total ' + lastSign + ' ' + clues[pickLast - 1] + '.' :
        (hasSkip ? 'Set aside · ' + (clues[pickSkip - 1] || '?') + '. ' : '') +
        'Use last · ' + (clues[pickLast - 1] || '?') +
        '. Signs · ' + firstSign + ' then ' + lastSign + (hasSkip && pickSkip && pickSkip === pickLast ? '. Choose two different details.' : '');
      var firstOpCues = {
        1: schema === 'add_compare' ? 'Compare the two amounts by joining the baseline and the extra part.' : 'The two parts make one total. Which sign joins them?',
        2: schema === 'add_compare' ? 'Find the difference between the two amounts first. Which sign compares how much less?' : 'Start with the whole and remove the unusable part first. Which sign subtracts?',
        3: schema === 'mult_compare' ? 'Times as many means scaling up in equal groups. Which sign multiplies?' : 'How can you count the same amount once for every group?',
        4: 'Split the starting amount into equal shares first. Which sign divides?'
      };
      var lastOpCues = {
        1: schema === 'add_compare' || schema === 'mult_compare' ? 'Now join the compared quantity with the other amount. Which sign adds?' : 'Which sign adds the extra amount to your first total?',
        2: 'Which sign takes away the part that was used?',
        3: 'Which sign multiplies your first result by the number of groups?',
        4: 'Choose the sign for sharing a total equally.'
      };
      if (!validPicks) cue = hasSkip ? 'One detail stays out. A different detail acts on the total at the end.' : 'Choose which quantity acts on your first result in the last step.';
      else if (hasSkip && pickSkip !== spec.skip + 1) cue = 'Would changing the detail you set aside change the answer? Keep every detail that matters.';
      else if (pickLast !== lastIdx + 1) cue = op2 === 4 ? 'What tells how many shares you need after you find the total?' :
        op2 === 1 ? 'Which quantity joins the result in the final step?' :
        'Which quantity changes after you count everything in the groups?';
      else if (pickOp1 !== op1) cue = firstOpCues[op1] || 'Check which operation fits the first step.';
      else if (pickOp2 !== op2) cue = lastOpCues[op2] || 'Check which operation fits the final step.';
      talk = 'What does your first result count?' + (hasSkip ? ' Explain why the detail you set aside cannot change your answer.' : ' Explain why you chose each operation in order.');
      equation = '(' + spec.values[0] + ' ' + op1Sym + ' ' + spec.values[1] + ') ' + op2Sym + ' ' + spec.values[2] + ' = ?';
    } else if (spec.kind === 'reverse') {
      var first = spec.changes[0], last = spec.changes[1];
      var sameMag = Math.abs(first) === Math.abs(last);
      var options = sameMag
        ? [Math.abs(first), -Math.abs(first)]
        : [Math.abs(first), -Math.abs(first), Math.abs(last), -Math.abs(last)];
      guide = 'Work back from ' + spec.end + '. Choose two moves in the order you will use them.';
      choose('First move', 0, options.map(signed));
      choose('Next move', 1, options.map(signed));
      readout = 'End ' + spec.end + ' → ' + (a ? signed(options[a - 1]) : '?') + ' → ' +
        (b ? signed(options[b - 1]) : '?') + ' → Start';
      if (!a || options[a - 1] !== -last) cue = a && options[a - 1] === last ? 'That repeats the last change. Choose its opposite.' :
        'Which change happened last? Undo that amount first.';
      else if (!b || options[b - 1] !== -first) cue = 'You undid the last change. Now reverse the first change in the story.';
      talk = 'Trace the story forward from the missing start. Which moves cancel each other?';
      equation = spec.end + ' ' + signed(-last) + ' ' + signed(-first) + ' = ?';
    } else if (spec.kind === 'ratio') {
      var unitA = spec.unitA || 'first quantity', unitB = spec.unitB || 'second quantity';
      var targetScale = Math.max(1, Math.round(Number(spec.scale) || 1));
      var maxScale = Math.max(spec.maxScale || 8, targetScale + 2);
      var findB = spec.find !== 'a';
      var targetLabel = findB ? (targetScale * spec.a + ' ' + unitA) : (targetScale * spec.b + ' ' + unitB);
      guide = 'Scale the ratio ' + spec.a + ' to ' + spec.b + ' in equal jumps until you match ' + targetLabel + '.';
      row('Ratio jumps (×)', [adjust(0, -1, maxScale, '−1 group'), adjust(0, 1, maxScale, '+1 group')]);
      drawing = doubleNumberLine(spec, a);
      readout = 'Base ratio ' + spec.a + ' ' + unitA + ' : ' + spec.b + ' ' + unitB +
        '. Scaled ×' + a + ' → ' + (a * spec.a) + ' ' + unitA + ' : ' + (a * spec.b) + ' ' + unitB + '.';
      if (a === 0) cue = 'Start by building 1 ratio group, then add equal jumps on both lines together.';
      else if (a < targetScale) cue = 'Your line is still short of ' + targetLabel + '. Add another equal group on both lines.';
      else if (a > targetScale) cue = 'You went past ' + targetLabel + '. Step back one group so both lines match the target.';
      talk = 'Both number lines multiply by the same scale factor. Why must the top and bottom jump together?';
      equation = findB
        ? (spec.a + ' × ' + targetScale + ' = ' + (spec.a * targetScale) + ',  ' + spec.b + ' × ' + targetScale + ' = ?')
        : (spec.b + ' × ' + targetScale + ' = ' + (spec.b * targetScale) + ',  ' + spec.a + ' × ' + targetScale + ' = ?');
    } else if (spec.kind === 'balance') {
      var vName = spec.variable || 'x';
      var coeff = Math.max(1, Number(spec.a) || 1);
      var konst = Number(spec.b) || 0;
      var rhs = Number(spec.c) || 0;
      var absB = Math.abs(konst);
      var step1Opts = ['− ' + absB, '+ ' + absB, '÷ ' + coeff, '× ' + coeff];
      var step2Opts = ['÷ ' + coeff, '× ' + coeff, '− ' + absB, '+ ' + absB];
      var right1Idx = konst > 0 ? 1 : (konst < 0 ? 2 : 0);
      var right2Idx = coeff > 1 ? 1 : 0;
      var eqText = (coeff === 1 ? vName : coeff + vName) + (konst > 0 ? ' + ' + absB : konst < 0 ? ' − ' + absB : '') + ' = ' + rhs;
      guide = 'Solve ' + eqText + '. Keep the balance scale level by applying the same inverse move to both sides.';
      if (konst !== 0) choose('Step 1 · Both sides', 0, step1Opts);
      if (coeff > 1) choose(konst !== 0 ? 'Step 2 · Both sides' : 'Step 1 · Both sides', konst !== 0 ? 1 : 0, step2Opts);
      var s1Pick = konst !== 0 ? (state[0] || 0) : 0;
      var s2Pick = coeff > 1 ? (konst !== 0 ? (state[1] || 0) : (state[0] || 0)) : 0;
      var s1Ok = konst === 0 || s1Pick === right1Idx;
      var s2Ok = coeff === 1 || (s1Ok && s2Pick === right2Idx);
      drawing = balanceScaleSvg(spec, s1Ok, s2Ok);
      readout = eqText + (s1Pick ? ' → Step 1: ' + step1Opts[s1Pick - 1] + ' on both sides' : '') +
        (s2Pick ? ' → Step 2: ' + step2Opts[s2Pick - 1] + ' on both sides' : '') + '.';
      if (konst !== 0 && !s1Pick) cue = 'First undo the constant (' + (konst > 0 ? '+ ' + absB : '− ' + absB) + ') on both sides of the scale.';
      else if (konst !== 0 && s1Pick !== right1Idx) {
        cue = (s1Pick === 3 || s1Pick === 4)
          ? 'Undo the addition or subtraction term first before splitting the ' + vName + ' boxes.'
          : 'That moves in the same direction as the constant. Choose the opposite operation on both sides.';
      } else if (coeff > 1 && !s2Pick) cue = 'Now ' + coeff + vName + ' equals ' + (rhs - konst) + '. How do you find one ' + vName + '?';
      else if (coeff > 1 && s2Pick !== right2Idx) cue = 'There are ' + coeff + ' equal ' + vName + ' boxes. Divide both sides by ' + coeff + ' to find one ' + vName + '.';
      talk = 'Explain why each move must happen to both sides of the scale, and substitute your value back to check.';
      equation = eqText + (konst !== 0 ? '  →  ' + (coeff === 1 ? vName : coeff + vName) + ' = ' + (rhs - konst) : '') +
        (coeff > 1 ? '  →  ' + vName + ' = (' + (rhs - konst) + ' ÷ ' + coeff + ') = ?' : '  →  ' + vName + ' = ?');
    }
    return { guide: guide, rows: rows, drawing: drawing, readout: readout, cue: cue, talk: talk,
      equation: cue ? '' : equation, joined: joined };
  }

  // Demonstrate an actual first move on a fresh surface. The host holds
  // the learner's own state aside and restores it unchanged for the retry.
  function firstMove(spec) {
    var index = 0, explain;
    if (spec.kind === 'frame') {
      index = spec.pattern.indexOf('1');
      explain = 'I start at the left and look for the first dot. I put a dot in space ' + (index + 1) + '.';
    } else if (spec.kind === 'pairs') {
      explain = 'I place one dot in each row. The dots line up, so I can count them as a pair.';
    } else if (spec.kind === 'line') {
      index = spec.distance > 0 ? 1 : 0;
      explain = 'I start at ' + spec.start + '. That is zero spaces. One space ' + (index ? 'right' : 'left') +
        ' takes me to ' + (spec.start + (index ? 1 : -1)) + '.';
    } else if (spec.kind === 'groups') {
      index = spec.mode === 'share' ? 0 : 1;
      explain = index ? 'I put ' + spec.size + ' in one group. I check the pile before I start another group.' :
        'I give one counter to each of the ' + spec.size + ' groups. I have used ' + spec.size + ' counters in one round.';
    } else if (spec.kind === 'bars') {
      index = 1;
      explain = 'I line up the left edges. I shade one piece of size 1/' + spec.parts +
        ' on the lower strip. I compare the ends of the shaded parts.';
    } else if (spec.kind === 'grid') {
      index = spec.groups ? 1 : spec.amount >= 10 ? 3 : 2;
      explain = spec.groups ? 'I shade one of ' + spec.groups + ' equal groups. Each group uses the same number of squares.' :
        spec.amount >= 10 ? 'I can shade ten hundredths at once. I start with one whole row.' :
        'This amount is less than one full row. I start with one square, one hundredth.';
    } else if (spec.kind === 'story') {
      var storyClues = Array.isArray(spec.clues) && spec.clues.length ? spec.clues
        : (Array.isArray(spec.values) ? spec.values.map(function (v, idx) {
          return String(v) + (spec.units && spec.units[idx] ? ' ' + spec.units[idx] : '');
        }) : []);
      var hasSkip = spec.skip != null && spec.skip >= 0;
      index = hasSkip ? spec.skip : (spec.last != null ? spec.last : Math.max(0, storyClues.length - 1));
      explain = hasSkip
        ? 'I imagine changing just the detail “' + storyClues[index] + '”. The amount I need to find stays the same, so I set that detail aside.'
        : 'I identify “' + storyClues[index] + '” as the quantity that acts on the total in the final step.';
    } else if (spec.kind === 'reverse') {
      var first = spec.changes[0], last = spec.changes[1];
      var opts = Math.abs(first) === Math.abs(last)
        ? [Math.abs(first), -Math.abs(first)]
        : [Math.abs(first), -Math.abs(first), Math.abs(last), -Math.abs(last)];
      index = opts.lastIndexOf(-last);
      explain = 'I start at the end. I undo the last change first. I ' + (last > 0 ? 'take away ' : 'put back ') + Math.abs(last) + '.';
    } else if (spec.kind === 'ratio') {
      index = 1;
      explain = 'I build 1 group of the base ratio (' + spec.a + ' to ' + spec.b + '). Then I jump equally on both number lines.';
    } else if (spec.kind === 'balance') {
      var konst = Number(spec.b) || 0;
      index = konst !== 0 ? (konst > 0 ? 0 : 1) : 0;
      explain = konst !== 0
        ? 'I keep the scale balanced by undoing ' + (konst > 0 ? '+ ' + konst : '− ' + Math.abs(konst)) + ' on both sides first.'
        : 'I divide both sides into ' + (spec.a || 1) + ' equal groups to find one ' + (spec.variable || 'x') + '.';
    }
    var move = task(spec, []).rows[0].moves[index];
    return { state: move.next, explain: explain };
  }

  // These are reusable blank surfaces. Only the lesson determines a mat.
  // Never copy live moves, prompts, drafts or answers into a printable.
  function escText(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function matArt(label, shapes, height) {
    return '<svg role="img" focusable="false" aria-label="' + escText(label) + '" viewBox="0 0 480 ' + (height || 330) + '">' + shapes + '</svg>';
  }
  function matPage(lesson) {
    var id = lesson.lessonId.slice(5), spec = lesson.blocks[0].items[0].build;
    var shapes = '', build, how, tell, record, description;
    function tiles(x, y, columns, rows, w, h) {
      for (var j = 0; j < rows; j++) {
        for (var i = 0; i < columns; i++) shapes += rect(x + w * i, y + h * j, w, h);
      }
    }
    function blanks(y, words, widths) {
      var x = 6;
      words.forEach(function (word, i) {
        var w = widths[i];
        shapes += text(x + w / 2, y + 14, word, 14) + rect(x, y + 23, w, 54);
        x += w + 12;
      });
    }

    if (spec.kind === 'frame') {
      var ten = spec.pattern.length === 10;
      build = 'Copy the dots in the first frame. Cover both the picture and your copy. Rebuild the pattern in the second frame.';
      how = ten ? 'Use a whole row if you can. How many more dots do you see?' :
        'Look on each side of the heavy line. Which spaces did you leave empty?';
      description = ten ? 'Two empty ten-frames with five spaces in each row.' :
        'Two empty five-frames with a divider after the second space.';
      [30, 195].forEach(function (y, i) {
        shapes += text(240, y - 10, i ? 'Rebuild' : 'Copy', 15);
        tiles(85, y, 5, ten ? 2 : 1, 62, ten ? 59 : 80);
        if (!ten) shapes += line(209, y, 209, y + 80, 5);
      });
      record = (ten ? 'Top row' : 'Left') + ' ______  +  ' + (ten ? 'bottom row' : 'right') + ' ______  =  ______ dots';
      tell = 'Point to two groups. Explain how they make the whole pattern.';
    } else if (spec.kind === 'pairs') {
      var same = id === 'doubles';
      build = 'Use a different row for each number. Fill the circles from the left. Count only the circles you fill.';
      how = same ? 'Loop each pair. Hide one pair and show how to put it back.' :
        'Loop each pair. Mark any dot that has no partner with a star.';
      description = 'Two aligned rows of 13 empty circles. Below is a blank box to show the double.';
      for (var i = 0; i < 13; i++) shapes += dot(24 + i * 36, 47, 15, 'white') + dot(24 + i * 36, 108, 15, 'white');
      shapes += text(240, 170, 'Show the double with a drawing or an equation', 15) + rect(7, 187, 466, 123);
      record = '______ pairs   ×   2   +   ______ unpaired dots   =   ______ dots';
      tell = same ? 'Why does one more pair change the total by two?' :
        'Which double did you use? Where can you see the extra dot?';
    } else if (spec.kind === 'line') {
      var bm = lineBenchmark(spec);
      var bmText = bm != null ? (bm < 0 ? '−' + Math.abs(bm) : String(bm)) : '10';
      var bounds = lineBounds(spec);
      build = spec.ones ? 'Circle the larger number. Show the other number as single jumps to the right.' :
        'Circle the start. Draw a jump ' + (spec.distance < 0 ? 'left' : 'right') + ' to ' + bmText + '. Use the rest of the distance for your next jump.';
      how = 'Draw the jumps above the first line. On the second line, start at the landing point and jump back to check.';
      description = bounds.classic ? 'Two number lines from zero to twenty. Use the first for the jumps and the second to reverse them.' :
        'Two number lines from ' + bounds.min + ' to ' + bounds.max + '. Use the first for the jumps and the second to reverse them.';
      [25, 186].forEach(function (y, i) {
        shapes += text(240, y - 5, i ? 'Check by going back' : 'Show your jumps', 16) +
          '<g transform="translate(0 ' + y + ')">' + ruler(true, bounds.min, bounds.max, bounds.benchmark).shapes + '</g>';
      });
      record = spec.ones ? 'Start ______     Spaces jumped ______     Landing point ______' :
        'To ' + bmText + ' ______ spaces  +  after ' + bmText + ' ______ spaces  =  ______ spaces';
      tell = spec.ones ? 'What is jump zero? Show how to avoid counting your starting point twice.' :
        'Explain how the two jumps use exactly the distance in the problem.';
    } else if (spec.kind === 'groups') {
      var share = spec.mode === 'share', fit = spec.mode === 'fit';
      build = 'Put the starting number of counters in the pile. ' + (share ?
        'Circle one box for each share. Deal one to every circled box at a time.' :
        'Choose a box for each group you make. Cross out unused boxes.');
      how = share ? 'Make equal shares and use every counter.' :
        fit ? 'Use the fewest boxes that hold everything. Check the limit for each box.' :
        'Fill each group to the size in the problem. Keep any extras in the pile.';
      description = 'A space for the original pile and eight empty boxes for making groups.';
      shapes += text(240, 19, 'Pile', 16) + rect(5, 29, 470, 68);
      for (var n = 0; n < 8; n++) shapes += rect(5 + 120 * (n % 4), 113 + 110 * Math.floor(n / 4), 109, 98);
      record = share ? '______ shares   ×   ______ in each   =   ______ in all' :
        fit ? 'Boxes used ______     Limit per box ______     Empty spots ______' :
        '______ full groups   ×   ______ in each   +   ______ left   =   ______ in all';
      tell = share ? 'How can you prove everyone has an equal share?' :
        fit ? 'Could you use one fewer box? Show why or why not.' :
        'Which groups count? Explain what happens to any leftovers.';
    } else if (spec.kind === 'bars') {
      var one = id === 'equivalent-fractions', like = id === 'like-denominators';
      var sizes = one ? [2, 3, 4, 5, 6, 8, 9, 10, 12] : like ? [5, 6, 7, 8, 9, 10] : [2, 3, 4, 5, 6, 8, 10, 12, 15];
      build = one ? 'Shade the given fraction. Find the row with the requested number of pieces. Shade to the same end point.' :
        like ? 'Find the row with the right number of pieces. Shade the first amount from the left.' :
        'Mark both fractions on their own rows. Find a row where both end points fall on dividing lines.';
      how = one ? 'Count the shaded pieces in each row. Both strips must show the same length.' :
        'Use one row of equal pieces. Add with dots or cross out pieces to subtract.';
      description = 'Blank equal-length strips divided into ' + sizes.join(', ') + ' pieces respectively.';
      sizes.forEach(function (size, i) {
        var y = 10 + i * (like ? 54 : 36);
        shapes += text(19, y + (like ? 25 : 18), size, 15);
        tiles(39, y, size, 1, 434 / size, like ? 40 : 26);
      });
      record = one ? '______ / ______    =    ______ / ______     Same length' :
        'Size of one piece  1 / ______     Pieces in my result ______';
      tell = one ? 'What changed about the pieces? What stayed the same?' :
        'What does your denominator count? Show it on one whole strip.';
    } else if (spec.kind === 'grid') {
      var fraction = spec.mode === 'fraction';
      build = fraction ? 'Use the denominator to divide 100 squares into equal groups. Outline the groups. Shade as many as the numerator names.' :
        spec.mode === 'percent' ? 'Shade the given percent. Start in the top left. Complete a row before moving to the next one.' :
        'Show tenths as full rows. Show any extra hundredths with single squares in the next row.';
      how = fraction ? 'Check one group. How many squares does it contain? Count that many for each shaded group.' :
        'Count full rows by tens and extra squares by ones. Use zero for an empty place.';
      description = 'An empty ten by ten grid for a whole of 100 squares.';
      tiles(80, 5, 10, 10, 32, 32);
      record = '______ shaded out of 100   =   ______ / 100   =   ______ as a decimal   =   ______ %';
      tell = 'Point to one square. What does it represent in your answer?';
    } else if (spec.kind === 'story') {
      build = 'Write one clue in each box. Include what each number counts. Cross out the detail you can leave out.';
      how = 'Choose two quantities to find the total. Decide how the last quantity changes that total. Add a sign in each small box.';
      description = 'Four blank clue boxes, a row for finding the total and a second row for using the total.';
      blanks(7, ['Clue 1', 'Clue 2', 'Clue 3', 'Clue 4'], [108, 108, 108, 108]);
      blanks(120, ['Amount', 'Sign', 'Amount', 'Total'], [120, 54, 120, 138]);
      blanks(236, ['Total', 'Sign', 'Last quantity', 'Result'], [120, 54, 120, 138]);
      [120, 236].forEach(function (y) { shapes += text(330, y + 54, '=', 14); });
      record = 'First sign ______     Last sign ______     My answer ______     Unit ______________';
      tell = 'Explain why the detail you crossed out cannot change your answer.';
    } else if (spec.kind === 'ratio') {
      build = 'Write the base ratio at 1 group. Multiply both quantities by the same scale factor on each tick.';
      how = 'Check that every pair on the double number line keeps the same relationship.';
      description = 'A blank double number line with two parallel tracks and six aligned ticks plus a ratio table.';
      shapes += line(40, 70, 440, 70, 2.5) + line(40, 140, 440, 140, 2.5);
      for (var ri = 0; ri <= 5; ri++) {
        var rx = 40 + ri * 80;
        shapes += line(rx, 60, rx, 80, 2) + line(rx, 130, rx, 150, 2);
        if (ri === 0) shapes += text(rx, 50, '0', 14) + text(rx, 168, '0', 14);
      }
      blanks(200, ['×1', '×2', '×3', '×4', '×5'], [82, 82, 82, 82, 82]);
      record = 'Base ratio ______ : ______     Scale factor × ______     Target ______ : ______';
      tell = 'How do you know both lines scaled by the same factor?';
    } else if (spec.kind === 'balance') {
      build = 'Write the equation on the left and right pans. Apply the same inverse operation to both sides at each step.';
      how = 'Check your solution by putting it back into the original equation.';
      description = 'A blank balance scale with left and right pans above two step rows.';
      shapes += '<polygon points="240,115 215,145 265,145" fill="#e2f5ee" stroke="' + ink + '" stroke-width="2"/>';
      shapes += line(50, 112, 430, 112, 4);
      shapes += rect(35, 30, 180, 76) + rect(265, 30, 180, 76);
      shapes += text(125, 22, 'Left side', 14) + text(355, 22, 'Right side', 14);
      blanks(170, ['Step 1 (both sides)', 'New equation'], [190, 250]);
      blanks(250, ['Step 2 (both sides)', 'Solution'], [190, 250]);
      record = 'Equation ______________________     Step 1 ________     Step 2 ________     Solution ______';
      tell = 'Why must every step be applied to both sides of the balance scale?';
    } else {
      build = 'Write the ending amount. Undo the last change first. Then undo the earlier change to find the start.';
      how = 'Check your work by going forward. Add a sign and an amount for each move.';
      description = 'Two paths with boxes for amounts and changes. The first works back. The second checks forward.';
      ['Work back', 'Check forward'].forEach(function (word, i) {
        var y = 27 + 166 * i;
        shapes += text(240, y, word, 18);
        blanks(y + 28, i ? ['Start', 'Change 1', 'Middle', 'Change 2', 'End'] :
          ['End', 'Undo 2', 'Middle', 'Undo 1', 'Start'], [84, 84, 84, 84, 84]);
      });
      record = 'Starting amount ______    Ending amount ______    Unit ______________';
      tell = 'Point to the two moves that cancel each other. How can you check both changes?';
    }
    return '<main class="mr-sheet mr-mat"><p class="paper-type">Build a model · Mat ' + lesson.number + '</p>' +
      '<h1>' + escText(lesson.title) + '</h1>' +
      '<p>Name ________________________ &nbsp; Problem ______ &nbsp; Date ____________</p>' +
      '<section><h2>1 &nbsp; Build it</h2><p>' + build + '</p><p>' + how + '</p>' +
      matArt(description, shapes) + '</section><section><h2>2 &nbsp; Record what you made</h2>' +
      '<p class="answer">' + record + '</p></section><section><h2>3 &nbsp; Explain and check</h2><p>' + tell + '</p>' +
      '<div class="line"></div><div class="line"></div></section><p class="record">Cover the mat and solve again. Check with your model.</p></main>';
  }

  function piecesPage() {
    var shapes = '';
    function counters(y0, size, columns, label) {
      shapes += text(240, y0 - 9, label, 14);
      for (var i = 0; i < 30; i++) {
        var x = 240 - columns * size / 2 + size * (i % columns), y = y0 + size * Math.floor(i / columns);
        var cx = x + size / 2, cy = y + size / 2;
        shapes += rect(x, y, size, size) + dot(cx, cy, size * .36, 'white');
        if (i % 2) shapes += dot(cx, cy, size * .1, ink);
        else shapes += line(cx - size / 5, cy, cx + size / 5, cy, 3);
      }
    }
    counters(28, 28, 15, 'Small counters for pairs and groups');
    counters(115, 50, 6, 'Large counters for frames or a tabletop');
    shapes += text(240, 394, 'Signs for equations and story plans', 14);
    ['+', '−', '×', '÷', '=', '?'].forEach(function (symbol, i) {
      [426, 470].forEach(function (y) {
        var x = 130 + i * 44;
        shapes += rect(x - 22, y - 22, 44, 44) + text(x, y + 9, symbol, 26);
      });
    });
    return '<main class="mr-sheet mr-mat mr-pieces"><p class="paper-type">Build a model · All lessons</p>' +
      '<h1>Counters and signs</h1><p>Cut along the straight lines. Use the circles as counters. The dot and line mark two sets.</p>' +
      matArt('Thirty small and thirty large counters. Two copies of each operation sign, equals sign and question mark.', shapes, 500) +
      '<p class="record">Keep the pieces for another lesson. You can also draw directly on a copy of the mat.</p></main>';
  }

  return { task: task, firstMove: firstMove, matPage: matPage, piecesPage: piecesPage };
});
