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
  function ruler(paper, low, high) {
    if (paper) { low = 0; high = 20; }
    var shapes = line(20, 70, 20 + 22 * (high - low), 70);
    for (var i = low; i <= high; i++) {
      var x = 20 + 22 * (i - low);
      shapes += line(x, 62, x, 78, i === 10 ? 4 : 2);
      shapes += text(x, paper ? 100 : i % 2 ? 117 : 97, i, paper ? 15 : 20);
    }
    return shapes;
  }
  function numberLine(spec, first, second, marked) {
    // Give each tick more room on a phone. Keep a stable span for the
    // strategy and extend it if the learner explores beyond that range.
    var middle = spec.start + first;
    var low = Math.min(middle, middle + second, spec.ones ? Math.max(0, spec.start - 3) : 3);
    var high = Math.max(middle, middle + second, spec.ones ? Math.min(20, spec.start + 6) : 17);
    var shapes = ruler(false, low, high);
    var x = 20 + 22 * (spec.start - low);
    shapes += dot(x, 70, 7, 'white');
    function jump(n, color) {
      if (!n) return;
      var end = x + n * 22, side = n > 0 ? 1 : -1;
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
    return picture(40 + 22 * (high - low), 123, shapes);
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
      var marked = state.length > 1, at = spec.start + a + b, goal = spec.distance;
      guide = 'Start at ' + spec.start + '. ' + (spec.ones ? 'Count on one space at a time.' :
        'Move ' + Math.abs(goal) + ' spaces in all. Mark a stop at 10, then move the rest.');
      var change = marked ? b : a;
      var jumps = [move('Left 1', at > 0 ? set(+marked, change - 1) : null),
        move('Right 1', at < 20 ? set(+marked, change + 1) : null)];
      if (!spec.ones) jumps.push(marked ? move('Move the stop', [a]) : move('Mark my stop', a ? [a, 0] : null));
      row('Change the jump', jumps);
      drawing = numberLine(spec, a, b, marked);
      readout = 'Start ' + spec.start + ' → ' + signed(a) + (marked ? ' to ' + (spec.start + a) + ' → ' + signed(b) : '') + '. Now on ' + at + '.';
      equation = spec.start + ' ' + signed(a) + (spec.ones ? '' : ' = 10.  10 ' + signed(b)) + ' = ?';
      if (!spec.ones && (!marked || spec.start + a !== 10)) cue = marked ?
        'Move the stop. Count only the gaps from the start to 10.' : 'Move to 10 and mark your stop before you finish.';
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
      guide = 'Set aside one detail. Pick the quantity for the last step. Choose a sign for each step.';
      choose('Set aside', 0, spec.clues);
      choose('Use last', 1, spec.clues);
      var namedSigns = ['+ Add', '− Subtract', '× Multiply', '÷ Divide'];
      choose('First sign', 2, namedSigns);
      choose('Last sign', 3, namedSigns);
      var parts = spec.clues.filter(function (_, i) { return i + 1 !== a && i + 1 !== b; });
      var firstSign = signs[state[2] - 1] || '?', lastSign = signs[state[3] - 1] || '?';
      readout = a && b && a !== b ? 'First · ' + parts[0] + ' ' + firstSign + ' ' + parts[1] +
        '. Then · total ' + lastSign + ' ' + spec.clues[b - 1] + '.' :
        'Set aside · ' + (spec.clues[a - 1] || '?') + '. Use last · ' + (spec.clues[b - 1] || '?') +
        '. Signs · ' + firstSign + ' then ' + lastSign + (a && a === b ? '. Choose two different details.' : '');
      if (!a || !b || a === b) cue = 'One detail stays out. A different detail acts on the total at the end.';
      else if (a !== spec.skip + 1) cue = 'Would changing the detail you set aside change the answer? Keep every detail that matters.';
      else if (b !== spec.last + 1) cue = spec.share ? 'What tells how many shares you need after you join the parts?' :
        'Which quantity changes after you count everything in the groups?';
      else if (state[2] !== (spec.share ? 1 : 3)) cue = spec.share ? 'The two parts make one total. Which sign joins them?' :
        'How can you count the same amount once for every group?';
      else if (state[3] !== (spec.share ? 4 : 2)) cue = spec.share ? 'Choose the sign for sharing a total equally.' :
        'Which sign takes away the part that was used?';
      talk = 'What does your first result count? Explain why the detail you set aside cannot change your answer.';
      equation = '(' + spec.values[0] + (spec.share ? ' + ' : ' × ') + spec.values[1] + ')' +
        (spec.share ? ' ÷ ' : ' − ') + spec.values[2] + ' = ?';
    } else if (spec.kind === 'reverse') {
      var first = spec.changes[0], last = spec.changes[1];
      var options = [Math.abs(first), -Math.abs(first), Math.abs(last), -Math.abs(last)];
      guide = 'Work back from ' + spec.end + '. Choose two moves in the order you will use them.';
      choose('First move', 0, options.map(signed));
      choose('Next move', 1, options.map(signed));
      readout = 'End ' + spec.end + ' → ' + (a ? signed(options[a - 1]) : '?') + ' → ' +
        (b ? signed(options[b - 1]) : '?') + ' → Start';
      if (options[a - 1] !== -last) cue = options[a - 1] === last ? 'That repeats the last change. Choose its opposite.' :
        'Which change happened last? Undo that amount first.';
      else if (options[b - 1] !== -first) cue = 'You undid the last change. Now reverse the first change in the story.';
      talk = 'Trace the story forward from the missing start. Which moves cancel each other?';
      equation = spec.end + ' ' + signed(-last) + ' ' + signed(-first) + ' = ?';
    }
    var tableModel = describeTableModel(spec, state);
    return { guide: guide, rows: rows, drawing: drawing, readout: readout, cue: cue, talk: talk,
      equation: cue ? '' : equation, joined: joined, tableModel: tableModel };
  }

  // Accessible text and data-table representation for every visual math model.
  // Never includes unrevealed answers — describes only what is currently shown.
  function describeTableModel(spec, state) {
    var s = spec && typeof spec === 'object' ? spec : {};
    var st = Array.isArray(state) ? state : [];
    var a = st[0] || 0, b = st[1] || 0;
    function sumArr(vals) { return vals.reduce(function (acc, n) { return acc + (Number(n) || 0); }, 0); }
    function signedStr(n) { return n < 0 ? '\u2212 ' + Math.abs(n) : '+ ' + n; }

    if (s.kind === 'line') {
      var marked = st.length > 1;
      var at = s.start + a + b;
      var nlRows = [['Start', String(s.start), 'Starting point on number line']];
      if (s.ones) {
        nlRows.push(['Single jumps', signedStr(a), 'Now at ' + (s.start + a)]);
      } else {
        nlRows.push(['First jump', signedStr(a), 'Lands on ' + (s.start + a) + (marked ? ' (stop marked)' : '')]);
        if (marked) nlRows.push(['Second jump', signedStr(b), 'Now at ' + at]);
      }
      return {
        kind: 'number-line',
        caption: 'Number line jump model',
        summary: 'Start at ' + s.start + '. Current position is ' + at + '.',
        headers: ['Step', 'Jump', 'Position'],
        rows: nlRows
      };
    }
    if (s.kind === 'bars') {
      var unit = s.parts || 1;
      var barRows = [];
      (s.bars || []).forEach(function (bar, i) {
        var matched = st[i] || 0;
        barRows.push(['Bar ' + (i + 1) + ' (' + bar[0] + '/' + bar[1] + ')', String(matched), String(unit), matched + '/' + unit]);
      });
      return {
        kind: 'fraction-bars',
        caption: 'Fraction bars comparison table',
        summary: 'Equal-whole fraction strips divided into ' + unit + ' equal pieces.',
        headers: ['Target fraction', 'Shaded pieces', 'Equal pieces', 'Matched strip'],
        rows: barRows
      };
    }
    if (s.kind === 'grid') {
      var g = s.groups || 0;
      if (g) {
        var perGroup = 100 / g;
        return {
          kind: 'area-model',
          caption: 'Hundredths area grid table',
          summary: a + ' of ' + g + ' equal groups shaded (' + perGroup + ' squares per group).',
          headers: ['Region', 'Count'],
          rows: [
            ['Shaded groups', a + ' of ' + g],
            ['Squares per group', String(perGroup)],
            ['Total grid squares', '100']
          ]
        };
      }
      return {
        kind: 'area-model',
        caption: 'Hundredths area grid table',
        summary: Math.floor(a / 10) + ' full rows of 10 and ' + (a % 10) + ' single squares shaded out of 100.',
        headers: ['Part', 'Count'],
        rows: [
          ['Full rows (tenths)', String(Math.floor(a / 10))],
          ['Extra squares (hundredths)', String(a % 10)],
          ['Total shaded squares', a + ' of 100']
        ]
      };
    }
    if (s.kind === 'frame') {
      var ten = s.pattern && s.pattern.length === 10;
      var div = ten ? 5 : 2;
      var p1 = sumArr(st.slice(0, div));
      var p2 = sumArr(st.slice(div, ten ? 10 : 5));
      return {
        kind: 'ten-frame',
        caption: (ten ? 'Ten-frame' : 'Five-frame') + ' dot table',
        summary: (ten ? 'Top row ' : 'Left side ') + p1 + ', ' + (ten ? 'bottom row ' : 'right side ') + p2 + '.',
        headers: ['Section', 'Filled dots', 'Empty spaces'],
        rows: [
          [ten ? 'Top row' : 'Left side', String(p1), String(div - p1)],
          [ten ? 'Bottom row' : 'Right side', String(p2), String((ten ? 5 : 3) - p2)]
        ]
      };
    }
    if (s.kind === 'pairs') {
      return {
        kind: 'pairs',
        caption: 'Paired dot rows table',
        summary: 'Top row has ' + a + ' dots, bottom row has ' + b + ' dots (' + Math.min(a, b) + ' pairs, ' + Math.abs(a - b) + ' unpaired).',
        headers: ['Row', 'Filled dots'],
        rows: [
          ['Top row', String(a)],
          ['Bottom row', String(b)],
          ['Matched pairs', String(Math.min(a, b))],
          ['Unpaired dots', String(Math.abs(a - b))]
        ]
      };
    }
    if (s.kind === 'groups') {
      var share = s.mode === 'share';
      var groups = share && !st.length ? Array(s.size).fill(0) : st;
      var left = s.total - sumArr(groups);
      var gRows = [['Pile (unplaced)', String(left)]];
      groups.forEach(function (cnt, i) { gRows.push(['Group ' + (i + 1), String(cnt)]); });
      return {
        kind: 'groups',
        caption: 'Equal groups counter table',
        summary: left + ' counters in the pile across ' + groups.length + ' groups.',
        headers: ['Container', 'Counters'],
        rows: gRows
      };
    }
    if (s.kind === 'balance-scale' || s.kind === 'balance') {
      return {
        kind: 'balance-scale',
        caption: 'Balance scale equation table',
        summary: 'Left pan: ' + (s.leftPan || '') + '. Right pan: ' + (s.rightPan || '') + '.',
        headers: ['Pan', 'Expression', 'Action'],
        rows: [
          ['Left pan', String(s.leftPan || ''), String(s.leftInverse || 'Balanced')],
          ['Right pan', String(s.rightPan || ''), String(s.rightInverse || 'Balanced')]
        ]
      };
    }
    if (s.kind === 'area-model') {
      var rParts = Array.isArray(s.rows) ? s.rows : [];
      var cParts = Array.isArray(s.cols) ? s.cols : [];
      var amHeaders = ['Row \\ Column'].concat(cParts.map(String));
      var amRows = rParts.map(function (rv) {
        return [String(rv)].concat(cParts.map(function (cv) {
          return s.showPartials ? String(Number(rv) * Number(cv)) : (rv + ' \u00d7 ' + cv);
        }));
      });
      return {
        kind: 'area-model',
        caption: 'Area model table',
        summary: 'Area model with rows (' + rParts.join(', ') + ') and columns (' + cParts.join(', ') + ').',
        headers: amHeaders,
        rows: amRows
      };
    }
    if (s.kind === 'story' || s.kind === 'reverse') {
      return {
        kind: s.kind,
        caption: s.kind === 'story' ? 'Word problem plan table' : 'Work-back moves table',
        summary: s.kind === 'story' ? 'Selected clues and operations.' : 'Reverse steps from ending amount ' + (s.end != null ? s.end : '') + '.',
        headers: ['Part', 'Selection'],
        rows: [['Current state', st.length ? st.join(', ') : 'Not selected yet']]
      };
    }
    return {
      kind: 'visual-model',
      caption: 'Visual model table',
      summary: 'Interactive visual math model.',
      headers: ['Part', 'Value'],
      rows: [['State', st.join(', ') || 'Empty']]
    };
  }

  function createModelTableDisclosure(doc, spec, state, opts) {
    var d = doc || (typeof document === 'object' ? document : null);
    if (!d || typeof d.createElement !== 'function') return null;
    var tableModel = describeTableModel(spec, state);
    var renderer = (typeof window === 'object' && window && window.AlloPacketMathRender)
      || (typeof globalThis === 'object' && globalThis && globalThis.AlloPacketMathRender);
    if (renderer && typeof renderer.createVisualModelDisclosure === 'function') {
      return renderer.createVisualModelDisclosure(d, tableModel, opts);
    }
    var o = opts || {};
    var details = d.createElement('details');
    details.className = 'math-model-table-disclosure';
    details.setAttribute('data-model-kind', tableModel.kind);
    if (o.open === true) details.open = true;
    var summary = d.createElement('summary');
    summary.textContent = o.summaryLabel || 'Show visual model as text and table';
    details.appendChild(summary);
    var body = d.createElement('div');
    body.className = 'math-model-table-body';
    if (tableModel.summary) {
      var p = d.createElement('p');
      p.className = 'math-model-text-summary';
      p.textContent = tableModel.summary;
      body.appendChild(p);
    }
    var table = d.createElement('table');
    table.className = 'math-model-data-table';
    var cap = d.createElement('caption');
    cap.textContent = tableModel.caption;
    table.appendChild(cap);
    var thead = d.createElement('thead');
    var htr = d.createElement('tr');
    tableModel.headers.forEach(function (h) {
      var th = d.createElement('th');
      th.setAttribute('scope', 'col');
      th.textContent = h;
      htr.appendChild(th);
    });
    thead.appendChild(htr);
    table.appendChild(thead);
    var tbody = d.createElement('tbody');
    tableModel.rows.forEach(function (row) {
      var tr = d.createElement('tr');
      row.forEach(function (val, idx) {
        var cell = d.createElement(idx === 0 ? 'th' : 'td');
        if (idx === 0) cell.setAttribute('scope', 'row');
        cell.textContent = val;
        tr.appendChild(cell);
      });
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    body.appendChild(table);
    details.appendChild(body);
    return details;
  }

  function createEquationMath(doc, expr, opts) {
    var d = doc || (typeof document === 'object' ? document : null);
    if (!d || typeof d.createElementNS !== 'function') return null;
    var renderer = (typeof window === 'object' && window && window.AlloPacketMathRender)
      || (typeof globalThis === 'object' && globalThis && globalThis.AlloPacketMathRender);
    if (renderer && typeof renderer.createMathMLElement === 'function') {
      return renderer.createMathMLElement(expr, Object.assign({}, opts || {}, { doc: d }));
    }
    var ns = ['http:', '', 'www.w3.org', '1998', 'Math', 'MathML'].join('/');
    var math = d.createElementNS(ns, 'math');
    math.setAttribute('xmlns', ns);
    math.setAttribute('display', opts && (opts.display === 'block' || opts.displayMode) ? 'block' : 'inline');
    var mtext = d.createElementNS(ns, 'mtext');
    mtext.textContent = String(expr == null ? '' : expr);
    math.appendChild(mtext);
    return math;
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
      index = spec.skip;
      explain = 'I imagine changing just the detail “' + spec.clues[index] + '”. The amount I need to find stays the same, so I set that detail aside.';
    } else if (spec.kind === 'reverse') {
      var last = spec.changes[1];
      index = last > 0 ? 3 : 2;
      explain = 'I start at the end. I undo the last change first. I ' + (last > 0 ? 'take away ' : 'put back ') + Math.abs(last) + '.';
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
      build = spec.ones ? 'Circle the larger number. Show the other number as single jumps to the right.' :
        'Circle the start. Draw a jump ' + (spec.distance < 0 ? 'left' : 'right') + ' to 10. Use the rest of the distance for your next jump.';
      how = 'Draw the jumps above the first line. On the second line, start at the landing point and jump back to check.';
      description = 'Two number lines from zero to twenty. Use the first for the jumps and the second to reverse them.';
      [25, 186].forEach(function (y, i) {
        shapes += text(240, y - 5, i ? 'Check by going back' : 'Show your jumps', 16) +
          '<g transform="translate(0 ' + y + ')">' + ruler(true) + '</g>';
      });
      record = spec.ones ? 'Start ______     Spaces jumped ______     Landing point ______' :
        'To 10 ______ spaces  +  after 10 ______ spaces  =  ______ spaces';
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

  return {
    task: task,
    firstMove: firstMove,
    matPage: matPage,
    piecesPage: piecesPage,
    describeTableModel: describeTableModel,
    createModelTableDisclosure: createModelTableDisclosure,
    createEquationMath: createEquationMath
  };
});
